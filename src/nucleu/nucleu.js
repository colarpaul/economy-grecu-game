// nucleu/ — starea jocului, salvare, mesaje între bucăți, utilitare.
(function () {
  'use strict';
  const J = (globalThis.J = globalThis.J || {});
  J.VERSIUNE = 1;
  J.date = J.date || {};
  J.sisteme = [];

  // Fiecare bucată se înregistrează cu: id, ordine, init(S, opt), lunar(S), dupaLuna(S)
  J.inregistreaza = function (s) {
    J.sisteme.push(s);
    J.sisteme.sort((a, b) => a.ordine - b.ordine);
  };

  // ---- mesaje între bucăți ----
  const asc = {};
  J.on = (ev, fn) => { (asc[ev] = asc[ev] || []).push(fn); };
  J.emit = (ev, ...a) => { (asc[ev] || []).forEach(f => f(...a)); };

  // ---- aleator cu sămânță (mulberry32), salvat în stare ----
  J.rng = function () {
    let s = (J.S.seed = (J.S.seed + 0x6D2B79F5) | 0);
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  J.rand = (a, b) => a + (b - a) * J.rng();
  J.sansa = p => J.rng() < p;
  J.alege = arr => arr[Math.floor(J.rng() * arr.length)];
  J.clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // timpul ca an zecimal: ianuarie 1900 = 1900.0
  J.t = () => J.S.an + J.S.luna / 12;

  // Tabel [[t, valoare], ...]. Două intrări cu același t = salt (reformă).
  // Interpolare logaritmică (pentru prețuri) sau liniară.
  J.tabel = function (tab, t, liniar) {
    if (t <= tab[0][0]) return tab[0][1];
    const n = tab.length;
    if (t >= tab[n - 1][0]) return tab[n - 1][1];
    let i = 0;
    while (i < n - 1 && tab[i + 1][0] <= t) i++;
    const a = tab[i], b = tab[i + 1];
    if (b[0] === a[0]) return b[1];
    const f = (t - a[0]) / (b[0] - a[0]);
    if (liniar || a[1] <= 0 || b[1] <= 0) return a[1] + (b[1] - a[1]) * f;
    return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * f);
  };

  // ---- jurnal ----
  J.log = function (text, tip) {
    J.S.jurnal.unshift({ an: J.S.an, luna: J.S.luna, text, tip: tip || 'info' });
    if (J.S.jurnal.length > 500) J.S.jurnal.length = 500;
  };

  // ---- formatare ----
  J.fmt = function (n, zec) {
    if (n === undefined || n === null || isNaN(n)) return '–';
    const a = Math.abs(n);
    if (zec === undefined) zec = a >= 100 ? 0 : a >= 10 ? 1 : 2;
    return n.toLocaleString('ro-RO', { minimumFractionDigits: 0, maximumFractionDigits: zec });
  };
  J.fmtBani = n => J.fmt(n, Math.abs(n) >= 1000 ? 0 : 2) + ' lei';

  // ---- stocuri ----
  J.stoc = b => J.S.stoc[b] || 0;
  J.adaugaStoc = function (b, q) {
    if (!q) return;
    J.S.stoc[b] = (J.S.stoc[b] || 0) + q;
    if (J.S.stoc[b] < 1e-9) delete J.S.stoc[b];
  };
  J.scoateStoc = function (b, q) {
    const ia = Math.min(J.stoc(b), q);
    J.adaugaStoc(b, -ia);
    return ia;
  };

  // ---- contabilitate ----
  function cont() { return { venituri: {}, cheltuieli: {} }; }
  J.venit = function (cat, suma) {
    if (!(suma > 0)) return;
    J.S.bani += suma;
    J.S.contLuna.venituri[cat] = (J.S.contLuna.venituri[cat] || 0) + suma;
    J.S.contAn.venituri[cat] = (J.S.contAn.venituri[cat] || 0) + suma;
  };
  J.cheltuie = function (cat, suma) {
    if (!(suma > 0)) return;
    J.S.bani -= suma;
    J.S.contLuna.cheltuieli[cat] = (J.S.contLuna.cheltuieli[cat] || 0) + suma;
    J.S.contAn.cheltuieli[cat] = (J.S.contAn.cheltuieli[cat] || 0) + suma;
  };
  J.poatePlati = suma => J.S.bani >= suma;

  // ---- efecte temporare: {tip, mult, panaLa (an zecimal), regiuni?} ----
  J.adaugaEfect = function (tip, mult, luni, extra) {
    J.S.efecte.push(Object.assign({ tip, mult, panaLa: J.t() + luni / 12 }, extra || {}));
  };
  J.efect = function (tip, regiune) {
    let m = 1;
    for (const e of J.S.efecte) {
      if (e.tip !== tip) continue;
      if (regiune && e.regiuni && !e.regiuni.includes(regiune)) continue;
      m *= e.mult;
    }
    return m;
  };

  // ---- joc nou / tură ----
  J.nouJoc = function (opt) {
    opt = opt || {};
    J.S = {
      versiune: J.VERSIUNE,
      seed: opt.seed != null ? opt.seed | 0 : (Date.now() & 0x7fffffff),
      an: 1900, luna: 0,
      bani: 0, stoc: {},
      jurnal: [], efecte: [], inAsteptare: [],
      contLuna: cont(), contLunaTrecuta: cont(), contAn: cont(), contAnTrecut: cont(),
      setari: { zilieri: true, hranaAuto: true, cresteEfectiv: true, muncaLaAltii: true, gunoiAuto: true },
      regim: 'liber',
      terminat: false,
      numeFamilie: opt.numeFamilie || 'Popescu',
    };
    for (const s of J.sisteme) if (s.init) s.init(J.S, opt);
    J.log(`Ianuarie 1900. Familia ${J.S.numeFamilie} începe cu 3 ha, câteva animale și 60 de lei.`, 'mare');
    J.emit('schimbare');
  };

  J.tura = function () {
    const S = J.S;
    if (!S || S.terminat || S.inAsteptare.length) return false;
    S.contLuna = cont();
    for (const s of J.sisteme) if (s.lunar) s.lunar(S);
    S.contLunaTrecuta = S.contLuna;
    // avansează luna
    S.luna++;
    if (S.luna > 11) {
      S.luna = 0; S.an++;
      S.contAnTrecut = S.contAn; S.contAn = cont();
    }
    S.efecte = S.efecte.filter(e => e.panaLa > J.t() + 1e-6);
    for (const s of J.sisteme) if (s.laInceputLuna) s.laInceputLuna(S);
    if (S.an > 2030 || (S.an === 2030 && S.luna === 11 && S.final)) S.terminat = true;
    J.emit('schimbare');
    return true;
  };

  // ---- salvare ----
  const CHEIE = 'joc1900_salvare';
  J.salveaza = function () {
    try { localStorage.setItem(CHEIE, JSON.stringify(J.S)); return true; } catch (e) { return false; }
  };
  J.areSalvare = () => { try { return !!localStorage.getItem(CHEIE); } catch (e) { return false; } };
  J.incarca = function () {
    try {
      const s = JSON.parse(localStorage.getItem(CHEIE));
      if (!s || s.versiune !== J.VERSIUNE) return false;
      J.incarcaObiect(s);
      return true;
    } catch (e) { return false; }
  };
  // salvările vechi primesc câmpurile noi (fiecare bucată își completează partea ei)
  J.migreaza = function (S) {
    for (const s of J.sisteme) if (s.migreaza) s.migreaza(S);
  };
  J.incarcaObiect = function (s) {
    J.S = s;
    J.migreaza(s);
    J.emit('schimbare');
  };
  J.stergeSalvare = () => { try { localStorage.removeItem(CHEIE); } catch (e) { /* */ } };
})();
