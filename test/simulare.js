// Rulează jocul fără interfață, cu un jucător automat simplu. node test/simulare.js [seed] [ani]
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = path.join(__dirname, '..', 'src');
for (const f of JSON.parse(fs.readFileSync(path.join(src, 'ordine.json')))) vm.runInThisContext(fs.readFileSync(path.join(src, f), 'utf8'), { filename: f });
const J = globalThis.J;
const seed = +(process.argv[2] || 1), ani = +(process.argv[3] || 131);
J.nouJoc({ seed, numeFamilie: 'Test' });
const S = () => J.S;
function jucator() {
  const s = S();
  // seamănă ce se poate pe parcelele goale: cea mai profitabilă cultură anuală posibilă
  for (const p of s.parcele) {
    if (p.cultura || p.inghetat) continue;
    let best = null, bv = 0;
    for (const c of J.date.culturi) {
      if (c.perena || !J.culturi.disponibila(c) || !J.culturi.poateSemana(c, s.luna)) continue;
      if (c.cat === 'legume' && p.ha > 2) continue;
      const v = J.culturi.estimare(p, c.id) * J.comert.pret(c.bun, 'sat', 'vinde') - c.munca * p.ha * J.bani.zi() - J.culturi.costSemanat(c, p);
      if (v > bv) { bv = v; best = c; }
    }
    if (best) J.culturi.seamana(p.id, best.id);
  }
  // contracte: acceptă ce poate livra și livrează
  for (const c of J.contracte.oferte().slice()) if (J.stoc(c.bun) >= c.cant) J.contracte.accepta(c.id, 0.1);
  for (const c of J.contracte.active().slice()) if (J.contracte.poateLivra(c)) J.contracte.livreaza(c.id);
  if (s.luna === 9) {
    if (J.animale.nrPui()) J.animale.vindeTotiPuii();
    const piata = J.comert.deschisa('port') ? 'port' : J.comert.deschisa('oras') ? 'oras' : 'sat';
    J.comert.vindeSurplus(piata);
    // cumpără pământ cu 60% din bani
    if (J.teren.deschisa(s.regiuneAcasa)) {
      const ha = Math.floor(s.bani * 0.6 / (J.teren.pretHa(s.regiuneAcasa) * 1.05));
      if (ha >= 1) J.teren.cumpara(s.regiuneAcasa, ha);
    }
    if (J.teren.haProprii() >= 10 && s.cladiri.length < 2 && J.ateliere.poate(J.date.cladire.lactarie) == null) J.ateliere.construieste('lactarie');
    if (J.progres.permis("angajati") && s.munca.zilieri > 30) J.familie.angajeaza(Math.floor(s.munca.zilieri / 44));
    for (const u of J.date.unelte) if (!J.tehno.poate(u) && J.tehno.cost(u) < s.bani * 0.3) J.tehno.cumpara(u.id);
    // utilaje pe epoci, reparații, investiții, funcții în familie
    for (const e of J.date.echipamente) if (!J.echip.poate(e) && J.echip.cost(e) < s.bani * 0.3) J.echip.cumpara(e.id);
    for (const sl of Object.keys(J.echip.SLOTURI)) if (s.echip[sl].stare < 40) J.echip.repara(sl);
    for (const x of J.reputatie.COMUNITATE) if (!J.reputatie.poateInvesti(x) && J.reputatie.costInvestitie(x) < s.bani * 0.1) J.reputatie.investeste(x.id);
    for (const p of J.lume.proiecte()) if (!p.facut && p.cost < s.bani * 0.1) J.lume.construiesteDrum(p.oras);
    if (!J.trasaturi.persoana('negustor')) { const m = s.familie.find(x => J.trasaturi.activ(x) && x.id !== s.capFamilie); if (m) J.trasaturi.seteazaFunctie(m.id, 'negustor'); }
  }
}
let n = 0, err = null;
try {
  while (!S().terminat && n < ani * 12) {
    while (S().inAsteptare.length) J.istorie.alege(0);
    jucator();
    J.tura(); n++;
    const s = S();
    for (const k of ['bani', 'depozit', 'datorie', 'aur', 'actiuni']) if (!isFinite(s[k])) throw new Error(`${k} = ${s[k]} la ${s.an}-${s.luna}`);
    for (const [b, q] of Object.entries(s.stoc)) if (!isFinite(q) || q < -1e-6) throw new Error(`stoc ${b} = ${q} la ${s.an}`);
    if (process.env.AN && (process.env.LUNAR ? s.an === +process.env.AN : (s.luna === 0 && Math.abs(s.an - +process.env.AN) <= 3))) console.log(s.an, s.luna, "bani", J.fmt(s.bani), "idx", J.fmt(J.bani.indice()), JSON.stringify(Object.fromEntries(Object.entries((process.env.LUNAR ? s.contLunaTrecuta : s.contAnTrecut).venituri).map(([k,v])=>[k,Math.round(v)]))), JSON.stringify(Object.fromEntries(Object.entries((process.env.LUNAR ? s.contLunaTrecuta : s.contAnTrecut).cheltuieli).map(([k,v])=>[k,Math.round(v)]))));
    if (s.luna === 0 && s.an % 10 === 0) console.log(s.an, 'inf', s.influenta, 'onest', J.fmt(s.onestitate, 0), 'prest', J.fmt(s.prestigiu, 0), 'echip', Object.values(s.echip).map(e => e.id).join('/'), 'contracte', s.contracte.livrate + '/' + s.contracte.rupte);
    if (s.luna === 0 && s.an % 10 === 0) console.log(s.an, 'rang', s.rang, 'ha', J.fmt(J.teren.haTotal()), 'bani', J.fmtBani(s.bani), 'avere reală', J.fmt(J.progres.avereReala()), 'familie', s.familie.length, 'animale UVM', J.fmt(J.animale.uvm()));
  }
} catch (e) { err = e; }
const s = S();
console.log('Rivali:', J.rivali.clasament().map(x => `${x.nume} ${J.fmt(x.avere, 0)} (${J.fmt(x.ha, 0)} ha)`).join('; '));
console.log('Arbore:', s.arbore.length, 'persoane plecate/decedate; transporturi', s.transporturi.length, '; orase', JSON.stringify(Object.fromEntries(Object.keys(s.orase).map(n => [n, J.lume.nivelOras(n)]))));
console.log('Final:', s.an, s.luna, 'terminat', s.terminat, s.motivFinal || '', 'rangMax', s.rangMax, 'scor', J.progres.scor());
console.log(s.jurnal.slice(0, 12).map(x => `${x.an}/${x.luna + 1} ${x.text}`).join('\n'));
if (err) { console.error('EROARE', err); process.exit(1); }
