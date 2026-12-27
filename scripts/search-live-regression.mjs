import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BASE = process.argv[2] || process.env.BILI_MUSIC_BASE || 'http://127.0.0.1:3778';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const BAD_ARTISTS = new Set(['根据', '泪目', '片尾曲', '孙浩深情', '小盼弟演员', '版本', '循环歌单', '根据完整版', '表演者']);
const BAD_TITLE_HINTS = ['陈翔六点半', '动漫解说', 'vlog', '教程', '游戏解说', '漫展', '科普', '影视解说'];

const cases = [
  // 热门：应精确命中歌名/歌手，且不能被普通视频占据。
  { category: '热门', query: '晴天', expectTitle: '晴天', expectArtist: '周杰伦' },
  { category: '热门', query: '夜曲', expectTitle: '夜曲', expectArtist: '周杰伦' },
  { category: '热门', query: '青花瓷', expectTitle: '青花瓷', expectArtist: '周杰伦' },
  { category: '热门', query: '陈奕迅 十年', expectTitle: '十年', expectArtist: '陈奕迅' },
  { category: '热门', query: 'Shape of You', expectTitle: 'shape of you', expectArtist: 'Ed Sheeran' },
  { category: '热门-歌手', query: '周杰伦', expectArtist: '周杰伦', expectAllArtist: true },

  // 冷门：验证冷门/经典歌曲不会被普通视频淹没。
  { category: '冷门', query: '搁浅', expectTitle: '搁浅', expectArtist: '周杰伦' },
  { category: '冷门', query: '半岛铁盒', expectTitle: '半岛铁盒', expectArtist: '周杰伦' },
  { category: '冷门', query: '红豆', expectTitle: '红豆', expectArtist: '王菲' },
  { category: '冷门', query: '天黑黑', expectTitle: '天黑黑', expectArtist: '孙燕姿' },
  { category: '冷门', query: '左手指月', expectTitle: '左手指月', expectArtist: '萨顶顶' },
  { category: '普通词歌名', query: '主角', expectTitle: '主角', expectArtist: '王菲' },

  // 不存在：应空结果，而不是返回无关视频。
  { category: '不存在', query: '不存在的歌名zxqkj', requireEmpty: true },
  { category: '不存在', query: 'zzzqqq不存在的冷门歌曲', requireEmpty: true },
  { category: '不存在', query: 'aaaa不存在的歌abc123', requireEmpty: true },

  // 错别字/错误词：允许空；若返回结果，必须是与完整错误词相关的标题，而不是自动纠错成无关歌曲。
  { category: '错误词', query: '青花瓷错字', allowEmpty: true },
  { category: '错误词', query: '陈奕迅十年错', allowEmpty: true },
  { category: '错误词', query: 'Shape of Your', allowEmpty: true },
  { category: '错误词', query: '晴天错版', allowEmpty: true },

  // 输入错误：验证边界和异常输入不崩溃。
  { category: '错误输入', query: '', expectedStatus: 400 },
  { category: '错误输入', query: '   ', expectedStatus: 400 },
  { category: '错误输入', query: '<script>alert(1)</script>', allowedStatuses: [200, 400, 502] },
  { category: '错误输入', query: '../../etc/passwd', allowedStatuses: [200, 400, 502] },
];

function norm(value) {
  return String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

function titleMatch(songTitle, expected) {
  const a = norm(songTitle);
  const b = norm(expected);
  return a === b || a.includes(b) || b.includes(a);
}

function artistMatch(artist, expected) {
  const a = norm(artist);
  const b = norm(expected);
  return a === b || a.includes(b) || b.includes(a);
}

async function callSearch(query) {
  const url = `${BASE}/api/search?q=${encodeURIComponent(query)}`;
  const t0 = Date.now();
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = null; }
  return { status: res.status, data, text, ms: Date.now() - t0 };
}

function validateSong(song, query) {
  const errors = [];
  if (!song || typeof song !== 'object') return ['结果不是对象'];
  const title = String(song.title || '');
  const artist = String(song.artist || '');
  const duration = Number(song.duration);
  const id = String(song.id || '');
  if (!title) errors.push('title 为空');
  if (!artist) errors.push('artist 为空');
  if (!Number.isFinite(duration) || duration < 90 || duration > 900) errors.push(`duration=${duration} 不在 90-900s`);
  if (!/^bili:BV[0-9A-Za-z]{10,}$/.test(id)) errors.push(`id 非法: ${id}`);
  const t = title.toLowerCase();
  if (BAD_TITLE_HINTS.some((hint) => t.includes(hint))) errors.push(`标题含普通视频提示: ${title}`);
  if (BAD_ARTISTS.has(norm(artist))) errors.push(`歌手为坏值: ${artist}`);
  if (query) {
    const tokens = query.toLowerCase().split(/[\s,，]+/).filter(Boolean).map(norm).filter(Boolean);
    if (tokens.length) {
      const haystack = norm(`${title} ${artist}`);
      const covered = tokens.filter((token) => haystack.includes(token)).length;
      const required = tokens.length <= 2 ? tokens.length : Math.ceil(tokens.length * 0.6);
      if (covered < required) errors.push(`结果与查询词覆盖不足 ${covered}/${tokens.length}: ${title} / ${artist}`);
    }
  }
  return errors;
}

const results = [];
let passed = 0;

for (let i = 0; i < cases.length; i += 1) {
  const c = cases[i];
  const state = { ...c, status: 0, count: 0, actual: '', problems: [], pass: false, ms: 0 };
  try {
    const r = await callSearch(c.query);
    state.status = r.status;
    state.ms = r.ms;
    if (c.expectedStatus !== undefined) {
      state.pass = r.status === c.expectedStatus;
      if (!state.pass) state.problems.push(`期望 HTTP ${c.expectedStatus}，实际 ${r.status}`);
    } else if (c.allowedStatuses) {
      state.pass = c.allowedStatuses.includes(r.status);
      if (!state.pass) state.problems.push(`HTTP ${r.status} 不在允许列表`);
    } else if (r.status === 400 || r.status >= 500) {
      state.pass = false;
      state.problems.push(`HTTP ${r.status} ${r.text.slice(0, 120)}`);
    } else {
      const songs = Array.isArray(r.data?.songs) ? r.data.songs : [];
      state.count = songs.length;
      if (c.requireEmpty) {
        state.pass = songs.length === 0;
        if (!state.pass) state.problems.push(`期望空结果，实际 ${songs.length} 条: ${songs.slice(0, 3).map((s) => `${s.title}/${s.artist}`).join(' | ')}`);
      } else if (!songs.length) {
        state.pass = Boolean(c.allowEmpty);
        if (!state.pass) state.problems.push('无结果');
      } else {
        state.pass = true;
        if (c.expectTitle && !songs.slice(0, 3).some((s) => titleMatch(s.title, c.expectTitle))) {
          state.pass = false;
          state.problems.push(`前 3 条缺少期望歌名 ${c.expectTitle}: ${songs.slice(0, 3).map((s) => `${s.title}/${s.artist}`).join(' | ')}`);
        }
        if (c.expectArtist) {
          const top = songs.slice(0, 5);
          const matchPool = c.expectAllArtist ? songs : top;
          const matches = matchPool.filter((s) => artistMatch(s.artist, c.expectArtist));
          if (c.expectAllArtist ? matches.length !== songs.length : matches.length === 0) {
            state.pass = false;
            state.problems.push(`缺少期望歌手 ${c.expectArtist}: ${top.map((s) => `${s.title}/${s.artist}`).join(' | ')}`);
          }
        }
        for (const song of songs) {
          const songErrors = validateSong(song, c.allowEmpty ? c.query : null);
          if (songErrors.length) {
            state.pass = false;
            state.problems.push(`${song.title}/${song.artist}: ${songErrors.join('; ')}`);
          }
        }
      }
      state.actual = songs.slice(0, 5).map((s) => `${s.title}/${s.artist}`).join(' | ') || (r.data?.error ? `error=${r.data.error}` : '空');
    }
  } catch (e) {
    state.pass = false;
    state.problems.push(`请求异常: ${e.message}`);
  }
  state.actual = state.actual || `HTTP ${state.status} ${state.ms}ms`;
  results.push(state);
  if (state.pass) passed += 1;
  const flag = state.pass ? 'PASS' : 'FAIL';
  console.log(`[${flag}] ${state.category} "${state.query}" -> count=${state.count} ${state.actual}${state.problems.length ? ' problems=' + state.problems.join('; ') : ''}`);
  if (i < cases.length - 1) await sleep(1300);
}

// 缓存一致性：同一查询应返回相同候选。
try {
  const a = await callSearch('晴天');
  await sleep(300);
  const b = await callSearch('晴天');
  const idsA = (a.data?.songs || []).map((s) => s.id).join(',');
  const idsB = (b.data?.songs || []).map((s) => s.id).join(',');
  const cachePass = a.status === 200 && b.status === 200 && idsA === idsB && idsA.length > 0;
  results.push({ category: '缓存一致性', query: '晴天', status: a.status, count: (a.data?.songs || []).length, actual: idsA, pass: cachePass, problems: cachePass ? [] : ['两次查询结果不一致'] });
  passed += cachePass ? 1 : 0;
  console.log(`[${cachePass ? 'PASS' : 'FAIL'}] 缓存一致性 "晴天" -> ${idsA}`);
} catch (e) {
  console.log(`[FAIL] 缓存一致性 "晴天" -> ${e.message}`);
}

console.log(`\n结果: ${passed}/${results.length} 通过，基础 ${BASE}`);
if (passed !== results.length) process.exit(1);
