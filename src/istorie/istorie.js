// istorie/ — motorul evenimentelor (cele datate sunt în istorie/date.js) și unelte pentru efectele lor.
(function () {
  'use strict';
  const J = globalThis.J;

  const H = (J.istorie = {
    // bărbații 20–45 pleacă pe front (sau se întorc)
    mobilizeaza(da) {
      let n = 0;
      for (const m of J.S.familie) {
        const v = J.familie.varsta(m);
        if (da && m.sex === 'M' && v >= 20 && v <= 45) { m.mobilizat = true; n++; }
        if (!da && m.mobilizat) { m.mobilizat = false; n++; }
      }
      J.S.razboi = !!da;
      return n;
    },
    rechizitie(fracAnimale, fracGraunte) {
      J.animale.pierde(fracAnimale, ['boi', 'vaci', 'cai', 'porci', 'oi', 'bivoli']);
      for (const b of ['grau', 'porumb', 'orz', 'ovaz', 'secara', 'fan', 'faina']) J.scoateStoc(b, J.stoc(b) * fracGraunte);
    },
    // pământul propriu din România peste limită e luat
    expropriere(limita, compensatie) {
      const S = J.S;
      let exces = J.teren.haProprii(true) - limita;
      if (exces <= 0) return 0;
      let luat = 0, plata = 0;
      const lista = S.parcele.filter(p => p.tip === 'proprietate' && J.teren.romanesc(p.regiune)).sort((a, b) => b.ha - a.ha);
      for (const p of lista) {
        if (exces <= 1e-9) break;
        const ia = Math.min(p.ha, exces);
        plata += ia * J.teren.pretHa(p.regiune) * compensatie;
        p.ha -= ia; exces -= ia; luat += ia;
      }
      S.parcele = S.parcele.filter(p => p.ha > 1e-6);
      if (plata > 0) J.venit('Despăgubiri', plata);
      return luat;
    },
    pierdeRegiune(reg) {
      const S = J.S;
      const ha = S.parcele.filter(p => p.regiune === reg).reduce((s, p) => s + p.ha, 0);
      S.parcele = S.parcele.filter(p => p.regiune !== reg);
      S.cladiri = S.cladiri.filter(c => c.regiune !== reg);
      return ha;
    },
    ingheataStrainatate(da) {
      for (const p of J.S.parcele) if (!J.teren.romanesc(p.regiune)) p.inghetat = da;
      for (const c of J.S.cladiri) if (!J.teren.romanesc(c.regiune)) c.inghetat = da;
    },
    nationalizeaza() {
      const S = J.S;
      let val = 0;
      S.cladiri = S.cladiri.filter(c => {
        const d = J.date.cladire[c.tip];
        if (!d.fabrica || !J.teren.romanesc(c.regiune)) return true;
        val += J.real(J.ateliere.costConstruire(d) * c.nivel);
        return false;
      });
      val += J.real(S.actiuni);
      S.actiuni = 0;
      S.nationalizat = (S.nationalizat || 0) + val;
      return val;
    },
    colectivizeaza() {
      const S = J.S;
      if (S.colectivizat) return;
      S.colectivizat = true;
      const ha = J.teren.haProprii(true);
      S.confiscatHa = (S.confiscatHa || 0) + ha;
      S.parcele = S.parcele.filter(p => !J.teren.romanesc(p.regiune));
      J.teren.nouaParcela(S.regiuneAcasa, 0.3, 'proprietate', { nume: 'Lotul ajutător', lot: true });
      // animalele mari merg la CAP
      for (const r of Object.keys(S.animale)) {
        const sp = J.date.rasa[r].specie;
        const lim = J.animale.limitaComunism[sp];
        const are = J.animale.numar(sp);
        if (are > lim) {
          const scade = Math.min(S.animale[r], are - lim);
          S.animale[r] -= scade;
          if (S.animale[r] <= 0) delete S.animale[r];
        }
      }
      for (const r of Object.keys(S.tineret || {})) {
        S.tineret[r] = Math.min(S.tineret[r], J.animale.limitaComunism[J.date.rasa[r].specie]);
        if (!S.tineret[r]) delete S.tineret[r];
      }
      // atelierele care nu sunt casnice și mașinile mari
      let val = 0;
      S.cladiri = S.cladiri.filter(c => {
        const d = J.date.cladire[c.tip];
        if (d.casnic || !J.teren.romanesc(c.regiune)) return true;
        val += J.real(J.ateliere.costConstruire(d) * c.nivel);
        return false;
      });
      S.nationalizat = (S.nationalizat || 0) + val;
      J.echip.confisca();
      S.angajati = 0;
      S.adapost = Math.min(S.adapost, 6);
      for (const m of S.familie) {
        const v = J.familie.varsta(m);
        if (m.rol === 'gospodarie' && v >= 16 && v <= 60) m.rol = 'cap';
      }
      return ha;
    },
    retrocedeaza(max) {
      const S = J.S;
      const deja = S.retrocedat || 0;
      let ha = Math.min(max, S.confiscatHa || 0) - deja;
      if (deja === 0 && ha < 0.5 && S.colectivizat) ha = 0.5 - deja;
      if (ha <= 0) return 0;
      S.retrocedat = deja + ha;
      J.teren.nouaParcela(S.regiuneAcasa, ha, 'proprietate', { nume: 'Pământ retrocedat', fertilitate: 0.85 });
      return ha;
    },
    // ---- fereastra de evenimente ----
    arata(ev) {
      J.S.inAsteptare.push({ id: ev.id, titlu: ev.titlu, text: typeof ev.text === 'function' ? ev.text(J.S) : ev.text, fictiv: !!ev.fictiv, optiuni: (ev.optiuni || [{ text: 'Mai departe' }]).map(o => ({ text: o.text, nota: o.nota })) });
    },
    // ferestre cu opțiuni create din cod (moștenire, căsătorii, rivali, iarna). Rezolvarea e în H.dinamice[tip].
    dinamice: {},
    arataDinamic(tip, titlu, text, optiuni, date) {
      J.S.inAsteptare.push({ id: 'dyn_' + tip, dinamic: tip, titlu, text, date: date || null, optiuni: optiuni.map(o => (typeof o === 'string' ? { text: o } : { text: o.text, nota: o.nota })) });
    },
    alege(i) {
      const S = J.S;
      const p = S.inAsteptare.shift();
      if (!p) return;
      if (p.dinamic) {
        const fn = H.dinamice[p.dinamic];
        const r = fn ? fn(S, i, p.date) : null;
        if (typeof r === 'string' && r) J.log(r, 'mare');
        J.emit('schimbare');
        return;
      }
      const ev = H.gaseste(p.id);
      const o = ev && ev.optiuni && ev.optiuni[i];
      if (o && o.efect) {
        const r = o.efect(S, ev);
        if (typeof r === 'string') J.log(r, 'mare');
      }
      J.emit('schimbare');
    },
    gaseste(id) { return J.date.evenimente.find(e => e.id === id) || J.date.aleatoare.find(e => e.id === id); },

  });

  J.inregistreaza({
    id: 'istorie', ordine: 5,
    init(S) { S.evFacute = {}; },
    laInceputLuna(S) {
      for (const ev of J.date.evenimente) {
        if (S.evFacute[ev.id] || ev.an !== S.an || ev.luna !== S.luna) continue;
        S.evFacute[ev.id] = true;
        J.emit('eveniment', ev.id);
        if (ev.cond && !ev.cond(S)) continue;
        let r = ev.efect ? ev.efect(S) : null;
        J.log(`${ev.fictiv ? '[Scenariu fictiv] ' : ''}${ev.titlu}${typeof r === 'string' ? ': ' + r : ''}`, 'istorie');
        if (ev.efect && typeof r === 'string') ev._rezultat = r;
        if (ev.optiuni || ev.mare !== false) H.arata(Object.assign({}, ev, { text: (typeof ev.text === 'function' ? ev.text(S) : ev.text) + (typeof r === 'string' ? '\n\n' + r : '') }));
      }
      // evenimente întâmplătoare
      for (const ev of J.date.aleatoare) {
        if (ev.cond && !ev.cond(S)) continue;
        if (!J.sansa(ev.p)) continue;

        if (ev.pregateste) ev.pregateste(S, ev);
        if (ev.optiuni) H.arata(ev);
        else {
          const r = ev.efect(S);
          if (r) J.log(r, ev.tip || 'rau');
        }
      }
    },
  });
})();
