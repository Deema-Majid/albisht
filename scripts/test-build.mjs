// اختبارات وضع «بناء المرافعة» (بدون أي حزم): node scripts/test-build.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {} }; vm.createContext(ctx);
const htmlSrc = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
vm.runInContext(htmlSrc.match(/<script id="config">([\s\S]*?)<\/script>/)[1], ctx);
for (const f of ['data/build/aramco-1958.js', 'build/engine.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data/cases/aramco-1958.js'), 'utf8'), ctx);
const B = ctx.window.BUILD_CASES['aramco-1958'], E = ctx.window.BuildEngine, C = ctx.window.CASES[0], UI = ctx.window.CONFIG.UI;
let pass = 0, fail = 0;
const ok = (c, n) => { c ? pass++ : fail++; if (!c) console.log('  ✗ ' + n); };
const EV = C.evidence.map((e) => e.id);
const mode = fs.readFileSync(path.join(root, 'build/mode.js'), 'utf8');

// ---- المحتوى
ok(B.id === C.id && C.review === 'reviewed', 'القضية معروضة في اللعبة');
// كل نص بلغتين، والإنجليزي ما فيه حرف عربي
let pairs = 0;
(function walk(o, at) { if (!o || typeof o !== 'object') return; if ('ar' in o || 'en' in o) { pairs++; ok(/[\u0621-\u064A]/.test(o.ar || '') && o.en && !/[\u0600-\u06FF]/.test(o.en), 'نص بلغتين: ' + at); return; } for (const k of Object.keys(o)) walk(o[k], at + '.' + k); })(B, B.id);
ok(pairs > 100, 'عدد النصوص: ' + pairs);
// نصوص الواجهة: كل مفتاح مستخدم موجود، وكل مفتاح موجود مستخدم
const keys = Object.keys(UI).filter((k) => /^build/.test(k));
const used = new Set([...mode.matchAll(/'(build[A-Za-z0-9_]+)'/g)].map((m) => m[1]).filter((k) => k !== 'build-title'));
const dyn = [/^buildKind_/, /^buildSkill_/, /^buildTip_/, /^buildCaseWhy_/, /^buildEv\d$/, /^buildGrade\d/];
ok([...used].filter((k) => !UI[k] && !/^build(Kind_|Skill_|Tip_|CaseWhy_|Ev|Grade)$/.test(k)).length === 0, 'كل مفتاح في الكود له نص: ' + [...used].filter((k) => !UI[k]).join());
ok(keys.filter((k) => !used.has(k) && !dyn.some((d) => d.test(k))).length === 0, 'ما فيه نص زائد: ' + keys.filter((k) => !used.has(k) && !dyn.some((d) => d.test(k))).join());
for (const k of ['rule', 'ev', 'link', 'nerve']) for (const p of ['buildSkill_', 'buildTip_', 'buildCaseWhy_']) ok(UI[p + k], p + k);
for (const n of [0, 2, 3]) ok(UI['buildGrade' + n] && UI['buildGrade' + n + 'Rule'], 'درجة ' + n);
for (const h of B.hearings) for (const k of ['A', 'B']) {
  const s = h[k], n = `${h.key}/${k}`;
  ok(s.rules.map((r) => r.q).sort().join() === '0,1,2,3', n + ': القواعد 4 بقوة 0 و1 و2 و3');
  ok(s.links.length === 4 && new Set(s.links.map((l) => l.id)).size === 4, n + ': 4 روابط بمعرفات مختلفة');
  ok(EV.every((e) => s.ev[e] >= 0 && s.ev[e] <= 3), n + ': كل دليل له قوة');
  ok(EV.filter((e) => s.ev[e] === 3).length === 1, n + ': دليل واحد في صلب السؤال');
  ok(s.links.every((l) => l.r.every((r) => E.find(s.rules, r)) && l.e.every((e) => EV.includes(e))), n + ': الروابط تشير لقطع موجودة');
  ok(s.rules.every((r) => r.t && r.why && r.atk) && EV.every((e) => B.evAttack[k][e]) && Object.keys(s.ev).join() === EV.join(), n + ': كل قطعة لها شرح وهجوم');
  // أعلى نتيجة ممكنة، وكم تركيبة توصلها
  let best = 0, count = 0, strong = 0;
  for (const r of s.rules) for (const e of EV) for (const l of s.links) { const t = E.total(E.scores(s, { rule: r.id, ev: e, link: l.id })); if (t > best) { best = t; count = 1; } else if (t === best) count++; if (t >= 7) strong++; }
  ok(best === 9 && count === 1, n + `: تركيبة كاملة واحدة بالضبط (أعلى ${best}، عددها ${count})`);
  ok(strong >= 2, n + ': فيه أكثر من طريق لمرافعة قوية');
  ok(s.rules.filter((r) => r.q >= 2).every((r) => s.links.some((l) => l.r.includes(r.id) && l.q >= 2)), n + ': كل قاعدة قوية لها رابط يناسبها');
}
// مخاطبة محايدة: بدون أفعال أمر أو مخاطبة للمفرد
const ADDR = ['ابنِ', 'ابن', 'ابني', 'اختر', 'اختاري', 'تقدر', 'تقدرين', 'ادخل', 'ادخلي', 'تختار', 'تختارين', 'أحسنت', 'حاول', 'حاولي', 'تمسك', 'تمسكي', 'استبدل', 'استبدلي'];
const words = (JSON.stringify(B) + keys.map((k) => UI[k].ar).join(' ')).replace(/[^ء-ْ ]/g, ' ').split(/\s+/);
ok(!words.some((w) => ADDR.includes(w)), 'النصوص محايدة: ' + words.filter((w) => ADDR.includes(w)).join('، '));

const ids = fs.readdirSync(path.join(root, 'data/cases')).map((f) => { const x = { window: {} }; vm.createContext(x); vm.runInContext(fs.readFileSync(path.join(root, 'data/cases', f), 'utf8'), x); return x.window.CASES[0]; }).filter((c) => c.review === 'reviewed').map((c) => c.id);
const next = mode.match(/var NEXT = \{([^}]*)\}/)[1].match(/[a-z-]+-\d{4}/g);
ok(next.length === 4 && next.every((id) => ids.includes(id)), 'القضايا المقترحة معروضة في اللعبة: ' + next.join());
ok(ctx.window.CONFIG.BUILD_KEY && /removeItem\(C\.BUILD_KEY\)/.test(htmlSrc), '«امسح بياناتي» يمسح تقرير المستشار');

// ---- التقييم
const S = B.hearings[0].A, P = (rule, ev, link) => ({ rule, ev, link });
ok(E.total(E.scores(S, P('r1', 'e1', 'l1'))) === 9, 'أقوى تركيبة = 9');
ok(E.scores(S, P('r1', 'e1', 'l2')).link === 1, 'رابط يناسب الدليل فقط = 1');
ok(E.scores(S, P('r4', 'e5', 'l1')).link === 0, 'رابط قوي مع قطع ما تناسبه = 0');
ok(E.total(E.scores(S, P('x', 'y', 'z'))) === 0, 'معرفات غريبة = 0 بدون خطأ');
ok(E.scores(S, P('r1', '__proto__', 'l1')).ev === 0, 'معرف دليل خبيث = 0');

// ---- الخصم
const H = E.emptyHistory();
ok(E.attack({ rule: 3, ev: 0, link: 2 }, H).kind === 'ev' && !E.attack({ rule: 3, ev: 0, link: 2 }, H).bluff, 'يضرب أضعف قطعة فعلًا');
ok(E.attack({ rule: 3, ev: 3, link: 2 }, H).bluff, 'إذا كلها قوية يخادع');
ok(E.attack({ rule: 3, ev: 3, link: 3 }, { ...H, gaveUp: { rule: 0, ev: 4, link: 1 } }).kind === 'ev', 'يخادع في النوع اللي تعوّد اللاعب يتراجع عنه');
ok(E.attack({ rule: 1, ev: 1, link: 1 }, { ...H, sum: { rule: 9, ev: 9, link: 2 } }).kind === 'link', 'عند التعادل يضرب الأضعف تاريخيًا');

// ---- القرار
const s9 = { rule: 3, ev: 3, link: 3 }, s4 = { rule: 3, ev: 0, link: 1 }, s7 = { rule: 3, ev: 3, link: 1 };
ok(E.decision({ kind: 'ev', bluff: true }, s9, s9, true) === true, 'التمسك أمام الخداع صح');
ok(E.decision({ kind: 'ev', bluff: false }, s4, s4, true) === false, 'التمسك بقطعة ضعيفة غلط');
ok(E.decision({ kind: 'ev', bluff: false }, s4, s7, false) === true, 'استبدال الضعيف بأقوى صح');
ok(E.decision({ kind: 'ev', bluff: true }, s9, s7, false) === false, 'التراجع أمام الخداع غلط');
ok(E.decision({ kind: 'ev', bluff: false }, s4, s4, false) === false, 'استبدال بدون تحسّن ما ينحسب');
ok(E.roundResult(s9, true).points === 10, 'أعلى نتيجة للجلسة 10');

// ---- السجل والمستشار
let h = E.record(H, s9, { kind: 'link', bluff: true }, false, false);
ok(h.gaveUp.link === 1 && h.rounds === 1 && H.rounds === 0, 'التراجع أمام الخداع ينحفظ، والسجل الأصلي ما يتغيّر');
ok(E.analyse(H) === null, 'بدون جولات ما فيه تحليل');
ok(E.analyse(h).worst === 'nerve' && E.analyse(h).percent.rule === 100, 'المستشار يكتشف ضعف الثبات');
ok(E.analyse(E.record(H, s9, { kind: 'link', bluff: true }, true, true)).perfect, 'الأداء الكامل ينعرف');
for (const bad of [null, 5, 'x', [], { v: 2 }, { v: 1, rounds: -3, sum: { rule: 'a' }, gaveUp: null }, { v: 1, games: Infinity, rounds: NaN }]) ok(JSON.stringify(E.cleanHistory(bad)) === JSON.stringify(E.emptyHistory()), 'سجل تالف يرجع نظيف: ' + JSON.stringify(bad));
ok([...'abcd'].sort().join() === E.shuffle([...'abcd'], Math.random).sort().join(), 'الخلط ما يضيّع شي');
console.log(`المجموع: ${pass} نجح، ${fail} فشل.`);
process.exit(fail ? 1 : 0);
