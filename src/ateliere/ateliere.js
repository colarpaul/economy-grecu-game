// ateliere/ — clădiri care transformă materia primă în produse; unelte și tehnică.
(function () {
  'use strict';
  const J = globalThis.J;

  const T = (J.tehno = {
    are: id => !!J.S.unelte[id],
    mult(tip) {
      let m = 1;
      for (const id of Object.keys(J.S.unelte)) { const e = J.date.unealta[id].efect[tip]; if (e) m *= e; }
      return m;
    },
    randament: () => T.mult('randament'),
    munca: () => T.mult('munca'),
    transport: () => T.mult('transport'),
    tractiune() {
      let t = 0;
      for (const id of Object.keys(J.S.unelte)) t += J.date.unealta[id].efect.tractiune || 0;
      return t;
    },
    cost: u => J.nom(u.cost) * Math.pow(J.bani.salariuReal(), 0.3),
    poate(u) {
      if (T.are(u.id)) return 'Deja o ai.';
      if (J.t() < u.an) return `Apare din ${u.an}.`;
      if (J.S.regim === 'comunist') return 'În comunism utilajele sunt ale CAP-ului.';
      if (u.rang && J.S.rang < u.rang) return `Cere treapta ${J.progres.TREPTE[u.rang - 1].nume}.`;
      if (u.cere && !T.are(u.cere)) return `Cere întâi: ${J.date.unealta[u.cere].nume}.`;
      return null;
    },
    cumpara(id) {
      const u = J.date.unealta[id];
      const nu = T.poate(u);
      if (nu) return nu;
      const c = T.cost(u);
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Unelte și mașini', c);
      J.S.unelte[id] = true;
      J.log(`Ai cumpărat: ${u.nume}.`, 'bine');
    },
    valoare: () => Object.keys(J.S.unelte).reduce((s, id) => s + T.cost(J.date.unealta[id]) * 0.5, 0),
  });

  const A = (J.ateliere = {
    costConstruire: (d, nivel) => J.nom(d.cost) * Math.pow(J.bani.salariuReal(), 0.3) * (nivel || 1),
    poate(d, regiune) {
      if (J.t() < d.an) return `Apare din ${d.an}.`;
      if (J.S.rang < d.rang) return `Cere treapta ${J.progres.TREPTE[d.rang - 1].nume}.`;
      if (J.S.regim === 'comunist' && !d.casnic) return 'În comunism ai voie doar cu ateliere casnice.';
      if (regiune && !J.teren.romanesc(regiune) && !J.progres.permis('europa')) return 'Investițiile în Europa se deschid mai târziu.';
      return null;
    },
    construieste(tip, regiune) {
      const d = J.date.cladire[tip];
      regiune = regiune || J.S.regiuneAcasa;
      const nu = A.poate(d, regiune);
      if (nu) return nu;
      if (!J.teren.romanesc(regiune) && !J.teren.deschisa(regiune)) return 'Regiunea nu e deschisă acum.';
      const c = A.costConstruire(d);
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Construcții', c);
      J.S.cladiri.push({ id: J.S.urmCladire++, tip, regiune, nivel: 1, activ: true, autoCumpara: false, ultim: null });
      J.log(`Ai construit: ${d.nume}.`, 'bine');
    },
    imbunatateste(id) {
      const c = J.S.cladiri.find(x => x.id === id);
      if (!c) return;
      const d = J.date.cladire[c.tip];
      if (c.nivel >= 5) return 'Nivel maxim.';
      const cost = A.costConstruire(d, c.nivel);
      if (!J.poatePlati(cost)) return `Îți trebuie ${J.fmtBani(cost)}.`;
      J.cheltuie('Construcții', cost);
      c.nivel++;
    },
    demoleaza(id) { J.S.cladiri = J.S.cladiri.filter(x => x.id !== id); },
    valoare: () => J.S.cladiri.reduce((s, c) => s + A.costConstruire(J.date.cladire[c.tip]) * c.nivel * 0.6, 0) + T.valoare(),
    fabrici: () => J.S.cladiri.filter(c => J.date.cladire[c.tip].fabrica && !c.inghetat).length,
    // venitul estimat al unei rețete pe lună (pentru interfață)
    profitVarianta(d, v, nivel) {
      let p = 0;
      for (const [b, q] of Object.entries(v.iese)) p += J.comert.pret(b, 'oras', 'vinde') * q * nivel;
      for (const [b, q] of Object.entries(v.intra)) p -= J.comert.pret(b, 'sat', 'cumpara') * q * nivel;
      p -= (d.muncitori * J.familie.salariuAngajat() + J.nom(d.combustibil) + d.munca * J.bani.zi()) * nivel;
      return p;
    },
  });

  J.inregistreaza({
    id: 'ateliere', ordine: 50,
    init(S) {
      S.cladiri = []; S.urmCladire = 1; S.unelte = { plug_lemn: true };
      S.cladiri.push({ id: S.urmCladire++, tip: 'razboi', regiune: S.regiuneAcasa, nivel: 1, activ: true, autoCumpara: false, ultim: null });
    },
    lunar(S) {
      const ef = T.mult('ateliere') * J.efect('ateliere');
      for (const c of S.cladiri) {
        c.ultim = null;
        if (!c.activ || c.inghetat || c.oprit > 0) { if (c.oprit > 0) c.oprit--; continue; }
        const d = J.date.cladire[c.tip];
        const n = c.nivel;
        // alege prima rețetă care are intrări (sau o poate cumpăra)
        let v = d.variante.find(x => Object.entries(x.intra).every(([b, q]) => J.stoc(b) >= q * n * 0.25));
        if (!v && c.autoCumpara) v = d.variante[0];
        if (!v) { c.ultim = { f: 0, motiv: 'lipsă materie primă' }; continue; }
        // câtă materie primă avem
        let f = 1;
        for (const [b, q] of Object.entries(v.intra)) {
          const nev = q * n;
          if (J.stoc(b) < nev && c.autoCumpara) {
            const piata = J.comert.deschisa('oras') ? 'oras' : 'sat';
            J.comert.cumpara(b, piata, nev - J.stoc(b));
          }
          f = Math.min(f, J.stoc(b) / nev);
        }
        // muncitori angajați + combustibil
        const plataFixa = (d.muncitori * J.familie.salariuAngajat() + J.nom(d.combustibil)) * n * Math.max(f, 0.3);
        if (plataFixa > 0) {
          if (!J.poatePlati(plataFixa)) { c.ultim = { f: 0, motiv: 'nu ai bani de salarii' }; continue; }
          J.cheltuie('Salarii în ateliere', plataFixa);
        }
        if (d.munca > 0 && f > 0) f *= J.munca.cere(d.munca * n * f);
        if (f <= 0.001) { c.ultim = { f: 0, motiv: 'lipsă materie primă' }; continue; }
        for (const [b, q] of Object.entries(v.intra)) J.scoateStoc(b, q * n * f);
        for (const [b, q] of Object.entries(v.iese)) J.adaugaStoc(b, q * n * f * ef);
        c.ultim = { f, iese: Object.fromEntries(Object.entries(v.iese).map(([b, q]) => [b, q * n * f * ef])) };
      }
    },
  });
})();
