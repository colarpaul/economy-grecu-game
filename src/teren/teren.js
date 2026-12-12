// teren/ — regiuni și climă, parcele, cumpărare, arendă, irigații, sere.
(function () {
  'use strict';
  const J = globalThis.J;

  // Tveg: temperatura medie aprilie–septembrie; ploaie: mm/an; iarna: media minimelor din ianuarie.
  // Climă din prezent, nu din 1900 (vezi cercetarea). Prețul pământului e relativ la Câmpia Română.
  const REGIUNI = [
    { id: 'campia', nume: 'Câmpia Română (Teleorman)', tara: 'România', koppen: 'Dfa', Tveg: 19, ploaie: 550, iarna: -7, pret: 1.0, de: 1900, sud: true },
    { id: 'baragan', nume: 'Bărăgan (Ialomița)', tara: 'România', koppen: 'Dfa', Tveg: 19.5, ploaie: 480, iarna: -8, pret: 0.85, de: 1900, sud: true },
    { id: 'oltenia', nume: 'Oltenia (Dolj)', tara: 'România', koppen: 'Cfa', Tveg: 19, ploaie: 580, iarna: -6, pret: 0.95, de: 1900, sud: true },
    { id: 'dobrogea', nume: 'Dobrogea (Constanța)', tara: 'România', koppen: 'BSk', Tveg: 19, ploaie: 420, iarna: -3, pret: 0.7, de: 1900, sud: true },
    { id: 'moldova', nume: 'Moldova (Iași)', tara: 'România', koppen: 'Dfb', Tveg: 17, ploaie: 540, iarna: -9, pret: 0.9, de: 1900 },
    { id: 'subcarpati', nume: 'Subcarpați (Argeș, Vâlcea)', tara: 'România', koppen: 'Dfb', Tveg: 16, ploaie: 750, iarna: -7, pret: 0.85, de: 1900, sud: true },
    { id: 'transilvania', nume: 'Transilvania (Țara Bârsei)', tara: 'România', koppen: 'Dfb', Tveg: 14.5, ploaie: 700, iarna: -11, pret: 1.1, de: 1918.95 },
    { id: 'banat', nume: 'Banat (Timiș)', tara: 'România', koppen: 'Cfa', Tveg: 18, ploaie: 630, iarna: -5, pret: 1.2, de: 1918.95 },
    { id: 'bucovina', nume: 'Bucovina (Suceava)', tara: 'România', koppen: 'Dfb', Tveg: 15, ploaie: 650, iarna: -10, pret: 0.9, de: 1918.9 },
    { id: 'basarabia', nume: 'Basarabia (Chișinău)', tara: 'România', koppen: 'Dfa', Tveg: 18, ploaie: 500, iarna: -8, pret: 0.7, de: 1918.3, panaLa: 1940.5 },
    // Europa
    { id: 'franta', nume: 'Franța – Beauce', tara: 'Franța', moneda: 'franc', koppen: 'Cfb', Tveg: 16, ploaie: 600, iarna: 0, pret: 2.0, de: 1900 },
    { id: 'germania', nume: 'Germania – Bavaria', tara: 'Germania', moneda: 'marca', koppen: 'Dfb', Tveg: 15, ploaie: 750, iarna: -5, pret: 2.2, de: 1900 },
    { id: 'italia', nume: 'Italia – Valea Padului', tara: 'Italia', moneda: 'lira_it', koppen: 'Cfa', Tveg: 20, ploaie: 800, iarna: -2, pret: 1.8, de: 1900 },
    { id: 'sicilia', nume: 'Italia – Sicilia', tara: 'Italia', moneda: 'lira_it', koppen: 'Csa', Tveg: 23, ploaie: 600, iarna: 7, pret: 1.5, de: 1900 },
    { id: 'spania', nume: 'Spania – Andaluzia', tara: 'Spania', moneda: 'peseta', koppen: 'Csa', Tveg: 22, ploaie: 550, iarna: 5, pret: 1.2, de: 1900 },
    { id: 'grecia', nume: 'Grecia – Tesalia', tara: 'Grecia', moneda: 'drahma', koppen: 'Csa', Tveg: 22, ploaie: 500, iarna: 1, pret: 1.1, de: 1900 },
    { id: 'ungaria', nume: 'Ungaria – Alföld', tara: 'Ungaria', moneda: 'coroana', koppen: 'Dfa', Tveg: 18.5, ploaie: 550, iarna: -5, pret: 1.1, de: 1900, blocEst: true },
    { id: 'polonia', nume: 'Polonia – Mazovia', tara: 'Polonia', moneda: 'rubla', koppen: 'Dfb', Tveg: 15, ploaie: 550, iarna: -7, pret: 0.8, de: 1900, blocEst: true },
    { id: 'ucraina', nume: 'Ucraina – stepa', tara: 'Ucraina', moneda: 'rubla', koppen: 'Dfa', Tveg: 18, ploaie: 450, iarna: -9, pret: 0.6, de: 1900, blocEst: true, sovietic: true },
    { id: 'anglia', nume: 'Anglia – Kent', tara: 'Marea Britanie', moneda: 'lira', koppen: 'Cfb', Tveg: 14, ploaie: 700, iarna: 1, pret: 2.5, de: 1900 },
    { id: 'olanda', nume: 'Țările de Jos', tara: 'Țările de Jos', moneda: 'gulden', koppen: 'Cfb', Tveg: 14.5, ploaie: 800, iarna: 0, pret: 3.0, de: 1900 },
  ];
  J.date.regiuni = REGIUNI;
  J.date.regiune = Object.fromEntries(REGIUNI.map(r => [r.id, r]));

  const T = (J.teren = {
    REGIUNI,
    reg: id => J.date.regiune[id],
    romanesc: id => J.date.regiune[id].tara === 'România',
    // regiune deschisă pentru cumpărare / arendă acum?
    deschisa(id) {
      const r = T.reg(id), t = J.t(), S = J.S;
      if (t < r.de || (r.panaLa && t >= r.panaLa)) return false;
      if (r.tara === 'România') {
        if (S.regim === 'comunist') return false;
        if (id !== S.regiuneAcasa && !J.progres.permis('regiuni')) return false;
        return true;
      }
      if (!J.progres.permis('europa')) return false;
      if ((t >= 1914.5 && t < 1919) || (t >= 1939.7 && t < 1946)) return false;   // război
      if (S.regim === 'comunist') return false;
      if (r.blocEst && t >= 1946 && t < 1990) return false;
      if (r.sovietic && t >= 1922 && t < 1992) return false;
      return true;
    },
    pretHa: id => 400 * T.reg(id).pret * J.bani.indice() * J.bani.pamantReal(),
    arendaHaAn: id => T.pretHa(id) * (J.t() < 1990 ? 0.06 : 0.035),
    haProprii: (doarRo) => J.S.parcele.filter(p => p.tip === 'proprietate' && (!doarRo || T.romanesc(p.regiune))).reduce((s, p) => s + p.ha, 0),
    haArenda: () => J.S.parcele.filter(p => p.tip === 'arenda').reduce((s, p) => s + p.ha, 0),
    haTotal: () => J.S.parcele.reduce((s, p) => s + p.ha, 0),
    valoarePamant: () => J.S.parcele.filter(p => p.tip === 'proprietate').reduce((s, p) => s + p.ha * T.pretHa(p.regiune), 0),
    tari() {
      const t = new Set();
      J.S.parcele.forEach(p => t.add(T.reg(p.regiune).tara));
      J.S.cladiri.forEach(c => t.add(T.reg(c.regiune).tara));
      return t;
    },
    limitaArenda() {
      const r = J.S.rang;
      return r <= 1 ? 10 : r === 2 ? 150 : Infinity;
    },

    // scorul 0–100: cât de bine crește cultura în parcela (sau regiunea) dată
    scor(culturaId, loc) {
      const c = J.date.cultura[culturaId];
      const r = T.reg(typeof loc === 'string' ? loc : loc.regiune);
      const p = typeof loc === 'string' ? {} : loc;
      const T0 = r.Tveg + (p.sera ? 8 : 0) + J.S.incalzire;
      const ploaie = r.ploaie + (p.irigat ? 400 : 0) + (p.sera ? 600 : 0);
      const dT = T0 < c.tmin ? c.tmin - T0 : T0 > c.tmax ? T0 - c.tmax : 0;
      const st = Math.max(0, 1 - dT * 0.09);
      let sa = 1;
      if (ploaie < c.apaMin) sa = Math.max(0.1, 1 - (c.apaMin - ploaie) / c.apaMin * 0.9);
      else if (ploaie > c.apaMax) sa = Math.max(0.35, 1 - (ploaie - c.apaMax) / c.apaMax * 0.8);
      let sg = 1;
      if (c.ger !== undefined && !p.sera) {
        const iarna = r.iarna + J.S.incalzire;
        if (iarna < c.ger - 3) sg = 0; else if (iarna < c.ger) sg = 0.5;
      }
      return Math.round(100 * st * sa * sg);
    },

    // ---- acțiuni ----
    nouaParcela(regiune, ha, tip, extra) {
      const p = Object.assign({ id: J.S.urmParcela++, regiune, ha, tip, cultura: null, luniRamase: 0, aniCultura: 0, calitate: 1, fertilitate: 1, irigat: false, sera: false, muncaDatorata: 0 }, extra || {});
      J.S.parcele.push(p);
      return p;
    },
    cumpara(regiune, ha) {
      ha = +ha;
      if (!(ha > 0)) return 'Alege câte hectare.';
      if (!T.deschisa(regiune)) return 'Nu poți cumpăra pământ acolo acum.';
      const cost = T.pretHa(regiune) * ha * 1.05;
      if (!J.poatePlati(cost)) return `Îți trebuie ${J.fmtBani(cost)}.`;
      J.cheltuie('Pământ cumpărat', cost);
      J.S.statistici.cumparat = (J.S.statistici.cumparat || 0) + ha;
      T.nouaParcela(regiune, ha, 'proprietate', { fertilitate: J.rand(0.85, 1.1) });
      J.log(`Ai cumpărat ${J.fmt(ha)} ha în ${T.reg(regiune).nume} cu ${J.fmtBani(cost)}.`, 'bine');
    },
    ia_in_arenda(regiune, ha) {
      ha = +ha;
      if (!(ha > 0)) return 'Alege câte hectare.';
      if (!T.deschisa(regiune)) return 'Nu poți arenda pământ acolo acum.';
      if (T.haArenda() + ha > T.limitaArenda()) return `La treapta ta poți arenda cel mult ${J.fmt(T.limitaArenda())} ha.`;
      const avans = T.arendaHaAn(regiune) * ha / 4;
      if (!J.poatePlati(avans)) return `Arendașul cere un avans de ${J.fmtBani(avans)}.`;
      J.cheltuie('Arendă', avans);
      T.nouaParcela(regiune, ha, 'arenda', { fertilitate: J.rand(0.8, 1.05), avansLuni: 3 });
      J.log(`Ai luat în arendă ${J.fmt(ha)} ha în ${T.reg(regiune).nume}.`, 'bine');
    },
    vinde(id) {
      const p = J.S.parcele.find(x => x.id === id);
      if (!p || p.tip !== 'proprietate') return;
      if (J.S.regim === 'comunist' && T.romanesc(p.regiune)) return 'În comunism pământul nu se vinde.';
      const s = T.pretHa(p.regiune) * p.ha * 0.9;
      J.venit('Pământ vândut', s);
      J.S.parcele = J.S.parcele.filter(x => x !== p);
      J.log(`Ai vândut ${J.fmt(p.ha)} ha cu ${J.fmtBani(s)}.`);
    },
    renuntaArenda(id) {
      J.S.parcele = J.S.parcele.filter(x => !(x.id === id && x.tip === 'arenda'));
    },
    imparte(id, ha) {
      const p = J.S.parcele.find(x => x.id === id);
      ha = +ha;
      if (!p || !(ha > 0) || ha >= p.ha) return 'Alege o suprafață mai mică decât parcela.';
      p.ha -= ha;
      const n = T.nouaParcela(p.regiune, ha, p.tip, { cultura: p.cultura, luniRamase: p.luniRamase, aniCultura: p.aniCultura, calitate: p.calitate, fertilitate: p.fertilitate, irigat: p.irigat, sera: p.sera });
      return n;
    },
    uneste(id) {
      // unește parcela cu altele goale de același tip din aceeași regiune
      const p = J.S.parcele.find(x => x.id === id);
      if (!p) return;
      const alte = J.S.parcele.filter(x => x !== p && x.regiune === p.regiune && x.tip === p.tip && x.cultura === p.cultura && x.irigat === p.irigat && x.sera === p.sera && x.luniRamase === p.luniRamase && x.aniCultura === p.aniCultura);
      for (const a of alte) {
        p.fertilitate = (p.fertilitate * p.ha + a.fertilitate * a.ha) / (p.ha + a.ha);
        p.ha += a.ha;
      }
      J.S.parcele = J.S.parcele.filter(x => !alte.includes(x));
      return alte.length;
    },
    costIrigatie: p => J.nom(40) * p.ha,
    iriga(id) {
      const p = J.S.parcele.find(x => x.id === id);
      if (!p || p.irigat) return;
      if (J.t() < 1920) return 'Irigațiile se pot face din 1920.';
      if (J.S.regim === 'comunist') return 'În comunism irigațiile le face statul.';
      const c = T.costIrigatie(p);
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Investiții', c); p.irigat = true;
    },
    costSera: p => J.nom(600) * p.ha,
    sera(id) {
      const p = J.S.parcele.find(x => x.id === id);
      if (!p || p.sera) return;
      if (J.t() < 1960 || J.S.regim === 'comunist') return 'Serele se deschid după 1960, cu economie liberă.';
      if (p.ha > 5) return 'O seră poate acoperi cel mult 5 ha. Împarte parcela.';
      const c = T.costSera(p);
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Investiții', c); p.sera = true; p.irigat = true;
    },
    // banca vinde pământul pentru datorii
    executareSilita() {
      const S = J.S;
      const lista = S.parcele.filter(p => p.tip === 'proprietate').sort((a, b) => b.ha - a.ha);
      for (const p of lista) {
        if (S.datorie <= (T.valoarePamant() + J.ateliere.valoare()) * 0.5) break;
        const s = T.pretHa(p.regiune) * p.ha * 0.7;
        S.datorie = Math.max(0, S.datorie - s);
        S.parcele = S.parcele.filter(x => x !== p);
        J.log(`Banca a scos la licitație ${J.fmt(p.ha)} ha pentru datorii.`, 'rau');
      }
    },
  });

  J.inregistreaza({
    id: 'teren', ordine: 20,
    init(S, opt) {
      S.regiuneAcasa = opt.regiune || 'campia';
      S.parcele = []; S.urmParcela = 1; S.incalzire = 0;
      S.aratLuna = 0;
      T.nouaParcela(S.regiuneAcasa, 1.5, 'proprietate', { cultura: 'grau', luniRamase: 7, nume: 'Țarina de la drum' });
      T.nouaParcela(S.regiuneAcasa, 1.5, 'proprietate', { nume: 'Țarina din vale' });
      T.nouaParcela(S.regiuneAcasa, 0.25, 'proprietate', { nume: 'Grădina' });
    },
    lunar(S) {
      // arenda se plătește lunar (după avans)
      let arenda = 0;
      for (const p of S.parcele) {
        if (p.tip !== 'arenda' || p.inghetat) continue;
        if (p.avansLuni > 0) { p.avansLuni--; continue; }
        arenda += T.arendaHaAn(p.regiune) * p.ha / 12;
      }
      J.cheltuie('Arendă', arenda);
      // impozitul funciar, în decembrie
      if (S.luna === 11) J.cheltuie('Impozit pe pământ', J.nom(1.5) * T.haProprii());
      S.aratLuna = 0;
    },
  });
})();
