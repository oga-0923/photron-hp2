// 必要な撮影速度と候補機種。計算式はフォトロン公開の「選び方」に基づく
//  移動: 画面を横切る時間 ÷ 欲しい枚数 ／ 回転: rpm と同じ fps で 6°ごとに1枚
function needFps(q) {
  return q.mode === 'spin' ? q.rpm * 6 / q.deg : q.frames * q.speed * 1000 / q.width;
}
function pick(list, app, need) {
  const m = list.filter(c => !c.soon && c.apps.includes(app));
  const ok = m.filter(c => c.fps >= need).sort((a, b) => a.fps - b.fps || b.w - a.w);
  const low = m.filter(c => c.fps < need).sort((a, b) => b.fps - a.fps);
  return [...ok.map(c => ({ c, full: true })), ...low.map(c => ({ c, full: false }))].slice(0, 3);
}
// 被写体のブレを1画素以内に抑える露光時間（マイクロ秒）
function blurUs(c, q) {
  return q.mode === 'spin' ? null : q.width / c.w / (q.speed * 1000) * 1e6;
}
