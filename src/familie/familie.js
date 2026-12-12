// familie/ — membri, vârste, muncă, școală, căsătorii, nașteri, moarte, moștenire.
(function () {
  'use strict';
  const J = globalThis.J;

  const NUME_M = ['Ion', 'Gheorghe', 'Vasile', 'Constantin', 'Nicolae', 'Dumitru', 'Petre', 'Ilie', 'Mihai', 'Toma', 'Radu', 'Florea', 'Stan', 'Marin', 'Costică', 'Alexandru', 'Ștefan', 'Victor', 'Andrei', 'Adrian', 'Cristian', 'Bogdan', 'Matei', 'David', 'Luca'];
  const NUME_F = ['Maria', 'Ana', 'Elena', 'Ioana', 'Floarea', 'Paraschiva', 'Ileana', 'Rada', 'Stana', 'Aurelia', 'Victoria', 'Elisabeta', 'Georgeta', 'Mariana', 'Daniela', 'Andreea', 'Cristina', 'Alexandra', 'Ioana', 'Sofia', 'Irina', 'Eva'];
  const ROLURI = {
    gospodarie: 'În gospodărie',
    scoala: 'La școală',
    salariat: 'Salariat la oraș',
    cap: 'Lucrează în CAP',
  };

  const F = (J.familie = {
    ROLURI,
    varsta: m => Math.floor(J.t() - m.nascut),
    vii: () => J.S.familie,
    cap: () => J.S.familie.find(m => m.id === J.S.capFamilie),
    nivelEducatie(m) {
      const e = m.educatie;
      return e >= 16 ? 'facultate' : e >= 12 ? 'liceu' : e >= 4 ? 'școala primară' : e >= 1 ? 'câteva clase' : 'fără școală';
    },
    factorMunca(m) {
      const v = F.varsta(m);
      if (m.mobilizat || m.absentPanaLa > J.t()) return 0;
      let f = v < 8 ? 0 : v < 12 ? 0.25 : v < 16 ? 0.6 : v <= 60 ? 1 : v <= 70 ? 0.5 : 0.15;
      if (m.sex === 'F') f *= 0.85;
      return f;
    },
    roluriPosibile(m) {
      const v = F.varsta(m), r = ['gospodarie'];
      if (v >= 6 && v <= 25 && m.educatie < 16) r.push('scoala');
      if (v >= 15 && v <= 65) r.push('salariat');
      if (J.S.regim === 'comunist' && v >= 15 && v <= 65) r.push('cap');
      return r;
    },
    seteazaRol(id, rol) {
      const m = J.S.familie.find(x => x.id === id);
      if (m && F.roluriPosibile(m).includes(rol)) m.rol = rol;
    },
    salariu(m) {
      // salariul lunar pentru un membru „salariat”
      return J.bani.zi() * 22 * (0.9 + m.educatie * 0.07);
    },
    costScoala(m) {
      if (J.S.regim === 'comunist') return 0;
      const real = m.educatie < 4 ? 0.3 : m.educatie < 12 ? 2 : 5;
      return J.nom(real) * Math.sqrt(J.bani.salariuReal());
    },
    // stilul de viață crește cu treapta socială
    stilViata: () => [1, 1, 1.5, 3, 8, 15, 30][J.S.rang || 1],
    // ---- angajați permanenți ----
    angajeaza(n) {
      if (!J.progres.permis('angajati')) return 'Angajații permanenți se deschid la treapta Gospodari.';
      J.S.angajati += Math.max(0, n | 0);
    },
    concediaza(n) { J.S.angajati = Math.max(0, J.S.angajati - (n | 0)); },
    salariuAngajat: () => J.bani.zi() * 22 * 0.85,
    // ---- membri noi ----
    nou(sex, nascut, extra) {
      const S = J.S;
      const lista = sex === 'M' ? NUME_M : NUME_F;
      const folosite = new Set(S.familie.map(m => m.nume));
      let nume = J.alege(lista);
      for (let i = 0; i < 5 && folosite.has(nume); i++) nume = J.alege(lista);
      const m = Object.assign({ id: S.urmId++, nume, sex, nascut, sot: null, rol: 'gospodarie', educatie: 0, mobilizat: false, absentPanaLa: 0 }, extra || {});
      S.familie.push(m);
      return m;
    },
    moare(m, cauza) {
      const S = J.S;
      S.familie = S.familie.filter(x => x.id !== m.id);
      const sot = S.familie.find(x => x.id === m.sot);
      if (sot) sot.sot = null;
      J.log(`A murit ${m.nume}, la ${F.varsta(m)} ani${cauza ? ' (' + cauza + ')' : ''}.`, 'rau');
      S.statistici.decese++;
      if (m.id === S.capFamilie) F.mostenire();
    },
    mostenire() {
      const S = J.S;
      if (!S.familie.length) {
        S.terminat = true; S.motivFinal = 'Familia s-a stins.';
        J.log('Familia s-a stins. Jocul s-a terminat.', 'rau');
        return;
      }
      const adulti = S.familie.filter(m => F.varsta(m) >= 16).sort((a, b) => (a.sex === b.sex ? a.nascut - b.nascut : a.sex === 'M' ? -1 : 1));
      const nou = adulti[0] || S.familie.slice().sort((a, b) => a.nascut - b.nascut)[0];
      S.capFamilie = nou.id;
      J.log(`${nou.nume} devine capul familiei și moștenește gospodăria.`, 'mare');
    },
  });

  // ---- banca de muncă a lunii ----
  J.munca = {
    reset(S) {
      let zile = 0;
      for (const m of S.familie) {
        if (m.rol === 'gospodarie') zile += 22 * F.factorMunca(m);
        else if (m.rol === 'scoala') zile += 3 * F.factorMunca(m);
      }
      zile += S.angajati * 22;
      S.munca = { disponibil: zile, ramas: zile, necesar: 0, zilieri: 0, lipsa: 0 };
    },
    // cere zile de muncă; întoarce fracția obținută (0..1)
    cere(zile) {
      const S = J.S, M = S.munca;
      if (!(zile > 0)) return 1;
      M.necesar += zile;
      const din = Math.min(M.ramas, zile);
      M.ramas -= din;
      let lipsa = zile - din;
      if (lipsa > 0 && S.setari.zilieri && S.regim !== 'comunist') {
        const pret = J.bani.zi();
        const pot = Math.min(lipsa, Math.max(0, S.bani) / pret);
        if (pot > 0) { J.cheltuie('Zilieri', pot * pret); M.zilieri += pot; lipsa -= pot; }
      }
      M.lipsa += lipsa;
      return (zile - lipsa) / zile;
    },
  };

  function consumHrana(S) {
    let nevoie = 0;
    for (const m of S.familie) nevoie += (F.varsta(m) < 12 ? 0.01 : 0.018);
    for (const b of ['porumb', 'grau', 'secara', 'orz', 'cartof']) {
      if (nevoie <= 0) break;
      const fact = b === 'cartof' ? 4 : 1; // 4 t cartofi ≈ 1 t grăunțe
      nevoie -= J.scoateStoc(b, nevoie * fact) / fact;
    }
    if (nevoie > 1e-6) {
      const pret = J.comert.pret('porumb', 'sat', 'cumpara');
      const cost = nevoie * pret;
      if (J.poatePlati(cost)) J.cheltuie('Hrană cumpărată', cost);
      else {
        S.foame = (S.foame || 0) + 1;
        if (S.foame === 1 || S.foame % 6 === 0) J.log('Familia flămânzește: nu sunt grăunțe și nici bani.', 'rau');
        return;
      }
    }
    S.foame = 0;
  }

  function demografie(S) {
    const an = J.t();
    const eraMort = an < 1920 ? 1.5 : an < 1950 ? 1.2 : an < 1990 ? 0.8 : 0.6;
    const copilMort = an < 1920 ? 0.05 : an < 1950 ? 0.03 : an < 1970 ? 0.01 : 0.003;
    const foame = S.foame ? 2.5 : 1;
    const epidemie = J.efect('mortalitate');
    for (const m of S.familie.slice()) {
      const v = J.t() - m.nascut;
      let q = v < 5 ? copilMort : 0.0006 * Math.exp(0.085 * (Math.max(v, 20) - 20)) * eraMort;
      if (v >= 98) q = 0.6;
      q *= foame * epidemie;
      if (m.mobilizat) q += 0.06;
      if (J.sansa(q / 12)) F.moare(m, m.mobilizat ? 'căzut pe front' : v < 5 ? 'boală de copil' : null);
    }
    if (S.terminat) return;
    // căsătorii (fiii aduc nora acasă, fiicele se mărită în alt sat)
    const casatorite = S.familie.filter(m => m.sot && m.sex === 'M').length;
    for (const m of S.familie.slice()) {
      if (m.sot || m.mobilizat) continue;
      const v = F.varsta(m);
      if (m.sex === 'M' && v >= 21 && v <= 35 && J.sansa(0.35 / 12)) {
        if (casatorite >= 2 && m.id !== S.capFamilie) {
          S.familie = S.familie.filter(x => x.id !== m.id);
          J.log(`${m.nume} se însoară și își face casa lui în sat.`);
        } else {
          const s = F.nou('F', J.t() - (v - J.rand(1, 5)));
          s.sot = m.id; m.sot = s.id;
          s.educatie = Math.min(m.educatie, J.rand(0, 8) | 0);
          J.log(`${m.nume} s-a însurat cu ${s.nume}, care vine în familie.`, 'bine');
        }
        return;
      }
      if (m.sex === 'F' && v >= 18 && v <= 30 && J.sansa(0.3 / 12) && m.id !== S.capFamilie) {
        const zestre = Math.max(0, Math.min(S.bani * 0.05, J.nom(40) * F.stilViata()));
        S.bani -= zestre;
        S.familie = S.familie.filter(x => x.id !== m.id);
        J.log(`${m.nume} s-a măritat și a plecat din casă, cu o zestre de ${J.fmtBani(zestre)}.`);
        return;
      }
    }
    // nașteri
    const rata = an < 1946 ? 0.3 : an < 1967 ? 0.15 : an < 1990 ? 0.2 : 0.08;
    for (const m of S.familie) {
      if (m.sex !== 'F' || !m.sot) continue;
      const v = F.varsta(m);
      if (v < 18 || v > 42) continue;
      const sot = S.familie.find(x => x.id === m.sot);
      if (!sot || sot.mobilizat) continue;
      if (J.sansa(rata / 12)) {
        const c = F.nou(J.sansa(0.51) ? 'M' : 'F', J.t());
        J.log(`S-a născut ${c.nume}, copilul lui ${m.nume} și al lui ${sot.nume}.`, 'bine');
        S.statistici.nasteri++;
      }
    }
  }

  J.inregistreaza({
    id: 'familie', ordine: 10,
    init(S) {
      S.urmId = 1; S.familie = []; S.angajati = 0;
      S.statistici = { nasteri: 0, decese: 0 };
      const tata = F.nou('M', 1867.6, { nume: 'Ion', educatie: 2 });
      const mama = F.nou('F', 1870.3, { nume: 'Maria' });
      tata.sot = mama.id; mama.sot = tata.id;
      F.nou('M', 1889.8, { nume: 'Gheorghe', educatie: 3 });
      F.nou('F', 1892.4, { nume: 'Ana', rol: 'scoala', educatie: 1 });
      F.nou('M', 1895.9, { nume: 'Vasile' });
      F.nou('F', 1836.5, { nume: 'Elena' });
      S.capFamilie = tata.id;
      // provizii pentru iarnă și primăvară
      Object.assign(S.stoc, { porumb: 1.4, grau: 0.3, fan: 4.5, in: 0.04, lana: 0.01 });
      J.munca.reset(S);
    },
    lunar(S) {
      // întâi banca de muncă (o folosesc culturile, animalele, atelierele)
      J.munca.reset(S);
      // venituri și costuri ale membrilor
      for (const m of S.familie) {
        if (m.mobilizat || m.absentPanaLa > J.t()) continue;
        if (!F.roluriPosibile(m).includes(m.rol)) m.rol = 'gospodarie';
        if (m.rol === 'salariat') J.venit('Salarii în familie', F.salariu(m));
        if (m.rol === 'cap') {
          J.venit('Plata de la CAP', J.bani.zi() * 22 * 0.45);
          J.adaugaStoc('porumb', 0.04);
        }
        if (m.rol === 'scoala') {
          J.cheltuie('Școală', F.costScoala(m));
          m.educatie += 1 / 12;
        }
      }
      if (S.angajati > 0) {
        const sal = F.salariuAngajat();
        const pot = Math.floor(Math.max(0, S.bani + S.depozit) / sal);
        if (pot < S.angajati) {
          J.log(`Nu ai bani de salarii: ${S.angajati - pot} angajați au plecat.`, 'rau');
          S.angajati = pot;
        }
        J.cheltuie('Angajați', S.angajati * sal);
      }
      // traiul casei
      const persoane = S.familie.length;
      const trai = J.nom(1.2) * Math.pow(J.bani.salariuReal(), 0.7) * persoane * F.stilViata();
      J.cheltuie('Traiul casei', trai);
      consumHrana(S);
    },
  });

  // zilele nefolosite: munca cu ziua pe moșii și la vecini (mai ales primăvara–toamna)
  J.inregistreaza({
    id: 'muncaLaAltii', ordine: 70,
    lunar(S) {
      if (!S.setari.muncaLaAltii || S.regim === 'comunist') { S.muncaLaAltii = 0; return; }
      const cerere = S.luna >= 3 && S.luna <= 9 ? 0.45 : 0.12;
      // angajații permanenți nu se dau la alții
      const familie = Math.max(0, S.munca.ramas - S.angajati * 22 * (S.munca.ramas / Math.max(1, S.munca.disponibil)));
      const zile = familie * cerere;
      S.muncaLaAltii = zile;
      S.munca.ramas -= zile;
      J.venit('Muncă cu ziua la alții', zile * J.bani.zi() * 0.6);
    },
  });

  // demografia rulează după ce s-a încheiat munca lunii
  J.inregistreaza({ id: 'demografie', ordine: 95, lunar: demografie });
})();
