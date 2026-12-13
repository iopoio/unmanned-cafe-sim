// 세 동네 기본값으로 결과판을 만들고 요약을 냅니다.
// node scripts/summary.js          → 요약 출력
// node scripts/summary.js --write  → tests/expected-summary.json 갱신
const path = require('node:path');
const fs = require('node:fs');
const E = require('../src/engine.js');

function baseDesign() {
  return E.buildDesigns().find((x) => x.machines === 1 && x.hours === '24h' && x.price === 2500 && x.equipment === 'rent' && x.size === 'small' && x.menu === 'basic');
}

function summarize() {
  const base = baseDesign();
  return E.LOCATIONS.map((loc) => {
    const g = E.buildGrid(loc);
    const count = { bankrupt: 0, survive: 0, payback: 0 };
    g.rows.forEach((r) => r.cells.forEach((c) => count[c.status]++));
    const perCrisis = g.crises.map((cr, ci) => ({ crisis: cr.id, bankrupt: g.rows.filter((r) => r.cells[ci].status === 'bankrupt').length }));
    const b = E.simulate(loc, base, E.CRISES[0]);
    return {
      location: loc.id,
      cells: count,
      bestDesign: E.describeDesign(g.rows[0].design),
      bestSurvived: g.rows[0].survived,
      baseDesign: { status: b.status, paybackMonth: b.paybackMonth, avgNet: Math.round(b.avgNet) },
      baseRentSurvive: E.rentThreshold(loc, base, E.CRISES[0]),
      baseRentPayback: E.rentThreshold(loc, base, E.CRISES[0], null, 'payback'),
      baseCupsSurvive: E.demandThreshold(loc, base, E.CRISES[0]),
      baseCupsPayback: E.demandThreshold(loc, base, E.CRISES[0], null, 'payback'),
      baseWorstCrisis: E.CRISES.map((cr) => ({ id: cr.id, r: E.simulate(loc, base, cr) }))
        .filter((x) => x.r.status === 'bankrupt').map((x) => x.id + '@' + x.r.bankruptMonth),
      crisisMostBankrupt: perCrisis.slice(1, 12).sort((a, b) => b.bankrupt - a.bankrupt).slice(0, 3).map((x) => x.crisis)
    };
  });
}

module.exports = { summarize };
if (require.main === module) {
  const s = summarize();
  if (process.argv.includes('--write')) {
    fs.writeFileSync(path.join(__dirname, '..', 'tests', 'expected-summary.json'), JSON.stringify(s, null, 2) + '\n');
  }
  console.log(JSON.stringify(s, null, 2));
}
