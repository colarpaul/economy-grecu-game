// familie/ — dinastia: membri, părinți, arbore genealogic, muncă, școală, căsătorii, nașteri, moarte, moștenire.
// Cei vii stau în S.familie; cei plecați sau morți trec în S.arbore (rămân în arborele genealogic).
(function () {
  'use strict';
  const J = globalThis.J;

  const NUME_M = ['Ion', 'Gheorghe', 'Vasile', 'Constantin', 'Nicolae', 'Dumitru', 'Petre', 'Ilie', 'Mihai', 'Toma', 'Radu', 'Florea', 'Stan', 'Marin', 'Costică', 'Alexandru', 'Ștefan', 'Victor', 'Andrei', 'Adrian', 'Cristian', 'Bogdan', 'Matei', 'David', 'Luca'];
  const NUME_F = ['Maria', 'Ana', 'Elena', 'Ioana', 'Floarea', 'Paraschiva', 'Ileana', 'Rada', 'Stana', 'Aurelia', 'Victoria', 'Elisabeta', 'Georgeta', 'Mariana', 'Daniela', 'Andreea', 'Cristina', 'Alexandra', 'Ioana', 'Sofia', 'Irina', 'Eva'];
  const NUME_FAMILII = ['Dumitrescu', 'Stoica', 'Radu', 'Marin', 'Ene', 'Tudor', 'Dinu', 'Neagu', 'Barbu', 'Moldovan', 'Lungu', 'Ungureanu', 'Crăciun', 'Toma', 'Oprea', 'Zamfir', 'Voicu', 'Bălan', 'Sandu', 'Matei'];
  const ROLURI = {
    gospodarie: 'În gospodărie',
    scoala: 'La școală',
    salariat: 'Salariat la oraș',
    cap: 'Lucrează în CAP',
  };

  const F = (J.familie = {
    ROLURI, NUME_FAMILII,
    varsta: m => Math.floor(J.t() - m.nascut),
    vii: () => J.S.familie,
    cap: () => J.S.familie.find(m => m.id === J.S.capFamilie),
    // toți oamenii din arbore, vii și plecați
    toti: () => J.S.familie.concat(J.S.arbore || []),
    persoana: id => J.S.familie.find(m => m.id === id) || (J.S.arbore || []).find(m => m.id === id),
    copii: id => F.toti().filter(m => m.mamaId === id || m.tataId === id),
    stare(m) {
      if (m.stare === 'decedat' || m.stare === 'plecat') return m.stare;
      const v = F.varsta(m);
      return v < 16 ? 'copil' : v >= 65 ? 'vârstnic' : 'activ';
    },
    nivelEducatie(m) {
      const e = m.educatie;
      return e >= 16 ? 'facultate' : e >= 12 ? 'liceu' : e >= 4 ? 'școala primară' : e >= 1 ? 'câteva clase' : 'fără școală';
    },
    factorMunca(m) {
      const v = F.varsta(m);
      if (m.mobilizat || m.absentPanaLa > J.t()) return 0;
      let f = v < 8 ? 0 : v < 12 ? 0.25 : v < 16 ? 0.6 : v <= 60 ? 1 : v <= 70 ? 0.5 : 0.15;
      if (m.sex === 'F') f *= 0.85;
      return f * (1 - (J.S.oboseala || 0) / 400);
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
      const scoala = J.S.comunitate && J.S.comunitate.scoala ? 0.5 : 1;
      return J.nom(real) * Math.sqrt(J.bani.salariuReal()) * scoala;
    },
    // stilul de viață crește cu treapta socială
    stilViata: () => [1, 1, 1.5, 3, 8, 15, 30][J.S.rang || 1],
    // ---- angajați permanenți ----
    angajeaza(n) {
      if (!J.progres.permis('angajati')) return 'Angajații permanenți se deschid la treapta Gospodari (sau la influență județeană).';
      J.S.angajati += Math.max(0, n | 0);
    },
    concediaza(n) { J.S.angajati = Math.max(0, J.S.angajati - (n | 0)); },
    salariuAngajat: () => J.bani.zi() * 22 * 0.85,
    // ---- membri noi ----
    numeNou(sex) {
      const lista = sex === 'M' ? NUME_M : NUME_F;
      const folosite = new Set(J.S.familie.map(m => m.nume));
      let nume = J.alege(lista);
      for (let i = 0; i < 5 && folosite.has(nume); i++) nume = J.alege(lista);
      return nume;
    },
    nou(sex, nascut, extra) {
      const S = J.S;
      const m = Object.assign({
        id: S.urmId++, nume: F.numeNou(sex), sex, nascut, sot: null, rol: 'gospodarie', educatie: 0,
        mobilizat: false, absentPanaLa: 0, mamaId: null, tataId: null, trasaturi: [], functie: null, contributie: 0,
      }, extra || {});
      S.familie.push(m);
      return m;
    },
    // scoate un om din casă și îl trece în arbore
    scoate(m, stare, motiv) {
      const S = J.S;
      S.familie = S.familie.filter(x => x.id !== m.id);
      const sot = S.familie.find(x => x.id === m.sot);
      if (stare === 'decedat' && sot) { sot.sot = null; sot.vaduv = m.id; }
      m.stare = stare;
      m.anIesire = J.t();
      m.motivIesire = motiv || '';
      m.functie = null;
      S.arbore = S.arbore || [];
      S.arbore.push(m);
      if (S.arbore.length > 400) S.arbore.splice(0, S.arbore.length - 400);
    },
    moare(m, cauza) {
      const S = J.S;
      F.scoate(m, 'decedat', cauza);
      J.log(`A murit ${m.nume}, la ${F.varsta(m)} ani${cauza ? ' (' + cauza + ')' : ''}.`, 'rau');
      S.statistici.decese++;
      if (m.id === S.capFamilie) F.mostenire('deces', m);
    },
    // ---- succesiune ----
    // urmașii capului de familie întâi, apoi ceilalți adulți
    candidati(vechi) {
      const S = J.S;
      const desc = new Set();
      if (vechi) {
        const st = [vechi.id];
        while (st.length) { const id = st.pop(); for (const c of F.toti()) if ((c.mamaId === id || c.tataId === id) && !desc.has(c.id)) { desc.add(c.id); st.push(c.id); } }
      }
      return S.familie.filter(m => F.varsta(m) >= 16 && (!vechi || m.id !== vechi.id))
        .sort((a, b) => (desc.has(b.id) - desc.has(a.id)) || (a.sex === b.sex ? a.nascut - b.nascut : a.sex === 'M' ? -1 : 1));
    },
    descrie(m) {
      const tr = (m.trasaturi || []).map(id => J.trasaturi.get(id).nume.toLowerCase()).join(', ') || 'fără trăsături deosebite';
      return `${F.varsta(m)} ani, ${F.nivelEducatie(m)}; ${tr}`;
    },
    mostenire(motiv, vechi) {
      const S = J.S;
      if (!S.familie.length) {
        S.terminat = true; S.motivFinal = 'Familia s-a stins.';
        J.log('Familia s-a stins. Jocul s-a terminat.', 'rau');
        return;
      }
      const cand = F.candidati(vechi);
      const implicit = cand[0] || S.familie.slice().sort((a, b) => a.nascut - b.nascut)[0];
      S.capFamilie = implicit.id;
      if (cand.length > 1) {
        const lista = cand.slice(0, 4);
        J.istorie.arataDinamic('mostenire', motiv === 'retragere' ? `${vechi.nume} se retrage` : 'Cine moștenește gospodăria?',
          `${motiv === 'retragere' ? `${vechi.nume} lasă conducerea casei.` : `${vechi ? vechi.nume : 'Capul familiei'} nu mai este.`} Alege noul cap al familiei. Trăsăturile lui contează: un negustor vinde mai bine, un agronom scoate recolte mai mari, un gospodar chibzuit cheltuie mai puțin.`,
          lista.map(m => ({ text: `${m.nume}`, nota: F.descrie(m) })), { ids: lista.map(m => m.id) });
      } else J.log(`${implicit.nume} devine capul familiei și moștenește gospodăria.`, 'mare');
    },
    retrage() {
      const S = J.S, c = F.cap();
      if (!c) return;
      if (F.varsta(c) < 50) return 'Capul familiei se poate retrage de la 50 de ani.';
      if (F.candidati(c).length === 0) return 'Nu are cine să preia gospodăria.';
      c.retras = true;
      F.mostenire('retragere', c);
    },
    // ---- căsătorii aranjate ----
    poateCasatori(m) {
      const v = F.varsta(m);
      return !m.sot && !m.mobilizat && !(m.absentPanaLa > J.t()) && (m.sex === 'M' ? v >= 18 && v <= 45 : v >= 16 && v <= 40);
    },
    zestreLocala: () => J.nom(J.rand(15, 45)) * Math.max(1, F.stilViata() / 2),
    oferteCasatorie(m) {
      const S = J.S, oferte = [];
      const fam = () => J.alege(NUME_FAMILII);
      // din sat
      const loc = { tip: 'local', familie: fam(), regiune: S.regiuneAcasa, prestigiu: 2, onestitate: 1 };
      if (J.sansa(0.5) && J.teren.fondLiber(S.regiuneAcasa) >= 1 && S.regim !== 'comunist') loc.zestre = { ha: Math.round(J.rand(1, 3) * 2) / 2, regiune: S.regiuneAcasa };
      else loc.zestre = { bani: F.zestreLocala() };
      oferte.push(loc);
      // din alt județ
      const regs = J.teren.REGIUNI.filter(r => J.teren.romanesc(r.id) && r.id !== S.regiuneAcasa && J.t() >= r.de && !(r.panaLa && J.t() >= r.panaLa));
      if (regs.length) {
        const r = J.alege(regs);
        const o = { tip: 'regional', familie: fam(), regiune: r.id, prestigiu: 4, onestitate: 1 };
        if (J.sansa(0.5) && J.teren.fondLiber(r.id) >= 3 && S.regim !== 'comunist') o.zestre = { ha: Math.round(J.rand(3, 8)), regiune: r.id };
        else o.zestre = { bani: F.zestreLocala() * 3 };
        oferte.push(o);
      }
      // o familie rivală
      const riv = J.rivali ? J.rivali.pentruCasatorie() : null;
      if (riv) {
        const o = { tip: 'rival', familie: riv.nume, rival: riv.id, regiune: riv.regiune, prestigiu: 6, onestitate: 2 };
        o.zestre = J.rivali.zestre(riv);
        oferte.push(o);
      }
      return oferte;
    },
    textZestre(z) {
      if (z.ha) return `${J.fmt(z.ha)} ha în ${J.teren.reg(z.regiune).nume}`;
      if (z.echip) return `${J.echip.get(z.echip).nume} (utilaj nou)`;
      return J.fmtBani(z.bani || 0);
    },
    cautaPartener(id) {
      const S = J.S, m = S.familie.find(x => x.id === id);
      if (!m) return;
      if (!F.poateCasatori(m)) return `${m.nume} nu se poate căsători acum.`;
      if (S.inAsteptare.length) return 'Mai întâi răspunde la fereastra deschisă.';
      const oferte = F.oferteCasatorie(m);
      const cine = m.sex === 'M' ? 'mireasă' : 'mire';
      J.istorie.arataDinamic('casatorie', `O ${cine} pentru ${m.nume}`,
        `Pețitorii au adus trei propuneri. Noul membru vine să locuiască în casa voastră și aduce zestre. O alianță cu o familie mare ridică prestigiul în județul ei.`,
        oferte.map(o => ({ text: `Familia ${o.familie} (${o.tip === 'local' ? 'din sat' : o.tip === 'regional' ? J.teren.reg(o.regiune).nume : 'familie rivală, ' + J.teren.reg(o.regiune).nume})`, nota: `Zestre: ${F.textZestre(o.zestre)} · +${o.prestigiu} prestigiu` }))
          .concat([{ text: 'Mai așteptăm' }]),
        { id, oferte });
    },
    casatoreste(m, o) {
      const S = J.S;
      const v = F.varsta(m);
      const p = F.nou(m.sex === 'M' ? 'F' : 'M', J.t() - Math.max(16, v + (m.sex === 'M' ? -J.rand(1, 5) : J.rand(1, 5))), {
        familieOrigine: o.familie, educatie: Math.round(J.rand(0, Math.max(2, m.educatie))),
      });
      J.trasaturi.aleatoare(p, o.tip === 'rival' ? 2 : J.sansa(0.5) ? 2 : 1);
      p.sot = m.id; m.sot = p.id;
      // zestrea
      const z = o.zestre || {};
      let t = '';
      if (z.ha) {
        const ha = o.rival ? J.rivali.cedeazaPamant(o.rival, z.ha) : Math.min(z.ha, J.teren.fondLiber(z.regiune));
        if (ha > 0) { J.teren.nouaParcela(z.regiune, ha, 'proprietate', { nume: `Zestrea lui ${p.nume}`, fertilitate: J.rand(0.9, 1.1) }); t = `${J.fmt(ha)} ha`; }
      } else if (z.echip) {
        const e = J.echip.get(z.echip);
        J.echip.monteaza(z.echip, true);
        t = e.nume;
      }
      if (!t) { const b = z.bani || F.zestreLocala(); J.venit('Zestre', b); t = J.fmtBani(b); }
      if (J.reputatie) {
        J.reputatie.prestigiu(o.prestigiu || 0, 'căsătorie', true);
        J.reputatie.onestitate(o.onestitate || 0);
      }
      if (o.rival && J.rivali) J.rivali.alianta(o.rival);
      return `${m.nume} s-a căsătorit cu ${p.nume} din familia ${o.familie}. Zestre: ${t}.`;
    },
  });

  J.istorie.dinamice.mostenire = (S, i, d) => {
    const id = d && d.ids[i];
    const m = S.familie.find(x => x.id === id);
    if (!m) return;
    S.capFamilie = m.id;
    return `${m.nume} devine capul familiei și moștenește gospodăria.`;
  };
  J.istorie.dinamice.casatorie = (S, i, d) => {
    const m = S.familie.find(x => x.id === d.id);
    const o = d.oferte[i];
    if (!m || !o || !F.poateCasatori(m)) return;
    return F.casatoreste(m, o);
  };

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
    const epidemie = J.efect('mortalitate') * (S.comunitate && S.comunitate.dispensar ? 0.85 : 1);
    const obosit = (S.oboseala || 0) >= 70 ? 1.15 : 1;
    for (const m of S.familie.slice()) {
      const v = J.t() - m.nascut;
      let q = v < 5 ? copilMort : 0.0006 * Math.exp(0.085 * (Math.max(v, 20) - 20)) * eraMort * obosit;
      if (v >= 98) q = 0.6;
      q *= foame * epidemie;
      if (m.mobilizat) q += 0.06;
      if (J.sansa(q / 12)) F.moare(m, m.mobilizat ? 'căzut pe front' : v < 5 ? 'boală de copil' : null);
    }
    if (S.terminat) return;
    // căsătorii de la sine (fiii aduc nora acasă, fiicele se mărită în alt sat)
    const casatorite = S.familie.filter(m => m.sot && m.sex === 'M').length;
    for (const m of S.familie.slice()) {
      if (m.sot || m.mobilizat || m.vaduv) continue;
      const v = F.varsta(m);
      if (m.sex === 'M' && v >= 21 && v <= 35 && J.sansa(0.35 / 12)) {
        if (casatorite >= 2 && m.id !== S.capFamilie) {
          F.scoate(m, 'plecat', 's-a însurat și și-a făcut casa lui');
          J.log(`${m.nume} se însoară și își face casa lui în sat.`);
        } else {
          const s = F.nou('F', J.t() - (v - J.rand(1, 5)), { familieOrigine: J.alege(NUME_FAMILII) });
          J.trasaturi.aleatoare(s, J.sansa(0.5) ? 2 : 1);
          s.sot = m.id; m.sot = s.id;
          s.educatie = Math.min(m.educatie, J.rand(0, 8) | 0);
          J.log(`${m.nume} s-a însurat cu ${s.nume}, care vine în familie.`, 'bine');
        }
        return;
      }
      if (m.sex === 'F' && v >= 18 && v <= 30 && J.sansa(0.3 / 12) && m.id !== S.capFamilie) {
        const zestre = Math.max(0, Math.min(S.bani * 0.05, J.nom(40) * F.stilViata()));
        S.bani -= zestre;
        m.partenerNume = J.alege(NUME_M) + ' ' + J.alege(NUME_FAMILII);
        F.scoate(m, 'plecat', `s-a măritat cu ${m.partenerNume}`);
        J.log(`${m.nume} s-a măritat și a plecat din casă, cu o zestre de ${J.fmtBani(zestre)}.`);
        return;
      }
    }
    // nașteri
    const rata = an < 1946 ? 0.3 : an < 1967 ? 0.15 : an < 1990 ? 0.2 : 0.08;
    for (const m of S.familie.slice()) {
      if (m.sex !== 'F' || !m.sot) continue;
      const v = F.varsta(m);
      if (v < 18 || v > 42) continue;
      const sot = S.familie.find(x => x.id === m.sot);
      if (!sot || sot.mobilizat) continue;
      if (J.sansa(rata / 12)) {
        const c = F.nou(J.sansa(0.51) ? 'M' : 'F', J.t(), { mamaId: m.id, tataId: sot.id });
        J.trasaturi.laNastere(c, m, sot);
        J.log(`S-a născut ${c.nume}, copilul lui ${m.nume} și al lui ${sot.nume}.`, 'bine');
        S.statistici.nasteri++;
      }
    }
  }

  // oboseala crește în lunile cu muncă multă și scade când e liniște
  function oboseala(S) {
    const M = S.munca;
    if (!M || !(M.disponibil > 0)) { S.oboseala = Math.max(0, (S.oboseala || 0) - 5); return; }
    const frac = 1 - M.ramas / M.disponibil + M.lipsa / M.disponibil * 0.5;
    let d = frac > 0.85 ? 4 : frac > 0.7 ? 1 : -5;
    if (d > 0) d *= J.trasaturi.mult('oboseala');
    S.oboseala = J.clamp((S.oboseala || 0) + d, 0, 100);
  }

  J.inregistreaza({
    id: 'familie', ordine: 10,
    init(S) {
      S.urmId = 1; S.familie = []; S.arbore = []; S.angajati = 0; S.oboseala = 0;
      S.statistici = { nasteri: 0, decese: 0 };
      // bunicul, mort înainte de 1900, rămâne în arbore
      const bunic = { id: S.urmId++, nume: 'Petre', sex: 'M', nascut: 1831.2, sot: null, rol: 'gospodarie', educatie: 0, mamaId: null, tataId: null, trasaturi: ['mana_fier', 'chibzuit'], functie: null, contributie: 0, stare: 'decedat', anIesire: 1896.4, motivIesire: '' };
      const bunica = F.nou('F', 1836.5, { nume: 'Elena' });
      bunic.sot = bunica.id; bunica.vaduv = bunic.id;
      S.arbore.push(bunic);
      const tata = F.nou('M', 1867.6, { nume: 'Ion', educatie: 2, mamaId: bunica.id, tataId: bunic.id });
      const mama = F.nou('F', 1870.3, { nume: 'Maria', familieOrigine: 'Stoica' });
      tata.sot = mama.id; mama.sot = tata.id;
      const copil = (sex, nascut, extra) => F.nou(sex, nascut, Object.assign({ mamaId: mama.id, tataId: tata.id }, extra));
      copil('M', 1889.8, { nume: 'Gheorghe', educatie: 3 });
      copil('F', 1892.4, { nume: 'Ana', rol: 'scoala', educatie: 1 });
      copil('M', 1895.9, { nume: 'Vasile' });
      S.capFamilie = tata.id;
      // provizii pentru iarnă și primăvară
      Object.assign(S.stoc, { porumb: 1.4, grau: 0.3, fan: 4.5, in: 0.04, lana: 0.01 });
      J.munca.reset(S);
    },
    migreaza(S) {
      if (!S.arbore) S.arbore = [];
      if (S.oboseala === undefined) S.oboseala = 0;
      for (const m of S.familie) {
        if (m.mamaId === undefined) { m.mamaId = null; m.tataId = null; }
        if (m.contributie === undefined) m.contributie = 0;
      }
    },
    lunar(S) {
      // întâi banca de muncă (o folosesc culturile, animalele, atelierele)
      J.munca.reset(S);
      const ziReal = J.real(J.bani.zi());
      // venituri și costuri ale membrilor
      for (const m of S.familie) {
        if (m.mobilizat || m.absentPanaLa > J.t()) continue;
        if (!F.roluriPosibile(m).includes(m.rol)) m.rol = 'gospodarie';
        if (m.rol === 'salariat') { const s = F.salariu(m); J.venit('Salarii în familie', s); m.contributie += J.real(s); }
        if (m.rol === 'gospodarie') m.contributie += F.factorMunca(m) * 22 * ziReal * 0.6;
        if (m.rol === 'cap') {
          const s = J.bani.zi() * 22 * 0.45;
          J.venit('Plata de la CAP', s); m.contributie += J.real(s);
          J.adaugaStoc('porumb', 0.04);
        }
        if (m.rol === 'scoala') {
          J.cheltuie('Școală', F.costScoala(m));
          m.educatie += (S.comunitate && S.comunitate.scoala ? 1.25 : 1) / 12;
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
      const trai = J.nom(1.2) * Math.pow(J.bani.salariuReal(), 0.7) * persoane * F.stilViata() * J.trasaturi.mult('trai');
      J.cheltuie('Traiul casei', trai);
      consumHrana(S);
    },
  });

  // zilele nefolosite: munca cu ziua pe moșii și la vecini (mai ales primăvara–toamna)
  J.inregistreaza({
    id: 'muncaLaAltii', ordine: 70,
    lunar(S) {
      if (!S.setari.muncaLaAltii || S.regim === 'comunist') { S.muncaLaAltii = 0; oboseala(S); return; }
      const cerere = S.luna >= 3 && S.luna <= 9 ? 0.45 : 0.12;
      // angajații permanenți nu se dau la alții
      const familie = Math.max(0, S.munca.ramas - S.angajati * 22 * (S.munca.ramas / Math.max(1, S.munca.disponibil)));
      const zile = familie * cerere;
      S.muncaLaAltii = zile;
      S.munca.ramas -= zile;
      J.venit('Muncă cu ziua la alții', zile * J.bani.zi() * 0.6);
      oboseala(S);
    },
  });

  // demografia rulează după ce s-a încheiat munca lunii
  J.inregistreaza({ id: 'demografie', ordine: 95, lunar: demografie });
})();
