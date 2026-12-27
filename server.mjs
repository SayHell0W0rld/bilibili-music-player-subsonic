#!/usr/bin/env node
// bilibili-music-subsonic — B 站公开音频检索、网页音乐播放器与 Subsonic 只读适配服务
// 仅解析公开可播放稿件；不支持/不绕过付费、充电专属、会员或 DRM 限制。
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { stripHtml, parseDuration, parseBiliSongs, rankAndDedupeSongs, inferArtistQuery, isSimpleCjkQuery, normKey } from './search.mjs';

const PORT = Number(process.env.PORT || 3778);
const BIND_HOST = process.env.BIND_HOST || '0.0.0.0';
const DATA_DIR = path.resolve(process.env.DATA_DIR || '/data');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
const VERSION = '1.26.0';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const API = 'https://api.bilibili.com';
const PASSPORT = 'https://passport.bilibili.com';
const CACHE_DIR = path.join(DATA_DIR, 'cache');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const CACHE_MAX_BYTES = Number(process.env.CACHE_MAX_MB || 500) * 1024 * 1024;
const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

fs.mkdirSync(CACHE_DIR, { recursive: true, mode: 0o700 });

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function writePrivate(file, obj) {
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, file);
}

const config = (() => {
  const existing = readJson(CONFIG_FILE, {});
  const pass = existing.subsonicPass || process.env.SUBSONIC_PASS || crypto.randomBytes(12).toString('hex');
  const cfg = {
    subsonicUser: process.env.SUBSONIC_USER || existing.subsonicUser || 'subsonic',
    subsonicPass: pass,
  };
  if (!existing.subsonicPass) writePrivate(CONFIG_FILE, cfg);
  return cfg;
})();

let state = readJson(STATE_FILE, {});
if (!state.cookies || typeof state.cookies !== 'object') state.cookies = {};
if (!state.refreshToken) state.refreshToken = '';
function saveState(patch) {
  state = { ...state, ...patch };
  writePrivate(STATE_FILE, state);
}

const stats = {
  startedAt: Date.now(),
  searches: 0,
  searchCacheHits: 0,
  searchMsSum: 0,
  streamRequests: 0,
  streamCacheHits: 0,
  streamResolveMsSum: 0,
  streamFirstByteMsSum: 0,
  streamErrorCount: 0,
  prefetchCount: 0,
  lyricsRequests: 0,
  lyricsCacheHits: 0,
  lastError: '',
};
let riskUntil = 0;
let needsRelogin = false;
let lastNav = { ok: false, uname: '', mid: '', checkedAt: 0 };
let pendingQr = null;

const cookieHeader = () => Object.entries(state.cookies).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join('; ');

function applySetCookies(res) {
  let list = [];
  if (typeof res.headers.getSetCookie === 'function') list = res.headers.getSetCookie();
  else {
    const raw = res.headers.get('set-cookie');
    if (raw) list = [raw];
  }
  let changed = false;
  for (const line of list) {
    const pair = line.split(';')[0];
    const i = pair.indexOf('=');
    if (i <= 0) continue;
    const name = pair.slice(0, i).trim();
    const value = pair.slice(i + 1).trim();
    if (!name) continue;
    if (value && !/^deleted$/i.test(value)) { state.cookies[name] = value; changed = true; }
    else if (name in state.cookies) { delete state.cookies[name]; changed = true; }
  }
  return changed;
}

async function httpRaw(url, { method = 'GET', headers = {}, body, cookie = true, timeout = 8000, redirect = 'follow' } = {}) {
  const h = { 'User-Agent': UA, Referer: 'https://www.bilibili.com/', ...headers };
  if (cookie && cookieHeader()) h.Cookie = cookieHeader();
  const res = await fetch(url, { method, headers: h, body, redirect, signal: AbortSignal.timeout(timeout) });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  return { res, text, data };
}

async function httpJson(url, opts) {
  const { res, data, text } = await httpRaw(url, opts);
  if (!data) throw new Error(`非 JSON 响应 HTTP ${res.status}`);
  return { res, data, text };
}

// ---------- WBI ----------
const MIXIN_TAB = [46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52];
let wbiCache = { img: '', sub: '', at: 0 };

function updateWbiFromNav(data) {
  const imgUrl = data?.wbi_img?.img_url || '';
  const subUrl = data?.wbi_img?.sub_url || '';
  const pick = (u) => (u ? u.split('/').pop().split('.')[0] : '');
  if (imgUrl && subUrl) {
    wbiCache = { img: pick(imgUrl), sub: pick(subUrl), at: Date.now() };
  }
}
function mixinKey(img, sub) {
  const raw = img + sub;
  return MIXIN_TAB.map((i) => raw[i] || '').join('').slice(0, 32);
}
async function ensureWbi() {
  if (wbiCache.img && wbiCache.sub && Date.now() - wbiCache.at < 6 * 3600 * 1000) return wbiCache;
  const { data } = await httpJson(`${API}/x/web-interface/nav`, { timeout: 5000 });
  updateWbiFromNav(data?.data);
  if (data?.data?.isLogin) {
    lastNav = { ok: true, uname: data.data.uname || '', mid: String(data.data.mid || ''), checkedAt: Date.now() };
  }
  if (!wbiCache.img) throw new Error('无法获取 B站 WBI 密钥');
  return wbiCache;
}
async function wbiQuery(params) {
  const { img, sub } = await ensureWbi();
  const mixin = mixinKey(img, sub);
  const all = { ...params, wts: Math.floor(Date.now() / 1000) };
  const query = Object.keys(all)
    .filter((k) => all[k] !== undefined && all[k] !== null)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(all[k]).replace(/[!'()*]/g, ''))}`)
    .join('&');
  const w_rid = crypto.createHash('md5').update(query + mixin).digest('hex');
  return `${query}&w_rid=${w_rid}`;
}

// ---------- 登录 / Cookie 续期 ----------
async function fetchBuvid() {
  try {
    const { data } = await httpJson(`${API}/x/frontend/finger/spi`, { cookie: false, timeout: 5000 });
    if (data?.code === 0 && data.data) {
      if (data.data.b_3) state.cookies.buvid3 = data.data.b_3;
      if (data.data.b_4) state.cookies.buvid4 = data.data.b_4;
      if (!state.cookies.b_nut) state.cookies.b_nut = String(Math.floor(Date.now() / 1000));
      saveState();
    }
  } catch (e) { /* ignore */ }
}

async function verifyNav(save = true) {
  try {
    const { data } = await httpJson(`${API}/x/web-interface/nav`, { timeout: 6000 });
    updateWbiFromNav(data?.data);
    if (data?.code === 0 && data.data?.isLogin) {
      lastNav = { ok: true, uname: data.data.uname || '', mid: String(data.data.mid || ''), checkedAt: Date.now() };
      needsRelogin = false;
      if (save) {
        state.uname = lastNav.uname; state.mid = lastNav.mid; state.verifiedAt = new Date().toISOString();
        saveState();
      }
      return true;
    }
    if (data?.code === -101) {
      needsRelogin = true;
      lastNav = { ok: false, uname: '', mid: '', checkedAt: Date.now() };
      return false;
    }
    return false;
  } catch (e) {
    stats.lastError = `nav: ${e.message}`;
    return false;
  }
}

const REFRESH_JWK = {
  kty: 'RSA',
  n: 'y4HdjgJHBlbaBN04VERG4qNBIFHP6a3GozCl75AihQloSWCXC5HDNgyinEnhaQ_4-gaMud_GF50elYXLlCToR9se9Z8z433U3KjM-3Yx7ptKkmQNAMggQwAVKgq3zYAoidNEWuxpkY_mAitTSRLnsJW-NCTa0bqBFF6Wm1MxgfE',
  e: 'AQAB',
};

async function refreshCookiesIfNeeded(force = false) {
  if (!state.cookies.SESSDATA || !state.cookies.bili_jct || !state.refreshToken) return false;
  try {
    const csrf = state.cookies.bili_jct;
    const { data } = await httpJson(`${PASSPORT}/x/passport-login/web/cookie/info?csrf=${encodeURIComponent(csrf)}`, { timeout: 6000 });
    if (data?.code === -101) { needsRelogin = true; return false; }
    if (data?.code !== 0 || !data?.data?.refresh) return false;
    if (!force && Date.now() - (state.lastRefreshAt || 0) < 12 * 3600 * 1000) return false;
    const timestamp = data.data.timestamp;
    const key = crypto.createPublicKey({ key: REFRESH_JWK, format: 'jwk' });
    const correspondPath = crypto.publicEncrypt(
      { key, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
      Buffer.from(`refresh_${timestamp}`)
    ).toString('hex');
    const corr = await httpRaw(`https://www.bilibili.com/correspond/1/${correspondPath}`, { timeout: 8000 });
    const m = corr.text.match(/id="1-name"[^>]*>([^<]+)</) || corr.text.match(/<div[^>]*id="1-name"[^>]*>([^<]+)/);
    if (!m) throw new Error('未找到 refresh_csrf');
    const refreshCsrf = m[1].trim();
    const oldRefreshToken = state.refreshToken;
    const oldCsrf = csrf;
    const body = new URLSearchParams({ csrf: oldCsrf, refresh_csrf: refreshCsrf, source: 'main_web', refresh_token: oldRefreshToken });
    const r = await httpRaw(`${PASSPORT}/x/passport-login/web/cookie/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      timeout: 8000,
    });
    if (r.data?.code !== 0) throw new Error(`cookie/refresh code=${r.data?.code}`);
    const cookieChanged = applySetCookies(r.res);
    if (r.data?.data?.refresh_token) state.refreshToken = r.data.data.refresh_token;
    if (!cookieChanged && !r.data?.data?.refresh_token) throw new Error('refresh 未返回新凭据');
    state.lastRefreshAt = Date.now();
    state.refreshFailures = 0;
    saveState();
    // 确认刷新（旧 refresh_token 作废），失败不阻塞
    try {
      const newCsrf = state.cookies.bili_jct || oldCsrf;
      const confirmBody = new URLSearchParams({ csrf: newCsrf, refresh_token: oldRefreshToken });
      await httpRaw(`${PASSPORT}/x/passport-login/web/confirm/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: confirmBody.toString(),
        timeout: 6000,
      });
    } catch {}
    await verifyNav(true);
    console.log(`[auth] cookie refreshed ok at=${new Date().toISOString()}`);
    return true;
  } catch (e) {
    state.refreshFailures = (state.refreshFailures || 0) + 1;
    saveState();
    console.warn(`[auth] cookie refresh skipped: ${e.message}`);
    return false;
  }
}

// ---------- 搜索 ----------
const searchCache = new Map(); // normalized query -> { at, songs }
const SEARCH_TTL_MS = 10 * 60 * 1000;

async function fetchBiliSearchPage(keyword, page = 1) {
  if (Date.now() < riskUntil) throw new Error('B站风控冷却中，请稍后再试');
  const qs = await wbiQuery({ search_type: 'video', keyword, page, page_size: 20, order: 'totalrank' });
  const { data } = await httpJson(`${API}/x/web-interface/wbi/search/type?${qs}`, { timeout: 3500 });
  if (data.code === -412 || data.code === -352) {
    riskUntil = Date.now() + 30000;
    stats.lastError = `search ${data.code}`;
    throw new Error(`B站风控（${data.code}），稍后再试`);
  }
  if (data.code === -101) { needsRelogin = true; throw new Error('B站登录态已失效，请重新扫码'); }
  if (data.code !== 0) throw new Error(`B站搜索失败 code=${data.code} ${data.message || ''}`);
  return Array.isArray(data?.data?.result) ? data.data.result : [];
}

function mergeRawItems(pages) {
  const seen = new Set();
  const out = [];
  for (const item of pages.flat()) {
    if (!item?.bvid || seen.has(item.bvid)) continue;
    seen.add(item.bvid);
    out.push(item);
  }
  return out;
}

function countPlayableRawItems(items) {
  return items.filter((it) => {
    if (it?.type !== 'video' || !it.bvid || it.is_pay || it.is_charge_video) return false;
    const dur = parseDuration(it.duration);
    return dur >= 90 && dur <= 900;
  }).length;
}

function pickSearchResults(songs, limit = 10, options = {}) {
  const exactTitle = options.exactTitle || '';
  let candidates = songs;
  if (exactTitle) {
    const exactNorm = normKey(exactTitle);
    const exact = songs.filter((song) => normKey(song.title) === exactNorm);
    if (exact.length >= 2) candidates = exact;
  }
  const clean = candidates.filter((song) => !song._noisy);
  const pool = clean.length ? clean : candidates;
  const wanted = Math.min(limit, 5);
  let out = rankAndDedupeSongs(pool, limit, 1);
  for (let perKey = 2; perKey <= wanted && out.length < wanted; perKey += 1) {
    out = rankAndDedupeSongs(pool, limit, perKey);
  }
  return out;
}

async function biliSearch(query) {
  const q = String(query || '').trim();
  if (!q) return [];
  const key = q.toLowerCase().replace(/\s+/g, ' ');
  const hit = searchCache.get(key);
  if (hit && Date.now() - hit.at < SEARCH_TTL_MS) {
    stats.searchCacheHits++;
    return hit.songs;
  }
  if (Date.now() < riskUntil) throw new Error('B站风控冷却中，请稍后再试');

  const t0 = Date.now();
  let pages = [await fetchBiliSearchPage(q, 1)];
  if (!pages[0].length && Date.now() >= riskUntil) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    pages = [await fetchBiliSearchPage(q, 1)];
  }
  const qNorm = normKey(q);
  const firstPassSongs = parseBiliSongs(pages[0], q, { artistHint: false });
  const firstPass = pickSearchResults(firstPassSongs, 10, { exactTitle: qNorm });
  const firstPassRawCount = countPlayableRawItems(pages[0]);
  const exactTitleCount = firstPassSongs.filter((song) => normKey(song.title) === qNorm).length;
  const musicSignalCount = firstPassSongs.filter((song) => song._musicSignal).length;
  const artistMentionCount = firstPassSongs.filter((song) => normKey(song.artist) === qNorm && normKey(song.title) !== qNorm).length;
  const artistQueryLike = isSimpleCjkQuery(q)
    && exactTitleCount < 2
    && (artistMentionCount >= 2 || (firstPass.length < 6 && firstPassRawCount < 6));
  let usedArtistFallback = false;
  let usedSongFallback = false;
  let fallbackItems = [];
  let recallMode = 'first';

  // Single-token queries may be a song title whose plain search is dominated by
  // unrelated videos (e.g. "主角"). If the first page has neither exact titles
  // nor music signals, retry with "歌曲" as a recall hint while still parsing
  // against the original query.
  const singleTokenQuery = q.split(/\s+/).filter(Boolean).length === 1;
  const shouldArtistFallback = artistQueryLike;
  const shouldSongFallback = !artistQueryLike && singleTokenQuery && exactTitleCount < 2 && musicSignalCount < 2;
  const shouldPageTwo = !artistQueryLike && !shouldSongFallback && singleTokenQuery && firstPass.length < 5 && firstPassRawCount < 6;
  if (Date.now() >= riskUntil && (shouldArtistFallback || shouldSongFallback || shouldPageTwo)) {
    const retryQuery = shouldArtistFallback ? `${q} 单曲` : shouldSongFallback ? `${q} 歌曲` : q;
    const retryPage = shouldArtistFallback || shouldSongFallback ? 1 : 2;
    try {
      let extra = await fetchBiliSearchPage(retryQuery, retryPage);
      if (!extra.length && (shouldArtistFallback || shouldSongFallback)) {
        await new Promise((resolve) => setTimeout(resolve, 450));
        extra = await fetchBiliSearchPage(retryQuery, retryPage);
      }
      if (extra.length) {
        pages.push(extra);
        if (shouldArtistFallback) {
          usedArtistFallback = true;
          fallbackItems = extra;
          recallMode = 'artist-single';
        } else if (shouldSongFallback) {
          usedSongFallback = true;
          fallbackItems = extra;
          recallMode = 'song-query';
        } else {
          recallMode = 'page2';
        }
      }
    } catch (e) {
      // Keep the first page if the optional recall pass fails or hits cooldown.
      console.warn(`[search] recall fallback failed q=${JSON.stringify(q)}: ${e.message}`);
    }
  }

  // Recall-only query modifications must never become coverage tokens.
  const artistHint = usedArtistFallback || artistQueryLike;
  let rawCount = 0;
  let songs = [];
  if (usedArtistFallback && fallbackItems.length) {
    const fallbackSongs = parseBiliSongs(fallbackItems, q, { artistHint });
    const fallbackOut = pickSearchResults(fallbackSongs, 10, { exactTitle: qNorm });
    if (fallbackOut.length >= 2) {
      songs = fallbackSongs;
      rawCount = fallbackItems.length;
    } else {
      songs = parseBiliSongs(pages[0], q, { artistHint });
      rawCount = pages[0].length;
    }
  } else if (usedSongFallback && fallbackItems.length) {
    const fallbackSongs = parseBiliSongs(fallbackItems, q, { artistHint });
    const fallbackOut = pickSearchResults(fallbackSongs, 10, { exactTitle: qNorm });
    const fallbackExact = fallbackSongs.filter((song) => normKey(song.title) === qNorm).length;
    if (fallbackOut.length >= 1 && fallbackExact >= 1) {
      songs = fallbackSongs;
      rawCount = fallbackItems.length;
    } else {
      const musicSongs = fallbackSongs.filter((song) => song._musicSignal);
      if (musicSongs.length) {
        songs = musicSongs;
        rawCount = fallbackItems.length;
      } else {
        songs = parseBiliSongs(pages[0], q, { artistHint }).filter((song) => song._musicSignal);
        rawCount = pages[0].length;
      }
    }
  } else {
    const rawItems = mergeRawItems(pages);
    songs = parseBiliSongs(rawItems, q, { artistHint });
    rawCount = rawItems.length;
    if (shouldSongFallback) {
      songs = songs.filter((song) => song._musicSignal || normKey(song.title) === qNorm);
    }
  }
  const out = pickSearchResults(songs, 10, { exactTitle: qNorm });
  if (out.length) searchCache.set(key, { at: Date.now(), songs: out });

  const ms = Date.now() - t0;
  stats.searches++;
  stats.searchMsSum += ms;
  console.log(`[search] q=${JSON.stringify(q)} ms=${ms} results=${out.length} pages=${pages.length} fallback=${recallMode} raw=${rawCount} parsed=${songs.length} exact=${exactTitleCount} music=${musicSignalCount} artist=${artistHint}`);
  for (const s of out.slice(0, 3)) enqueuePrefetch(s._bvid);
  return out;
}
// ---------- 解析音频直链 ----------
const audioCache = new Map(); // bvid -> { url, backup, kind, expiresAt, ms }
const viewCache = new Map();  // bvid -> { cid, title, duration, at }
const prefetchQueue = [];
let prefetchActive = 0;
const PREFETCH_CONCURRENCY = 2;

function enqueuePrefetch(bvid) {
  if (!bvid || audioCache.has(bvid) || prefetchQueue.includes(bvid)) return;
  prefetchQueue.push(bvid);
  pumpPrefetch();
}
function pumpPrefetch() {
  while (prefetchActive < PREFETCH_CONCURRENCY && prefetchQueue.length) {
    const bvid = prefetchQueue.shift();
    prefetchActive++;
    stats.prefetchCount++;
    resolveAudio(bvid).catch(() => {}).finally(() => {
      prefetchActive--;
      pumpPrefetch();
    });
  }
}

const audioInflight = new Map();

function resolveAudio(bvid) {
  const cached = audioCache.get(bvid);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached);
  if (audioInflight.has(bvid)) return audioInflight.get(bvid);
  const promise = resolveAudioNow(bvid).finally(() => audioInflight.delete(bvid));
  audioInflight.set(bvid, promise);
  return promise;
}

async function resolveAudioNow(bvid) {
  const t0 = Date.now();
  let view = viewCache.get(bvid);
  if (!view) {
    const { data } = await httpJson(`${API}/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`, { timeout: 4000 });
    if (data.code !== 0 || !data.data) {
      if (data.code === -404 || data.code === 62002) throw new Error('稿件不存在或不可见');
      throw new Error(`view code=${data.code}`);
    }
    const d = data.data;
    const cid = d.cid || d.pages?.[0]?.cid;
    if (!cid) throw new Error('未取得 cid');
    view = { cid, title: d.title || '', duration: d.duration || 0, at: Date.now(), owner: d.owner?.name || '' };
    viewCache.set(bvid, view);
  }
  const qs = new URLSearchParams({ bvid, cid: String(view.cid), fnval: '16', fnver: '0', fourk: '1' });
  const { data } = await httpJson(`${API}/x/player/playurl?${qs}`, { timeout: 4000 });
  if (data.code !== 0 || !data.data) throw new Error(`playurl code=${data.code}`);
  const dash = data.data.dash;
  // 音质选择顺序：FLAC 无损 > AAC（mp4a，最高带宽）> 其它 DASH 音轨 > durl 回退。
  const collectDashTracks = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === 'object') {
      if (value.audio) return collectDashTracks(value.audio);
      if (value.baseUrl || value.base_url) return [value];
    }
    return [];
  };
  const normalizeDashTrack = (raw) => {
    const trackUrl = raw?.baseUrl || raw?.base_url || '';
    if (!trackUrl) return null;
    return {
      url: trackUrl,
      backup: (raw.backupUrl || raw.backup_url || []).filter(Boolean),
      mimeType: raw.mimeType || 'audio/mp4',
      bandwidth: Number(raw.bandwidth) || 0,
      codecs: String(raw.codecs || ''),
      audioId: Number(raw.id) || 0,
    };
  };
  const pickDashTrack = (list) => {
    const tracks = (list || []).map(normalizeDashTrack).filter(Boolean);
    tracks.sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0));
    return tracks[0] || null;
  };
  const flac = dash?.flac && dash.flac.display !== false
    ? pickDashTrack(collectDashTracks(dash.flac.audio)) : null;
  const rawAudio = Array.isArray(dash?.audio) ? dash.audio : [];
  const mp4a = rawAudio.filter((a) => /^mp4a/i.test(String(a.codecs || '')));
  const aac = pickDashTrack(mp4a.length ? mp4a : rawAudio);
  const primary = flac || aac;
  let url = '', backup = [], kind = 'dash', mimeType = 'audio/mp4';
  let bandwidth = 0, codecs = '', audioId = 0, aacFallback = null;
  if (primary) {
    url = primary.url;
    backup = primary.backup;
    mimeType = primary.mimeType;
    bandwidth = primary.bandwidth;
    codecs = primary.codecs;
    audioId = primary.audioId;
    if (flac && aac && aac.url !== flac.url) aacFallback = aac;
  } else if (Array.isArray(data.data.durl) && data.data.durl[0]?.url) {
    url = data.data.durl[0].url;
    backup = data.data.durl[0].backup_url || [];
    kind = 'durl';
    mimeType = 'audio/mp4';
  }
  if (!url) throw new Error('未取得可播放音频地址（可能是付费/充电/限制稿件）');
  const ms = Date.now() - t0;
  const item = { url, backup, kind, mimeType, bandwidth, codecs, audioId, aacFallback, expiresAt: Date.now() + 10 * 60 * 1000, ms };
  audioCache.set(bvid, item);
  stats.streamResolveMsSum += ms;
  console.log(`[resolve] bvid=${bvid} kind=${kind} kbps=${bandwidth ? Math.round(bandwidth / 1000) : 0} codecs=${codecs || '-'} fallback=${aacFallback ? aacFallback.codecs : '-'} ms=${ms}`);
  return item;
}
// ---------- MP3 缓存（小容量 LRU） ----------
const mp3Cache = new Map(); // bvid -> { file, size, at }
let cacheBytes = 0;
function loadMp3Cache() {
  try {
    for (const f of fs.readdirSync(CACHE_DIR)) {
      if (!/\.mp3$/.test(f)) continue;
      const p = path.join(CACHE_DIR, f);
      const st = fs.statSync(p);
      if (!st.isFile()) continue;
      cacheBytes += st.size;
      mp3Cache.set(f.replace(/\.mp3$/, ''), { file: p, size: st.size, at: st.mtimeMs });
    }
  } catch {}
}
function touchCache(bvid) {
  const c = mp3Cache.get(bvid);
  if (c) { c.at = Date.now(); try { fs.utimesSync(c.file, new Date(), new Date()); } catch {} }
}
function addCache(bvid, file) {
  try {
    const st = fs.statSync(file);
    if (mp3Cache.has(bvid)) { cacheBytes -= mp3Cache.get(bvid).size || 0; }
    mp3Cache.set(bvid, { file, size: st.size, at: Date.now() });
    cacheBytes += st.size;
    while (cacheBytes > CACHE_MAX_BYTES && mp3Cache.size > 1) {
      let oldestKey = null, oldest = Infinity;
      for (const [k, v] of mp3Cache) if (v.at < oldest) { oldest = v.at; oldestKey = k; }
      if (!oldestKey) break;
      const old = mp3Cache.get(oldestKey);
      mp3Cache.delete(oldestKey); cacheBytes -= old.size || 0;
      try { fs.unlinkSync(old.file); } catch {}
    }
  } catch {}
}

// ---------- ffmpeg 流式转 MP3 ----------
function ffmpegArgs(url) {
  const headers = `Referer: https://www.bilibili.com/\r\nUser-Agent: ${UA}\r\n`;
  return [
    '-hide_banner', '-loglevel', 'error', '-nostdin',
    '-probesize', '262144', '-analyzeduration', '1000000',
    '-headers', headers,
    '-i', url,
    '-vn', '-map_metadata', '-1',
    '-ac', '2', '-ar', '44100',
    '-c:a', 'libmp3lame', '-b:a', '192k',
    '-f', 'mp3', 'pipe:1',
  ];
}

async function serveStream(req, res, url, bvid, options = {}) {
  const t0 = Date.now();
  stats.streamRequests++;
  const serveCachedMp3 = () => {
    const cached = mp3Cache.get(bvid);
    if (!cached) return false;
    try {
      const st = fs.statSync(cached.file);
      if (st.size > 0) {
        touchCache(bvid); stats.streamCacheHits++;
        serveFileWithRange(req, res, cached.file, st.size, 'audio/mpeg');
        return true;
      }
    } catch { mp3Cache.delete(bvid); }
    return false;
  };
  // Subsonic 兼容流继续优先 MP3 缓存；网页播放器先直连无损/AAC，避免 MP3 缓存抢走音质。
  if (!options.preferDirect && serveCachedMp3()) return;
  let audio;
  try {
    audio = await resolveAudio(bvid);
  } catch (e) {
    stats.streamErrorCount++; stats.lastError = `resolve ${bvid}: ${e.message}`;
    return subsonicError(res, 70, e.message);
  }

  const toStreamTrack = (track) => ({
    url: track.url || '',
    backup: Array.isArray(track.backup) ? track.backup : [],
    mimeType: track.mimeType || 'audio/mp4',
    codecs: track.codecs || '',
  });
  const primaryTrack = toStreamTrack(audio);
  const aacTrack = audio.aacFallback ? toStreamTrack(audio.aacFallback) : null;
  const streamTracks = [];
  if (options.quality === 'aac') {
    streamTracks.push(aacTrack || primaryTrack);
  } else {
    if (primaryTrack.url) streamTracks.push(primaryTrack);
    if (aacTrack?.url && aacTrack.url !== primaryTrack.url) streamTracks.push(aacTrack);
  }

  // Web 播放器优先直连 B 站 DASH 音频（支持 Range）；顺序为 FLAC 无损 > AAC，失败再回退转码 MP3。
  if (options.preferDirect) {
    for (const track of streamTracks) {
      const directCandidates = [track.url, ...(track.backup || [])].filter(Boolean);
      for (const src of directCandidates) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
          const upRes = await fetch(src, {
            headers: {
              'User-Agent': UA,
              Referer: 'https://www.bilibili.com/',
              Range: req.headers.range || 'bytes=0-',
              ...(cookieHeader() ? { Cookie: cookieHeader() } : {}),
            },
            signal: controller.signal,
          });
          clearTimeout(timer);
          const upstreamType = (upRes.headers.get('content-type') || '').toLowerCase();
          if ((upRes.status !== 200 && upRes.status !== 206) || !upRes.body
            || upstreamType.includes('json') || upstreamType.includes('html')) {
            await upRes.body?.cancel().catch(() => {});
            continue;
          }
          const outHeaders = {
            'Content-Type': track.mimeType || 'audio/mp4',
            'Cache-Control': 'no-store',
            'Accept-Ranges': 'bytes',
          };
          const len = upRes.headers.get('content-length');
          const contentRange = upRes.headers.get('content-range');
          if (len) outHeaders['Content-Length'] = len;
          if (contentRange) outHeaders['Content-Range'] = contentRange;
          res.writeHead(contentRange ? 206 : 200, outHeaders);
          const body = Readable.fromWeb(upRes.body);
          body.on('error', () => { try { res.destroy(); } catch {} });
          res.on('close', () => { try { body.destroy(); } catch {} });
          body.pipe(res);
          const firstMs = Date.now() - t0;
          stats.streamFirstByteMsSum += firstMs;
          console.log(`[stream] bvid=${bvid} direct codecs=${track.codecs || '-'} first_byte_ms=${firstMs}`);
          return;
        } catch {
          clearTimeout(timer);
        }
      }
    }
    if (serveCachedMp3()) return;
  }
  const finalFile = path.join(CACHE_DIR, `${bvid}.mp3`);
  const transcodeTracks = options.quality === 'aac' ? streamTracks : [aacTrack, primaryTrack].filter(Boolean);
  const candidates = [];
  for (const track of transcodeTracks) {
    for (const src of [track.url, ...(track.backup || [])]) {
      if (src && !candidates.includes(src)) candidates.push(src);
    }
  }
  const runFfmpeg = async () => {
    let lastError = '';
    for (let idx = 0; idx < candidates.length; idx += 1) {
      const tmpFile = path.join(CACHE_DIR, `${bvid}.${Date.now()}.${idx}.tmp`);
      const out = fs.createWriteStream(tmpFile, { mode: 0o600 });
      let writeError = null;
      out.on('error', (err) => { writeError = err; });
      const child = spawn(FFMPEG, ffmpegArgs(candidates[idx]), { stdio: ['ignore', 'pipe', 'pipe'] });
      let stderr = '';
      let bytes = 0;
      child.stderr.on('data', (d) => { stderr = (stderr + d.toString()).slice(-800); });
      child.stdout.on('data', (chunk) => {
        bytes += chunk.length;
        if (!out.destroyed) out.write(chunk);
      });
      const result = await new Promise((resolve) => {
        child.on('error', (err) => resolve({ ok: false, stderr: stderr.slice(-200), error: err.message }));
        child.on('close', (code) => resolve({ ok: code === 0 && bytes > 1000, stderr: stderr.slice(-200) }));
      });
      await new Promise((resolve) => out.end(resolve));
      if (!result.ok || writeError) {
        const message = result.error ? `ffmpeg ${result.error}`
          : writeError ? `write ${writeError.message}` : `ffmpeg exit=${result.stderr || ''}`;
        lastError = message;
        out.destroy();
        try { fs.unlinkSync(tmpFile); } catch {}
        continue;
      }
      fs.chmodSync(tmpFile, 0o600);
      fs.renameSync(tmpFile, finalFile);
      addCache(bvid, finalFile);
      return;
    }
    throw new Error(lastError || '未取得可转码音频地址');
  };

  try {
    await runFfmpeg();
  } catch (e) {
    stats.streamErrorCount++; stats.lastError = `stream ${bvid}: ${e.message}`;
    console.warn(`[stream] bvid=${bvid} error=${e.message}`);
    if (!res.headersSent) return subsonicError(res, 70, '音频转码失败');
    return res.destroy();
  }

  let st;
  try {
    st = fs.statSync(finalFile);
    if (st.size <= 0) throw new Error('MP3 文件为空');
  } catch (e) {
    stats.streamErrorCount++; stats.lastError = `stream ${bvid}: ${e.message}`;
    return subsonicError(res, 70, '音频文件不可用');
  }
  const firstMs = Date.now() - t0;
  stats.streamFirstByteMsSum += firstMs;
  console.log(`[stream] bvid=${bvid} first_byte_ms=${firstMs} from_cache=0`);
  return serveFileWithRange(req, res, finalFile, st.size, 'audio/mpeg');
}
function serveFileWithRange(req, res, file, size, contentType) {
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      let start = m[1] === '' ? null : Number(m[1]);
      let end = m[2] === '' ? null : Number(m[2]);
      if (start === null && end !== null) { start = Math.max(0, size - end); end = size - 1; }
      if (start === null) start = 0;
      if (end === null || end >= size) end = size - 1;
      if (start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` });
        return res.end();
      }
      res.writeHead(206, {
        'Content-Type': contentType,
        'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
  }
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': size,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(file).pipe(res);
}

function describeAudioCodec(codecs) {
  const c = String(codecs || '').toLowerCase();
  if (c.includes('mp4a.40.2')) return 'AAC-LC';
  if (c.includes('mp4a.40.5')) return 'HE-AAC';
  if (c.includes('mp4a')) return 'AAC';
  if (c.includes('ec-3') || c.includes('eac3')) return 'E-AC-3';
  if (c.includes('ac-3') || c.includes('ac3')) return 'AC-3';
  if (c.includes('flac')) return 'FLAC';
  if (c.includes('opus')) return 'Opus';
  return c ? c.split('.')[0].toUpperCase() : '音频';
}

function audioInfoForTrack(track, source = 'dash') {
  if (!track) return null;
  if (source === 'durl') {
    return { available: true, source: 'durl', bitRate: 0, codec: 'MP4', mimeType: track.mimeType || 'audio/mp4', bandwidth: 0, audioId: 0, label: 'MP4 音轨', lossless: false, resolved: false };
  }
  const bitrateKbps = track.bandwidth ? Math.round(Number(track.bandwidth) / 1000) : 0;
  const codec = describeAudioCodec(track.codecs);
  const lossless = codec === 'FLAC';
  return {
    available: true,
    source: 'dash',
    bitRate: bitrateKbps,
    codec,
    codecs: track.codecs || '',
    mimeType: track.mimeType || 'audio/mp4',
    bandwidth: Number(track.bandwidth) || 0,
    audioId: Number(track.audioId) || 0,
    label: bitrateKbps ? `${codec}${lossless ? ' 无损' : ''} ${bitrateKbps} kbps` : `${codec} 音轨`,
    lossless,
    resolved: bitrateKbps > 0,
  };
}

function audioInfoForBvid(bvid, quality = '') {
  const audio = audioCache.get(bvid);
  if (audio && audio.expiresAt > Date.now()) {
    const track = quality === 'aac' && audio.aacFallback ? audio.aacFallback : audio;
    const info = audioInfoForTrack(track, audio.kind === 'durl' ? 'durl' : 'dash');
    if (info) return info;
  }
  const cachedMp3 = mp3Cache.get(bvid);
  if (cachedMp3) {
    try {
      if (fs.statSync(cachedMp3.file).size > 0) {
        return { available: true, source: 'mp3-cache', bitRate: 192, codec: 'MP3', mimeType: 'audio/mpeg', bandwidth: 0, audioId: 0, label: 'MP3 192 kbps', lossless: false, resolved: true };
      }
    } catch { mp3Cache.delete(bvid); }
  }
  return null;
}
// ---------- Subsonic ----------
function subsonicError(res, code, message) {
  if (res.headersSent) return;
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ 'subsonic-response': { status: 'failed', version: VERSION, error: { code, message } } }));
}
function subsonicOk(res, extra = {}) {
  if (res.headersSent) return;
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ 'subsonic-response': { status: 'ok', version: VERSION, ...extra } }));
}
function checkSubsonicAuth(url) {
  const u = url.searchParams.get('u');
  const p = url.searchParams.get('p');
  const t = url.searchParams.get('t');
  const s = url.searchParams.get('s');
  if (u !== config.subsonicUser) return false;
  if (p !== null) return timingSafeEqualStr(p, config.subsonicPass);
  if (t && s) return timingSafeEqualStr(t, crypto.createHash('md5').update(config.subsonicPass + s).digest('hex'));
  return false;
}
function timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a)), bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}
function subsonicSongs(songs) {
  return (songs || []).map((s) => ({
    id: s.id, title: s.title, artist: s.artist, album: s.album, duration: s.duration,
    bitRate: s.bitRate, suffix: s.suffix, contentType: s.contentType, isVideo: false,
    type: 'music', coverArt: s.coverArt,
  }));
}

// ---------- 歌词（LRCLIB / QQ音乐 / 网易云音乐 / Lyrics.ovh） ----------
const LYRICS_CACHE_FILE = path.join(DATA_DIR, 'lyrics-cache.json');
const lyricsCache = new Map();
const LYRICS_TTL_MS = 7 * 24 * 3600 * 1000;
const LYRICS_NEGATIVE_TTL_MS = 30 * 60 * 1000;
const LYRICS_CACHE_MAX = 300;

function loadLyricsCacheFromDisk() {
  const saved = readJson(LYRICS_CACHE_FILE, null);
  if (!saved || typeof saved !== 'object' || !saved.entries) return;
  let loaded = 0;
  for (const [key, entry] of Object.entries(saved.entries)) {
    if (!entry || typeof entry.at !== 'number' || !entry.payload) continue;
    const ttl = entry.payload.found ? LYRICS_TTL_MS : LYRICS_NEGATIVE_TTL_MS;
    if (Date.now() - entry.at > ttl) continue;
    lyricsCache.set(key, entry);
    loaded += 1;
  }
  if (loaded) console.log(`[lyrics-cache] loaded ${loaded} entries`);
}

function saveLyricsCache() {
  try { writePrivate(LYRICS_CACHE_FILE, { savedAt: Date.now(), entries: Object.fromEntries(lyricsCache) }); }
  catch (e) { console.warn(`[lyrics-cache] save failed: ${e.message}`); }
}

function lyricNorm(value) {
  return stripHtml(value).toLowerCase()
    .replace(/[【\[（(][^】\]）)]*[】\]）)]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

function decodeLyricsText(value) {
  return String(value || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/\r\n?/g, '\n')
    .trim();
}

function hasTimedLyrics(text) {
  return /\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/.test(String(text || ''));
}

function scoreLyricCandidate(candidate, title, artist, duration) {
  const titleNeedle = lyricNorm(title);
  const titleHit = lyricNorm(candidate.trackName);
  let score = 0;
  if (titleNeedle && titleHit) {
    if (titleHit === titleNeedle) score += 60;
    else if (titleHit.includes(titleNeedle) || titleNeedle.includes(titleHit)) score += 38;
    else score -= 20;
  }
  if (artist && candidate.artistName) {
    const a = lyricNorm(artist);
    const ca = lyricNorm(candidate.artistName);
    if (a && ca && (a === ca || a.includes(ca) || ca.includes(a))) score += 35;
    else if (a && ca && stripHtml(artist).toLowerCase().includes(stripHtml(candidate.artistName).toLowerCase())) score += 30;
    else if (a && ca) score -= 25;
  }
  const candidateDuration = Number(candidate.duration || 0);
  if (duration > 0 && candidateDuration > 0) {
    const diff = Math.abs(candidateDuration - duration);
    if (diff <= 3) score += 35;
    else if (diff <= 8) score += 25;
    else if (diff <= 15) score += 10;
    else if (diff > 30) score -= 25;
  }
  if (candidate.syncedLyrics) score += 15;
  else if (candidate.plainLyrics) score += 5;
  return score;
}

async function fetchLrclibSearch(params) {
  const response = await fetch(`https://lrclib.net/api/search?${new URLSearchParams(params)}`, {
    headers: { 'User-Agent': 'BiliMusic/0.2 (self-hosted personal music player)', Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`LRCLIB HTTP ${response.status}`);
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

async function findLrclibLyrics(title, artist, duration) {
  const queries = [];
  if (title && artist) queries.push({ track_name: title, artist_name: artist });
  const q = `${title} ${artist}`.trim();
  if (q) queries.push({ q });
  if (title) queries.push({ track_name: title });
  const seenQueries = new Set();

  let best = null;
  let bestScore = -Infinity;
  for (const params of queries) {
    const key = new URLSearchParams(params).toString();
    if (seenQueries.has(key)) continue;
    seenQueries.add(key);
    let rows = [];
    try { rows = await fetchLrclibSearch(params); } catch { rows = []; }
    for (const row of rows) {
      if (!row?.syncedLyrics && !row?.plainLyrics) continue;
      const candidate = {
        provider: 'LRCLIB',
        id: row.id,
        trackName: row.trackName || '',
        artistName: row.artistName || '',
        albumName: row.albumName || '',
        duration: Number(row.duration || 0),
        syncedLyrics: decodeLyricsText(row.syncedLyrics || ''),
        plainLyrics: decodeLyricsText(row.plainLyrics || ''),
      };
      const score = scoreLyricCandidate(candidate, title, artist, duration);
      if (score > bestScore) { best = candidate; bestScore = score; }
    }
    if (bestScore >= 130 && best?.syncedLyrics) break;
  }
  return best && bestScore >= 65 ? best : null;
}

async function fetchQqSearch(query) {
  const url = 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp?' + new URLSearchParams({
    w: query, format: 'json', p: '1', n: '10', cr: '1', new_json: '1',
  });
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, Referer: 'https://y.qq.com/', Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`QQ音乐搜索 HTTP ${response.status}`);
  const data = await response.json();
  return data?.data?.song?.list || [];
}

async function fetchQqLyric(songmid) {
  const url = 'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?' + new URLSearchParams({
    songmid, format: 'json', nobase64: '1',
  });
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, Referer: 'https://y.qq.com/portal/player.html', Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`QQ音乐歌词 HTTP ${response.status}`);
  const data = await response.json();
  return decodeLyricsText(data?.lyric || '');
}

async function findQqLyrics(title, artist, duration) {
  if (!title) return null;
  const queries = [`${title} ${artist}`.trim(), title].filter((q, i, arr) => q && arr.indexOf(q) === i);
  const candidates = [];
  for (const query of queries) {
    let rows = [];
    try { rows = await fetchQqSearch(query); } catch { rows = []; }
    for (const row of rows) {
      const candidate = {
        provider: 'QQ音乐',
        id: row.mid || String(row.id || ''),
        trackName: row.name || row.title || '',
        artistName: (row.singer || []).map((s) => s.name).filter(Boolean).join('/'),
        albumName: row.album?.name || '',
        duration: Number(row.interval || 0),
        syncedLyrics: '',
        plainLyrics: '',
      };
      candidate._score = scoreLyricCandidate(candidate, title, artist, duration);
      candidates.push(candidate);
    }
    if (candidates.some((c) => c._score >= 110)) break;
  }
  const ordered = candidates
    .filter((c) => c.id && c._score >= 65)
    .sort((a, b) => b._score - a._score)
    .slice(0, 3);
  for (const candidate of ordered) {
    try {
      const text = await fetchQqLyric(candidate.id);
      if (!text) continue;
      if (hasTimedLyrics(text)) candidate.syncedLyrics = text;
      else candidate.plainLyrics = text;
      const finalScore = scoreLyricCandidate(candidate, title, artist, duration);
      if (finalScore >= 80) return candidate;
    } catch { /* try next candidate/provider */ }
  }
  return null;
}

async function fetchNeteaseSearch(query) {
  const url = 'https://music.163.com/api/search/get/web?' + new URLSearchParams({
    s: query, type: '1', limit: '10', offset: '0',
  });
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, Referer: 'https://music.163.com/', Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`网易云搜索 HTTP ${response.status}`);
  const data = await response.json();
  return data?.result?.songs || [];
}

async function fetchNeteaseLyric(songId) {
  const url = 'https://music.163.com/api/song/lyric?' + new URLSearchParams({
    id: String(songId), lv: '-1', kv: '-1', tv: '-1',
  });
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, Referer: 'https://music.163.com/', Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`网易云歌词 HTTP ${response.status}`);
  const data = await response.json();
  return decodeLyricsText(data?.lrc?.lyric || data?.klyric?.lyric || '');
}

async function findNeteaseLyrics(title, artist, duration) {
  if (!title) return null;
  const queries = [`${title} ${artist}`.trim(), title].filter((q, i, arr) => q && arr.indexOf(q) === i);
  const candidates = [];
  for (const query of queries) {
    let rows = [];
    try { rows = await fetchNeteaseSearch(query); } catch { rows = []; }
    for (const row of rows) {
      const candidate = {
        provider: '网易云音乐',
        id: row.id,
        trackName: row.name || '',
        artistName: (row.artists || row.ar || []).map((a) => a.name).filter(Boolean).join('/'),
        albumName: row.album?.name || row.al?.name || '',
        duration: Number(row.duration || row.dt || 0) / 1000,
        syncedLyrics: '',
        plainLyrics: '',
      };
      candidate._score = scoreLyricCandidate(candidate, title, artist, duration);
      candidates.push(candidate);
    }
    if (candidates.some((c) => c._score >= 110)) break;
  }
  const ordered = candidates
    .filter((c) => c.id && c._score >= 75)
    .sort((a, b) => b._score - a._score)
    .slice(0, 3);
  for (const candidate of ordered) {
    try {
      const text = await fetchNeteaseLyric(candidate.id);
      if (!text) continue;
      if (hasTimedLyrics(text)) candidate.syncedLyrics = text;
      else candidate.plainLyrics = text;
      const finalScore = scoreLyricCandidate(candidate, title, artist, duration);
      if (finalScore >= 80) return candidate;
    } catch { /* try next candidate/provider */ }
  }
  return null;
}

async function findLyricsOvh(title, artist) {
  if (!title || !artist) return null;
  const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`;
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) return null;
  const data = await response.json();
  const text = decodeLyricsText(data?.lyrics || '');
  if (text.length < 20) return null;
  return {
    provider: 'Lyrics.ovh',
    id: '',
    trackName: title,
    artistName: artist,
    albumName: '',
    duration: 0,
    syncedLyrics: '',
    plainLyrics: text,
  };
}

function lyricPayload(candidate, title, artist) {
  return {
    found: true,
    source: candidate.provider,
    id: candidate.id || '',
    title: candidate.trackName || title,
    artist: candidate.artistName || artist,
    album: candidate.albumName || '',
    duration: Number(candidate.duration || 0),
    syncedLyrics: candidate.syncedLyrics || '',
    plainLyrics: candidate.plainLyrics || '',
  };
}

const LYRICS_PROVIDER_RUNNERS = {
  lrclib: { label: 'LRCLIB', run: (title, artist, duration) => findLrclibLyrics(title, artist, duration) },
  qq: { label: 'QQ音乐', run: (title, artist, duration) => findQqLyrics(title, artist, duration) },
  netease: { label: '网易云音乐', run: (title, artist, duration) => findNeteaseLyrics(title, artist, duration) },
  lyricsovh: { label: 'Lyrics.ovh', run: (title, artist) => findLyricsOvh(title, artist) },
};
const DEFAULT_LYRICS_PROVIDERS = ['lrclib', 'qq', 'netease', 'lyricsovh'];

async function findLyrics(title, artist, duration, providers = DEFAULT_LYRICS_PROVIDERS) {
  const enabled = [...new Set(providers || [])].filter((id) => LYRICS_PROVIDER_RUNNERS[id]);
  const cacheKey = `${lyricNorm(title)}|${lyricNorm(artist)}|${Math.round(duration / 5)}|${enabled.join(',')}`;
  stats.lyricsRequests += 1;
  const cached = lyricsCache.get(cacheKey);
  if (cached) {
    const ttl = cached.payload.found ? LYRICS_TTL_MS : LYRICS_NEGATIVE_TTL_MS;
    if (Date.now() - cached.at < ttl) {
      stats.lyricsCacheHits += 1;
      return cached.payload;
    }
    lyricsCache.delete(cacheKey);
  }

  const remember = (payload) => {
    lyricsCache.set(cacheKey, { at: Date.now(), payload });
    if (lyricsCache.size > LYRICS_CACHE_MAX) {
      let oldestKey = null;
      let oldestAt = Infinity;
      for (const [k, v] of lyricsCache) {
        if (v.at < oldestAt) { oldestAt = v.at; oldestKey = k; }
      }
      if (oldestKey) lyricsCache.delete(oldestKey);
    }
    saveLyricsCache();
    return payload;
  };
  if (!enabled.length) return remember({ found: false, source: '未启用歌词源', tried: [] });

  const runProvider = async (id) => {
    try { return await LYRICS_PROVIDER_RUNNERS[id].run(title, artist, duration); } catch { return null; }
  };

  const results = [];
  results[0] = await runProvider(enabled[0]);
  if (results[0]?.syncedLyrics) return remember(lyricPayload(results[0], title, artist));

  if (enabled.length > 1) {
    const rest = await Promise.allSettled(enabled.slice(1).map((id) => runProvider(id)));
    rest.forEach((result) => results.push(result.status === 'fulfilled' ? result.value : null));
  }

  for (const result of results) {
    if (result?.syncedLyrics) return remember(lyricPayload(result, title, artist));
  }
  for (const result of results) {
    if (result?.plainLyrics) return remember(lyricPayload(result, title, artist));
  }

  return remember({
    found: false,
    source: '多源歌词',
    tried: enabled.map((id) => LYRICS_PROVIDER_RUNNERS[id].label),
  });
}
// ---------- HTTP 服务 ----------
function sendJson(res, obj, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve) => {
    let b = ''; req.on('data', (c) => { if (b.length < 1e6) b += c; }); req.on('end', () => resolve(b));
  });
}
function healthInfo() {
  const ok = !!state.cookies.SESSDATA && !needsRelogin;
  return {
    loggedIn: ok,
    needsRelogin,
    version: VERSION,
    cacheLimitMB: Math.round(CACHE_MAX_BYTES / 1024 / 1024),
    uname: state.uname || '',
    mid: state.mid || '',
    verifiedAt: state.verifiedAt || null,
    refreshedAt: state.lastRefreshAt ? new Date(state.lastRefreshAt).toISOString() : null,
    riskCooldownMs: Math.max(0, riskUntil - Date.now()),
    stats: {
      ...stats,
      searchAvgMs: stats.searches ? Math.round(stats.searchMsSum / stats.searches) : 0,
      streamFirstByteMsAvg: stats.streamRequests ? Math.round(stats.streamFirstByteMsSum / stats.streamRequests) : 0,
      streamResolveMsAvg: stats.streamRequests ? Math.round(stats.streamResolveMsSum / stats.streamRequests) : 0,
      mp3CacheCount: mp3Cache.size,
      mp3CacheMB: Math.round(cacheBytes / 1024 / 1024 * 10) / 10,
      lyricsCacheCount: lyricsCache.size,
      lyricsCacheFileKB: (() => { try { return Math.round(fs.statSync(LYRICS_CACHE_FILE).size / 1024); } catch { return 0; } })(),
    },
  };
}

function serveFileAt(res, filePath, contentType, cacheControl = 'no-store') {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
}

function isAllowedCoverUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && (u.hostname === 'hdslb.com' || u.hostname.endsWith('.hdslb.com'));
  } catch {
    return false;
  }
}

function apiSong(song) {
  const bvid = String(song.id || '').replace(/^bili:/, '');
  const quality = bvid ? audioInfoForBvid(bvid) : null;
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    duration: song.duration,
    bitRate: quality?.bitRate || 0,
    codec: quality?.codec || '',
    qualitySource: quality?.source || '',
    qualityLabel: quality?.label || '',
    cover: song.coverArt && isAllowedCoverUrl(song.coverArt)
      ? `/api/cover?u=${encodeURIComponent(song.coverArt)}`
      : null,
  };
}

async function proxyCover(res, rawUrl) {
  if (!isAllowedCoverUrl(rawUrl)) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: '无效的封面地址' }));
    return;
  }
  try {
    const upstream = await fetch(rawUrl, {
      headers: { 'User-Agent': UA, Referer: 'https://www.bilibili.com/' },
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    const type = upstream.headers.get('content-type') || '';
    if (!upstream.ok || !type.startsWith('image/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('not found');
      return;
    }
    const data = Buffer.from(await upstream.arrayBuffer());
    if (data.length > 6 * 1024 * 1024) {
      res.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('too large');
      return;
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': data.length,
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('not found');
  }
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const p = url.pathname;
    if ((p === '/' || p === '/index.html') && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'index.html'), 'text/html; charset=utf-8', 'no-store');
    }
    if ((p === '/service' || p === '/service/' || p === '/service.html') && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'service.html'), 'text/html; charset=utf-8', 'no-store');
    }
    if (p === '/assets/app.css' && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'app.css'), 'text/css; charset=utf-8', 'no-cache');
    }
    if (p === '/assets/app.js' && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'app.js'), 'application/javascript; charset=utf-8', 'no-cache');
    }
    if (p === '/assets/i18n.js' && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'i18n.js'), 'application/javascript; charset=utf-8', 'no-cache');
    }
    if (p === '/assets/service.js' && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'service.js'), 'application/javascript; charset=utf-8', 'no-cache');
    }
    if (p === '/favicon.svg' && req.method === 'GET') {
      return serveFileAt(res, path.join(PUBLIC_DIR, 'favicon.svg'), 'image/svg+xml', 'public, max-age=86400');
    }
    if (p === '/qrcode.min.js' && req.method === 'GET') {
      return serveFileAt(res, path.join(ROOT_DIR, 'qrcode.min.js'), 'application/javascript; charset=utf-8', 'no-cache');
    }
    if (p === '/health' && req.method === 'GET') {
      return sendJson(res, healthInfo());
    }
    if (p === '/api/search' && req.method === 'GET') {
      const q = String(url.searchParams.get('q') || '').trim().slice(0, 80);
      if (!q) return sendJson(res, { error: '请输入搜索关键词' }, 400);
      try {
        const songs = await biliSearch(q);
        return sendJson(res, { query: q, songs: songs.map(apiSong) });
      } catch (e) {
        return sendJson(res, { error: e.message || '搜索失败' }, 502);
      }
    }
    if (p === '/api/stream' && req.method === 'GET') {
      const id = String(url.searchParams.get('id') || '');
      const bvid = id.replace(/^bili:/, '');
      if (!/^BV[0-9A-Za-z]{10,}$/.test(bvid)) return sendJson(res, { error: '无效的曲目 ID' }, 400);
      const quality = String(url.searchParams.get('quality') || '').toLowerCase() === 'aac' ? 'aac' : '';
      return serveStream(req, res, url, bvid, { preferDirect: true, quality });
    }
    if (p === '/api/audio-info' && req.method === 'GET') {
      const id = String(url.searchParams.get('id') || '');
      const bvid = id.replace(/^bili:/, '');
      if (!/^BV[0-9A-Za-z]{10,}$/.test(bvid)) return sendJson(res, { error: '无效的曲目 ID' }, 400);
      const quality = String(url.searchParams.get('quality') || '').toLowerCase() === 'aac' ? 'aac' : '';
      try {
        let info = audioInfoForBvid(bvid, quality);
        if (!info || info.source === 'mp3-cache') {
          try {
            await resolveAudio(bvid);
            const resolvedInfo = audioInfoForBvid(bvid, quality);
            if (resolvedInfo) info = resolvedInfo;
          } catch (e) {
            if (!info) throw e;
          }
        }
        if (!info) return sendJson(res, { id: `bili:${bvid}`, available: false, error: '暂未取得音质信息' }, 502);
        return sendJson(res, { id: `bili:${bvid}`, ...info });
      } catch (e) {
        return sendJson(res, { id: `bili:${bvid}`, available: false, error: e.message || '音质解析失败' }, 502);
      }
    }
    if (p === '/api/lyrics' && req.method === 'GET') {
      const title = String(url.searchParams.get('title') || '').trim().slice(0, 100);
      const artist = String(url.searchParams.get('artist') || '').trim().slice(0, 100);
      const duration = Number(url.searchParams.get('duration') || 0) || 0;
      let providers = DEFAULT_LYRICS_PROVIDERS;
      if (url.searchParams.has('providers')) {
        const raw = String(url.searchParams.get('providers') || '').trim().toLowerCase();
        providers = raw
          ? raw.split(',').map((id) => id.trim()).filter((id, index, arr) => LYRICS_PROVIDER_RUNNERS[id] && arr.indexOf(id) === index)
          : [];
      }
      if (!title) return sendJson(res, { found: false, source: providers.length ? '多源歌词' : '未启用歌词源' });
      try {
        return sendJson(res, await findLyrics(title, artist, duration, providers));
      } catch (e) {
        return sendJson(res, { error: e.message || '歌词服务暂时不可用' }, 502);
      }
    }
    if (p === '/api/cover' && req.method === 'GET') {
      return proxyCover(res, url.searchParams.get('u') || '');
    }    if (p === '/login/qr' && req.method === 'POST') {
      try {
        const { data } = await httpJson(`${PASSPORT}/x/passport-login/web/qrcode/generate`, { cookie: false, timeout: 8000 });
        if (data?.code !== 0 || !data.data?.url) return sendJson(res, { error: `生成二维码失败 code=${data?.code}` }, 400);
        pendingQr = { key: data.data.qrcode_key, at: Date.now(), url: data.data.url };
        return sendJson(res, { url: data.data.url, key: data.data.qrcode_key });
      } catch (e) { return sendJson(res, { error: e.message }, 502); }
    }
    if (p === '/login/poll' && req.method === 'GET') {
      const key = url.searchParams.get('key') || pendingQr?.key;
      if (!key) return sendJson(res, { status: '-1', message: '缺少二维码 key' }, 400);
      try {
        const { res: pr, data } = await httpJson(`${PASSPORT}/x/passport-login/web/qrcode/poll?qrcode_key=${encodeURIComponent(key)}`, { cookie: false, timeout: 8000 });
        const code = data?.data?.code;
        if (code !== 0) return sendJson(res, { status: code ?? '-1', message: data?.data?.message || data?.message || '' });
        // 成功：保存全部新 cookie
        applySetCookies(pr);
        const qurl = data.data.url || '';
        if (qurl) {
          try {
            const u = new URL(qurl);
            for (const n of ['SESSDATA', 'bili_jct', 'DedeUserID', 'DedeUserID__ckMd5', 'sid']) {
              const v = u.searchParams.get(n);
              if (v && !state.cookies[n]) state.cookies[n] = v;
            }
          } catch {}
        }
        if (data?.data?.refresh_token) state.refreshToken = data.data.refresh_token;
        state.lastRefreshAt = 0;
        saveState();
        await fetchBuvid();
        const ok = await verifyNav(true);
        if (!ok) return sendJson(res, { status: '-1', message: '扫码成功但登录态验证失败' });
        pendingQr = null;
        console.log(`[auth] login ok mid=${lastNav.mid} uname=${lastNav.uname}`);
        return sendJson(res, { status: 0, uname: lastNav.uname, mid: lastNav.mid });
      } catch (e) { return sendJson(res, { status: '-1', message: e.message }, 502); }
    }
    if (p.startsWith('/rest/')) {
      const restMatch = p.match(/^\/rest\/([^/]+?)(?:\.view)?$/);
      if (!restMatch) return sendJson(res, { error: 'not found' }, 404);
      if (!checkSubsonicAuth(url)) return subsonicError(res, 40, 'Subsonic 用户名或密码错误');
      const endpoint = restMatch[1];
      if (endpoint === 'ping') return subsonicOk(res);
      if (endpoint === 'search3') {
        const q = String(url.searchParams.get('query') || '').trim();
        const count = Math.min(Number(url.searchParams.get('songCount') || 10) || 10, 20);
        if (!q) return subsonicOk(res, { searchResult3: { song: [] } });
        try {
          const songs = await biliSearch(q);
          return subsonicOk(res, { searchResult3: { song: subsonicSongs(songs.slice(0, count)) } });
        } catch (e) {
          return subsonicError(res, 70, e.message);
        }
      }
      if (endpoint === 'stream') {
        const id = String(url.searchParams.get('id') || '');
        const bvid = id.replace(/^bili:/, '');
        if (!/^BV[0-9A-Za-z]{10,}$/.test(bvid)) return subsonicError(res, 70, '无效的曲目 ID');
        return serveStream(req, res, url, bvid);
      }
      return subsonicError(res, 0, `不支持的 Subsonic 接口: ${endpoint}`);
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'not found' }));
  } catch (e) {
    stats.lastError = e.message;
    console.error('[error]', e.message);
    if (!res.headersSent) { try { subsonicError(res, 70, '内部错误'); } catch {} }
    else try { res.destroy(); } catch {}
  }
});

loadMp3Cache();
loadLyricsCacheFromDisk();
server.listen(PORT, BIND_HOST, () => {
  console.log(`bilibili-music-subsonic 已启动: http://${BIND_HOST}:${PORT}`);
  console.log(`数据目录: ${DATA_DIR} | 缓存上限: ${Math.round(CACHE_MAX_BYTES / 1024 / 1024)} MB | ffmpeg: ${FFMPEG}`);
});
// 启动时验证登录态并预取 WBI；之后每 6 小时检查/续期 Cookie
setTimeout(async () => {
  if (state.cookies.SESSDATA) {
    await verifyNav(true);
    await refreshCookiesIfNeeded();
  } else {
    await fetchBuvid();
    try { await ensureWbi(); } catch {}
  }
}, 3000);
setInterval(() => { refreshCookiesIfNeeded().catch(() => {}); }, 6 * 3600 * 1000);
setInterval(async () => {
  if (state.cookies.SESSDATA) {
    const ok = await verifyNav(true);
    if (!ok && needsRelogin) console.warn('[auth] 登录态已失效，请在管理页重新扫码');
  }
}, 12 * 3600 * 1000);
