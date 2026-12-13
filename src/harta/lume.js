// harta/lume.js — partea din joc a hărții vii: orașe, drumuri pe epoci, orașe care cresc,
// proiecte de infrastructură și ce se trimite hărții (harta.html) ca s-o deseneze.
(function () {
  'use strict';
  const J = globalThis.J;

  // lon, lat — aceleași nume ca în harta.html
  const ORASE = {
    'București': [26.1, 44.43], 'Cluj-Napoca': [23.6, 46.77], 'Iași': [27.6, 47.16], 'Timișoara': [21.23, 45.76], 'Constanța': [28.6, 44.18],
    'Brașov': [25.59, 45.65], 'Chișinău': [28.86, 47.01], 'Craiova': [23.8, 44.32], 'Brăila': [27.97, 45.27], 'Galați': [28.05, 45.43],
    'Sibiu': [24.15, 45.79], 'Suceava': [26.25, 47.65], 'Pitești': [24.87, 44.86], 'Alexandria': [25.33, 43.97], 'Călărași': [27.33, 44.2],
    'Viena': [16.37, 48.21], 'Budapesta': [19.04, 47.5], 'München': [11.58, 48.14], 'Rotterdam': [4.48, 51.92], 'Paris': [2.35, 48.86],
    'Berlin': [13.4, 52.52], 'Hamburg': [9.99, 53.55], 'Londra': [-0.13, 51.51], 'Milano': [9.19, 45.46], 'Palermo': [13.36, 38.12],
    'Sevilla': [-5.98, 37.39], 'Salonic': [22.94, 40.64], 'Varșovia': [21.01, 52.23], 'Odesa': [30.73, 46.48], 'Amsterdam': [4.9, 52.37],
    'Bologna': [11.34, 44.49], 'Reims': [4.03, 49.26],
  };
  // unde e satul și orașul de reședință al fiecărei regiuni
  const REGIUNI = {
    campia: { sat: [25.2, 44.12], oras: 'Alexandria' }, baragan: { sat: [27.1, 44.35], oras: 'Călărași' }, oltenia: { sat: [23.6, 44.15], oras: 'Craiova' },
    dobrogea: { sat: [28.3, 44.35], oras: 'Constanța' }, moldova: { sat: [27.35, 47.05], oras: 'Iași' }, subcarpati: { sat: [24.6, 45.0], oras: 'Pitești' },
    transilvania: { sat: [25.4, 45.75], oras: 'Brașov' }, banat: { sat: [21.0, 45.65], oras: 'Timișoara' }, bucovina: { sat: [26.0, 47.55], oras: 'Suceava' },
    basarabia: { sat: [28.6, 46.9], oras: 'Chișinău' },
    franta: { sat: [1.6, 48.3], oras: 'Paris' }, germania: { sat: [11.9, 48.4], oras: 'München' }, italia: { sat: [10.6, 45.1], oras: 'Milano' },
    sicilia: { sat: [14.0, 37.6], oras: 'Palermo' }, spania: { sat: [-5.0, 37.6], oras: 'Sevilla' }, grecia: { sat: [22.4, 39.6], oras: 'Salonic' },
    ungaria: { sat: [20.0, 46.8], oras: 'Budapesta' }, polonia: { sat: [21.2, 52.0], oras: 'Varșovia' }, ucraina: { sat: [32.5, 47.0], oras: 'Odesa' },
    anglia: { sat: [0.8, 51.2], oras: 'Londra' }, olanda: { sat: [5.3, 52.1], oras: 'Amsterdam' },
  };
  const PORTURI = ['Brăila', 'Galați', 'Constanța'];
  const ORASE_MARI = ['București', 'Cluj-Napoca', 'Iași', 'Timișoara'];
  const EXPORT = { 'Germania': 'Hamburg', 'Franța': 'Paris', 'Marea Britanie': 'Londra', 'Austro-Ungaria / Austria': 'Viena', 'Italia': 'Milano', 'Statele Unite': 'Hamburg' };
  const DRUMURI = ['', 'drumuri de pământ', 'drumuri pietruite', 'șosele asfaltate', 'autostrăzi și noduri logistice'];
  const CLADIRI_ORAS = ['', '', 'Siloz județean', 'Bursă agricolă', 'Port / gară'];

  const km = (a, b) => {
    const R = 6371, D = Math.PI / 180;
    const dLat = (b[1] - a[1]) * D, dLon = (b[0] - a[0]) * D;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  };

  const L = (J.lume = {
    ORASE, REGIUNI, PORTURI, ORASE_MARI, DRUMURI, CLADIRI_ORAS,
    km,
    sat: reg => (REGIUNI[reg] || REGIUNI.campia).sat,
    orasResedinta: reg => (REGIUNI[reg || J.S.regiuneAcasa] || REGIUNI.campia).oras,
    portApropiat(reg) {
      const s = L.sat(reg || J.S.regiuneAcasa);
      return PORTURI.slice().sort((a, b) => km(s, ORASE[a]) - km(s, ORASE[b]))[0];
    },
    // unde merge marfa vândută pe o piață
    destinatie(piata) {
      const S = J.S;
      if (piata === 'oras') return L.orasResedinta();
      if (piata === 'port') return L.portApropiat();
      if (piata === 'export') return EXPORT[(J.comert.TARI_EXPORT[(J.ui && J.ui.taraExport) || 0] || {}).tara] || 'Viena';
      if (piata === 'bursa') return J.comert.bursa().oras;
      return null;
    },
    distanta: oras => km(L.sat(J.S.regiuneAcasa), ORASE[oras] || L.sat(J.S.regiuneAcasa)),
    // ---- drumurile ----
    // după an, plus comerțul regional al familiei și drumul comunal
    nivelDrum() {
      const S = J.S, t = J.t();
      let n = t < 1925 ? 1 : t < 1965 ? 2 : t < 2000 ? 3 : 4;
      const comert = S.comertRegional || 0;
      if ((comert > 3000 || (S.comunitate && S.comunitate.drum_comunal)) && n < 4) n++;
      return Math.min(4, n);
    },
    factorDrum: n => [1, 1, 0.8, 0.6, 0.45][n],
    tren: () => J.tehno.are('tren'),
    factorTransport(piata) {
      let f = L.factorDrum(L.nivelDrum());
      const dest = L.destinatie(piata);
      if (dest && L.areDrumDirect(dest)) f *= 0.65;
      return f;
    },
    zileDrum(piata) {
      const dest = L.destinatie(piata);
      const d = dest ? L.distanta(dest) : 20;
      const viteza = [0, 25, 35, 60, 90][L.nivelDrum()];   // km pe zi cu căruța sau camionul epocii
      let z = d / viteza * J.echip.zileTransport();
      if (L.tren() && d > 80) z *= 0.4;
      if (dest && L.areDrumDirect(dest)) z *= 0.6;
      return Math.max(1, Math.round(z));
    },
    // ---- orașele cresc cu marfa primită și cu investițiile ----
    oras: n => (J.S.orase[n] = J.S.orase[n] || { marfa: 0, investitii: 0 }),
    nivelOras(n) {
      const o = J.S.orase[n];
      if (!o) return 1;
      const v = o.marfa + o.investitii / 20;
      return v >= 1500 ? 4 : v >= 300 ? 3 : v >= 50 ? 2 : 1;
    },
    primeste(n, tone) {
      if (!n) return;
      const o = L.oras(n), inainte = L.nivelOras(n);
      o.marfa += tone;
      const dupa = L.nivelOras(n);
      if (dupa > inainte) J.log(`${n} crește cu marfa ta: s-a deschis ${CLADIRI_ORAS[dupa]}.`, 'bine');
    },
    // ---- proiecte de infrastructură cofinanțate ----
    areDrumDirect: oras => (J.S.infra || []).some(x => x.oras === oras),
    proiecte() {
      const S = J.S, inf = S.influenta || 1;
      const tinte = [L.orasResedinta()];
      if (inf >= 3) tinte.push(...ORASE_MARI, L.portApropiat());
      return [...new Set(tinte)].map(oras => {
        const d = L.distanta(oras);
        return { oras, km: Math.round(d), pod: L.treceRau(oras), cost: J.nom(80 + d * 7) * Math.sqrt(J.bani.salariuReal()), facut: L.areDrumDirect(oras), inf: oras === L.orasResedinta() ? 2 : 3 };
      });
    },
    // drumul trece peste Dunăre, Olt, Prut sau Mureș?
    treceRau(oras) {
      const s = L.sat(J.S.regiuneAcasa), o = ORASE[oras];
      const dunare = lat => lat < 44.6 && lat > 43.6;
      return (s[1] < 44.5 && o[1] > 44.5) || (s[1] > 44.5 && o[1] < 44.5) || Math.abs(s[0] - o[0]) > 2.5 || dunare(s[1]) !== dunare(o[1]);
    },
    construiesteDrum(oras) {
      const S = J.S, p = L.proiecte().find(x => x.oras === oras);
      if (!p) return 'Proiectul nu e disponibil.';
      if (p.facut) return 'Drumul există deja.';
      if (S.regim === 'comunist') return 'În comunism drumurile le face statul.';
      if ((S.influenta || 1) < p.inf) return `Cere influență ${J.reputatie.NIVELURI[p.inf].nume.toLowerCase()}.`;
      if (!J.poatePlati(p.cost)) return `Îți trebuie ${J.fmtBani(p.cost)}.`;
      J.cheltuie('Infrastructură', p.cost);
      S.infra.push({ oras, pod: p.pod, an: J.t() });
      L.oras(oras).investitii += J.real(p.cost);
      J.reputatie.prestigiu(5, `drum ${p.pod ? 'și pod ' : ''}spre ${oras}`);
      J.log(`Ai cofinanțat un drum asfaltat${p.pod ? ' cu pod' : ''} de la fermă la ${oras}. Transportul acolo e mai ieftin și mai rapid.`, 'bine');
    },
    // ---- ce primește harta ----
    stareHarta() {
      const S = J.S;
      const nume = id => { const m = J.familie.persoana(id); return m ? m.nume : null; };
      return {
        an: S.an, luna: S.luna, familie: S.numeFamilie,
        acasa: { regiune: S.regiuneAcasa, sat: L.sat(S.regiuneAcasa), oras: L.orasResedinta() },
        regiuni: [...new Set(S.parcele.map(p => p.regiune))].map(r => ({ id: r, sat: L.sat(r), nume: J.teren.reg(r).nume })),
        parcele: S.parcele.map(p => {
          const c = p.cultura ? J.date.cultura[p.cultura] : null;
          return {
            id: p.id, regiune: p.regiune, ha: p.ha, nume: p.nume || 'Parcela ' + p.id, tip: p.tip, loc: p.loc || 'camp',
            stare: J.culturi.stareVizuala(p), cultura: c ? c.nume : null, perena: !!(c && c.perena), fert: Math.round(p.fertilitate * 100),
            zile: J.culturi.zileRamase(p), irigat: p.irigat, sera: p.sera, gata: J.culturi.gata(p), anuala: !!(c && !c.perena),
            responsabil: nume(p.responsabil), poateIriga: !p.irigat && J.t() >= 1920 && S.regim !== 'comunist',
            utilaj: J.echip.item('camp').nume,
            seminte: !p.cultura && !p.inghetat ? J.date.culturi.filter(x => J.culturi.disponibila(x) && J.culturi.poateSemana(x, S.luna) && (!x.sera || p.sera))
              .map(x => ({ id: x.id, nume: x.nume, scor: J.teren.scor(x.id, p) })).sort((a, b) => b.scor - a.scor).slice(0, 6) : null,
          };
        }),
        transporturi: (S.transporturi || []).map(t => ({
          id: t.id, de: L.sat(t.de || S.regiuneAcasa), la: t.la, laCoord: ORASE[t.la] || null, progres: Math.min(1, t.zileMerse / t.zileTotal),
          zileMerse: t.zileMerse, zileTotal: t.zileTotal, marfa: t.text, valoare: J.fmtBani(t.incasat || t.valoare), vehicul: t.vehicul, ep: (J.date.echipament[t.vehicul] || {}).ep || 1,
          evenimente: t.evenimente, platit: t.platit,
        })),
        drum: L.nivelDrum(), numeDrum: DRUMURI[L.nivelDrum()], tren: L.tren(),
        orase: Object.keys(S.orase).map(n => ({ nume: n, nivel: L.nivelOras(n), cladiri: CLADIRI_ORAS.slice(2, L.nivelOras(n) + 1) })),
        infra: (S.infra || []).map(x => ({ oras: x.oras, coord: ORASE[x.oras], pod: x.pod })),
        rivali: J.rivali ? J.rivali.pentruHarta() : [],
        comunism: S.regim === 'comunist',
      };
    },
  });

  J.inregistreaza({
    id: 'lume', ordine: 89,
    init(S) { S.orase = {}; S.infra = []; S.comertRegional = 0; },
    migreaza(S) { if (!S.orase) S.orase = {}; if (!S.infra) S.infra = []; if (S.comertRegional === undefined) S.comertRegional = 0; },
    lunar(S) {
      // comerțul regional al ultimilor ani (lei 1900, se estompează)
      S.comertRegional = (S.comertRegional || 0) * 0.985;
      const v = Object.entries(S.contLuna.venituri).filter(([k]) => /Vânzări|Contracte/.test(k)).reduce((s, [, x]) => s + x, 0);
      S.comertRegional += J.real(v);
      const inainte = S.nivelDrumVazut || 1, acum = L.nivelDrum();
      if (acum > inainte) J.log(`Drumurile din jur s-au modernizat: acum sunt ${DRUMURI[acum]}. Transportul e mai ieftin și mai rapid.`, 'bine');
      S.nivelDrumVazut = acum;
    },
  });
})();
