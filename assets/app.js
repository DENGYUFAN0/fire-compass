/* fire-compass — UI layer. Reads inputs, calls the FIRE engine, renders results
 * and two hand-drawn SVG charts. State persists to localStorage. No frameworks. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var LS = 'fire_compass_v1';

  /* ---------------- i18n ---------------- */
  var STR = {
    zh: {
      tagline: '在今天的购买力下,算出你离财务自由还有多远。',
      privacy: '🔒 全部计算在你的浏览器里完成,数据只存本机,不上传任何服务器。',
      yourNumbers: '你的数字', nw: '现有可投资资产', income: '税后年收入', spend: '当前年支出',
      retSpend: '退休后年支出', retSpendHint: '留空 = 同当前支出', ret: '预期年化收益(名义)',
      infl: '预期通胀', swr: '安全提取率(SWR)', swrHint: '4% ≈ 25 倍年支出', age: '当前年龄',
      coastAge: '传统退休年龄', coastAgeHint: '用于 Coast FIRE', realReturnLabel: '真实(扣通胀)收益率:',
      freeIn: '你将在', yearsUnit: '年后', freeTail: '实现财务自由',
      fiNumber: '财务自由数字', fiNumberFoot: '达到这个净资产即可靠提取生活',
      savingsRate: '储蓄率', biggestLever: '最大杠杆', leverFoot: '同样努力,这件事最能缩短时间',
      trajTitle: '净资产轨迹(今天的购买力)', savingsTitle: '储蓄率 → 多少年退休',
      savingsNote: '著名的「简单到震惊的数学」:假设退休后开销 = 当前开销,你的储蓄率几乎单独决定一切。收入高低都不如这条曲线重要。',
      howTitle: '这背后的假设与数学(点开)', footMade: '开源 · MIT 许可 · 数据不出本地',
      disclaimer: '仅为教育与规划用途,不构成投资建议。市场收益不保证,过往不代表未来。',
      never: '遥遥无期', alreadyFree: '你已经自由了 🎉', reachAt: '约在 {date} · 那时你 {age} 岁',
      neverSub: '当前储蓄追不上目标 —— 试试多存一点、降低开销,或调整收益假设。',
      savingsFoot: '每年存下 {amt}', coastReached: '已达成 ✓', coastNeed: '还需 {amt}',
      coastReachedSub: '现在停止存钱,靠复利到 {age} 岁也能 FI。再存都是提前 / 加码。',
      coastNeedSub: '攒到这个数,就算之后不再投入,到 {age} 岁也能 FI。',
      leverSave: '把收入的 5% 从消费挪去储蓄 → 提前 {y} 年',
      leverEarn: '收入提高 10%(开销不变)→ 提前 {y} 年',
      leverReturn: '年化收益再高 1 个百分点 → 提前 {y} 年',
      yrAxis: '年', nwAxis: '净资产', srAxis: '储蓄率', youAreHere: '你在这',
      cappedNote: '(图轴已截断显示)',
      howBody: '<h4>一切都用「今天的钱」</h4>增长用<b>真实收益率</b> = (1+名义收益)/(1+通胀) − 1。所以图上每一个数字都是今天的购买力 —— 不会被通胀的「纸面大数字」骗到。<h4>财务自由数字</h4><code>FI = 退休后年支出 ÷ 安全提取率</code>。4% 提取率 = 25 倍年支出(经典 Trinity 研究)。更保守可用 3.5%(≈28.6 倍)。<h4>多久到达</h4>按月复利、月末投入,逐月推进直到净资产 ≥ FI 数字。迭代结果与解析解交叉验证一致(见仓库单元测试)。<h4>Coast FIRE</h4>今天需要的净资产 = <code>FI ÷ (1+真实收益)^(传统退休年龄−当前年龄)</code>。攒到它,之后一分不投,光靠复利也能在传统退休年龄达到 FI。<h4>储蓄率曲线</h4>假设退休开销=当前开销:储蓄率越高,既多存、又把目标压低,双重作用。这就是为什么它几乎单独决定退休时间 —— 和你赚多少关系没那么大。<h4>没算什么</h4>税、社保/养老金、买房、市场波动顺序风险(sequence risk)。这是规划罗盘,不是精算。'
    },
    en: {
      tagline: 'See how far you are from financial independence — in today\'s money.',
      privacy: '🔒 Everything is computed in your browser. Your data never leaves this device.',
      yourNumbers: 'Your numbers', nw: 'Current investable assets', income: 'After-tax annual income',
      spend: 'Current annual spending', retSpend: 'Annual spending in retirement', retSpendHint: 'blank = same as now',
      ret: 'Expected annual return (nominal)', infl: 'Expected inflation', swr: 'Safe withdrawal rate (SWR)',
      swrHint: '4% ≈ 25× annual spend', age: 'Current age', coastAge: 'Traditional retirement age',
      coastAgeHint: 'used for Coast FIRE', realReturnLabel: 'Real (after-inflation) return:',
      freeIn: 'You reach', yearsUnit: 'years', freeTail: 'to financial independence',
      fiNumber: 'FI number', fiNumberFoot: 'net worth that funds your life via withdrawals',
      savingsRate: 'Savings rate', biggestLever: 'Biggest lever', leverFoot: 'for the same effort, this buys the most time',
      trajTitle: 'Net-worth path (in today\'s money)', savingsTitle: 'Savings rate → years to retire',
      savingsNote: 'The famous "shockingly simple math": if you retire on your current spending, your savings rate alone nearly decides everything. How much you earn matters less than this curve.',
      howTitle: 'Assumptions & math behind this (open)', footMade: 'Open source · MIT · data stays local',
      disclaimer: 'For education and planning only — not investment advice. Returns are not guaranteed; past is not future.',
      never: 'Not on this path', alreadyFree: 'You\'re already free 🎉', reachAt: 'around {date} · you\'ll be {age}',
      neverSub: 'Savings can\'t catch the target — try saving more, spending less, or revisit the return assumption.',
      savingsFoot: 'saving {amt}/yr', coastReached: 'Reached ✓', coastNeed: 'need {amt}',
      coastReachedSub: 'Stop saving today and compounding alone gets you to FI by {age}. Anything more just pulls it forward.',
      coastNeedSub: 'Hit this number and, even with zero further investing, you\'ll reach FI by {age}.',
      leverSave: 'Move 5% of income from spending to saving → {y} yrs sooner',
      leverEarn: 'Earn 10% more (same lifestyle) → {y} yrs sooner',
      leverReturn: 'Squeeze 1 more point of annual return → {y} yrs sooner',
      yrAxis: 'years', nwAxis: 'net worth', srAxis: 'savings rate', youAreHere: 'you are here',
      cappedNote: '(axis truncated)',
      howBody: '<h4>Everything in "today\'s money"</h4>Growth uses a <b>real return</b> = (1+nominal)/(1+inflation) − 1, so every number on screen is today\'s purchasing power — no being fooled by inflated nominal figures.<h4>FI number</h4><code>FI = retirement spending ÷ SWR</code>. A 4% rate = 25× annual spending (the classic Trinity study). Use 3.5% (≈28.6×) to be safer.<h4>Time to reach it</h4>Monthly compounding, end-of-month contributions, stepped forward until net worth ≥ FI. The iterative result is cross-checked against the closed form (see the repo\'s unit tests).<h4>Coast FIRE</h4>Net worth needed today = <code>FI ÷ (1+real return)^(trad. age − current age)</code>. Hit it and compounding alone carries you to FI by your traditional retirement age, even if you never invest another dollar.<h4>Savings-rate curve</h4>Assuming retirement spend = current spend: a higher savings rate both saves more AND lowers the target — a double effect. That\'s why it nearly decides your timeline, almost regardless of income.<h4>What it ignores</h4>Taxes, pensions/social security, home purchases, sequence-of-returns risk. This is a planning compass, not an actuary.'
    }
  };

  /* ---------------- state ---------------- */
  var DEFAULTS = { nw: 200000, income: 200000, spend: 120000, retSpend: '', ret: 7, infl: 3, swr: 4, age: 30, coastAge: 60, lang: 'zh', cur: '¥' };
  var state = Object.assign({}, DEFAULTS, load());

  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function persist() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }

  var FIELDS = ['nw', 'income', 'spend', 'retSpend', 'ret', 'infl', 'swr', 'age', 'coastAge'];
  FIELDS.forEach(function (f) {
    var el = $(f); el.value = state[f];
    el.addEventListener('input', function () { state[f] = this.value; persist(); render(); });
  });
  $('curSel').value = state.cur;
  $('curSel').addEventListener('change', function () { state.cur = this.value; persist(); render(); });
  Array.prototype.forEach.call(document.querySelectorAll('#langSeg button'), function (b) {
    b.addEventListener('click', function () { setLang(this.dataset.lang); });
  });

  /* ---------------- formatting ---------------- */
  function t(key) { return STR[state.lang][key] || key; }
  function fill(tpl, map) { return tpl.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; }); }

  function money(v) {
    if (!isFinite(v)) return '∞';
    var s = state.cur, n = Math.round(v), neg = n < 0 ? '-' : ''; n = Math.abs(n);
    if (state.lang === 'zh') {
      if (n >= 1e8) return neg + s + (n / 1e8).toFixed(2) + '亿';
      if (n >= 1e4) return neg + s + (n / 1e4).toFixed(1) + '万';
      return neg + s + n.toLocaleString('en-US');
    }
    if (n >= 1e6) return neg + s + (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return neg + s + Math.round(n).toLocaleString('en-US');
    return neg + s + n;
  }
  function years(v) { return !isFinite(v) ? '∞' : (v < 0.05 ? '0' : v.toFixed(1)); }
  function pct(v) { return (v * 100).toFixed(1) + '%'; }

  /* ---------------- compute + render ---------------- */
  function inputs() {
    var income = +state.income || 0, spend = +state.spend || 0;
    var retSpend = state.retSpend === '' || state.retSpend == null ? spend : (+state.retSpend || 0);
    var real = FIRE.realReturn((+state.ret || 0) / 100, (+state.infl || 0) / 100);
    var swr = (+state.swr || 0) / 100;
    return {
      nw: +state.nw || 0, income: income, spend: spend, retSpend: retSpend,
      real: real, swr: swr, age: +state.age || 0, coastAge: +state.coastAge || 0,
      savings: income - spend, target: FIRE.fiNumber(retSpend, swr)
    };
  }

  function render() {
    var i = inputs();
    $('realReturnOut').textContent = pct(i.real);

    var proj = FIRE.project({ currentNetWorth: i.nw, annualContribution: i.savings, realReturn: i.real, target: i.target, maxYears: 100 });
    var y = proj.years;

    // hero
    if (y === 0) { $('r-years').textContent = '0'; $('r-years-sub').textContent = t('alreadyFree'); }
    else if (!isFinite(y)) { $('r-years').textContent = '∞'; $('r-years-sub').textContent = t('neverSub'); }
    else {
      $('r-years').textContent = years(y);
      var d = new Date(); d.setDate(d.getDate() + Math.round(y * 365.25));
      var dstr = state.lang === 'zh' ? (d.getFullYear() + '年' + (d.getMonth() + 1) + '月')
        : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      $('r-years-sub').textContent = fill(t('reachAt'), { date: dstr, age: Math.round(i.age + y) });
    }

    // FI number
    $('r-finumber').textContent = money(i.target);

    // savings rate
    var sr = i.income > 0 ? i.savings / i.income : 0;
    $('r-savingsrate').textContent = i.income > 0 ? pct(sr) : '–';
    $('r-savingsrate-foot').textContent = fill(t('savingsFoot'), { amt: money(Math.max(0, i.savings)) });

    // coast fire
    var coastCard = $('coastCard');
    var ytc = Math.max(0, i.coastAge - i.age);
    var coastNum = FIRE.coastNumber(i.target, i.real, ytc);
    if (i.nw >= coastNum) {
      coastCard.classList.add('reached');
      $('r-coast').textContent = t('coastReached');
      $('r-coast-sub').textContent = fill(t('coastReachedSub'), { age: i.coastAge });
    } else {
      coastCard.classList.remove('reached');
      $('r-coast').textContent = fill(t('coastNeed'), { amt: money(coastNum) });
      $('r-coast-sub').textContent = fill(t('coastNeedSub'), { age: i.coastAge });
    }

    // biggest lever
    var sens = FIRE.sensitivity({ income: i.income, spending: i.spend, currentNetWorth: i.nw, realReturn: i.real, swr: i.swr });
    var top = sens.levers[0];
    var leverKey = { save5: 'leverSave', earn10: 'leverEarn', return1: 'leverReturn' }[top.key];
    $('r-lever').textContent = (top && isFinite(top.yearsSaved) && top.yearsSaved > 0)
      ? fill(t(leverKey), { y: top.yearsSaved.toFixed(1) }) : '—';

    // charts
    drawTrajectory(proj, i, y);
    drawSavingsCurve(i, sr);
  }

  /* ---------------- charts (hand-drawn SVG) ---------------- */
  var W = 860, H = 320, PAD = { l: 64, r: 24, t: 18, b: 40 };

  function svgEl(children) {
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">' + children + '</svg>';
  }
  function sx(fr) { return PAD.l + fr * (W - PAD.l - PAD.r); }
  function sy(fr) { return H - PAD.b - fr * (H - PAD.t - PAD.b); }

  function axes(xticks, yticks, xfmt, yfmt) {
    var s = '';
    yticks.forEach(function (yt) {
      var py = sy(yt.fr);
      s += '<line class="grid" x1="' + PAD.l + '" y1="' + py + '" x2="' + (W - PAD.r) + '" y2="' + py + '"/>';
      s += '<text class="axlbl" x="' + (PAD.l - 8) + '" y="' + (py + 4) + '" text-anchor="end">' + yfmt(yt.v) + '</text>';
    });
    xticks.forEach(function (xt) {
      var px = sx(xt.fr);
      s += '<text class="axlbl" x="' + px + '" y="' + (H - PAD.b + 18) + '" text-anchor="middle">' + xfmt(xt.v) + '</text>';
    });
    s += '<line class="ax" x1="' + PAD.l + '" y1="' + sy(0) + '" x2="' + (W - PAD.r) + '" y2="' + sy(0) + '"/>';
    return s;
  }

  function ticks(max, n) {
    var arr = [], step = max / n;
    for (var k = 0; k <= n; k++) arr.push({ v: step * k, fr: k / n });
    return arr;
  }

  function drawTrajectory(proj, i, y) {
    var traj = proj.trajectory.slice();
    var capYears = isFinite(y) ? Math.min(60, Math.ceil(y) + 5) : 50;
    traj = traj.filter(function (p) { return p.year <= capYears; });
    var maxNW = Math.max(i.target * 1.15, traj[traj.length - 1].netWorth);
    var maxYr = capYears;

    var pts = traj.map(function (p) { return { x: sx(p.year / maxYr), y: sy(p.netWorth / maxNW) }; });
    var line = pts.map(function (p, k) { return (k ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var area = line + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + sy(0) + ' L' + pts[0].x.toFixed(1) + ' ' + sy(0) + ' Z';

    var s = axes(ticks(maxYr, 6), ticks(maxNW, 4).slice(1), function (v) { return Math.round(v); }, money);
    var ty = sy(i.target / maxNW);
    s += '<line class="target" x1="' + PAD.l + '" y1="' + ty + '" x2="' + (W - PAD.r) + '" y2="' + ty + '"/>';
    s += '<text class="targetlbl" x="' + (W - PAD.r) + '" y="' + (ty - 6) + '" text-anchor="end">FI · ' + money(i.target) + '</text>';
    s += '<path class="area" d="' + area + '"/><path class="series" d="' + line + '"/>';
    if (isFinite(y) && y <= capYears && y > 0) {
      var mx = sx(y / maxYr), my = sy(i.target / maxNW);
      s += '<circle class="mark" cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="6"/>';
      s += '<text class="marklbl" x="' + (mx + 9) + '" y="' + (my + 4) + '">' + years(y) + ' ' + t('yrAxis') + '</text>';
    }
    s += '<text class="axlbl" x="' + sx(1) + '" y="' + (H - 4) + '" text-anchor="end">' + t('yrAxis') + ' →</text>';
    $('chart-traj').innerHTML = svgEl(s);
  }

  function drawSavingsCurve(i, currentSR) {
    var pmin = 0.05, pmax = 0.80, steps = 30;
    var data = [];
    for (var k = 0; k <= steps; k++) {
      var p = pmin + (pmax - pmin) * k / steps;
      var yy = FIRE.yearsForSavingsRate(p, { income: i.income || 100000, swr: i.swr, realReturn: i.real, currentNetWorth: i.nw });
      data.push({ p: p, y: isFinite(yy) ? yy : null });
    }
    var finiteYs = data.filter(function (d) { return d.y != null; }).map(function (d) { return d.y; });
    var maxY = Math.min(70, Math.max.apply(null, finiteYs.concat([10])));
    function fx(p) { return sx((p - pmin) / (pmax - pmin)); }
    function fy(yv) { return sy(Math.min(yv, maxY) / maxY); }

    var path = '', started = false;
    data.forEach(function (d) {
      if (d.y == null) return;
      path += (started ? 'L' : 'M') + fx(d.p).toFixed(1) + ' ' + fy(d.y).toFixed(1) + ' '; started = true;
    });

    var xt = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(function (p) { return { v: p, fr: (p - pmin) / (pmax - pmin) }; });
    var s = axes(xt, ticks(maxY, 5).slice(1), function (v) { return Math.round(v * 100) + '%'; }, function (v) { return Math.round(v); });
    s += '<path class="series" d="' + path + '"/>';

    if (i.income > 0 && currentSR >= pmin && currentSR <= pmax) {
      var yHere = FIRE.yearsForSavingsRate(currentSR, { income: i.income, swr: i.swr, realReturn: i.real, currentNetWorth: i.nw });
      if (isFinite(yHere)) {
        var mx = fx(currentSR), my = fy(yHere);
        s += '<line class="target" x1="' + mx + '" y1="' + sy(0) + '" x2="' + mx + '" y2="' + my + '"/>';
        s += '<circle class="mark" cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="6"/>';
        var anchor = currentSR > 0.55 ? 'end' : 'start', dx = currentSR > 0.55 ? -10 : 10;
        s += '<text class="marklbl" x="' + (mx + dx) + '" y="' + (my - 10) + '" text-anchor="' + anchor + '">' + t('youAreHere') + ' · ' + years(yHere) + t('yrAxis') + '</text>';
      }
    }
    s += '<text class="axlbl" x="' + sx(1) + '" y="' + (H - 4) + '" text-anchor="end">' + t('srAxis') + ' →</text>';
    s += '<text class="axlbl" x="' + (PAD.l - 8) + '" y="' + (PAD.t + 2) + '" text-anchor="end">' + t('yrAxis') + '</text>';
    $('chart-savings').innerHTML = svgEl(s);
  }

  /* ---------------- language ---------------- */
  function setLang(lang) {
    state.lang = lang; persist();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    Array.prototype.forEach.call(document.querySelectorAll('#langSeg button'), function (b) {
      b.classList.toggle('on', b.dataset.lang === lang);
    });
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = STR[lang][el.dataset.i18n]; if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var v = STR[lang][el.dataset.i18nHtml]; if (v != null) el.innerHTML = v;
    });
    render();
  }

  /* ---------------- init ---------------- */
  setLang(state.lang);
})();
