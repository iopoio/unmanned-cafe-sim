/* 무인카페 36개월 리허설 — 화면 */
(function () {
  'use strict';
  var E = window.CafeEngine;
  var STORE_KEY = 'unmanned-cafe-sim:v1';
  var CELL_W = 30, CELL_H = 3;

  /* ---------- 입력 칸 설명: 출처가 있으면 '조사', 없으면 '가정' ---------- */
  var LOC_FIELDS = [
    { key: 'baseDailyCups', label: '하루 손님 수(2,500원 기준, 잔)', src: null, note: '동네별 실제 매출 자료를 아직 못 넣어 가정한 값. 근처 무인카페 앞에서 하루 세어 보면 가장 정확해요.' },
    { key: 'rent.small', label: '월세, 작은 가게(약 6평)', unit: '원', src: null, note: '근처 1층 상가 매물로 확인할 것. 참고로 소규모 상가 1층 전국 평균은 ㎡당 2만 6백 원(한국부동산원, 2026년 2분기).' },
    { key: 'deposit.small', label: '보증금, 작은 가게', unit: '원', src: null },
    { key: 'rent.medium', label: '월세, 중간 가게(약 10평)', unit: '원', src: null },
    { key: 'deposit.medium', label: '보증금, 중간 가게', unit: '원', src: null }
  ];
  var COST_GROUPS = [
    { title: '자금', fields: [
      { key: 'capital', label: '자기 자금(보증금·설비·버팀 자금)', unit: '원', src: null, note: '이 돈이 바닥나면 파산으로 봐요.' }
    ] },
    { title: '처음 드는 돈', fields: [
      { key: 'machineBuyPrice', label: '머신 1대 구입가', unit: '원', src: '창업비용 정리 글: 300만~700만 원' },
      { key: 'kioskPrice', label: '키오스크', unit: '원', src: '창업비용 정리 글: 150만~250만 원' },
      { key: 'coldEquip', label: '제빙기·냉장고·정수기', unit: '원', src: '창업비용 정리 글: 정수기·냉장고 100만 원 안팎(제빙기는 가정)' },
      { key: 'cctvInstall', label: 'CCTV·보안 설치', unit: '원', src: '창업비용 정리 글: 50만~100만 원' },
      { key: 'interiorSmall', label: '인테리어, 작은 가게', unit: '원', src: '창업비용 정리 글 사례: 6~8평 1,000만~1,200만 원' },
      { key: 'interiorMedium', label: '인테리어, 중간 가게', unit: '원', src: null, note: '사례 글엔 10평 2,500만 원(브랜드)도 있음.' },
      { key: 'openingEtc', label: '간판·개업 준비', unit: '원', src: null },
      { key: 'extendedMenuEquip', label: '메뉴 넓힐 때 추가 장비', unit: '원', src: null }
    ] },
    { title: '매달 드는 돈', fields: [
      { key: 'machineRentMonthly', label: '머신 렌탈료(1대)', unit: '원', src: '머신 판매 업체 글: 월 50만 원대, 48개월 약정' },
      { key: 'repairReserveOwned', label: '머신 산 경우 수리 적립(1대)', unit: '원', src: null },
      { key: 'electricity', label: '전기료(1대·24시간)', unit: '원', src: '업체 글 예시: 전기·관리 30만 원, 전기·수도·인터넷 50만 원' },
      { key: 'electricityPerExtraMachine', label: '머신 1대 더하면 전기료', unit: '원', src: null },
      { key: 'cleaning', label: '청소·채우기 맡기는 비용', unit: '원', src: null, note: '직접 하면 0으로 바꾸세요. 대신 하루 30분~2시간이 들어요(업체 글).' },
      { key: 'securityNet', label: '인터넷·CCTV 관제', unit: '원', src: null },
      { key: 'insuranceWater', label: '보험·수도', unit: '원', src: null },
      { key: 'supplies', label: '소모품', unit: '원', src: '창업비용 정리 글 예시: 소모품·기타 20만 원' }
    ] },
    { title: '잔당·매출 대비', fields: [
      { key: 'costPerCup', label: '잔당 원가(원두·컵·시럽)', unit: '원', src: '업체 글: 원재료가 매출의 25~38%(2,500원이면 약 650~950원)' },
      { key: 'cardFeeRate', label: '카드·결제 수수료', unit: '%', pct: true, src: null, note: '영세 가맹점 우대 수수료(0.4% 안팎)에 결제 대행 비용을 더해 가정.' },
      { key: 'taxRate', label: '부가세 등 세금', unit: '%', pct: true, src: null, note: '간이과세자로 가정. 소득세는 빠져 있어요.' }
    ] },
    { title: '손님 반응', fields: [
      { key: 'priceElasticity', label: '가격 올리면 손님 줄어드는 정도', src: null, note: '1.5면 가격 10% 올릴 때 손님 약 13% 줄어요.' },
      { key: 'extendedMenuDemandUp', label: '메뉴 넓히면 손님 증가', unit: '%', pct: true, src: null },
      { key: 'extendedMenuCostUp', label: '메뉴 넓히면 잔당 원가 증가', unit: '%', pct: true, src: null },
      { key: 'mediumDemandUp', label: '좌석 있으면 손님 증가', unit: '%', pct: true, src: null },
      { key: 'secondsPerCup', label: '1잔 만드는 시간(결제 포함)', unit: '초', src: null },
      { key: 'burstFactor', label: '바쁜 시간 몰림 정도', src: null, note: '3이면 한 시간 손님이 20분에 몰린다고 봐요.' },
      { key: 'openMonth', label: '개업하는 달', unit: '월', src: null }
    ] },
    { title: '머신 고장', fields: [
      { key: 'breakdownDaysRented', label: '렌탈 머신 멈추는 날', unit: '일', src: null },
      { key: 'breakdownDaysOwned', label: '산 머신 멈추는 날', unit: '일', src: null },
      { key: 'breakdownRepairOwned', label: '산 머신 수리비(1번)', unit: '원', src: null }
    ] }
  ];

  /* ---------- 상태 ---------- */
  var defaults = { locs: clone(E.LOCATIONS), costs: clone(E.DEFAULT_COSTS) };
  var state = load() || clone(defaults);
  state.locId = state.locId || 'omok';
  state.pick = state.pick || { machines: 1, hours: '24h', price: 2500, equipment: 'rent', size: 'small', menu: 'basic' };
  state.crisisIdx = state.crisisIdx || 0;
  var designs = E.buildDesigns();
  var grids = {};

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 저장 못 해도 계산은 됨 */ } }
  function loc(id) { return state.locs.find(function (l) { return l.id === (id || state.locId); }); }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a[k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'); var last = ks.pop(); ks.reduce(function (a, k) { return a[k]; }, o)[last] = v; }
  function man(x) { return E.won(x); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pickedDesign() {
    var p = state.pick;
    return designs.find(function (d) { return d.machines === +p.machines && d.hours === p.hours && d.price === +p.price && d.equipment === p.equipment && d.size === p.size && d.menu === p.menu; });
  }
  var BASE = { machines: 1, hours: '24h', price: 2500, equipment: 'rent', size: 'small', menu: 'basic' };
  function baseDesign() { return designs.find(function (d) { return Object.keys(BASE).every(function (k) { return d[k] === BASE[k]; }); }); }

  /* ---------- 입력 칸 ---------- */
  function fieldHtml(f, value, defVal) {
    var shown = f.pct ? +(value * 100).toFixed(2) : value;
    var changed = value !== defVal;
    var badge = f.src ? '<span class="badge found">조사</span>' + esc(f.src) : '<span class="badge assume">가정</span>' + (f.note ? esc(f.note) : '확인해서 고칠 값');
    if (f.src && f.note) badge += ' ' + esc(f.note);
    return '<div class="field"><label for="f-' + f.key + '">' + esc(f.label) + (f.unit ? ' <small>(' + f.unit + ')</small>' : '') + '</label>' +
      '<input id="f-' + f.key + '" data-key="' + f.key + '" data-pct="' + (f.pct ? 1 : 0) + '" type="number" step="any" value="' + shown + '" class="' + (changed ? 'changed' : '') + '">' +
      '<div class="src">' + badge + '</div></div>';
  }

  function renderForm() {
    var L = loc(), D = defaults.locs.find(function (l) { return l.id === L.id; });
    var h = '<details open><summary>' + esc(L.name) + ' 동네 가정</summary><div class="locnote">' + esc(L.note) + '</div>';
    LOC_FIELDS.forEach(function (f) { h += fieldHtml(f, getPath(L, f.key), getPath(D, f.key)).replace('data-key="', 'data-scope="loc" data-key="'); });
    h += '<div class="field"><label for="f-profile">손님 몰리는 시간</label><select id="f-profile" data-scope="loc" data-key="profile">' +
      '<option value="station"' + (L.profile === 'station' ? ' selected' : '') + '>출퇴근(역 주변)</option>' +
      '<option value="exhibition"' + (L.profile === 'exhibition' ? ' selected' : '') + '>낮 시간(전시·사무실)</option></select>' +
      '<div class="src"><span class="badge assume">가정</span>시간대별 손님 비율</div></div></details>';
    COST_GROUPS.forEach(function (g, gi) {
      h += '<details' + (gi < 2 ? ' open' : '') + '><summary>' + g.title + '</summary>';
      g.fields.forEach(function (f) { h += fieldHtml(f, state.costs[f.key], defaults.costs[f.key]); });
      h += '</details>';
    });
    document.getElementById('form').innerHTML = h;
  }

  var timer = null;
  document.getElementById('form').addEventListener('input', function (ev) {
    var t = ev.target, key = t.dataset.key;
    if (!key) return;
    if (t.tagName === 'SELECT') { loc().profile = t.value; }
    else {
      if (t.value === '' || isNaN(+t.value)) return;
      var v = +t.value; if (t.dataset.pct === '1') v = v / 100;
      if (t.dataset.scope === 'loc') setPath(loc(), key, v); else state.costs[key] = v;
      t.classList.add('changed');
    }
    clearTimeout(timer);
    timer = setTimeout(function () { save(); recompute(); }, 250);
  });
  document.getElementById('reset').addEventListener('click', function () {
    var keep = { locId: state.locId, pick: state.pick, crisisIdx: state.crisisIdx };
    state = Object.assign(clone(defaults), keep);
    save(); renderForm(); recompute();
  });

  /* ---------- 세 동네 비교 ---------- */
  function summaryFor(L) {
    var g = grids[L.id];
    var n = { bankrupt: 0, survive: 0, payback: 0 };
    g.rows.forEach(function (r) { r.cells.forEach(function (c) { n[c.status]++; }); });
    var b = baseDesign(), none = E.CRISES[0];
    var rb = E.simulate(L, b, none, state.costs);
    return {
      n: n, base: rb,
      rentSurvive: E.rentThreshold(L, b, none, state.costs),
      rentPayback: E.rentThreshold(L, b, none, state.costs, 'payback'),
      cupsSurvive: E.demandThreshold(L, b, none, state.costs),
      cupsPayback: E.demandThreshold(L, b, none, state.costs, 'payback')
    };
  }
  function fmtRent(v) { return v === null ? '월세 0원이어도 안 됨' : v === Infinity ? '2천만 원 넘어도 됨' : man(v) + ' 이하'; }
  function fmtCups(v) { return v === null ? '1천 잔이어도 안 됨' : '하루 ' + v + '잔부터'; }
  var STATUS_TXT = { bankrupt: '파산', survive: '버팀', payback: '회수' };

  function renderCompare() {
    var total = designs.length * E.CRISES.length;
    var h = '';
    state.locs.forEach(function (L) {
      var s = summaryFor(L);
      var pct = function (k) { return (s.n[k] / total * 100).toFixed(1); };
      h += '<article class="cmp' + (L.id === state.locId ? ' on' : '') + '" data-loc="' + L.id + '">' +
        '<h3>' + esc(L.name) + '</h3><div class="rg">' + esc(L.region) + ' · 하루 ' + L.baseDailyCups + '잔 가정 · 월세 ' + man(L.rent.small) + '(작은 가게)</div>' +
        '<div class="bar" title="파산 ' + pct('bankrupt') + '% · 버팀 ' + pct('survive') + '% · 회수 ' + pct('payback') + '%"><i class="bankrupt" style="width:' + pct('bankrupt') + '%"></i><i class="survive" style="width:' + pct('survive') + '%"></i><i class="payback" style="width:' + pct('payback') + '%"></i></div>' +
        '<div class="rg">4,800칸 중 파산 ' + s.n.bankrupt.toLocaleString() + ' · 버팀 ' + s.n.survive.toLocaleString() + ' · 회수 ' + s.n.payback.toLocaleString() + '</div>' +
        '<dl><dt>기준 설계 월 평균 순이익</dt><dd>' + man(s.base.avgNet) + ' (' + STATUS_TXT[s.base.status] + ')</dd>' +
        '<dt>파산 안 하는 월세</dt><dd>' + fmtRent(s.rentSurvive) + '</dd>' +
        '<dt>36개월 안에 회수하는 월세</dt><dd>' + fmtRent(s.rentPayback) + '</dd>' +
        '<dt>버티는 손님 수</dt><dd>' + fmtCups(s.cupsSurvive) + '</dd>' +
        '<dt>회수하는 손님 수</dt><dd>' + fmtCups(s.cupsPayback) + '</dd></dl></article>';
    });
    h = '<div style="grid-column:1/-1" class="hint">기준 설계 = 머신 1대 · 24시간 · 2,500원 · 렌탈 · 작은 가게 · 커피만. 위기 없음 기준이에요. 카드를 누르면 그 동네로 바뀌어요.</div>' + h;
    var el = document.getElementById('compare');
    el.innerHTML = h;
  }
  document.getElementById('compare').addEventListener('click', function (ev) {
    var c = ev.target.closest('.cmp'); if (!c) return;
    state.locId = c.dataset.loc; save(); renderForm(); renderAll();
  });

  /* ---------- 설계 고르기 ---------- */
  var PICK_OPTS = {
    machines: [[1, '머신 1대'], [2, '머신 2대']],
    hours: Object.keys(E.HOURS).map(function (k) { return [k, E.HOURS[k].label]; }),
    price: E.CHOICES.price.map(function (p) { return [p, p.toLocaleString() + '원']; }),
    equipment: [['rent', '머신 렌탈'], ['buy', '머신 구입']],
    size: [['small', '작은 가게(테이크아웃)'], ['medium', '중간 가게(좌석)']],
    menu: [['basic', '커피만'], ['extended', '우유·에이드까지']]
  };
  function renderPick() {
    var h = '<b>내 설계</b>';
    Object.keys(PICK_OPTS).forEach(function (k) {
      h += '<select data-pick="' + k + '">' + PICK_OPTS[k].map(function (o) {
        return '<option value="' + o[0] + '"' + (String(state.pick[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>';
    });
    h += '<b style="margin-left:6px">위기</b><select data-crisis="1">' + E.CRISES.map(function (c, i) {
      return '<option value="' + i + '"' + (i === state.crisisIdx ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('') + '</select>';
    document.getElementById('pick').innerHTML = h;
  }
  document.getElementById('pick').addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.dataset.pick) state.pick[t.dataset.pick] = /^(machines|price)$/.test(t.dataset.pick) ? +t.value : t.value;
    if (t.dataset.crisis) state.crisisIdx = +t.value;
    save(); drawHeat(); renderDetail(); renderEdges();
  });

  /* ---------- 결과판(히트맵) ---------- */
  var COLORS = { bankrupt: '#d9534f', survive: '#e9b949', payback: '#3a9d6a' };
  function drawHeat() {
    var g = grids[state.locId];
    var cv = document.getElementById('heat');
    var W = g.crises.length * CELL_W, H = g.rows.length * CELL_H, dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.rows.forEach(function (r, ri) {
      r.cells.forEach(function (c, ci) {
        ctx.fillStyle = COLORS[c.status];
        ctx.fillRect(ci * CELL_W, ri * CELL_H, CELL_W - 1, CELL_H);
      });
    });
    var d = pickedDesign();
    var ri = g.rows.findIndex(function (r) { return r.design.id === d.id; });
    ctx.strokeStyle = '#1d1d1b'; ctx.lineWidth = 2;
    ctx.strokeRect(1, ri * CELL_H - 2, W - 2, CELL_H + 4);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.strokeRect(state.crisisIdx * CELL_W + 1, ri * CELL_H - 3, CELL_W - 3, CELL_H + 6);
    document.getElementById('heat-cols').innerHTML = g.crises.map(function (c) {
      return '<div style="width:' + CELL_W + 'px" title="' + esc(c.detail || c.name) + '">' + esc(c.name) + '</div>';
    }).join('');
    var L = loc();
    document.getElementById('board-sub').textContent = L.name + ' · 내 설계는 ' + (ri + 1) + '등 / 240';
  }
  function cellAt(ev) {
    var cv = document.getElementById('heat'), rect = cv.getBoundingClientRect();
    var ci = Math.floor((ev.clientX - rect.left) / CELL_W), ri = Math.floor((ev.clientY - rect.top) / CELL_H);
    var g = grids[state.locId];
    if (ci < 0 || ri < 0 || ci >= g.crises.length || ri >= g.rows.length) return null;
    return { ri: ri, ci: ci, row: g.rows[ri], cell: g.rows[ri].cells[ci], crisis: g.crises[ci] };
  }
  var heat = document.getElementById('heat'), tip = document.getElementById('tip');
  heat.addEventListener('mousemove', function (ev) {
    var a = cellAt(ev); if (!a) { tip.hidden = true; return; }
    var c = a.cell;
    tip.innerHTML = '<b>' + (a.ri + 1) + '등 설계</b> · ' + esc(a.crisis.name) + '<br>' + esc(E.describeDesign(a.row.design)) +
      '<br>' + STATUS_TXT[c.status] + (c.bankruptMonth !== null ? ' (' + c.bankruptMonth + '번째 달)' : c.paybackMonth ? ' (' + c.paybackMonth + '번째 달 회수)' : '') +
      ' · 월 평균 ' + man(c.avgNet) + '<br>위기 20개 중 ' + a.row.survived + '개 버팀';
    var wrap = heat.parentElement.getBoundingClientRect();
    tip.style.left = Math.min(ev.clientX - wrap.left + 14, wrap.width - 330) + 'px';
    tip.style.top = (ev.clientY - wrap.top + 14) + 'px';
    tip.hidden = false;
  });
  heat.addEventListener('mouseleave', function () { tip.hidden = true; });
  heat.addEventListener('click', function (ev) {
    var a = cellAt(ev); if (!a) return;
    var d = a.row.design;
    state.pick = { machines: d.machines, hours: d.hours, price: d.price, equipment: d.equipment, size: d.size, menu: d.menu };
    state.crisisIdx = a.ci; save();
    renderPick(); drawHeat(); renderDetail(); renderEdges();
    document.getElementById('detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- 한 칸 자세히 ---------- */
  function chart(r) {
    var W = 720, H = 220, P = { l: 56, r: 10, t: 12, b: 26 };
    var ms = r.months;
    var cash = [r.initialCash].concat(ms.map(function (m) { return m.cash; }));
    var nets = ms.map(function (m) { return m.net; });
    var lo = Math.min(0, Math.min.apply(null, cash), Math.min.apply(null, nets));
    var hi = Math.max(0, Math.max.apply(null, cash), Math.max.apply(null, nets));
    if (hi === lo) hi = lo + 1;
    var x = function (i) { return P.l + i * (W - P.l - P.r) / 36; };
    var y = function (v) { return P.t + (hi - v) * (H - P.t - P.b) / (hi - lo); };
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="36개월 현금 잔고와 월 순이익">';
    [lo, (lo + hi) / 2, hi].forEach(function (v) {
      s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#eee"/>' +
        '<text x="' + (P.l - 6) + '" y="' + (y(v) + 4) + '" font-size="11" fill="#6b6a65" text-anchor="end">' + Math.round(v / 10000).toLocaleString() + '만</text>';
    });
    s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#999"/>';
    nets.forEach(function (v, i) {
      var bx = x(i + 0.15), bw = (W - P.l - P.r) / 36 * 0.7;
      s += '<rect x="' + bx + '" y="' + Math.min(y(v), y(0)) + '" width="' + bw + '" height="' + Math.abs(y(v) - y(0)) + '" fill="' + (v < 0 ? '#f1b8b6' : '#bfe0cd') + '"/>';
    });
    s += '<polyline fill="none" stroke="#2b4c7e" stroke-width="2" points="' + cash.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '"/>';
    if (r.bankruptMonth) s += '<circle cx="' + x(r.bankruptMonth) + '" cy="' + y(cash[r.bankruptMonth]) + '" r="5" fill="#d9534f"/>';
    [0, 6, 12, 18, 24, 30, 36].forEach(function (i) { s += '<text x="' + x(i) + '" y="' + (H - 8) + '" font-size="11" fill="#6b6a65" text-anchor="middle">' + i + '</text>'; });
    return s + '</svg><div class="hint">파란 선은 통장 잔고(자기 자금에서 보증금·설비비를 뺀 뒤부터), 막대는 달마다 남은 돈이에요. 가로축은 개업 후 몇 번째 달인지예요.</div>';
  }

  function renderDetail() {
    var L = loc(), d = pickedDesign(), cr = E.CRISES[state.crisisIdx];
    var r = E.simulate(L, d, cr, state.costs);
    var h = '<h2>' + esc(L.name) + ' · ' + esc(cr.name) + ' <span class="status ' + r.status + '">' + STATUS_TXT[r.status] + '</span></h2>' +
      '<div class="hint">' + esc(E.describeDesign(d)) + (cr.detail ? ' · 위기 내용: ' + esc(cr.detail) : '') + '</div>' +
      '<div class="reason">' + esc(r.reason) + '</div>' +
      '<div class="kpis">' +
      '<div class="kpi"><span>시작 버팀 자금</span><b>' + man(r.initialCash) + '</b></div>' +
      '<div class="kpi"><span>설비비(돌려받지 못함)</span><b>' + man(r.capex) + '</b></div>' +
      '<div class="kpi"><span>월 평균 순이익</span><b>' + man(r.avgNet) + '</b></div>' +
      '<div class="kpi"><span>36개월 뒤 설비비까지 뺀 손익</span><b>' + man(r.profit36) + '</b></div></div>' +
      chart(r) +
      '<details><summary>달별 숫자 보기</summary><div class="tbl"><table><thead><tr><th>달</th><th>하루 잔</th><th>매출</th><th>원가·수수료</th><th>월세</th><th>그 밖 고정비</th><th>일회성</th><th>순이익</th><th>잔고</th></tr></thead><tbody>' +
      r.months.map(function (m) {
        return '<tr><td>' + m.m + ' (' + m.cal + '월)' + (m.notes.length ? ' · ' + esc(m.notes.join(', ')) : '') + '</td><td>' + m.cupsPerDay.toFixed(1) + '</td><td>' + man(m.revenue) + '</td><td>' + man(m.varCost + m.fees) + '</td><td>' + man(m.rent) + '</td><td>' + man(m.fixed - m.rent) + '</td><td>' + man(m.oneOff) + '</td><td class="' + (m.net < 0 ? 'neg' : '') + '">' + man(m.net) + '</td><td class="' + (m.cash < 0 ? 'neg' : '') + '">' + man(m.cash) + '</td></tr>';
      }).join('') + '</tbody></table></div></details>';
    document.getElementById('detail').innerHTML = h;
  }

  /* ---------- 경계선 ---------- */
  function renderEdges() {
    var L = loc(), d = pickedDesign(), cr = E.CRISES[state.crisisIdx];
    var rs = E.rentThreshold(L, d, cr, state.costs), rp = E.rentThreshold(L, d, cr, state.costs, 'payback');
    var cs = E.demandThreshold(L, d, cr, state.costs), cp = E.demandThreshold(L, d, cr, state.costs, 'payback');
    var flips = E.bestDesignFlips(L, state.costs, 20, 150, 5, designs);
    var sizeTxt = d.size === 'small' ? '작은 가게' : '중간 가게';
    var h = '<h2>결과가 뒤집히는 선</h2><div class="hint">위의 내 설계와 위기 조건 그대로, 한 가지 숫자만 바꿔 봤어요.</div>' +
      '<div class="edgegrid">' +
      '<div class="edge"><h4>월세(' + sizeTxt + ', 지금 ' + man(L.rent[d.size]) + ')</h4><p>파산 안 하려면: <b>' + fmtRent(rs) + '</b></p><p>36개월 안에 설비비 회수: <b>' + fmtRent(rp) + '</b></p></div>' +
      '<div class="edge"><h4>하루 손님 수(2,500원 기준, 지금 ' + L.baseDailyCups + '잔)</h4><p>파산 안 하려면: <b>' + fmtCups(cs) + '</b></p><p>36개월 안에 설비비 회수: <b>' + fmtCups(cp) + '</b></p></div>' +
      '</div><h4 style="margin:16px 0 0;font-size:14px">손님 수에 따라 1등 설계가 바뀌는 지점 (위기 없음, 36개월 손익 기준)</h4><ul class="flips">' +
      flips.map(function (f) {
        return '<li>하루 ' + f.fromCups + '잔부터: ' + (f.design ? esc(E.describeDesign(f.design)) + ' (36개월 손익 ' + man(f.profit36) + ')' : '모든 설계가 파산') + '</li>';
      }).join('') + '</ul>';
    document.getElementById('edges').innerHTML = h;
  }

  /* ---------- 가정·출처·한계 ---------- */
  function renderNotes() {
    document.getElementById('notes').innerHTML =
      '<h2>읽기 전에</h2><ul>' +
      '<li><b>예측이 아니에요.</b> 계약 전에 어떤 숫자를 꼭 확인해야 하는지 찾는 연습 도구예요. 노란 "가정" 표시가 붙은 값부터 실제로 확인해 고쳐 보세요.</li>' +
      '<li><b>세 동네 손님 수는 아직 가정이에요.</b> 서울 상권분석서비스 추정매출(OA-15572, OA-22175), 경기도 카드 소비 데이터, 소상공인 상가정보는 위치까지 확인했지만 아직 이 도구에 넣지 못했어요. 인천은 업종별 매출 공개 자료를 못 찾았어요.</li>' +
      '<li><b>빠진 것:</b> 내 인건비(청소를 직접 하면 시간), 소득세, 대출 이자, 장비 중고 판매값, 권리금, 보증금 못 돌려받을 위험.</li>' +
      '<li><b>파산</b> = 통장 잔고가 0 밑으로 내려감. <b>버팀</b> = 파산은 안 했지만 36개월 동안 번 돈으로 설비비를 못 건짐. <b>회수</b> = 설비비까지 건짐. 보증금은 끝나면 돌려받는다고 봐요.</li>' +
      '</ul><h2>숫자 출처</h2><ul>' +
      '<li>머신·키오스크·설비·인테리어 범위: 2025년 무인카페 창업비용 정리 글(블로그)</li>' +
      '<li>렌탈료 월 50만 원대·원재료 비율 25~35%: 커피 머신 판매 업체 글 (업체 글이라 낙관적일 수 있음)</li>' +
      '<li>원재료 26~38%, 하루 10만 원 ≈ 45잔, 월세는 매출 20% 이하 권장: 무인카페 장비 업체(무인카페연구소) 글</li>' +
      '<li>소규모 상가 1층 전국 평균 임대료 ㎡당 2만 6백 원(2026년 2분기): 한국부동산원 상업용부동산 임대동향 요약</li>' +
      '<li>무인점포 약 1만 2천 곳, 무인점포 절도 2025년 1만 건 넘음: 서울경제TV 2026년 1월 보도</li>' +
      '</ul><p class="hint">계산식은 저장소의 src/engine.js에 있고, tests/ 폴더의 계산 테스트로 검사해요.</p>';
  }

  /* ---------- 전체 다시 계산 ---------- */
  function recompute() {
    state.locs.forEach(function (L) { grids[L.id] = E.buildGrid(L, state.costs, designs); });
    renderAll();
  }
  function renderAll() { renderCompare(); renderPick(); drawHeat(); renderDetail(); renderEdges(); }

  renderForm(); renderNotes(); recompute();
  window.__cafe = { state: state, grids: grids };
})();
