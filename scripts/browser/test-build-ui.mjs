// اختبار وضع «بناء المرافعة» داخل اللعبة في كروم حقيقي، ومعه لعب كل القضايا من الطرفين باللغتين.
// node scripts/browser/test-build-ui.mjs [--base رابط] [--shots مجلد] [--fast]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { launch, newPage, sleep } from './cdp.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const shots = arg('shots'), fast = process.argv.includes('--fast'); if (shots) fs.mkdirSync(shots, { recursive: true });
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
let blocked = null;   // ملف نمنعه عشان نجرّب اللعبة بدونه
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u.replace(/\/$/, '/index.html'));
  if (u === blocked || !f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const live = arg('base'), URL0 = live || `http://127.0.0.1:${srv.address().port}/`;
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['data/cases/aramco-1958.js', 'data/build/aramco-1958.js', 'build/engine.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const B = ctx.window.BUILD_CASES['aramco-1958'], E = ctx.window.BuildEngine, EV = ctx.window.CASES[0].evidence;
let pass = 0, fail = 0;
const ok = (n, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || info === undefined ? '' : ' | ' + JSON.stringify(info).slice(0, 400))); };

const br = await launch(); const p = await newPage(br); const ev = (x) => p.eval(x);
const size = (w, h) => p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 600 });
const motion = (v) => p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: v }] });
await motion('reduce');
const ST = (o = {}) => JSON.stringify({ version: 1, name: 'سارة', why: '', whyKey: 'evidence', gender: 'f', avatar: '', sealWax: -1, lang: 'ar', completed: {}, ...o });
const cur = "['welcome','why','browse','case','trial','build','result','profile'].filter(function(s){return !document.getElementById('scr-'+s).hidden})[0]";
const on = (s) => p.waitFor(`${cur}===${JSON.stringify(s)}`, 8000);
async function fresh(store = {}, w = 390, h = 844) {
  await size(w, h); await p.goto(URL0); await ev('localStorage.clear(); true');
  await ev(`(function(o){for(var k in o) localStorage.setItem(k,o[k]); return true})(${JSON.stringify({ 'albisht.v1': ST(), ...store })})`);
  p.errors.length = 0; await p.goto(URL0 + '?' + Math.random()); await on('browse');
}
async function shot(name) { if (!shots) return; await sleep(700); await ev('document.fonts.ready.then(()=>true)'); const r = await p.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(shots, name), Buffer.from(r.result.data, 'base64')); }
const click = (s) => ev(`(function(){var e=document.querySelector(${JSON.stringify(s)}); if(!e) throw new Error('no ${s.replace(/['"\\]/g, '')}'); if(e.disabled) return false; e.click(); return true})()`);
const text = (s) => ev(`(document.querySelector(${JSON.stringify(s)})||{}).innerText||''`);
const openCase = async (id) => { await click(`article[aria-labelledby="ct-${id}"] .btn-primary`); await on('case'); };
const enter = async (k) => { await openCase('aramco-1958'); await click(`[data-build="${k}"]`); await on('build'); };
const pick = (id) => click(`#scr-build .bm-opt[data-id="${id}"]`);
const submit = () => click('#bmSubmit');
const build = async (r, e, l) => { await pick(r); await pick(e); await submit(); await pick(l); await submit(); };
const wide = () => ev('document.documentElement.scrollWidth > innerWidth');
const arabic = () => ev("/[\\u0600-\\u06FF]/.test(document.querySelector('.screen:not([hidden])').innerText)");
function best(s) { let b = null; for (const r of s.rules) for (const e of EV) for (const l of s.links) { const q = E.total(E.scores(s, { rule: r.id, ev: e.id, link: l.id })); if (!b || q > b.q) b = { q, r: r.id, e: e.id, l: l.id }; } return b; }

// 1) أفضل لعب من الطرفين، باللغتين
for (const lang of ['ar', 'en']) for (const k of ['A', 'B']) {
  await fresh({ 'albisht.v1': ST({ lang }) }); await openCase('aramco-1958');
  if (k === 'A') { await ev("document.querySelector('.bm-entry').scrollIntoView({block:'center'}); true"); await shot(`1-entry-${lang}.png`); }
  await click(`[data-build="${k}"]`); await on('build');
  let leak = lang === 'en' && await arabic(), bluff = true, full = true;
  ok(`${lang}/${k}: التقديم مقفل قبل القطعتين`, (await submit()) === false);
  for (let i = 0; i < 3; i++) {
    const b = best(B.hearings[i][k]);
    await pick(b.r); if (k === 'A' && !i) await shot(`2-build-${lang}.png`); await pick(b.e); await submit();
    if (k === 'A' && !i) await shot(`3-judge-${lang}.png`); leak = leak || (lang === 'en' && await arabic());
    await pick(b.l); await submit(); bluff = bluff && !!(await text('.bm-say.foe')); if (k === 'A' && !i) await shot(`4-attack-${lang}.png`); leak = leak || (lang === 'en' && await arabic());
    await click('#bmHold'); full = full && /10/.test(await text('.bm-score')) && !/[1-9] (من|of)/.test((await text('.bm-score')).replace('10 ', '')); if (k === 'A' && !i) await shot(`5-verdict-${lang}.png`); leak = leak || (lang === 'en' && await arabic());
    await click('#bmNext');
  }
  ok(`${lang}/${k}: ثلاث جلسات كاملة 30 من 30`, full && bluff && /30/.test(await text('#scr-build')), await text('#scr-build'));
  leak = leak || (lang === 'en' && await arabic()); if (lang === 'en') ok(`${lang}/${k}: ولا حرف عربي`, !leak);
  ok(`${lang}/${k}: بدون أخطاء`, p.errors.length === 0, p.errors);
}
// 2) ضعف ثم استبدال، وتمسك بضعيف
await fresh(); await enter('A'); await build('r1', 'e5', 'l1');
ok('الخصم يضرب الدليل الضعيف', /الدليل/.test(await text('.bm-say.foe h3')));
ok('القطعة المضروبة مكتوبة تحت الهجوم', /أبو زهرة/.test(await text('.bm-hit')), await text('.bm-hit'));
await click('#bmSwap'); await pick('e1'); ok('القاضي يسأل من جديد بعد تبديل الدليل', /القاضي يقاطع/.test(await text('.bm-say h3')) && /المادة الأولى/.test(await text('.bm-say p')));
await pick('l1'); await submit(); ok('الاستبدال الصحيح = 10', /^10 من 10$/.test(await text('.bm-score')), await text('.bm-score'));
ok('التذكير والتأنيث في الحكم', /القاعدة: قوية/.test(await text('.bm-list')) && /الدليل: قوي\n/.test(await text('.bm-list')), await text('.bm-list'));
await click('#bmNext'); await build('r1', 'e5', 'l1'); await click('#bmHold'); ok('التمسك بقطعة ضعيفة خطأ', /قرار خاطئ/.test(await text('.bm-list')));
// 3) التكيّف والتراجع والعودة
const H = { v: 1, games: 1, rounds: 3, sum: { rule: 9, ev: 9, link: 9 }, gaveUp: { rule: 0, ev: 3, link: 0 }, heldWeak: 0, goodCalls: 0 };
await fresh({ 'albisht-build.v1': JSON.stringify(H) }); await enter('A'); await build('r1', 'e1', 'l1');
ok('يخادع في النوع اللي تعوّد اللاعب يتراجع عنه', /الدليل/.test(await text('.bm-say.foe h3')));
await click('#bmSwap'); await pick('e4'); await click('#scr-build .btn-row .btn-ghost'); ok('العودة ترجع القطع الأصلية', /المادة الأولى/.test(await text('.bm-hem')) && !!(await text('.bm-say.foe')));
await click('#bmSwap'); await pick('e4'); await pick('l1'); await submit(); ok('التراجع أمام الخداع خطأ', /قرار خاطئ/.test(await text('.bm-list')) && /يخادع/.test(await text('.bm-list')));
// 4) التنقل داخل اللعبة: زر الرجوع، والملف الشخصي، وزر المتصفح، وتغيير اللغة في النص
await fresh(); await enter('B'); await pick('r1'); await click('#profileBtn'); await on('profile'); await click('#backBtn'); await on('build');
ok('الرجوع من الملف الشخصي يكمل نفس الجلسة', /ألفاظ العقد/.test(await text('.bm-hem')));
await click('#langBtn'); ok('تغيير اللغة يبقي القطع ويترجمها', /Contract words/.test(await text('.bm-hem')) && !(await arabic())); await click('#langBtn');
await click('#backBtn'); await on('case'); ok('زر الرجوع يرجع لملف القضية', true);
await ev('history.back(); true'); await on('build'); ok('زر المتصفح يرجع للجلسة', /ألفاظ العقد/.test(await text('.bm-hem')));
await p.goto(URL0 + '?z'); await on('browse'); ok('إعادة التحميل ما تكسر شي', p.errors.length === 0);
// 5) ما يأثر على الألقاب، والمستشار في الملف الشخصي، ويفتح القضية المقترحة، والمسح
await fresh(); await enter('A'); for (let i = 0; i < 3; i++) { const b = best(B.hearings[i].A); await build(b.r, b.e, b.l); await click(i === 1 ? '#bmSwap' : '#bmHold'); if (i === 1) { const k = await ev("document.querySelector('#scr-build .bm-opt[aria-pressed=\"false\"]').getAttribute('data-id')"); await pick(k); if (!(await ev("!!document.querySelector('.bm-list')"))) { if (await ev("!document.getElementById('bmSubmit').disabled") === false) await pick('l4'); await submit(); } } await click('#bmNext'); }
ok('الوضع ما يغيّر القضايا المكسوبة', Object.keys(JSON.parse(await ev("localStorage.getItem('albisht.v1')")).completed).length === 0);
ok('المستشار يرشّح قضية', /قضية مناسبة بعدها/.test(await text('#scr-build')), await text('#scr-build')); await shot('6-advisor-ar.png');
const want = await text('#bmCase'); await click('#bmCase'); await on('case'); ok('زر المستشار يفتح القضية المقترحة', want.includes((await text('#case-title span')).trim()), [want, await text('#case-title')]);
await click('#profileBtn'); await on('profile'); await click('#bmReport'); await on('build'); ok('التقرير يفتح من الملف الشخصي', /تقرير المستشار/.test(await text('#build-title')));
await click('#profileBtn'); await on('profile'); await click('#clearBtn'); await click('#clearYes'); await on('welcome'); ok('«امسح بياناتي» يمسح التقرير', (await ev("localStorage.getItem('albisht-build.v1')")) === null);
// 6) قضية ثانية ما فيها الوضع، واللعبة تشتغل بدون ملفاته
await fresh(); await openCase('tinker-1969'); ok('القضايا الثانية ما يطلع فيها الوضع', !(await ev("!!document.querySelector('.bm-entry')")));
if (!live) for (const f of ['/build/mode.js', '/build/engine.js', '/data/build/aramco-1958.js']) { blocked = f; await fresh(); await openCase('aramco-1958'); ok('اللعبة تشتغل بدون ' + f, !(await ev("!!document.querySelector('.bm-entry')")) && (await ev("document.querySelectorAll('#scr-case .client').length")) === 2 && p.errors.length === 0, p.errors); blocked = null; }
// 7) تلاعب وامتلاء
for (const bad of ['{x', '[]', '{"v":1,"rounds":"<img src=x onerror=alert(1)>"}', '{"v":9}', '{"v":1,"rounds":1e99}']) { await fresh({ 'albisht-build.v1': bad }); await click('#profileBtn'); await on('profile'); ok('سجل تالف: ' + bad.slice(0, 14), p.errors.length === 0 && !(await ev("!!document.getElementById('bmReport')"))); }
await fresh(); await ev("(function(){var o=Storage.prototype.setItem; Storage.prototype.setItem=function(k){ if(k==='albisht-build.v1') throw new Error('full'); return o.apply(this,arguments)}; return true})()"); await enter('A'); await build('r1', 'e1', 'l1'); await click('#bmHold'); ok('امتلاء التخزين ما يوقف اللعب', /10 من 10/.test(await text('.bm-score')) && p.errors.length === 0);
// 8) التركيز ولوحة المفاتيح
await fresh(); await enter('A'); ok('التركيز على عنوان الجلسة', (await ev('document.activeElement.id')) === 'build-title');
await pick('r1'); ok('التركيز ينتقل لسؤال الخطوة', await ev("document.activeElement.hasAttribute('data-step')"));
await ev("document.querySelector('.bm-opt').focus(); true"); await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); await sleep(150);
ok('Enter يختار القطعة', (await ev("document.querySelectorAll('.bm-slot.full').length")) === 2);
// 9) المقاسات والتباين، والحركة العادية
for (const lang of ['ar', 'en']) for (const w of [320, 390, 1280]) { await motion('no-preference'); await fresh({ 'albisht.v1': ST({ lang }) }, w, 800); await enter('A'); const r = [await wide()]; await pick('r1'); await pick('e2'); await submit(); r.push(await wide()); await pick('l1'); await submit(); r.push(await wide()); await click('#bmHold'); r.push(await wide(), (await ev('innerWidth')) !== w); ok(`${lang} عرض ${w}: ما فيه شي يطلع برّا`, !r.includes(true), r); }
await motion('reduce'); await fresh({ 'albisht-build.v1': JSON.stringify(H) });
const low = `(function(){function L(c){c=c.match(/[0-9.]+/g).map(Number).slice(0,3).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]} function bg(e){while(e){var b=getComputedStyle(e).backgroundColor;if(!/rgba\\(0, 0, 0, 0\\)|transparent/.test(b))return b;e=e.parentElement}return 'rgb(255,255,255)'} return [].slice.call(document.querySelectorAll('#scr-build *')).filter(function(e){return e.offsetParent && !e.disabled && [].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim()})}).map(function(e){var a=L(getComputedStyle(e).color),b=L(bg(e));return {t:e.textContent.trim().slice(0,20),r:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}}).filter(function(x){return x.r<4.5})})()`;
for (const th of ['wine', 'gold']) { await fresh({ 'albisht-theme': th }); await enter('A'); let bad = []; await pick('r1'); bad = bad.concat(await ev(low)); await pick('e1'); await submit(); bad = bad.concat(await ev(low)); await pick('l1'); await submit(); bad = bad.concat(await ev(low)); if (th === 'gold') await shot('7-gold.png'); await click('#bmHold'); bad = bad.concat(await ev(low)); ok('تباين النص 4.5 فأكثر: ' + th, bad.length === 0, bad);
  ok('أزرار 44 بكسل فأكثر: ' + th, (await ev("[].slice.call(document.querySelectorAll('#scr-build button')).filter(function(b){return b.offsetParent && b.getBoundingClientRect().height<44}).length")) === 0); }
const out = await ev("performance.getEntriesByType('resource').map(function(e){return new URL(e.name).hostname}).filter(function(h){return h!==location.hostname && !/fonts\\.(googleapis|gstatic)\\.com$|kaspersky/.test(h)})");
ok('ما فيه اتصال خارجي غير الخطوط', out.length === 0, out);

// 10) رجعة على اللعبة الأساسية: كل القضايا من الطرفين باللغتين
if (!fast) for (const lang of ['ar', 'en']) {
  await fresh({ 'albisht.v1': ST({ lang }) });
  const ids = await ev("CASES.filter(function(c){return c.review==='reviewed'}).map(function(c){return c.id})"); let bad = [];
  for (const id of ids) for (const k of ['A', 'B']) {
    try {
      if (await ev(cur) !== 'browse') { await ev("[].slice.call(document.querySelectorAll('#scr-result .btn-primary')).pop().click(); true"); await on('browse'); }
      await openCase(id); await ev(`document.querySelectorAll('#scr-case > .clients .client')[${k === 'A' ? 0 : 1}].click(); true`); await on('trial');
      for (let s = 0; s < 5; s++) {
        await p.waitFor("document.querySelectorAll('#scr-trial .option').length===4 && !document.querySelector('#scr-trial .verdict')", 8000);
        await ev(`(function(){var c=CASES.filter(function(x){return x.id==='${id}'})[0], want=c.stages[${s}].options['${k}'].filter(function(o){return o.points===3})[0].text['${lang}']; var b=[].slice.call(document.querySelectorAll('#scr-trial .option')).filter(function(o){return o.querySelector('.opt-text').textContent===want})[0]; b.click(); return true})()`);
        await p.waitFor("!!document.querySelector('#scr-trial .verdict .next button')", 8000); await click('#scr-trial .verdict .next button');
      }
      await on('result'); if (!/100%/.test(await text('#result-title'))) bad.push(id + k + ' ' + await text('#result-title'));
    } catch (e) { bad.push(id + k + ': ' + e.message.slice(0, 80)); await fresh({ 'albisht.v1': ST({ lang }) }); }
  }
  ok(`اللعبة الأساسية ${lang}: ${ids.length * 2} لعبة كاملة 100%`, bad.length === 0 && p.errors.length === 0, [bad, p.errors.slice(0, 2)]);
}
console.log(`المجموع: ${pass} نجح، ${fail} فشل.`);
process.exit(fail ? 1 : 0);
