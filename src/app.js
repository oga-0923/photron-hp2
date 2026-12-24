{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const num = v => v.toLocaleString('en-US', { maximumFractionDigits: v < 10 ? 2 : v < 100 ? 1 : 0 });
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
  // 計測用。GTM 等を入れると dataLayer 経由でクリックを集計できる
  const ev = (event, more) => (window.dataLayer = window.dataLayer || []).push({ event, ...more });
  document.addEventListener('click', e => { const a = e.target.closest('[data-ev]'); if (a) ev(a.dataset.ev);
    for (const d of $$('details.pop[open]')) if (!d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') for (const d of $$('details.pop[open]')) { d.open = false; $('summary', d).focus(); } });

  // 言語の記憶。日本語トップに直接来た人だけ、前に選んだ言語へ移す
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  for (const a of $$('[data-lang]')) a.addEventListener('click', () => store.set('ph_lang', a.dataset.lang));
  const saved = store.get('ph_lang');
  if (D.lang === 'ja' && document.body.dataset.page === 'index' && saved && saved !== 'ja' && $(`[data-lang="${CSS.escape(saved)}"]`) && !document.referrer.startsWith(location.origin)) location.replace(saved + '/index.html');

  // 公式YouTubeの再生。ファイルを直接開いた場合は埋め込みが拒否されるので、YouTubeへ移動させる
  const canEmbed = location.protocol !== 'file:';
  const tube = (id, title) => { const f = el('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0`; f.title = title; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; return f; };
  const player = $('#player');
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-film]'); if (!a || !canEmbed || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); $('div', player).replaceChildren(tube(a.dataset.film, a.dataset.title)); $('p', player).textContent = a.dataset.title; $('p', player).lang = 'ja'; player.showModal();
  });
  $('button', player).addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  player.addEventListener('close', () => $('div', player).replaceChildren());
  // 最初の映像は静止画で待ち、押したときだけ再生する。再生中に項目を替えたら続けて再生
  const reel = $('#reel');
  if (reel) {
    const tabs = $$('[data-reel]'), still = $('a', reel), img = $('img', still);
    let cur = tabs[0];
    const start = () => reel.replaceChildren(tube(cur.dataset.reel, cur.dataset.title));
    for (const b of tabs) b.addEventListener('click', () => {
      cur = b; for (const x of tabs) x.setAttribute('aria-pressed', x === b);
      img.src = `https://i.ytimg.com/vi/${b.dataset.reel}/maxresdefault.jpg`; still.href = 'https://www.youtube.com/watch?v=' + b.dataset.reel;
      still.setAttribute('aria-label', still.dataset.watch + ': ' + b.textContent);
      if ($('iframe', reel)) start(); ev('reel', { id: b.dataset.reel });
    });
    still.addEventListener('click', e => { if (canEmbed && !e.metaKey && !e.ctrlKey) { e.preventDefault(); start(); $('iframe', reel).focus(); } });
  }

  const cv = $('#crown');
  if (cv) {
    const range = $('#fps'), out = $('#fpsOut b'), got = $('#got'), pp = $('#pp'), g = crown(cv);
    const DUR = .1, still = .42; // 現象の長さ（秒）と、静止時に見せる位置
    const fpsOf = v => { const f = 30 * Math.pow(10000 / 30, (v - 30) / 970); const p = Math.pow(10, Math.floor(Math.log10(f)) - 1); return Math.round(f / p) * p; };
    let fps = 1000, i = 0, last = 0, hold = 0, seen = true, run = !matchMedia('(prefers-reduced-motion: reduce)').matches, slow = 0;
    const frames = () => Math.max(1, Math.round(fps * DUR));
    // スマホでは文章と操作部の間に王冠を置く
    let cy = -.1;
    const place = () => { const h = cv.getBoundingClientRect(), a = $('.try .say').getBoundingClientRect().bottom, b = $('.shutter').getBoundingClientRect().top; cy = .5 - ((a + b) / 2 - h.top + 14) / h.height; };
    const paint = () => g && g.draw(Math.min(1, i / Math.max(1, frames() - 1)), cy);
    const label = () => { pp.textContent = run ? D.t.pause : D.t.play; };
    const set = () => { const at = i / frames(); fps = fpsOf(+range.value); i = Math.floor(at * frames()); out.textContent = num(fps); got.textContent = D.t.got.replace('{n}', num(frames())); range.setAttribute('aria-valuetext', num(fps) + ' fps'); };
    range.addEventListener('input', () => { set(); paint(); }); range.addEventListener('change', () => ev('hero_fps', { fps }));
    pp.addEventListener('click', () => { run = !run; label(); });
    if (!g) { cv.remove(); $('.shutter').hidden = true; }
    else {
      i = Math.round(frames() * still); set(); label(); place(); paint();
      new IntersectionObserver(([x]) => { seen = x.isIntersecting; }).observe(cv);
      new ResizeObserver(() => { place(); paint(); }).observe(cv);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); run = false; $('.shutter').hidden = true; });
      const tick = now => {
        requestAnimationFrame(tick);
        const gap = now - last; if (!run || !seen || gap < 1000 / 30 - 4) return;
        if (last && gap > 55 && gap < 400) { if (++slow > 12) { g.slower(); slow = 0; } } else slow = Math.max(0, slow - 1);
        last = now;
        if (hold > 0) { hold--; return; }
        if (++i >= frames()) { i = 0; hold = 24; }
        paint();
      };
      requestAnimationFrame(tick);
    }
  }

  const find = $('#find');
  if (find) {
    const val = id => Math.pow(10, +$('#' + id).value), round = v => { const p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
    const setP = app => { const [s, w] = D.presets[app]; $('#speed').value = Math.log10(s); $('#width').value = Math.log10(w); };
    const read = () => { const f = new FormData(find); return { app: f.get('app'), mode: f.get('mode'), frames: +f.get('frames'), deg: +f.get('deg'), speed: round(val('speed')), width: round(val('width')), rpm: round(val('rpm')) }; };
    let memo = '';
    const show = () => {
      const q = read(), need = needFps(q), spin = q.mode === 'spin';
      $('.mv').hidden = spin; $('.sp').hidden = !spin;
      for (const id of ['speed', 'width', 'rpm']) { const u = $('#' + id).dataset.unit, v = q[id], tx = id === 'width' && v >= 1000 ? num(v / 1000) + ' m' : num(v) + ' ' + u; $(`output[for=${id}]`).textContent = tx; $('#' + id).setAttribute('aria-valuetext', tx); }
      $('#need').textContent = num(need < 10 ? need : round(need));
      const cond = `${D.t['a_' + q.app]} / ${spin ? num(q.rpm) + ' rpm, ' + q.deg + '°' : num(q.speed) + ' m/s, ' + num(q.width) + ' mm'} / ${num(round(need))} fps`;
      const best = pick(D.cams, q.app, need);
      memo = [`${D.t.need}: ${num(round(need))} fps`, cond, '', ...best.map(({ c, full }) => `- ${c.name} (${num(c.w)} × ${num(c.h)}, ${num(c.fps)} fps): ${full ? D.t.okF : D.t.okL}\n  ${D.H}products/${c.url}/`), '', ...D.price.map(([k, v]) => `- ${k}: ${v}`)].join('\n');
      $('#out').replaceChildren(...best.map(({ c, full }) => {
        const li = el('li', null, full ? 'full' : 'low'), sp = el('p', `${num(c.w)} × ${num(c.h)}, ${num(c.fps)} fps`, 'sp'); sp.dir = 'ltr';
        const im = el('img'); im.src = D.photo[c.id]; im.alt = ''; li.append(im, el('h3', c.name), sp, el('p', full ? D.t.okF : D.t.okL, 'fit'));
        const b = blurUs(c, q); if (b) { const p = el('p', D.t.blur + ' ', 'bl'), v = el('bdi', num(b) + ' µs'); p.append(v); li.append(p); }
        const a = el('a', D.t.ask, 'btn red small'); a.href = 'contact.html?' + new URLSearchParams({ p: 'demo', what: `${c.name} / ${cond}` }); a.dataset.ev = 'demo_finder';
        const d = el('a', D.t.spec, 'more'); d.href = `${D.H}products/${c.url}/`; d.target = '_blank'; d.rel = 'noopener';
        const w = el('p', null, 'acts'); w.append(a, d); li.append(w); return li;
      }));
    };
    const sb = $('#share'), sl = sb.textContent;
    sb.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(memo); sb.textContent = D.t.copied; setTimeout(() => { sb.textContent = sl; }, 2000); ev('share_copy'); }
      catch { prompt(sl, memo); }
    });
    const app = new URLSearchParams(location.search).get('app');
    if (Object.hasOwn(D.presets, app || '')) $(`input[name=app][value=${app}]`).checked = true;
    setP(read().app); $('#rpm').value = 4;
    find.addEventListener('input', e => { if (e.target.name === 'app') setP(e.target.value); show(); });
    find.addEventListener('submit', e => e.preventDefault()); show();
    const flt = $('#flt'); flt.addEventListener('change', () => { for (const r of $$('tbody tr')) r.hidden = !!flt.value && !r.dataset.a.split(' ').includes(flt.value); });
  }

  const req = $('#req');
  if (req) {
    const q = new URLSearchParams(location.search), r = $$('input[name=p]').find(x => x.value === q.get('p')); if (r) r.checked = true;
    if (q.get('what')) $('#what').value = q.get('what').slice(0, 400) + '\n';
    req.addEventListener('submit', e => {
      e.preventDefault(); const dl = $('#done dl'); dl.replaceChildren();
      const add = (k, v) => v && dl.append(el('dt', k), el('dd', v));
      add($('legend', req).textContent, $('input[name=p]:checked + span').textContent);
      for (const id of ['what', 'org', 'name', 'mail', 'phone']) add($(`label[for=${id}]`).textContent, $('#' + id).value.trim());
      const d = $('#done'); d.hidden = false; d.focus(); ev('request_review', { purpose: $('input[name=p]:checked').value });
    });
  }
}
