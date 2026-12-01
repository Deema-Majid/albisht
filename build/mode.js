/* واجهة وضع «بناء المرافعة» داخل اللعبة. النصوص في CONFIG.UI، والمحتوى في data/build، والحساب في build/engine.js.
   index.html يعطيه أدواته عن طريق api، ولو الملف ما تحمّل اللعبة تشتغل عادي بدونه */
(function (root) {
  'use strict';
  root.BuildMode = { create: create };

  function create(api) {
    var E = root.BuildEngine, h = api.h, t = api.t, L = api.L;
    var scr = api.screen, history = load(), g = null, view = '', saved = true, speak = false;

    function load() { try { var s = api.store(); return E.cleanHistory(JSON.parse((s && s.getItem(api.key)) || 'null')); } catch (e) { return E.emptyHistory(); } }
    function save() { try { var s = api.store(); if (!s) throw 0; s.setItem(api.key, JSON.stringify(history)); } catch (e) { saved = false; } }
    function dataFor(id) { return (root.BUILD_CASES || {})[id] || null; }

    /* ---------- صوت القاضي: أصوات الجهاز نفسه فقط، عشان النص ما يطلع لأي خادم ---------- */
    function voice() {
      if (!('speechSynthesis' in root)) return null;
      return root.speechSynthesis.getVoices().filter(function (v) { return v.lang.toLowerCase().indexOf(api.lang()) === 0 && v.localService; })[0] || null;
    }
    function hush() { if ('speechSynthesis' in root) root.speechSynthesis.cancel(); }
    function say(text) { var v = speak && voice(); if (!v) return; hush(); var u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; root.speechSynthesis.speak(u); }
    if ('speechSynthesis' in root && root.speechSynthesis.addEventListener) root.speechSynthesis.addEventListener('voiceschanged', function () { if (api.visible()) { var b = scr.querySelector('.bm-voice'); if (b) b.hidden = !voice(); } });
    function voiceBtn() {
      return h('button', { class: 'btn btn-ghost btn-small bm-voice', type: 'button', 'aria-pressed': String(speak), hidden: !voice(), text: t('buildVoice'), onclick: function () { speak = !speak; this.setAttribute('aria-pressed', String(speak)); if (!speak) hush(); } });
    }

    /* ---------- الجلسة ---------- */
    function start(c, side) { g = { c: c, d: dataFor(c.id), side: side, i: 0, results: [] }; view = 'play'; hearing(); }
    function hearing() {
      g.hr = g.d.hearings[g.i]; g.s = g.hr[g.side];
      g.picks = { rule: null, ev: null, link: null }; g.step = 'rule'; g.atk = null; g.before = null; g.swap = null; g.fresh = null; g.res = null;
      g.order = { rule: E.shuffle(g.s.rules, Math.random), ev: E.shuffle(g.c.evidence, Math.random), link: E.shuffle(g.s.links, Math.random) };
    }
    function piece(kind, id) {
      if (!id) return null;
      if (kind === 'ev') return E.find(g.c.evidence, id);
      return E.find(kind === 'rule' ? g.s.rules : g.s.links, id);
    }
    function label(kind, id) { var p = piece(kind, id); return p ? L(kind === 'ev' ? p.label : p.t) : ''; }
    function kindName(k) { return t('buildKind_' + (k === 'rule' ? 'rule' : k === 'ev' ? 'evidence' : 'link')); }
    function choose(kind, id) { g.picks[kind] = id; g.fresh = kind; }

    /* ---------- حاشية البشت: شريط زري، والقطع تنخاط عليه ---------- */
    function zari() {
      var d = ''; for (var y = -10; y < 1400; y += 20) d += 'M4 ' + y + 'L15 ' + (y + 10) + 'L26 ' + y + 'M4 ' + (y + 10) + 'L15 ' + (y + 20) + 'L26 ' + (y + 10);
      function art() {
        var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
        [['width', '30'], ['height', '1400'], ['viewBox', '0 0 30 1400'], ['aria-hidden', 'true']].forEach(function (a) { s.setAttribute(a[0], a[1]); });
        [[d, '#C9A961', '1.6'], ['M2 0V1400M28 0V1400', '#E9CF8E', '1.4']].forEach(function (a) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', a[0]); p.setAttribute('fill', 'none'); p.setAttribute('stroke', a[1]); p.setAttribute('stroke-width', a[2]); s.appendChild(p); });
        return s;
      }
      return h('div', { class: 'bm-zari', 'aria-hidden': 'true' }, [h('div', { class: 'bm-base' }, [art()]), h('div', { class: 'bm-sew' }, [art()])]);
    }
    function hem() {
      var n = E.KINDS.filter(function (k) { return g.picks[k]; }).length, picking = g.step === 'rule' || g.step === 'ev';
      var box = h('section', { class: 'bm-hem', 'aria-label': t('buildPleading'), style: '--sewn:' + (n / 3).toFixed(3) }, [zari()].concat(E.KINDS.map(function (k) {
        var v = label(k, g.picks[k]), cls = 'bm-slot' + (v ? ' full' : '') + (g.step === k ? ' now' : '') + (g.fresh === k ? ' sewing' : '');
        if (g.step === 'attack' && g.atk.kind === k) cls += ' hit';
        if (g.step === 'verdict' && g.good && g.atk.kind === k) cls += ' tight';
        var can = picking && !g.swap && (k === 'rule' || (k === 'ev' && g.picks.rule));
        return h('button', { class: cls, type: 'button', disabled: !can, onclick: function () { g.step = k; draw(); } }, [h('span', { class: 'k', text: kindName(k) }), v ? h('span', { class: 'v', text: v }) : null]);
      })));
      g.fresh = null;
      return box;
    }
    function options(kind, onpick) {
      return h('div', { class: 'bm-opts', role: 'group', 'aria-label': kindName(kind) }, g.order[kind].map(function (o) {
        return h('button', { class: 'bm-opt', type: 'button', 'aria-pressed': String(g.picks[kind] === o.id), 'data-id': o.id, onclick: function () { onpick(o.id); } }, [L(kind === 'ev' ? o.label : o.t), kind === 'ev' ? h('small', { text: L(o.detail) }) : null]);
      }));
    }
    function talk(who, text, foe) { return h('div', { class: 'bm-say' + (foe ? ' foe' : '') }, [h('h3', { text: who, tabindex: '-1', 'data-step': true }), h('p', { text: text })]); }
    function btn(key, cls, fn, id, off) { return h('button', { class: 'btn ' + cls, type: 'button', id: id || null, disabled: !!off, text: t(key), onclick: fn }); }
    function row(kids) { return h('div', { class: 'btn-row' }, kids); }
    function judgeAsk() { return t('buildAsk', { rule: label('rule', g.picks.rule), ev: label('ev', g.picks.ev) }); }
    function attackText() {
      if (g.atk.kind === 'rule') return L(piece('rule', g.picks.rule).atk);
      if (g.atk.kind === 'ev') return L(g.d.evAttack[g.side][g.picks.ev]);
      return t('buildLinkAttack');
    }
    function backBtn() { return btn('buildBackAttack', 'btn-ghost', function () { g.picks = Object.assign({}, g.prev); g.swap = null; g.step = 'attack'; draw(); }); }

    function playNodes() {
      var st = g.step, parts = [
        h('div', { class: 'bm-head' }, [h('span', { text: t('buildHearing', { n: g.i + 1, total: g.d.hearings.length }) }), h('span', { text: L(g.d.short[g.side]) }), voiceBtn()]),
        h('h2', { class: 'h2', id: 'build-title', tabindex: '-1', 'data-focus': true, text: L(g.hr.q) }), hem()
      ];
      if (st === 'rule' || st === 'ev') {
        parts.push(h('h3', { class: 'bm-ask', tabindex: '-1', 'data-step': true, text: t(st === 'rule' ? 'buildPickRule' : 'buildPickEv') }));
        parts.push(options(st, function (id) {
          choose(st, id);
          if (g.swap) { g.picks.link = null; g.step = 'link'; } else if (st === 'rule' && !g.picks.ev) g.step = 'ev';
          draw();
        }));
        parts.push(row([g.swap ? backBtn() : btn('buildSubmit', 'btn-primary', function () { g.step = 'link'; draw(); say(judgeAsk()); }, 'bmSubmit', !(g.picks.rule && g.picks.ev))]));
      } else if (st === 'link') {
        parts.push(talk(t('buildJudgeAsks'), judgeAsk()));
        parts.push(options('link', function (id) { choose('link', id); draw(); }));
        parts.push(row([
          btn('buildAnswer', 'btn-primary', function () { if (g.swap) finish(false); else attack(); }, 'bmSubmit', !g.picks.link),
          g.swap ? backBtn() : btn('buildEdit', 'btn-ghost', function () { g.picks.link = null; g.step = 'rule'; draw(); })
        ]));
      } else if (st === 'attack') {
        var kn = kindName(g.atk.kind);
        parts.push(talk(t('buildFoe', { kind: api.lang() === 'en' ? kn.toLowerCase() : kn }), attackText(), true));
        parts.push(h('p', { class: 'bm-hit', text: t('buildHit', { piece: label(g.atk.kind, g.picks[g.atk.kind]) }) }));
        parts.push(h('p', { class: 'muted', text: t('buildMaybe') }));
        parts.push(row([
          btn('buildHold', 'btn-primary', function () { finish(true); }, 'bmHold'),
          btn('buildSwap', 'btn-ghost', function () { g.prev = Object.assign({}, g.picks); g.swap = g.atk.kind; g.step = g.atk.kind; draw(); }, 'bmSwap')
        ]));
      } else parts = parts.concat(verdict());
      return parts;
    }
    function attack() { g.before = E.scores(g.s, g.picks); g.atk = E.attack(g.before, history); g.step = 'attack'; draw(); }
    function finish(held) {
      var after = E.scores(g.s, g.picks);
      g.held = held; g.good = E.decision(g.atk, g.before, after, held); g.after = after; g.swap = null;
      g.res = E.roundResult(after, g.good); g.results.push(g.res);
      history = E.record(history, after, g.atk, held, g.good);
      if (g.i === g.d.hearings.length - 1) history.games += 1;
      save(); g.step = 'verdict'; draw(); say(judgeLine());
    }
    function judgeLine() { var p = g.res.points; return t(p >= 9 ? 'buildJudge9' : p >= 7 ? 'buildJudge7' : p >= 4 ? 'buildJudge4' : 'buildJudge0'); }
    function nerveLine() {
      if (g.held) return t(g.atk.bluff ? 'buildNerveHeldBluff' : 'buildNerveHeldWeak');
      if (g.good) return t('buildNerveSwapGood');
      return t(g.atk.bluff ? 'buildNerveSwapBluff' : 'buildNerveSwapFlat');
    }
    function verdict() {
      var a = g.after, rule = piece('rule', g.picks.rule), link = piece('link', g.picks.link), last = g.i === g.d.hearings.length - 1;
      var linkKey = a.link === link.q && a.link >= 2 ? 'buildLinkGood' : a.link === 1 ? 'buildLinkHalf' : 'buildLinkBad';
      function grade(k, q) { return t('buildGrade' + (q <= 1 ? 0 : q) + (k === 'rule' ? 'Rule' : '')); }
      function li(k, q, text) { return h('li', null, [h('strong', { class: 'r-' + q, text: kindName(k) + ': ' + grade(k, q) }), h('span', { text: text })]); }
      return [
        talk(t('buildJudge'), judgeLine()),
        h('p', { class: 'bm-score', text: t('buildScore', { n: g.res.points, max: g.res.max }) }),
        h('ul', { class: 'bm-list' }, [li('rule', a.rule, L(rule.why)), li('ev', a.ev, t('buildEv' + a.ev)), li('link', a.link, t(linkKey)),
          h('li', null, [h('strong', { class: g.good ? 'r-3' : 'r-0', text: t('buildNerve') + ': ' + t(g.good ? 'buildRight' : 'buildWrong') }), h('span', { text: nerveLine() })])]),
        row([btn(last ? 'buildAdvisor' : 'buildNext', 'btn-primary', function () { if (last) view = 'advisor'; else { g.i += 1; hearing(); } draw(); }, 'bmNext')])
      ];
    }

    /* ---------- المستشار ---------- */
    var NEXT = { rule: 'donoghue-1932', ev: 'adolf-beck-1896', link: 'tichborne-1874', nerve: 'dreyfus-1894' };
    function advisorNodes() {
      var an = E.analyse(history), done = g && g.results.length === g.d.hearings.length;
      var name = function (k) { return t('buildSkill_' + k); }, c = api.caseById(NEXT[an.worst]);
      return [
        h('h2', { class: 'h2', id: 'build-title', tabindex: '-1', 'data-focus': true, text: t('buildAdvisor') }),
        done ? h('p', { text: t('buildTotal', { n: g.results.reduce(function (s, r) { return s + r.points; }, 0), max: g.results.length * 10 }) }) : null,
        h('p', { class: 'muted', text: t('buildRounds', { n: history.rounds }) }),
        h('div', { class: 'bm-skills' }, ['rule', 'ev', 'link', 'nerve'].map(function (k) { return h('div', { class: 'bm-skill' }, [h('span', { text: name(k) }), h('span', { text: an.percent[k] + '%' }), h('i', { style: '--p:' + an.percent[k] + '%', 'aria-hidden': 'true' })]); })),
        an.perfect ? h('div', { class: 'panel' }, [h('p', { text: t('buildPerfect') })]) : h('div', { class: 'panel' }, [
          h('p', { text: an.percent[an.best] !== an.percent[an.worst] ? t('buildBestWorst', { best: name(an.best), worst: name(an.worst) }) : t('buildEqual', { worst: name(an.worst) }) }),
          h('p', { text: t('buildTip_' + an.worst) }),
          c ? h('p', { text: t('buildCaseWhy_' + an.worst, { title: L(c.title) }) }) : null,
          c ? row([h('button', { class: 'btn btn-ghost btn-small', type: 'button', id: 'bmCase', text: t('buildOpenCase', { title: L(c.title) }), onclick: function () { api.openCase(c); } })]) : null
        ]),
        !saved ? h('p', { class: 'muted', text: t('buildNotSaved') }) : null,
        row([
          g ? btn('buildOther', 'btn-primary', function () { start(g.c, g.side === 'A' ? 'B' : 'A'); draw(); }, 'bmOther') : null,
          g ? btn('buildToCase', 'btn-ghost', function () { api.openCase(g.c); }) : btn('backToCasesBtn', 'btn-ghost', api.toBrowse),
          btn('buildReset', 'btn-ghost', function () { history = E.emptyHistory(); try { var s = api.store(); if (s) s.removeItem(api.key); } catch (e) {} if (g) api.openCase(g.c); else api.toBrowse(); }, 'bmReset')
        ])
      ];
    }

    function paint() {
      scr.textContent = '';
      var nodes = view === 'advisor' && history.rounds ? advisorNodes() : g ? playNodes() : [];
      nodes.forEach(function (n) { if (n) scr.appendChild(n); });
    }
    /* إعادة رسم بعد فعل من اللاعب: التركيز يروح لعنوان الخطوة */
    function draw() {
      hush(); paint();
      var f = scr.querySelector('[data-step]') || scr.querySelector('[data-focus]');
      if (f) { f.focus({ preventScroll: true }); var y = f.getBoundingClientRect().top; if (y < 80 || y > innerHeight * .6) f.scrollIntoView({ block: 'center' }); }
    }

    return {
      has: function (c) { return !!(c && dataFor(c.id)); },
      start: start,
      showAdvisor: function () { if (g && g.step !== 'verdict') g = null; view = 'advisor'; },
      hasReport: function () { return history.rounds > 0; },
      active: function () { return view === 'advisor' ? history.rounds > 0 : !!g; },
      render: paint,
      leave: hush,
      reset: function () { hush(); g = null; view = ''; saved = true; history = E.emptyHistory(); },
      /* لوحة الدخول في صفحة القضية */
      entry: function (c, go) {
        return h('div', { class: 'panel bm-entry' }, [
          h('h3', { text: t('buildTitle') }), h('p', { text: t('buildDesc') }), h('p', { class: 'muted', text: t('buildNote') }),
          h('div', { class: 'clients' }, ['A', 'B'].map(function (k) { return h('button', { class: 'client', type: 'button', 'data-build': k, onclick: function () { start(c, k); go(); } }, [h('span', { text: L(c.parties[k].name) }), h('small', { text: L(c.parties[k].role) })]); }))
        ]);
      }
    };
  }
})(window);
