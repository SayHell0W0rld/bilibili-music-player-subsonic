// Search metadata parsing and ranking for Bilibili public audio results.
// Kept dependency-free so it can be unit-tested and reused by the HTTP service.

const COMPILATION_RE = /(合集|歌单|盘点|串烧|联唱|连唱|medley|\+[^+]{1,30}\+|精选|全集|合辑|循环歌单|单曲循环|一小时|小时|分钟|\d+\s*首|top\s*\d+|playlist|完整专辑|专辑合集|精选集|歌曲集|金曲|热歌|经典歌曲|歌曲精选)/i;
const EDITION_RE = /(官方\s*mv|官方\s*m\/v|官方完整版|官方音频|官方版|official\s*(?:mv|video|audio)|4k\s*修复版?|4k|2k|8k|2160p\s*修复版?|2160p|1080p|720p|高清修复|高清|超清|修复版|修复|hi-?res\s*无损音质|hi-?res|无损音质|无损|高音质|动态歌词|歌词版|完整版|纯享版|纯享|音乐视频|原版\s*mv|原版mv|原版|重制版|杜比视界|杜比|收藏级|画质|官方|mv|m\/v|中英字幕|字幕)/gi;
const EDITION_TEST_RE = /(官方|official|mv|m\/v|4k|2k|8k|2160p|1080p|720p|高清|超清|修复|无损|hi-?res|高音质|母带|完整版|纯享|歌词|music\s*video|音乐视频|原版|重制|杜比|画质|字幕|lyrics?)/i;
const OFFICIAL_RE = /(官方\s*(?:mv|m\/v|music\s*video|audio|完整版|版|音频)|official\s*(?:mv|video|audio)|原版\s*mv|原版mv|官方)/i;
const LOSSLESS_RE = /(无损|hi-?res|高音质|母带|flac|杜比)/i;
const HQ_RE = /(4k|2160p|1080p|hi-?res|无损|高音质|修复版|修复|重制|杜比|母带)/i;
const MV_RE = /(?:^|[^a-z])m\/?v(?:[^a-z]|$)|music\s*video|音乐视频/i;
const ALBUM_CONTEXT_RE = /(专辑|新专辑|收录|出自|album|ep)/i;
const MUSIC_SIGNAL_RE = /(歌曲|单曲|新歌|音乐|主题曲|片头曲|片尾曲|插曲|原声|OST|MV|m\/v|官方音频|无损|hi-?res|动态歌词|歌词版|原唱|翻唱|演唱|歌手|专辑|声乐|虚拟歌手|synthesizer\s*v|vocaloid)/i;
const ARTIST_STOP_RE = /^(?:这才是|这是|这个|那个|超好听|好听|神级|最强|顶级|全网|高清|完整|纯享|原版|翻唱|cover|mv|官方|动态歌词|歌词|无损|高音质|收藏|推荐|精选|经典|热门|一首|歌曲|音乐|听歌|循环|单曲|新歌|新单|最新单曲|单曲循环|音乐视频|现场|live|伴奏|纯音乐|泪目|感人|泪崩|破防|惊艳|震撼|太好听|绝了|神仙|片尾曲|片头曲|主题曲|插曲|原声|ost|表演者|演唱者)$/i;
const LYRIC_HINT_RE = /[，。！？!?].{4,}|[“”‘’「」『』]/;
const SEPARATOR_RE = /\s{2,}|\s*[-–—|｜丨:：_]\s*|[「」『』“”"‘’]/g;

const VERSION_NOISE_RE = /(?:弦乐版|钢琴版|吉他版|器乐版|伴奏版|翻唱版|女声版|男声版|现场版|纯音乐版|演奏版|改编版|填词版|remix版|dj版|加速版|慢速版|升调版|降调版|(?:^|[\s|｜，,。.!！】\]\)）\(（])(?!(?:[A-Za-z0-9]{1,6})?(?:修复版|完整版|官方版|原版|高清版|超清版|无损版|纯享版|正式版|歌词版|动态歌词版|重制版|mv版))[\p{Script=Han}A-Za-z0-9]{1,6}版(?=[\s|｜，,。.!！】\]\)）]|$))/iu;
const NOISE_RULES = [
  { label: 'cover', re: /(翻唱|翻弹|合唱|(?:\bai\s*)?cover\b|二创|填词|改词)/i, penalty: 78 },
  { label: 'instrument', re: /(钢琴|吉他|指弹|尤克里里|古筝|小提琴|伴奏|消音|卡拉\s*ok|ktv|midi|鼓谱|乐谱|曲谱|琴谱|简谱|五线谱|教程|教学|指法|独奏|演奏|萨克斯|口琴|架子鼓|instrumental|beatbox|bbox|口技|连读|发音|口语|音标|英语学习|听力|读音)/i, penalty: 82 },
  { label: 'remix', re: /(remix|\bdj\b|dj版|mashup|混剪|鬼畜|变速|加速版|慢速|降调|升调|slowed|nightcore|8d|环绕|hardtekk|wota艺|relx)/i, penalty: 62 },
  { label: 'version', re: VERSION_NOISE_RE, penalty: 64 },
  { label: 'live', re: /(现场版|live版|演唱会|音乐节|现场|\blive\b|星光大赏|晚会|舞台|直拍|饭拍|表演|献唱)/i, penalty: 20 },
  { label: 'fragment', re: /(试听片段|片段|切片|剪辑|卡点|短视频|录屏|reaction|解说|乐评|赏析|评价|解析|榜单|音画同步|同步率|科普|幕后|抖音|快手|旗袍|热舞|舞蹈|穿搭|街拍|整活|挑战|zumba|尊巴|健身|燃脂|根据[^，。！？]{0,24}(?:创作|制作|剪辑))/i, penalty: 72 },
];
const COMPILATION_RULE = { label: 'compilation', re: COMPILATION_RE, penalty: 92 };
const STRONG_NOISE_LABELS = new Set(['cover', 'instrument', 'remix', 'version', 'live', 'fragment', 'compilation']);

function decodeHtml(value) {
  return String(value || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
}

export function stripHtml(value) {
  return decodeHtml(value).replace(/\s+/g, ' ').trim();
}

function normalizeText(value) {
  return decodeHtml(value).normalize('NFKC');
}

export function normKey(value) {
  return normalizeText(value).toLowerCase()
    .replace(/[\s\u3000·•,，。.!！?？'"“”‘’「」『』《》【】\[\]（）()\-–—_|｜:：/\\]+/g, '');
}

export function tokenizeQuery(query) {
  return normalizeText(query)
    .toLowerCase()
    .split(/[\s,，、]+/)
    .map((token) => normKey(token))
    .filter(Boolean);
}

function cleanBracketDecorations(text, query) {
  const q = normalizeText(query);
  return normalizeText(text).replace(/([【\[（(])([^】\]）)]*)([】\]）)])/g, (match, open, inner, close) => {
    const body = inner.trim();
    if (!body) return ' ';
    const pair = `${open}${close}`;
    if (EDITION_TEST_RE.test(body) || NOISE_RULES.some((rule) => rule.re.test(body) && !rule.re.test(q))) return ' ';
    if (/字幕|lyrics?|official|audio|video/i.test(body)) return ' ';
    if (pair === '（）' || pair === '()') return body.length <= 12 ? ` ${body} ` : ' ';
    if (body.length > 18 || LYRIC_HINT_RE.test(body)) return ' ';
    return ` ${body} `;
  });
}

function stripEditionTerms(text) {
  return normalizeText(text)
    .replace(EDITION_RE, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—|｜丨:：,，·•_/]+|[\s\-–—|｜丨:：,，·•_/]+$/g, '')
    .trim();
}

function cleanTitleText(text) {
  let value = stripEditionTerms(cleanBracketDecorations(text, ''));
  value = value
    .replace(/[「」『』“”"‘’]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—|｜丨:：,，·•_/]+|[\s\-–—|｜丨:：,，·•_/]+$/g, '')
    .trim();
  return value.slice(0, 80);
}

function cleanSegment(text, query) {
  let value = cleanBracketDecorations(text, query);
  value = stripEditionTerms(value);
  value = value
    .replace(/\b(?:新单|最新单曲|全新单曲|新歌)\b/gi, ' ')
    .replace(/新单|最新单曲|全新单曲|新歌/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—|｜丨:：,，·•_/]+|[\s\-–—|｜丨:：,，·•_/]+$/g, '')
    .trim();
  return value;
}

function isLyricSegment(segment) {
  const s = String(segment || '').trim();
  if (!s) return true;
  if (LYRIC_HINT_RE.test(s)) return true;
  if (/^[‘’“”"「」『』]/.test(s)) return true;
  return false;
}

function isNoiseSegment(segment, query) {
  const s = String(segment || '').trim();
  if (!s) return true;
  if (ARTIST_STOP_RE.test(s)) return true;
  return NOISE_RULES.some((rule) => rule.re.test(s) && !rule.re.test(normalizeText(query)))
    || (COMPILATION_RE.test(s) && !COMPILATION_RE.test(normalizeText(query)));
}

function isPlausibleArtistCandidate(value) {
  const s = String(value || '').trim();
  if (!s || s.length > 40) return false;
  const latin = /^[A-Za-z0-9][A-Za-z0-9 .&'\-]{1,39}$/.test(s);
  if (latin) return true;
  const pureCjk = /^[\p{Script=Han}·]{2,10}$/u.test(s);
  if (pureCjk) {
    return !/(账号|同步率|音画|高达|成为|化身|科普|老师|评价|解析|翻唱|教程|教学|演唱会|无损|完整版|音乐视频|工作室|频道|篇|才是)/.test(s);
  }
  const mixed = /^[\p{Script=Han}A-Za-z· .&'\-]{2,24}$/u.test(s);
  return mixed && /\p{Script=Han}/u.test(s) && /[A-Za-z]/.test(s) && !/[0-9%]/.test(s)
    && !/(账号|同步率|音画|高达|成为|化身|科普|老师|评价|解析|翻唱|教程|教学|现场|演唱会|无损|完整版|工作室|频道)/.test(s);
}

function cleanArtistCandidate(raw, query) {
  const rawText = String(raw || '');
  if (/[，。！？!?]/.test(rawText)) return '';
  let value = cleanBracketDecorations(raw, query);
  value = value.replace(/原唱|演唱者|演唱/gi, ' ');
  value = stripEditionTerms(value);
  value = value
    .replace(/[《》"“”'‘’「」『』]/g, ' ')
    .replace(/(?:在|用).*?(?:听|试听)\s*/i, ' ')
    .replace(/^(?:歌手|原唱|演唱者|Artist|By)\s*[:：]?\s*/i, ' ')
    .replace(/\b(?:新单|最新单曲|全新单曲|新歌)\b/gi, ' ')
    .replace(/新单|最新单曲|全新单曲|新歌/gi, ' ')
    .replace(/[!！?？,，。:：;；]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—|｜丨:：,，·•_/]+|[\s\-–—|｜丨:：,，·•_/]+$/g, '')
    .trim();
  if (/\p{Script=Han}/u.test(value) && /\s/.test(value)) value = value.split(/\s+/)[0];
  if (value.endsWith('的')) return '';
  if (!value || !normKey(value)) return '';
  if (value.length > 24) return '';
  if (LYRIC_HINT_RE.test(value)) return '';
  if (ARTIST_STOP_RE.test(value)) return '';
  if (NOISE_RULES.some((rule) => rule.re.test(value) && !rule.re.test(normalizeText(query)))) return '';
  if (/(?:弦乐版|钢琴版|吉他版|器乐版|伴奏版|翻唱版|女声版|男声版|现场版|纯音乐版|演奏版|改编版|填词版)$/i.test(value)) return '';
  if (!isPlausibleArtistCandidate(value)) return '';
  return value.slice(0, 60);
}

function stripQuotedLyrics(text, query) {
  const qTokens = tokenizeQuery(query);
  return normalizeText(text).replace(/([“\"「『‘])([^”\"」』’]{2,100})([”\"」』’])/g, (match, _open, inner) => {
    const n = normKey(inner);
    if (!n) return ' ';
    if (n.length <= 3) return match;
    if (qTokens.some((token) => token.length >= 2 && (n.includes(token) || token.includes(n)))) return match;
    return ' ';
  });
}

function extractArtistFromPrefix(prefix, query, titleNorm) {
  const qTokens = tokenizeQuery(query).filter((token) => token !== titleNorm && !titleNorm.includes(token));
  let cleaned = stripQuotedLyrics(cleanBracketDecorations(prefix, query), query);
  cleaned = stripEditionTerms(cleaned).replace(/[｜|丨]+/g, ' ').trim();
  if (!cleaned) return '';

  // e.g. "孙浩深情献唱", "孙浩演唱王菲", "感人！孙浩深情献唱" -> 孙浩
  const lastClause = cleaned.split(/[！!。，,；;|｜]+/).map((part) => part.trim()).filter(Boolean).pop() || cleaned;
  const performer = lastClause.match(/^(.+?)(?:深情)?(?:献唱|演唱|演唱者|表演者|演绎|表演)/);
  const performerArtist = performer ? cleanArtistCandidate(performer[1], query) : '';
  if (performerArtist) return performerArtist;

  // e.g. "在百万豪装录音棚大声听陈奕迅" -> 陈奕迅
  const marker = cleaned.match(/(?:大声听|试听|听|歌手|原唱|演唱者|By)\s*[:：]?\s*(.+)$/i);
  const markerValue = marker ? cleanArtistCandidate(marker[1].replace(/的\s*$/, ''), query) : '';
  if (markerValue) return markerValue;

  for (const token of qTokens) {
    if (token.length < 2) continue;
    if (normKey(cleaned).includes(token)) {
      // Keep the surrounding phrase only when it is short; otherwise return the query token itself.
      const direct = cleanArtistCandidate(cleaned, query);
      if (direct && direct.length <= 16 && normKey(direct).includes(token)) return direct;
      return token;
    }
  }

  if (/\p{Script=Han}/u.test(cleaned) && /\s/.test(cleaned)) {
    const firstToken = cleanArtistCandidate(cleaned.split(/\s+/)[0], query);
    if (firstToken) return firstToken;
  }
  return cleanArtistCandidate(cleaned, query);
}

function extractArtistFromSuffix(suffix, query) {
  const cleaned = stripQuotedLyrics(cleanBracketDecorations(suffix, query), query);
  const marker = cleaned.match(/(?:表演者|演唱者|原唱|歌手)\s*[:：]\s*([^\s,，;；|｜/]+)/);
  const markerArtist = marker ? cleanArtistCandidate(marker[1], query) : '';
  if (markerArtist) return markerArtist;
  const parts = cleaned
    .split(/[\-–—|｜丨:：,，·•_/\n「」『』“”"‘’]+/)
    .map((part) => cleanArtistCandidate(part, query))
    .filter(Boolean);
  return parts.find((part) => !isLyricSegment(part) && !isNoiseSegment(part, query)) || '';
}

function pickArtistForQuotedTitle(before, after, query, titleNorm) {
  const artistTokens = tokenizeQuery(query)
    .filter((token) => token.length >= 2 && token !== titleNorm && !titleNorm.includes(token));
  const prefix = extractArtistFromPrefix(before, query, titleNorm);
  const suffix = extractArtistFromSuffix(after, query);
  const hitToken = (candidate) => artistTokens.some((token) => normKey(candidate).includes(token));
  if (prefix && hitToken(prefix)) return prefix;
  if (suffix && hitToken(suffix)) return suffix;
  if (suffix && !prefix) return suffix;
  if (prefix && !suffix) return prefix;
  if (prefix && /(?:经典|华语|热门|歌曲|金曲|无损|完整|原版|现场|MV|歌词|合集|精选)/i.test(prefix) && suffix) return suffix;
  return prefix || suffix || '';
}

function queryMatchScore(segmentNorm, qNorm, qTokens, segmentText = '') {
  if (!segmentNorm || !qNorm) return 0;
  if (segmentNorm === qNorm) return 4;
  if (qTokens.length > 1 && qTokens.includes(segmentNorm)) return 3;
  if (segmentText) {
    const words = segmentText.split(/\s+/).map((word) => normKey(word)).filter(Boolean);
    if (words.length > 1 && words.every((word) => qTokens.includes(word))) return 3.5;
  }
  if (segmentNorm.length >= 2 && (segmentNorm.includes(qNorm) || qNorm.includes(segmentNorm))) return 2;
  if (qTokens.some((token) => token.length >= 2 && (segmentNorm.includes(token) || token.includes(segmentNorm)))) return 1;
  return 0;
}

function splitTitleSegments(text, query) {
  const prepared = cleanBracketDecorations(text, query);
  const qNorm = normKey(query);
  const qTokens = tokenizeQuery(query);
  let parts = prepared
    .split(SEPARATOR_RE)
    .map((part) => cleanSegment(part, query))
    .filter((part) => part && !isLyricSegment(part))
    .filter((part) => !NOISE_RULES.some((rule) => rule.re.test(part) && !rule.re.test(normalizeText(query))));

  if (parts.length === 1) {
    const segment = parts[0];
    const words = segment.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && normKey(segment) !== qNorm) {
      // Split "歌手 歌名" when both single-space halves are query tokens.
      if (qTokens.length === 2) {
        for (let size = 1; size < words.length; size += 1) {
          const left = normKey(words.slice(0, size).join(' '));
          const right = normKey(words.slice(size).join(' '));
          if ((left === qTokens[0] && right === qTokens[1]) || (left === qTokens[1] && right === qTokens[0])) {
            parts = [words.slice(0, size).join(' '), words.slice(size).join(' ')];
            break;
          }
        }
      }
      // Keep a one-token query followed by an artist in a single-space title.
      if (parts.length === 1) {
        for (let size = 1; size <= Math.min(3, words.length - 1); size += 1) {
          const first = words.slice(0, size).join(' ');
          const rest = words.slice(size).join(' ');
          if (qNorm && (normKey(first) === qNorm || normKey(rest) === qNorm)) {
            parts = [first, rest];
            break;
          }
        }
      }
    }
  }

  return parts;
}

export function parseSongMeta(rawTitle, uploader, query, options = {}) {
  const raw = normalizeText(rawTitle);
  const q = normalizeText(query);
  const qNorm = normKey(q);
  const qTokens = tokenizeQuery(q);
  const artistHint = Boolean(options.artistHint);
  let working = raw;
  let title = '';
  let artist = '';
  let titleFromQuote = false;
  let artistFromTitle = false;
  let leadArtist = '';

  // Leading 【...】 / [...] can be a title header, an artist prefix, or a decorative tag.
  const lead = working.match(/^[【\[]([^】\]]{1,90})[】\]]\s*(.*)$/);
  if (lead) {
    const inner = lead[1].trim();
    const rest = lead[2].trim();
    const rawParts = inner.split(/[｜|·•]/).map((part) => part.trim()).filter(Boolean);
    const parts = rawParts.map((part) => cleanSegment(part, q)).filter(Boolean);
    const headerPart = rawParts.length > 1 && qNorm
      ? rawParts.find((part) => {
        const n = normKey(part);
        return n && (n === qNorm || n.includes(qNorm) || qNorm.includes(n));
      })
      : '';
    const firstRawPart = rawParts[0] || '';
    const firstCleanPart = firstRawPart ? cleanTitleText(firstRawPart) : '';
    const editionTail = rawParts.slice(1).some((part) => EDITION_TEST_RE.test(part));
    const restStartsWithTitleQuote = /^[《「『“"]/.test(rest);
    const headerTitle = editionTail && firstCleanPart && !EDITION_TEST_RE.test(firstRawPart)
      && !COMPILATION_RE.test(rest) && !restStartsWithTitleQuote ? firstCleanPart : '';
    if (headerTitle) {
      title = headerTitle;
      titleFromQuote = true;
      artist = extractArtistFromPrefix(rest, q, normKey(title)) || extractArtistFromSuffix(rest, q);
      if (!artist && artistHint && isSimpleCjkQuery(q)) artist = q.trim();
      artistFromTitle = Boolean(artist);
      working = '';
    } else if (headerPart && normKey(headerPart) === qNorm && !artistHint
      && !COMPILATION_RE.test(rest) && !restStartsWithTitleQuote) {
      title = cleanTitleText(headerPart);
      titleFromQuote = true;
      artist = extractArtistFromPrefix(rest, q, normKey(title))
        || extractArtistFromSuffix(rest, q);
      artistFromTitle = Boolean(artist);
      working = '';
    } else if (parts.length === 1 && qNorm && !artistHint) {
      const candidate = cleanSegment(parts[0], q);
      const candidateNorm = normKey(candidate);
      if (candidate && candidateNorm && candidateNorm === qNorm && !COMPILATION_RE.test(rest)) {
        title = cleanTitleText(candidate);
        titleFromQuote = true;
        artist = extractArtistFromPrefix(rest, q, candidateNorm)
          || extractArtistFromSuffix(rest, q);
        artistFromTitle = Boolean(artist);
        working = '';
      } else {
        const artistCandidate = cleanArtistCandidate(candidate, q);
        if (artistCandidate && artistCandidate.length <= 8 && !isNoiseSegment(artistCandidate, q)) {
          const artistNorm = normKey(artistCandidate);
          if (artistNorm === qNorm || qNorm.includes(artistNorm) || artistNorm.includes(qNorm) || artistHint || normKey(rest) === qNorm) {
            leadArtist = artistCandidate;
          }
        }
        working = rest;
      }
    } else {
      if (parts.length === 1 && qNorm) {
        const candidate = cleanArtistCandidate(parts[0], q);
        if (candidate && candidate.length <= 8 && !isNoiseSegment(candidate, q)) {
          const candidateNorm = normKey(candidate);
          if (qNorm.includes(candidateNorm) || candidateNorm.includes(qNorm) || artistHint) {
            leadArtist = candidate;
          }
        }
      }
      working = rest;
    }
  }

  if (!title) {
    working = working.replace(/^[\s\-–—|｜丨:：_]+/, '');
    const quoted = [...working.matchAll(/《([^《》]{1,80})》/g)];
    let chosen = null;
    let chosenAlbum = false;
    for (const match of quoted) {
      const content = cleanTitleText(match[1]);
      if (!content) continue;
      const contentNorm = normKey(content);
      const before = working.slice(0, match.index);
      const matched = qNorm && (contentNorm === qNorm || contentNorm.includes(qNorm) || qNorm.includes(contentNorm));
      const albumContext = ALBUM_CONTEXT_RE.test(before.slice(-24));
      if (matched) {
        chosen = match;
        chosenAlbum = false;
        break;
      }
      if (!chosen && !albumContext) {
        chosen = match;
        chosenAlbum = false;
      } else if (!chosen && albumContext && !chosenAlbum) {
        // Remember an album-only candidate but keep looking.
        chosenAlbum = true;
      }
    }

    if (chosen) {
      title = cleanTitleText(chosen[1]);
      titleFromQuote = true;
      const before = working.slice(0, chosen.index);
      const after = working.slice(chosen.index + chosen[0].length);
      artist = pickArtistForQuotedTitle(before, after, q, normKey(title));
      artistFromTitle = Boolean(artist);
      working = working.replace(/《[^《》]*》/g, ' ');
    } else {
      // A quoted album name is not the song title; drop the surrounding announcement too.
      working = working
        .replace(/(?:新专辑|专辑|收录|出自|album|ep)[^\-–—|｜丨:：_]{0,28}《[^《》]*》[^\-–—|｜丨:：_]{0,28}/gi, ' ')
        .replace(/《[^《》]*》/g, ' ');
    }
  }

  if (!title) {
    const parts = splitTitleSegments(working, q);
    const norms = parts.map((part) => normKey(part));
    const scores = norms.map((n, index) => queryMatchScore(n, qNorm, qTokens, parts[index]));

    let titleIndex = -1;
    let artistIndex = -1;

    if (artistHint && qTokens.length === 1) {
      const matchIdx = scores.findIndex((score) => score >= 3);
      if (matchIdx >= 0) {
        artistIndex = matchIdx;
        titleIndex = parts.findIndex((part, index) => index !== matchIdx && !isNoiseSegment(part, q));
        if (titleIndex < 0) titleIndex = parts.findIndex((part, index) => index !== matchIdx);
      }
    }

    if (titleIndex < 0 && parts.length > 1) {
      const strong = scores
        .map((score, index) => ({ score, index }))
        .filter((item) => item.score >= 3)
        .sort((a, b) => b.score - a.score);
      if (strong.length >= 2) {
        // Map matched segments back to query token order: the earlier query term is the
        // artist and the later term is the song title (e.g. "陈奕迅 十年", "Ed Sheeran Shape of You").
        const tokenIndex = (idx) => {
          const partNorm = norms[idx];
          const words = parts[idx].split(/\s+/).map((word) => normKey(word)).filter(Boolean);
          const candidates = words.length > 1 ? words : [partNorm];
          const indexes = candidates.map((word) => qTokens.indexOf(word)).filter((value) => value >= 0);
          return indexes.length ? Math.min(...indexes) : 999;
        };
        const sorted = [...strong].sort((a, b) => tokenIndex(a.index) - tokenIndex(b.index) || a.index - b.index);
        artistIndex = sorted[0].index;
        titleIndex = sorted[1].index;
      } else if (strong.length === 1) {
        titleIndex = strong[0].index;
        artistIndex = parts.findIndex((part, index) => index !== titleIndex && !isNoiseSegment(part, q));
        if (artistIndex < 0) artistIndex = parts.findIndex((part, index) => index !== titleIndex);
      }
    }

    if (titleIndex < 0) {
      const matchIdx = scores.findIndex((score) => score > 0);
      if (matchIdx >= 0) {
        titleIndex = matchIdx;
        artistIndex = parts.findIndex((part, index) => index !== matchIdx && !isNoiseSegment(part, q));
        if (artistIndex < 0) artistIndex = parts.findIndex((part, index) => index !== matchIdx);
      } else {
        titleIndex = parts.findIndex((part) => !isNoiseSegment(part, q));
        if (titleIndex < 0) titleIndex = 0;
        artistIndex = parts.findIndex((part, index) => index !== titleIndex && !isNoiseSegment(part, q));
      }
    }

    if (artistHint && artistIndex >= 0 && queryMatchScore(norms[artistIndex], qNorm, qTokens) < 3) {
      const hinted = parts.findIndex((_, index) => queryMatchScore(norms[index], qNorm, qTokens) >= 3);
      if (hinted >= 0) {
        if (titleIndex === hinted) {
          titleIndex = parts.findIndex((part, index) => index !== hinted && !isNoiseSegment(part, q));
          if (titleIndex < 0) titleIndex = parts.findIndex((_, index) => index !== hinted);
        }
        artistIndex = hinted;
      }
    }

    if (titleIndex >= 0 && parts[titleIndex]) {
      title = cleanTitleText(parts[titleIndex]);
      if (artistIndex >= 0 && parts[artistIndex]) {
        artist = cleanArtistCandidate(parts[artistIndex], q);
        if (artist) artistFromTitle = true;
      }
    }
    if (!title) title = cleanTitleText(working);
  }

  if (leadArtist) {
    const leadNorm = normKey(leadArtist);
    const artistNorm = normKey(artist);
    const queryTokens = tokenizeQuery(q);
    const artistMatchesQuery = artistNorm && queryTokens.some((token) => token.length >= 2
      && (artistNorm.includes(token) || token.includes(artistNorm)));
    if (!artist || (!artistNorm.includes(leadNorm) && !artistMatchesQuery)) {
      artist = leadArtist;
      artistFromTitle = true;
    }
  }
  if (!artist && !title) {
    // Last resort for titles like "在百万录音棚里听 周杰伦《晴天》".
    const rawBefore = raw.split('《')[0] || '';
    artist = extractArtistFromPrefix(rawBefore, q, normKey(title || raw));
    if (artist) artistFromTitle = true;
  }
  if (!artist && artistHint && isSimpleCjkQuery(q)) {
    artist = q.trim();
    artistFromTitle = true;
  }
  if (!artist) artist = cleanArtistCandidate(uploader, q) || normalizeText(uploader) || 'Bilibili';
  if (!title) title = cleanTitleText(raw) || normalizeText(raw) || '未命名音频';
  if (normKey(artist) === normKey(title)) {
    const fallback = cleanArtistCandidate(uploader, q);
    if (fallback && normKey(fallback) !== normKey(title)) artist = fallback;
  }

  return {
    title: title.trim().slice(0, 80) || '未命名音频',
    artist: (artist || 'Bilibili').trim().slice(0, 60) || 'Bilibili',
    titleSource: titleFromQuote ? 'quote' : 'title',
    artistSource: artistFromTitle ? 'title' : 'uploader',
  };
}

export function inferArtistQuery(items, query) {
  const q = normalizeText(query).trim();
  if (!q || !isSimpleCjkQuery(q)) return false;

  const qNorm = normKey(q);
  let playable = 0;
  let exactTitle = 0;
  let artistMatches = 0;

  for (const item of items || []) {
    if (item?.type !== 'video' || !item.bvid) continue;
    if (item.is_pay || item.is_charge_video) continue;
    const duration = parseDuration(item.duration);
    if (duration < 90 || duration > 900) continue;
    playable += 1;

    const rawTitle = normalizeText(item.title || '');
    const uploader = stripHtml(item.author || '');
    const meta = parseSongMeta(rawTitle, uploader, q, { artistHint: false });
    const titleNorm = normKey(meta.title);
    const artistNorm = normKey(meta.artist);
    if (titleNorm && titleNorm === qNorm) exactTitle += 1;
    if (artistNorm === qNorm || normKey(uploader) === qNorm) artistMatches += 1;
  }

  // A song-title query yields repeated exact-title items; an artist query yields
  // multiple different titles whose parsed artist (or uploader) is the query.
  return playable > 0 && exactTitle < 2 && artistMatches >= 2 && artistMatches >= exactTitle;
}

function hasStrongNoise(rawTitle, uploader, _tag, query) {
  const q = normalizeText(query);
  for (const rule of [...NOISE_RULES, COMPILATION_RULE]) {
    if (!STRONG_NOISE_LABELS.has(rule.label) || rule.re.test(q)) continue;
    if (rule.re.test(rawTitle)) return true;
    // Tags often contain participation labels such as "录屏" or "翻唱挑战" on
    // ordinary uploads. Only an explicit cover/tutorial uploader is a hard signal.
    if ((rule.label === 'cover' || rule.label === 'instrument') && rule.re.test(uploader)) return true;
  }
  return false;
}

function compileNoisePenalty(rawTitle, uploader, tag, query) {
  const q = normalizeText(query);
  const fields = [normalizeText(rawTitle), normalizeText(uploader), normalizeText(tag)];
  let penalty = 0;
  for (const rule of [...NOISE_RULES, COMPILATION_RULE]) {
    if (rule.re.test(q)) continue;
    if (rule.re.test(fields[0])) penalty += rule.penalty;
    else if (rule.re.test(fields[1])) penalty += rule.penalty * 0.25;
    else if (rule.re.test(fields[2])) penalty += rule.penalty * 0.12;
  }
  return Math.min(110, penalty);
}

export function scoreBiliCandidate(item, meta, query) {
  const rawTitle = normalizeText(item?.rawTitle ?? item?.title ?? '');
  const uploader = normalizeText(item?.uploader ?? item?.author ?? '');
  const tag = normalizeText(item?.tag ?? '');
  const duration = Number(item?.duration ?? 0) || 0;
  const play = Math.max(0, Number(item?.play ?? 0) || 0);
  const favorites = Math.max(0, Number(item?.favorites ?? 0) || 0);
  const comments = Math.max(0, Number(item?.video_review ?? 0) || 0);
  const q = normalizeText(query);
  const qNorm = normKey(q);
  const qTokens = tokenizeQuery(q);
  const titleNorm = normKey(meta.title);
  const artistNorm = normKey(meta.artist);
  const rawNorm = normKey(rawTitle);
  const tagNorm = normKey(tag);

  let score = 0;
  if (qNorm) {
    if (titleNorm === qNorm) score += 130;
    else if (titleNorm && qNorm && (titleNorm.startsWith(qNorm) || qNorm.startsWith(titleNorm) && titleNorm.length >= 2)) score += 95;
    else if (titleNorm && titleNorm.includes(qNorm)) score += 85;
    else if (titleNorm.length >= 2 && qNorm.includes(titleNorm)) score += 65;

    if (qTokens.length > 1 && titleNorm && qTokens.includes(titleNorm)) score += 95;

    const coverageTokens = qTokens.length ? qTokens : [qNorm];
    const haystack = `${titleNorm}|${artistNorm}|${rawNorm}|${tagNorm}`;
    const covered = coverageTokens.filter((token) => token && haystack.includes(token)).length;
    if (coverageTokens.length) score += Math.round((covered / coverageTokens.length) * 55);

    if (artistNorm.length >= 2 && (qNorm.includes(artistNorm) || artistNorm.includes(qNorm))) score += 25;
  }

  if (meta.titleSource === 'quote') score += 8;
  if (meta.artistSource === 'title') score += 15;
  else if (duration < 120) score -= 20;
  if (OFFICIAL_RE.test(rawTitle) || OFFICIAL_RE.test(tag)) score += 22;
  if (HQ_RE.test(rawTitle) || HQ_RE.test(tag)) score += 12;
  if (MV_RE.test(rawTitle) || MV_RE.test(tag)) score += 6;
  if (LOSSLESS_RE.test(rawTitle) || LOSSLESS_RE.test(tag)) score += 7;

  if (duration >= 240 && duration <= 360) score += 30;
  else if (duration >= 120 && duration < 240) score += 22;
  else if (duration > 360 && duration <= 480) score += 12;
  else if (duration > 480 && duration <= 600) score += 2;
  else if (duration >= 90 && duration < 120) score -= 8;
  else if (duration >= 60 && duration < 90) score -= 18;
  else if (duration > 600) score -= 25;

  score += Math.min(22, Math.log10(play + 1) * 3.6);
  score += Math.min(6, Math.log10(favorites + 1) * 1.5);
  score += Math.min(2, Math.log10(comments + 1) * 0.8);
  score -= compileNoisePenalty(rawTitle, uploader, tag, query);

  if (duration > 480 && COMPILATION_RE.test(rawTitle) && !COMPILATION_RE.test(q)) score -= 20;

  return Math.round(score * 10) / 10;
}

export function parseDuration(value) {
  if (typeof value === 'number') return value;
  const text = String(value || '').trim();
  if (!text) return 0;
  const parts = text.split(':').map(Number);
  if (parts.some((part) => Number.isNaN(part))) return 0;
  return parts.reduce((acc, part) => acc * 60 + part, 0);
}

export function parseBiliSongs(items, query, options = {}) {
  const q = normalizeText(query);
  const artistHint = options.artistHint ?? inferArtistQuery(items, q);
  const qNorm = normKey(q);
  const coverageTokens = tokenizeQuery(q);
  const tokensForGate = coverageTokens.length ? coverageTokens : [qNorm];
  const requiredCoverage = tokensForGate.length <= 2
    ? tokensForGate.length
    : Math.ceil(tokensForGate.length * 0.6);

  const drafts = [];
  const seen = new Set();
  for (const item of items || []) {
    if (item?.type !== 'video' || !item.bvid) continue;
    if (item.is_pay || item.is_charge_video) continue;
    const duration = parseDuration(item.duration);
    if (duration < 90 || duration > 900) continue;
    if (seen.has(item.bvid)) continue;
    seen.add(item.bvid);

    const rawTitle = normalizeText(item.title || '');
    const uploader = stripHtml(item.author || '');
    const tag = stripHtml(item.tag || '');
    const meta = parseSongMeta(rawTitle, uploader, q, { artistHint });
    drafts.push({ item, rawTitle, uploader, tag, duration, meta, titleNorm: normKey(meta.title) });
  }

  // Many music-channel uploads omit the artist from the title. When several
  // same-title candidates explicitly name the same artist, reuse that artist
  // instead of surfacing the uploader/channel as the performer.
  const artistVotes = new Map();
  for (const draft of drafts) {
    if (draft.meta.artistSource !== 'title') continue;
    const artistNorm = normKey(draft.meta.artist);
    if (!artistNorm) continue;
    let votes = artistVotes.get(draft.titleNorm);
    if (!votes) { votes = new Map(); artistVotes.set(draft.titleNorm, votes); }
    const vote = votes.get(artistNorm) || { artist: draft.meta.artist, count: 0 };
    vote.count += 1;
    votes.set(artistNorm, vote);
  }
  const canonicalArtist = new Map();
  for (const [titleNorm, votes] of artistVotes) {
    const sameTitle = drafts.filter((draft) => draft.titleNorm === titleNorm);
    const ordered = [...votes.values()].map((vote) => {
      const artistNorm = normKey(vote.artist);
      const tagSupport = sameTitle.filter((draft) => normKey(draft.tag).includes(artistNorm)).length;
      return { ...vote, tagSupport };
    }).sort((a, b) => (b.tagSupport - a.tagSupport) || (b.count - a.count));
    const top = ordered[0];
    if (!top) continue;
    if (top.tagSupport >= 2 || top.count >= 2 || ordered.length === 1) {
      canonicalArtist.set(titleNorm, top.artist);
    }
  }

  const songs = [];
  for (const draft of drafts) {
    const { item, rawTitle, uploader, tag, duration } = draft;
    let meta = draft.meta;
    const canonical = canonicalArtist.get(draft.titleNorm);
    if (canonical) {
      const canonicalNorm = normKey(canonical);
      const currentNorm = normKey(meta.artist);
      const tagEvidence = normKey(tag).includes(canonicalNorm);
      if (meta.artistSource !== 'title' || (currentNorm !== canonicalNorm && tagEvidence)) {
        meta = { ...meta, artist: canonical, artistSource: 'peer' };
      }
    }
    const metaHaystack = `${normKey(meta.title)}|${normKey(meta.artist)}`;
    const covered = tokensForGate.filter((token) => token && metaHaystack.includes(token)).length;
    if (qNorm && covered < requiredCoverage) continue;

    const score = scoreBiliCandidate({
      rawTitle,
      uploader,
      tag,
      duration,
      play: item.play,
      favorites: item.favorites,
      video_review: item.video_review,
    }, meta, q);
    const strongNoise = hasStrongNoise(rawTitle, uploader, tag, q);

    let cover = item.pic || '';
    if (cover.startsWith('//')) cover = 'https:' + cover;
    songs.push({
      id: `bili:${item.bvid}`,
      title: meta.title,
      artist: meta.artist,
      album: 'Bilibili',
      duration,
      bitRate: 192,
      suffix: 'mp3',
      contentType: 'audio/mpeg',
      isVideo: false,
      type: 'music',
      coverArt: cover,
      _bvid: item.bvid,
      _play: Number(item.play || 0),
      _favorites: Number(item.favorites || 0),
      _score: score,
      _artistHint: artistHint,
      _noisy: strongNoise,
      _artistSource: meta.artistSource,
      _musicSignal: MUSIC_SIGNAL_RE.test(`${rawTitle} ${tag} ${uploader}`),
      _kind: MV_RE.test(rawTitle) ? 'mv' : 'audio',
    });
  }

  return songs;
}

export function rankAndDedupeSongs(songs, limit = 10, maxPerKey = 1) {
  const sorted = [...songs].sort((a, b) => (b._score - a._score)
    || (b._play - a._play)
    || (b._favorites - a._favorites));
  const unique = [];
  const seen = new Map();
  for (const song of sorted) {
    const key = `${normKey(song.title)}|${normKey(song.artist)}`;
    const count = seen.get(key) || 0;
    if (count >= maxPerKey) continue;
    seen.set(key, count + 1);
    unique.push(song);
    if (unique.length >= limit) break;
  }
  return unique;
}

export function isSimpleCjkQuery(query) {
  return /^[\p{Script=Han}·]{2,12}$/u.test(normalizeText(query).trim());
}
