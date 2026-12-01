/* محرك «بناء المرافعة»: تقييم ثابت، وخصم يتكيّف، ومستشار. بدون واجهة وبدون شبكة */
(function (root) {
  'use strict';
  var KINDS = ['rule', 'ev', 'link'];
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  function emptyHistory() { return { v: 1, games: 0, sum: { rule: 0, ev: 0, link: 0 }, rounds: 0, gaveUp: { rule: 0, ev: 0, link: 0 }, heldWeak: 0, goodCalls: 0 }; }
  /* يقبل سجلًا سليمًا فقط، وأي قيمة غريبة ترجع صفر */
  function cleanHistory(o) {
    var h = emptyHistory();
    if (!o || typeof o !== 'object' || o.v !== 1) return h;
    function n(x) { return (typeof x === 'number' && isFinite(x) && x >= 0 && x < 1e6) ? Math.floor(x) : 0; }
    h.games = n(o.games); h.rounds = n(o.rounds); h.heldWeak = n(o.heldWeak); h.goodCalls = n(o.goodCalls);
    KINDS.forEach(function (k) { h.sum[k] = n(o.sum && o.sum[k]); h.gaveUp[k] = n(o.gaveUp && o.gaveUp[k]); });
    return h;
  }

  /* الرابط ياخذ قوته كاملة إذا ناسب القاعدة والدليل معًا، ونقطة بالكثير إذا ناسب واحدًا، وصفر إذا ما ناسب شيئًا */
  function linkScore(link, picks) {
    var r = link.r.indexOf(picks.rule) >= 0, e = link.e.indexOf(picks.ev) >= 0;
    if (r && e) return link.q;
    return (r || e) ? Math.min(1, link.q) : 0;
  }
  function scores(side, picks) {
    var rule = find(side.rules, picks.rule), link = find(side.links, picks.link);
    return { rule: rule ? rule.q : 0, ev: Object.prototype.hasOwnProperty.call(side.ev, picks.ev) ? side.ev[picks.ev] : 0, link: link ? linkScore(link, picks) : 0 };
  }
  function total(s) { return s.rule + s.ev + s.link; }

  /* الخصم: يضرب أضعف قطعة. وإذا كلها قوية (2 فأكثر) يخادع، ويختار النوع اللي تعوّد اللاعب يتراجع عنه */
  function attack(s, history) {
    var min = Math.min(s.rule, s.ev, s.link);
    if (min <= 1) {
      var weak = KINDS.filter(function (k) { return s[k] === min; });
      weak.sort(function (a, b) { return history.sum[a] - history.sum[b]; });   /* عند التعادل: الأضعف عنده تاريخيًا */
      return { kind: weak[0], bluff: false };
    }
    var order = KINDS.slice().sort(function (a, b) { return history.gaveUp[b] - history.gaveUp[a] || s[a] - s[b]; });
    return { kind: order[0], bluff: true };
  }
  /* قرار اللاعب: التمسك صح إذا كان الهجوم خداعًا، والاستبدال صح إذا زاد مجموع القوة */
  function decision(atk, before, after, held) {
    if (held) return atk.bluff;
    return total(after) > total(before);
  }
  function roundResult(s, good) { return { points: total(s) + (good ? 1 : 0), max: 10 }; }

  function record(history, s, atk, held, good) {
    var h = cleanHistory(history);
    h.rounds += 1;
    KINDS.forEach(function (k) { h.sum[k] += s[k]; });
    if (!held && atk.bluff) h.gaveUp[atk.kind] += 1;
    if (held && !atk.bluff) h.heldWeak += 1;
    if (good) h.goodCalls += 1;
    return h;
  }
  /* نسبة كل مهارة من 0 إلى 100، والأقوى والأضعف. بدون جولات ما فيه تحليل */
  function analyse(history) {
    if (!history.rounds) return null;
    var p = { nerve: Math.round(history.goodCalls / history.rounds * 100) };
    KINDS.forEach(function (k) { p[k] = Math.round(history.sum[k] / (history.rounds * 3) * 100); });
    var all = ['rule', 'ev', 'link', 'nerve'], best = all[0], worst = all[0];
    all.forEach(function (k) { if (p[k] > p[best]) best = k; if (p[k] < p[worst]) worst = k; });
    return { percent: p, best: best, worst: worst, perfect: p[worst] === 100 };
  }
  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  root.BuildEngine = { KINDS: KINDS, find: find, emptyHistory: emptyHistory, cleanHistory: cleanHistory, linkScore: linkScore, scores: scores, total: total, attack: attack, decision: decision, roundResult: roundResult, record: record, analyse: analyse, shuffle: shuffle };
})(typeof window !== 'undefined' ? window : globalThis);
