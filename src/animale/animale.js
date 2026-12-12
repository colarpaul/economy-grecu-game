// animale/ — specii, rase, hrană, adăpost, produse, înmulțire.
// Date pe cap de animal și an. Prețuri în lei 1900.
(function () {
  'use strict';
  const J = globalThis.J;

  // uvm: unități vită mare (loc în grajd). fan: t/an mâncat iarna (nov–mar). grau: {bun: t/an} tot anul.
  // tractiune: ha arate pe lună. produse: {bun: cantitate/an}. pui: pui/cap/an (o parte rămân, restul se vând).
  const SPECII = [
    { id: 'boi', nume: 'Boi', uvm: 1, fan: 1.8, graunte: { porumb: 0.1 }, munca: 6, tractiune: 4, produse: { gunoi: 6 }, pui: 0, mort: 0.03 },
    { id: 'vaci', nume: 'Vaci', uvm: 1, fan: 1.8, graunte: { porumb: 0.1 }, munca: 12, produse: { lapte: 0.8, gunoi: 6, piei: 0.2 }, pui: 0.7, mort: 0.03 },
    { id: 'bivoli', nume: 'Bivoli', uvm: 1, fan: 1.8, graunte: { porumb: 0.05 }, munca: 10, tractiune: 4, produse: { lapte: 0.9, gunoi: 6 }, pui: 0.5, mort: 0.03 },
    { id: 'cai', nume: 'Cai', uvm: 1, fan: 1.6, graunte: { ovaz: 0.6 }, munca: 10, tractiune: 5, produse: { gunoi: 5 }, pui: 0.4, mort: 0.03 },
    { id: 'magari', nume: 'Măgari și catâri', uvm: 0.5, fan: 1, graunte: {}, munca: 3, tractiune: 1.5, produse: { gunoi: 2 }, pui: 0.3, mort: 0.03 },
    { id: 'oi', nume: 'Oi', uvm: 0.15, fan: 0.25, graunte: {}, munca: 1.5, produse: { lapte: 0.05, lana: 0.002, piei: 0.3, gunoi: 0.8 }, pui: 1.0, mort: 0.05 },
    { id: 'capre', nume: 'Capre', uvm: 0.15, fan: 0.25, graunte: {}, munca: 1.5, produse: { lapte: 0.15, gunoi: 0.8 }, pui: 1.2, mort: 0.05 },
    { id: 'porci', nume: 'Porci', uvm: 0.3, fan: 0, graunte: { porumb: 0.4 }, munca: 3, produse: { carne: 0.08, gunoi: 1.5 }, pui: 1.2, mort: 0.06 },
    { id: 'gaini', nume: 'Găini', uvm: 0.01, fan: 0, graunte: { porumb: 0.03 }, munca: 0.3, produse: { oua: 0.08, carne: 0.0015 }, pui: 3, mort: 0.15 },
    { id: 'gaste', nume: 'Gâște', uvm: 0.02, fan: 0, graunte: { porumb: 0.04 }, munca: 0.4, produse: { carne: 0.004, pene: 0.0003 }, pui: 3, mort: 0.12 },
    { id: 'rate', nume: 'Rațe', uvm: 0.015, fan: 0, graunte: { porumb: 0.035 }, munca: 0.4, produse: { carne: 0.0025, oua: 0.05 }, pui: 3, mort: 0.12 },
    { id: 'curci', nume: 'Curci', uvm: 0.02, fan: 0, graunte: { porumb: 0.05 }, munca: 0.5, produse: { carne: 0.006 }, pui: 3, mort: 0.12 },
    { id: 'albine', nume: 'Albine (stupi)', uvm: 0, fan: 0, graunte: {}, munca: 2, produse: { miere: 0.012, ceara: 0.001 }, pui: 0.3, mort: 0.08 },
    { id: 'iepuri', nume: 'Iepuri', uvm: 0.01, fan: 0.05, graunte: {}, munca: 0.3, produse: { carne: 0.006, piei: 2 }, pui: 6, mort: 0.15 },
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
    tractiune() {
      let t = 0;
      for (const [r, n] of Object.entries(J.S.animale)) t += (J.date.specie[J.date.rasa[r].specie].tractiune || 0) * n;
      return t + J.tehno.tractiune();
    },
    valoare: () => Object.entries(J.S.animale).reduce((s, [r, n]) => s + A.pretRasa(r) * n * 0.8, 0),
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
    // fânul se poate înlocui cu paie/porumb, grăunțele între ele
    if (are < nevoie && bun === 'ovaz') are += J.scoateStoc('porumb', nevoie - are);
    if (are < nevoie && bun === 'porumb') are += J.scoateStoc('orz', nevoie - are);
    if (are < nevoie && S.setari.hranaAuto) {
      const lipsa = nevoie - are;
      const pret = J.comert.pret(bun, 'sat', 'cumpara');
      const pot = Math.min(lipsa, Math.max(0, S.bani) / pret);
      if (pot > 0) { J.cheltuie('Furaje cumpărate', pot * pret); are += pot; }
    }
    return are / nevoie;
  }

  J.inregistreaza({
    id: 'animale', ordine: 40,
    init(S) {
      S.animale = { boi_sura: 2, vaci_sura: 1, oi_turcana: 6, porci_mangalita: 1, gaini_loc: 10 };
      S.adapost = 6;
    },
    lunar(S) {
      if (!Object.keys(S.animale).length) return;
      const iarna = J.timp.iarna(S.luna);
      const nev = A.nevoiHrana();
      const f = {};
      for (const [b, q] of Object.entries(nev)) f[b] = hraneste(S, b, q);
      // muncă
      let zile = 0;
      for (const [r, n] of Object.entries(S.animale)) zile += J.date.specie[J.date.rasa[r].specie].munca / 12 * n;
      const fm = J.munca.cere(zile);
      const epid = J.efect('boalaAnimale');
      let flamande = 0;
      for (const r of Object.keys(S.animale)) {
        const n = S.animale[r];
        const rasa = J.date.rasa[r], sp = J.date.specie[rasa.specie];
        let hr = 1;
        if (iarna && sp.fan > 0) hr = Math.min(hr, f.fan);
        for (const b of Object.keys(sp.graunte)) hr = Math.min(hr, f[b]);
        const stare = hr * (0.5 + 0.5 * fm);
        // produse
        for (const [b, q] of Object.entries(sp.produse)) {
          const m = b === 'gunoi' ? 1 : rasa.mult;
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
          const vanduti = pui - pastrati;
          if (vanduti > 0) J.venit('Pui și viței vânduți', vanduti * A.pretRasa(r) * 0.3);
        }
        if (S.animale[r] <= 0) delete S.animale[r];
      }
      if (flamande > 0) J.log('Animalele nu au destulă hrană și slăbesc. Fă fân sau cumpără furaje.', 'rau');
    },
  });
})();
