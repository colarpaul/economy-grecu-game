// interfata/ui_extins.js — filele noi: arborele genealogic, reputația, familiile rivale, utilajele pe epoci,
// piața cu contracte și bursă, harta vie (legată prin postMessage).
(function () {
  'use strict';
  const J = globalThis.J;
  const UI = J.ui;
  const { esc, f, lei, bara, nmBun, unit } = UI.h;
  const TABF = UI.TABF, ACT = UI.ACT;

  // ================= ARBORE GENEALOGIC =================
  function generatii() {
    const toti = J.familie.toti(), dupa = Object.fromEntries(toti.map(m => [m.id, m])), gen = {};
    for (let pas = 0; pas < 12; pas++) {
      let schimb = false;
      for (const m of toti) {
        const par = [dupa[m.mamaId], dupa[m.tataId]].filter(Boolean);
        let g;
        if (par.length && par.every(p => gen[p.id] !== undefined)) g = Math.max(...par.map(p => gen[p.id])) + 1;
        else if (!par.length && m.sot && gen[m.sot] !== undefined) g = gen[m.sot];
        else if (!par.length && !m.sot) g = gen[m.id] ?? 0;
        if (g !== undefined && gen[m.id] !== g) { gen[m.id] = g; schimb = true; }
      }
      if (!schimb) break;
    }
    // soții veniți din alte familii: în generația partenerului
    for (const m of toti) if (gen[m.id] === undefined) gen[m.id] = (m.sot && gen[m.sot] !== undefined) ? gen[m.sot] : (toti.find(x => x.sot === m.id && gen[x.id] !== undefined) ? gen[toti.find(x => x.sot === m.id).id] : 0);
    for (const m of toti) if (!m.mamaId && !m.tataId) { const s = toti.find(x => x.sot === m.id || x.id === m.sot || x.vaduv === m.id || m.vaduv === x.id); if (s && (s.mamaId || s.tataId)) gen[m.id] = gen[s.id]; }
    return { toti, dupa, gen };
  }
  function tabArbore() {
    const S = J.S, { toti, dupa, gen } = generatii();
    const BW = 150, BH = 58, GX = 18, GY = 46;
    const niv = [...new Set(Object.values(gen))].sort((a, b) => a - b);
    const pozX = {};
    const randuri = niv.map(g => {
      const oameni = toti.filter(m => gen[m.id] === g);
      // ordinea: după poziția părinților, cuplurile împreună
      const cheie = m => {
        const par = [m.mamaId, m.tataId].map(id => pozX[id]).filter(x => x !== undefined);
        if (par.length) return par.reduce((a, b) => a + b, 0) / par.length + (m.nascut - 1800) / 1000;
        const s = dupa[m.sot] || toti.find(x => x.sot === m.id || x.vaduv === m.id) || dupa[m.vaduv];
        if (s && (s.mamaId || s.tataId)) { const ps = [s.mamaId, s.tataId].map(id => pozX[id]).filter(x => x !== undefined); if (ps.length) return ps.reduce((a, b) => a + b, 0) / ps.length + (s.nascut - 1800) / 1000 + 0.0001; }
        return m.nascut / 1000;
      };
      oameni.sort((a, b) => cheie(a) - cheie(b));
      // lipește soții unul de altul
      const ord = [];
      for (const m of oameni) {
        if (ord.includes(m)) continue;
        ord.push(m);
        const s = oameni.find(x => x !== m && !ord.includes(x) && (x.id === m.sot || x.sot === m.id || x.vaduv === m.id || m.vaduv === x.id));
        if (s) ord.push(s);
      }
      ord.forEach((m, i) => { pozX[m.id] = i * (BW + GX) + 10; });
      return ord;
    });
    const latime = Math.max(...randuri.map(r => r.length)) * (BW + GX) + 20;
    // centrează fiecare rând
    randuri.forEach(r => { const w = r.length * (BW + GX); const d = (latime - w) / 2; r.forEach(m => { pozX[m.id] += d; }); });
    const y = g => 20 + niv.indexOf(g) * (BH + GY);
    let linii = '', cutii = '';
    for (const r of randuri) for (const m of r) {
      const X = pozX[m.id], Y = y(gen[m.id]);
      const s = dupa[m.sot];
      if (s && pozX[s.id] !== undefined && pozX[s.id] > X && gen[s.id] === gen[m.id]) linii += `<line x1="${X + BW}" y1="${Y + BH / 2}" x2="${pozX[s.id]}" y2="${Y + BH / 2}" class="l-cuplu"/>`;
      const par = [dupa[m.mamaId], dupa[m.tataId]].filter(p => p && pozX[p.id] !== undefined);
      if (par.length) {
        const px = par.reduce((a, p) => a + pozX[p.id] + BW / 2, 0) / par.length + (par.length === 2 ? 0 : 0), py = y(gen[par[0].id]) + BH;
        const mx = par.length === 2 ? (Math.min(...par.map(p => pozX[p.id])) + Math.max(...par.map(p => pozX[p.id])) + BW) / 2 : px;
        linii += `<path d="M${mx},${py} V${Y - GY / 2} H${X + BW / 2} V${Y}" class="l-copil"/>`;
      }
      const st = J.familie.stare(m);
      const anFin = m.anIesire ? Math.floor(m.anIesire) : null;
      const varsta = Math.floor((m.anIesire || J.t()) - m.nascut);
      const fn = m.id === S.capFamilie ? '👑 Capul familiei' : m.functie ? J.trasaturi.FUNCTII[m.functie] : '';
      const tr = (m.trasaturi || []).map(id => J.trasaturi.get(id).icon).join('');
      const titlu = `${m.nume} ${S.numeFamilie}${m.familieOrigine ? ' (născut' + (m.sex === 'F' ? 'ă' : '') + ' ' + m.familieOrigine + ')' : ''}\n${Math.floor(m.nascut)}${anFin ? '–' + anFin : ''} · ${varsta} ani · ${st}${m.motivIesire ? ' (' + m.motivIesire + ')' : ''}\n${(m.trasaturi || []).map(id => J.trasaturi.get(id).nume).join(', ')}${fn ? '\n' + fn.replace('👑 ', '') : ''}`;
      cutii += `<g class="nod st-${st.replace('â', 'a')} ${m.sex === 'F' ? 'fem' : 'masc'} ${m.id === S.capFamilie ? 'cap' : ''}" transform="translate(${X},${Y})"><title>${esc(titlu)}</title>
        <rect width="${BW}" height="${BH}" rx="9"/>
        <text x="8" y="17" class="n1">${m.id === S.capFamilie ? '👑 ' : ''}${esc(m.nume)} ${m.sex === 'M' ? '♂' : '♀'}</text>
        <text x="8" y="33" class="n2">${Math.floor(m.nascut)}${anFin ? '–' + anFin : ''} · ${esc(st)}${st === 'decedat' ? ' ✝' : ''}</text>
        <text x="8" y="49" class="n3">${tr} ${esc(fn.replace('👑 ', ''))}</text></g>`;
    }
    const H = niv.length * (BH + GY) + 20;
    const vii = S.familie.length, morti = (S.arbore || []).filter(m => m.stare === 'decedat').length;
    return `<h2>Arborele genealogic al familiei ${esc(S.numeFamilie)}</h2>
      <p class="estompat">${vii} în casă · ${morti} decedați · ${(S.arbore || []).length - morti} plecați. Treci cu mausul peste o persoană pentru detalii. Generațiile vin de sus în jos; liniile orizontale leagă soții.</p>
      <div class="legenda-arbore"><span class="lg st-activ">activ</span><span class="lg st-copil">copil</span><span class="lg st-varstnic">vârstnic</span><span class="lg st-decedat">decedat</span><span class="lg st-plecat">plecat din casă</span></div>
      <div class="arbore-cutie"><svg class="arbore" width="${latime}" height="${H}" viewBox="0 0 ${latime} ${H}">${linii}${cutii}</svg></div>
      <h3>Moștenirea</h3><p class="mic-text">Când capul familiei moare sau se retrage (din fila Familia, de la 50 de ani), alegi moștenitorul dintre urmași. Funcțiile (administrator de câmp, maestru de atelier, negustor) le dai din fila Familia; trăsăturile celui care le ține contează.</p>`;
  }

  // ================= REPUTAȚIE =================
  function gauge(val, min, max, culori) {
    const p = (val - min) / (max - min) * 100;
    return `<div class="gauge"><div class="gauge-fill" style="left:${min < 0 ? 50 : 0}%;width:0"></div><div class="gauge-bar" style="background:${culori}"></div><i style="left:${p}%"></i></div>`;
  }
  function tabReputatie() {
    const S = J.S, R = J.reputatie;
    const c = R.conditii(), ha = J.teren.haTotal(), rep = R.generala();
    const cerinte = [null, [],
      [[`Peste 50 ha (ai ${f(ha)}) sau fermă medie de animale ≥15 UVM (ai ${f(J.animale.uvm(), 1)})`, ha > 50 || J.animale.uvm() >= 15], [`Reputație ≥ 25 (ai ${f(rep, 0)})`, rep >= 25]],
      [[`Peste 250 ha (ai ${f(ha)}) sau lanț complet fermă + ateliere`, ha > 250 || R.lantComplet()], [`Reputație ≥ 55 (ai ${f(rep, 0)})`, rep >= 55]],
      [[`Peste 800 ha (ai ${f(ha)}) sau o fabrică (ai ${J.ateliere.fabrici()})`, ha > 800 || J.ateliere.fabrici() >= 1], [`Utilaj de câmp din Epoca III (ai Epoca ${J.echip.epoca('camp')})`, J.echip.epoca('camp') >= 3], [`Reputație ≥ 80 (ai ${f(rep, 0)})`, rep >= 80]],
    ];
    const scara = [1, 2, 3, 4].map(i => {
      const n = R.NIVELURI[i], acum = S.influenta === i, atins = S.influenta >= i;
      return `<div class="treapta-inf ${acum ? 'acum' : atins ? 'atins' : ''}"><div class="inf-cap"><b>${i}. ${n.nume}</b> <span class="estompat mic-text">${esc(n.zona)}</span>${acum ? ' <span class="eticheta">acum</span>' : ''}</div>
        ${i > 1 ? `<ul class="cerinte">${cerinte[i].map(([t, ok]) => `<li class="${ok ? 't-bine' : 'estompat'}">${ok ? '✔' : '○'} ${esc(t)}</li>`).join('')}</ul>` : `<div class="mic-text estompat">${esc(n.cond)}</div>`}
        <div class="mic-text">Deschide: ${esc(n.deschide)}</div></div>`;
    }).join('');
    const efecteOn = [];
    if (S.onestitate > 60) efecteOn.push('✔ Clienți fideli: contracte cu avans de 30%, la fiecare 6 luni', '✔ Furnizorii îți dau 10% reducere');
    if (S.onestitate < -40) efecteOn.push('✖ Controale fiscale dese', '✖ Taxe vamale mai mari (−10% la export)', '✖ Orașele pot refuza să cumpere de la tine');
    for (const [m, pana] of Object.entries(S.blocaje || {})) if (pana > J.t()) efecteOn.push(`✖ Piața „${J.comert.piata(m).nume}” te refuză până în ${Math.floor(pana)}`);
    if (S.prestigiu >= 40) efecteOn.push('✔ Statul te invită la licitațiile de pământ');
    if (S.prestigiu >= 60) efecteOn.push('✔ Familiile europene acceptă alianțe prin căsătorie cu voi');
    if (S.prestigiu >= 30) efecteOn.push(`✔ Subvențiile UE (după 2007) cresc cu ${f(S.prestigiu / 2, 0)}%`);
    const com = R.COMUNITATE.map(x => {
      const nu = R.poateInvesti(x);
      return `<tr class="${S.comunitate[x.id] ? '' : nu ? 'inactiv' : ''}"><td><b>${esc(x.nume)}</b><div class="mic-text estompat">${esc(x.desc)}</div></td><td class="n">+${x.prestigiu}</td><td class="n">${S.comunitate[x.id] ? '' : lei(R.costInvestitie(x))}</td>
        <td>${S.comunitate[x.id] ? `<span class="t-bine">✔ din ${Math.floor(S.comunitate[x.id])}</span>` : nu ? `<span class="estompat mic-text">${esc(nu)}</span>` : `<button class="mic principal" data-act="previz" data-tip="comunitate" data-c="${x.id}">Finanțează…</button>`}</td></tr>`;
    }).join('');
    const pr = J.lume.proiecte().map(p => `<tr class="${p.facut ? '' : S.influenta < p.inf ? 'inactiv' : ''}"><td>Drum asfaltat${p.pod ? ' + pod 🌉' : ''} spre <b>${esc(p.oras)}</b></td><td class="n">${p.km} km</td><td class="n">${p.facut ? '' : lei(p.cost)}</td>
      <td>${p.facut ? '<span class="t-bine">✔ făcut</span>' : S.influenta < p.inf ? `<span class="estompat mic-text">cere influență ${R.NIVELURI[p.inf].nume.toLowerCase()}</span>` : `<button class="mic" data-act="previz" data-tip="drum" data-o="${esc(p.oras)}">Cofinanțează…</button>`}</td></tr>`).join('');
    return `<h2>Reputație și influență</h2>
    <div class="grila">
      <div class="card"><h3>Onestitate comercială</h3><div class="mare-nr ${S.onestitate < -40 ? 't-rau' : S.onestitate > 60 ? 't-bine' : ''}">${f(S.onestitate, 0)}</div>
        <div class="gauge"><div class="gauge-bar ones"></div><i style="left:${(S.onestitate + 100) / 2}%"></i><span class="g-60"></span><span class="g-m40"></span></div>
        <div class="mic-text estompat">De la −100 la +100. Crește când livrezi contractele la timp și ții prețuri corecte. Scade când rupi contracte, ceri prea mult prin negustor sau faci speculă în vreme de criză. Peste +60: clienți fideli și reduceri. Sub −40: controale fiscale, taxe vamale mari, orașe care refuză marfa.</div></div>
      <div class="card"><h3>Prestigiu</h3><div class="mare-nr">${f(S.prestigiu, 0)}</div>${bara(S.prestigiu, 100)}
        <div class="mic-text estompat">De la 0 la 100. Crește cu utilaje noi, premii la târgul din septembrie, căsătorii bune, investiții în comunitate și drumuri. Se uită încet dacă nu-l întreții. La 40: licitații de pământ de la stat. La 60: alianțe cu familii europene.</div></div>
      <div class="card"><h3>Reputația generală</h3><div class="mare-nr">${f(rep, 0)} / 100</div>${bara(rep, 100)}
        <div class="mic-text estompat">60% prestigiu + 40% onestitate (doar partea pozitivă). Contează pentru scara influenței.</div>
        <h3>Ce e activ acum</h3>${efecteOn.length ? `<ul class="efecte">${efecteOn.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="estompat mic-text">Nimic deosebit.</p>'}</div>
    </div>
    <h3>Scara influenței</h3><div class="scara-inf">${scara}</div>
    <h3>Investiții în comunitate</h3><table><tr><th>Ce</th><th class="n">Prestigiu</th><th class="n">Cost</th><th></th></tr>${com}</table>
    <h3>Infrastructură cofinanțată</h3><p class="mic-text estompat">Un drum asfaltat de la fermă la oraș scade transportul cu 35% și drumul cu 40%. Se vede pe harta vie.</p>
    <table><tr><th>Proiect</th><th class="n">Distanță</th><th class="n">Partea ta</th><th></th></tr>${pr}</table>
    <p class="mic-text">Drumurile din jur: <b>${esc(J.lume.DRUMURI[J.lume.nivelDrum()])}</b>${J.lume.tren() ? ' · cale ferată' : ''}.</p>`;
  }

  // ================= RIVALI =================
  function spark(ist) {
    if (!ist || ist.length < 2) return '';
    const v = ist.map(x => Math.log10(Math.max(10, x.v))), mn = Math.min(...v), mx = Math.max(...v) || 1;
    const pts = v.map((y, i) => `${(i / (v.length - 1) * 120).toFixed(1)},${(28 - (y - mn) / Math.max(0.01, mx - mn) * 26).toFixed(1)}`).join(' ');
    return `<svg width="120" height="30" class="spark"><polyline points="${pts}"/></svg>`;
  }
  function tabRivali() {
    const S = J.S, cl = J.rivali.clasament();
    const rows = cl.map((x, i) => {
      if (x.tu) return `<tr class="tu"><td>${i + 1}</td><td><b>${esc(x.nume)}</b></td><td>${esc(J.teren.reg(S.regiuneAcasa).nume)}</td><td></td><td class="n">${f(x.ha)}</td><td class="n">${f(x.avere, 0)}</td><td></td><td></td></tr>`;
      const r = x.r, d = J.rivali.date(r.id);
      const rel = r.aliat ? '<span class="t-bine">🤝 aliați</span>' : J.rivali.partener(r) ? '<span class="t-bine">📜 parteneri</span>' : r.razboiPanaLa > J.t() ? '<span class="t-rau">⚔️ război al prețurilor</span>' : `${r.relatie >= 0 ? '+' : ''}${f(r.relatie, 0)}`;
      return `<tr><td>${i + 1}</td><td><b>${esc(x.nume)}</b>${d.european ? ' 🇪🇺' : ''}<div class="mic-text estompat">${esc(d.spec)}</div></td><td>${esc(J.teren.reg(d.regiune).nume)}<div class="mic-text estompat">${esc(d.oras)}</div></td>
        <td class="mic-text">Epoca ${r.tier}${r.fabrici ? ` · ${r.fabrici} fabrici` : ''}</td><td class="n">${f(r.ha)}</td><td class="n">${f(x.avere, 0)}</td><td>${spark(r.istoric)}</td><td>${rel}</td></tr>`;
    }).join('');
    const reg = J.teren.REGIUNI.filter(r => J.teren.romanesc(r.id)).map(r => {
      const pl = r.plafon, eu = J.teren.haJucator(r.id), riv = J.teren.haRivali(r.id), lib = J.teren.fondLiber(r.id);
      return `<tr><td>${esc(r.nume)}</td><td class="n">${f(r.real)}</td><td class="n"><b>${f(pl)}</b></td><td class="n">${f(eu)}</td><td class="n">${f(riv)}</td><td class="n">${f(lib)}</td>
        <td style="width:180px"><div class="bara-plafon"><i class="eu" style="width:${eu / pl * 100}%"></i><i class="riv" style="width:${riv / pl * 100}%"></i></div></td></tr>`;
    }).join('');
    return `<h2>Familiile rivale</h2>
    <p class="estompat">Unsprezece dinastii din România și din Europa. Cumpără pământ din același fond limitat al fiecărei regiuni, licitează împotriva ta la contractele mari, pornesc războaie ale prețurilor și propun parteneriate sau alianțe prin căsătorie. Istoria (reformele agrare, naționalizarea, colectivizarea) le lovește și pe ele.</p>
    <table><tr><th>#</th><th>Familia</th><th>Sediul</th><th>Tehnică</th><th class="n">Ha</th><th class="n">Avere (lei 1900)</th><th>Istoric</th><th>Relația cu voi</th></tr>${rows}</table>
    <h3>Pământul României, la scara 1:500</h3>
    <p class="mic-text estompat">Fiecare regiune are un plafon de hectare, calculat din suprafața arabilă reală (INS 2025: 8,21 milioane ha): Dolj 955, Constanța 890, Teleorman 885, Timiș 854, Călărași 820, Brașov și Sibiu 230. Tu, familiile rivale și fondul liber împărțiți plafonul. Când se termină fondul liber, nu mai poți cumpăra decât de la alții.</p>
    <table><tr><th>Regiune</th><th class="n">Ha reale</th><th class="n">Plafon în joc</th><th class="n">Tu</th><th class="n">Rivali</th><th class="n">Liber</th><th><span class="lg-eu">tu</span> <span class="lg-riv">rivali</span></th></tr>${reg}</table>`;
  }

  // ================= UTILAJE =================
  function tabTehnica() {
    const S = J.S, E = J.echip;
    const slot = sl => {
      const e = E.item(sl), st = S.echip[sl], ef = E.eficienta(sl);
      const urm = E.lista(sl).filter(x => x.ep > e.ep || (x.ep === e.ep && x.cost > e.cost));
      const efect = sl === 'camp' ? `recoltă ×${f(e.randament, 2)} · muncă ×${f(e.munca, 2)} · viteză ×${f(e.viteza, 2)} · pierderi ${f(e.pierderi, 1)}%${e.tractiune ? ` · ară ${e.tractiune} ha/lună` : ''}`
        : sl === 'transport' ? `${f(e.kg, 0)} kg · cost transport ×${f(e.transport, 2)} · drum ×${f(e.zile, 2)}${e.protejeaza ? ' · apără marfa de ploaie' : ''}${e.frigorific ? ' · frigorific' : ''}${e.doarLocal ? ' · doar târgul din sat' : ''}`
          : `ateliere ×${f(e.ateliere, 2)}${e.munca ? ` · muncă ×${f(e.munca, 2)}` : ''} · pierderi în hambar ${f(0.5 * e.pierderiHambar, 2)}%/lună`;
      return `<div class="card slot ${st.defect ? 'alerta' : ''}"><h3>${esc(E.SLOTURI[sl])}</h3>
        <div class="eticheta-ep ep${e.ep}">${esc(J.date.EPOCI[e.ep])}</div>
        <div class="mare-nume">${esc(e.nume)}</div><div class="mic-text">${esc(e.desc)}</div>
        <div class="mic-text">${efect}</div>
        <div class="uzura"><span>Stare</span>${bara(st.stare, 100)}<b class="${st.stare < 30 ? 't-rau' : ''}">${f(st.stare, 0)}%</b></div>
        <div class="mic-text">${st.defect ? '<span class="t-rau">Stricat: lucrezi ca pe vremuri până îl repari.</span>' : ef < 1 ? `<span class="t-rau">Uzat: mai dă ${f(ef * 100, 0)}% din efect.</span>` : 'Merge din plin.'}${E.intretinereLuna(e) > 0 ? ` · întreținere ${lei(E.intretinereLuna(e))}/lună` : ''}${sl === 'transport' && E.faraTractiune() ? ' · <span class="t-rau">fără cai sau boi: animale împrumutate, transport +30%</span>' : ''}</div>
        ${(st.stare < 99.5 || st.defect) && e.cost ? `<button data-act="repara" data-s="${sl}">🔧 Repară · ${lei(E.costReparatie(sl))}</button>` : ''}
        ${urm.length ? `<div class="urmatoare">${urm.map(x => { const nu = E.poate(x); return `<div class="rand-urm ${nu ? 'inactiv' : ''}"><span><b>${esc(x.nume)}</b> <span class="mic-text estompat">${esc(J.date.EPOCI[x.ep].split(' · ')[0])}, din ${x.an}</span></span>${nu ? `<span class="estompat mic-text">${esc(nu)}</span>` : `<button class="mic principal" data-act="previz" data-tip="echip" data-e="${x.id}">${lei(Math.max(0, E.cost(x)))}…</button>`}</div>`; }).join('')}</div>` : '<div class="mic-text t-bine">Ai cel mai bun utilaj.</div>'}</div>`;
    };
    const ep = [1, 2, 3, 4].map(n => `<tr class="${[0, 1, 2].every(i => E.epoca(Object.keys(E.SLOTURI)[i]) >= n) ? 'atins' : ''}"><td><b>${esc(J.date.EPOCI[n])}</b></td>${Object.keys(E.SLOTURI).map(sl => {
      const l = E.lista(sl).filter(x => x.ep === n);
      return `<td class="mic-text">${l.map(x => `${E.item(sl).id === x.id ? '<b>➤ ' : ''}${esc(x.nume)}${E.item(sl).id === x.id ? '</b>' : ''} <span class="estompat">(${x.an}${x.cost ? ', ' + lei(E.cost(x)) : ''})</span>`).join('<br>')}</td>`;
    }).join('')}</tr>`).join('');
    const rows = J.date.unelte.filter(u => !u.initial).map(u => {
      const are = J.tehno.are(u.id), nu = J.tehno.poate(u);
      return `<tr class="${are ? '' : nu ? 'inactiv' : ''}"><td><b>${u.nume}</b>${/fictiv/.test(u.nume) ? ' <span class="eticheta fictiv">fictiv</span>' : ''}</td><td>${J.tehno.anDeschidere(u)}</td><td class="mic-text">${esc(u.desc)}</td>
        <td class="n">${are ? '' : lei(J.tehno.cost(u))}</td><td>${are ? '<span class="t-bine">✔ o ai</span>' : nu ? `<span class="estompat mic-text">${esc(nu)}</span>` : `<button class="mic principal" data-act="previz" data-tip="tehno" data-u="${u.id}">Cumpără…</button>`}</td></tr>`;
    }).join('');
    return `<h2>Utilaje și tehnică</h2>
    <p class="estompat">Trei utilaje pe epoci: unul pentru câmp, unul pentru transport și unul pentru procesare. Se uzează cu folosirea (mai repede pe drumuri de pământ). Sub 50% stare dau mai puțin, iar sub 15% se pot strica. Înainte să cumperi vezi exact ce se schimbă.</p>
    <div class="grila sloturi">${Object.keys(E.SLOTURI).map(slot).join('')}</div>
    <div class="rand"><button data-act="reparaTot">🔧 Repară tot</button></div>
    <h3>Epocile utilajelor</h3>
    <table class="epoci"><tr><th>Epoca</th>${Object.values(E.SLOTURI).map(n => `<th>${esc(n)}</th>`).join('')}</tr>${ep}</table>
    <h3>Tehnologii</h3>
    <table><tr><th>Tehnologia</th><th>Din</th><th>Ce face</th><th class="n">Cost</th><th></th></tr>${rows}</table>
    <p class="estompat mic-text">Acum, cu tot cu utilaje: recolte ×${f(J.tehno.randament(), 2)}, muncă ×${f(J.tehno.munca(), 2)}, transport ×${f(J.tehno.transport(), 2)}, ateliere ×${f(J.tehno.mult('ateliere'), 2)}.</p>`;
  }

  // ================= PIAȚA ȘI CONTRACTELE =================
  const piataVeche = TABF.piata;
  function tabPiata() {
    const S = J.S;
    let html = piataVeche();
    // motivul pentru care o piață e închisă
    for (const p of J.comert.PIETE) {
      const m = J.comert.motivInchis(p.id) || (!J.comert.deschisa(p.id) ? (p.id === 'bursa' ? 'Se deschide la influență europeană.' : 'Se deschide la o treaptă mai sus sau la mai multă influență.') : null);
      if (m) html = html.replace(`data-m="${p.id}" disabled title="Se deschide la o treaptă mai sus"`, `data-m="${p.id}" disabled title="${esc(m)}"`);
    }
    html = html.replace('<h2>Piața</h2>', '<h2>Piața și contractele</h2>');
    const extra = [];
    if (UI.piata === 'bursa') {
      const b = J.comert.bursa();
      extra.push(`<div class="rand">Bursa: <select data-change="bursa">${J.comert.BURSE.map((x, i) => `<option value="${i}" ${i === (S.bursaAleasa || 0) ? 'selected' : ''}>${esc(x.nume)}</option>`).join('')}</select>
        <span class="mic-text">Plătește cu ${f((b.bonus - 1) * 100, 0)}% mai bine: ${b.bunuri.map(x => nmBun(x).toLowerCase()).join(', ')}. Marfa pleacă cu transportul; banii vin la sosire.</span></div>`);
    }
    if (J.comert.PLATA_LA_SOSIRE.has(UI.piata)) extra.push(`<p class="sfat">La ${esc(J.comert.piata(UI.piata).nume.toLowerCase())}, marfa pleacă pe drum (${J.lume.zileDrum(UI.piata)} zile până la ${esc(J.lume.destinatie(UI.piata))}) și se plătește la sosire. O vezi pe harta vie.</p>`);
    const negustor = J.trasaturi.negustor();
    extra.push(`<p class="mic-text">Negustorul familiei: ${negustor ? `<b>${esc(negustor.nume)}</b> ${(negustor.trasaturi || []).map(UI.badgeTr).join(' ')}` : '<span class="estompat">nimeni (alege unul din fila Familia)</span>'} · pierderi în hambar: ${f(J.comert.pierderiHambar() * 100, 2)}%/lună${S.pierdutHambar ? ` (luna trecută ${lei(J.nom(S.pierdutHambar))})` : ''}</p>`);
    html = html.replace('<div class="rand"><button class="principal" data-act="vindeSurplus">', extra.join('') + '<div class="rand"><button class="principal" data-act="vindeSurplus">');
    // contractele
    const of = J.contracte.oferte(), ac = J.contracte.active();
    const rOf = of.map(c => {
      const b = J.date.bun[c.bun], piata = J.comert.pret(c.bun, 'oras', 'vinde');
      return `<tr><td><b>${esc(c.client)}</b>${c.fidel ? ' <span class="eticheta bine">client fidel · avans 30%</span>' : ''}${c.rar ? ' <span class="eticheta">rar</span>' : ''}${c.licitatie ? ` <span class="eticheta rau">licitație cu ${esc(c.licitatie.nume)}</span>` : ''}</td>
        <td>${f(c.cant)} ${b.unit} ${esc(b.nume.toLowerCase())}</td><td class="n">${lei(c.pret)}/${b.unit}<div class="mic-text estompat">orașul: ${lei(piata)}</div></td><td class="n">${lei(J.contracte.valoare(c))}</td><td class="n">${c.luni} luni</td>
        <td class="n">${f(J.stoc(c.bun))} ${b.unit}</td>
        <td>${c.licitatie ? `<select id="lic-${c.id}"><option value="0">ofer prețul cerut</option><option value="0.05">−5%</option><option value="0.1" selected>−10%</option><option value="0.15">−15%</option></select> <button class="mic principal" data-act="acceptaContract" data-id="${c.id}">Licitez</button>`
          : `<button class="mic principal" data-act="acceptaContract" data-id="${c.id}">Semnez</button>`} <button class="mic" data-act="refuzaContract" data-id="${c.id}">Refuz</button></td></tr>`;
    }).join('');
    const rAc = ac.map(c => {
      const b = J.date.bun[c.bun], ok = J.contracte.poateLivra(c);
      return `<tr class="${c.termen <= 1 ? 'alerta' : ''}"><td><b>${esc(c.client)}</b></td><td>${f(c.cant)} ${b.unit} ${esc(b.nume.toLowerCase())}</td><td class="n">${lei(J.contracte.valoare(c))}</td><td class="n ${c.termen <= 1 ? 't-rau' : ''}">${c.termen} luni</td>
        <td class="n ${ok ? 't-bine' : ''}">${f(J.stoc(c.bun))} ${b.unit}</td><td>${ok ? `<button class="mic principal" data-act="livreaza" data-id="${c.id}">Livrează</button>` : '<span class="estompat mic-text">nu ai destul</span>'} <button class="mic" data-act="rupeContract" data-id="${c.id}" data-confirm="1">Rupe (−20%, −10 onestitate)</button></td></tr>`;
    }).join('');
    const tr = S.transporturi.slice().reverse().map(t => `<tr><td>${t.zileMerse >= t.zileTotal ? '✔' : '🚚'} spre <b>${esc(t.la)}</b>${t.contract ? ' <span class="eticheta">contract</span>' : ''}</td><td class="mic-text">${esc(t.text)}</td>
      <td class="n">${t.zileMerse >= t.zileTotal ? 'a ajuns' : `${Math.max(0, t.zileTotal - t.zileMerse)} zile`}</td><td class="n">${t.platit ? (t.incasat ? lei(t.incasat) : 'plătit') : lei(t.plata) + ' la sosire'}</td><td class="mic-text">${esc((t.evenimente || []).join(' '))}</td></tr>`).join('');
    html += `<h3>Contracte</h3>
      <p class="mic-text estompat">Contractele plătesc peste piață, dar cer marfa la termen. Livrat la timp: onestitate +3. Rupt sau expirat: plătești 20% penalizare și pierzi 10 onestitate. Contractele mari (influență regională sau europeană) se licitează cu familiile rivale: câștigă oferta mai mică; la egalitate contează onestitatea. Cu onestitate peste 60 vin clienți fideli, cu avans.</p>
      ${rOf ? `<table><tr><th>Client</th><th>Cere</th><th class="n">Preț</th><th class="n">Valoare</th><th class="n">Termen</th><th class="n">Ai</th><th></th></tr>${rOf}</table>` : '<p class="estompat">Nicio ofertă acum. Ofertele vin mai des cu influență mai mare și cu un negustor priceput.</p>'}
      ${rAc ? `<h3>În lucru</h3><table><tr><th>Client</th><th>Cere</th><th class="n">Valoare</th><th class="n">Mai ai</th><th class="n">În stoc</th><th></th></tr>${rAc}</table>` : ''}
      <p class="mic-text">Livrate: ${S.contracte.livrate} · rupte: ${S.contracte.rupte}</p>
      ${tr ? `<h3>Transporturi</h3><table><tr><th>Spre</th><th>Marfă</th><th class="n">Drum</th><th class="n">Bani</th><th>Pe drum</th></tr>${tr}</table>` : ''}`;
    return html;
  }

  // ================= HARTA VIE =================
  const hartaFrame = () => document.querySelector('iframe.harta');
  function trimiteHartii() {
    const fr = hartaFrame();
    if (!fr || !fr.contentWindow || !J.S) return;
    try { fr.contentWindow.postMessage({ sursa: 'joc', tip: 'stare', stare: J.lume.stareHarta() }, '*'); } catch (e) { /* nimic */ }
  }
  UI.zboaraLa = function (reg) {
    const fr = hartaFrame(), c = J.lume.REGIUNI[reg];
    if (fr && c) fr.contentWindow.postMessage({ sursa: 'joc', tip: 'zbor', lon: c.sat[0], lat: c.sat[1], zoom: 6 }, '*');
  };
  function tabHarta() {
    const S = J.S;
    const reg = new Set([S.regiuneAcasa]);
    S.parcele.forEach(p => reg.add(p.regiune)); S.cladiri.forEach(c => reg.add(c.regiune));
    const butoane = [...reg].map(r => `<button class="mic" data-act="zboara" data-r="${r}">${r === S.regiuneAcasa ? '🏠 ' : ''}${esc(J.teren.reg(r).nume)}</button>`).join(' ');
    const leg = [['parloaga', 'pârloagă'], ['semanat', 'arat / semănat'], ['crestere', 'în creștere'], ['gata', 'gata 🌾'], ['afectat', 'afectat ⚠️'], ['livada', 'livadă / vie']]
      .map(([k, n]) => `<span class="lg-parcela p-${k}">${n}</span>`).join('');
    return `<h2>Harta vie</h2>
      <div class="rand"><span class="estompat">Zboară la:</span> ${butoane}</div>
      <div class="legenda">${leg}</div>
      <iframe class="harta" ${globalThis.HARTA_SRCDOC ? `srcdoc="${esc(document.getElementById('hartaSursa').dataset.srcdoc)}"` : `src="${esc(UI.HARTA_URL)}"`} title="Harta vie"></iframe>
      <p class="estompat mic-text">Apasă pe o parcelă ca să semeni, să recoltezi, să irigi sau să dai parcela în grija cuiva. Căruțele și camioanele de pe drum se pot apăsa: arată marfa, valoarea și cât mai au. Steagurile sunt familiile rivale (verde: aliați, galben: parteneri, roșu: război al prețurilor). Drumurile se modernizează cu epoca: pământ, piatră, asfalt, autostradă; trenul apare cu tehnologia lui. Orașele cresc cu marfa ta: 🌾 siloz județean, 🏛️ bursă agricolă, ⚓/🚉 port sau gară.</p>`;
  }
  // mesajele de la hartă
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || m.sursa !== 'harta' || !J.S) return;
    if (m.tip === 'gata') { trimiteHartii(); setTimeout(() => UI.zboaraLa(J.S.regiuneAcasa), 300); return; }
    if (m.tip !== 'actiune') return;
    let r;
    if (m.act === 'seamana') r = J.culturi.seamana(m.p, m.c);
    else if (m.act === 'recolteaza') r = J.culturi.recolteazaAcum(m.p);
    else if (m.act === 'asigneaza') r = J.culturi.asigneaza(m.p);
    else if (m.act === 'iriga') { UI.previzualizeaza({ tip: 'iriga', p: m.p }); return; }
    if (typeof r === 'string') UI.h.notif(r);
    UI.randeaza(false);
    trimiteHartii();
  });
  UI.dupaRandare = () => { if (UI.tab === 'harta') trimiteHartii(); };

  // ================= ÎNREGISTRARE =================
  Object.assign(TABF, { arbore: tabArbore, reputatie: tabReputatie, rivali: tabRivali, tehnica: tabTehnica, piata: tabPiata, harta: tabHarta });
  Object.assign(ACT, {
    repara: d => J.echip.repara(d.s),
    reparaTot: () => J.echip.reparaTot(),
    acceptaContract: d => { const s = document.getElementById('lic-' + d.id); return J.contracte.accepta(+d.id, s ? +s.value : 0); },
    refuzaContract: d => J.contracte.refuza(+d.id),
    livreaza: d => J.contracte.livreaza(+d.id),
    rupeContract: d => J.contracte.rupe(+d.id),
  });
})();
