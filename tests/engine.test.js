// 계산 테스트: 손으로 계산할 수 있는 작은 경우로 엔진을 검사합니다.
// 실행: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../src/engine.js');

const FLAT = new Array(24).fill(1);
const NONE = E.CRISES[0];
const crisis = (id) => E.CRISES.find((c) => c.id === id);

// 계산을 손으로 따라갈 수 있게 단순하게 만든 비용
const SIMPLE = {
  capital: 100000000, cardFeeRate: 0, taxRate: 0, costPerCup: 1000,
  electricity: 200000, electricityPerExtraMachine: 0, nightCloseElecSaving: 0.2,
  cleaning: 0, securityNet: 0, insuranceWater: 0, supplies: 0,
  machineRentMonthly: 500000, repairReserveOwned: 0, breakdownRepairOwned: 0,
  refPrice: 2500, priceElasticity: 1, secondsPerCup: 1, usableCapacity: 1, burstFactor: 1,
  rampUp: [], seasonality: new Array(12).fill(1),
  interiorSmall: 10000000, openingEtc: 0, kioskPrice: 0, coldEquip: 0, cctvInstall: 0
};
const LOC = {
  id: 't', name: '테스트 동네', baseDailyCups: 48, hourly: FLAT,
  rent: { small: 1000000, medium: 1000000 }, deposit: { small: 0, medium: 0 }
};
const BASE = { id: 0, machines: 1, hours: '24h', price: 2500, equipment: 'rent', size: 'small', menu: 'basic' };

test('동네 하루 손님 = 근처 카페 하루 매출 × 무인카페 비율 ÷ 기준 가격', () => {
  assert.equal(E.baseCups({ cafeDailySales: 200000 }, { unmannedRatio: 0.5, refPrice: 2500 }), 40);
  assert.equal(E.baseCups({ cafeDailySales: 200000, baseDailyCups: 12 }, { unmannedRatio: 0.5 }), 12); // 직접 넣은 값 우선
  const loc = { ...LOC, cafeDailySales: 240000 }; delete loc.baseDailyCups;
  const r = E.simulate(loc, BASE, NONE, { ...SIMPLE, unmannedRatio: 0.5 });
  assert.ok(Math.abs(r.months[0].cupsPerDay - 48) < 1e-9);
});

test('시간대 구간 비율을 24시간으로 나눠도 구간 합은 그대로다', () => {
  const p = E.PROFILES.omokCafe;
  const sum = (a, b) => p.slice(a, b).reduce((x, y) => x + y, 0);
  assert.equal(p.length, 24);
  assert.ok(Math.abs(sum(6, 11) - 23.3) < 1e-9);
  assert.ok(Math.abs(sum(17, 21) - 16.5) < 1e-9);
});

test('월 매출·원가·고정비·순이익을 손계산과 같게 낸다', () => {
  const r = E.simulate(LOC, BASE, NONE, SIMPLE);
  const m1 = r.months[0];
  const cups = 48 * 30.4;                       // 1,459.2잔
  assert.ok(Math.abs(m1.cupsPerDay - 48) < 1e-9);
  assert.ok(Math.abs(m1.revenue - cups * 2500) < 1e-6);   // 3,648,000
  assert.ok(Math.abs(m1.varCost - cups * 1000) < 1e-6);   // 1,459,200
  assert.equal(m1.fixed, 1000000 + 200000 + 500000);       // 1,700,000
  assert.ok(Math.abs(m1.net - 488800) < 1e-6);
});

test('밤에 닫으면 닫힌 시간 손님은 사라지고 전기료는 20% 준다', () => {
  const r = E.simulate(LOC, { ...BASE, hours: '07-23' }, NONE, SIMPLE);
  assert.ok(Math.abs(r.months[0].cupsPerDay - 32) < 1e-9); // 24시간 중 16시간
  assert.ok(Math.abs(r.months[0].elec - 160000) < 1e-9);
});

test('머신이 소화 못 하는 손님은 놓친다(병목)', () => {
  const slow = { ...SIMPLE, secondsPerCup: 3600 };          // 머신 1대 = 시간당 1잔
  const one = E.simulate(LOC, BASE, NONE, slow).months[0];
  assert.ok(Math.abs(one.cupsPerDay - 24) < 1e-9);          // 시간당 2명 중 1명만
  assert.ok(Math.abs(one.lostQueuePerDay - 24) < 1e-9);
  const two = E.simulate(LOC, { ...BASE, machines: 2 }, NONE, slow).months[0];
  assert.ok(Math.abs(two.cupsPerDay - 48) < 1e-9);
});

test('가격을 올리면 손님이 줄어든다(탄력성 1이면 가격 2배 = 손님 절반)', () => {
  const r = E.simulate(LOC, { ...BASE, price: 5000 }, NONE, SIMPLE).months[0];
  assert.ok(Math.abs(r.cupsPerDay - 24) < 1e-9);
});

test('돈이 바닥나는 달을 정확히 찾는다', () => {
  // 시작 현금 100만 원, 매달 -40만 원 → 3번째 달에 -20만 원
  const loc = { ...LOC, baseDailyCups: 0 };
  const costs = { ...SIMPLE, electricity: 0, machineRentMonthly: 0, capital: 10000000 + 1000000 };
  const l2 = { ...loc, rent: { small: 400000, medium: 400000 } };
  const r = E.simulate(l2, BASE, NONE, costs);
  assert.equal(r.initialCash, 1000000);
  assert.equal(r.bankruptMonth, 3);
  assert.equal(r.status, 'bankrupt');
});

test('보증금+설비가 자기 자금보다 크면 0번째 달 파산', () => {
  const r = E.simulate({ ...LOC, deposit: { small: 95000000, medium: 0 } }, BASE, NONE, SIMPLE);
  assert.equal(r.bankruptMonth, 0);
  assert.match(r.reason, /시작부터 자금 부족/);
});

test('설비비를 회수하는 달을 정확히 찾는다', () => {
  // 설비비 1,000만 원, 월 순이익 488,800원 → 21번째 달(20.46…을 올림)
  const r = E.simulate(LOC, BASE, NONE, SIMPLE);
  assert.equal(r.capex, 10000000);
  assert.equal(r.paybackMonth, Math.ceil(10000000 / 488800));
  assert.equal(r.status, 'payback');
});

test('위기: 입점은 7번째 달부터 손님 -25%, 월세 인상은 13번째 달부터 +5%', () => {
  const f = E.simulate(LOC, BASE, crisis('franchise'), SIMPLE);
  assert.ok(Math.abs(f.months[5].cupsPerDay - 48) < 1e-9);
  assert.ok(Math.abs(f.months[6].cupsPerDay - 36) < 1e-9);
  const u = E.simulate(LOC, BASE, crisis('rentUp'), SIMPLE);
  assert.equal(u.months[11].rent, 1000000);
  assert.ok(Math.abs(u.months[12].rent - 1050000) < 1e-6);
  assert.ok(Math.abs(u.months[24].rent - 1102500) < 1e-6);
});

test('위기: 머신 고장 — 렌탈은 3일, 구입은 7일 멈추고 수리비가 든다', () => {
  const rent = E.simulate(LOC, BASE, crisis('breakdown'), SIMPLE).months[3];
  assert.ok(Math.abs(rent.cupsPerDay * 30.4 - 48 * 27.4) < 1e-6);
  const buy = E.simulate(LOC, { ...BASE, equipment: 'buy' }, crisis('breakdown'), { ...SIMPLE, breakdownRepairOwned: 800000 }).months[3];
  assert.ok(Math.abs(buy.cupsPerDay * 30.4 - 48 * 23.4) < 1e-6);
  assert.equal(buy.oneOff, 800000);
  // 머신 2대면 1대만 멈추니 매출이 유지된다(용량이 넉넉할 때)
  const two = E.simulate(LOC, { ...BASE, machines: 2 }, crisis('breakdown'), SIMPLE).months[3];
  assert.ok(Math.abs(two.cupsPerDay - 48) < 1e-9);
});

test('위기: 도난은 밤에 닫으면 40% 줄어든다', () => {
  const open24 = E.simulate(LOC, BASE, crisis('theft'), SIMPLE).months[2];
  const closed = E.simulate(LOC, { ...BASE, hours: '07-23' }, crisis('theft'), SIMPLE).months[2];
  assert.equal(open24.oneOff, 300000);
  assert.ok(Math.abs(closed.oneOff - 180000) < 1e-9);
});

test('결과판은 설계 240개 × 위기 20개이고, 칸 숫자는 한 칸 계산과 똑같다', () => {
  const loc = E.LOCATIONS[0];
  const g = E.buildGrid(loc);
  assert.equal(g.rows.length, 240);
  assert.equal(g.crises.length, 20);
  for (const ri of [0, 57, 119, 239]) {
    const row = g.rows[ri];
    for (const ci of [0, 7, 19]) {
      const r = E.simulate(loc, row.design, g.crises[ci]);
      assert.equal(row.cells[ci].status, r.status);
      assert.equal(row.cells[ci].avgNet, r.avgNet);
    }
  }
});

test('같은 입력이면 언제나 같은 결과(결정론)', () => {
  const a = E.buildGrid(E.LOCATIONS[1]);
  const b = E.buildGrid(E.LOCATIONS[1]);
  assert.deepEqual(a.rows.map((r) => [r.design.id, r.survived, r.meanProfit]), b.rows.map((r) => [r.design.id, r.survived, r.meanProfit]));
});

test('경계선: 찾은 월세에선 버티고, 조금 더 올리면 무너진다', () => {
  const loc = E.LOCATIONS[0];
  const d = E.buildDesigns().find((x) => x.machines === 1 && x.hours === '24h' && x.price === 2500 && x.equipment === 'rent' && x.size === 'small' && x.menu === 'basic');
  const t = E.rentThreshold(loc, d, NONE);
  assert.notEqual(E.simulate(E.withRent(loc, 'small', t), d, NONE).status, 'bankrupt');
  assert.equal(E.simulate(E.withRent(loc, 'small', t + 20000), d, NONE).status, 'bankrupt');
  const n = E.demandThreshold(loc, d, NONE);
  assert.notEqual(E.simulate(E.withDemand(loc, n), d, NONE).status, 'bankrupt');
  assert.equal(E.simulate(E.withDemand(loc, n - 1), d, NONE).status, 'bankrupt');
});

test('세 동네 기본값 결과가 저장된 기대값과 같다(기본값을 바꾸면 이 파일도 같이 바꿀 것)', () => {
  const expected = JSON.parse(fs.readFileSync(path.join(__dirname, 'expected-summary.json'), 'utf8'));
  assert.deepEqual(require('../scripts/summary.js').summarize(), expected);
});

test('경계선 지도의 칸은 그 월세·손님 수로 한 칸 계산한 결과와 같다', () => {
  const loc = E.LOCATIONS[2];
  const d = E.buildDesigns()[17];
  const cr = E.CRISES[5];
  const map = E.phaseMap(loc, d, cr, null, 3000000, 120, 12, 8);
  assert.equal(map.cells.length, 8);
  assert.equal(map.cells[0].length, 12);
  for (const [i, j] of [[0, 0], [11, 7], [5, 3], [2, 6]]) {
    const rent = 3000000 * (i + 0.5) / 12, cups = 120 * (j + 0.5) / 8;
    const r = E.simulate(E.withDemand(E.withRent(loc, d.size, rent), cups), d, cr);
    assert.equal(map.cells[j][i], r.status);
  }
});

test('가격별 묶음 순서는 240개 설계를 빠짐없이 한 번씩 담는다', () => {
  const o = E.groupOrder(E.buildDesigns());
  assert.equal(o.length, 240);
  assert.equal(new Set(o.map((d) => d.id)).size, 240);
  assert.equal(o[0].price, 2000);
  assert.equal(o[239].price, 4000);
});
