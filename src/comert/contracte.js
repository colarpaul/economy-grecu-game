// comert/contracte.js — contracte de livrare: o cantitate, un preț peste piață și un termen.
// Livrat la timp: bani și onestitate. Rupt: penalizare și onestitate pierdută. Contractele mari
// se licitează împotriva familiilor rivale. Cu onestitate peste 60 vin clienți fideli, cu avans.
(function () {
  'use strict';
  const J = globalThis.J;

  const CLIENTI = {
    1: () => [J.alege(['Hanul din sat', 'Morarul din comună', 'Cârciumarul satului', 'Negustorul ambulant', 'Conacul vecin'])],
    2: () => [J.lume.orasResedinta(), 'Spitalul județean', 'Garnizoana din ' + J.lume.orasResedinta()],
    3: () => J.lume.ORASE_MARI.concat([J.lume.portApropiat()]),
    4: () => J.comert.BURSE.map(b => b.oras),
  };
  const BUNURI_IMPLICITE = ['grau', 'porumb', 'orz', 'floarea', 'lapte', 'branza', 'vin', 'tuica', 'carne', 'faina', 'lana', 'fan'];

  const K = (J.contracte = {
    oferte: () => J.S.contracte.oferte,
    active: () => J.S.contracte.active,
    // ce produce familia (recolta de anul trecut, stocul, atelierele)
    bunuriPosibile() {
      const S = J.S, b = new Set();
      Object.keys(S.recolteAnTrecut || {}).forEach(x => b.add(x));
      Object.keys(S.stoc).forEach(x => { if (J.stoc(x) > 0.05) b.add(x); });
      S.cladiri.forEach(c => (J.date.cladire[c.tip].variante[0] ? Object.keys(J.date.cladire[c.tip].variante[0].iese) : []).forEach(x => b.add(x)));
      const l = [...b].filter(x => J.date.bun[x] && !J.date.bun[x].intern && J.date.bun[x].cat !== 'mat');
      return l.length ? l : BUNURI_IMPLICITE;
    },
    genereaza(fidel) {
      const S = J.S, inf = S.influenta || 1;
      const nivel = fidel ? Math.max(1, inf - (J.sansa(0.5) ? 1 : 0)) : 1 + Math.floor(J.rng() * inf);
      const rar = !fidel && J.sansa(0.12 * J.trasaturi.mult('contracteRare'));
      const bun = J.alege(K.bunuriPosibile());
      const pret = J.comert.pretBaza(bun) * (rar ? J.rand(1.4, 1.6) : J.rand(1.1, 1.3));
      const tinta = [0, J.rand(25, 90), J.rand(150, 600), J.rand(800, 3500), J.rand(3000, 12000)][nivel];
      // nu mai mult decât poate da familia într-un an
      const prod = Math.max((S.recolteAnTrecut[bun] || 0) + J.stoc(bun), 0.2);
      const cant = Math.max(0.05, Math.min(J.nom(tinta) / Math.max(1e-9, J.comert.pretBaza(bun)), prod * 1.2));
      const client = J.alege(CLIENTI[nivel]());
      const mare = nivel >= 3 && !fidel;
      const rival = mare && J.rivali ? J.rivali.licitator(bun) : null;
      return {
        id: S.contracte.urm++, client, bun, cant: +cant.toFixed(cant < 1 ? 3 : 1), pret, luni: rar ? 3 : 2 + nivel, nivel,
        avans: fidel ? 0.3 : 0, fidel: !!fidel, rar, expira: J.t() + 2 / 12,
        licitatie: rival ? { rival: rival.id, nume: rival.nume, pret: pret * J.rand(0.86, 0.98) } : null,
      };
    },
    valoare: c => c.pret * c.cant,
    // licitația: câștigă oferta cea mai mică; la egalitate contează onestitatea
    accepta(id, reducere) {
      const S = J.S, i = S.contracte.oferte.findIndex(c => c.id === id);
      if (i < 0) return;
      const c = S.contracte.oferte[i];
      if (S.contracte.active.length >= 5) return 'Ai deja 5 contracte în lucru.';
      if (c.licitatie) {
        const pretMeu = c.pret * (1 - (reducere || 0));
        const castig = pretMeu < c.licitatie.pret || (Math.abs(pretMeu - c.licitatie.pret) / c.pret < 0.02 && S.onestitate > 20);
        S.contracte.oferte.splice(i, 1);
        if (!castig) {
          if (J.rivali) J.rivali.castigaLicitatie(c.licitatie.rival);
          J.log(`${c.licitatie.nume} a câștigat licitația pentru ${c.client} cu ${J.fmtBani(c.licitatie.pret)}/${J.date.bun[c.bun].unit}.`, 'rau');
          return `Ai pierdut licitația: ${c.licitatie.nume} a cerut mai puțin.`;
        }
        c.pret = pretMeu;
        if (J.rivali) J.rivali.relatie(c.licitatie.rival, -3);
      } else S.contracte.oferte.splice(i, 1);
      c.termen = c.luni;
      S.contracte.active.push(c);
      if (c.avans) J.venit('Avansuri pe contracte', K.valoare(c) * c.avans);
      J.log(`Contract semnat cu ${c.client}: ${J.fmt(c.cant)} ${J.date.bun[c.bun].unit} ${J.date.bun[c.bun].nume.toLowerCase()} în ${c.luni} luni.`, 'bine');
      return `Contract semnat cu ${c.client}.`;
    },
    refuza(id) { J.S.contracte.oferte = J.S.contracte.oferte.filter(c => c.id !== id); },
    poateLivra: c => J.stoc(c.bun) >= c.cant - 1e-9,
    livreaza(id) {
      const S = J.S, c = S.contracte.active.find(x => x.id === id);
      if (!c) return;
      if (!K.poateLivra(c)) return `Îți lipsesc ${J.fmt(c.cant - J.stoc(c.bun))} ${J.date.bun[c.bun].unit}.`;
      J.scoateStoc(c.bun, c.cant);
      S.contracte.active = S.contracte.active.filter(x => x !== c);
      const rest = K.valoare(c) * (1 - c.avans);
      const piata = c.nivel >= 4 ? 'bursa' : c.nivel >= 3 ? 'port' : 'oras';
      const la = J.lume.ORASE[c.client] ? c.client : J.lume.destinatie(piata === 'port' ? 'oras' : piata);
      J.transport.trimite({ piata, la, bun: c.bun, q: c.cant, plata: rest, valoare: K.valoare(c), contract: c.id, client: c.client });
      S.toneTransportLuna = (S.toneTransportLuna || 0) + c.cant * J.comert.greutate(c.bun);
      const devreme = c.termen > c.luni / 2;
      J.reputatie.onestitate(devreme ? 4 : 3, `contract livrat la timp (${c.client})`);
      if (c.nivel >= 3) J.reputatie.prestigiu(1);
      S.contracte.livrate++;
      return `Marfa a plecat spre ${c.client}. Vei încasa ${J.fmtBani(rest)} la sosire.`;
    },
    rupe(id, dinTermen) {
      const S = J.S, c = S.contracte.active.find(x => x.id === id);
      if (!c) return;
      S.contracte.active = S.contracte.active.filter(x => x !== c);
      const pen = K.valoare(c) * 0.2 + K.valoare(c) * c.avans;
      J.cheltuie('Penalizări contracte', pen);
      J.reputatie.onestitate(-10, `contract ${dinTermen ? 'nelivrat la termen' : 'rupt'} (${c.client})`);
      S.contracte.rupte++;
      return `Ai plătit ${J.fmtBani(pen)} penalizare.`;
    },
  });

  J.inregistreaza({
    id: 'contracte', ordine: 65,
    init(S) { S.contracte = { oferte: [], active: [], urm: 1, livrate: 0, rupte: 0, ultimFidel: 0 }; },
    migreaza(S) { if (!S.contracte) S.contracte = { oferte: [], active: [], urm: 1, livrate: 0, rupte: 0, ultimFidel: 0 }; },
    lunar(S) {
      const C = S.contracte;
      for (const c of C.active.slice()) {
        c.termen--;
        if (c.termen <= 0) {
          J.log(`Contractul cu ${c.client} a expirat nelivrat.`, 'rau');
          K.rupe(c.id, true);
        }
      }
      C.oferte = C.oferte.filter(c => c.expira > J.t() + 1e-6);
      if (S.regim === 'comunist') { C.oferte = []; return; }
      // oferte noi
      const p = 0.06 + 0.04 * (S.influenta || 1);
      if (C.oferte.length < 4 && J.sansa(p * Math.min(1.5, J.trasaturi.mult('contracteRare')))) C.oferte.push(K.genereaza(false));
      // clienții fideli revin la 6 luni, cu avans
      if (J.reputatie.clientiFideli() && J.t() - C.ultimFidel >= 0.5 && C.oferte.length < 5) {
        C.ultimFidel = J.t();
        C.oferte.push(K.genereaza(true));
      }
    },
  });
})();
