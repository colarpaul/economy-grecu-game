// rivali/ — familiile rivale din România și din Europa. Fiecare are sediul într-o regiune, o specializare
// și o economie a ei: cumpără pământ din plafonul regiunii, se modernizează, trece prin aceeași istorie.
// Cu jucătorul: licitează la contractele mari, pornesc războaie ale prețurilor, propun parteneriate și căsătorii.
(function () {
  'use strict';
  const J = globalThis.J;

  // ha, avere: la 1900 (avere în lei 1900). bunuri: ce produc și vând. cumpara: ce le trebuie (parteneriatul le plătește mai bine).
  const FAMILII = [
    { id: 'bratianu', nume: 'Brătianu-Vlaicu', regiune: 'baragan', oras: 'Călărași', spec: 'cereale la scară mare', bunuri: ['grau', 'porumb', 'orz', 'floarea'], cumpara: ['unelte', 'sfori'], ha: 300, avere: 25000, tier: 2 },
    { id: 'muresan', nume: 'Mureșan', regiune: 'transilvania', oras: 'Sibiu', spec: 'zootehnie: bovine și brânzeturi maturate', bunuri: ['branza', 'lapte', 'carne', 'lana', 'unt'], cumpara: ['fan', 'porumb', 'ovaz'], ha: 70, avere: 6000, tier: 2 },
    { id: 'cantacuzino', nume: 'Cantacuzino-Sturdza', regiune: 'moldova', oras: 'Iași', spec: 'viticultură, livezi și mori', bunuri: ['vin', 'struguri', 'mere', 'prune', 'tuica', 'faina'], cumpara: ['butoaie', 'grau'], ha: 180, avere: 20000, tier: 2 },
    { id: 'banffy', nume: 'Banffy-Kovács', regiune: 'banat', oras: 'Timișoara', spec: 'mecanizare timpurie și culturi tehnice', bunuri: ['sfecla', 'zahar', 'floarea', 'canepa', 'tutun'], cumpara: ['porumb', 'scanduri'], ha: 230, avere: 22000, tier: 2 },
    { id: 'stanescu', nume: 'Stănescu', regiune: 'campia', oras: 'Alexandria', spec: 'cereale și cai de tracțiune', bunuri: ['grau', 'porumb', 'ovaz'], cumpara: ['ovaz', 'fan'], ha: 90, avere: 5000, tier: 1 },
    { id: 'dobrescu', nume: 'Dobrescu', regiune: 'oltenia', oras: 'Craiova', spec: 'cereale, legume și pepeni', bunuri: ['porumb', 'grau', 'pepene_verde', 'rosii', 'ardei'], cumpara: ['vase', 'sfori'], ha: 120, avere: 7000, tier: 1 },
    { id: 'constantinidis', nume: 'Constantinidis', regiune: 'dobrogea', oras: 'Constanța', spec: 'negustori de grâne în port', bunuri: ['grau', 'orz', 'rapita'], cumpara: ['grau', 'porumb', 'orz', 'floarea'], ha: 120, avere: 30000, tier: 1 },
    { id: 'vonberg', nume: 'Von Berg', regiune: 'germania', oras: 'München', spec: 'utilaje grele, bere și malț', bunuri: ['bere', 'orz', 'hamei'], cumpara: ['orz', 'hamei'], ha: 500, avere: 60000, tier: 2, european: true },
    { id: 'moreau', nume: 'Moreau', regiune: 'franta', oras: 'Reims', spec: 'lactate fine și vinuri', bunuri: ['vin', 'branza', 'unt'], cumpara: ['lana', 'struguri'], ha: 400, avere: 50000, tier: 2, european: true },
    { id: 'rossi', nume: 'Rossi', regiune: 'italia', oras: 'Bologna', spec: 'procesare alimentară de lux', bunuri: ['mezeluri', 'branza', 'ulei'], cumpara: ['carne', 'lapte', 'grau'], ha: 350, avere: 45000, tier: 2, european: true },
    { id: 'vandijk', nume: 'Van Dijk', regiune: 'olanda', oras: 'Rotterdam', spec: 'comerț maritim și agricultură intensivă', bunuri: ['legume_sera', 'cartof', 'unt'], cumpara: ['floarea', 'rapita', 'soia', 'porumb'], ha: 300, avere: 70000, tier: 2, european: true },
  ];
  const DATE = Object.fromEntries(FAMILII.map(f => [f.id, f]));

  const R = (J.rivali = {
    FAMILII, date: id => DATE[id],
    lista: () => J.S.rivali,
    get: id => J.S.rivali.find(r => r.id === id),
    nume: id => DATE[id].nume,
    romanesc: r => !DATE[r.id].european,
    haInRegiune: reg => (J.S && J.S.rivali ? J.S.rivali.filter(r => DATE[r.id].regiune === reg).reduce((s, r) => s + r.ha, 0) : 0),
    relatie(id, d) { const r = R.get(id); if (r) r.relatie = J.clamp(r.relatie + d, -100, 100); },
    alianta(id) { const r = R.get(id); if (r) { r.aliat = true; r.relatie = J.clamp(r.relatie + 30, -100, 100); r.razboiPanaLa = 0; } },
    partener: r => r.parteneriatPanaLa > J.t(),
    cedeazaPamant(id, ha) {
      const r = R.get(id);
      if (!r) return 0;
      const x = Math.min(ha, r.ha * 0.25);
      r.ha -= x;
      return Math.round(x * 2) / 2;
    },
    pentruCasatorie() {
      const S = J.S;
      const l = S.rivali.filter(r => !r.aliat && r.relatie > -30 && (R.romanesc(r) || S.prestigiu >= 60));
      if (!l.length) return null;
      const r = J.alege(l);
      return { id: r.id, nume: DATE[r.id].nume, regiune: DATE[r.id].regiune };
    },
    zestre(riv) {
      const S = J.S, r = R.get(riv.id), opt = [];
      if (r && r.ha >= 20 && S.regim !== 'comunist') opt.push({ ha: Math.round(J.rand(8, Math.min(30, r.ha * 0.2))), regiune: riv.regiune });
      for (const sl of ['camp', 'transport', 'procesare']) {
        const urm = J.echip.lista(sl).find(e => e.ep === J.echip.epoca(sl) + 1 && J.t() >= e.an);
        if (urm && S.regim !== 'comunist') opt.push({ echip: urm.id });
      }
      opt.push({ bani: J.nom(J.rand(200, 700)) * Math.max(1, J.bani.salariuReal() / 2) });
      return J.alege(opt);
    },
    // parteneriatele: mărfurile de care are nevoie partenerul se vând cu 10% mai scump
    bonusPret(b) {
      const S = J.S;
      if (!S.rivali) return 1;
      return S.rivali.some(r => (R.partener(r) || r.aliat) && DATE[r.id].cumpara.includes(b)) ? 1.1 : 1;
    },
    licitator(bun) {
      const S = J.S;
      const l = S.rivali.filter(r => !r.aliat && r.ha > 0 && (DATE[r.id].bunuri.includes(bun) || J.sansa(0.3)));
      if (!l.length) return null;
      const r = J.alege(l);
      return { id: r.id, nume: DATE[r.id].nume };
    },
    castigaLicitatie(id) { const r = R.get(id); if (r) { r.avere += 200; r.prestigiu = Math.min(100, r.prestigiu + 1); } },
    pentruHarta: () => (J.S.rivali || []).map(r => ({ nume: 'Familia ' + DATE[r.id].nume, oras: DATE[r.id].oras, coord: J.lume.ORASE[DATE[r.id].oras], ha: Math.round(r.ha), aliat: r.aliat, partener: R.partener(r), razboi: r.razboiPanaLa > J.t() })),
    clasament() {
      const S = J.S;
      const l = S.rivali.map(r => ({ nume: 'Familia ' + DATE[r.id].nume, avere: r.avere + r.ha * 400 * J.teren.reg(DATE[r.id].regiune).pret * J.bani.pamantReal(), ha: r.ha, tu: false, r }));
      l.push({ nume: `Familia ${S.numeFamilie} (tu)`, avere: J.progres.avereReala(), ha: J.teren.haTotal(), tu: true });
      return l.sort((a, b) => b.avere - a.avere);
    },
    // ---- economia anuală a rivalilor ----
    anual(S) {
      const t = J.t();
      for (const r of S.rivali) {
        const d = DATE[r.id], reg = J.teren.reg(d.regiune);
        const comunist = R.romanesc(r) && S.regim === 'comunist';
        const blocEst = reg.blocEst && t >= 1946 && t < 1990;
        if (comunist || blocEst) { r.avere *= 0.97; R.istoric(r); continue; }
        const venitHa = 4 * (1 + 0.3 * (r.tier - 1)) * J.bani.agriReal() * J.rand(0.7, 1.3) * (1 + (t - 1900) / 120);
        r.avere += r.ha * venitHa + r.fabrici * 400 * J.rand(0.6, 1.4) * Math.pow(J.bani.salariuReal(), 0.3) - r.avere * 0.015;
        // se modernizează
        if (t >= 1925 && r.tier < 3 && r.avere > 6000) { r.tier = 3; r.avere -= 3000; }
        if (t >= 1960 && r.tier < 4 && r.avere > 15000) { r.tier = 4; r.avere -= 7000; }
        if (t >= 1905 && r.fabrici < 4 && r.avere > 30000 && J.sansa(0.3)) { r.fabrici++; r.avere -= 15000; }
        // cumpără pământ din fondul liber, dar nu mai mult de jumătate din plafonul regiunii
        const pretReal = 400 * reg.pret * J.bani.pamantReal();
        const fond = J.teren.fondLiber(d.regiune);
        const cap = reg.plafon * 0.5 - r.ha;
        const ha = Math.floor(Math.min(fond * 0.25, cap, (r.avere * 0.2) / Math.max(1, pretReal)));
        if (ha >= 5) {
          r.ha += ha; r.avere -= ha * pretReal;
          if (d.regiune === S.regiuneAcasa && ha >= 10) J.log(`Familia ${d.nume} a cumpărat ${ha} ha în regiunea ta. Fondul liber scade.`, 'rau');
        }
        r.prestigiu = J.clamp(r.prestigiu + (r.tier - 1) * 0.5 + r.fabrici * 0.3 - 0.5, 0, 100);
        R.istoric(r);
      }
    },
    istoric(r) { r.istoric.push({ t: J.t(), v: Math.round(r.avere) }); if (r.istoric.length > 140) r.istoric.shift(); },
    // istoria îi lovește și pe ei
    laEveniment(id) {
      const S = J.S;
      if (!S || !S.rivali) return;
      for (const r of S.rivali) {
        const ro = R.romanesc(r);
        switch (id) {
          case 'reforma1921': if (ro && r.ha > 100) { const luat = (r.ha - 100) * 0.6; r.ha -= luat; r.avere += luat * 40; } break;
          case 'reforma1945': if (ro && r.ha > 50) r.ha = 50; break;
          case 'razboi1914': r.avere *= ro ? 0.95 : 0.85; break;
          case 'razboi1941': r.avere *= 0.85; break;
          case 'nationalizare1948': if (ro) { r.fabrici = 0; r.avere *= 0.3; r.aliat = false; r.parteneriatPanaLa = 0; } break;
          case 'colectivizare1949': if (ro) r.ha *= 0.5; break;
          case 'colectivizare1962': if (ro) { r.ha = 0; r.avere *= 0.1; r.tier = 1; } break;
          case 'legea18': if (ro) r.ha = 10; break;
          case 'legea1_2000': if (ro) r.ha = Math.max(r.ha, 50); break;
          case 'crah1929': r.avere *= 0.8; break;
          default: break;
        }
      }
    },
  });
  J.on('eveniment', id => R.laEveniment(id));

  // ---- interacțiunile cu jucătorul ----
  J.istorie.dinamice.razboiPret = (S, i, d) => {
    const r = R.get(d.id);
    if (!r) return;
    const scoate = () => { S.efecte = S.efecte.filter(e => e.tip !== 'pretbun_' + d.bun); r.razboiPanaLa = 0; };
    if (i === 0) { const c = Math.max(0, S.bani) * 0.03; J.cheltuie('Război al prețurilor', c); scoate(); R.relatie(r.id, -10); J.reputatie.prestigiu(2); return `Ai răspuns cu prețuri mici (${J.fmtBani(c)}). Familia ${DATE[r.id].nume} a renunțat.`; }
    if (i === 2) { const c = Math.max(0, S.bani) * 0.05; J.cheltuie('Înțelegeri comerciale', c); scoate(); R.relatie(r.id, 10); return `V-ați înțeles cu familia ${DATE[r.id].nume} (${J.fmtBani(c)}). Prețurile își revin.`; }
    return `Te retragi: prețul la ${J.date.bun[d.bun].nume.toLowerCase()} rămâne jos câteva luni.`;
  };
  J.istorie.dinamice.parteneriat = (S, i, d) => {
    const r = R.get(d.id);
    if (!r) return;
    if (i === 0) { r.parteneriatPanaLa = J.t() + 10; R.relatie(r.id, 15); return `Parteneriat cu familia ${DATE[r.id].nume} pe 10 ani: le vinzi mai scump ${DATE[r.id].cumpara.map(b => J.date.bun[b].nume.toLowerCase()).join(', ')}.`; }
    R.relatie(r.id, -3);
    return `Ai refuzat parteneriatul cu familia ${DATE[r.id].nume}.`;
  };
  J.istorie.dinamice.casatorieRival = (S, i, d) => {
    const r = R.get(d.rival), m = S.familie.find(x => x.id === d.membru);
    if (!r) return;
    if (i === 0 && m && J.familie.poateCasatori(m)) return J.familie.casatoreste(m, { tip: 'rival', familie: DATE[r.id].nume, rival: r.id, regiune: DATE[r.id].regiune, prestigiu: 6, onestitate: 2, zestre: d.zestre });
    R.relatie(r.id, -5);
    return `Ai refuzat cererea familiei ${DATE[r.id].nume}.`;
  };
  J.istorie.dinamice.licitatieTeren = (S, i, d) => {
    const mult = [1, 1.1, 1.25][i];
    if (mult === undefined) return 'Nu participi la licitație.';
    const cost = d.pretHa * d.ha * mult;
    const r = d.rival ? R.get(d.rival) : null;
    if (mult > d.multRival && J.poatePlati(cost)) {
      if (J.teren.fondLiber(d.regiune) < d.ha) return 'Între timp, pământul s-a împărțit altfel. Licitația s-a anulat.';
      J.cheltuie('Pământ cumpărat', cost);
      J.teren.nouaParcela(d.regiune, d.ha, 'proprietate', { nume: 'Pământ de la stat', fertilitate: J.rand(0.9, 1.1) });
      J.reputatie.prestigiu(1);
      return `Ai câștigat licitația: ${J.fmt(d.ha)} ha cu ${J.fmtBani(cost)}.`;
    }
    if (r) { r.ha += Math.min(d.ha, J.teren.fondLiber(d.regiune)); R.relatie(r.id, -2); }
    return `${r ? 'Familia ' + DATE[r.id].nume : 'Alt proprietar'} a oferit mai mult (${Math.round(d.multRival * 100)}% din preț) și a luat pământul.`;
  };

  function interactiuni(S) {
    if (S.regim === 'comunist' || S.inAsteptare.length || J.t() - (S.rivaliUltim || 0) < 0.5) return;
    const liberi = S.rivali.filter(r => r.ha > 0 || r.avere > 1000);
    // război al prețurilor: pe o marfă pe care o vinzi și tu
    const vandute = new Set(Object.values(S.vandut || {}).flatMap(o => Object.keys(o)));
    for (const r of liberi) {
      if (r.aliat || r.relatie >= 10 || r.razboiPanaLa > J.t() || !J.sansa(0.008)) continue;
      const b = DATE[r.id].bunuri.find(x => vandute.has(x));
      if (!b) continue;
      J.adaugaEfect('pretbun_' + b, 0.8, 6);
      r.razboiPanaLa = J.t() + 0.5;
      S.rivaliUltim = J.t();
      J.istorie.arataDinamic('razboiPret', `Familia ${DATE[r.id].nume} pornește un război al prețurilor`,
        `Familia ${DATE[r.id].nume} (${DATE[r.id].spec}) aruncă pe piață ${J.date.bun[b].nume.toLowerCase()} ieftin, ca să te scoată din afacere. Prețul scade cu 20% pentru 6 luni.`,
        [{ text: 'Răspund cu prețuri și mai mici', nota: 'Costă 3% din bani; ei renunță, dar relația se strică' }, { text: 'Mă retrag din piața acestui produs', nota: 'Fără cost; prețul rămâne jos 6 luni' }, { text: 'Propun o înțelegere', nota: 'Costă 5% din bani; prețurile își revin, relația se îmbunătățește' }],
        { id: r.id, bun: b });
      return;
    }
    // parteneriat comercial
    for (const r of liberi) {
      if (R.partener(r) || r.relatie < 0 || (S.influenta || 1) < 2 || !J.sansa(0.005)) continue;
      S.rivaliUltim = J.t();
      J.istorie.arataDinamic('parteneriat', `Familia ${DATE[r.id].nume} propune un parteneriat`,
        `Familia ${DATE[r.id].nume} (${DATE[r.id].oras}, ${DATE[r.id].spec}) vrea să cumpere de la tine, pe 10 ani: ${DATE[r.id].cumpara.map(b => J.date.bun[b].nume.toLowerCase()).join(', ')}. Le vinzi cu 10% mai scump decât pe piață.`,
        [{ text: 'Accept parteneriatul' }, { text: 'Refuz' }], { id: r.id });
      return;
    }
    // căsătorie dinastică
    const nem = S.familie.filter(m => J.familie.poateCasatori(m) && J.familie.varsta(m) <= 35);
    if (nem.length) for (const r of liberi) {
      if (r.aliat || r.relatie < -10 || (!R.romanesc(r) && S.prestigiu < 60) || !J.sansa(0.004)) continue;
      const m = J.alege(nem), z = R.zestre({ id: r.id, regiune: DATE[r.id].regiune });
      S.rivaliUltim = J.t();
      J.istorie.arataDinamic('casatorieRival', `Familia ${DATE[r.id].nume} cere o alianță prin căsătorie`,
        `Familia ${DATE[r.id].nume} vrea să-și unească neamul cu al vostru, prin ${m.nume} (${J.familie.descrie(m)}). Noul membru vine în casa voastră. O alianță oprește războaiele prețurilor și deschide parteneriatul.`,
        [{ text: 'Accept alianța', nota: `Zestre: ${J.familie.textZestre(z)} · +6 prestigiu` }, { text: 'Refuz', nota: 'Relația se strică puțin' }],
        { rival: r.id, membru: m.id, zestre: z });
      return;
    }
    // licitații de teren ale statului (cer prestigiu 40)
    if (S.prestigiu >= 40 && J.sansa(0.015)) {
      const regs = J.teren.REGIUNI.filter(r => J.teren.romanesc(r.id) && J.teren.deschisa(r.id) && J.teren.fondLiber(r.id) >= 10);
      if (!regs.length) return;
      const reg = J.alege(regs).id;
      const ha = Math.round(Math.min(J.teren.fondLiber(reg), J.rand(10, 60)));
      const rival = S.rivali.find(r => DATE[r.id].regiune === reg);
      S.rivaliUltim = J.t();
      J.istorie.arataDinamic('licitatieTeren', 'Statul scoate pământ la licitație',
        `Statul vinde ${ha} ha în ${J.teren.reg(reg).nume}. Prețul de pornire e ${J.fmtBani(J.teren.pretHa(reg))}/ha. ${rival ? 'Familia ' + DATE[rival.id].nume + ' licitează și ea.' : 'Mai licitează și alți proprietari.'} Cât oferi?`,
        [{ text: 'Prețul de pornire (100%)' }, { text: '110% din preț' }, { text: '125% din preț' }, { text: 'Nu particip' }],
        { regiune: reg, ha, pretHa: J.teren.pretHa(reg), multRival: J.rand(1.0, 1.3), rival: rival ? rival.id : null });
    }
  }

  J.inregistreaza({
    id: 'rivali', ordine: 88,
    init(S) {
      S.rivali = FAMILII.map(f => ({ id: f.id, ha: f.ha, avere: f.avere, prestigiu: 20 + f.avere / 3000, relatie: 0, tier: f.tier, fabrici: f.european ? 1 : 0, aliat: false, parteneriatPanaLa: 0, razboiPanaLa: 0, istoric: [{ t: 1900, v: f.avere }] }));
      S.rivaliUltim = 0;
    },
    migreaza(S) { if (!S.rivali) { const f = {}; this.init(f); S.rivali = f.rivali; S.rivaliUltim = 0; } },
    lunar(S) {
      for (const r of S.rivali) r.relatie *= 0.985;
      if (S.luna === 0) R.anual(S);
    },
    laInceputLuna: interactiuni,
  });
})();
