// progres/ — cele șase trepte, ce deschide fiecare, averea și istoricul ei.
(function () {
  'use strict';
  const J = globalThis.J;

  const TREPTE = [
    { nume: 'Familie de țărani', prag: 'Începutul: 3 ha', deschide: 'Târgul din sat', cond: () => true },
    { nume: 'Gospodari', prag: '10 ha proprii și un atelier în afară de războiul de țesut', deschide: 'Angajați, credit, piața orașului, pământ în alte regiuni', cond: () => J.teren.haProprii() >= 10 && J.S.cladiri.filter(c => c.tip !== 'razboi').length >= 1 },
    { nume: 'Arendași', prag: '100 ha lucrate (proprii sau în arendă)', deschide: 'Vânzare în porturi, batoză, tractor', cond: () => J.teren.haTotal() >= 100 },
    { nume: 'Moșieri („boieri”)', prag: '500 ha proprii', deschide: 'Fabrici mari: bere, zahăr, hârtie, petrol', cond: () => J.teren.haProprii() >= 500 },
    { nume: 'Industriași', prag: '3 fabrici', deschide: 'Export, bursă, investiții în Europa', cond: () => J.ateliere.fabrici() >= 3 },
    { nume: 'Grup de afaceri', prag: '3 fabrici și afaceri în cel puțin 2 țări', deschide: 'Totul', cond: () => J.ateliere.fabrici() >= 3 && J.teren.tari().size >= 2 },
  ];

  const P = (J.progres = {
    TREPTE,
    calculeazaRang() {
      let r = 1;
      for (let i = 0; i < TREPTE.length; i++) if (TREPTE[i].cond()) r = i + 1;
      return r;
    },
    permis(ce) {
      // se deschide fie prin treapta socială (avere), fie prin influență (reputație și întindere)
      const S = J.S, r = S.rang || 1, inf = S.influenta || 1;
      if (S.regim === 'comunist') return false;
      switch (ce) {
        case 'angajati': case 'credit': case 'oras': case 'regiuni': return r >= 2 || inf >= 2;
        case 'port': return r >= 3 || inf >= 3;
        case 'export': return r >= 5 || inf >= 4;
        case 'bursa': return r >= 5;
        case 'bursa_eu': return inf >= 4;
        case 'europa': return r >= 5 || inf >= 4 || (J.t() >= 2007 && r >= 3);
        default: return true;
      }
    },
    valoareStoc() {
      let v = 0;
      for (const [b, q] of Object.entries(J.S.stoc)) if (!J.date.bun[b].intern) v += q * J.comert.pret(b, 'sat', 'vinde');
      return v;
    },
    avere() {
      const S = J.S;
      return S.bani + S.depozit + S.aur * J.bani.pretAur() + S.actiuni + J.teren.valoarePamant() + J.animale.valoare() + J.ateliere.valoare() + P.valoareStoc() - S.datorie;
    },
    avereReala: () => J.real(P.avere()),
    scor() {
      const S = J.S;
      return Math.round(Math.max(0, P.avereReala()) + S.rangMax * 5000 + S.familie.length * 200 + (S.prestigiu || 0) * 100 + (S.influentaMax || 1) * 3000);
    },
  });

  J.inregistreaza({
    id: 'progres', ordine: 90,
    init(S) { S.rang = 1; S.rangMax = 1; S.istoricAvere = [{ t: 1900, v: 0, r: 1 }]; },
    lunar(S) {
      // subvenții UE, în decembrie
      if (S.luna === 11 && S.an >= 2007 && S.regim !== 'comunist') {
        const ha = S.parcele.filter(p => J.teren.romanesc(p.regiune) && p.cultura).reduce((s, p) => s + p.ha, 0);
        const real = J.tabel([[2007, 50], [2013, 120], [2026, 140]], J.t(), true);
        J.venit('Subvenții UE', ha * J.nom(real));
      }
    },
    laInceputLuna(S) {
      const r = P.calculeazaRang();
      if (r !== S.rang) {
        if (r > S.rang) J.log(`Familia a urcat la treapta „${TREPTE[r - 1].nume}”. Se deschide: ${TREPTE[r - 1].deschide}.`, 'mare');
        else J.log(`Familia a coborât la treapta „${TREPTE[r - 1].nume}”.`, 'rau');
        S.rang = r;
        S.rangMax = Math.max(S.rangMax, r);
      }
      S.influentaMax = Math.max(S.influentaMax || 1, S.influenta || 1);
      if (S.luna === 0 || S.istoricAvere.length < 2) {
        S.istoricAvere.push({ t: J.t(), v: P.avereReala(), r: S.rang });
      }
    },
  });
})();
