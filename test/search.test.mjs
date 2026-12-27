import test from 'node:test';
import assert from 'node:assert/strict';
import {
  inferArtistQuery,
  parseBiliSongs,
  parseSongMeta,
  rankAndDedupeSongs,
  stripHtml,
} from '../search.mjs';

const item = (bvid, title, author, duration = '4:00', tag = '', extra = {}) => ({
  bvid,
  type: 'video',
  title,
  author: stripHtml(author),
  duration,
  tag,
  play: 1000,
  favorites: 10,
  video_review: 2,
  pic: '//i0.hdslb.com/bfs/archive/test.jpg',
  ...extra,
});

test('parseSongMeta separates quoted title, lyric quotes and artist', () => {
  assert.deepEqual(
    parseSongMeta('【Hi-Res无损】周杰伦《晴天》', '音乐局', '晴天', { artistHint: false }),
    { title: '晴天', artist: '周杰伦', titleSource: 'quote', artistSource: 'title' },
  );
  assert.equal(parseSongMeta('「夜曲」一群嗜血的蚂蚁', 'Aichen123', '夜曲', { artistHint: false }).title, '夜曲');
  const lyric = parseSongMeta('“这首歌节奏感超强”《Shape of You》', 'Sean_Dream', 'Shape of You', { artistHint: false });
  assert.equal(lyric.title, 'Shape of You');
  assert.equal(lyric.artistSource, 'uploader');
  const multi = parseSongMeta('Ed Sheeran - Shape Of You', '某频道', 'Ed Sheeran Shape of You', { artistHint: false });
  assert.equal(multi.title, 'Shape Of You');
  assert.equal(multi.artist, 'Ed Sheeran');
  const bracketArtist = parseSongMeta('【陈奕迅】《十年》多年霸榜，陈奕迅表情尽显嫌弃，哈哈哈！', '熊二音娱', '陈奕迅 十年', { artistHint: false });
  assert.equal(bracketArtist.title, '十年');
  assert.equal(bracketArtist.artist, '陈奕迅');
  const officialMv = parseSongMeta('【最伟大的作品 | 官方MV 】周杰伦 化身时空旅人与艺术家们相遇', '杰威尔音乐', '周杰伦', { artistHint: true });
  assert.equal(officialMv.title, '最伟大的作品');
  assert.equal(officialMv.artist, '周杰伦');
  const artistEdition = parseSongMeta('【陈奕迅 | 无损音质】《十年》', '频道', '陈奕迅 十年', { artistHint: false });
  assert.equal(artistEdition.title, '十年');
  assert.equal(artistEdition.artist, '陈奕迅');
  const mario = parseSongMeta('在录音棚听马里奥的《主角》（《斗破苍穹》动画第四季片尾曲）是什么感受？', 'ISTE-音乐小铺', '主角', { artistHint: false });
  assert.equal(mario.title, '主角');
  assert.equal(mario.artist, '马里奥');
  const shian = parseSongMeta('【诗岸Clay】主角', '瑞安Ryan不跑调', '主角', { artistHint: false });
  assert.equal(shian.title, '主角');
  assert.equal(shian.artist, '诗岸Clay');
  const tear = parseSongMeta('泪目《主角》 表演者：孙浩 王晓晨 王少熙 任小蕾 李云【2026星光大赏】', '频道', '主角', { artistHint: false });
  assert.equal(tear.title, '主角');
  assert.equal(tear.artist, '孙浩');
  const moving = parseSongMeta('感人！孙浩深情献唱《主角》片尾曲', '央视频', '主角', { artistHint: false });
  assert.equal(moving.title, '主角');
  assert.equal(moving.artist, '孙浩');
  const live = parseSongMeta('【2026星光大赏】孙浩深情演唱《主角》', '频道', '主角', { artistHint: false });
  assert.equal(live.title, '主角');
  assert.equal(live.artist, '孙浩');
  const cover = parseSongMeta('孙浩演唱王菲《主角》！王晓晨等带来表演！2026星光大赏！', '频道', '主角', { artistHint: false });
  assert.equal(cover.title, '主角');
  assert.equal(cover.artist, '孙浩');
});

test('inferArtistQuery distinguishes song titles from artist names', () => {
  const rain = [
    item('BV1000000001', '【Hi-Res无损】周杰伦《晴天》', '音乐局'),
    item('BV1000000002', '《晴天》- 周杰伦 -“故事的小黄花”', 'VV'),
  ];
  assert.equal(inferArtistQuery(rain, '晴天'), false);

  const artist = [
    item('BV1000000003', '【4K】周杰伦《蓝色风暴》罕见MV', '时光唱片行'),
    item('BV1000000004', '周杰伦《花海》Hi-Res', '某频道'),
    item('BV1000000005', '【无损】周杰伦歌曲精选100首', '无损音乐合集', '10:00'),
  ];
  assert.equal(inferArtistQuery(artist, '周杰伦'), true);
});

test('parseBiliSongs normalizes same-title artist from peers and ignores soft tag noise', () => {
  const songs = parseBiliSongs([
    item('BV1000000010', '【Hi-Res无损】周杰伦《晴天》', '音乐局'),
    item('BV1000000011', '《晴天》- 周杰伦 -“故事的小黄花”', 'VV'),
    item('BV1000000012', '“刮风这天”《晴天》', '云端音乐铺', '4:00', '录屏,晴天,周杰伦'),
  ], '晴天', { artistHint: false });
  assert.equal(songs.length, 3);
  assert.deepEqual(songs.map((song) => song.artist), ['周杰伦', '周杰伦', '周杰伦']);
  assert.equal(songs[2]._artistSource, 'peer');
  assert.equal(songs.every((song) => !song._noisy), true);
});

test('parseBiliSongs uses tag evidence to converge artist aliases on the same title', () => {
  const songs = parseBiliSongs([
    item('BV1000000020', 'Ed Sheeran - Shape Of You', '频道A', '4:00', 'Ed Sheeran,Shape of You'),
    item('BV1000000021', 'Ed Sheeran - Shape Of You (Official Video)', '频道B', '4:00', 'Ed Sheeran,Shape of You'),
    item('BV1000000022', '【MV】黄老板新单-《Shape Of You》', '频道C', '4:00', '黄老板,Shape of You,Ed Sheeran'),
    item('BV1000000023', '黄老板《Shape of You》', '频道D', '4:00', '黄老板,Ed Sheeran,Shape of You'),
  ], 'Shape of You', { artistHint: false });
  assert.equal(songs.length, 4);
  assert.equal(songs.every((song) => song.artist === 'Ed Sheeran'), true);
});

test('noise detection blocks tutorial titles while preserving ordinary tag noise', () => {
  const songs = parseBiliSongs([
    item('BV1000000030', '晴天吉他指弹详细教程', '吉他老杨', '4:00', '晴天'),
    item('BV1000000031', '晴天 - 周杰伦', '普通频道', '4:00', '录屏,晴天,周杰伦'),
  ], '晴天', { artistHint: false });
  const tutorial = songs.find((song) => song._bvid === 'BV1000000030');
  const normal = songs.find((song) => song._bvid === 'BV1000000031');
  assert.equal(tutorial._noisy, true);
  assert.equal(normal._noisy, false);

  const performance = parseBiliSongs([
    item('BV1000000032', '骚操作演奏《shape of you》，这是我听过的最好听的版本！', 'Braman-', '4:07'),
    item('BV1000000033', '《Shape of You》｜Original Instrumental｜Ed Sheeran', '频道', '3:52', '原版伴奏,伴奏'),
    item('BV1000000034', '【beatbox】张泽 | Shape Of You', '频道', '5:39', 'BEATBOX,口技'),
    item('BV1000000035', 'ZUMBA - Ed Sheeran - Shape of You', '频道', '2:55', 'ZUMBA 尊巴,健身'),
    item('BV1000000036', '根据完整版音乐《主角》创作', '风云人物ma', '4:45', 'MV'),
  ], 'Shape of You', { artistHint: false });
  assert.equal(performance.every((song) => song._noisy), true);
  const derived = parseBiliSongs([
    item('BV1000000037', '根据完整版音乐《主角》创作', '风云人物ma', '4:45', 'MV'),
    item('BV1000000038', '【2026星光大赏】孙浩深情演唱《主角》', '频道', '4:24', '音乐'),
    item('BV1000000039', '感人！孙浩深情献唱《主角》片尾曲', '央视频', '3:54', '音乐'),
    item('BV1000000040', '小盼弟演员;徐多多-主角(秦腔版) 每个人都是自己生活的主角; 最好听的童声版本(4K50帧率重制）', '书韵4K音视', '4:59', '音乐'),
    item('BV1000000041', 'Shape of your 连读技巧', '连读技巧', '4:00', '英语学习'),
    item('BV1000000042', 'wota艺 Shape of You', 'Piero', '4:00', '舞蹈'),
    item('BV1000000043', 'Shape of You hardtekk', '频道', '4:00', '电音'),
  ], '主角', { artistHint: false });
  assert.equal(derived.every((song) => song._noisy), true);
});

test('multi-token coverage accepts a strong partial phrase but keeps two-token queries strict', () => {
  const english = parseBiliSongs([
    item('BV1000000040', 'Shape of You', '普通频道'),
  ], 'Ed Sheeran Shape of You', { artistHint: false });
  assert.equal(english.length, 1);
  assert.equal(english[0].title, 'Shape of You');

  const missingArtist = parseBiliSongs([
    item('BV1000000041', '十年', '普通频道'),
  ], '陈奕迅 十年', { artistHint: false });
  assert.equal(missingArtist.length, 0);

  const complete = parseBiliSongs([
    item('BV1000000042', '陈奕迅 - 十年', '普通频道'),
  ], '陈奕迅 十年', { artistHint: false });
  assert.equal(complete.length, 1);
  assert.equal(complete[0].artist, '陈奕迅');
  assert.equal(complete[0].title, '十年');
});

test('rankAndDedupeSongs prefers higher score and enforces per-key cap', () => {
  const songs = [
    { title: '晴天', artist: '周杰伦', _score: 200, _play: 10, _favorites: 1 },
    { title: '晴天', artist: '周杰伦', _score: 150, _play: 100, _favorites: 2 },
    { title: '稻香', artist: '周杰伦', _score: 180, _play: 10, _favorites: 1 },
  ];
  const unique = rankAndDedupeSongs(songs, 10, 1);
  assert.deepEqual(unique.map((song) => song.title), ['晴天', '稻香']);
  const duplicates = rankAndDedupeSongs(songs, 10, 2);
  assert.equal(duplicates.length, 3);
  assert.equal(duplicates[0]._score, 200);
});
