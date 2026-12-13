/* 무인카페 36개월 리허설 — 화면 */
(function () {
  'use strict';
  var E = window.CafeEngine;
  var STORE_KEY = 'unmanned-cafe-sim:v2';
  var ROW_H = 7;
  var C = { bankrupt: '#ff5c8a', survive: '#f6c453', payback: '#46d6a6', line: '#1f4a73', sub: '#9fbad3', ink: '#f4f8fc', sky: '#8fd3ff', panel: '#113457' };
  var STATUS_TXT = { bankrupt: '파산', survive: '버팀', payback: '회수' };

  /* ---------- 입력 칸 설명: 출처가 있으면 '조사', 없으면 '가정' ---------- */
  var LOC_FIELDS = [
    { key: 'cafeDailySales', label: '근처 일반 카페 1곳의 하루 매출', unit: '원', src: { omok: '서울시 상권분석서비스 커피-음료 추정매출 ÷ 점포 수, 2025년' }, note: { kintex: '킨텍스 자료를 못 받아 서울 마곡 상권 값을 빌림.', geomam: '인천 자료가 없어 서울 방화동 일대 값을 빌림.' } },
    { key: 'rent.small', label: '월세, 작은 가게(20㎡, 약 6평)', unit: '원', src: { omok: '한국부동산원 2026년 3분기 1층 ㎡당 월세 × 20㎡. 목동·당산역 소규모 상가 4만 2천 원', kintex: '한국부동산원 2026년 3분기 1층 ㎡당 월세 × 20㎡. 일산라페스타 집합 상가 2만 7,700원', geomam: '한국부동산원 2026년 3분기 1층 ㎡당 월세 × 20㎡. 인천서구청·검단사거리 소규모 상가 평균 2만 600원' }, note: '관리비·부가세는 빠져 있어요.' },
    { key: 'deposit.small', label: '보증금, 작은 가게', unit: '원', src: null, note: '2026년 12월 당근부동산 근처 매물 몇 건을 보고 정한 값.' },
    { key: 'rent.medium', label: '월세, 중간 가게(33㎡, 약 10평)', unit: '원', src: '작은 가게와 같은 ㎡당 월세 × 33㎡' },
    { key: 'deposit.medium', label: '보증금, 중간 가게', unit: '원', src: null, note: '2026년 12월 당근부동산 근처 매물 몇 건을 보고 정한 값.' }
  ];
  var COST_GROUPS = [
    { title: '손님 수를 정하는 가정', fields: [
      { key: 'unmannedRatio', label: '무인카페 매출은 일반 카페의 몇 %?', unit: '%', pct: true, src: null, note: '결과를 가장 크게 바꾸는 값이에요. 공식 통계가 없어요. 머신 업체 글은 많은 무인카페가 하루 10만~15만 원을 판다고 하고, 오목교~양평역 카페 평균의 45~67%예요.' }
    ] },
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
  state.order = state.order || 'group';
  var designs = E.buildDesigns();
  var grids = {}, cellIndex = {}, crisisOrder = [], colOrder = [], hover = null;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 저장 못 해도 계산은 됨 */ } }
  function loc(id) { return state.locs.find(function (l) { return l.id === (id || state.locId); }); }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a[k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'); var last = ks.pop(); ks.reduce(function (a, k) { return a[k]; }, o)[last] = v; }
  var man = E.won;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function pickedDesign() {
    var p = state.pick;
    return designs.find(function (d) { return d.machines === +p.machines && d.hours === p.hours && d.price === +p.price && d.equipment === p.equipment && d.size === p.size && d.menu === p.menu; });
  }
  var BASE = { machines: 1, hours: '24h', price: 2500, equipment: 'rent', size: 'small', menu: 'basic' };
  function baseDesign() { return designs.find(function (d) { return Object.keys(BASE).every(function (k) { return d[k] === BASE[k]; }); }); }
  function setPick(d) { state.pick = { machines: d.machines, hours: d.hours, price: d.price, equipment: d.equipment, size: d.size, menu: d.menu }; }

  /* ---------- 계산 ---------- */
  function recompute() {
    state.locs.forEach(function (L) {
      var g = E.buildGrid(L, state.costs, designs);
      grids[L.id] = g;
      var idx = {};
      g.rows.forEach(function (r) { idx[r.design.id] = r; });
      cellIndex[L.id] = idx;
    });
    // 위기 줄 순서: 세 동네 합쳐 파산이 적은 위기부터
    var counts = E.CRISES.map(function (c, ci) {
      var n = 0;
      state.locs.forEach(function (L) { grids[L.id].rows.forEach(function (r) { if (r.cells[ci].status === 'bankrupt') n++; }); });
      return { ci: ci, n: n };
    });
    crisisOrder = counts.slice().sort(function (a, b) { return a.n - b.n || a.ci - b.ci; }).map(function (x) { return x.ci; });
    state._crisisCounts = counts;
    orderColumns();
    renderAll();
  }
  function orderColumns() {
    colOrder = state.order === 'robust' ? grids[state.locId].rows.map(function (r) { return r.design; }) : E.groupOrder(designs);
  }

  /* ---------- 위쪽: 한 줄 결론과 세 동네 ---------- */
  function locSummary(L) {
    var g = grids[L.id], n = { bankrupt: 0, survive: 0, payback: 0 };
    g.rows.forEach(function (r) { r.cells.forEach(function (c) { n[c.status]++; }); });
    var b = baseDesign(), none = E.CRISES[0];
    return {
      n: n, base: E.simulate(L, b, none, state.costs),
      rentSurvive: E.rentThreshold(L, b, none, state.costs), rentPayback: E.rentThreshold(L, b, none, state.costs, 'payback'),
      cupsSurvive: E.demandThreshold(L, b, none, state.costs), cupsPayback: E.demandThreshold(L, b, none, state.costs, 'payback')
    };
  }
  function cupsOf(L) { return Math.round(E.baseCups(L, state.costs)); }
  function fmtN(n) { return n.toLocaleString('ko-KR'); }

  function renderFinding(sums) {
    var tot = { bankrupt: 0, survive: 0, payback: 0 };
    sums.forEach(function (s) { Object.keys(tot).forEach(function (k) { tot[k] += s.n[k]; }); });
    var all = tot.bankrupt + tot.survive + tot.payback;
    var single = state._crisisCounts.filter(function (x) { return x.ci >= 1 && x.ci <= 11; }).sort(function (a, b) { return b.n - a.n; })[0];
    var bestPay = sums.map(function (s, i) { return { L: state.locs[i], p: s.n.payback }; }).sort(function (a, b) { return b.p - a.p; })[0];
    var share = Math.round(tot.bankrupt / all * 100);
    $('finding').innerHTML = '가게 ' + fmtN(all) + '개를 36개월씩 돌려 보니 <b>' + share + '%가 파산</b>했고, 설비비까지 건진 곳은 ' + (tot.payback ? '<em>' + fmtN(tot.payback) + '개</em>였어요. ' : '<em>한 곳도 없었어요</em>. ') +
      (bestPay.p > 0 ? '회수는 대부분 ' + esc(bestPay.L.name) + '에서 나왔고, ' : '') + '가장 많은 가게를 쓰러뜨린 위기는 ' + esc(E.CRISES[single.ci].name) + '이에요.';
  }

  function gauge(label, now, nowTxt, survive, payback, kind) {
    // kind 'rent': 낮을수록 좋음, 'cups': 높을수록 좋음
    if (survive === null || payback === null) return '<div class="gauge"><div class="lab"><span>' + label + '</span><b>' + nowTxt + '</b></div><div class="hint">' + (survive === null ? '이 조건으론 어떤 값에서도 버티지 못해요' : '이 조건으론 36개월 안에 회수가 안 돼요') + '</div></div>';
    var max, zones;
    if (kind === 'rent') {
      var s = survive === Infinity ? now * 2 : survive;
      max = Math.max(s * 1.25, now * 1.2, 1);
      zones = [[Math.min(payback, max), C.payback], [Math.min(s, max) - Math.min(payback, max), C.survive], [max - Math.min(s, max), C.bankrupt]];
    } else {
      max = Math.max(payback * 1.35, now * 1.2, 1);
      zones = [[Math.min(survive, max), C.bankrupt], [Math.min(payback, max) - Math.min(survive, max), C.survive], [max - Math.min(payback, max), C.payback]];
    }
    var bar = zones.map(function (z) { return '<i style="width:' + (Math.max(0, z[0]) / max * 100).toFixed(2) + '%;background:' + z[1] + '"></i>'; }).join('');
    var mk = Math.min(100, now / max * 100);
    var edgeTxt = kind === 'rent' ? '회수 ' + man(payback) + ' 이하 · 버팀 ' + (survive === Infinity ? '제한 없음' : man(survive) + ' 이하') : '버팀 ' + survive + '잔부터 · 회수 ' + payback + '잔부터';
    return '<div class="gauge"><div class="lab"><span>' + label + '</span><b>' + nowTxt + '</b></div><div class="track">' + bar + '<span class="mk" style="left:calc(' + mk.toFixed(2) + '% - 1px)"></span></div><div>' + edgeTxt + '</div></div>';
  }

  function renderFigures() {
    var sums = state.locs.map(locSummary);
    renderFinding(sums);
    $('figures').innerHTML = sums.map(function (s, i) {
      var L = state.locs[i], total = s.n.bankrupt + s.n.survive + s.n.payback;
      var alive = Math.round((s.n.survive + s.n.payback) / total * 100);
      var pct = function (k) { return (s.n[k] / total * 100).toFixed(2); };
      return '<button class="fig' + (L.id === state.locId ? ' on' : '') + '" data-loc="' + L.id + '">' +
        '<h3>' + esc(L.name) + '</h3><div class="rg">' + esc(L.region) + '</div>' +
        '<div class="big"><b>' + alive + '%</b><span>버팀 · 회수 ' + fmtN(s.n.payback) + '개</span></div>' +
        '<div class="stack"><i class="bankrupt" style="width:' + pct('bankrupt') + '%"></i><i class="survive" style="width:' + pct('survive') + '%"></i><i class="payback" style="width:' + pct('payback') + '%"></i></div>' +
        gauge('월세(작은 가게)', L.rent.small, man(L.rent.small), s.rentSurvive, s.rentPayback, 'rent') +
        gauge('하루 손님', cupsOf(L), cupsOf(L) + '잔 추정', s.cupsSurvive, s.cupsPayback, 'cups') +
        '</button>';
    }).join('');
  }
  $('figures').addEventListener('click', function (ev) {
    var b = ev.target.closest('.fig'); if (!b) return;
    selectLoc(b.dataset.loc);
  });
  function selectLoc(id) {
    state.locId = id; save();
    if (state.order === 'robust') orderColumns();
    renderAll(); renderForm();
  }

  /* ---------- 결과판: 동네마다 설계 240 × 위기 20 ---------- */
  function cellW() {
    var w = $('bands').parentElement.clientWidth || 960;
    return Math.max(3, Math.min(6, Math.floor(w / designs.length)));
  }
  function renderBands() {
    var cw = cellW(), W = cw * designs.length, H = crisisOrder.length * ROW_H;
    $('bands').innerHTML = state.locs.map(function (L) {
      var n = 0, tot = 0;
      grids[L.id].rows.forEach(function (r) { r.cells.forEach(function (c) { tot++; if (c.status !== 'bankrupt') n++; }); });
      return '<div class="band' + (L.id === state.locId ? ' on' : '') + '" data-loc="' + L.id + '" style="width:' + W + 'px">' +
        '<div class="band-head"><b>' + esc(L.name) + '</b><span>4,800개 중 ' + fmtN(n) + '개 버팀 · 위아래는 위기(아래로 갈수록 센 위기)</span></div>' +
        '<canvas data-loc="' + L.id + '"></canvas></div>';
    }).join('') + ticksHtml(cw, W);
    state.locs.forEach(function (L) { drawBand(L.id, cw, W, H); });
    $('axis-note').textContent = state.order === 'robust'
      ? '가로는 설계 240가지예요. 지금 고른 동네(' + loc().name + ')에서 잘 버틴 설계가 왼쪽이에요. 세 줄 모두 같은 순서라 위아래로 비교할 수 있어요.'
      : '가로는 설계 240가지예요. 가격별로 묶었고, 묶음 안에서는 가게 크기, 렌탈·구입, 머신 대수, 운영 시간, 메뉴 순서예요.';
  }
  function ticksHtml(cw, W) {
    if (state.order === 'robust') return '<div class="ticks" style="width:' + W + 'px"><span style="left:0">잘 버틴 설계</span><span style="left:' + (W - 140) + 'px;border:0;text-align:right;width:140px">금방 무너지는 설계</span></div>';
    var h = '', prev = null;
    colOrder.forEach(function (d, i) {
      if (d.price !== prev) { h += '<span style="left:' + i * cw + 'px">' + fmtN(d.price) + '원</span>'; prev = d.price; }
    });
    return '<div class="ticks" style="width:' + W + 'px">' + h + '</div>';
  }
  function drawBand(locId, cw, W, H) {
    var cv = document.querySelector('canvas[data-loc="' + locId + '"]'); if (!cv) return;
    var dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#081d33'; ctx.fillRect(0, 0, W, H);
    var idx = cellIndex[locId], gap = cw >= 4 ? 1 : 0;
    var selD = pickedDesign();
    colOrder.forEach(function (d, x) {
      var row = idx[d.id];
      crisisOrder.forEach(function (ci, y) {
        ctx.fillStyle = C[row.cells[ci].status];
        ctx.fillRect(x * cw, y * ROW_H, cw - gap, ROW_H - 1);
      });
    });
    // 내 설계 세로줄, 고른 위기 가로줄
    var sx = colOrder.findIndex(function (d) { return d.id === selD.id; });
    var sy = crisisOrder.indexOf(state.crisisIdx);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.fillRect(0, sy * ROW_H, W, ROW_H - 1);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
    ctx.strokeRect(sx * cw - 1, 0.75, cw + 1, H - 1.5);
    if (locId === state.locId) { ctx.lineWidth = 2; ctx.strokeRect(sx * cw - 2, sy * ROW_H - 2, cw + 3, ROW_H + 3); }
    if (hover && hover.locId === locId) {
      ctx.strokeStyle = C.sky; ctx.lineWidth = 1.5;
      ctx.strokeRect(hover.x * cw - 1, hover.y * ROW_H - 1, cw + 1, ROW_H + 1);
    }
  }
  function redrawBands() {
    var cw = cellW(), W = cw * designs.length, H = crisisOrder.length * ROW_H;
    state.locs.forEach(function (L) { drawBand(L.id, cw, W, H); });
  }
  function hitTest(ev) {
    var cv = ev.target.closest('canvas[data-loc]'); if (!cv) return null;
    var r = cv.getBoundingClientRect(), cw = cellW();
    var x = Math.floor((ev.clientX - r.left) / cw), y = Math.floor((ev.clientY - r.top) / ROW_H);
    if (x < 0 || y < 0 || x >= colOrder.length || y >= crisisOrder.length) return null;
    var locId = cv.dataset.loc, d = colOrder[x], ci = crisisOrder[y];
    return { locId: locId, x: x, y: y, design: d, ci: ci, row: cellIndex[locId][d.id], cell: cellIndex[locId][d.id].cells[ci] };
  }
  var raf = 0;
  $('bands').addEventListener('mousemove', function (ev) {
    var h = hitTest(ev), tip = $('tip');
    if (!h) { tip.hidden = true; return; }
    hover = h;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; redrawBands(); });
    var c = h.cell, L = loc(h.locId), cr = E.CRISES[h.ci];
    tip.innerHTML = '<div class="st" style="color:' + C[c.status] + '">' + STATUS_TXT[c.status] +
      (c.bankruptMonth !== null ? ' · ' + c.bankruptMonth + '번째 달' : c.paybackMonth ? ' · ' + c.paybackMonth + '번째 달 회수' : '') + '</div>' +
      esc(L.name) + ' · ' + esc(cr.name) + '<br>' + esc(E.describeDesign(h.design)) + '<br>월 평균 ' + man(c.avgNet) + ' · 위기 20개 중 ' + h.row.survived + '개 버팀';
    var x = Math.min(ev.clientX + 16, window.innerWidth - 345), y = ev.clientY + 16;
    if (y > window.innerHeight - 140) y = ev.clientY - 130;
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
  });
  $('bands').addEventListener('mouseleave', function () { $('tip').hidden = true; hover = null; redrawBands(); });
  $('bands').addEventListener('click', function (ev) {
    var h = hitTest(ev); if (!h) return;
    setPick(h.design); state.crisisIdx = h.ci; state.locId = h.locId; save();
    if (state.order === 'robust') orderColumns();
    renderAll(); renderForm();
    $('pick').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.querySelector('.seg').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-order]'); if (!b) return;
    state.order = b.dataset.order; save();
    document.querySelectorAll('.seg button').forEach(function (x) { x.classList.toggle('on', x === b); });
    orderColumns(); renderBands();
  });
  var rz = 0;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { renderBands(); renderPhase(); }, 150); });

  /* ---------- 설계 고르기 ---------- */
  var PICK_OPTS = {
    machines: [[1, '머신 1대'], [2, '머신 2대']],
    hours: Object.keys(E.HOURS).map(function (k) { return [k, E.HOURS[k].label]; }),
    price: E.CHOICES.price.map(function (p) { return [p, fmtN(p) + '원']; }),
    equipment: [['rent', '머신 렌탈'], ['buy', '머신 구입']],
    size: [['small', '작은 가게(테이크아웃)'], ['medium', '중간 가게(좌석)']],
    menu: [['basic', '커피만'], ['extended', '우유·에이드까지']]
  };
  function renderPick() {
    var h = '<span class="lb">동네</span><select data-loc="1" aria-label="동네">' + state.locs.map(function (L) {
      return '<option value="' + L.id + '"' + (L.id === state.locId ? ' selected' : '') + '>' + esc(L.name) + '</option>';
    }).join('') + '</select><span class="lb">내 설계</span>';
    Object.keys(PICK_OPTS).forEach(function (k) {
      h += '<select data-pick="' + k + '">' + PICK_OPTS[k].map(function (o) {
        return '<option value="' + o[0] + '"' + (String(state.pick[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>';
    });
    h += '<span class="lb">위기</span><select data-crisis="1" aria-label="위기">' + E.CRISES.map(function (c, i) {
      return '<option value="' + i + '"' + (i === state.crisisIdx ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('') + '</select>';
    $('pick').innerHTML = h;
  }
  $('pick').addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.dataset.loc) { selectLoc(t.value); return; }
    if (t.dataset.pick) state.pick[t.dataset.pick] = /^(machines|price)$/.test(t.dataset.pick) ? +t.value : t.value;
    if (t.dataset.crisis) state.crisisIdx = +t.value;
    save(); redrawBands(); renderDetail(); renderEdges();
  });

  /* ---------- 한 가게의 36개월 ---------- */
  function chart(r) {
    var W = 760, H = 260, P = { l: 58, r: 12, t: 16, b: 30 };
    var ms = r.months;
    var cash = [r.initialCash].concat(ms.map(function (m) { return m.cash; }));
    var nets = ms.map(function (m) { return m.net; });
    var lo = Math.min(0, Math.min.apply(null, cash), Math.min.apply(null, nets));
    var hi = Math.max(0, Math.max.apply(null, cash), Math.max.apply(null, nets));
    if (hi === lo) hi = lo + 1;
    var pw = W - P.l - P.r;
    var x = function (i) { return P.l + i * pw / 36; };
    var y = function (v) { return P.t + (hi - v) * (H - P.t - P.b) / (hi - lo); };
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="36개월 통장 잔고와 달마다 남은 돈">' +
      '<defs><linearGradient id="cashfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8fd3ff" stop-opacity=".35"/><stop offset="1" stop-color="#8fd3ff" stop-opacity="0"/></linearGradient></defs>';
    [lo, (lo + hi) / 2, hi].forEach(function (v) {
      s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + C.line + '"/>' +
        '<text x="' + (P.l - 8) + '" y="' + (y(v) + 4) + '" font-size="12" fill="' + C.sub + '" text-anchor="end">' + fmtN(Math.round(v / 10000)) + '만</text>';
    });
    // 위기가 일어난 달 표시
    ms.forEach(function (m, i) {
      if (m.notes.length) s += '<rect x="' + x(i) + '" y="' + P.t + '" width="' + (pw / 36) + '" height="' + (H - P.t - P.b) + '" fill="#ffffff" opacity=".05"><title>' + esc(m.m + '번째 달: ' + m.notes.join(', ')) + '</title></rect>';
    });
    nets.forEach(function (v, i) {
      var bw = pw / 36 * 0.62;
      s += '<rect x="' + (x(i) + pw / 36 * 0.19) + '" y="' + Math.min(y(v), y(0)) + '" width="' + bw + '" height="' + Math.max(0.5, Math.abs(y(v) - y(0))) + '" rx="1.5" fill="' + (v < 0 ? C.bankrupt : C.payback) + '" opacity=".75"/>';
    });
    s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="' + C.sub + '" stroke-dasharray="3 3"/>';
    var pts = cash.map(function (v, i) { return x(i) + ',' + y(v); });
    s += '<polygon fill="url(#cashfill)" points="' + x(0) + ',' + y(Math.max(lo, 0)) + ' ' + pts.join(' ') + ' ' + x(36) + ',' + y(Math.max(lo, 0)) + '"/>';
    s += '<polyline fill="none" stroke="' + C.sky + '" stroke-width="2.5" stroke-linejoin="round" points="' + pts.join(' ') + '"/>';
    if (r.bankruptMonth) s += '<circle cx="' + x(r.bankruptMonth) + '" cy="' + y(cash[r.bankruptMonth]) + '" r="6" fill="' + C.bankrupt + '" stroke="#0a2540" stroke-width="2"/><text x="' + x(r.bankruptMonth) + '" y="' + (y(cash[r.bankruptMonth]) - 12) + '" font-size="12" fill="' + C.bankrupt + '" text-anchor="middle">파산</text>';
    if (r.paybackMonth) s += '<circle cx="' + x(r.paybackMonth) + '" cy="' + y(cash[r.paybackMonth]) + '" r="5" fill="' + C.payback + '" stroke="#0a2540" stroke-width="2"/><text x="' + x(r.paybackMonth) + '" y="' + (y(cash[r.paybackMonth]) - 11) + '" font-size="12" fill="' + C.payback + '" text-anchor="middle">회수</text>';
    [0, 6, 12, 18, 24, 30, 36].forEach(function (i) { s += '<text x="' + x(i) + '" y="' + (H - 9) + '" font-size="12" fill="' + C.sub + '" text-anchor="middle">' + (i ? i + '달' : '개업') + '</text>'; });
    return s + '</svg><div class="hint">하늘색 선은 통장 잔고(자기 자금에서 보증금·설비비를 뺀 뒤부터), 막대는 달마다 남은 돈이에요. 옅게 칠한 달은 위기가 터진 달이에요.</div>';
  }
  function renderDetail() {
    var L = loc(), d = pickedDesign(), cr = E.CRISES[state.crisisIdx];
    var r = E.simulate(L, d, cr, state.costs);
    var rankRow = grids[L.id].rows.findIndex(function (x) { return x.design.id === d.id; });
    $('detail').innerHTML = '<h2>이 가게의 36개월<span class="status ' + r.status + '">' + STATUS_TXT[r.status] + '</span></h2>' +
      '<div class="dsub">' + esc(L.name) + ' · ' + esc(E.describeDesign(d)) + ' · ' + esc(cr.name) + (cr.detail ? '(' + esc(cr.detail) + ')' : '') + ' · 이 동네 240개 설계 중 ' + (rankRow + 1) + '등</div>' +
      '<p class="reason">' + esc(r.reason) + '</p>' +
      '<div class="kpis">' +
      '<div class="kpi"><span>시작할 때 남는 돈</span><b class="' + (r.initialCash < 0 ? 'neg' : '') + '">' + man(r.initialCash) + '</b></div>' +
      '<div class="kpi"><span>설비비</span><b>' + man(r.capex) + '</b></div>' +
      '<div class="kpi"><span>월 평균 순이익</span><b class="' + (r.avgNet < 0 ? 'neg' : '') + '">' + man(r.avgNet) + '</b></div>' +
      '<div class="kpi"><span>36개월 뒤 설비비까지 뺀 손익</span><b class="' + (r.profit36 < 0 ? 'neg' : '') + '">' + man(r.profit36) + '</b></div></div>' +
      chart(r) +
      '<details><summary>달별 숫자 보기</summary><div class="tbl"><table><thead><tr><th>달</th><th>하루 잔</th><th>매출</th><th>원가·수수료</th><th>월세</th><th>그 밖 고정비</th><th>일회성</th><th>순이익</th><th>잔고</th></tr></thead><tbody>' +
      r.months.map(function (m) {
        return '<tr><td>' + m.m + ' (' + m.cal + '월)' + (m.notes.length ? ' · ' + esc(m.notes.join(', ')) : '') + '</td><td>' + m.cupsPerDay.toFixed(1) + '</td><td>' + man(m.revenue) + '</td><td>' + man(m.varCost + m.fees) + '</td><td>' + man(m.rent) + '</td><td>' + man(m.fixed - m.rent) + '</td><td>' + man(m.oneOff) + '</td><td class="' + (m.net < 0 ? 'neg' : '') + '">' + man(m.net) + '</td><td class="' + (m.cash < 0 ? 'neg' : '') + '">' + man(m.cash) + '</td></tr>';
      }).join('') + '</tbody></table></div></details>';
  }

  /* ---------- 경계선 지도 ---------- */
  function fmtRent(v) { return v === null ? '월세 0원이어도 안 됨' : v === Infinity ? '2천만 원 넘어도 됨' : man(v) + ' 이하'; }
  function fmtCups(v) { return v === null ? '1천 잔이어도 안 됨' : '하루 ' + v + '잔부터'; }
  var phaseCache = null;
  function renderEdges() {
    var L = loc(), d = pickedDesign(), cr = E.CRISES[state.crisisIdx];
    var rent = L.rent[d.size];
    var rs = E.rentThreshold(L, d, cr, state.costs), rp = E.rentThreshold(L, d, cr, state.costs, 'payback');
    var cs = E.demandThreshold(L, d, cr, state.costs), cp = E.demandThreshold(L, d, cr, state.costs, 'payback');
    $('edges-head').innerHTML = '<h2>어디부터 무너지나</h2><div class="dsub">위 가게와 같은 설계·위기에서 월세(가로)와 하루 손님 수(세로)만 바꿔 본 지도예요. 흰 점이 지금 가정이에요.</div>';
    $('edges-foot').innerHTML = '<div class="edge-lines">' +
      '<div><span>파산 안 하는 월세</span><b>' + fmtRent(rs) + '</b><span>지금 ' + man(rent) + '</span></div>' +
      '<div><span>설비비 회수하는 월세</span><b>' + fmtRent(rp) + '</b><span>36개월 안에</span></div>' +
      '<div><span>파산 안 하는 손님 수</span><b>' + fmtCups(cs) + '</b><span>지금 ' + cupsOf(L) + '잔(2,500원 기준)</span></div>' +
      '<div><span>설비비 회수하는 손님 수</span><b>' + fmtCups(cp) + '</b><span>36개월 안에</span></div></div>';
    var rentMax = Math.max(3000000, Math.ceil(rent * 2 / 500000) * 500000);
    var cupsMax = Math.max(120, Math.ceil(cupsOf(L) * 2 / 20) * 20);
    phaseCache = { map: E.phaseMap(L, d, cr, state.costs, rentMax, cupsMax, 56, 36), rent: rent, cups: E.baseCups(L, state.costs) };
    renderPhase();
  }
  function renderPhase() {
    if (!phaseCache) return;
    var cv = $('phase'), m = phaseCache.map;
    var W = cv.parentElement.clientWidth || 480, H = Math.round(Math.min(340, Math.max(240, W * 0.62)));
    var dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var P = { l: 46, r: 8, t: 8, b: 34 }, pw = W - P.l - P.r, ph = H - P.t - P.b;
    ctx.fillStyle = '#081d33'; ctx.fillRect(0, 0, W, H);
    var cw = pw / m.nx, ch = ph / m.ny;
    for (var j = 0; j < m.ny; j++) for (var i = 0; i < m.nx; i++) {
      ctx.fillStyle = C[m.cells[j][i]];
      ctx.globalAlpha = 0.82;
      ctx.fillRect(P.l + i * cw, P.t + (m.ny - 1 - j) * ch, Math.ceil(cw), Math.ceil(ch));
    }
    ctx.globalAlpha = 1;
    ctx.font = '12px Pretendard, sans-serif'; ctx.fillStyle = C.sub;
    ctx.textAlign = 'center';
    for (var t = 0; t <= 4; t++) {
      var rv = m.rentMax * t / 4, xx = P.l + pw * t / 4;
      ctx.fillText(fmtN(Math.round(rv / 10000)) + '만', Math.min(Math.max(xx, P.l + 14), W - 22), H - 18);
    }
    ctx.fillText('월세 →', P.l + pw / 2, H - 3);
    ctx.textAlign = 'right';
    for (var u = 0; u <= 4; u++) {
      var cv2 = m.cupsMax * u / 4, yy = P.t + ph - ph * u / 4;
      ctx.fillText(Math.round(cv2) + '잔', P.l - 6, Math.min(Math.max(yy + 4, P.t + 10), P.t + ph));
    }
    var px = P.l + Math.min(1, phaseCache.rent / m.rentMax) * pw, py = P.t + ph - Math.min(1, phaseCache.cups / m.cupsMax) * ph;
    ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#0a2540'; ctx.stroke();
    ctx.textAlign = px > W - 90 ? 'right' : 'left'; ctx.fillStyle = '#ffffff'; ctx.font = '600 12px Pretendard, sans-serif';
    ctx.fillText('지금 가정', px + (px > W - 90 ? -12 : 12), py - 10);
  }

  /* ---------- 손님 수에 따라 1등 설계가 바뀌는 지점 ---------- */
  function renderFlips() {
    var L = loc();
    var flips = E.bestDesignFlips(L, state.costs, 10, 150, 5, designs);
    $('flips').innerHTML = '<h2>손님이 몇 명이면 어떤 설계가 1등인가</h2><div class="dsub">' + esc(L.name) + ', 위기 없음, 36개월 손익(설비비 뺀 값) 기준이에요. 손님 수가 늘면서 1등이 바뀌는 지점만 적었어요.</div><ol class="steps">' +
      flips.map(function (f) {
        return '<li><b>하루 ' + f.fromCups + '잔부터</b><div>' + (f.design ? esc(E.describeDesign(f.design)) + '<br><small>36개월 손익 ' + man(f.profit36) + '</small>' : '모든 설계가 파산해요') + '</div></li>';
      }).join('') + '</ol>';
  }

  /* ---------- 조건 서랍 ---------- */
  function fieldHtml(f, value, defVal, scope) {
    var shown = f.pct ? +(value * 100).toFixed(2) : value;
    var pick = function (v) { return v && typeof v === 'object' ? v[state.locId] : v; };
    f = Object.assign({}, f, { src: pick(f.src), note: pick(f.note) });
    var badge = f.src ? '<span class="badge found">조사</span>' + esc(f.src) + (f.note ? ' ' + esc(f.note) : '') : '<span class="badge assume">가정</span>' + (f.note ? esc(f.note) : '확인해서 고칠 값');
    return '<div class="field"><label for="f-' + f.key + '">' + esc(f.label) + (f.unit ? ' <small>(' + f.unit + ')</small>' : '') + '</label>' +
      '<input id="f-' + f.key + '" data-scope="' + scope + '" data-key="' + f.key + '" data-pct="' + (f.pct ? 1 : 0) + '" type="number" inputmode="decimal" step="any" value="' + shown + '" class="' + (value !== defVal ? 'changed' : '') + '">' +
      '<div class="src">' + badge + '</div></div>';
  }
  function renderForm() {
    var L = loc(), D = defaults.locs.find(function (l) { return l.id === L.id; });
    $('loc-tabs').innerHTML = state.locs.map(function (x) { return '<button data-loc="' + x.id + '" class="' + (x.id === L.id ? 'on' : '') + '">' + esc(x.name) + '</button>'; }).join('');
    var h = '<details open><summary>' + esc(L.name) + ' 동네 가정</summary><div class="locnote">' + esc(L.note) + '</div>';
    LOC_FIELDS.forEach(function (f) { h += fieldHtml(f, getPath(L, f.key), getPath(D, f.key), 'loc'); });
    h += '<div class="field"><label for="f-profile">손님 몰리는 시간</label><select id="f-profile" data-scope="loc" data-key="profile">' +
      [['omokCafe', '오목교~양평역 카페(2025년 자료)'], ['magokCafe', '마곡 카페(2025년 자료)'], ['banghwaCafe', '방화동 카페(2025년 자료)'], ['station', '출퇴근(가정)'], ['exhibition', '낮 시간(가정)']].map(function (o) {
        return '<option value="' + o[0] + '"' + (L.profile === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>' +
      '<div class="src"><span class="badge found">조사</span>서울시 상권분석서비스의 시간대별 카페 결제 건수. 일반 카페 자료라 밤 손님이 실제 24시간 무인카페보다 적게 잡혀요.</div></div></details>';
    COST_GROUPS.forEach(function (g, gi) {
      h += '<details' + (gi < 2 ? ' open' : '') + '><summary>' + g.title + ' <small style="color:#9fbad3;font-weight:400">(세 동네 공통)</small></summary>';
      g.fields.forEach(function (f) { h += fieldHtml(f, state.costs[f.key], defaults.costs[f.key], 'cost'); });
      h += '</details>';
    });
    $('form').innerHTML = h;
  }
  $('loc-tabs').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-loc]'); if (b) selectLoc(b.dataset.loc); });
  var timer = null;
  function onEdit(ev) {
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
    timer = setTimeout(function () { save(); recompute(); }, 300);
  }
  $('form').addEventListener('input', onEdit);
  $('form').addEventListener('change', onEdit);
  function openDrawer(open) {
    $('drawer').classList.toggle('open', open);
    $('drawer').setAttribute('aria-hidden', open ? 'false' : 'true');
    $('scrim').hidden = !open;
    if (open) $('close-drawer').focus();
  }
  $('open-drawer').addEventListener('click', function () { openDrawer(true); });
  $('close-drawer').addEventListener('click', function () { openDrawer(false); });
  $('scrim').addEventListener('click', function () { openDrawer(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') openDrawer(false); });
  $('reset').addEventListener('click', function () {
    var keep = { locId: state.locId, pick: state.pick, crisisIdx: state.crisisIdx, order: state.order };
    state = Object.assign(clone(defaults), keep);
    save(); renderForm(); recompute();
  });

  /* ---------- 읽기 전에 · 출처 ---------- */
  function renderNotes() {
    $('notes').innerHTML =
      '<div><h2>읽기 전에</h2><ul>' +
      '<li><b>예측이 아니에요.</b> 계약 전에 어떤 숫자를 꼭 확인해야 하는지 찾는 연습 도구예요.</li>' +
      '<li><b>가장 큰 가정은 무인카페 비율이에요.</b> 근처 일반 카페 매출의 ' + Math.round(state.costs.unmannedRatio * 100) + '%를 판다고 봤어요. 공식 통계가 없으니 조건 고치기에서 바꿔 보세요.</li>' +
      '<li><b>킨텍스와 검암의 카페 매출은 빌린 값이에요.</b> 킨텍스는 서울 마곡, 검암은 서울 방화동 일대 카페 자료를 썼어요. 오목교~양평역만 그 동네 자료예요.</li>' +
      '<li><b>월세는 상권 평균이에요.</b> 킨텍스 근처 1층 매물은 ㎡당 1만~5만 8천 원으로 차이가 커요.</li>' +
      '<li><b>빠진 것:</b> 내 인건비(청소를 직접 하면 시간), 소득세, 대출 이자, 장비 중고값, 권리금, 보증금 못 돌려받을 위험.</li>' +
      '<li><b>파산</b>은 통장 잔고가 0 밑으로 내려간 것, <b>버팀</b>은 파산은 안 했지만 설비비를 못 건진 것, <b>회수</b>는 설비비까지 건진 것이에요. 보증금은 끝나면 돌려받는다고 봐요.</li>' +
      '</ul></div><div><h2>숫자 출처</h2><ul>' +
      '<li>머신·키오스크·설비·인테리어 범위: 2025년 무인카페 창업비용 정리 글(블로그)</li>' +
      '<li>렌탈료 월 50만 원대, 원재료 비율 25~35%: 커피 머신 판매 업체 글(업체 글이라 낙관적일 수 있음)</li>' +
      '<li>원재료 26~38%, 하루 10만 원은 약 45잔, 월세는 매출 20% 이하 권장: 무인카페 장비 업체(무인카페연구소) 글</li>' +
      '<li>카페 매출·점포 수·통행량: <a href="https://data.seoul.go.kr/dataList/OA-15572/S/1/datasetView.do" rel="noopener">서울시 상권분석서비스</a>(서울신용보증재단), 2025년 1~4분기</li>' +
      '<li>월세: <a href="https://www.reb.or.kr/r-one/portal/bbs/rpt/searchBulletinPage.do" rel="noopener">한국부동산원 상업용부동산 임대동향조사</a>, 2026년 3분기 1층 임대료</li>' +
      '<li>보증금과 월세 확인: 당근부동산 매물, 2026년 12월</li>' +
      '<li>무인카페 하루 매출 10만~15만 원: <a href="https://blog.hansungshowcase.kr/unmanned-cafe-revenue-reality" rel="noopener">매장 장비 업체 글</a>(업체 글이라 낙관적일 수 있음)</li>' +
      '<li>무인점포 약 1만 2천 곳, 무인점포 절도 2025년 1만 건 넘음: 서울경제TV 2026년 1월 보도</li>' +
      '<li>계산식은 저장소의 src/engine.js, 계산 테스트는 tests/ 폴더에 있어요.</li></ul></div>';
  }

  function renderAll() { renderNotes(); renderFigures(); renderBands(); renderPick(); renderDetail(); renderEdges(); renderFlips(); }

  document.querySelectorAll('.seg button').forEach(function (x) { x.classList.toggle('on', x.dataset.order === state.order); });
  renderForm(); recompute();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { renderPhase(); });
  window.__cafe = { state: state, grids: grids };
})();
