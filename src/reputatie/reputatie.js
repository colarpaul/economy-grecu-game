// reputatie/ — reputația pe două axe (onestitate comercială și prestigiu) și scara de influență
// Local → Județean → Regional → European. Plus investițiile în comunitate și târgurile agricole.
(function () {
  'use strict';
  const J = globalThis.J;

  const NIVELURI = [
    null,
    { nume: 'Local', zona: 'comuna și orașul mic', cond: 'Punctul de plecare (1–25 ha, gospodărie de bază).', deschide: 'Târgul local; negocieri directe cu vecinii; vânzările tale mișcă prețul local la 1–2 produse.' },
    { nume: 'Județean', zona: 'tot județul', cond: 'Peste 50 ha lucrate sau o fermă de animale medie (15 UVM), plus reputație ≥ 25.', deschide: 'Toate orașele din județ; prețul de referință al pieței județene (orașul absoarbe cu 50% mai mult); credit bancar; arendă până la 300 ha; drum direct spre oraș.' },
    { nume: 'Regional', zona: 'Muntenia, Moldova, Transilvania…', cond: 'Peste 250 ha sau lanț complet fermă + ateliere (10 UVM, 20 ha cultivate, 3 ateliere), plus reputație ≥ 55.', deschide: 'Convoaie între județe (transport −15%); porturile; contracte de aprovizionare pentru București, Cluj, Iași, Timișoara; cofinanțezi drumuri regionale.' },
    { nume: 'European', zona: 'export UE și piețe externe', cond: 'Peste 800 ha sau producție industrială (o fabrică), utilaje moderne (câmp din Epoca III) și reputație ≥ 80.', deschide: 'Bursele europene (Viena, Budapesta, München, Rotterdam); export; competiție directă cu dinastiile europene; volumul tău mișcă cotațiile.' },
  ];

  // investiții în comunitate: o singură dată fiecare
  const COMUNITATE = [
    { id: 'camin', nume: 'Cămin cultural și biserica satului', cost: 400, inf: 1, prestigiu: 5, onestitate: 3, social: true, desc: 'Nunți, hore și sărbători: +5 prestigiu (social), +3 onestitate.' },
    { id: 'scoala', nume: 'Școală sătească', cost: 300, inf: 1, prestigiu: 6, desc: 'Copiii învață cu 25% mai repede, iar școala costă pe jumătate.' },
    { id: 'drum_comunal', nume: 'Drum pietruit până la oraș', cost: 600, inf: 2, prestigiu: 4, desc: 'Transportul costă cu 8% mai puțin; drumurile din jur se modernizează mai repede.' },
    { id: 'siloz_comunal', nume: 'Siloz comunal', cost: 1500, inf: 2, prestigiu: 5, desc: 'Pierderile din hambar scad la jumătate.' },
    { id: 'dispensar', nume: 'Dispensar', cost: 1000, inf: 2, prestigiu: 5, desc: 'Mortalitatea din familie scade cu 15%.' },
  ];

  const R = (J.reputatie = {
    NIVELURI, COMUNITATE,
    onestitate(d, motiv) {
      const S = J.S;
      if (!d) return;
      const v = S.onestitate;
      S.onestitate = J.clamp(v + d, -100, 100);
      if (Math.abs(d) >= 3 && motiv) J.log(`Onestitate ${d > 0 ? '+' : ''}${J.fmt(d, 0)}: ${motiv}.`, d > 0 ? 'bine' : 'rau');
    },
    prestigiu(d, motiv, social) {
      const S = J.S;
      if (!d) return;
      if (d > 0 && social) d *= J.trasaturi.mult('prestigiuSocial');
      S.prestigiu = J.clamp(S.prestigiu + d, 0, 100);
      if (Math.abs(d) >= 3 && motiv) J.log(`Prestigiu ${d > 0 ? '+' : ''}${J.fmt(d, 0)}: ${motiv}.`, d > 0 ? 'bine' : 'rau');
    },
    // reputația generală (0–100): mai ales prestigiu, plus onestitatea pozitivă
    generala: () => J.clamp(J.S.prestigiu * 0.6 + Math.max(0, J.S.onestitate) * 0.4, 0, 100),
    lantComplet() {
      const ateliere = J.S.cladiri.filter(c => c.tip !== 'razboi' && !c.inghetat).length;
      const cultivat = J.S.parcele.filter(p => p.cultura && !p.inghetat).reduce((s, p) => s + p.ha, 0);
      return J.animale.uvm() >= 10 && cultivat >= 20 && ateliere >= 3;
    },
    conditii() {
      const S = J.S, rep = R.generala(), ha = J.teren.haTotal();
      return [
        null, true,
        (ha > 50 || J.animale.uvm() >= 15) && rep >= 25,
        (ha > 250 || R.lantComplet()) && rep >= 55,
        (ha > 800 || J.ateliere.fabrici() >= 1) && J.echip.epoca('camp') >= 3 && rep >= 80,
      ];
    },
    calculeazaNivel() {
      const c = R.conditii();
      let n = 1;
      for (let i = 2; i <= 4; i++) { if (c[i]) n = i; else break; }
      return n;
    },
    // ---- onestitate foarte bună sau foarte proastă ----
    clientiFideli: () => J.S.onestitate > 60,
    reducereFurnizori: () => (J.S.onestitate > 60 ? 0.9 : 1),
    taxeVamale: () => (J.S.onestitate < -40 ? 0.9 : 1),
    piataBlocata: m => !!(J.S.blocaje && J.S.blocaje[m] && J.S.blocaje[m] > J.t()),
    // ---- comunitate ----
    poateInvesti(x) {
      const S = J.S;
      if (S.comunitate[x.id]) return 'Făcut.';
      if (S.regim === 'comunist') return 'În comunism investițiile le face statul.';
      if ((S.influenta || 1) < x.inf) return `Cere influență ${NIVELURI[x.inf].nume.toLowerCase()}.`;
      return null;
    },
    costInvestitie: x => J.nom(x.cost) * Math.pow(J.bani.salariuReal(), 0.5),
    investeste(id) {
      const x = COMUNITATE.find(c => c.id === id), S = J.S;
      if (!x) return;
      const nu = R.poateInvesti(x);
      if (nu) return nu;
      const c = R.costInvestitie(x);
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Investiții în comunitate', c);
      S.comunitate[id] = J.t();
      R.prestigiu(x.prestigiu, x.nume, x.social);
      if (x.onestitate) R.onestitate(x.onestitate);
      J.log(`Ai făcut pentru sat: ${x.nume}.`, 'bine');
    },
  });

  // ---- târgul agricol județean (septembrie) ----
  J.istorie.dinamice.targ = (S, i, d) => {
    const b = d.bunuri[i];
    if (!b) return 'Familia nu participă anul acesta.';
    const sansa = J.clamp(0.22 + 0.08 * (J.echip.epoca('camp') - 1) + 0.25 * (S.anAgricol - 1) + S.prestigiu / 400 + (J.trasaturi.are(J.trasaturi.negustor(), 'negustor') ? 0.06 : 0) + (S.recolteAnTrecut[b] || 0) / 400, 0.08, 0.8);
    if (J.sansa(sansa)) {
      const premiu = J.nom(25) * Math.sqrt(J.bani.salariuReal());
      J.venit('Premii la târg', premiu);
      R.prestigiu(4, 'premiul întâi la târgul agricol', true);
      return `${J.date.bun[b].nume}: premiul întâi la târgul județean! ${J.fmtBani(premiu)} și laude în tot județul.`;
    }
    R.prestigiu(0.5, null, true);
    return `${J.date.bun[b].nume} n-a câștigat de data asta, dar familia s-a făcut cunoscută.`;
  };

  J.inregistreaza({
    id: 'reputatie', ordine: 85,
    init(S) {
      S.onestitate = 10; S.prestigiu = 5; S.influenta = 1; S.comunitate = {}; S.blocaje = {}; S.vanzariLuna = 0; S.speculaAn = 0;
    },
    migreaza(S) {
      if (S.onestitate === undefined) { S.onestitate = 10; S.prestigiu = 5 + (S.rang || 1) * 4; }
      if (!S.influenta) S.influenta = 1;
      if (!S.comunitate) S.comunitate = {};
      if (!S.blocaje) S.blocaje = {};
      if (S.vanzariLuna === undefined) S.vanzariLuna = 0;
      if (S.speculaAn === undefined) S.speculaAn = 0;
    },
    lunar(S) {
      // negustorul care vinde des la suprapreț
      if (S.vanzariLuna >= 5 && J.trasaturi.are(J.trasaturi.negustor(), 'negustor') && !(S.negustorPanaLa > J.t())) {
        R.onestitate(-5, 'negustorul familiei vinde des la suprapreț');
        S.negustorPanaLa = J.t() + 0.5;
      }
      S.vanzariLuna = 0;
      if (S.luna === 0) S.speculaAn = 0;
      // reputația se estompează încet
      S.onestitate *= 0.997;
      // prestigiul se uită dacă nu-l întreții (în comunism, de două ori mai repede)
      S.prestigiu = Math.max(0, S.prestigiu - S.prestigiu * (S.regim === 'comunist' ? 0.008 : 0.004));
      if (S.regim === 'comunist') return;
      // onestitate proastă: controale fiscale și orașe care nu mai cumpără
      if (S.onestitate < -40) {
        if (J.sansa(0.04)) {
          const amenda = Math.max(0, (S.bani + S.depozit) * 0.05);
          J.cheltuie('Amenzi', Math.min(amenda, Math.max(0, S.bani)));
          J.log(`Control fiscal: ai plătit o amendă de ${J.fmtBani(amenda)}. Lumea vorbește despre afacerile tale.`, 'rau');
        }
        if (J.sansa(0.03)) {
          const m = J.alege(['oras', 'port']);
          S.blocaje[m] = J.t() + 0.25;
          J.log(`${m === 'oras' ? 'Negustorii din oraș' : 'Casele de comerț din port'} refuză să cumpere de la tine 3 luni.`, 'rau');
        }
      }
    },
    laInceputLuna(S) {
      const n = R.calculeazaNivel();
      if (n !== S.influenta) {
        if (n > S.influenta) { J.log(`Influența familiei crește: nivel ${NIVELURI[n].nume}. Se deschide: ${NIVELURI[n].deschide}`, 'mare'); R.prestigiu(1); }
        else J.log(`Influența familiei scade la nivel ${NIVELURI[n].nume}.`, 'rau');
        S.influenta = n;
      }
      // târgul agricol județean
      if (S.luna === 8 && S.regim !== 'comunist' && !S.inAsteptare.length) {
        const bunuri = Object.keys(S.stoc).filter(b => J.date.bun[b] && ['agri', 'anim', 'proc'].includes(J.date.bun[b].cat) && J.stoc(b) > 0.05 && b !== 'fan')
          .sort((a, b) => J.stoc(b) * J.date.bun[b].pret - J.stoc(a) * J.date.bun[a].pret).slice(0, 3);
        if (bunuri.length) {
          J.istorie.arataDinamic('targ', 'Târgul agricol județean',
            'La oraș se ține târgul agricol al județului. Gospodarii își arată cele mai bune produse; câștigătorul primește premiu și prestigiu. Ce duci?',
            bunuri.map(b => ({ text: J.date.bun[b].nume, nota: `ai ${J.fmt(J.stoc(b))} ${J.date.bun[b].unit}` })).concat([{ text: 'Nu mergem anul acesta' }]),
            { bunuri });
        }
      }
    },
  });
})();
