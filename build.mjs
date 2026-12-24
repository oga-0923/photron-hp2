// 使い方: node build.mjs → docs/ に 3ページ×11言語を書き出す。外部パッケージ不要
import fs from 'node:fs';
import { langs, T } from './data/i18n.mjs';
import { cameras, presets, rental, shoot, offices } from './data/cameras.mjs';
import { photo, film, hero, caseFilm } from './data/media.mjs';

const BASE = ''; // 公開URL（例 'https://example.com/'）。入れると canonical と hreflang を出力する
const ROOT = new URL('./', import.meta.url).pathname, OUT = ROOT + 'docs/';
const read = f => fs.readFileSync(ROOT + 'src/' + f, 'utf8');
const css = read('style.css'), js = [read('pick.js'), read('crown.js'), read('app.js')].join('\n');
const P = 'https://www.photron.co.jp/', H = P + 'service/hsvcam/';
const PAGES = ['index', 'cameras', 'contact'];
const APPS = Object.keys(presets);
// 桁区切り。es/pt/id で「31,250」と書くと 31.25 と読まれるため、言語ごとに変える
const LOC = { es: 'es', pt: 'pt-BR', id: 'id', fr: 'fr', ru: 'ru' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const cases = [['日本精工株式会社', 'NSK Ltd.', 'nsk'], ['北海道立総合研究機構', 'Hokkaido Research Organization', 'hro'], ['あいおいニッセイ同和自動車研究所', 'Aioi Nissay Dowa Automotive Research Center', 'aioinissaydowa-arc'], ['ミズノ株式会社', 'Mizuno Corporation', 'mizuno_tennis']];
const biz = [['図脳RAPID', 'Zuno RAPID', 'service/cad/'], ['CLEVAS / Spider Rec', 0, 'service/recording/'], ['HARBOR / TASKEE', 0, 'service/videosolution/'], [null, 0, 'service/sports/'], ['フォトニックラティス', 'Photonic Lattice', 'https://www.photonic-lattice.com/'], ['フォトロン メディカル イメージング', 'Photron Medical Imaging', 'https://www.photronmedicalimaging.co.jp/']];
// 散布図のラベル位置 [機種id, 表示名, ラベルの向き]
const map = [['polaris', 'POLARIS', 'r'], ['minir', 'Mini R / Nova R', 't'], ['miniw', 'Mini W5', 't'], ['mh6', 'MH6', 't'], ['pdcam', 'PhotoCam', 'b2'], ['infini', 'INFINICAM', 'b'], ['miniux', 'Mini UX100', 't'], ['miniax', 'Mini AX200', 'b'], ['novas', 'Nova S20', 'r'], ['orion', 'Orion S40', 'r'], ['e9', 'E9-150S', 't']];

function make(lang, li) {
  const R = lang === 'ja' ? '' : '../', ja = lang === 'ja';
  const raw = k => { if (!T[k]) throw new Error('文言なし: ' + k); return T[k][li]; };
  const t = k => esc(raw(k));
  const loc = LOC[lang] || 'en-US', n = v => v.toLocaleString(loc, { useGrouping: 'always' });
  // 中国語の「¥」は人民元と読まれるので「日元」と書く
  const cash = v => (ja ? n(v) + '円' : lang === 'zh' ? n(v) + '日元' : lang === 'fr' ? n(v) + '\u00a0¥' : '¥' + n(v));
  const yen = v => `<bdi>${cash(v)}</bdi>`;
  // 日本語以外は国際電話の形にする
  const telNo = no => (ja ? no : '+81-' + no.slice(1));
  const telA = no => `<a href="tel:${telNo(no).replace(/-/g, '')}" dir="ltr">${telNo(no)}</a>`;
  const away = ja ? '' : `<p class="away">${t('jaPage')}</p>`;
  const from = v => t('from').replace('{p}', yen(v));
  const nm = (a, b) => (ja || !b ? `<bdi${ja || b === 0 ? '' : ' lang="ja"'}>${esc(a)}</bdi>` : `<bdi lang="en">${esc(b)}</bdi>`);
  const ext = (href, body, c = '') => `<a href="${href}" target="_blank" rel="noopener"${c}>${body}</a>`;
  const go = (href, k, c = '') => `<a class="btn ${c}" href="${href}">${t(k)}</a>`;

  const shell = (page, title, body) => {
    const alt = BASE ? `<link rel="canonical" href="${BASE}${ja ? '' : lang + '/'}${page}.html">` + langs.map(([l]) => `<link rel="alternate" hreflang="${l}" href="${BASE}${l === 'ja' ? '' : l + '/'}${page}.html">`).join('') : '';
    const ld = page === 'index' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: '株式会社フォトロン', alternateName: 'PHOTRON LIMITED', url: P, foundingDate: '1968-07-10', telephone: '+81-3-3518-6290', address: { '@type': 'PostalAddress', postalCode: '101-0051', addressRegion: '東京都', addressLocality: '千代田区', streetAddress: '神田神保町一丁目105番地 神保町三井ビルディング21階', addressCountry: 'JP' } })}</script>` : '';
    const nav = `<a href="cameras.html"${page === 'cameras' ? ' aria-current="page"' : ''}>${t('nCam')}</a><a href="index.html#start">${t('nStart')}</a><a href="index.html#cases">${t('nCase')}</a><a href="index.html#business">${t('nBiz')}</a><a href="index.html#company">${t('nCo')}</a>`;
    const lg = langs.map(([l, name]) => `<a href="${R}${l === 'ja' ? '' : l + '/'}${page}.html" lang="${l}" hreflang="${l}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${name}</a>`).join('');
    return `<!doctype html>
<html lang="${{ zh: 'zh-Hans', pt: 'pt-BR' }[lang] || lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${t('lead')}"><meta name="robots" content="noindex"><meta name="theme-color" content="#1b3ba6">${alt}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%231b3ba6'/%3E%3Ccircle cx='16' cy='16' r='8' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap">
<style>${css}</style>${ld}</head>
<body data-page="${page}">
<a class="skip" href="#main">${t('skip')}</a>
<p class="proto">${t('proto')}</p>
<header><a class="logo" href="index.html" lang="en">Photron</a>
<nav class="wide" aria-label="${t('menu')}">${nav}</nav>
<div class="tools"><details class="pop"><summary aria-label="${t('lang')}">${langs[li][1]}</summary><div class="langs">${lg}</div></details>
<a class="btn red small" href="contact.html?p=demo" data-ev="demo_header">${t('demo')}</a>
<details class="pop burger"><summary>${t('menu')}</summary><nav aria-label="${t('menu')}">${nav}</nav></details></div></header>
<main id="main">${body}</main>
<footer><div><a class="logo" href="index.html" lang="en">Photron</a></div><nav aria-label="Photron">${ext(P + 'news/', t('news'))}${ext(P + 'recruit/', t('rec'))}${ext(P + 'company/profile/', t('nCo'))}${ext(P + 'privacy/', t('priv'))}</nav><p>${t('credit')}<br>${t('proto')}</p></footer>
<dialog id="player"><div></div><p></p><button type="button" class="btn small">${t('close')}</button></dialog>
<script>const D=${JSON.stringify({ lang, loc, cams: cameras, photo, presets, H, price: [[raw('s1'), raw('free')], [raw('s2'), raw('from').replace('{p}', cash(rental[2][1])) + ' (' + raw('tax') + ')'], [raw('s3'), cash(shoot) + ' (' + raw('tax') + ')'], [raw('s4'), raw('s4v')]], t: Object.fromEntries(['got', 'pause', 'play', 'okF', 'okL', 'blur', 'ask', 'spec', 'copied', 'need', ...APPS.map(a => 'a_' + a)].map(k => [k, raw(k)])) }).replace(/</g, '\\u003c')};
${js}</script>
</body></html>`;
  };

  const thumb = (id, q = 'hq') => `https://i.ytimg.com/vi/${id}/${q}default.jpg`;
  const play = ([id, title], label) => `<a class="film" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" data-film="${id}" data-title="${ja ? esc(title) : label}" data-ev="film_${id}" aria-label="${t('watch')}: ${label}"><img src="${thumb(id)}" alt="" loading="lazy" decoding="async"></a>`;
  const pic = (c, eager) => `<img src="${photo[c.id]}" alt="${c.name}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  const cta = `<section class="cta"><h2>${t('ctH')}</h2><div>${go('contact.html?p=demo', 'demo', 'red')}<p class="tel">${telA('03-3518-6271')}<small>${t('tel')}</small></p></div></section>`;
  const X = f => ((Math.log10(f) - Math.log10(50)) / (6 - Math.log10(50)) * 100).toFixed(1);
  const Y = mp => ((Math.log10(mp) - Math.log10(.2)) / (Math.log10(20) - Math.log10(.2)) * 100).toFixed(1);
  const plot = `<div class="plot" dir="ltr"><div class="area">${[100, 1000, 10000, 100000].map(f => `<i class="gx" style="left:${X(f)}%"><span>${n(f)}<small> fps</small></span></i>`).join('')}${[.5, 1, 2, 4, 9].map(m => `<i class="gy" style="bottom:${Y(m)}%"><span>${m * 100}${'\u4e07'}</span></i>`).join('')}${map.map(([id, label, side]) => { const c = cameras.find(x => x.id === id); return `<a class="pt ${side}" style="left:${X(c.fps)}%;bottom:${Y(c.w * c.h / 1e6)}%" href="${H}products/${c.url}/" target="_blank" rel="noopener" aria-label="${label}: ${c.w}×${c.h}, ${n(c.fps)} fps"><b>${label}${c.soon ? `<small>${t('soon')}</small>` : ''}</b></a>`; }).join('')}</div></div>`;
  // 「万」は日本語・中国語だけの単位なので、他言語はメガピクセル表記にする
  const plotL = ja || lang === 'zh' ? plot : plot.replace(/<span>(\d+)\u4e07<\/span>/g, (_, v) => `<span>${n(v / 100)} MP</span>`);

  const step = (href, k, price, p, ev, tax) => `<li><a href="${href}" data-ev="${ev}"><h3>${t(k)}</h3><p class="price">${price}${tax ? `<small>${t('tax')}</small>` : ''}</p><p>${t(p)}</p></a></li>`;
  const index = `
<section class="hero"><div class="say"><h1>${raw('h1').split('|').map(x => `<span>${esc(x)}</span>`).join(ja || lang === 'zh' ? '' : ' ')}</h1><p>${t('lead')}</p><p class="acts">${go('contact.html?p=demo', 'demo', 'red')}${go('cameras.html', 'nCam', 'line')}</p></div>
<div class="reel"><div class="screen" id="reel"><a href="https://www.youtube.com/watch?v=${hero[0][1]}" target="_blank" rel="noopener" data-watch="${t('watch')}" aria-label="${t('watch')}: ${t('a_' + hero[0][0])}"><img src="${thumb(hero[0][1], 'maxres')}" alt="" fetchpriority="high"></a></div>
<div class="tabs" role="group" aria-label="${t('watch')}">${hero.map(([a, id, title], i) => `<button type="button" data-reel="${id}" data-title="${ja ? esc(title) : t('a_' + a)}" aria-pressed="${!i}">${t('a_' + a)}</button>`).join('')}</div><p class="cg">${t('real')}</p></div></section>
<section class="try"><canvas id="crown" aria-hidden="true"></canvas><h2 class="say">${t('rate')}</h2>
<div class="shutter"><label for="fps">${t('fps')}</label><output id="fpsOut" for="fps" dir="ltr"><b>${n(1000)}</b> fps</output><input id="fps" type="range" min="30" max="1000" value="616" step="1" dir="ltr"><p id="got" aria-live="polite">${t('got').replace('{n}', '100')}</p><p class="cg">${t('cg')} <button type="button" id="pp">${t('pause')}</button></p></div></section>
<section class="see"><div class="hd"><h2>${t('seeH')}</h2><p>${t('seeP')}</p></div><ul>${APPS.map(a => `<li>${play(film[a], t('a_' + a))}<a href="cameras.html?app=${a}" data-ev="app_${a}">${t('a_' + a)}</a></li>`).join('')}</ul></section>
<section class="gear"><h2>${t('gearH')}</h2><ul>${['orion', 'miniw', 'miniax', 'e9'].map(id => { const c = cameras.find(x => x.id === id); return `<li>${ext(`${H}products/${c.url}/`, `${pic(c)}<h3><bdi>${c.name}</bdi></h3><p dir="ltr"><b>${n(c.fps)}</b> fps</p><p dir="ltr">${n(c.w)} × ${n(c.h)}</p>`)}</li>`; }).join('')}</ul></section>
<section class="map"><div class="hd"><h2>${t('mapH')}</h2><p>${go('cameras.html', 'all', 'line')}</p></div><p class="ax y">${t('mapY')}</p>${plotL}<p class="ax x">${t('mapX')}</p></section>
<section class="start" id="start"><h2>${t('stH')}</h2><ol>${step('contact.html?p=demo', 's1', `<bdi>${t('free')}</bdi>`, 's1p', 'demo_ladder')}${step('contact.html?p=rental', 's2', from(rental[2][1]), 's2p', 'rental_ladder', 1)}${step('contact.html?p=shoot', 's3', yen(shoot), 's3p', 'shoot_ladder', 1)}${step('contact.html?p=quote', 's4', t('s4v'), 's4p', 'quote_ladder')}</ol></section>
<section class="cases" id="cases"><h2>${t('caH')}</h2><div>${cases.map(([a, b, u], i) => `<article>${play(caseFilm[i], nm(a, b).replace(/<[^>]+>/g, ''))}<h3>${ext(`${H}case/${u}/`, nm(a, b))}</h3><p>${t('c' + (i + 1))}</p><dl><dt>${t('why')}</dt><dd>${t(`c${i + 1}w`)}</dd></dl></article>`).join('')}</div><p>${ext(H + 'case/', t('caAll'), ' class="more"')}</p>${away}</section>
<section class="biz" id="business"><h2>${t('bzH')}</h2><ul>${biz.map(([a, b, u], i) => `<li>${ext(u.startsWith('http') ? u : P + u, `<strong>${a ? nm(a, b) : t('b4n')}</strong><span>${t('b' + (i + 1))}</span>`)}</li>`).join('')}</ul></section>
<section class="co" id="company"><h2>${t('coH')}</h2><ul class="facts"><li>${t('f1')}</li><li>${t('f2')}</li><li>${t('f3')}</li></ul><ol>${[1968, 1991, 2000, 2001, 2023, 2025].map(y => `<li><time>${y}</time><span>${t('h' + y)}</span></li>`).join('')}</ol></section>
${cta}`;

  const seg = (name, opts, cur) => opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${v == cur ? ' checked' : ''}><span>${l}</span></label>`).join('');
  const range = (id, k, min, max, unit) => `<div class="rng" data-for="${id}"><label for="${id}">${t(k)}</label><output for="${id}" dir="ltr"></output><input type="range" id="${id}" min="${min}" max="${max}" step=".01" dir="ltr" data-unit="${unit}"></div>`;
  const cams = `
<section class="find"><h1>${t('fiH')}</h1><form id="find"><fieldset class="chips"><legend>${t('fiA')}</legend>${seg('app', APPS.map(a => [a, t('a_' + a)]), 'motion')}</fieldset>
<div class="cond"><fieldset class="seg"><legend>${t('fiM')}</legend>${seg('mode', [['move', t('move')], ['spin', t('spin')]], 'move')}</fieldset>
<div class="mv">${range('speed', 'fiS', -2, 3, 'm/s')}${range('width', 'fiW', 0, 4, 'mm')}<fieldset class="seg"><legend>${t('fiN')}</legend>${seg('frames', [[30, 30], [100, 100], [300, 300]], 100)}</fieldset></div>
<div class="sp" hidden>${range('rpm', 'fiR', 1, 5.3, 'rpm')}<fieldset class="seg"><legend>${t('fiD')}</legend>${seg('deg', [[6, '6°'], [1, '1°']], 6)}</fieldset></div></div></form>
<div class="res" aria-live="polite"><p>${t('need')}</p><p class="big" dir="ltr"><b id="need"></b> fps</p><ol id="out"></ol><div class="share"><button type="button" class="btn line" id="share">${t('share')}</button><p>${t('shareP')}</p></div><p class="fine">${t('fiX')}</p></div></section>
<section class="table"><h2>${t('all')}</h2><p><label for="flt">${t('uses')}</label> <select id="flt"><option value="">${t('any')}</option>${APPS.map(a => `<option value="${a}">${t('a_' + a)}</option>`).join('')}</select></p>
<table><thead><tr><th scope="col">${t('model')}</th><th scope="col">${t('reso')}</th><th scope="col">${t('mapX')}</th><th scope="col">${t('uses')}</th></tr></thead><tbody>${[...cameras].sort((a, b) => b.fps - a.fps).map(c => `<tr data-a="${c.apps.join(' ')}"><th scope="row">${ext(`${H}products/${c.url}/`, `${pic(c)}<bdi>${c.name}</bdi>`)}${c.soon ? `<em>${t('soon')}</em>` : ''}</th><td data-l="${t('reso')}"><bdi>${n(c.w)} × ${n(c.h)}</bdi></td><td data-l="${t('mapX')}"><bdi>${n(c.fps)} fps</bdi></td><td data-l="${t('uses')}">${c.apps.map(a => t('a_' + a)).join(ja || lang === 'zh' ? '、' : lang === 'ar' ? '، ' : ', ')}</td></tr>`).join('')}</tbody></table>${away}</section>
${cta}`;

  const fld = (id, k, type, req, ac) => `<p><label for="${id}">${t(k)}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}"${req ? ' required' : ''}${type === 'email' || type === 'tel' ? ' dir="ltr"' : ''}></p>`;
  const contact = `
<section class="ask"><div><h1>${t('ctH')}</h1><form id="req"><fieldset class="chips"><legend>${t('pu')}</legend>${seg('p', [['demo', t('s1')], ['rental', t('s2')], ['shoot', t('s3')], ['quote', t('quote')], ['other', t('other')]], 'demo')}</fieldset>
<p><label for="what">${t('what')}</label><textarea id="what" name="what" rows="5" required aria-describedby="hint"></textarea><small id="hint">${t('hint')}</small></p>
${fld('org', 'org', 'text', 1, 'organization')}${fld('name', 'name', 'text', 1, 'name')}${fld('mail', 'mail', 'email', 1, 'email')}${fld('phone', 'phone', 'tel', 0, 'tel')}
<button class="btn red">${t('send')}</button></form><div id="done" tabindex="-1" hidden><h2>${t('done')}</h2><dl></dl></div></div>
<aside><h2>${t('ofH')}</h2><p>${t('tel')}</p><ul>${offices.map(([k, no]) => `<li><span>${t('o_' + k)}</span>${telA(no)}</li>`).join('')}</ul>
<h2>${t('rnH')}</h2><ul>${rental.map(([m, y]) => `<li class="rent">${pic(cameras.find(c => c.name === m))}<span><bdi>${m}</bdi></span><b>${yen(y)}</b></li>`).join('')}</ul><p>${t('tax')}</p></aside></section>`;

  const co = ja ? '株式会社フォトロン' : 'Photron';
  const dir = OUT + (ja ? '' : lang + '/'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', shell('index', `${co} | ${raw('h1').replace('|', ja || lang === 'zh' ? '' : ' ')}`, index));
  fs.writeFileSync(dir + 'cameras.html', shell('cameras', `${raw('tCam')} | ${co}`, cams));
  fs.writeFileSync(dir + 'contact.html', shell('contact', `${raw('ctH')} | ${co}`, contact));
}
langs.forEach(([l], i) => make(l, i));
console.log(`docs/ に ${langs.length * PAGES.length} ページを書き出しました`);
