/*
 * 무인카페 36개월 리허설 — 계산 엔진
 * 같은 입력이면 언제나 같은 결과가 나오는 일반 코드입니다(무작위·AI 없음).
 * 브라우저에서는 window.CafeEngine, Node(테스트)에서는 require로 씁니다.
 */
(function (root) {
  'use strict';

  var DAYS_PER_MONTH = 30.4;
  var MONTHS = 36;

  /* ---------- 기본 비용 값 (화면에서 고칠 수 있음) ---------- */
  var DEFAULT_COSTS = {
    capital: 50000000,            // 자기 자금(보증금·설비·버팀 자금 전부)
    machineBuyPrice: 6000000,     // 머신 1대 구입가
    machineRentMonthly: 500000,   // 머신 1대 월 렌탈료(수리 포함)
    kioskPrice: 2000000,          // 키오스크 1대
    coldEquip: 1500000,           // 제빙기·냉장고·정수기
    cctvInstall: 700000,          // CCTV·보안 설치
    interiorSmall: 10000000,      // 인테리어, 작은 가게(약 6평, 테이크아웃 위주)
    interiorMedium: 18000000,     // 인테리어, 중간 가게(약 10평, 좌석 있음)
    openingEtc: 3000000,          // 간판·개업 준비
    extendedMenuEquip: 1500000,   // 메뉴 넓힘(우유·에이드)용 추가 장비
    unmannedRatio: 0.5,           // 무인카페 매출 ÷ 근처 일반 카페 매출(가장 중요한 가정)
    costPerCup: 750,              // 잔당 원가(원두·컵·뚜껑·시럽)
    extendedMenuCostUp: 0.15,     // 메뉴 넓히면 잔당 원가 +15%
    extendedMenuDemandUp: 0.12,   // 메뉴 넓히면 손님 +12%
    mediumDemandUp: 0.15,         // 좌석 있는 중간 가게면 손님 +15%
    cardFeeRate: 0.012,           // 카드·결제 수수료(매출 대비)
    taxRate: 0.02,                // 부가세 등 세금(간이과세 가정, 매출 대비)
    electricity: 250000,          // 전기료, 머신 1대·24시간 기준
    electricityPerExtraMachine: 100000,
    nightCloseElecSaving: 0.2,    // 밤에 닫으면 전기료 -20%
    cleaning: 400000,             // 청소·채우기 맡기는 비용(월)
    securityNet: 70000,           // 인터넷·CCTV 관제
    insuranceWater: 60000,        // 보험·수도
    supplies: 100000,             // 소모품(휴지·세제 등)
    repairReserveOwned: 30000,    // 머신을 사면 1대당 월 수리 적립
    breakdownRepairOwned: 800000, // 머신을 샀을 때 고장 1번 수리비
    breakdownDaysOwned: 7,        // 산 머신 고장 시 멈춘 날 수
    breakdownDaysRented: 3,       // 렌탈 머신 고장 시 멈춘 날 수(업체가 빨리 고침)
    refPrice: 2500,               // 기준 가격(동네 하루 수요는 이 가격 기준)
    priceElasticity: 1.5,         // 가격을 올리면 손님이 줄어드는 정도
    secondsPerCup: 70,            // 1잔 만드는 데 걸리는 시간(결제 포함)
    usableCapacity: 0.85,         // 머신을 쉬지 않고 쓸 수는 없으니 85%만
    burstFactor: 3,               // 바쁜 시간엔 손님이 한 시간 중 1/3에 몰림
    openMonth: 3,                 // 개업하는 달(3월)
    rampUp: [0.6, 0.8, 0.9],      // 개업 첫 3개월은 덜 알려져서 손님이 적음
    seasonality: [0.85, 0.85, 0.95, 1.0, 1.05, 1.12, 1.15, 1.15, 1.05, 1.0, 0.92, 0.88] // 1월~12월
  };

  /* ---------- 시간대별 손님 비율(동네 성격별) ---------- */
  var PROFILES = {
    station: [1, 0.6, 0.4, 0.3, 0.3, 0.6, 2, 5, 8, 6, 4, 4, 5, 6, 5, 4, 4, 5, 6, 6, 5, 4, 3, 2],
    exhibition: [0.6, 0.3, 0.2, 0.2, 0.2, 0.4, 1, 3, 6, 8, 8, 7, 7, 8, 8, 7, 6, 5, 4, 3, 2, 1.5, 1, 0.8],
    // 2025년 커피-음료 결제 건수의 시간대 비율(%)을 구간 안에서 고르게 나눔. 일반 카페라 밤 손님은 적게 잡힘.
    omokCafe: fromBands([1.1, 23.3, 33.1, 21.8, 16.5, 4.1]),
    magokCafe: fromBands([0.2, 18.1, 36.5, 23.1, 18.8, 3.3]),
    banghwaCafe: fromBands([0, 19.1, 34.1, 25.7, 18.9, 2.1])
  };

  /* ---------- 세 후보 동네(출처와 계산은 README) ----------
   * cafeDailySales: 근처 일반 카페 1곳의 하루 매출(원). 2025년 1~4분기 서울시 상권분석서비스
   *                 커피-음료 추정매출 합계 ÷ (분기별 점포 수 × 일수).
   * rent: 한국부동산원 2026년 3분기 1층 ㎡당 월세 × 20㎡(작은 가게) / 33㎡(중간 가게). 관리비·부가세 별도.
   * deposit: 2026년 12월 당근부동산 매물에서 본 값. */
  var LOCATIONS = [
    {
      id: 'omok', name: '오목교~양평역 사이', region: '서울 영등포·양천 쪽',
      cafeDailySales: 223000, profile: 'omokCafe',
      rent: { small: 840000, medium: 1390000 },
      deposit: { small: 10000000, medium: 20000000 },
      note: '오목교역·양평역·양평역 2번 상권의 카페 52곳 자료. 카페 1곳이 하루 35.6건, 22만 3천 원을 팔아요(2025년). 이 상권들을 지나는 사람은 하루 약 2만 6,600명, 카페 전체 결제는 통행량의 7.1%예요.'
    },
    {
      id: 'kintex', name: '킨텍스 쪽', region: '경기 고양',
      cafeDailySales: 108000, profile: 'magokCafe',
      rent: { small: 550000, medium: 920000 },
      deposit: { small: 15000000, medium: 15000000 },
      note: '카페 매출은 킨텍스가 아니라 서울 마곡(발산역) 상권 143곳의 값을 빌렸어요. 전시장과 사무실이 함께 있는 새 동네라 골랐지만, 킨텍스 실제 매출과 다를 수 있어요.'
    },
    {
      id: 'geomam', name: '검암 쪽', region: '인천 서구',
      cafeDailySales: 119000, profile: 'banghwaCafe',
      rent: { small: 410000, medium: 680000 },
      deposit: { small: 5000000, medium: 10000000 },
      note: '카페 매출은 검암이 아니라 서울 방화동 일대 6개 상권 61곳의 값을 빌렸어요. 서울 서쪽 끝의 역세권 주거 동네라 골랐지만, 검암 실제 매출과 다를 수 있어요.'
    }
  ];

  // 동네 하루 손님(기준 가격 잔 수). baseDailyCups를 직접 준 동네는 그 값을 그대로 씀.
  function baseCups(loc, costs) {
    if (loc.baseDailyCups != null) return loc.baseDailyCups;
    var c = Object.assign({}, DEFAULT_COSTS, costs || {});
    return loc.cafeDailySales * c.unmannedRatio / c.refPrice;
  }

  /* ---------- 설계 대안: 6가지 선택의 조합 = 240개 ---------- */
  var HOURS = {
    '24h': { label: '24시간', open: range(0, 24) },
    '06-24': { label: '새벽 닫음(6시~24시)', open: range(6, 24) },
    '07-23': { label: '밤 닫음(7시~23시)', open: range(7, 23) }
  };
  var CHOICES = {
    machines: [1, 2],
    hours: ['24h', '06-24', '07-23'],
    price: [2000, 2500, 3000, 3500, 4000],
    equipment: ['rent', 'buy'],
    size: ['small', 'medium'],
    menu: ['basic', 'extended']
  };

  // 0~6, 6~11, 11~14, 14~17, 17~21, 21~24시 비율 → 24시간 비율
  function fromBands(s) {
    var out = [];
    [6, 5, 3, 3, 4, 3].forEach(function (n, i) { for (var h = 0; h < n; h++) out.push(s[i] / n); });
    return out;
  }

  function range(a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; }

  function buildDesigns() {
    var out = [];
    CHOICES.machines.forEach(function (machines) {
      CHOICES.hours.forEach(function (hours) {
        CHOICES.price.forEach(function (price) {
          CHOICES.equipment.forEach(function (equipment) {
            CHOICES.size.forEach(function (size) {
              CHOICES.menu.forEach(function (menu) {
                out.push({ id: out.length, machines: machines, hours: hours, price: price, equipment: equipment, size: size, menu: menu });
              });
            });
          });
        });
      });
    });
    return out;
  }

  function describeDesign(d) {
    return [
      '머신 ' + d.machines + '대',
      HOURS[d.hours].label,
      d.price.toLocaleString('ko-KR') + '원',
      d.equipment === 'rent' ? '머신 렌탈' : '머신 구입',
      d.size === 'small' ? '작은 가게(테이크아웃)' : '중간 가게(좌석)',
      d.menu === 'basic' ? '커피만' : '우유·에이드까지'
    ].join(' · ');
  }

  /* ---------- 위기 조건 20개 ---------- */
  var E = {
    breakdown: { type: 'breakdown', months: [4, 16, 28] },
    franchise: { type: 'demand', from: 7, to: 36, mult: 0.75 },
    theft: { type: 'theft', every: 3, amount: 300000, bigMonth: 10, bigAmount: 1500000 },
    cleaning: { type: 'demand', from: 10, to: 36, mult: 0.9 },
    beans: { type: 'costPerCup', from: 4, mult: 1.25 },
    weather: { type: 'calendarDemand', months: [1, 2, 7, 12], mult: 0.8 },
    rentUp: { type: 'rentStep', months: [13, 25], mult: 1.05 },
    elec: { type: 'elec', mult: 1.15 },
    slowStart: { type: 'demand', from: 1, to: 6, mult: 0.7 },
    lowCost: { type: 'demand', from: 4, to: 36, mult: 0.85 },
    construction: { type: 'demand', from: 10, to: 15, mult: 0.7 }
  };
  var CRISES = [
    { id: 'none', name: '위기 없음', effects: [] },
    { id: 'breakdown', name: '머신 고장', detail: '4·16·28번째 달에 머신 1대가 며칠 멈춤', effects: [E.breakdown] },
    { id: 'franchise', name: '프랜차이즈 무인카페 입점', detail: '7번째 달부터 손님 -25%', effects: [E.franchise] },
    { id: 'theft', name: '도난·파손', detail: '3달마다 30만 원 손해, 10번째 달 키오스크 파손 150만 원(밤에 닫으면 40% 줄어듦)', effects: [E.theft] },
    { id: 'cleaning', name: '청소 밀림', detail: '10번째 달부터 평판이 떨어져 손님 -10%', effects: [E.cleaning] },
    { id: 'beans', name: '원두값 상승', detail: '4번째 달부터 잔당 원가 +25%', effects: [E.beans] },
    { id: 'weather', name: '한파·폭우', detail: '1·2·7·12월 손님 추가 -20%', effects: [E.weather] },
    { id: 'rentUp', name: '월세 인상', detail: '13·25번째 달에 월세 +5%', effects: [E.rentUp] },
    { id: 'elec', name: '전기료 인상', detail: '전기료 +15%', effects: [E.elec] },
    { id: 'slowStart', name: '개업 초반 부진', detail: '첫 6개월 손님 -30%', effects: [E.slowStart] },
    { id: 'lowCost', name: '저가 커피 매장 입점', detail: '4번째 달부터 손님 -15%', effects: [E.lowCost] },
    { id: 'construction', name: '근처 공사', detail: '10~15번째 달 손님 -30%', effects: [E.construction] },
    { id: 'breakdown+theft', name: '고장 + 도난', effects: [E.breakdown, E.theft] },
    { id: 'franchise+beans', name: '입점 + 원두값', effects: [E.franchise, E.beans] },
    { id: 'weather+cleaning', name: '한파 + 청소 밀림', effects: [E.weather, E.cleaning] },
    { id: 'franchise+rentUp', name: '입점 + 월세 인상', effects: [E.franchise, E.rentUp] },
    { id: 'slowStart+breakdown', name: '초반 부진 + 고장', effects: [E.slowStart, E.breakdown] },
    { id: 'beans+elec', name: '원두값 + 전기료', effects: [E.beans, E.elec] },
    { id: 'franchise+lowCost', name: '무인 입점 + 저가 매장', effects: [E.franchise, E.lowCost] },
    { id: 'worst', name: '최악(입점·원두·고장·한파)', effects: [E.franchise, E.beans, E.breakdown, E.weather] }
  ];

  /* ---------- 한 칸(동네 × 설계 × 위기) 36개월 계산 ---------- */
  function hourlyWeights(profileName, custom) {
    var p = custom || PROFILES[profileName] || PROFILES.station;
    var sum = p.reduce(function (a, b) { return a + b; }, 0);
    return p.map(function (x) { return x / sum; });
  }

  function capex(design, c) {
    var v = (design.size === 'small' ? c.interiorSmall : c.interiorMedium) +
      c.openingEtc + c.kioskPrice + c.coldEquip + c.cctvInstall;
    if (design.equipment === 'buy') v += design.machines * c.machineBuyPrice;
    if (design.menu === 'extended') v += c.extendedMenuEquip;
    return v;
  }

  // 하루에 실제로 판 잔 수: 시간대별 손님 vs 머신이 바쁜 시간에 소화할 수 있는 양
  function cupsPerDay(dailyDemand, weights, openHours, workingMachines, c) {
    var capPerHour = workingMachines * (3600 / c.secondsPerCup) * c.usableCapacity / c.burstFactor;
    var served = 0, wanted = 0;
    for (var i = 0; i < openHours.length; i++) {
      var d = dailyDemand * weights[openHours[i]];
      wanted += d;
      served += Math.min(d, capPerHour);
    }
    return { served: served, lostToQueue: wanted - served, lostToClosed: dailyDemand - wanted };
  }

  function simulate(loc, design, crisis, costs) {
    var c = Object.assign({}, DEFAULT_COSTS, costs || {});
    var weights = hourlyWeights(loc.profile, loc.hourly);
    var base = baseCups(loc, c);
    var openHours = HOURS[design.hours].open;
    var nightOpen = design.hours === '24h';
    var rent0 = loc.rent[design.size];
    var deposit = loc.deposit[design.size];
    var cap = capex(design, c);
    var initialCash = c.capital - deposit - cap;
    var effects = crisis ? crisis.effects : [];

    var priceMult = Math.pow(design.price / c.refPrice, -c.priceElasticity);
    var menuMult = design.menu === 'extended' ? 1 + c.extendedMenuDemandUp : 1;
    var sizeMult = design.size === 'medium' ? 1 + c.mediumDemandUp : 1;
    var cupCost0 = c.costPerCup * (design.menu === 'extended' ? 1 + c.extendedMenuCostUp : 1);

    var months = [];
    var cash = initialCash;
    var cum = 0;
    var bankruptMonth = initialCash < 0 ? 0 : null;
    var paybackMonth = null;

    for (var m = 1; m <= MONTHS; m++) {
      var cal = ((c.openMonth - 1 + m - 1) % 12) + 1;
      var dMult = (m <= c.rampUp.length ? c.rampUp[m - 1] : 1) * c.seasonality[cal - 1] * priceMult * menuMult * sizeMult;
      var cupCost = cupCost0, rent = rent0, elecMult = 1, oneOff = 0, broken = false;
      var notes = [];
      effects.forEach(function (e) {
        if (e.type === 'demand' && m >= e.from && m <= e.to) dMult *= e.mult;
        if (e.type === 'calendarDemand' && e.months.indexOf(cal) >= 0) dMult *= e.mult;
        if (e.type === 'costPerCup' && m >= e.from) cupCost *= e.mult;
        if (e.type === 'rentStep') e.months.forEach(function (sm) { if (m >= sm) rent *= e.mult; });
        if (e.type === 'elec') elecMult *= e.mult;
        if (e.type === 'breakdown' && e.months.indexOf(m) >= 0) broken = true;
        if (e.type === 'theft') {
          var f = nightOpen ? 1 : 0.6;
          if (m % e.every === 0) { oneOff += e.amount * f; notes.push('도난'); }
          if (m === e.bigMonth) { oneOff += e.bigAmount * f; notes.push('키오스크 파손'); }
        }
      });

      var demand = base * dMult;
      var normal = cupsPerDay(demand, weights, openHours, design.machines, c);
      var cups = normal.served * DAYS_PER_MONTH;
      var lostQueue = normal.lostToQueue * DAYS_PER_MONTH;
      if (broken) {
        var bd = design.equipment === 'rent' ? c.breakdownDaysRented : c.breakdownDaysOwned;
        var down = cupsPerDay(demand, weights, openHours, design.machines - 1, c);
        cups = normal.served * (DAYS_PER_MONTH - bd) + down.served * bd;
        lostQueue = normal.lostToQueue * (DAYS_PER_MONTH - bd) + down.lostToQueue * bd;
        if (design.equipment === 'buy') oneOff += c.breakdownRepairOwned;
        notes.push('머신 고장 ' + bd + '일');
      }

      var revenue = cups * design.price;
      var varCost = cups * cupCost;
      var fees = revenue * (c.cardFeeRate + c.taxRate);
      var elec = (c.electricity + (design.machines - 1) * c.electricityPerExtraMachine) * (nightOpen ? 1 : 1 - c.nightCloseElecSaving) * elecMult;
      var machineCost = design.equipment === 'rent' ? design.machines * c.machineRentMonthly : design.machines * c.repairReserveOwned;
      var fixed = rent + elec + machineCost + c.cleaning + c.securityNet + c.insuranceWater + c.supplies;
      var net = revenue - varCost - fees - fixed - oneOff;
      cash += net;
      cum += net;
      if (bankruptMonth === null && cash < 0) bankruptMonth = m;
      if (paybackMonth === null && cum >= cap) paybackMonth = m;
      months.push({
        m: m, cal: cal, cupsPerDay: cups / DAYS_PER_MONTH, lostQueuePerDay: lostQueue / DAYS_PER_MONTH,
        revenue: revenue, varCost: varCost, fees: fees, rent: rent, elec: elec, machineCost: machineCost,
        fixed: fixed, oneOff: oneOff, net: net, cash: cash, notes: notes
      });
    }

    var status = bankruptMonth !== null ? 'bankrupt' : (paybackMonth !== null ? 'payback' : 'survive');
    var r = {
      status: status, bankruptMonth: bankruptMonth, paybackMonth: paybackMonth,
      capex: cap, deposit: deposit, initialCash: initialCash,
      totalNet: cum, avgNet: cum / MONTHS, profit36: cum - cap, endCash: cash, months: months
    };
    r.reason = explain(r, loc, design, crisis, c);
    return r;
  }

  function won(x) { return Math.round(x / 10000).toLocaleString('ko-KR') + '만 원'; }

  function explain(r, loc, design, crisis, c) {
    if (r.bankruptMonth === 0) {
      return '시작부터 자금 부족: 보증금 ' + won(r.deposit) + ' + 설비 ' + won(r.capex) + '가 자기 자금 ' + won(c.capital) + '보다 많음';
    }
    var upto = r.bankruptMonth || MONTHS;
    var ms = r.months.slice(0, upto);
    var avg = function (k) { return ms.reduce(function (a, x) { return a + x[k]; }, 0) / ms.length; };
    var rev = avg('revenue'), fixed = avg('fixed'), rent = avg('rent'), cups = avg('cupsPerDay');
    var gross = rev - avg('varCost') - avg('fees');
    var lostQ = avg('lostQueuePerDay');
    var parts = [];
    if (r.status === 'bankrupt') {
      parts.push(r.bankruptMonth + '번째 달에 돈이 바닥남. 하루 평균 ' + cups.toFixed(0) + '잔, 원가 빼고 월 ' + won(gross) + '을 버는데 고정비가 월 ' + won(fixed) + '(그중 월세 ' + won(rent) + ')');
    } else {
      parts.push('하루 평균 ' + cups.toFixed(0) + '잔, 월 평균 순이익 ' + won(r.avgNet) + (r.paybackMonth ? ', ' + r.paybackMonth + '번째 달에 설비비 회수' : ', 36개월 안에 설비비 회수 못 함'));
    }
    if (lostQ >= 1) parts.push('바쁜 시간에 머신이 밀려 하루 ' + lostQ.toFixed(0) + '잔을 놓침');
    if (crisis && crisis.id !== 'none') parts.push('위기: ' + crisis.name);
    return parts.join('. ');
  }

  /* ---------- 결과판: 설계 240 × 위기 20 ---------- */
  function buildGrid(loc, costs, designs, crises) {
    designs = designs || buildDesigns();
    crises = crises || CRISES;
    var rows = designs.map(function (d) {
      var cells = crises.map(function (cr) {
        var r = simulate(loc, d, cr, costs);
        return { status: r.status, avgNet: r.avgNet, bankruptMonth: r.bankruptMonth, paybackMonth: r.paybackMonth, profit36: r.profit36 };
      });
      var survived = cells.filter(function (x) { return x.status !== 'bankrupt'; }).length;
      var paid = cells.filter(function (x) { return x.status === 'payback'; }).length;
      var meanProfit = cells.reduce(function (a, x) { return a + x.profit36; }, 0) / cells.length;
      return { design: d, cells: cells, survived: survived, paid: paid, meanProfit: meanProfit };
    });
    rows.sort(compareRows);
    return { rows: rows, crises: crises };
  }

  // 순서: 버틴 위기 수 → 회수한 위기 수 → 평균 36개월 이익 → 설계 번호(동점 순서 고정)
  function compareRows(a, b) {
    return (b.survived - a.survived) || (b.paid - a.paid) || (b.meanProfit - a.meanProfit) || (a.design.id - b.design.id);
  }

  /* ---------- 경계선: 결과가 뒤집히는 값 찾기 ---------- */
  function bisect(lo, hi, okAt, iters) {
    // okAt(lo) === true, okAt(hi) === false 가정. 마지막으로 ok인 값 근처를 돌려줌.
    for (var i = 0; i < (iters || 40); i++) {
      var mid = (lo + hi) / 2;
      if (okAt(mid)) lo = mid; else hi = mid;
    }
    return lo;
  }

  function withRent(loc, size, rent) {
    var l = Object.assign({}, loc);
    l.rent = Object.assign({}, loc.rent); l.rent[size] = rent;
    return l;
  }
  function withDemand(loc, cups) { return Object.assign({}, loc, { baseDailyCups: cups }); }

  // 월세가 얼마 아래면 버티는지(goal: 'survive' = 파산 안 함, 'payback' = 설비비 회수)
  function rentThreshold(loc, design, crisis, costs, goal) {
    var ok = function (rent) {
      var s = simulate(withRent(loc, design.size, rent), design, crisis, costs).status;
      return goal === 'payback' ? s === 'payback' : s !== 'bankrupt';
    };
    if (!ok(0)) return null;            // 월세 0원이어도 안 됨
    var HI = 20000000;
    if (ok(HI)) return Infinity;        // 2천만 원이어도 됨
    return Math.floor(bisect(0, HI, ok) / 10000) * 10000;
  }

  // 하루 몇 잔(기준 가격 2,500원 기준 동네 수요)부터 버티는지
  function demandThreshold(loc, design, crisis, costs, goal) {
    var ok = function (cups) {
      var s = simulate(withDemand(loc, cups), design, crisis, costs).status;
      return goal === 'payback' ? s === 'payback' : s !== 'bankrupt';
    };
    var HI = 1000;
    if (!ok(HI)) return null;
    if (ok(0)) return 0;
    return Math.ceil(bisect(HI, 0, ok));  // 높은 쪽이 ok
  }

  // 동네 수요가 바뀌면 1등 설계가 언제 바뀌는지
  function bestDesignFlips(loc, costs, from, to, step, designs) {
    designs = designs || buildDesigns();
    var none = CRISES[0];
    var out = [], prev = null;
    for (var cups = from; cups <= to; cups += step) {
      var l = withDemand(loc, cups);
      var best = null, bestP = -Infinity;
      designs.forEach(function (d) {
        var r = simulate(l, d, none, costs);
        var p = r.status === 'bankrupt' ? -Infinity : r.profit36;
        if (p > bestP) { bestP = p; best = d; }
      });
      var key = best ? best.id : -1;
      if (key !== prev) { out.push({ fromCups: cups, design: best, profit36: bestP }); prev = key; }
    }
    return out;
  }

  /* ---------- 경계선 지도: 월세 × 하루 손님 수 격자 ---------- */
  // 칸 (i, j)의 월세 = rentMax * (i + 0.5) / nx, 손님 = cupsMax * (j + 0.5) / ny (j=0이 손님 적은 쪽)
  function phaseMap(loc, design, crisis, costs, rentMax, cupsMax, nx, ny) {
    var cells = [];
    for (var j = 0; j < ny; j++) {
      var row = [];
      var cups = cupsMax * (j + 0.5) / ny;
      for (var i = 0; i < nx; i++) {
        var rent = rentMax * (i + 0.5) / nx;
        var l = withDemand(withRent(loc, design.size, rent), cups);
        row.push(simulate(l, design, crisis, costs).status);
      }
      cells.push(row);
    }
    return { cells: cells, rentMax: rentMax, cupsMax: cupsMax, nx: nx, ny: ny };
  }

  // 결과판 가로 순서: 가격별로 묶기(가격 → 가게 크기 → 렌탈/구입 → 머신 대수 → 운영 시간 → 메뉴)
  var ORDER_KEYS = ['price', 'size', 'equipment', 'machines', 'hours', 'menu'];
  var ORDER_RANK = {
    size: { small: 0, medium: 1 }, equipment: { rent: 0, buy: 1 },
    hours: { '24h': 0, '06-24': 1, '07-23': 2 }, menu: { basic: 0, extended: 1 }
  };
  function groupOrder(designs) {
    var val = function (d, k) { return ORDER_RANK[k] ? ORDER_RANK[k][d[k]] : d[k]; };
    return designs.slice().sort(function (a, b) {
      for (var i = 0; i < ORDER_KEYS.length; i++) {
        var k = ORDER_KEYS[i], x = val(a, k) - val(b, k);
        if (x) return x;
      }
      return a.id - b.id;
    });
  }

  var api = {
    DAYS_PER_MONTH: DAYS_PER_MONTH, MONTHS: MONTHS,
    DEFAULT_COSTS: DEFAULT_COSTS, LOCATIONS: LOCATIONS, PROFILES: PROFILES, HOURS: HOURS,
    CHOICES: CHOICES, CRISES: CRISES,
    baseCups: baseCups, buildDesigns: buildDesigns, describeDesign: describeDesign, capex: capex, cupsPerDay: cupsPerDay,
    hourlyWeights: hourlyWeights, simulate: simulate, buildGrid: buildGrid, compareRows: compareRows,
    rentThreshold: rentThreshold, demandThreshold: demandThreshold, bestDesignFlips: bestDesignFlips,
    withRent: withRent, withDemand: withDemand, won: won, phaseMap: phaseMap, groupOrder: groupOrder
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CafeEngine = api;
})(typeof window !== 'undefined' ? window : this);
