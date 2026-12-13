// ateliere/ — clădiri care transformă materia primă în produse; unelte și tehnică.
(function () {
  'use strict';
  const J = globalThis.J;

  // tehnologiile (fără uzură) plus utilajele din cele trei sloturi (J.echip, cu uzură)
  const T = (J.tehno = {
    are: id => !!J.S.unelte[id],
    multTehno(tip) {
      let m = 1;
      for (const id of Object.keys(J.S.unelte)) { const u = J.date.unealta[id]; const e = u && u.efect[tip]; if (e) m *= e; }
      return m;
    },
    mult(tip) {
      const e = J.echip ? J.echip.mult(tip) : 1;
      return T.multTehno(tip) * e;
    },
    randament: () => T.mult('randament'),
    munca: () => T.mult('munca'),
    transport: () => T.mult('transport'),
    tractiune() {
      let t = 0;
      for (const id of Object.keys(J.S.unelte)) { const u = J.date.unealta[id]; t += (u && u.efect.tractiune) || 0; }
      return t + (J.echip ? J.echip.tractiune() : 0);
    },
    anDeschidere: u => u.an - J.trasaturi.mult('aniMaiDevreme'),
    cost: u => J.nom(u.cost) * Math.pow(J.bani.salariuReal(), 0.3) * (u.an + 25 >= J.t() ? J.trasaturi.mult('costUtilajNou') : 1),
    poate(u) {
      if (T.are(u.id)) return 'Deja o ai.';
      if (J.t() < T.anDeschidere(u)) return `Apare din ${T.anDeschidere(u)}.`;
      if (J.S.regim === 'comunist') return 'În comunism utilajele sunt ale CAP-ului.';
      if (u.rang && J.S.rang < u.rang) return `Cere treapta ${J.progres.TREPTE[u.rang - 1].nume}.`;
      if (u.cere && !T.are(u.cere)) return `Cere întâi: ${J.date.unealta[u.cere].nume}.`;
      if (u.cereEchip && J.echip.epoca(u.cereEchip[0]) < u.cereEchip[1]) return `Cere un utilaj de câmp din ${J.date.EPOCI[u.cereEchip[1]]}.`;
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
      if (J.reputatie) J.reputatie.prestigiu(1);
    },
    valoare: () => Object.keys(J.S.unelte).reduce((s, id) => s + (J.date.unealta[id] ? T.cost(J.date.unealta[id]) * 0.5 : 0), 0) + (J.echip ? J.echip.valoare() : 0),
  });

  const A = (J.ateliere = {
    costConstruire: (d, nivel) => J.nom(d.cost) * Math.pow(J.bani.salariuReal(), 0.3) * (nivel || 1),
    poate(d, regiune) {
      const an = d.an - J.trasaturi.mult('aniMaiDevreme');
      if (J.t() < an) return `Apare din ${an}.`;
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
      // un gospodar chibzuit pornește încet: clădirea lucrează din luna următoare
      const incet = J.trasaturi.are(J.trasaturi.persoana('cap'), 'chibzuit');
      J.S.cladiri.push({ id: J.S.urmCladire++, tip, regiune, nivel: 1, activ: true, autoCumpara: false, ultim: null, oprit: incet ? 1 : 0 });
      J.log(`Ai construit: ${d.nume}.${incet ? ' Pornește de luna viitoare.' : ''}`, 'bine');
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
    // cât s-a investit: construcția plus fiecare nivel, la prețurile de azi
    investit: c => A.costConstruire(J.date.cladire[c.tip]) * (1 + c.nivel * (c.nivel - 1) / 2),
    // se primește înapoi 70%; o clădire în reparații face mai puțin
    pretVanzare: c => A.investit(c) * 0.7 * (c.oprit > 0 ? 0.7 : 1),
    vinde(id) {
      const c = J.S.cladiri.find(x => x.id === id);
      if (!c) return;
      if (c.inghetat) return 'Clădirea e în străinătate și acum nu o poți vinde.';
      const s = A.pretVanzare(c), nume = J.date.cladire[c.tip].nume;
      J.venit('Clădiri vândute', s);
      J.S.cladiri = J.S.cladiri.filter(x => x !== c);
      J.log(`Ai vândut ${nume} cu ${J.fmtBani(s)}.`);
      return `Ai vândut ${nume} cu ${J.fmtBani(s)}.`;
    },
    valoare: () => J.S.cladiri.reduce((s, c) => s + A.pretVanzare(c), 0) + T.valoare(),
    fabrici: () => J.S.cladiri.filter(c => J.date.cladire[c.tip].fabrica && !c.inghetat).length,
    // venitul estimat al unei rețete pe lună (pentru interfață)
    profitVarianta(d, v, nivel) {
      let p = 0;
      for (const [b, q] of Object.entries(v.iese)) p += J.comert.pret(b, 'oras', 'vinde') * q * nivel;
      for (const [b, q] of Object.entries(v.intra)) p -= J.comert.pret(b, 'sat', 'cumpara') * q * nivel;
      p -= (d.muncitori * J.familie.salariuAngajat() + J.nom(d.combustibil) * J.trasaturi.mult('intretinere') + d.munca * J.bani.zi() * J.trasaturi.mult('muncaAtelier')) * nivel;
      return p;
    },
  });

  J.inregistreaza({
    id: 'ateliere', ordine: 50,
    migreaza(S) {
      for (const id of Object.keys(S.unelte)) if (!J.date.unealta[id]) delete S.unelte[id];
    },
    init(S) {
      S.cladiri = []; S.urmCladire = 1; S.unelte = {};
      S.cladiri.push({ id: S.urmCladire++, tip: 'razboi', regiune: S.regiuneAcasa, nivel: 1, activ: true, autoCumpara: false, ultim: null });
    },
    lunar(S) {
      const efBaza = T.multTehno('ateliere') * J.efect('ateliere') * J.trasaturi.mult('productieAtelier');
      const ep = J.echip ? J.echip.mult('ateliere') : 1;
      for (const c of S.cladiri) {
        c.ultim = null;
        if (!c.activ || c.inghetat || c.oprit > 0) { if (c.oprit > 0) c.oprit--; continue; }
        const d = J.date.cladire[c.tip];
        const n = c.nivel;
        // moara din slotul de procesare ajută atelierele din plin, fabricile pe jumătate
        const ef = efBaza * (d.fabrica ? Math.sqrt(ep) : ep);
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
        const plataFixa = (d.muncitori * J.familie.salariuAngajat() + J.nom(d.combustibil) * J.trasaturi.mult('intretinere')) * n * Math.max(f, 0.3);
        if (plataFixa > 0) {
          if (!J.poatePlati(plataFixa)) { c.ultim = { f: 0, motiv: 'nu ai bani de salarii' }; continue; }
          J.cheltuie('Salarii în ateliere', plataFixa);
        }
        if (d.munca > 0 && f > 0) f *= J.munca.cere(d.munca * n * f * J.trasaturi.mult('muncaAtelier'));
        if (f <= 0.001) { c.ultim = { f: 0, motiv: 'lipsă materie primă' }; continue; }
        for (const [b, q] of Object.entries(v.intra)) J.scoateStoc(b, q * n * f);
        for (const [b, q] of Object.entries(v.iese)) J.adaugaStoc(b, q * n * f * ef);
        c.ultim = { f, iese: Object.fromEntries(Object.entries(v.iese).map(([b, q]) => [b, q * n * f * ef])) };
      }
    },
  });
})();
