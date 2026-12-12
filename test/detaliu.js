const fs = require('fs'), path = require('path'), vm = require('vm');
const src = path.join(__dirname, '..', 'src');
for (const f of JSON.parse(fs.readFileSync(path.join(src, 'ordine.json')))) vm.runInThisContext(fs.readFileSync(path.join(src, f), 'utf8'), { filename: f });
const J = globalThis.J;
J.nouJoc({ seed: 1 });
const luni = +(process.argv[2] || 24);
for (let i = 0; i < luni; i++) {
  while (J.S.inAsteptare.length) J.istorie.alege(0);
  const s = J.S;
  if (s.luna === 3) { J.culturi.seamana(2, 'porumb'); J.culturi.seamana(3, 'fasole'); }
  if (s.luna === 9) { J.culturi.seamana(1, 'grau'); J.comert.vindeSurplus('sat'); }
  J.tura();
  const c = J.S.contLunaTrecuta, f = o => Object.entries(o).map(([k, v]) => k + ':' + J.fmt(v)).join(' ');
  console.log(`${s.an}/${s.luna} bani ${J.fmt(s.bani)} dat ${J.fmt(s.datorie)} | V ${f(c.venituri)} | C ${f(c.cheltuieli)} | munca ${J.fmt(s.munca.disponibil)}/${J.fmt(s.munca.necesar)} | stoc ${Object.entries(s.stoc).map(([b, q]) => b + ':' + J.fmt(q)).join(' ')}`);
}
