// familie/trasaturi.js — trăsăturile de caracter și funcțiile din gospodărie.
// Fiecare om are 2–3 trăsături, cu un avantaj și un compromis. Contează doar dacă omul
// are funcția potrivită (vezi „unde”). Celelalte bucăți întreabă J.trasaturi.mult(domeniu).
(function () {
  'use strict';
  const J = globalThis.J;

  const TRASATURI = [
    { id: 'chibzuit', nume: 'Gospodar chibzuit', cat: 'Administrație', icon: '📒', exclude: ['risipitor'],
      plus: '−15% costuri de întreținere și reparații la utilaje și clădiri; −10% pierderi în hambar.',
      minus: 'Extinde afacerea mai încet: clădirile noi pornesc după o lună, iar creditul maxim e cu 10% mai mic.',
      unde: 'ca Cap al familiei' },
    { id: 'negustor', nume: 'Negustor abil', cat: 'Comerț', icon: '⚖️',
      plus: '+12% la vânzare; −10% la cumpărare; mai multe contracte rare.',
      minus: '−5 onestitate dacă vinde des la suprapreț (peste 5 vânzări pe lună).',
      unde: 'ca Negustor (sau Cap al familiei, dacă nu ai numit un negustor)' },
    { id: 'mana_fier', nume: 'Mână de fier', cat: 'Muncă', icon: '✊',
      plus: '+18% viteză la recoltat și la lucrul în ateliere pentru echipa pe care o conduce.',
      minus: 'Familia obosește mai repede, iar sculele se uzează cu 10% mai tare.',
      unde: 'ca Administrator câmp sau Maestru atelier' },
    { id: 'inovator', nume: 'Inovator', cat: 'Tehnologie', icon: '💡',
      plus: '−20% la utilajele noii perioade; clădirile și uneltele noi se deschid cu 5 ani mai devreme.',
      minus: 'Utilajele cumpărate de el au +10% risc de defecțiune în primul an.',
      unde: 'ca Cap al familiei sau Administrator câmp' },
    { id: 'vite', nume: 'Priceput la vite', cat: 'Zootehnie', icon: '🐄',
      plus: '+15% lapte, lână și carne; −25% risc de îmbolnăvire a animalelor.',
      minus: '−10% recoltă la cereale când e repartizat pe câmp (Administrator câmp sau responsabil de parcelă).',
      unde: 'orice adult care lucrează în gospodărie' },
    { id: 'risipitor', nume: 'Risipitor / boem', cat: 'Social', icon: '🎻', exclude: ['chibzuit'],
      plus: '+15% prestigiu câștigat la târguri și la evenimente sociale.',
      minus: 'Cheltuie lunar cu 12% mai mult din bugetul casei.',
      unde: 'prestigiul: ca Cap al familiei sau Negustor; cheltuiala: oricine din casă' },
    { id: 'agronom', nume: 'Agronom', cat: 'Agricultură', icon: '🌾',
      plus: '+12% recoltă la toate culturile.',
      minus: 'Vrea semințe alese: +15% la costul semănatului.',
      unde: 'ca Administrator câmp sau responsabil de parcelă' },
  ];
  const DUPA_ID = Object.fromEntries(TRASATURI.map(t => [t.id, t]));
  const FUNCTII = { camp: 'Administrator câmp', atelier: 'Maestru atelier', negustor: 'Negustor' };
  const CEREALE = new Set(['grau', 'porumb', 'orz', 'ovaz', 'secara', 'mei', 'hrisca', 'orez', 'sorg']);

  const T = (J.trasaturi = {
    LISTA: TRASATURI, get: id => DUPA_ID[id], FUNCTII, CEREALE,
    are: (m, id) => !!(m && m.trasaturi && m.trasaturi.includes(id)),
    // poate lucra acum în gospodărie (nu e pe front, închis, la oraș sau copil)
    activ(m) {
      if (!m || m.mobilizat || m.absentPanaLa > J.t()) return false;
      if (J.familie.varsta(m) < 16) return false;
      return m.rol === 'gospodarie' || m.rol === 'cap' || m.id === J.S.capFamilie;
    },
    persoana(functie) {
      const S = J.S;
      if (functie === 'cap') { const c = J.familie.cap(); return c && !c.mobilizat && !(c.absentPanaLa > J.t()) ? c : null; }
      return S.familie.find(m => m.functie === functie && T.activ(m)) || null;
    },
    negustor: () => T.persoana('negustor') || T.persoana('cap'),
    seteazaFunctie(id, functie) {
      const S = J.S, m = S.familie.find(x => x.id === id);
      if (!m) return;
      if (!functie) { m.functie = null; return; }
      if (!FUNCTII[functie]) return;
      if (J.familie.varsta(m) < 16) return 'Funcțiile se dau de la 16 ani.';
      S.familie.forEach(x => { if (x.functie === functie) x.functie = null; });
      m.functie = functie;
    },
    // cine are grijă de o parcelă: responsabilul ei, altfel administratorul câmpului
    pentruParcela(p) {
      if (p && p.responsabil) {
        const m = J.S.familie.find(x => x.id === p.responsabil);
        if (m && T.activ(m)) return m;
      }
      return T.persoana('camp');
    },
    // înmulțitorul pentru un domeniu al jocului (1 = fără efect)
    mult(dom, ctx) {
      const S = J.S;
      if (!S || !S.familie) return 1;
      const cap = T.persoana('cap'), camp = T.persoana('camp'), atel = T.persoana('atelier'), neg = T.negustor();
      switch (dom) {
        case 'intretinere': return T.are(cap, 'chibzuit') ? 0.85 : 1;
        case 'depozitare': return T.are(cap, 'chibzuit') ? 0.9 : 1;
        case 'creditMaxim': return T.are(cap, 'chibzuit') ? 0.9 : 1;
        case 'pretVanzare': return T.are(neg, 'negustor') ? 1.12 : 1;
        case 'pretCumparare': return T.are(neg, 'negustor') ? 0.9 : 1;
        case 'contracteRare': return T.are(neg, 'negustor') ? 1.6 : 1;
        case 'muncaCamp': { const m = ctx ? T.pentruParcela(ctx) : camp; return T.are(m, 'mana_fier') ? 1 / 1.18 : 1; }
        case 'muncaAtelier': return T.are(atel, 'mana_fier') ? 1 / 1.18 : 1;
        case 'productieAtelier': return T.are(atel, 'mana_fier') ? 1.08 : 1;
        case 'uzura': return T.are(camp, 'mana_fier') || T.are(atel, 'mana_fier') ? 1.1 : 1;
        case 'oboseala': return T.are(camp, 'mana_fier') || T.are(atel, 'mana_fier') ? 1.5 : 1;
        case 'costUtilajNou': return T.are(cap, 'inovator') || T.are(camp, 'inovator') ? 0.8 : 1;
        case 'aniMaiDevreme': return T.are(cap, 'inovator') || T.are(camp, 'inovator') ? 5 : 0;
        case 'riscDefect': return T.are(cap, 'inovator') || T.are(camp, 'inovator') ? 1.1 : 1;
        case 'animaleProductie': return S.familie.some(m => T.activ(m) && T.are(m, 'vite')) ? 1.15 : 1;
        case 'animaleBoala': return S.familie.some(m => T.activ(m) && T.are(m, 'vite')) ? 0.75 : 1;
        case 'randament': {
          // ctx = { parcela, bun }
          const m = ctx && ctx.parcela ? T.pentruParcela(ctx.parcela) : camp;
          let r = 1;
          if (T.are(m, 'agronom')) r *= 1.12;
          if (T.are(m, 'vite') && ctx && CEREALE.has(ctx.bun)) r *= 0.9;
          return r;
        }
        case 'costSeminte': { const m = ctx ? T.pentruParcela(ctx) : camp; return T.are(m, 'agronom') ? 1.15 : 1; }
        case 'prestigiuSocial': return T.are(cap, 'risipitor') || T.are(neg, 'risipitor') ? 1.15 : 1;
        case 'trai': return 1 + 0.12 * Math.min(2, S.familie.filter(m => J.familie.varsta(m) >= 16 && T.are(m, 'risipitor')).length);
        default: return 1;
      }
    },
    // ---- cum se capătă trăsăturile ----
    potrivite(m) {
      const are = m.trasaturi || [];
      return TRASATURI.filter(t => !are.includes(t.id) && !are.some(a => (DUPA_ID[a].exclude || []).includes(t.id)) && !(t.exclude || []).some(x => are.includes(x)));
    },
    alegePonderat(m, ponderi) {
      const lista = T.potrivite(m);
      if (!lista.length) return null;
      const w = lista.map(t => (ponderi && ponderi[t.id]) || 1);
      let r = J.rng() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < lista.length; i++) { r -= w[i]; if (r <= 0) return lista[i].id; }
      return lista[lista.length - 1].id;
    },
    adauga(m, id) {
      if (!id) return;
      m.trasaturi = m.trasaturi || [];
      if (!m.trasaturi.includes(id) && m.trasaturi.length < 3) m.trasaturi.push(id);
    },
    // la naștere: una, de obicei moștenită de la părinți
    laNastere(c, mama, tata) {
      c.trasaturi = [];
      const dePar = [...new Set([...(mama && mama.trasaturi) || [], ...(tata && tata.trasaturi) || []])];
      if (dePar.length && J.sansa(0.6)) {
        const pond = Object.fromEntries(dePar.map(id => [id, 6]));
        T.adauga(c, T.alegePonderat(c, pond));
      } else T.adauga(c, T.alegePonderat(c));
    },
    // la maturizare (16 ani) și uneori la 25: din școală, din muncă și din ce are familia
    ponderiViata(m) {
      const S = J.S, p = {};
      if (m.educatie >= 8) { p.agronom = 3; p.inovator = 3; p.negustor = 2; }
      if (J.animale && J.animale.uvm() >= 10) p.vite = 3;
      if (J.teren && J.teren.haTotal() >= 30) p.mana_fier = 2;
      if (S.rang >= 3) p.risipitor = 2;
      if (S.rang <= 1) p.chibzuit = 2;
      return p;
    },
    maturizare(m) {
      const v = J.familie.varsta(m);
      m.trasaturi = m.trasaturi || [];
      if (v >= 16 && m.trasaturi.length < 2) {
        const id = T.alegePonderat(m, T.ponderiViata(m));
        T.adauga(m, id);
        if (id && J.S.familie.includes(m)) J.log(`${m.nume} a crescut: ${DUPA_ID[id].nume.toLowerCase()}.`);
      }
      if (v >= 25 && !m.trMatur25) {
        m.trMatur25 = true;
        if (m.trasaturi.length < 3 && J.sansa(0.35)) T.adauga(m, T.alegePonderat(m, T.ponderiViata(m)));
      }
    },
    // pentru un membru venit prin căsătorie
    aleatoare(m, n) {
      m.trasaturi = [];
      for (let i = 0; i < n; i++) T.adauga(m, T.alegePonderat(m));
    },
  });

  J.inregistreaza({
    id: 'trasaturi', ordine: 11,
    init(S) {
      const dupa = n => S.familie.find(m => m.nume === n);
      const set = (n, tr, functie) => { const m = dupa(n); if (m) { m.trasaturi = tr; if (functie) m.functie = functie; } };
      set('Ion', ['chibzuit', 'mana_fier'], 'camp');
      set('Maria', ['vite', 'negustor'], 'negustor');
      set('Gheorghe', ['agronom']);
      set('Ana', ['inovator']);
      set('Vasile', ['risipitor']);
      set('Elena', ['vite']);
    },
    migreaza(S) {
      for (const m of S.familie) {
        if (!m.trasaturi) { m.trasaturi = []; T.adauga(m, T.alegePonderat(m)); if (J.familie.varsta(m) >= 16) T.adauga(m, T.alegePonderat(m)); }
        if (m.functie === undefined) m.functie = null;
      }
    },
    laInceputLuna(S) {
      if (S.luna !== 0) return;
      for (const m of S.familie) T.maturizare(m);
    },
  });
})();
