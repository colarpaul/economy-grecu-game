// culturi/ — semănat, creștere, recoltă, fertilitate.
(function () {
  'use strict';
  const J = globalThis.J;

  const C = (J.culturi = {
    disponibila: c => J.t() >= c.an,
    poateSemana(c, luna) {
      if (c.perena) return [1, 2, 3, 8, 9, 10].includes(luna);
      return c.semanat.includes(luna);
    },
    costSemanat(c, p) {
      const T = J.tehno;
      let real = c.perena ? c.plantare : c.samanta * (T.are('hibride') ? 1.5 : 1);
      if (!c.perena && T.are('ingrasaminte')) real += 8;
      return J.nom(real) * p.ha;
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
      p.muncaDatorata = c.munca * (c.perena ? 0.6 : 0.35) * p.ha * J.tehno.munca();
    },
    desfiinteaza(parcelaId) {
      const p = J.S.parcele.find(x => x.id === parcelaId);
      if (!p) return;
      p.cultura = null; p.luniRamase = 0; p.aniCultura = 0; p.muncaDatorata = 0;
    },
    // cât ar da acum o parcelă (estimare pentru interfață), în unități de bun pe an
    estimare(p, culturaId) {
      const c = J.date.cultura[culturaId || p.cultura];
      return p.ha * c.randament * (J.teren.scor(c.id, p) / 100) * p.fertilitate * J.tehno.randament(c) * J.S.anAgricol;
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
    const fMunca = J.munca.cere(c.munca * 0.5 * p.ha * parte * J.tehno.munca());
    const scor = J.teren.scor(c.id, p) / 100;
    let q = p.ha * c.randament * scor * p.fertilitate * p.calitate * J.tehno.randament(c) *
      S.anAgricol * J.efect('randament', p.regiune) * parte * fMunca;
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
      // gunoiul de grajd se împrăștie pe parcelele cultivate de familie
      const ara = S.parcele.filter(p => !p.inghetat && J.teren.romanesc(p.regiune) === J.teren.romanesc(S.regiuneAcasa));
      const haAra = ara.reduce((s, p) => s + p.ha, 0);
      const gunoi = J.scoateStoc('gunoi', J.stoc('gunoi'));
      const pePeHa = haAra > 0 ? gunoi / haAra : 0;

      const recoltat = {};
      for (const p of S.parcele) {
        if (p.inghetat) continue;
        p.fertilitate = J.clamp(p.fertilitate + pePeHa * 0.004 + (p.cultura ? 0 : 0.004), 0.4, 1.3);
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
