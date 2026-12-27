const BASE = process.argv[2] || process.env.BILI_MUSIC_BASE || 'http://127.0.0.1:3778';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cases = [
  { title: '晴天', artist: '周杰伦', duration: 317, expectFound: true, expectSynced: true },
  { title: '主角', artist: '王菲', duration: 302, expectFound: true, expectSynced: true },
  { title: '天黑黑', artist: '孙燕姿', duration: 245, expectFound: true, expectSynced: true, expectSource: 'QQ音乐' },
  { title: 'Shape of You', artist: 'Ed Sheeran', duration: 234, expectFound: true, expectSynced: true },
  { title: '不存在的歌名zxqkj', artist: '不存在', duration: 200, expectFound: false },
  { title: '晴天', artist: '周杰伦', duration: 317, providers: 'qq', expectFound: true, expectSynced: true, expectSource: 'QQ音乐' },
  { title: '晴天', artist: '周杰伦', duration: 317, providers: '', expectFound: false, expectSource: '未启用歌词源' },
];

let passed = 0;
for (let i = 0; i < cases.length; i += 1) {
  const c = cases[i];
  const params = new URLSearchParams({ title: c.title, artist: c.artist, duration: String(c.duration) });
  if (c.providers !== undefined) params.set('providers', c.providers);
  const t0 = Date.now();
  let ok = false;
  let detail = '';
  try {
    const res = await fetch(`${BASE}/api/lyrics?${params}`, { signal: AbortSignal.timeout(30000) });
    const data = await res.json().catch(() => ({}));
    const syncedLen = String(data.syncedLyrics || '').length;
    const plainLen = String(data.plainLyrics || '').length;
    const ms = Date.now() - t0;
    const problems = [];
    if (!res.ok) problems.push(`HTTP ${res.status}`);
    if (Boolean(data.found) !== c.expectFound) problems.push(`found=${data.found}`);
    if (c.expectSynced && !syncedLen) problems.push('缺少同步歌词');
    if (c.expectSource && data.source !== c.expectSource) problems.push(`source=${data.source}，期望 ${c.expectSource}`);
    ok = problems.length === 0;
    detail = `found=${data.found} source=${data.source || '-'} synced=${syncedLen} plain=${plainLen} ${ms}ms${problems.length ? ' problems=' + problems.join('; ') : ''}`;
  } catch (e) {
    detail = `请求异常: ${e.message}`;
  }
  if (ok) passed += 1;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${c.title}/${c.artist} -> ${detail}`);
  if (i < cases.length - 1) await sleep(400);
}
console.log(`\n结果: ${passed}/${cases.length} 通过，基础 ${BASE}`);
if (passed !== cases.length) process.exit(1);
