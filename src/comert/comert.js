// comert/ — piețe, prețuri, transport, saturație, produse perisabile.
(function () {
  'use strict';
  const J = globalThis.J;

  const PIETE = [
    { id: 'sat', nume: 'Târgul din sat', vinde: 0.72, cumpara: 1.15, adanc: 1, transport: 0, permis: null },
    { id: 'oras', nume: 'Orașul de reședință', vinde: 0.9, cumpara: 1.05, adanc: 6, transport: 3, permis: 'oras' },
    { id: 'port', nume: 'Porturile Brăila, Galați, Constanța', vinde: 1.0, cumpara: 1.0, adanc: 40, transport: 6, permis: 'port' },
    { id: 'export', nume: 'Export în Europa', vinde: 1.15, cumpara: 1.1, adanc: 150, transport: 12, permis: 'export' },
    { id: 'bursa', nume: 'Bursele europene', vinde: 1.2, cumpara: 1.1, adanc: 300, transport: 13, permis: 'bursa_eu' },
  ];
  // bursele europene: fiecare plătește mai bine anumite mărfuri
  const BURSE = [
    { id: 'viena', oras: 'Viena', nume: 'Bursa de mărfuri din Viena', bunuri: ['grau', 'secara', 'orz', 'porumb', 'faina'], bonus: 1.06 },
    { id: 'budapesta', oras: 'Budapesta', nume: 'Bursa din Budapesta', bunuri: ['carne', 'mezeluri', 'branza', 'unt', 'lana', 'piei', 'piele'], bonus: 1.06 },
    { id: 'munchen', oras: 'München', nume: 'Bursa din München', bunuri: ['orz', 'hamei', 'bere', 'cartof'], bonus: 1.08 },
    { id: 'rotterdam', oras: 'Rotterdam', nume: 'Bursa din Rotterdam', bunuri: ['floarea', 'rapita', 'soia', 'ulei', 'zahar', 'tutun'], bonus: 1.06 },
  ];
  const PLATA_LA_SOSIRE = new Set(['port', 'export', 'bursa']);
  const HRANA = new Set(['grau', 'porumb', 'secara', 'orz', 'faina', 'cartof', 'fasole', 'paine']);
  // greutatea unei unități, în tone (pentru transport)
  const GREUTATE = { t: 1, 'm³': 0.7, hl: 0.1, mii: 0.06, buc: 0.005, m: 0.0005, 'per.': 0.002, MWh: 0 };
  const SEZON_AGRI = [1.08, 1.1, 1.12, 1.14, 1.12, 1.05, 0.9, 0.85, 0.88, 0.92, 0.98, 1.04];
  const TARI_EXPORT = [
    { tara: 'Germania', moneda: 'marca' }, { tara: 'Franța', moneda: 'franc' }, { tara: 'Marea Britanie', moneda: 'lira' },
    { tara: 'Austro-Ungaria / Austria', moneda: 'coroana' }, { tara: 'Italia', moneda: 'lira_it' }, { tara: 'Statele Unite', moneda: 'dolar' },
  ];

  function factorReal(cat) {
    const B = J.bani, sr = B.salariuReal(), ag = B.agriReal();
    switch (cat) {
      case 'agri': return ag;
      case 'anim': return ag * Math.pow(sr, 0.25);
      case 'proc': return (ag + 1) / 2 * Math.pow(sr, 0.2);
      case 'ind': return Math.pow(sr, 0.3);
      default: return 1;
    }
  }

  const C = (J.comert = {
    PIETE, TARI_EXPORT, BURSE, PLATA_LA_SOSIRE, GREUTATE,
    piata: id => PIETE.find(p => p.id === id),
    bursa: () => BURSE[J.S.bursaAleasa || 0],
    greutate: b => GREUTATE[J.date.bun[b].unit] ?? 1,
    motivInchis(id) {
      if (id === 'sat') return null;
      if (J.S.regim === 'comunist') return 'În comunism comerțul privat e interzis.';
      if (J.reputatie && J.reputatie.piataBlocata(id)) return 'Negustorii de aici refuză să cumpere de la tine (onestitate proastă).';
      if (J.echip && J.echip.doarLocal()) return 'Cu roaba ajungi doar la târgul din sat: îți trebuie o căruță și animale de tracțiune.';
      return null;
    },
    deschisa(id) {
      const p = C.piata(id);
      if (C.motivInchis(id)) return false;
      if (J.S.regim === 'comunist') return id === 'sat';
      if (id === 'export' && ((J.t() >= 1916.6 && J.t() < 1919) || (J.t() >= 1941.4 && J.t() < 1946))) return false;
      return !p.permis || J.progres.permis(p.permis);
    },
    pretBaza(b) {
      const bun = J.date.bun[b];
      if (!bun) return 0;
      if (!J.S.zgomot[b]) J.S.zgomot[b] = 1;
      let p = bun.pret * J.bani.indice() * factorReal(bun.cat) * J.S.zgomot[b] * J.efect('pret_' + bun.cat) * J.efect('pret') * J.efect('pretbun_' + b);
      if (bun.cat === 'agri') p *= SEZON_AGRI[J.S.luna] / (0.5 + 0.5 * J.S.anAgricol);
      return p;
    },
    adancime(b, m) {
      const bun = J.date.bun[b];
      let k = 1;
      // prețul de referință al pieței județene și camionul rapid: orașul absoarbe mai mult
      if (m === 'oras' && ((J.S.influenta || 1) >= 2 || (J.echip && J.echip.rapid()))) k *= 1.5;
      if (m === 'oras' && J.lume) k *= 1 + 0.15 * (J.lume.nivelOras(J.lume.orasResedinta()) - 1);
      return Math.max(0.01, bun.adanc * C.piata(m).adanc * k * (1 + (J.t() - 1900) / 40));
    },
    transport(b, m) {
      const g = GREUTATE[J.date.bun[b].unit] ?? 1;
      // drumurile epocii (pământ → pietruit → asfalt → noduri logistice), proiectele de infrastructură, convoaiele
      const drum = J.lume ? J.lume.factorTransport(m) : 1;
      const convoi = (J.S.influenta || 1) >= 3 ? 0.85 : 1;
      const langaOras = 1 - 0.3 * J.teren.parteLangaOras();
      const comunal = J.S.comunitate && J.S.comunitate.drum_comunal ? 0.92 : 1;
      return C.piata(m).transport * g * drum * convoi * langaOras * comunal * J.tehno.transport() * J.bani.indice() * Math.sqrt(J.bani.salariuReal());
    },
    // prețul mediu pe unitate pentru q unități (q=0: prețul marginal)
    pret(b, m, dir, q) {
      q = q || 0;
      const P = C.piata(m), D = C.adancime(b, m);
      const v = (J.S.vandut[m] && J.S.vandut[m][b]) || 0;
      const baza = C.pretBaza(b);
      if (dir === 'vinde') {
        const sat = 1 / (1 + Math.max(0, v + q / 2) / D);
        return Math.max(0, baza * P.vinde * sat * C.bonusNegociere() * C.bonusVanzare(b, m) - C.transport(b, m));
      }
      const sat = 1 + Math.max(0, -v + q / 2) / D;
      return baza * P.cumpara * sat * J.trasaturi.mult('pretCumparare') * (J.reputatie ? J.reputatie.reducereFurnizori() : 1) + C.transport(b, m);
    },
    // negustorul familiei, vama, parteneriatele cu rivalii, bursa aleasă
    bonusVanzare(b, m) {
      let k = J.trasaturi.mult('pretVanzare');
      if (PLATA_LA_SOSIRE.has(m) && J.reputatie) k *= J.reputatie.taxeVamale();
      if (m !== 'sat' && J.rivali) k *= J.rivali.bonusPret(b);
      if (m === 'bursa' && C.bursa().bunuri.includes(b)) k *= C.bursa().bonus;
      return k;
    },
    bonusNegociere() {
      // un membru cu școală negociază mai bine
      const e = Math.max(0, ...J.S.familie.filter(m => m.rol === 'gospodarie').map(m => m.educatie));
      return 1 + Math.min(e, 16) * 0.004;
    },
    vinde(b, m, q) {
      if (!C.deschisa(m)) return 'Piața nu e deschisă pentru tine.';
      q = Math.min(+q, J.stoc(b));
      if (!(q > 0)) return;
      const S = J.S, p = C.pret(b, m, 'vinde', q);
      J.scoateStoc(b, q);
      S.vandut[m] = S.vandut[m] || {};
      S.vandut[m][b] = (S.vandut[m][b] || 0) + q;
      S.statistici.vanzari = (S.statistici.vanzari || 0) + J.real(p * q);
      if (m !== 'sat') {
        S.vanzariLuna = (S.vanzariLuna || 0) + 1;
        S.toneTransportLuna = (S.toneTransportLuna || 0) + q * C.greutate(b);
        // specula în vreme de criză: grâne vândute scump când lumea flămânzește
        if (HRANA.has(b) && J.efect('pret_agri') >= 1.3 && J.reputatie && (S.speculaAn || 0) < 10) {
          S.speculaAn = (S.speculaAn || 0) + 1;
          J.reputatie.onestitate(-1);
          if (S.speculaAn === 1) J.log('Vinzi grâne scump în vreme de criză: lumea zice că faci speculă (onestitatea scade).', 'rau');
        }
      }
      // la port, la export și la bursă marfa pleacă cu transportul; banii vin la sosire
      if (PLATA_LA_SOSIRE.has(m) && J.transport) J.transport.trimite({ piata: m, bun: b, q, plata: p * q });
      else {
        J.venit('Vânzări', p * q);
        if (m === 'oras' && J.transport) J.transport.trimite({ piata: m, bun: b, q, plata: 0, valoare: p * q });
      }
      return p * q;
    },
    cumpara(b, m, q) {
      if (!C.deschisa(m)) return 'Piața nu e deschisă pentru tine.';
      q = +q;
      if (!(q > 0)) return;
      if (m !== 'sat' && J.reputatie && J.reputatie.piataBlocata(m)) return 'Negustorii de aici nu fac afaceri cu tine acum.';
      const p = C.pret(b, m, 'cumpara', q);
      if (!J.poatePlati(p * q)) return `Îți trebuie ${J.fmtBani(p * q)}.`;
      J.cheltuie('Cumpărături', p * q);
      J.adaugaStoc(b, q);
      J.S.vandut[m] = J.S.vandut[m] || {};
      J.S.vandut[m][b] = (J.S.vandut[m][b] || 0) - q;
    },
    // ce păstrează familia: hrană pe un an și furaje pentru o iarnă
    rezerva(b) {
      const S = J.S;
      const oameni = S.familie.length;
      let r = 0;
      const hranaAn = oameni * 0.018 * 12;
      if (b === 'porumb') r += hranaAn;
      if (b === 'grau') r += Math.max(0, hranaAn - J.stoc('porumb'));
      let fan = 0, porumb = 0, ovaz = 0;
      for (const [rs, n] of Object.entries(S.animale)) {
        const sp = J.date.specie[J.date.rasa[rs].specie];
        fan += sp.fan * n; porumb += (sp.graunte.porumb || 0) * n; ovaz += (sp.graunte.ovaz || 0) * n;
      }
      if (b === 'fan') r += fan;
      if (b === 'porumb') r += porumb;
      if (b === 'ovaz') r += ovaz;
      // intrările atelierelor pe 2 luni
      for (const c of S.cladiri) {
        if (!c.activ) continue;
        const d = J.date.cladire[c.tip];
        for (const v of d.variante) if (v.intra[b]) r += v.intra[b] * c.nivel * 2;
      }
      return r;
    },
    // pierderile din hambar: grânele și fânul se strică puțin în fiecare lună, mai puțin în silozuri
    pierderiHambar() {
      const S = J.S;
      return 0.005 * J.trasaturi.mult('depozitare') * (J.echip ? J.echip.pierderiHambar() : 1) * (S.comunitate && S.comunitate.siloz_comunal ? 0.5 : 1);
    },
    vindeSurplus(m) {
      let total = 0;
      for (const b of Object.keys(J.S.stoc)) {
        if (J.date.bun[b].intern) continue;
        const q = J.stoc(b) - C.rezerva(b);
        if (q > 1e-6) total += C.vinde(b, m, q) || 0;
      }
      return total;
    },
  });

  J.inregistreaza({
    id: 'comert', ordine: 60,
    init(S) { S.vandut = {}; S.zgomot = {}; S.bursaAleasa = 0; },
    migreaza(S) { if (S.bursaAleasa === undefined) S.bursaAleasa = 0; },
    lunar(S) {
      const ph = C.pierderiHambar();
      S.pierdutHambar = 0;
      if (ph > 0) for (const b of Object.keys(S.stoc)) {
        const bun = J.date.bun[b];
        if (!bun || bun.strica || bun.intern || bun.unit !== 't' || (bun.cat !== 'agri' && bun.id !== 'faina')) continue;
        const q = J.stoc(b) * ph;
        J.scoateStoc(b, q);
        S.pierdutHambar += J.real(q * C.pretBaza(b));
      }
      // produsele perisabile: partea care s-ar strica se vinde la târg; restul rămâne
      let castig = 0;
      for (const b of Object.keys(S.stoc)) {
        const bun = J.date.bun[b];
        if (!bun.strica) continue;
        const q = J.stoc(b) * bun.strica;
        if (q <= 1e-6) continue;
        const piata = C.deschisa('oras') && C.pret(b, 'oras', 'vinde', q) > C.pret(b, 'sat', 'vinde', q) ? 'oras' : 'sat';
        castig += C.vinde(b, piata, q) || 0;
      }
      S.perisabileVandute = castig;
      // piețele își revin
      for (const m of Object.keys(S.vandut)) for (const b of Object.keys(S.vandut[m])) {
        S.vandut[m][b] *= 0.45;
        if (Math.abs(S.vandut[m][b]) < 1e-4) delete S.vandut[m][b];
      }
      // prețurile se mișcă puțin
      for (const b of Object.keys(J.date.bun)) {
        const z = S.zgomot[b] || 1;
        S.zgomot[b] = J.clamp(z * 0.85 + 0.15 + J.rand(-0.05, 0.05), 0.7, 1.35);
      }
    },
  });
})();
