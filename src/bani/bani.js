// bani/ — lei, inflație, cursuri, depozit CEC, credit, aur, bursă, reforme monetare.
// Toate prețurile din date sunt în „lei 1900” (valoare reală). J.nom() le transformă
// în leii epocii curente. Reformele monetare sunt salturi în tabelul INDICE.
(function () {
  'use strict';
  const J = globalThis.J;

  // Lei nominali (moneda epocii) pentru 1 leu din 1900. Valori stilizate, de echilibru.
  const INDICE = [
    [1900, 1], [1913.5, 1.1], [1916.6, 1.6], [1918.9, 3.5], [1920, 8], [1922, 15], [1925, 28], [1929, 32],
    [1932, 24], [1934, 22], [1938, 30], [1940, 40], [1942, 90], [1944.6, 300], [1945.5, 2000], [1946.5, 30000],
    [1947.58, 1000000],
    [1947.58, 50], [1950, 120], [1952, 200],          // 15 aug 1947: 20.000 lei vechi = 1 leu
    [1952, 10], [1965, 11], [1975, 12], [1982, 16], [1989.9, 20],   // ian 1952: 20 = 1
    [1990.5, 30], [1991.9, 150], [1993.9, 1200], [1995, 2000], [1997.9, 8000], [1999.9, 20000], [2002, 35000],
    [2005.5, 42000],
    [2005.5, 4.2], [2010, 5.5], [2015, 6], [2020, 7], [2022, 8], [2024, 9.5], [2026, 10.3], [2031, 12],  // iul 2005: 10.000 = 1
  ];
  // salariu real (productivitate) față de 1900
  const SALARIU_REAL = [[1900, 1], [1914, 1.1], [1920, 0.8], [1928, 1.2], [1938, 1.3], [1945, 0.6], [1950, 0.9], [1960, 1.6], [1975, 2.6], [1989, 2.6], [1992, 2.0], [2000, 2.2], [2007, 4], [2015, 5.5], [2026, 8], [2031, 9]];
  // prețul real al produselor agricole (criza din 1929, scumpiri de război)
  const AGRI_REAL = [[1900, 1], [1914, 1], [1917, 1.6], [1920, 1.2], [1928, 1], [1930, 0.65], [1932, 0.5], [1934, 0.55], [1937, 0.8], [1940, 0.95], [1946, 1.3], [1950, 0.9], [1990, 0.8], [2000, 0.7], [2007, 0.75], [2021, 0.8], [2022, 1.05], [2024, 0.8], [2031, 0.8]];
  // prețul real al pământului
  const PAMANT_REAL = [[1900, 1], [1913, 1.1], [1920, 0.7], [1930, 0.5], [1938, 0.7], [1946, 0.5], [1990, 0.2], [2000, 0.6], [2007, 3], [2015, 6], [2026, 9], [2031, 10]];
  // prețul real al aurului
  const AUR_REAL = [[1900, 1], [1914, 1], [1920, 1.2], [1934, 1.6], [1946, 3], [1971, 1.2], [1980, 5], [1990, 2], [2000, 1.8], [2011, 6], [2020, 8], [2026, 16], [2031, 15]];
  // dobânzi anuale la credit / depozit (nominal)
  const DOBANDA = [[1900, 0.08], [1914, 0.09], [1920, 0.12], [1929, 0.12], [1934, 0.08], [1946, 0.2], [1950, 0.03], [1990, 0.3], [1993, 0.8], [1997, 0.6], [2000, 0.4], [2004, 0.18], [2007, 0.09], [2015, 0.05], [2022, 0.09], [2026, 0.08]];
  // indice de preț generic al străinătății (pentru cursuri)
  const INDICE_STRAIN = [[1900, 1], [1914, 1], [1920, 2], [1940, 2.5], [1950, 4], [1970, 6], [1990, 15], [2026, 30]];

  const MONEDE = {
    franc: { nume: 'franc francez', par: 1.0, simbol: 'F' },
    lira_it: { nume: 'liră italiană', par: 1.0, simbol: '₤' },
    coroana: { nume: 'coroană austro-ungară', par: 1.05, simbol: 'K' },
    marca: { nume: 'marcă germană', par: 1.23, simbol: 'ℳ' },
    rubla: { nume: 'rublă rusească', par: 2.66, simbol: '₽' },
    dolar: { nume: 'dolar american', par: 5.18, simbol: '$' },
    lira: { nume: 'liră sterlină', par: 25.22, simbol: '£' },
    peseta: { nume: 'pesetă', par: 1.0, simbol: 'Pts' },
    drahma: { nume: 'drahmă', par: 1.0, simbol: 'Δρ' },
    gulden: { nume: 'gulden olandez', par: 2.08, simbol: 'ƒ' },
  };
  const EURO = [[2002, 3.1], [2005, 3.6], [2007, 3.34], [2010, 4.2], [2015, 4.45], [2020, 4.84], [2026, 5.05], [2031, 5.3]];
  const ZONA_EURO = { franc: 2002, lira_it: 2002, marca: 2002, peseta: 2002, drahma: 2002, gulden: 2002, coroana: 2002 };

  const B = (J.bani = {
    MONEDE,
    indice: (t) => J.tabel(INDICE, t === undefined ? J.t() : t),
    salariuReal: (t) => J.tabel(SALARIU_REAL, t === undefined ? J.t() : t),
    agriReal: (t) => J.tabel(AGRI_REAL, t === undefined ? J.t() : t),
    pamantReal: (t) => J.tabel(PAMANT_REAL, t === undefined ? J.t() : t),
    aurReal: (t) => J.tabel(AUR_REAL, t === undefined ? J.t() : t),
    dobanda: () => J.tabel(DOBANDA, J.t(), true),
    numeMoneda() {
      const t = J.t();
      if (t < 1947.58) return 'lei';
      if (t < 1952) return 'lei (1947)';
      if (t < 2005.5) return 'lei (1952)';
      return 'lei noi (RON)';
    },
    // salariul unui zilier pe zi, în lei nominali
    zi: () => 2 * B.indice() * B.salariuReal(),
    // prețul aurului, lei nominali pe gram
    pretAur: () => (1 / 0.29032) * B.indice() * B.aurReal(),
    // lei pentru o unitate de monedă străină
    curs(id) {
      const t = J.t();
      if (ZONA_EURO[id] && t >= ZONA_EURO[id]) return J.tabel(EURO, t);
      const m = MONEDE[id];
      return m.par * B.indice(t) / J.tabel(INDICE_STRAIN, t);
    },
    numeStrain(id) {
      if (ZONA_EURO[id] && J.t() >= ZONA_EURO[id]) return 'euro';
      return MONEDE[id].nume;
    },
    // ---- acțiuni ale jucătorului ----
    depune(s) { s = Math.min(s, J.S.bani); if (s <= 0) return; J.S.bani -= s; J.S.depozit += s; },
    retrage(s) { s = Math.min(s, J.S.depozit); if (s <= 0) return; J.S.depozit -= s; J.S.bani += s; },
    creditMaxim() {
      const garantie = J.teren.valoarePamant(true) + J.ateliere.valoare();
      return Math.max(0, garantie * 0.5 * J.trasaturi.mult('creditMaxim') - J.S.datorie);
    },
    imprumuta(s) {
      if (!J.progres.permis('credit')) return 'Creditul se deschide la treapta Gospodari sau la influență județeană.';
      s = Math.min(s, B.creditMaxim());
      if (s <= 0) return 'Nu ai garanții suficiente.';
      J.S.datorie += s; J.S.bani += s;
      J.log(`Ai luat un credit de ${J.fmtBani(s)} cu ${J.fmt(B.dobanda() * 100, 1)}% pe an.`);
    },
    ramburseaza(s) { s = Math.min(s, J.S.bani, J.S.datorie); if (s <= 0) return; J.S.bani -= s; J.S.datorie -= s; },
    cumparaAur(g) {
      const c = g * B.pretAur() * 1.03;
      if (!J.poatePlati(c)) return 'Nu ai destui bani.';
      J.S.bani -= c; J.S.aur += g;
    },
    vindeAur(g) { g = Math.min(g, J.S.aur); J.S.aur -= g; J.S.bani += g * B.pretAur() * 0.97; },
    investeste(s) {
      if (!J.progres.permis('bursa')) return 'Bursa se deschide la treapta Industriași.';
      s = Math.min(s, J.S.bani); if (s <= 0) return; J.S.bani -= s; J.S.actiuni += s;
    },
    vindeActiuni(s) { s = Math.min(s, J.S.actiuni); J.S.actiuni -= s; J.S.bani += s * 0.99; },
    // reformă monetară: împarte numerarul, depozitul și datoria
    reforma(o) {
      const S = J.S;
      S.bani /= o.numerar; S.depozit /= o.depozit; S.datorie /= o.datorie;
      if (o.actiuni) S.actiuni /= o.actiuni;
    },
  });

  J.nom = real => real * B.indice();     // lei 1900 -> lei nominali de azi
  J.real = nom => nom / B.indice();      // lei nominali -> lei 1900

  J.inregistreaza({
    id: 'bani', ordine: 80,
    init(S) {
      S.bani = 60; S.depozit = 0; S.datorie = 0; S.aur = 0; S.actiuni = 0;
      S.indicePrecedent = 1;
    },
    lunar(S) {
      const r = B.dobanda();
      // dobânda la depozit (CEC) ~ 55% din dobânda la credit, capitalizată
      if (S.depozit > 0) {
        const d = S.depozit * r * 0.55 / 12;
        S.depozit += d;
        S.contLuna.venituri['Dobândă CEC'] = (S.contLuna.venituri['Dobândă CEC'] || 0) + d;
      }
      if (S.datorie > 0) J.cheltuie('Dobânzi', S.datorie * r / 12);
      // bursa: randament real ~ 0,5%/lună, volatil, plus inflația
      if (S.actiuni > 0) {
        const inf = B.indice() / (S.indicePrecedent || B.indice());
        let rr = 1 + J.rand(-0.045, 0.055);
        rr *= J.efect('bursa');
        S.actiuni *= rr * (isFinite(inf) && inf > 0 && inf < 3 ? inf : 1);
      }
      S.indicePrecedent = B.indice();
      // lipsă de numerar: retrage din depozit, vinde aur, apoi datorie restantă
      if (S.bani < 0) {
        const dinDepozit = Math.min(S.depozit, -S.bani);
        S.depozit -= dinDepozit; S.bani += dinDepozit;
      }
      if (S.bani < 0 && S.aur > 0) {
        const g = Math.min(S.aur, -S.bani / (B.pretAur() * 0.97));
        B.vindeAur(g);
      }
      if (S.bani < 0) {
        const lipsa = -S.bani;
        S.datorie += lipsa * 1.1; S.bani = 0;
        J.log(`Nu ai avut bani: ${J.fmtBani(lipsa)} au devenit datorie, cu penalizare.`, 'rau');
        const garantie = J.teren.valoarePamant(true) + J.ateliere.valoare() + J.animale.valoare();
        if (S.datorie > garantie * 0.9 && S.datorie > J.nom(50)) J.teren.executareSilita();
        const ramas = J.teren.valoarePamant() + J.ateliere.valoare() + J.animale.valoare();
        if (S.datorie > ramas * 1.2 + J.nom(100)) {
          // faliment: creditorii iau tot ce se poate lua, restul datoriei se șterge
          S.cladiri = S.cladiri.filter(c => J.date.cladire[c.tip].casnic);
          S.parcele = S.parcele.filter(p => p.tip === 'proprietate' && p.ha <= 1);
          S.datorie = 0; S.actiuni = 0; S.depozit = 0; S.angajati = 0;
          J.log('FALIMENT. Creditorii au luat aproape tot. Familia o ia de la capăt, fără datorii.', 'rau');
        }
      }
    },
  });
})();
