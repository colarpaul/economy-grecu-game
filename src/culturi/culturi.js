// culturi/ — semănat, creștere, recoltă, fertilitate.
(function () {
  'use strict';
  const J = globalThis.J;

  const EFECT_GUNOI = 0.015, FERT_MAX = 1.3;   // o tonă pe hectar = +1,5 puncte de fertilitate

  const C = (J.culturi = {
    // ---- gunoi de grajd ----
    // câte tone mai poate primi o parcelă
    nevoieGunoi: p => Math.max(0, FERT_MAX - p.fertilitate) / EFECT_GUNOI * p.ha,
    poateIngrasa: p => !p.inghetat && J.teren.romanesc(p.regiune) === J.teren.romanesc(J.S.regiuneAcasa),
    gunoiPeLuna: () => Object.entries(J.S.animale).reduce((s, [r, n]) => s + (J.date.specie[J.date.rasa[r].specie].produse.gunoi || 0) * n / 12, 0),
    pretGunoi: () => J.nom(2) * Math.sqrt(J.bani.salariuReal()),
    cumparaGunoi(q) {
      q = +q;
      if (!(q > 0)) return 'Alege câte tone.';
      const c = C.pretGunoi() * q;
      if (!J.poatePlati(c)) return `Îți trebuie ${J.fmtBani(c)}.`;
      J.cheltuie('Gunoi de grajd', c);
      J.adaugaStoc('gunoi', q);
    },
    imprastie(p) {
      const q = J.scoateStoc('gunoi', Math.min(C.nevoieGunoi(p), J.stoc('gunoi')));
      if (q > 0) p.fertilitate = Math.min(FERT_MAX, p.fertilitate + q / p.ha * EFECT_GUNOI);
      return q;
    },
    ingrasa(parcelaId) {
      const p = J.S.parcele.find(x => x.id === parcelaId);
      if (!p) return;
      if (!C.poateIngrasa(p)) return 'Nu poți duce gunoiul până la parcela asta.';
      if (p.fertilitate >= FERT_MAX - 1e-6) return 'Pământul e deja cât se poate de gras.';
      if (!(J.stoc('gunoi') > 0.01)) return 'Nu ai gunoi de grajd. Ține animale sau cumpără de la vecini.';
      const q = C.imprastie(p);
      return `Ai împrăștiat ${J.fmt(q)} t de gunoi. Fertilitate: ${J.fmt(p.fertilitate * 100, 0)}%.`;
    },

    // ---- culturi favorite ----
    favorite: () => J.S.favorite || (J.S.favorite = []),
    eFavorita: id => C.favorite().includes(id),
    comutaFavorit(id) {
      if (!J.date.cultura[id]) return 'Alege o cultură.';
      const f = C.favorite(), i = f.indexOf(id);
      if (i < 0) f.push(id); else f.splice(i, 1);
      return `${J.date.cultura[id].nume} ${i < 0 ? 'e la favorite ★' : 'a fost scoasă din favorite'}.`;
    },
    goale: () => J.S.parcele.filter(p => !p.cultura && !p.inghetat),
    seamanaPeToate(culturaId) {
      let n = 0, motiv = null;
      for (const p of C.goale()) {
        if (J.teren.scor(culturaId, p) < 30) continue;
        const r = C.seamana(p.id, culturaId);
        if (r) motiv = r; else n++;
      }
      if (n) return `Ai semănat ${n} ${n === 1 ? 'parcelă' : 'parcele'}.`;
      return motiv || 'Nu e nicio parcelă goală potrivită.';
    },

    disponibila: c => J.t() >= c.an,
    poateSemana(c, luna) {
      if (c.perena) return [1, 2, 3, 8, 9, 10].includes(luna);
      return c.semanat.includes(luna);
    },
    costSemanat(c, p) {
      const T = J.tehno;
      let real = c.perena ? c.plantare : c.samanta * (T.are('hibride') ? 1.5 : 1);
      if (!c.perena && T.are('ingrasaminte')) real += 8;
      return J.nom(real) * p.ha * J.trasaturi.mult('costSeminte', p);
    },
    // ara cu boii/caii familiei; ce depășește capacitatea se plătește
    costArat(c, p) {
      if (c.cat !== 'camp' || c.perena) return 0;
      const cap = J.animale.tractiune();
      const peste = Math.max(0, J.S.aratLuna + p.ha - Math.max(cap, J.S.aratLuna));
      return peste * J.nom(6) * Math.sqrt(J.bani.salariuReal());
    },
    seamana(parcelaId, culturaId) {
      const S = J.S;
      const p = S.parcele.find(x => x.id === parcelaId);
      const c = J.date.cultura[culturaId];
      if (!p || !c) return 'Parcelă sau cultură necunoscută.';
      if (p.inghetat) return 'Parcela e înghețată (în afara controlului tău).';
      if (p.cultura) return 'Parcela are deja o cultură. Desființeaz-o întâi.';
      if (!C.disponibila(c)) return `${c.nume} apare în joc din ${c.an}.`;
      if (!C.poateSemana(c, S.luna)) return `${c.nume} nu se seamănă în ${J.timp.LUNI[S.luna]}.`;
      const cost = C.costSemanat(c, p) + C.costArat(c, p);
      if (!J.poatePlati(cost)) return `Îți trebuie ${J.fmtBani(cost)} pentru sămânță și arat.`;
      J.cheltuie(c.perena ? 'Plantări' : 'Semințe și arat', cost);
      if (c.cat === 'camp' && !c.perena) S.aratLuna += p.ha;
      p.cultura = c.id;
      p.calitate = 1;
      p.luniRamase = c.perena ? 0 : c.luni;
      p.aniCultura = 0;
      p.lunaPlantare = S.luna;
      p.muncaDatorata = c.munca * (c.perena ? 0.6 : 0.35) * p.ha * J.tehno.munca() * J.trasaturi.mult('muncaCamp', p);
    },
    desfiinteaza(parcelaId) {
      const p = J.S.parcele.find(x => x.id === parcelaId);
      if (!p) return;
      p.cultura = null; p.luniRamase = 0; p.aniCultura = 0; p.muncaDatorata = 0;
    },
    // cât ar da acum o parcelă (estimare pentru interfață), în unități de bun pe an
    estimare(p, culturaId) {
      const c = J.date.cultura[culturaId || p.cultura];
      return p.ha * c.randament * (J.teren.scor(c.id, p) / 100) * p.fertilitate * J.tehno.randament(c) * J.S.anAgricol * J.trasaturi.mult('randament', { parcela: p, bun: c.bun });
    },
    // ---- pentru harta vie ----
    gata(p) {
      if (!p.cultura || p.inghetat) return false;
      const c = J.date.cultura[p.cultura];
      if (c.perena) return p.aniCultura >= c.perena.ani && c.perena.recolta.includes(J.S.luna);
      return p.luniRamase <= 1;
    },
    stareVizuala(p) {
      if (p.inghetat) return 'inghetat';
      if (!p.cultura) return 'parloaga';
      const c = J.date.cultura[p.cultura];
      if (p.calitate < 0.6 || J.efect('randament', p.regiune) < 0.8) return 'afectat';
      if (C.gata(p)) return 'gata';
      if (c.perena) return 'livada';
      return c.luni - p.luniRamase <= 1 ? 'semanat' : 'crestere';
    },
    zileRamase(p) {
      if (!p.cultura) return null;
      const c = J.date.cultura[p.cultura];
      if (c.perena) {
        if (p.aniCultura < c.perena.ani) return (c.perena.ani - p.aniCultura) * 365;
        const l = c.perena.recolta.map(x => (x - J.S.luna + 12) % 12).sort((a, b) => a - b)[0];
        return l * 30;
      }
      return Math.max(0, p.luniRamase - 1) * 30 + 15;
    },
    recolteazaAcum(id) {
      const S = J.S, p = S.parcele.find(x => x.id === id);
      if (!p || !p.cultura) return 'Parcela nu are cultură.';
      const c = J.date.cultura[p.cultura];
      if (c.perena) return 'Pomii, viile și furajele perene se culeg singure, la vremea lor.';
      if (p.luniRamase > 1) return `${c.nume} nu e coaptă: mai are ${p.luniRamase} luni.`;
      if (p.muncaDatorata > 0) { const f = J.munca.cere(p.muncaDatorata); p.calitate *= 0.6 + 0.4 * f; p.muncaDatorata = 0; }
      const q = recolteaza(S, p, c, 1);
      p.fertilitate = J.clamp(p.fertilitate + (c.leguminoasa ? 0.06 : -0.05), 0.4, 1.3);
      p.cultura = null; p.calitate = 1; p.luniRamase = 0;
      J.log(`Recoltă: ${c.nume} ${J.fmt(q)} t.`, 'bine');
      return `Ai strâns ${J.fmt(q)} t de ${c.nume.toLowerCase()}.`;
    },
    // dă parcela în grija unui om din familie (trăsăturile lui contează), apoi trece la următorul
    asigneaza(id, membruId) {
      const S = J.S, p = S.parcele.find(x => x.id === id);
      if (!p) return;
      const ok = S.familie.filter(m => J.trasaturi.activ(m));
      if (membruId !== undefined) p.responsabil = membruId || null;
      else {
        const i = ok.findIndex(m => m.id === p.responsabil);
        p.responsabil = i + 1 < ok.length ? ok[i + 1].id : null;
      }
      const m = ok.find(x => x.id === p.responsabil);
      return m ? `${p.nume || 'Parcela ' + p.id}: în grija lui ${m.nume}.` : `${p.nume || 'Parcela ' + p.id}: în grija administratorului câmpului.`;
    },
    stadiu(p) {
      if (!p.cultura) return 'necultivat';
      const c = J.date.cultura[p.cultura];
      if (c.perena) {
        if (p.aniCultura < c.perena.ani) return `tânăr (rod peste ${c.perena.ani - p.aniCultura} ani)`;
        return `pe rod (${p.aniCultura} ani)`;
      }
      return `recoltă în ${p.luniRamase} luni`;
    },
  });

  function recolteaza(S, p, c, parte) {
    const fMunca = J.munca.cere(c.munca * 0.5 * p.ha * parte * J.tehno.munca() * J.trasaturi.mult('muncaCamp', p));
    const scor = J.teren.scor(c.id, p) / 100;
    let q = p.ha * c.randament * scor * p.fertilitate * p.calitate * J.tehno.randament(c) *
      S.anAgricol * J.efect('randament', p.regiune) * parte * fMunca * J.trasaturi.mult('randament', { parcela: p, bun: c.bun });
    if (p.sera) q *= 1.3;
    q = Math.max(0, q);
    J.adaugaStoc(c.bun, q);
    S.recolteAn[c.bun] = (S.recolteAn[c.bun] || 0) + q;
    if (fMunca < 0.95) J.log(`${c.nume}: n-au fost destui oameni la cules, s-a pierdut ${J.fmt((1 - fMunca) * 100)}% din recoltă.`, 'rau');
    return q;
  }

  J.inregistreaza({
    id: 'culturi', ordine: 30,
    init(S) {
      S.anAgricol = 1; S.recolteAn = {}; S.recolteAnTrecut = {};
    },
    lunar(S) {
      const multMunca = J.tehno.munca();
      // gunoiul se împrăștie singur (dacă e bifat), întâi pe pământul cel mai slab
      S.gunoiImprastiat = 0;
      if (S.setari.gunoiAuto !== false) {
        for (const p of S.parcele.filter(C.poateIngrasa).sort((a, b) => a.fertilitate - b.fertilitate)) {
          if (!(J.stoc('gunoi') > 0)) break;
          S.gunoiImprastiat += C.imprastie(p);
        }
      }

      const recoltat = {};
      for (const p of S.parcele) {
        if (p.inghetat) continue;
        p.fertilitate = J.clamp(p.fertilitate + (p.cultura ? 0 : 0.004), 0.4, FERT_MAX);
        if (!p.cultura) continue;
        const c = J.date.cultura[p.cultura];
        // muncă de semănat/plantat rămasă din luna trecută
        if (p.muncaDatorata > 0) {
          const f = J.munca.cere(p.muncaDatorata);
          p.calitate *= 0.6 + 0.4 * f;
          p.muncaDatorata = 0;
        }
        if (c.perena) {
          // întreținere lunară
          const f = J.munca.cere(c.munca * 0.5 / 12 * p.ha * multMunca);
          if (f < 0.9) p.calitate = Math.max(0.3, p.calitate * (0.97 + 0.03 * f));
          else p.calitate = Math.min(1, p.calitate + 0.02);
          if (S.luna === 0) p.aniCultura++;
          if (p.aniCultura >= c.perena.ani && c.perena.recolta.includes(S.luna) && !(p.aniCultura === 0 && S.luna <= p.lunaPlantare)) {
            const q = recolteaza(S, p, c, 1 / c.perena.recolta.length);
            recoltat[c.nume] = (recoltat[c.nume] || 0) + q;
            if (c.leguminoasa) p.fertilitate = Math.min(1.3, p.fertilitate + 0.02);
          }
          if (p.aniCultura >= c.perena.viata) {
            J.log(`${c.nume} de pe ${J.fmt(p.ha)} ha a îmbătrânit și trebuie replantat.`);
            C.desfiinteaza(p.id);
          }
          continue;
        }
        // anuale
        p.luniRamase--;
        if (p.luniRamase > 0) {
          const f = J.munca.cere(c.munca * 0.15 * p.ha * multMunca / Math.max(1, c.luni - 1));
          p.calitate *= 0.92 + 0.08 * f;
          continue;
        }
        const q = recolteaza(S, p, c, 1);
        recoltat[c.nume] = (recoltat[c.nume] || 0) + q;
        p.fertilitate = J.clamp(p.fertilitate + (c.leguminoasa ? 0.06 : -0.05), 0.4, 1.3);
        p.cultura = null; p.calitate = 1;
      }
      const t = Object.entries(recoltat).filter(([, q]) => q > 0).map(([n, q]) => `${n} ${J.fmt(q)} t`);
      if (t.length) J.log(`Recoltă: ${t.join(', ')}.`, 'bine');
    },
    laInceputLuna(S) {
      // anul agricol se hotărăște în martie
      if (S.luna === 2) {
        let a = Math.exp(J.rand(-0.22, 0.18));
        if (J.sansa(0.08)) { a *= 0.6; J.log('Iarnă fără zăpadă și primăvară secetoasă: se anunță un an slab.', 'rau'); }
        S.anAgricol = J.clamp(a, 0.4, 1.3);
      }
      if (S.luna === 0) { S.recolteAnTrecut = S.recolteAn; S.recolteAn = {}; }
    },
  });
})();
