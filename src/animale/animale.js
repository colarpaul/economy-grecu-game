// animale/ — specii, rase, hrană, adăpost, produse, înmulțire.
// Date pe cap de animal și an. Prețuri în lei 1900.
(function () {
  'use strict';
  const J = globalThis.J;

  // uvm: unități vită mare (loc în grajd). fan: t/an mâncat iarna (nov–mar). grau: {bun: t/an} tot anul.
  // tractiune: ha arate pe lună. produse: {bun: cantitate/an}. pui: pui/cap/an (o parte rămân, restul se vând).
  // Coeficienți UVM după APIA (vacă 1, cal 0,8, porc 0,3, oaie 0,15, pasăre 0,014). su: t substanță uscată pe an,
  // haRef: hectare de pășune + arabil pe cap și an (APIA 2024, Agrimanet 2024) — pentru calculatorul de furaje.
  const SPECII = [
    { id: 'boi', nume: 'Boi', uvm: 1, fan: 1.8, graunte: { porumb: 0.1 }, munca: 6, tractiune: 4, produse: { gunoi: 6 }, pui: 0, mort: 0.03, su: [5.5, 6.0], haRef: [1.5, 2.2] },
    { id: 'vaci', nume: 'Vaci', uvm: 1, fan: 1.8, graunte: { porumb: 0.1 }, munca: 12, produse: { lapte: 0.8, gunoi: 6, piei: 0.2 }, pui: 0.7, mort: 0.03, su: [6.0, 6.0], haRef: [1.5, 2.2] },
    { id: 'bivoli', nume: 'Bivoli', uvm: 1, fan: 1.8, graunte: { porumb: 0.05 }, munca: 10, tractiune: 4, produse: { lapte: 0.9, gunoi: 6 }, pui: 0.5, mort: 0.03, su: [6.0, 6.5], haRef: [1.5, 2.2] },
    { id: 'cai', nume: 'Cai', uvm: 0.8, fan: 1.6, graunte: { ovaz: 0.6 }, munca: 10, tractiune: 5, produse: { gunoi: 5 }, pui: 0.4, mort: 0.03, su: [4.5, 5.0], haRef: [1.2, 1.6] },
    { id: 'magari', nume: 'Măgari și catâri', uvm: 0.5, fan: 1, graunte: {}, munca: 3, tractiune: 1.5, produse: { gunoi: 2 }, pui: 0.3, mort: 0.03, su: [2.5, 3.0], haRef: [0.7, 1.0] },
    { id: 'oi', nume: 'Oi', uvm: 0.15, fan: 0.25, graunte: {}, munca: 1.5, produse: { lapte: 0.05, lana: 0.002, piei: 0.3, gunoi: 0.8 }, pui: 1.0, mort: 0.05, su: [0.9, 1.1], haRef: [0.2, 0.3] },
    { id: 'capre', nume: 'Capre', uvm: 0.15, fan: 0.25, graunte: {}, munca: 1.5, produse: { lapte: 0.15, gunoi: 0.8 }, pui: 1.2, mort: 0.05, su: [0.9, 1.1], haRef: [0.2, 0.3] },
    { id: 'porci', nume: 'Porci', uvm: 0.3, fan: 0, graunte: { porumb: 0.4 }, munca: 3, produse: { carne: 0.08, gunoi: 1.5 }, pui: 1.2, mort: 0.06, su: [0.8, 1.0], haRef: [0.25, 0.35] },
    { id: 'gaini', nume: 'Găini', uvm: 0.014, fan: 0, graunte: { porumb: 0.03 }, munca: 0.3, produse: { oua: 0.08, carne: 0.0015 }, pui: 3, mort: 0.15, su: [0.04, 0.045], haRef: [0.012, 0.012] },
    { id: 'gaste', nume: 'Gâște', uvm: 0.014, fan: 0, graunte: { porumb: 0.04 }, munca: 0.4, produse: { carne: 0.004, pene: 0.0003 }, pui: 3, mort: 0.12, su: [0.05, 0.06], haRef: [0.015, 0.015] },
    { id: 'rate', nume: 'Rațe', uvm: 0.014, fan: 0, graunte: { porumb: 0.035 }, munca: 0.4, produse: { carne: 0.0025, oua: 0.05 }, pui: 3, mort: 0.12, su: [0.045, 0.05], haRef: [0.013, 0.013] },
    { id: 'curci', nume: 'Curci', uvm: 0.014, fan: 0, graunte: { porumb: 0.05 }, munca: 0.5, produse: { carne: 0.006 }, pui: 3, mort: 0.12, su: [0.06, 0.07], haRef: [0.016, 0.016] },
    { id: 'albine', nume: 'Albine (stupi)', uvm: 0, fan: 0, graunte: {}, munca: 2, produse: { miere: 0.012, ceara: 0.001 }, pui: 0.3, mort: 0.08, su: [0, 0], haRef: [0, 0] },
    { id: 'iepuri', nume: 'Iepuri', uvm: 0.01, fan: 0.05, graunte: {}, munca: 0.3, produse: { carne: 0.006, piei: 2 }, pui: 6, mort: 0.15, su: [0.1, 0.12], haRef: [0.02, 0.03] },
  ];
  // rasele: mult = productivitate față de rasa locală; pret în lei 1900
  const RASE = [
    { id: 'boi_sura', specie: 'boi', nume: 'Sură de stepă', an: 1900, pret: 150, mult: 1 },
    { id: 'vaci_sura', specie: 'vaci', nume: 'Sură de stepă', an: 1900, pret: 120, mult: 1 },
    { id: 'vaci_simmental', specie: 'vaci', nume: 'Simmental (Bălțată românească)', an: 1905, pret: 260, mult: 2.4 },
    { id: 'vaci_schwyz', specie: 'vaci', nume: 'Schwyz (Brună)', an: 1910, pret: 280, mult: 2.6 },
    { id: 'vaci_holstein', specie: 'vaci', nume: 'Holstein (Bălțată cu negru)', an: 1965, pret: 450, mult: 5 },
    { id: 'bivoli_ro', specie: 'bivoli', nume: 'Bivol românesc', an: 1900, pret: 140, mult: 1 },
    { id: 'cai_munte', specie: 'cai', nume: 'Cal de munte (Hucul)', an: 1900, pret: 160, mult: 0.9 },
    { id: 'cai_campie', specie: 'cai', nume: 'Cal de câmpie', an: 1900, pret: 200, mult: 1 },
    { id: 'cai_rasa', specie: 'cai', nume: 'Cal de rasă (Nonius, Ghidran)', an: 1900, pret: 600, mult: 1.3 },
    { id: 'magari_loc', specie: 'magari', nume: 'Măgar local', an: 1900, pret: 50, mult: 1 },
    { id: 'oi_turcana', specie: 'oi', nume: 'Țurcană', an: 1900, pret: 12, mult: 1 },
    { id: 'oi_tigaie', specie: 'oi', nume: 'Țigaie', an: 1900, pret: 14, mult: 1.2 },
    { id: 'oi_merinos', specie: 'oi', nume: 'Merinos', an: 1905, pret: 30, mult: 2 },
    { id: 'capre_carp', specie: 'capre', nume: 'Carpatină', an: 1900, pret: 10, mult: 1 },
    { id: 'porci_stocli', specie: 'porci', nume: 'Stocli', an: 1900, pret: 25, mult: 0.9 },
    { id: 'porci_mangalita', specie: 'porci', nume: 'Mangalița', an: 1900, pret: 30, mult: 1 },
    { id: 'porci_bazna', specie: 'porci', nume: 'Bazna', an: 1920, pret: 40, mult: 1.4 },
    { id: 'porci_marele_alb', specie: 'porci', nume: 'Marele Alb', an: 1960, pret: 60, mult: 2 },
    { id: 'gaini_loc', specie: 'gaini', nume: 'Găină de curte', an: 1900, pret: 2, mult: 1 },
    { id: 'gaini_leghorn', specie: 'gaini', nume: 'Leghorn', an: 1930, pret: 4, mult: 2.5 },
    { id: 'gaste_loc', specie: 'gaste', nume: 'Gâscă de curte', an: 1900, pret: 4, mult: 1 },
    { id: 'rate_loc', specie: 'rate', nume: 'Rață de curte', an: 1900, pret: 3, mult: 1 },
    { id: 'curci_loc', specie: 'curci', nume: 'Curcă', an: 1900, pret: 5, mult: 1 },
    { id: 'albine_carp', specie: 'albine', nume: 'Albina carpatină', an: 1900, pret: 15, mult: 1 },
    { id: 'iepuri_loc', specie: 'iepuri', nume: 'Iepure de casă', an: 1900, pret: 1, mult: 1 },
  ];
  J.date.specii = SPECII; J.date.specie = Object.fromEntries(SPECII.map(s => [s.id, s]));
  J.date.rase = RASE; J.date.rasa = Object.fromEntries(RASE.map(r => [r.id, r]));

  const A = (J.animale = {
    pretRasa: id => J.nom(J.date.rasa[id].pret) * J.bani.agriReal() * (J.S.regim === 'comunist' ? 1.5 : 1),
    numar: specie => Object.entries(J.S.animale).filter(([r]) => J.date.rasa[r].specie === specie).reduce((s, [, n]) => s + n, 0),
    uvm: () => Object.entries(J.S.animale).reduce((s, [r, n]) => s + J.date.specie[J.date.rasa[r].specie].uvm * n, 0),
    tractiuneAnimale() {
      let t = 0;
      for (const [r, n] of Object.entries(J.S.animale)) t += (J.date.specie[J.date.rasa[r].specie].tractiune || 0) * n;
      return t;
    },
    tractiune: () => A.tractiuneAnimale() + J.tehno.tractiune(),
    valoare: () => Object.entries(J.S.animale).reduce((s, [r, n]) => s + A.pretRasa(r) * n * 0.8, 0) +
      Object.entries(A.tineret()).reduce((s, [r, n]) => s + A.pretPui(r) * n, 0),
    // puii și vițeii care așteaptă: nu se vând singuri, îi vinde jucătorul
    tineret: () => J.S.tineret || (J.S.tineret = {}),
    nrPui: () => Object.values(A.tineret()).reduce((s, n) => s + n, 0),
    pretPui: r => A.pretRasa(r) * 0.3,
    vindePui(rasa, n) {
      const T = A.tineret();
      n = Math.min(Math.floor(+n), T[rasa] || 0);
      if (!(n > 0)) return 'Alege câți pui vinzi.';
      const s = A.pretPui(rasa) * n;
      J.venit('Pui și viței vânduți', s);
      T[rasa] -= n;
      if (!T[rasa]) delete T[rasa];
      return `Ai încasat ${J.fmtBani(s)}.`;
    },
    vindeTotiPuii() {
      let s = 0;
      for (const [r, n] of Object.entries(A.tineret())) { s += A.pretPui(r) * n; delete J.S.tineret[r]; }
      if (!s) return 'Nu ai pui de vânzare.';
      J.venit('Pui și viței vânduți', s);
      return `Ai încasat ${J.fmtBani(s)}.`;
    },
    limitaComunism: { vaci: 2, porci: 3, oi: 10, capre: 4, gaini: 40, gaste: 10, rate: 10, curci: 10, albine: 20, iepuri: 20, boi: 0, bivoli: 0, cai: 0, magari: 1 },
    cumpara(rasa, n) {
      n = Math.floor(+n);
      const r = J.date.rasa[rasa];
      if (!r || !(n > 0)) return 'Alege câte animale.';
      if (J.t() < r.an) return `Rasa ${r.nume} apare din ${r.an}.`;
      const sp = J.date.specie[r.specie];
      if (J.S.regim === 'comunist' && A.numar(r.specie) + n > A.limitaComunism[r.specie]) return 'În comunism ai voie doar cu puține animale pe lângă casă.';
      if (A.uvm() + sp.uvm * n > J.S.adapost + 1e-9) return 'Nu mai e loc în grajd. Construiește un grajd nou.';
      const cost = A.pretRasa(rasa) * n * 1.05;
      if (!J.poatePlati(cost)) return `Îți trebuie ${J.fmtBani(cost)}.`;
      J.cheltuie('Animale cumpărate', cost);
      J.S.animale[rasa] = (J.S.animale[rasa] || 0) + n;
    },
    vinde(rasa, n) {
      n = Math.min(Math.floor(+n), J.S.animale[rasa] || 0);
      if (!(n > 0)) return;
      J.venit('Animale vândute', A.pretRasa(rasa) * n * 0.85);
      J.S.animale[rasa] -= n;
      if (!J.S.animale[rasa]) delete J.S.animale[rasa];
    },
    costGrajd: () => J.nom(150) * Math.sqrt(J.bani.salariuReal()),
    construiesteGrajd() {
      if (J.S.regim === 'comunist') return 'În comunism nu mai poți face grajduri mari.';
      const c = A.costGrajd();
      if (!J.poatePlati(c)) return `Un grajd costă ${J.fmtBani(c)}.`;
      J.cheltuie('Investiții', c);
      J.S.adapost += 10;
      J.log('Ai construit un grajd nou (+10 locuri).', 'bine');
    },
    // pierde o fracție din fiecare specie (rechiziții, epidemii)
    pierde(frac, specii) {
      for (const r of Object.keys(J.S.animale)) {
        if (specii && !specii.includes(J.date.rasa[r].specie)) continue;
        const n = Math.round(J.S.animale[r] * frac);
        J.S.animale[r] -= n;
        if (J.S.animale[r] <= 0) delete J.S.animale[r];
      }
      const T = A.tineret();
      for (const r of Object.keys(T)) {
        if (specii && !specii.includes(J.date.rasa[r].specie)) continue;
        T[r] -= Math.round(T[r] * frac);
        if (T[r] <= 0) delete T[r];
      }
    },
    // ---- calculatorul anual de furaje ----
    // pe fiecare specie: consumul real (t SU), ce mănâncă în joc (fân iarna, grăunțe tot anul) și hectarele care trebuie cultivate
    randamentFurajHa(bun) {
      const S = J.S, reg = S.regiuneAcasa;
      const cult = { fan: ['lucerna', 'trifoi', 'faneata'], porumb: ['porumb'], ovaz: ['ovaz'] }[bun] || [bun];
      let best = 0;
      for (const id of cult) {
        const c = J.date.cultura[id];
        if (!c || !J.culturi.disponibila(c)) continue;
        best = Math.max(best, c.randament * J.teren.scor(id, reg) / 100 * J.tehno.randament(c));
      }
      return best || 0.5;
    },
    calculatorFuraje() {
      const S = J.S, rand = { fan: A.randamentFurajHa('fan'), porumb: A.randamentFurajHa('porumb'), ovaz: A.randamentFurajHa('ovaz') };
      const randuri = [];
      for (const sp of J.date.specii) {
        const n = A.numar(sp.id);
        if (!n) continue;
        const hrana = { fan: sp.fan * n };
        for (const [b, q] of Object.entries(sp.graunte)) hrana[b] = (hrana[b] || 0) + q * n;
        let ha = 0;
        for (const [b, q] of Object.entries(hrana)) ha += q / (rand[b] || A.randamentFurajHa(b));
        randuri.push({ sp, n, uvm: sp.uvm * n, su: [sp.su[0] * n, sp.su[1] * n], hrana, ha, haRef: [sp.haRef[0] * n, sp.haRef[1] * n] });
      }
      const total = { fan: 0, porumb: 0, ovaz: 0 };
      randuri.forEach(r => { for (const [b, q] of Object.entries(r.hrana)) total[b] = (total[b] || 0) + q; });
      // ce e semănat acum cu furaje
      const cultivat = { fan: 0, porumb: 0, ovaz: 0 };
      for (const p of S.parcele) {
        if (!p.cultura || p.inghetat) continue;
        const c = J.date.cultura[p.cultura];
        if (cultivat[c.bun] !== undefined) cultivat[c.bun] += p.ha;
      }
      const haNecesar = Object.fromEntries(Object.entries(total).map(([b, q]) => [b, q / (rand[b] || 1)]));
      return { randuri, total, rand, cultivat, haNecesar, haTotal: randuri.reduce((s, r) => s + r.ha, 0), haRefTotal: [randuri.reduce((s, r) => s + r.haRef[0], 0), randuri.reduce((s, r) => s + r.haRef[1], 0)] };
    },
    // necesarul de la luna dată până la sfârșitul iernii (martie)
    necesarIarna() {
      const S = J.S, n = { fan: 0, porumb: 0, ovaz: 0 };
      const luni = S.luna >= 10 ? 12 - S.luna + 3 : S.luna <= 2 ? 3 - S.luna : 0;
      if (!luni) return { luni: 0, n, lipsa: {}, cost: 0 };
      const lIarna = S.luna >= 10 ? 12 - S.luna + 3 : 3 - S.luna;
      for (const [r, c] of Object.entries(S.animale)) {
        const sp = J.date.specie[J.date.rasa[r].specie];
        n.fan += sp.fan / 5 * c * lIarna;
        for (const [b, q] of Object.entries(sp.graunte)) n[b] = (n[b] || 0) + q / 12 * c * luni;
      }
      // familia mănâncă și ea porumb: rezerva casei pe aceleași luni
      const oameni = S.familie.reduce((s, m) => s + (J.familie.varsta(m) < 12 ? 0.01 : 0.018), 0);
      n.porumb += oameni * luni;
      const lipsa = {};
      let cost = 0;
      for (const [b, q] of Object.entries(n)) {
        const are = J.stoc(b) + (b === 'porumb' ? J.stoc('orz') + J.stoc('grau') * 0.5 : 0);
        if (q > are + 0.01) { lipsa[b] = q - are; cost += (q - are) * A.pretIarna(b); }
      }
      return { luni, n, lipsa, cost };
    },
    pretIarna: b => J.comert.pret(b, 'sat', 'cumpara') * 1.4,
    // la cumpărarea automată, iarna furajele costă cu 40% mai mult
    eIarnaScumpa: () => J.timp.iarna(J.S.luna),
    vindeSpreIarna() {
      // vinde din animalele mari până când fânul ajunge
      const S = J.S, nec = A.necesarIarna();
      if (!nec.lipsa.fan) return 0;
      let deScos = nec.lipsa.fan, vandut = 0;
      const lista = Object.keys(S.animale).filter(r => J.date.specie[J.date.rasa[r].specie].fan > 0)
        .sort((a, b) => J.date.specie[J.date.rasa[b].specie].fan - J.date.specie[J.date.rasa[a].specie].fan);
      for (const r of lista) {
        const sp = J.date.specie[J.date.rasa[r].specie];
        const peCap = sp.fan / 5 * nec.luni;
        while (deScos > 1e-6 && S.animale[r] > 0 && !(sp.tractiune && A.numar(sp.id) <= 1)) {
          A.vinde(r, 1); deScos -= peCap; vandut++;
        }
        if (deScos <= 1e-6) break;
      }
      return vandut;
    },
    // nevoi lunare de hrană (pentru interfață)
    nevoiHrana() {
      const n = { fan: 0, porumb: 0, ovaz: 0 };
      const iarna = J.timp.iarna(J.S.luna);
      for (const [r, c] of Object.entries(J.S.animale)) {
        const sp = J.date.specie[J.date.rasa[r].specie];
        if (iarna) n.fan += sp.fan / 5 * c;
        for (const [b, q] of Object.entries(sp.graunte)) n[b] = (n[b] || 0) + q / 12 * c;
      }
      return n;
    },
  });

  function hraneste(S, bun, nevoie) {
    if (nevoie <= 0) return 1;
    let are = J.scoateStoc(bun, nevoie);
    const scump = A.eIarnaScumpa() ? 1.4 : 1;
    // fânul se poate înlocui cu paie/porumb, grăunțele între ele
    if (are < nevoie && bun === 'ovaz') are += J.scoateStoc('porumb', nevoie - are);
    if (are < nevoie && bun === 'porumb') are += J.scoateStoc('orz', nevoie - are);
    if (are < nevoie && S.setari.hranaAuto && S.riscIarna !== S.an + (S.luna >= 10 ? 1 : 0)) {
      const lipsa = nevoie - are;
      const pret = J.comert.pret(bun, 'sat', 'cumpara') * scump;
      const pot = Math.min(lipsa, Math.max(0, S.bani) / pret);
      if (pot > 0) { J.cheltuie('Furaje cumpărate', pot * pret); are += pot; }
    }
    return are / nevoie;
  }

  // primăvara: puii de anul trecut, deveniți mari, intră în cireadă dacă e loc
  function crescPuii(S) {
    const T = A.tineret();
    if (!S.setari.cresteEfectiv) return;
    for (const r of Object.keys(T)) {
      const specie = J.date.rasa[r].specie, sp = J.date.specie[specie];
      let loc = Math.floor((S.adapost - A.uvm()) / Math.max(sp.uvm, 0.001) + 1e-6);
      if (S.regim === 'comunist') loc = Math.min(loc, A.limitaComunism[specie] - A.numar(specie));
      const n = Math.max(0, Math.min(T[r], loc));
      if (!n) continue;
      S.animale[r] = (S.animale[r] || 0) + n;
      T[r] -= n;
      if (!T[r]) delete T[r];
    }
  }

  J.inregistreaza({
    id: 'animale', ordine: 40,
    init(S) {
      S.animale = { boi_sura: 2, vaci_sura: 1, oi_turcana: 6, porci_mangalita: 1, gaini_loc: 10 };
      S.tineret = {};
      S.adapost = 6;
    },
    lunar(S) {
      if (!Object.keys(S.animale).length && !A.nrPui()) return;
      const iarna = J.timp.iarna(S.luna);
      const nev = A.nevoiHrana();
      const f = {};
      for (const [b, q] of Object.entries(nev)) f[b] = hraneste(S, b, q);
      // muncă
      let zile = 0;
      for (const [r, n] of Object.entries(S.animale)) zile += J.date.specie[J.date.rasa[r].specie].munca / 12 * n;
      const fm = J.munca.cere(zile);
      const epid = J.efect('boalaAnimale') * J.trasaturi.mult('animaleBoala');
      const prodTr = J.trasaturi.mult('animaleProductie');
      let flamande = 0, nascuti = 0;
      // puii în așteptare stau pe lângă mame: nu cer hrană separată
      const T = A.tineret();
      if (S.luna === 3) crescPuii(S);
      for (const r of Object.keys(S.animale)) {
        const n = S.animale[r];
        const rasa = J.date.rasa[r], sp = J.date.specie[rasa.specie];
        let hr = 1;
        if (iarna && sp.fan > 0) hr = Math.min(hr, f.fan);
        for (const b of Object.keys(sp.graunte)) hr = Math.min(hr, f[b]);
        const stare = hr * (0.5 + 0.5 * fm);
        // produse
        for (const [b, q] of Object.entries(sp.produse)) {
          const m = b === 'gunoi' ? 1 : rasa.mult * (b === 'lapte' || b === 'lana' || b === 'carne' ? prodTr : 1);
          // laptele: mai mult vara; ouăle: mai puțin iarna
          const sezon = (b === 'lapte' || b === 'oua') ? (iarna ? 0.6 : 1.3) : 1;
          J.adaugaStoc(b, q / 12 * n * m * stare * sezon);
        }
        // mortalitate
        let q = sp.mort / 12 * epid;
        if (hr < 0.6) { q += (0.6 - hr) * 0.3; flamande += n; }
        let morti = 0;
        if (n < 30) { for (let i = 0; i < n; i++) if (J.sansa(q)) morti++; }
        else morti = Math.round(n * q * J.rand(0.7, 1.3));
        if (morti > 0) S.animale[r] -= morti;
        // fătări primăvara
        if (S.luna === 3 && sp.pui > 0 && n > 0) {
          const pui = Math.floor(n * sp.pui * stare * J.rand(0.8, 1.1) + J.rng());
          const loc = Math.max(0, Math.floor((S.adapost - A.uvm()) / Math.max(sp.uvm, 0.001)));
          let pastrati = S.setari.cresteEfectiv && S.regim !== 'comunist' ? Math.min(Math.floor(pui / 2), loc) : 0;
          if (S.regim === 'comunist') pastrati = Math.max(0, Math.min(Math.floor(pui / 2), A.limitaComunism[rasa.specie] - A.numar(rasa.specie)));
          S.animale[r] += pastrati;
          const restul = pui - pastrati;
          if (restul > 0) { T[r] = (T[r] || 0) + restul; nascuti += restul; }
        }
        if (S.animale[r] <= 0) delete S.animale[r];
      }
      if (nascuti > 0) J.log(`S-au născut ${nascuti} pui și viței care te așteaptă în fila Animale: îi vinzi când vrei.`, 'bine');
      if (flamande > 0) J.log('Animalele nu au destulă hrană și slăbesc. Fă fân sau cumpără furaje.', 'rau');
    },
  });
  // regula iernii: la 1 noiembrie, dacă hambarul nu ajunge până în martie, jucătorul alege
  J.istorie.dinamice.iarna = (S, i) => {
    const nec = A.necesarIarna();
    if (i === 0) {
      let cost = 0;
      for (const [b, q] of Object.entries(nec.lipsa)) {
        const c = q * A.pretIarna(b);
        const pot = Math.min(q, Math.max(0, S.bani) / A.pretIarna(b));
        if (pot > 0) { J.cheltuie('Furaje de iarnă', pot * A.pretIarna(b)); J.adaugaStoc(b, pot); cost += pot * A.pretIarna(b); }
        if (pot < q - 1e-6) return `Ai cumpărat furaje de ${J.fmtBani(cost)}, dar banii n-au ajuns pentru tot.`;
        void c;
      }
      return `Ai cumpărat furaje pentru iarnă cu ${J.fmtBani(cost)}.`;
    }
    if (i === 1) {
      const n = A.vindeSpreIarna();
      return n ? `Ai vândut ${n} animale mari înainte să slăbească; fânul ajunge acum mai bine.` : 'Nu ai ce animale să vinzi fără să rămâi fără tracțiune.';
    }
    S.riscIarna = S.an + 1;
    return 'Familia riscă iarna fără furaje cumpărate: animalele pot slăbi, produce mai puțin și chiar muri.';
  };
  J.inregistreaza({
    id: 'iarna', ordine: 6,
    laInceputLuna(S) {
      if (S.luna !== 10 || !Object.keys(S.animale).length) return;
      const nec = A.necesarIarna();
      S.alertaIarna = Object.keys(nec.lipsa).length ? { an: S.an, lipsa: nec.lipsa, cost: nec.cost } : null;
      if (!S.alertaIarna) return;
      const t = Object.entries(nec.lipsa).map(([b, q]) => `${J.fmt(q)} t ${J.date.bun[b].nume.toLowerCase()}`).join(', ');
      J.log(`Alertă de iarnă: lipsesc ${t} până în martie.`, 'rau');
      J.istorie.arataDinamic('iarna', 'Hambarul nu ajunge la iarnă',
        `Calculatorul de furaje arată că până în martie lipsesc ${t}. Animalele nu au destulă hrană pentru iarnă.`,
        [{ text: `Cumpăr furaje la preț de iarnă (+40%)`, nota: `Cost: ${J.fmtBani(nec.cost)}` },
         { text: 'Vând o parte din animale înainte să slăbească', nota: 'Vinzi animale mari până când fânul ajunge' },
         { text: 'Risc', nota: 'Nu cumpăr nimic iarna: producția scade, iar unele animale pot muri' }]);
    },
  });
})();
