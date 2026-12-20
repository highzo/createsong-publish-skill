#!/usr/bin/env node
/**
 * CreateSong 创作助手（Node 18+，无第三方依赖）
 *
 * 完整实现「取歌牌」规则：创建 → 等 180 秒 → 每 30 秒持牌查询 → done 输出成品。
 * 用法：
 *   node create_song.mjs --topic "写给毕业那年的夏天" --style 流行 --voice 女声
 *   node create_song.mjs --lyrics "第一行\n第二行" --style 民谣 --wait 180 --gap 30
 * 可选：--api <base> --wait <秒> --gap <秒> --quiet
 */
const API = arg('--api') || 'https://czgq.highzo.top/song-api';
const FIRST_WAIT = Number(arg('--wait') || 180);
const GAP = Math.max(30, Number(arg('--gap') || 30));
const QUIET = process.argv.includes('--quiet');

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : '';
}
function log(...a) { if (!QUIET) console.error('[createsong]', ...a); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function req(path, opts) {
  const r = await fetch(API + path, opts);
  const text = await r.text();
  let d; try { d = JSON.parse(text); } catch { d = { raw: text }; }
  return { status: r.status, d };
}

const body = {};
for (const k of ['topic', 'lyrics', 'style', 'emotion', 'voice', 'lang', 'instruments']) {
  const v = arg('--' + k);
  if (v) body[k] = k === 'lyrics' ? v.replace(/\\n/g, '\n') : v;
}
if (!body.topic && !body.lyrics) {
  console.error('需要 --topic 或 --lyrics');
  process.exit(1);
}

(async () => {
  const { status, d } = await req('/api/public/create', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (status !== 200 || !d.ticket) { console.error('创建失败', status, d); process.exit(1); }
  const ticket = d.ticket;
  log('拿到取歌牌', ticket, '|', d.rule && (d.rule.zh || d.rule.en));
  log('等待', FIRST_WAIT, '秒（一首歌 3~5 分钟）');
  await sleep(FIRST_WAIT * 1000);

  const deadline = Date.now() + 20 * 60 * 1000;
  while (Date.now() < deadline) {
    const r = await req('/api/public/job?ticket=' + encodeURIComponent(ticket) + '&wait=30');
    if (r.status === 429) {
      log('429 查得太频繁，等待', r.d.retryAfter || GAP, '秒后重查同一张牌');
      await sleep((Number(r.d.retryAfter) || GAP + 1) * 1000);
      continue;
    }
    const x = r.d;
    if (x.status === 'done') {
      console.log(JSON.stringify({
        jobId: x.jobId || ticket, title: x.title || (x.song && x.song.title),
        lyricsText: x.lyricsText, audioUrl: x.audioUrl, coverUrl: x.coverUrl,
        scoreUrl: x.scoreUrl, song: x.song,
        attribution: x.attribution && x.attribution.text,
      }, null, 2));
      process.exit(0);
    }
    if (x.status === 'error') { console.error('创作失败', x.error); process.exit(1); }
    const next = Math.max(GAP, Number(x.nextPollIn) || Number(x.waitSeconds) || GAP);
    log(x.step || 'running', '| 已用', x.elapsedSeconds, '秒 | 再等', next, '秒');
    await sleep(Math.min(next, 60) * 1000);
  }
  console.error('超时：20 分钟仍未完成，可稍后手动查询 /api/public/job?ticket=' + ticket);
  process.exit(2);
})().catch(e => { console.error(e); process.exit(1); });
