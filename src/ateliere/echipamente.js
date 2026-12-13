// ateliere/echipamente.js — utilajele pe epoci: o unealtă de câmp, un mijloc de transport și un utilaj de procesare.
// Fiecare are o stare (100% = nou). Uzura scade efectul; sub 15% se poate strica. Reparația e un singur buton.
(function () {
  'use strict';
  const J = globalThis.J;
  const SLOTURI = { camp: 'Câmp și recoltare', transport: 'Transport și logistică', procesare: 'Procesare și fermă' };
  const INITIAL = { camp: 'secera', transport: 'caruta', procesare: 'rasnita' };

  const E = (J.echip = {
    SLOTURI,
    get: id => J.date.echipament[id],
    item: slot => J.date.echipament[J.S.echip[slot].id],
    epoca: slot => (J.S.echip ? E.item(slot).ep : 1),
    lista: slot => J.date.echipamente.filter(e => e.slot === slot),
    // cât din efect mai rămâne, după uzură (0..1)
    eficienta(slot) {
      const st = J.S.echip[slot];
      if (st.defect) return 0;
      return st.stare >= 50 ? 1 : 0.5 + st.stare / 100;
    },
    efectiv: slot => E.item(slot),
    // căruța fără cai sau boi (și fără tractor) merge cu animale împrumutate: transport cu 30% mai scump
    faraTractiune() {
      const e = E.item('transport');
      return !!e.cereTractiune && J.animale && J.animale.tractiuneAnimale() <= 0 && !(E.item('camp').tractiune > 0);
    },
    valoareEfect(e, tip) {
      const imp = { randament: 1, munca: 1, transport: 1, ateliere: 1 }[tip];
      return e[tip] === undefined ? imp : e[tip];
    },
    // înmulțitorul unui efect, cu tot cu uzura (spre epoca I, nu spre zero)
    mult(tip) {
      const S = J.S;
      if (!S || !S.echip) return 1;
      let m = 1;
      for (const slot of Object.keys(SLOTURI)) {
        const e = E.efectiv(slot), baza = J.date.echipament[INITIAL[slot]];
        const v = E.valoareEfect(e, tip), v0 = E.valoareEfect(baza, tip);
        m *= v0 + (v - v0) * E.eficienta(slot);
      }
      if (tip === 'transport' && E.faraTractiune()) m *= 1.3;
      return m;
    },
    tractiune: () => (J.S && J.S.echip ? (E.item('camp').tractiune || 0) * E.eficienta('camp') : 0),
    kg: () => E.efectiv('transport').kg,
    doarLocal: () => !!E.efectiv('transport').doarLocal,
    protejeaza: () => !!E.efectiv('transport').protejeaza && E.eficienta('transport') > 0,
    frigorific: () => !!E.efectiv('transport').frigorific && E.eficienta('transport') > 0,
    rapid: () => !!E.efectiv('transport').rapid && E.eficienta('transport') > 0,
    zileTransport: () => E.efectiv('transport').zile || 1,
    pierderiHambar() {
      const e = E.item('procesare');
      return e.pierderiHambar === undefined ? 1 : (E.eficienta('procesare') ? e.pierderiHambar : 1);
    },
    cost: e => J.nom(e.cost) * Math.pow(J.bani.salariuReal(), 0.3) * (e.an + 25 >= J.t() ? J.trasaturi.mult('costUtilajNou') : 1),
    intretinereLuna: e => J.nom(e.intretinere || 0) * Math.pow(J.bani.salariuReal(), 0.3) * J.trasaturi.mult('intretinere'),
    costReparatie(slot) {
      const st = J.S.echip[slot], e = E.item(slot);
      if (!e.cost) return 0;
      return J.nom(e.cost) * Math.pow(J.bani.salariuReal(), 0.3) * (100 - st.stare) / 100 * 0.35 * J.trasaturi.mult('intretinere') + (st.defect ? J.nom(e.cost) * 0.05 : 0);
    },
    valoare() {
      if (!J.S.echip) return 0;
      return Object.keys(SLOTURI).reduce((s, sl) => { const e = E.item(sl); return s + J.nom(e.cost) * Math.pow(J.bani.salariuReal(), 0.3) * 0.5 * J.S.echip[sl].stare / 100; }, 0);
    },
    poate(e) {
      const S = J.S, cur = E.item(e.slot);
      if (cur.id === e.id) return 'Îl ai deja.';
      if (e.ep < cur.ep || (e.ep === cur.ep && e.cost <= cur.cost)) return 'Ai deja ceva mai bun.';
      const an = e.an - J.trasaturi.mult('aniMaiDevreme');
      if (J.t() < an) return `Apare din ${an}.`;
      if (S.regim === 'comunist') return 'În comunism utilajele sunt ale CAP-ului.';
      if (e.rang && S.rang < e.rang && (S.influenta || 1) < e.rang) return `Cere treapta ${J.progres.TREPTE[e.rang - 1].nume} (sau influență ${['', 'locală', 'județeană', 'regională'][e.rang]}).`;
      if (e.cereEchip && E.epoca(e.cereEchip[0]) < e.cereEchip[1]) return `Cere întâi un utilaj de câmp din ${J.date.EPOCI[e.cereEchip[1]]}.`;
      return null;
    },
    monteaza(id, gratuit) {
      const e = E.get(id), S = J.S;
      const nou = S.echip[e.slot].id !== id;
      S.echip[e.slot] = { id, stare: 100, defect: false, cumparat: J.t(), inovator: J.trasaturi.mult('riscDefect') > 1 };
      if (nou && J.reputatie && e.ep >= 2) J.reputatie.prestigiu(e.ep >= 3 ? 2 : 1, 'utilaj nou');
      if (!gratuit) J.log(`Ai cumpărat: ${e.nume}.`, 'bine');
    },
    cumpara(id) {
      const e = E.get(id);
      if (!e) return;
      const nu = E.poate(e);
      if (nu) return nu;
      // utilajul vechi se vinde la schimb
      const vechi = E.item(e.slot), st = J.S.echip[e.slot];
      const schimb = J.nom(vechi.cost) * Math.pow(J.bani.salariuReal(), 0.3) * 0.3 * st.stare / 100;
      const c = Math.max(0, E.cost(e) - schimb);
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Utilaje', c);
      E.monteaza(id);
    },
    repara(slot) {
      const S = J.S, st = S.echip[slot];
      const c = E.costReparatie(slot);
      if (st.stare >= 99.5 && !st.defect) return 'E ca nou.';
      if (!J.poatePlati(c)) return `Reparația costă ${J.fmtBani(c)}.`;
      J.cheltuie('Reparații utilaje', c);
      st.stare = 100; st.defect = false;
      return `${E.item(slot).nume}: reparat cu ${J.fmtBani(c)}.`;
    },
    reparaTot() {
      let n = 0;
      for (const sl of Object.keys(SLOTURI)) { if (J.S.echip[sl].stare < 99.5 || J.S.echip[sl].defect) { if (!E.repara(sl) || J.S.echip[sl].stare >= 99.5) n++; } }
      return n ? 'Utilajele au fost reparate.' : 'Nu e nimic de reparat.';
    },
    // colectivizarea ia utilajele mari
    confisca() {
      const S = J.S;
      for (const sl of Object.keys(SLOTURI)) {
        if (E.item(sl).mare || E.item(sl).ep >= 2) S.echip[sl] = { id: INITIAL[sl], stare: 100, defect: false };
      }
    },
  });

  // uzura lunii, după cât s-a folosit
  function uzura(S) {
    const mU = J.trasaturi.mult('uzura');
    const drum = J.lume ? J.lume.nivelDrum() : 1;
    const ha = S.parcele.filter(p => p.cultura && !p.inghetat).reduce((s, p) => s + p.ha, 0);
    const tone = S.toneTransportLuna || 0;
    const ateliere = S.cladiri.filter(c => c.activ && !c.inghetat && !(c.oprit > 0)).length;
    for (const sl of Object.keys(SLOTURI)) {
      const st = S.echip[sl], e = E.item(sl);
      if (e.ep === 1 && !e.cost) continue;
      let u = 0;
      if (sl === 'camp') u = 0.4 + 1.4 * Math.min(1, ha / (e.ep >= 4 ? 600 : e.ep >= 3 ? 150 : 25));
      if (sl === 'transport') u = (0.3 + 1.2 * Math.min(1.5, tone / Math.max(0.1, (e.kg || 450) / 1000 * 8))) * (drum <= 1 ? 1.5 : drum === 2 ? 1.15 : 1);
      if (sl === 'procesare') u = 0.3 + 0.9 * Math.min(1, ateliere / 5);
      // utilajele cumpărate de un inovator se strică mai des în primul an
      if (st.inovator && J.t() - (st.cumparat || 0) < 1) u *= 2;
      st.stare = Math.max(0, st.stare - u * mU);
      if (!st.defect && st.stare < 15 && J.sansa(0.1 * (st.inovator && J.t() - (st.cumparat || 0) < 1 ? 1.1 : 1))) {
        st.defect = true;
        J.log(`${e.nume} s-a stricat. Până la reparație lucrezi ca pe vremuri.`, 'rau');
      }
      // întreținerea: combustibil și piese
      const c = E.intretinereLuna(e);
      if (c > 0 && !st.defect) J.cheltuie('Întreținere utilaje', c);
    }
    S.toneTransportLuna = 0;
  }

  J.inregistreaza({
    id: 'echipamente', ordine: 49,
    init(S) {
      S.echip = { camp: { id: 'secera', stare: 100, defect: false }, transport: { id: 'caruta', stare: 100, defect: false }, procesare: { id: 'rasnita', stare: 100, defect: false } };
      S.toneTransportLuna = 0;
    },
    migreaza(S) {
      if (S.echip) return;
      S.echip = { camp: { id: 'secera', stare: 100, defect: false }, transport: { id: 'caruta', stare: 100, defect: false }, procesare: { id: 'rasnita', stare: 100, defect: false } };
      // uneltele vechi devin utilaje
      for (const id of Object.keys(S.unelte || {})) {
        const m = J.date.uneltaVeche[id];
        if (!m) continue;
        const [sl, nou] = m;
        if (J.date.echipament[nou].ep > E.item(sl).ep) S.echip[sl] = { id: nou, stare: 100, defect: false };
      }
      S.toneTransportLuna = 0;
    },
    lunar: uzura,
  });
})();
