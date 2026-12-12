// interfata/ — ecrane și butoane. Citește starea J.S și cheamă funcțiile bucăților.
(function () {
  'use strict';
  const J = globalThis.J;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (n, z) => J.fmt(n, z);
  const lei = n => J.fmtBani(n);
  const val = id => { const e = $(id); return e ? e.value : ''; };
  const num = id => parseFloat(String(val(id)).replace(',', '.')) || 0;

  const UI = (J.ui = {
    tab: 'acasa', piata: 'sat', taraExport: 0, auto: false, timer: null, regiuneTeren: null, regiuneAtelier: null,
    HARTA_URL: globalThis.HARTA_URL || 'src/harta/harta.html',
  });

  const TABURI = [
    ['acasa', 'Gospodăria'], ['familie', 'Familia'], ['teren', 'Pământ și culturi'], ['animale', 'Animale'],
    ['ateliere', 'Ateliere și fabrici'], ['piata', 'Piața'], ['tehnica', 'Unelte și tehnică'], ['bani', 'Bani și bancă'],
    ['progres', 'Progres'], ['istorie', 'Cronica'], ['harta', 'Harta Europei'],
  ];

  function notif(t) {
    if (!t || typeof t !== 'string') return;
    const d = document.createElement('div');
    d.className = 'notif'; d.textContent = t;
    $('notificari').appendChild(d);
    setTimeout(() => d.remove(), 3500);
  }
  const scorBadge = s => `<span class="scor" style="background:${s >= 70 ? '#3d6b2a' : s >= 40 ? '#b5782c' : '#a3271b'}">${s}</span>`;
  const bara = (x, max) => `<div class="bara-p"><i style="width:${Math.max(0, Math.min(100, x / max * 100))}%"></i></div>`;
  const nmBun = b => (J.date.bun[b] ? J.date.bun[b].nume : b);
  const unit = b => (J.date.bun[b] ? J.date.bun[b].unit : '');
  const listaBunuri = o => Object.entries(o).map(([b, q]) => `${f(q)} ${unit(b)} ${nmBun(b).toLowerCase()}`).join(' + ') || 'nimic';

  // ================= ANTET, MENIU, JURNAL =================
  function antet() {
    const S = J.S;
    const ep = J.timp.epoca(S.an);
    document.body.className = 'era-' + ep.id;
    $('data').innerHTML = `${J.timp.data(S.an, S.luna)}<small>${ep.nume} · ${J.timp.anotimp(S.luna)} · ${esc(J.bani.numeMoneda())}</small>`;
    const T = J.progres.TREPTE[S.rang - 1];
    $('indicatori').innerHTML = [
      ['Bani', lei(S.bani)],
      ['Avere (lei 1900)', f(J.progres.avereReala(), 0)],
      ['Treapta', `${S.rang}. ${T.nume}`],
      ['Familie', `${S.familie.length} pers.`],
      ['Pământ', `${f(J.teren.haTotal())} ha`],
    ].map(([a, b]) => `<div class="ind"><span>${a}</span><b>${esc(b)}</b></div>`).join('');
    $('btnAuto').classList.toggle('activ', UI.auto);
    $('btnAuto').textContent = UI.auto ? '⏸ Pauză' : '⏵ Auto';
    $('btnLuna').disabled = S.terminat;
  }
  function meniuTaburi() {
    $('taburi').innerHTML = TABURI.map(([id, n]) => {
      let nr = '';
      if (id === 'teren') { const g = J.S.parcele.filter(p => !p.cultura && !p.inghetat).length; if (g) nr = `<span class="nr" title="parcele necultivate">${g}</span>`; }
      return `<button data-act="tab" data-t="${id}" class="${UI.tab === id ? 'activ' : ''}">${n}${nr}</button>`;
    }).join('');
  }
  function jurnal() {
    $('listaJurnal').innerHTML = J.S.jurnal.slice(0, 60).map(j =>
      `<li class="t-${j.tip}"><span class="cand">${J.timp.dataScurt(j.an, j.luna)}</span>${esc(j.text)}</li>`).join('');
  }

  // ================= GOSPODĂRIA =================
  function sfaturi() {
    const S = J.S, s = [];
    const goale = S.parcele.filter(p => !p.cultura && !p.inghetat);
    if (goale.length) {
      const pos = J.date.culturi.filter(c => J.culturi.disponibila(c) && J.culturi.poateSemana(c, S.luna) && !c.perena)
        .map(c => ({ c, s: J.teren.scor(c.id, S.regiuneAcasa) })).sort((a, b) => b.s - a.s).slice(0, 4);
      s.push(`Ai ${goale.length} parcele necultivate (${f(goale.reduce((a, p) => a + p.ha, 0))} ha). ` +
        (pos.length ? `În ${J.timp.LUNI[S.luna]} se pot semăna: ${pos.map(x => `${x.c.nume} (${x.s})`).join(', ')}.` : `În ${J.timp.LUNI[S.luna]} nu se seamănă culturi de câmp. Grâul și orzul se seamănă în septembrie–octombrie, porumbul în aprilie–mai.`));
    }
    let fanAn = 0;
    for (const [r, n] of Object.entries(S.animale)) fanAn += J.date.specie[J.date.rasa[r].specie].fan * n;
    if (fanAn > 0 && S.luna >= 5 && S.luna <= 10 && J.stoc('fan') < fanAn * 0.9)
      s.push(`Fânul nu ajunge la iarnă: ai ${f(J.stoc('fan'))} t, animalele mănâncă ${f(fanAn)} t pe iarnă. Pune lucernă sau fâneață, ori cumpără fân vara, când e ieftin.`);
    if ((S.munca || {}).lipsa > 1) s.push(`Luna trecută au lipsit ${f(S.munca.lipsa)} zile de muncă. Angajează oameni sau lasă zilierii să vină (Familia).`);
    if (S.rang === 1) s.push('Ca să urci la treapta Gospodari: 10 ha ale tale și un atelier în afară de războiul de țesut (de exemplu o lăptărie).');
    if (S.regim === 'comunist') s.push('În comunism contează salariile familiei, lotul de pe lângă casă, animalele mici și școala copiilor. Economiile la CEC trec mai ușor prin reforme decât banii din casă.');
    const deVandut = Object.keys(S.stoc).filter(b => !J.date.bun[b].intern && J.stoc(b) - J.comert.rezerva(b) > 0.01 && !J.date.bun[b].strica);
    if (deVandut.length) s.push(`Ai marfă peste rezerva casei: ${deVandut.slice(0, 5).map(nmBun).join(', ')}. O poți vinde la Piață sau o poți prelucra în ateliere.`);
    if (S.datorie > 0 && S.datorie > J.teren.valoarePamant() * 0.6) s.push('Datoriile sunt mari față de pământ. Dacă nu ai bani, banca îți poate vinde pământul.');
    return s;
  }
  function tabAcasa() {
    const S = J.S, c = S.contLunaTrecuta, M = S.munca || {};
    const tabel = (o, cls) => {
      const r = Object.entries(o).filter(([, v]) => v > 0.005).sort((a, b) => b[1] - a[1]);
      return r.length ? `<table>${r.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n ${cls}">${lei(v)}</td></tr>`).join('')}</table>` : '<p class="estompat">nimic</p>';
    };
    const tv = Object.values(c.venituri).reduce((a, b) => a + b, 0), tc = Object.values(c.cheltuieli).reduce((a, b) => a + b, 0);
    const cap = J.familie.cap();
    const fanLuni = (() => { const n = J.animale.nevoiHrana(); let fanIarna = 0; for (const [r, k] of Object.entries(S.animale)) fanIarna += J.date.specie[J.date.rasa[r].specie].fan / 5 * k; return fanIarna > 0 ? J.stoc('fan') / fanIarna : Infinity; })();
    const urm = J.progres.TREPTE[S.rang];
    return `<h2>Gospodăria familiei ${esc(S.numeFamilie)}</h2>
    <div class="grila">
      <div class="card"><h3>Familia</h3><div class="mare-nr">${S.familie.length} oameni</div>
        <div class="estompat">Capul familiei: ${cap ? esc(cap.nume) + ', ' + J.familie.varsta(cap) + ' ani' : '–'}</div>
        <div>Muncă: ${f(M.disponibil || 0)} zile/lună ${S.angajati ? `(cu ${S.angajati} angajați)` : ''}</div></div>
      <div class="card"><h3>Pământ</h3><div class="mare-nr">${f(J.teren.haTotal())} ha</div>
        <div>${f(J.teren.haProprii())} ha ale tale, ${f(J.teren.haArenda())} ha în arendă</div>
        <div class="estompat">Prețul unui ha: ${lei(J.teren.pretHa(S.regiuneAcasa))}</div></div>
      <div class="card"><h3>Animale</h3><div class="mare-nr">${f(J.animale.uvm())} / ${S.adapost} locuri</div>
        <div>Tracțiune: ${f(J.animale.tractiune())} ha arate pe lună</div>
        <div class="estompat">Fânul ajunge ${fanLuni === Infinity ? 'oricât' : f(fanLuni, 1) + ' luni de iarnă'}</div></div>
      <div class="card"><h3>Bani</h3><div class="mare-nr">${lei(S.bani)}</div>
        <div>CEC: ${lei(S.depozit)} · Aur: ${f(S.aur)} g</div>
        <div class="${S.datorie > 0 ? 't-rau' : 'estompat'}">Datorii: ${lei(S.datorie)}</div></div>
    </div>
    ${sfaturi().map(x => `<div class="sfat">${esc(x)}</div>`).join('')}
    <div class="grila" style="margin-top:12px">
      <div class="card"><h3>Venituri luna trecută</h3>${tabel(c.venituri, 't-bine')}<b>Total: ${lei(tv)}</b></div>
      <div class="card"><h3>Cheltuieli luna trecută</h3>${tabel(c.cheltuieli, 't-rau')}<b>Total: ${lei(tc)}</b></div>
      <div class="card"><h3>Munca luna trecută</h3><table>
        <tr><td>Zile ale familiei și angajaților</td><td class="n">${f(M.disponibil || 0)}</td></tr>
        <tr><td>Zile cerute de gospodărie</td><td class="n">${f(M.necesar || 0)}</td></tr>
        <tr><td>Zilieri plătiți</td><td class="n">${f(M.zilieri || 0)}</td></tr>
        <tr><td>Zile muncite la alții</td><td class="n">${f(S.muncaLaAltii || 0)}</td></tr>
        <tr><td>Zile care au lipsit</td><td class="n ${M.lipsa > 0 ? 't-rau' : ''}">${f(M.lipsa || 0)}</td></tr></table>
        <div class="estompat mic-text">O zi de zilier costă acum ${lei(J.bani.zi())}.</div></div>
      <div class="card"><h3>Următoarea treaptă</h3>${urm ? `<b>${S.rang + 1}. ${esc(urm.nume)}</b><p>${esc(urm.prag)}</p><p class="estompat">Deschide: ${esc(urm.deschide)}</p>` : '<p>Ai atins cea mai înaltă treaptă.</p>'}</div>
    </div>
    <h3>Hambar și magazie</h3>${tabelStoc(false)}`;
  }
  function tabelStoc(cuPret) {
    const r = Object.entries(J.S.stoc).filter(([b, q]) => !J.date.bun[b].intern && q > 0.0005).sort((a, b) => nmBun(a[0]).localeCompare(nmBun(b[0]), 'ro'));
    if (!r.length) return '<p class="estompat">Magazia e goală.</p>';
    return `<table><tr><th>Bun</th><th class="n">Cantitate</th><th class="n">Rezerva casei</th>${cuPret ? '' : '<th class="n">Valoare la târg</th>'}</tr>
      ${r.map(([b, q]) => `<tr><td>${nmBun(b)}</td><td class="n">${f(q)} ${unit(b)}</td><td class="n estompat">${J.comert.rezerva(b) > 0 ? f(J.comert.rezerva(b)) : ''}</td>${cuPret ? '' : `<td class="n">${lei(q * J.comert.pret(b, 'sat', 'vinde'))}</td>`}</tr>`).join('')}</table>`;
  }

  // ================= FAMILIA =================
  function tabFamilie() {
    const S = J.S;
    const membri = S.familie.slice().sort((a, b) => a.nascut - b.nascut);
    const rows = membri.map(m => {
      const v = J.familie.varsta(m);
      const absent = m.mobilizat ? 'pe front' : m.absentPanaLa > J.t() ? 'închis / plecat' : '';
      const roluri = J.familie.roluriPosibile(m);
      const venit = m.rol === 'salariat' ? lei(J.familie.salariu(m)) + '/lună' : m.rol === 'scoala' ? '−' + lei(J.familie.costScoala(m)) + '/lună' : '';
      return `<tr><td>${m.id === S.capFamilie ? '👑 ' : ''}<b>${esc(m.nume)}</b> ${m.sex === 'M' ? '♂' : '♀'}</td><td class="n">${v}</td>
        <td>${m.sot ? 'căsătorit' + (m.sex === 'F' ? 'ă' : '') + ' cu ' + esc((S.familie.find(x => x.id === m.sot) || {}).nume || '') : ''}</td>
        <td>${esc(J.familie.nivelEducatie(m))} <span class="estompat mic-text">(${f(m.educatie, 1)} ani)</span></td>
        <td>${absent ? `<span class="t-rau">${absent}</span>` : `<select data-change="rol" data-id="${m.id}">${roluri.map(r => `<option value="${r}" ${m.rol === r ? 'selected' : ''}>${J.familie.ROLURI[r]}</option>`).join('')}</select>`}</td>
        <td class="n">${f(J.familie.factorMunca(m) * 22)}</td><td class="n mic-text">${venit}</td></tr>`;
    }).join('');
    const per = J.progres.permis('angajati');
    const setare = (k, t) => `<label class="rand"><input type="checkbox" data-change="setare" data-k="${k}" ${S.setari[k] ? 'checked' : ''}> ${t}</label>`;
    return `<h2>Familia</h2>
    <table><tr><th>Nume</th><th class="n">Vârstă</th><th>Stare civilă</th><th>Școală</th><th>Ce face</th><th class="n">Zile/lună</th><th class="n">Bani</th></tr>${rows}</table>
    <p class="estompat mic-text">Copiii la școală costă acum, dar ca adulți câștigă salarii mai mari și negociază mai bine la piață. Băieții se însoară și aduc nora acasă, fetele se mărită și pleacă cu zestre.</p>
    <div class="grila">
      <div class="card"><h3>Angajați permanenți</h3>
        <div class="mare-nr">${S.angajati}</div><div>Salariu: ${lei(J.familie.salariuAngajat())} pe lună, 22 zile fiecare</div>
        ${per ? `<div class="rand"><input type="number" id="angN" value="1" min="1"> <button data-act="angajeaza">Angajează</button> <button data-act="concediaza">Concediază</button></div>` : `<p class="estompat">Se deschid la treapta Gospodari${S.regim === 'comunist' ? ' (și nu în comunism)' : ''}.</p>`}
      </div>
      <div class="card"><h3>Cum lucrează familia</h3>
        ${setare('zilieri', 'Când lipsesc oameni, plătesc zilieri')}
        ${setare('muncaLaAltii', 'Zilele libere se muncesc cu ziua la alții')}
        ${setare('hranaAuto', 'Când lipsesc furajele, le cumpăr de la târg')}
        ${setare('cresteEfectiv', 'Păstrez jumătate din pui și viței (dacă e loc)')}
      </div>
    </div>`;
  }

  // ================= TEREN =================
  function optiuniSemanat(p) {
    const S = J.S;
    const lista = J.date.culturi.filter(c => J.culturi.disponibila(c) && J.culturi.poateSemana(c, S.luna))
      .map(c => {
        const sc = J.teren.scor(c.id, p);
        const venit = J.culturi.estimare(p, c.id) * J.comert.pret(c.bun, 'sat', 'vinde');
        return { c, sc, venit };
      }).sort((a, b) => b.venit - a.venit);
    return lista;
  }
  function tabTeren() {
    const S = J.S;
    const rows = S.parcele.map(p => {
      const r = J.teren.reg(p.regiune);
      const c = p.cultura ? J.date.cultura[p.cultura] : null;
      let cult;
      if (p.inghetat) cult = '<span class="estompat">înghețată (în străinătate)</span>';
      else if (c) cult = `<b>${c.nume}</b><br><span class="estompat mic-text">${J.culturi.stadiu(p)} · ~${f(J.culturi.estimare(p))} ${unit(c.bun)} ${c.perena ? 'pe an' : ''}</span>`;
      else {
        const op = optiuniSemanat(p);
        cult = op.length ? `<select id="sem-${p.id}" style="max-width:260px">${op.map(o => `<option value="${o.c.id}">${o.c.nume}${o.c.perena ? ' 🌳' : ''} · scor ${o.sc} · ~${f(o.venit, 0)} lei</option>`).join('')}</select>
          <button class="mic principal" data-act="seamana" data-p="${p.id}">${op.some(o => o.c.perena) ? 'Seamănă / plantează' : 'Seamănă'}</button>`
          : `<span class="estompat">nimic de semănat în ${J.timp.LUNI[S.luna]}</span>`;
      }
      const dot = [p.irigat ? '💧 irigat' : '', p.sera ? '🏠 seră' : ''].filter(Boolean).join(' ');
      return `<tr class="${p.inghetat ? 'inactiv' : ''}"><td><b>${esc(p.nume || 'Parcela ' + p.id)}</b><br><span class="estompat mic-text">${esc(r.nume)}</span></td>
        <td class="n">${f(p.ha)}</td><td>${p.tip === 'arenda' ? 'arendă' : p.lot ? 'lot' : 'a ta'}</td>
        <td>${cult}</td><td class="n">${c ? scorBadge(J.teren.scor(c.id, p)) : ''}</td>
        <td>${bara(p.fertilitate, 1.3)}<span class="mic-text">${f(p.fertilitate * 100, 0)}%</span></td><td class="mic-text">${dot}</td>
        <td class="mic-text">
          ${c ? `<button class="mic" data-act="desfiinteaza" data-p="${p.id}" data-confirm="1">Desființează</button>` : ''}
          <input type="number" id="imp-${p.id}" step="0.5" min="0.25" value="${f(Math.max(0.25, p.ha / 2), 2).replace(',', '.')}" style="width:58px"><button class="mic" data-act="imparte" data-p="${p.id}">Împarte</button>
          <button class="mic" data-act="uneste" data-p="${p.id}" title="Unește cu parcelele la fel din aceeași regiune">Unește</button>
          ${!p.irigat ? `<button class="mic" data-act="iriga" data-p="${p.id}" title="${lei(J.teren.costIrigatie(p))}">Irigă</button>` : ''}
          ${!p.sera && J.t() >= 1960 ? `<button class="mic" data-act="sera" data-p="${p.id}" title="${lei(J.teren.costSera(p))}">Seră</button>` : ''}
          ${p.tip === 'proprietate' && !p.lot ? `<button class="mic" data-act="vindeParcela" data-p="${p.id}" data-confirm="1" title="${lei(J.teren.pretHa(p.regiune) * p.ha * 0.9)}">Vinde</button>` : ''}
          ${p.tip === 'arenda' ? `<button class="mic" data-act="renunta" data-p="${p.id}" data-confirm="1">Renunță</button>` : ''}
        </td></tr>`;
    }).join('');
    const deschise = J.teren.REGIUNI.filter(r => J.teren.deschisa(r.id));
    if (!UI.regiuneTeren || !deschise.find(r => r.id === UI.regiuneTeren)) UI.regiuneTeren = deschise[0] ? deschise[0].id : S.regiuneAcasa;
    const rs = UI.regiuneTeren;
    const catalogReg = J.teren.reg(rs) ? rs : S.regiuneAcasa;
    return `<h2>Pământ și culturi</h2>
    <p class="estompat">Scorul (0–100) arată cât de bine se potrivesc temperatura, apa și gerul locului cu planta. Irigația adaugă apă, sera adaugă căldură. Lista e sortată după venitul estimat.</p>
    <table><tr><th>Parcela</th><th class="n">ha</th><th>Al cui</th><th>Cultura</th><th class="n">Scor</th><th>Fertilitate</th><th>Dotări</th><th>Acțiuni</th></tr>${rows}</table>
    <div class="grila">
      <div class="card"><h3>Cumpără sau arendează</h3>
        ${deschise.length ? `<label class="mic-text">Regiunea</label><select data-change="regiuneTeren">${deschise.map(r => `<option value="${r.id}" ${r.id === rs ? 'selected' : ''}>${esc(r.nume)}</option>`).join('')}</select>
        <div class="rand"><input type="number" id="cmpHa" value="1" min="0.5" step="0.5"> ha</div>
        <div>Preț: <b>${lei(J.teren.pretHa(rs))}</b>/ha · arendă: <b>${lei(J.teren.arendaHaAn(rs))}</b>/ha/an</div>
        <div class="rand"><button class="principal" data-act="cumparaPamant">Cumpără</button><button data-act="arenda">Ia în arendă</button></div>
        <div class="estompat mic-text">Arenda cere avans 3 luni. Limita de arendă la treapta ta: ${J.teren.limitaArenda() === Infinity ? 'fără limită' : f(J.teren.limitaArenda()) + ' ha'}.</div>`
        : '<p class="estompat">Acum nu se poate cumpăra pământ.</p>'}
      </div>
      <div class="card"><h3>Clima regiunii</h3>${(() => { const r = J.teren.reg(catalogReg); return `<b>${esc(r.nume)}</b><br>Köppen ${r.koppen} · vara ${f(r.Tveg + S.incalzire, 1)} °C · ${r.ploaie} mm/an · ianuarie ${f(r.iarna + S.incalzire, 1)} °C`; })()}
        <p class="estompat mic-text">Datele de climă sunt cele de azi, nu cele din 1900.</p></div>
    </div>
    <details><summary><b>Catalogul culturilor (${J.date.culturi.length})</b>: scoruri pentru ${esc(J.teren.reg(catalogReg).nume)}</summary>
      <table><tr><th>Cultura</th><th>°C optim</th><th>Apă (mm)</th><th>Zile</th><th>Unde merge bine</th><th>Se seamănă</th><th class="n">t/ha</th><th class="n">Preț/t (târg)</th><th class="n">Scor</th></tr>
      ${J.date.culturi.map(c => `<tr class="${J.culturi.disponibila(c) ? '' : 'inactiv'}"><td>${c.nume}${c.perena ? ' 🌳' : ''}${c.an > 1900 ? ` <span class="eticheta">din ${c.an}</span>` : ''}</td><td>${c.tmin}–${c.tmax}</td><td>${c.apaMin}–${c.apaMax}</td><td>${c.zile}</td><td class="mic-text">${esc(c.unde)}</td>
        <td class="mic-text">${c.perena ? `plantare primăvara/toamna, rod după ${c.perena.ani} ani` : c.semanat.map(l => J.timp.LUNI_SCURT[l]).join(', ') + ` · ${c.luni} luni`}</td>
        <td class="n">${f(c.randament)}</td><td class="n">${lei(J.comert.pret(c.bun, 'sat', 'vinde'))}</td><td class="n">${scorBadge(J.teren.scor(c.id, catalogReg))}</td></tr>`).join('')}</table></details>`;
  }

  // ================= ANIMALE =================
  function tabAnimale() {
    const S = J.S;
    const nev = J.animale.nevoiHrana();
    let rows = '';
    for (const sp of J.date.specii) {
      const rase = J.date.rase.filter(r => r.specie === sp.id && (J.t() >= r.an || S.animale[r.id]));
      rase.forEach((r, i) => {
        const n = S.animale[r.id] || 0;
        const prod = Object.entries(sp.produse).filter(([b]) => b !== 'gunoi').map(([b, q]) => `${f(q * r.mult)} ${unit(b)} ${nmBun(b).toLowerCase()}`).join(', ');
        rows += `<tr class="${n ? '' : 'inactiv'}"><td>${i === 0 ? `<b>${sp.nume}</b>` : ''}</td><td>${r.nome || r.nume}</td><td class="n"><b>${n}</b></td>
          <td class="mic-text">${prod || (sp.tractiune ? `ară ${sp.tractiune} ha/lună` : '')}${sp.tractiune && prod ? `, ară ${sp.tractiune} ha/lună` : ''}</td>
          <td class="mic-text">${sp.fan ? f(sp.fan) + ' t fân' : ''}${Object.entries(sp.graunte).map(([b, q]) => ` ${f(q)} t ${nmBun(b).toLowerCase()}`).join('')}</td>
          <td class="n">${lei(J.animale.pretRasa(r.id))}</td>
          <td><input type="number" id="an-${r.id}" value="1" min="1" style="width:56px"> <button class="mic" data-act="cumparaAnimal" data-r="${r.id}">Cumpără</button>
          ${n ? `<button class="mic" data-act="vindeAnimal" data-r="${r.id}">Vinde</button>` : ''}</td></tr>`;
      });
    }
    return `<h2>Animale</h2>
    <div class="grila">
      <div class="card"><h3>Grajduri</h3><div class="mare-nr">${f(J.animale.uvm())} / ${S.adapost}</div><div class="estompat">locuri ocupate (o vită mare = 1 loc)</div>
        <button data-act="grajd">Construiește grajd (+10) · ${lei(J.animale.costGrajd())}</button></div>
      <div class="card"><h3>Hrana lunii acesteia</h3><table>${Object.entries(nev).filter(([, q]) => q > 0).map(([b, q]) => `<tr><td>${nmBun(b)}</td><td class="n">${f(q)} t</td><td class="n estompat">în stoc ${f(J.stoc(b))} t</td></tr>`).join('') || '<tr><td>—</td></tr>'}</table>
        <div class="estompat mic-text">Fânul se mănâncă din noiembrie până în martie. Vara animalele pasc pe izlaz.</div></div>
      <div class="card"><h3>Tracțiune</h3><div class="mare-nr">${f(J.animale.tractiune())} ha/lună</div><div class="estompat">Ce depășește se ară cu plată, la semănat.</div></div>
    </div>
    <table><tr><th>Specie</th><th>Rasă</th><th class="n">Număr</th><th>Dă pe an (de cap)</th><th>Mănâncă pe an</th><th class="n">Preț</th><th></th></tr>${rows}</table>`;
  }

  // ================= ATELIERE =================
  function tabAteliere() {
    const S = J.S;
    const ale = S.cladiri.map(c => {
      const d = J.date.cladire[c.tip];
      const u = c.ultim;
      const st = c.inghetat ? 'înghețat' : c.oprit > 0 ? `în reparații (${c.oprit} luni)` : !c.activ ? 'oprit' : !u ? '–' : u.f > 0 ? `${f(u.f * 100, 0)}% · ${listaBunuri(u.iese)}` : `<span class="t-rau">${u.motiv}</span>`;
      return `<tr class="${c.activ && !c.inghetat ? '' : 'inactiv'}"><td><b>${d.nume}</b>${d.fabrica ? ' <span class="eticheta">fabrică</span>' : ''}<br><span class="estompat mic-text">${esc(J.teren.reg(c.regiune).nume)}</span></td>
        <td class="n">${c.nivel}</td><td class="mic-text">${st}</td>
        <td><label class="mic-text"><input type="checkbox" data-change="activ" data-id="${c.id}" ${c.activ ? 'checked' : ''}> pornit</label>
          <label class="mic-text" title="Cumpără singur materia primă care lipsește"><input type="checkbox" data-change="auto" data-id="${c.id}" ${c.autoCumpara ? 'checked' : ''}> cumpără materie primă</label></td>
        <td>${c.nivel < 5 ? `<button class="mic" data-act="imbunatateste" data-id="${c.id}">Nivel ${c.nivel + 1} · ${lei(J.ateliere.costConstruire(d, c.nivel))}</button>` : ''}
          <button class="mic" data-act="demoleaza" data-id="${c.id}" data-confirm="1">Demolează</button></td></tr>`;
    }).join('');
    const europa = J.progres.permis('europa');
    const regiuni = J.teren.REGIUNI.filter(r => (J.teren.romanesc(r.id) && (r.id === S.regiuneAcasa || J.progres.permis('regiuni')) && J.t() >= r.de && !(r.panaLa && J.t() >= r.panaLa)) || (europa && J.teren.deschisa(r.id)));
    if (!UI.regiuneAtelier || !regiuni.find(r => r.id === UI.regiuneAtelier)) UI.regiuneAtelier = S.regiuneAcasa;
    const noi = J.date.cladiri.map(d => {
      const nu = J.ateliere.poate(d, UI.regiuneAtelier);
      const best = Math.max(...d.variante.map(v => J.ateliere.profitVarianta(d, v, 1)));
      const ret = d.variante.map(v => `${listaBunuri(v.intra)} → ${listaBunuri(v.iese)}`).join('<br>');
      return `<tr class="${nu ? 'inactiv' : ''}"><td><b>${d.nume}</b>${d.fabrica ? ' <span class="eticheta">fabrică</span>' : ''}${d.casnic ? ' <span class="eticheta">casnic</span>' : ''}${/fictiv/.test(d.nume) ? ' <span class="eticheta fictiv">fictiv</span>' : ''}</td>
        <td class="mic-text">${ret}</td><td class="mic-text">${d.munca ? d.munca + ' zile' : ''}${d.muncitori ? ` ${d.muncitori} muncitori` : ''}</td>
        <td class="n">${lei(J.ateliere.costConstruire(d))}</td><td class="n ${best > 0 ? 't-bine' : 't-rau'}">${lei(best)}</td>
        <td>${nu ? `<span class="estompat mic-text">${esc(nu)}</span>` : `<button class="mic principal" data-act="construieste" data-t="${d.id}">Construiește</button>`}</td></tr>`;
    }).join('');
    return `<h2>Ateliere și fabrici</h2>
    <p class="estompat">Banii cresc când nu mai vinzi materia primă, ci produsul prelucrat. Fiecare clădire lucrează lunar cât îi permit materia primă și oamenii.</p>
    ${ale ? `<table><tr><th>Clădire</th><th class="n">Nivel</th><th>Luna trecută</th><th>Setări</th><th></th></tr>${ale}</table>` : '<p>Nu ai încă ateliere.</p>'}
    <h3>Construiește</h3>
    ${regiuni.length > 1 ? `<div class="rand">Unde: <select data-change="regiuneAtelier">${regiuni.map(r => `<option value="${r.id}" ${r.id === UI.regiuneAtelier ? 'selected' : ''}>${esc(r.nume)}</option>`).join('')}</select></div>` : ''}
    <table><tr><th>Clădire</th><th>Rețetă pe lună (nivel 1)</th><th>Oameni</th><th class="n">Cost</th><th class="n">Câștig estimat/lună</th><th></th></tr>${noi}</table>
    <p class="estompat mic-text">Câștigul estimat: produsele vândute la oraș minus materia primă cumpărată la târg, salariile, combustibilul și zilele de muncă plătite.</p>`;
  }

  // ================= PIAȚA =================
  function tabPiata() {
    const S = J.S;
    if (!J.comert.deschisa(UI.piata)) UI.piata = 'sat';
    const m = UI.piata;
    const sub = J.comert.PIETE.map(p => `<button class="${p.id === m ? 'activ' : ''}" data-act="piata" data-m="${p.id}" ${J.comert.deschisa(p.id) ? '' : 'disabled title="Se deschide la o treaptă mai sus"'}>${p.nume}</button>`).join('');
    const exp = m === 'export' ? J.comert.TARI_EXPORT[UI.taraExport] : null;
    const curs = exp ? J.bani.curs(exp.moneda) : 1;
    const strain = p => exp ? ` <span class="estompat mic-text">(${f(p / curs, 2)} ${esc(J.bani.numeStrain(exp.moneda))})</span>` : '';
    const stoc = Object.entries(S.stoc).filter(([b, q]) => !J.date.bun[b].intern && q > 0.0005).sort((a, b) => nmBun(a[0]).localeCompare(nmBun(b[0]), 'ro'));
    const rows = stoc.map(([b, q]) => {
      const p = J.comert.pret(b, m, 'vinde');
      const surplus = Math.max(0, q - J.comert.rezerva(b));
      return `<tr><td>${nmBun(b)}${J.date.bun[b].strica ? ' <span class="eticheta" title="Se strică: partea care s-ar strica se vinde singură la târg">perisabil</span>' : ''}</td>
        <td class="n">${f(q)} ${unit(b)}</td><td class="n estompat">${surplus < q ? f(q - surplus) : ''}</td>
        <td class="n">${lei(p)}/${unit(b)}${strain(p)}</td>
        <td><input type="number" id="v-${b}" value="${String(+(surplus || q).toFixed(3))}" min="0" step="any" style="width:80px"> <button class="mic" data-act="vinde" data-b="${b}">Vinde</button>
        <button class="mic" data-act="vindeTot" data-b="${b}">Tot</button></td></tr>`;
    }).join('');
    const cumparabile = J.date.bunuri.filter(b => !b.intern);
    return `<h2>Piața</h2><div class="sub-taburi">${sub}</div>
    <p class="estompat mic-text">${{ sat: 'Târgul din sat cumpără puțin și ieftin. Dacă vinzi mult deodată, prețul scade, apoi își revine în câteva luni.', oras: 'Orașul plătește mai bine, dar costă transportul cu carul.', port: 'Porturile de la Dunăre și Marea Neagră cumpără mult, la prețul de export. Transportul contează.', export: 'Pentru export, prețurile se transformă prin aur în moneda țării care cumpără.' }[m]}
    Prețul grânelor depinde de recoltă, de anotimp (mai ieftine toamna, mai scumpe primăvara), de distanță și de transport.</p>
    ${exp ? `<div class="rand">Țara: <select data-change="taraExport">${J.comert.TARI_EXPORT.map((t, i) => `<option value="${i}" ${i === UI.taraExport ? 'selected' : ''}>${t.tara}</option>`).join('')}</select> 1 ${esc(J.bani.numeStrain(exp.moneda))} = ${lei(curs)}</div>` : ''}
    <div class="rand"><button class="principal" data-act="vindeSurplus">Vinde tot ce e peste rezerva casei</button><span class="estompat mic-text">Rezerva: hrana familiei pe un an, furajele pentru o iarnă și materia primă a atelierelor pe 2 luni.</span></div>
    ${rows ? `<table><tr><th>Bun</th><th class="n">În stoc</th><th class="n">Rezervă</th><th class="n">Preț aici</th><th></th></tr>${rows}</table>` : '<p>Nu ai nimic de vândut.</p>'}
    <h3>Cumpără</h3>
    <div class="rand"><select id="cbBun">${cumparabile.map(b => `<option value="${b.id}">${b.nume} · ${lei(J.comert.pret(b.id, m, 'cumpara'))}/${b.unit}</option>`).join('')}</select>
      <input type="number" id="cbQ" value="1" min="0" step="any"> <button data-act="cumparaBun">Cumpără</button></div>`;
  }

  // ================= TEHNICA =================
  function tabTehnica() {
    const rows = J.date.unelte.filter(u => !u.initial).map(u => {
      const are = J.tehno.are(u.id), nu = J.tehno.poate(u);
      return `<tr class="${are ? '' : nu ? 'inactiv' : ''}"><td><b>${u.nume}</b>${/fictiv/.test(u.nume) ? ' <span class="eticheta fictiv">fictiv</span>' : ''}</td><td>${u.an}</td><td class="mic-text">${esc(u.desc)}</td>
        <td class="n">${are ? '' : lei(J.tehno.cost(u))}</td><td>${are ? '<span class="t-bine">✔ o ai</span>' : nu ? `<span class="estompat mic-text">${esc(nu)}</span>` : `<button class="mic principal" data-act="tehno" data-u="${u.id}">Cumpără</button>`}</td></tr>`;
    }).join('');
    return `<h2>Unelte și tehnică</h2>
    <p class="estompat">În ordinea deblocării: de la plugul de lemn la GPS și drone. Mașinile mari (batoza, tractorul, combina) se pierd la colectivizare.</p>
    <table><tr><th>Unealta</th><th>Din</th><th>Ce face</th><th class="n">Cost</th><th></th></tr>${rows}</table>
    <p class="estompat mic-text">Acum: recolte ×${f(J.tehno.randament(), 2)}, muncă ×${f(J.tehno.munca(), 2)}, transport ×${f(J.tehno.transport(), 2)}.</p>`;
  }

  // ================= BANI =================
  function tabBani() {
    const S = J.S, B = J.bani;
    const monede = Object.keys(B.MONEDE);
    return `<h2>Bani și bancă</h2>
    <div class="rand"><label>Suma: <input type="number" id="suma" value="${Math.max(1, Math.floor(S.bani / 2))}" min="0" style="width:140px"></label> <span class="estompat">${esc(B.numeMoneda())}</span></div>
    <div class="grila">
      <div class="card"><h3>Depunere la CEC</h3><div class="mare-nr">${lei(S.depozit)}</div><div class="estompat">Dobândă ${f(B.dobanda() * 55, 1)}% pe an. La reformele monetare, depunerile se schimbă mai bine decât banii din casă.</div>
        <div class="rand"><button data-act="depune">Depune</button><button data-act="retrage">Retrage</button></div></div>
      <div class="card"><h3>Credit</h3><div class="mare-nr ${S.datorie > 0 ? 't-rau' : ''}">${lei(S.datorie)}</div><div class="estompat">Dobândă ${f(B.dobanda() * 100, 1)}% pe an. Poți lua până la ${lei(B.creditMaxim())}, cu pământul și clădirile drept garanție.</div>
        <div class="rand"><button data-act="imprumuta" ${J.progres.permis('credit') ? '' : 'disabled title="De la treapta Gospodari"'}>Împrumută</button><button data-act="ramburseaza">Rambursează</button></div></div>
      <div class="card"><h3>Aur</h3><div class="mare-nr">${f(S.aur)} g</div><div class="estompat">${lei(B.pretAur())} pe gram. În 1900, un leu valora 0,29032 g de aur.</div>
        <div class="rand"><input type="number" id="grame" value="10" min="0" style="width:70px"> g <button data-act="aurCumpara" ${S.regim === 'comunist' ? 'disabled' : ''}>Cumpără</button><button data-act="aurVinde">Vinde</button></div></div>
      <div class="card"><h3>Bursa</h3><div class="mare-nr">${lei(S.actiuni)}</div><div class="estompat">Acțiuni: câștig mare, risc mare. În 1948 se naționalizează.</div>
        <div class="rand"><button data-act="investeste" ${J.progres.permis('bursa') ? '' : 'disabled title="De la treapta Industriași"'}>Investește</button><button data-act="vindeActiuni">Vinde</button></div></div>
    </div>
    <div class="grila">
      <div class="card"><h3>Cursuri de schimb</h3><table>${monede.map(id => `<tr><td>1 ${esc(B.numeStrain(id))}</td><td class="n">${lei(B.curs(id))}</td></tr>`).join('')}</table>
        <div class="estompat mic-text">Parități din 1900, aproximative, prin aur. După 1914 se mișcă după inflație.</div></div>
      <div class="card"><h3>Inflația</h3><div class="mare-nr">1 leu (1900) = ${lei(B.indice())}</div>
        <p class="estompat">Reforme monetare: 1947 (20.000 lei vechi = 1 leu), 1952 (20 = 1, economiile mai prost), 2005 (10.000 = 1).</p>
        <div>Zilier: ${lei(B.zi())}/zi · grâu la port: ${lei(J.comert.pretBaza('grau'))}/t</div></div>
    </div>`;
  }

  // ================= PROGRES =================
  function tabProgres() {
    const S = J.S;
    const tr = J.progres.TREPTE.map((t, i) => `<div class="treapta ${i < S.rangMax ? 'atinsa' : ''} ${i + 1 === S.rang ? 'curenta' : ''}"><div class="nrt">${i + 1}</div>
      <div class="spatiu"><b>${t.nume}</b>${i + 1 === S.rang ? ' <span class="eticheta">acum</span>' : ''}<br><span class="mic-text">Prag: ${esc(t.prag)}</span><br><span class="estompat mic-text">Deschide: ${esc(t.deschide)}</span></div>
      <div>${t.cond() ? '<span class="t-bine">✔</span>' : ''}</div></div>`).join('');
    setTimeout(desenGrafic, 0);
    return `<h2>Progres</h2>
    <div class="grila">
      <div class="card"><h3>Avere</h3><div class="mare-nr">${lei(J.progres.avere())}</div><div class="estompat">adică ${f(J.progres.avereReala(), 0)} lei din 1900</div></div>
      <div class="card"><h3>Scor</h3><div class="mare-nr">${f(J.progres.scor(), 0)}</div><div class="estompat">avere reală + 5.000 × treapta maximă + 200 × membrii familiei</div></div>
      <div class="card"><h3>Familie</h3><div>Născuți: ${S.statistici.nasteri} · Decese: ${S.statistici.decese}</div><div>Treapta cea mai înaltă: ${S.rangMax}</div></div>
    </div>
    <h3>Averea reală de-a lungul anilor (lei 1900, scară logaritmică)</h3><canvas id="grafic"></canvas>
    <h3 style="margin-top:16px">Cele șase trepte</h3>${tr}`;
  }
  function desenGrafic() {
    const c = $('grafic'); if (!c) return;
    const dpr = window.devicePixelRatio || 1, W = c.clientWidth, Hh = c.clientHeight;
    c.width = W * dpr; c.height = Hh * dpr;
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const st = getComputedStyle(document.body);
    const date = J.S.istoricAvere.concat([{ t: J.t(), v: J.progres.avereReala(), r: J.S.rang }]);
    const L = 50, R = 10, T = 10, B = 24;
    const y = v => Math.log10(Math.max(10, v));
    const ymax = Math.max(4, Math.ceil(Math.max(...date.map(d => y(d.v)))));
    const X = t => L + (t - 1900) / 131 * (W - L - R), Y = v => T + (1 - (y(v) - 1) / (ymax - 1)) * (Hh - T - B);
    g.font = '11px system-ui'; g.fillStyle = st.getPropertyValue('--estompat'); g.strokeStyle = st.getPropertyValue('--hartie2');
    for (let e = 1; e <= ymax; e++) { g.beginPath(); g.moveTo(L, Y(10 ** e)); g.lineTo(W - R, Y(10 ** e)); g.stroke(); g.fillText(J.fmt(10 ** e), 4, Y(10 ** e) + 4); }
    for (let a = 1900; a <= 2030; a += 10) g.fillText(a, X(a) - 12, Hh - 6);
    // perioade
    [[1914.5, 1918.9, 'rgba(120,100,40,.12)'], [1941.5, 1945.4, 'rgba(120,100,40,.12)'], [1948.4, 1989.9, 'rgba(160,30,30,.08)']].forEach(([a, b, col]) => { g.fillStyle = col; g.fillRect(X(a), T, X(b) - X(a), Hh - T - B); });
    g.strokeStyle = st.getPropertyValue('--accent'); g.lineWidth = 2; g.beginPath();
    date.forEach((d, i) => { const px = X(d.t), py = Y(d.v); i ? g.lineTo(px, py) : g.moveTo(px, py); });
    g.stroke();
  }

  // ================= CRONICA =================
  function tabIstorie() {
    const ev = J.S.jurnal.filter(j => j.tip === 'istorie' || j.tip === 'mare');
    return `<h2>Cronica familiei</h2>
    <p class="estompat">Evenimentele mari prin care a trecut familia. Anii 2027–2030 sunt scenarii fictive, marcate ca atare.</p>
    <table>${ev.map(j => `<tr><td class="estompat" style="white-space:nowrap">${J.timp.data(j.an, j.luna)}</td><td class="t-${j.tip}">${esc(j.text)}</td></tr>`).join('')}</table>`;
  }

  // ================= HARTA =================
  // coordonate (lon, lat) pentru regiunile jocului
  const COORD = {
    campia: [25.3, 44.0], baragan: [27.4, 44.6], oltenia: [23.8, 44.3], dobrogea: [28.6, 44.2], moldova: [27.6, 47.2],
    subcarpati: [24.6, 45.1], transilvania: [25.6, 45.7], banat: [21.2, 45.8], bucovina: [26.2, 47.6], basarabia: [28.8, 47.0],
    franta: [1.6, 48.3], germania: [11.6, 48.4], italia: [10.5, 45.0], sicilia: [14.2, 37.5], spania: [-4.8, 37.6],
    grecia: [22.4, 39.6], ungaria: [20.0, 46.8], polonia: [21.0, 52.2], ucraina: [33.5, 47.5], anglia: [0.8, 51.2], olanda: [5.3, 52.1],
  };
  UI.zboaraLa = function (reg) {
    const fr = document.querySelector('iframe.harta');
    const c = COORD[reg];
    try { if (fr && c && fr.contentWindow.HartaEuropa) fr.contentWindow.HartaEuropa.flyTo(c[0], c[1], 5); } catch (e) { /* fișier deschis local: browserul blochează legătura */ }
  };
  function tabHarta() {
    const S = J.S;
    const reg = new Set([S.regiuneAcasa]);
    S.parcele.forEach(p => reg.add(p.regiune)); S.cladiri.forEach(c => reg.add(c.regiune));
    const butoane = [...reg].map(r => `<button class="mic" data-act="zboara" data-r="${r}">${r === S.regiuneAcasa ? '🏠 ' : ''}${esc(J.teren.reg(r).nume)}</button>`).join(' ');
    return `<h2>Harta Europei</h2>
      <div class="rand"><span class="estompat">Unde ai pământ și clădiri:</span> ${butoane}</div>
      <iframe class="harta" ${globalThis.HARTA_SRCDOC ? `srcdoc="${esc(document.getElementById('hartaSursa').dataset.srcdoc)}"` : `src="${esc(UI.HARTA_URL)}"`} title="Harta Europei" onload="setTimeout(()=>J.ui.zboaraLa(J.S.regiuneAcasa),600)"></iframe>
      <p class="estompat mic-text">Trage cu mausul ca să te deplasezi, rotița mărește sau micșorează, iar orașele se pot apăsa.</p>`;
  }

  // ================= FERESTRE =================
  function fereastra(html) { $('cutie').innerHTML = html; $('fereastra').classList.remove('ascuns'); }
  function inchide() { $('fereastra').classList.add('ascuns'); UI.ferDeschisa = null; }
  function ferEveniment() {
    const p = J.S.inAsteptare[0];
    fereastra(`<h2>${esc(p.titlu)}${p.fictiv ? ' <span class="eticheta fictiv">scenariu fictiv</span>' : ''}</h2>
      <div class="estompat">${J.timp.data(J.S.an, J.S.luna)}</div><div class="text">${esc(p.text)}</div>
      <div class="optiuni">${p.optiuni.map((o, i) => `<button data-act="alege" data-i="${i}" class="${p.optiuni.length === 1 ? 'principal' : ''}">${esc(o.text)}${o.nota ? `<small>${esc(o.nota)}</small>` : ''}</button>`).join('')}</div>`);
    UI.ferDeschisa = 'eveniment';
  }
  function ferJocNou() {
    const reg = J.teren.REGIUNI.filter(r => r.tara === 'România' && r.de <= 1900);
    fereastra(`<h2>Din 1900: o familie, 130 de ani</h2>
      <div class="text">Ianuarie 1900. O familie de țărani dintr-un sat din România: tată, mamă, trei copii și o bunică. Au 3 ha de arabil, o grădină, 2 boi, o vacă, 6 oi, un porc, 10 găini și 60 de lei.
Treci prin răscoala din 1907, două războaie mondiale, reforme agrare, criza din 1929, comunism, revoluție și intrarea în UE. Ținta: de la familie de țărani la boier, industriaș și grup de afaceri european.</div>
      <label>Numele familiei</label><input type="text" id="ngNume" value="Popescu">
      <label>Satul este în</label><select id="ngReg">${reg.map(r => `<option value="${r.id}">${esc(r.nume)}: vara ${r.Tveg} °C, ${r.ploaie} mm/an</option>`).join('')}</select>
      <div class="rand" style="margin-top:18px"><button class="principal" data-act="startJoc">Începe în 1900</button>
      ${J.areSalvare() ? '<button data-act="continua">Continuă jocul salvat</button>' : ''}</div>`);
    UI.ferDeschisa = 'nou';
  }
  function ferMeniu() {
    fereastra(`<h2>Meniu</h2><div class="optiuni">
      <button data-act="inchide" class="principal">Înapoi la joc</button>
      <button data-act="ajutor">Cum se joacă</button>
      <button data-act="exporta">Descarcă salvarea (fișier)</button>
      <label class="mic-text">Încarcă o salvare din fișier: <input type="file" id="fisierSalvare" accept=".json"></label>
      <button data-act="jocNou" data-confirm="1">Joc nou (pierzi jocul curent)</button></div>`);
    UI.ferDeschisa = 'meniu';
  }
  function ferAjutor() {
    fereastra(`<h2>Cum se joacă</h2><div class="text">• O tură e o lună. Apasă „Luna următoare” (sau Spațiu) ori „Auto” ca să derulezi singur. Jocul se oprește la evenimentele importante.
• Seamănă în luna potrivită (Pământ și culturi): grâul și orzul toamna, porumbul și floarea-soarelui primăvara. Scorul arată cât de bine crește planta în locul acela.
• Familia muncește: fiecare cultură, animal sau atelier cere zile de muncă. Zilele libere se muncesc cu ziua la alții, iar dacă lipsesc oameni, plătești zilieri.
• Animalele au nevoie de fân iarna (noiembrie–martie). Pune lucernă sau fâneață, ori cumpără fân.
• Vinde la Piață. Satul cumpără puțin și ieftin, orașul și porturile mai mult. Prelucrarea în ateliere aduce mai mulți bani.
• Urci pe trepte: Gospodari (10 ha și un atelier), Arendași (100 ha lucrate), Moșieri (500 ha), Industriași (3 fabrici), Grup de afaceri (fabrici și afaceri în 2 țări).
• Istoria poate lua înapoi: reformele agrare, naționalizarea și colectivizarea. Banii pierd valoare prin inflație și reforme monetare, pe când aurul, pământul și depunerile la CEC o păstrează mai bine.
• Jocul se salvează singur în fiecare ianuarie, în acest browser.</div><button class="principal" data-act="inchide">Am înțeles</button>`);
    UI.ferDeschisa = 'ajutor';
  }
  function ferFinal() {
    const S = J.S;
    fereastra(`<h2>${S.motivFinal ? 'Sfârșitul familiei' : 'Decembrie 2030: socoteala finală'}</h2>
      <div class="text">${esc(S.motivFinal || `Familia ${S.numeFamilie} a trecut prin 130 de ani de istorie.`)}
Treapta finală: ${S.rang}. ${J.progres.TREPTE[S.rang - 1].nume}. Cea mai înaltă: ${J.progres.TREPTE[S.rangMax - 1].nume}.
Avere: ${lei(J.progres.avere())} (${f(J.progres.avereReala(), 0)} lei din 1900).
Pământ: ${f(J.teren.haTotal())} ha · Clădiri: ${S.cladiri.length} · Familie: ${S.familie.length} oameni.
Scor: ${f(J.progres.scor(), 0)}</div>
      <div class="rand"><button class="principal" data-act="jocNouDirect">Joc nou</button><button data-act="inchide">Privește gospodăria</button></div>`);
    UI.ferDeschisa = 'final';
  }

  // ================= RANDARE =================
  const TABF = { acasa: tabAcasa, familie: tabFamilie, teren: tabTeren, animale: tabAnimale, ateliere: tabAteliere, piata: tabPiata, tehnica: tabTehnica, bani: tabBani, progres: tabProgres, istorie: tabIstorie, harta: tabHarta };
  let hartaIncarcata = false;
  function randeaza(fortat) {
    if (!J.S) return;
    antet(); meniuTaburi(); jurnal();
    const act = document.activeElement;
    const ocupat = act && $('continut').contains(act) && /INPUT|SELECT/.test(act.tagName);
    // harta nu se reîncarcă la fiecare lună
    if (UI.tab === 'harta' && hartaIncarcata && !fortat) { /* păstrează iframe */ }
    else if (fortat || !ocupat) {
      const y = window.scrollY;
      $('continut').innerHTML = TABF[UI.tab]();
      hartaIncarcata = UI.tab === 'harta';
      window.scrollTo(0, y);
    }
    if (J.S.inAsteptare.length && UI.ferDeschisa !== 'eveniment') ferEveniment();
    else if (!J.S.inAsteptare.length && UI.ferDeschisa === 'eveniment') inchide();
    if (J.S.terminat && !UI.ferDeschisa && !UI.finalVazut) { UI.finalVazut = true; ferFinal(); }
  }
  J.on('schimbare', () => {});

  function lunaUrmatoare() {
    if (!J.S || J.S.terminat || J.S.inAsteptare.length) return false;
    J.tura();
    if (J.S.luna === 0) J.salveaza();
    return true;
  }
  function pasAuto() {
    if (!UI.auto) return;
    if (!lunaUrmatoare()) { UI.auto = false; randeaza(); return; }
    randeaza();
    if (J.S.inAsteptare.length || J.S.terminat) { UI.auto = false; antet(); return; }
    UI.timer = setTimeout(pasAuto, +val('viteza') || 700);
  }

  // ================= ACȚIUNI =================
  const ACT = {
    tab: d => { UI.tab = d.t; hartaIncarcata = false; },
    zboara: d => { UI.zboaraLa(d.r); },
    seamana: d => J.culturi.seamana(+d.p, val('sem-' + d.p)),
    desfiinteaza: d => J.culturi.desfiinteaza(+d.p),
    imparte: d => { const r = J.teren.imparte(+d.p, num('imp-' + d.p)); return typeof r === 'string' ? r : null; },
    uneste: d => { const n = J.teren.uneste(+d.p); return n ? `Am unit ${n} parcele.` : 'Nu e nicio parcelă identică de unit (aceeași regiune, cultură și stadiu).'; },
    iriga: d => J.teren.iriga(+d.p),
    sera: d => J.teren.sera(+d.p),
    vindeParcela: d => J.teren.vinde(+d.p),
    renunta: d => J.teren.renuntaArenda(+d.p),
    cumparaPamant: () => J.teren.cumpara(UI.regiuneTeren, num('cmpHa')),
    arenda: () => J.teren.ia_in_arenda(UI.regiuneTeren, num('cmpHa')),
    angajeaza: () => J.familie.angajeaza(num('angN')),
    concediaza: () => J.familie.concediaza(num('angN')),
    cumparaAnimal: d => J.animale.cumpara(d.r, num('an-' + d.r)),
    vindeAnimal: d => J.animale.vinde(d.r, num('an-' + d.r)),
    grajd: () => J.animale.construiesteGrajd(),
    construieste: d => J.ateliere.construieste(d.t, UI.regiuneAtelier),
    imbunatateste: d => J.ateliere.imbunatateste(+d.id),
    demoleaza: d => J.ateliere.demoleaza(+d.id),
    piata: d => { UI.piata = d.m; },
    vinde: d => { const r = J.comert.vinde(d.b, UI.piata, num('v-' + d.b)); return typeof r === 'number' ? `Ai încasat ${lei(r)}.` : r; },
    vindeTot: d => { const r = J.comert.vinde(d.b, UI.piata, J.stoc(d.b)); return typeof r === 'number' ? `Ai încasat ${lei(r)}.` : r; },
    vindeSurplus: () => `Ai încasat ${lei(J.comert.vindeSurplus(UI.piata))}.`,
    cumparaBun: () => J.comert.cumpara(val('cbBun'), UI.piata, num('cbQ')),
    tehno: d => J.tehno.cumpara(d.u),
    depune: () => J.bani.depune(num('suma')),
    retrage: () => J.bani.retrage(num('suma')),
    imprumuta: () => J.bani.imprumuta(num('suma')),
    ramburseaza: () => J.bani.ramburseaza(num('suma')),
    aurCumpara: () => J.bani.cumparaAur(num('grame')),
    aurVinde: () => J.bani.vindeAur(num('grame')),
    investeste: () => J.bani.investeste(num('suma')),
    vindeActiuni: () => J.bani.vindeActiuni(num('suma')),
    alege: d => { J.istorie.alege(+d.i); UI.ferDeschisa = null; inchide(); },
    startJoc: () => { J.nouJoc({ numeFamilie: val('ngNume').trim() || 'Popescu', regiune: val('ngReg') }); UI.finalVazut = false; UI.tab = 'acasa'; inchide(); J.salveaza(); },
    continua: () => { if (J.incarca()) { inchide(); UI.finalVazut = J.S.terminat; } else return 'Salvarea nu se poate citi.'; },
    inchide: () => inchide(),
    ajutor: () => ferAjutor(),
    exporta: () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(J.S)], { type: 'application/json' }));
      a.download = `familia-${J.S.numeFamilie}-${J.S.an}.json`; a.click();
    },
    jocNou: () => { inchide(); UI.auto = false; ferJocNou(); },
    jocNouDirect: () => { inchide(); ferJocNou(); },
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (b.dataset.confirm && !b.classList.contains('confirmare')) {
      b.classList.add('confirmare'); b.dataset.text = b.textContent; b.textContent = 'Sigur?';
      setTimeout(() => { if (b.isConnected) { b.classList.remove('confirmare'); b.textContent = b.dataset.text; } }, 2500);
      return;
    }
    const fn = ACT[b.dataset.act];
    if (!fn) return;
    const r = fn(b.dataset, b);
    if (typeof r === 'string') notif(r);
    if (J.S && b.dataset.act !== 'zboara') randeaza(true);
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'fisierSalvare' && t.files[0]) {
      t.files[0].text().then(txt => {
        try { const s = JSON.parse(txt); if (s.versiune !== J.VERSIUNE) throw 0; J.S = s; UI.finalVazut = s.terminat; inchide(); randeaza(true); notif('Salvarea a fost încărcată.'); }
        catch (err) { notif('Fișierul nu e o salvare validă.'); }
      });
      return;
    }
    const k = t.dataset.change;
    if (!k) return;
    const S = J.S;
    if (k === 'rol') J.familie.seteazaRol(+t.dataset.id, t.value);
    if (k === 'setare') S.setari[t.dataset.k] = t.checked;
    if (k === 'regiuneTeren') UI.regiuneTeren = t.value;
    if (k === 'regiuneAtelier') UI.regiuneAtelier = t.value;
    if (k === 'taraExport') UI.taraExport = +t.value;
    if (k === 'activ') { const c = S.cladiri.find(x => x.id === +t.dataset.id); if (c) c.activ = t.checked; }
    if (k === 'auto') { const c = S.cladiri.find(x => x.id === +t.dataset.id); if (c) c.autoCumpara = t.checked; }
    t.blur();
    randeaza(true);
  });
  $('btnLuna').onclick = () => { lunaUrmatoare(); randeaza(); };
  $('btnAuto').onclick = () => { UI.auto = !UI.auto; antet(); if (UI.auto) pasAuto(); else clearTimeout(UI.timer); };
  $('btnSalveaza').onclick = () => notif(J.salveaza() ? 'Jocul a fost salvat.' : 'Nu s-a putut salva.');
  $('btnMeniu').onclick = () => ferMeniu();
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || /INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName) || !$('fereastra').classList.contains('ascuns')) return;
    e.preventDefault(); lunaUrmatoare(); randeaza();
  });
  window.addEventListener('beforeunload', () => { if (J.S && !J.S.terminat) J.salveaza(); });

  // pornire
  if (J.incarca()) { UI.finalVazut = J.S.terminat; randeaza(true); }
  else { J.nouJoc({}); randeaza(true); ferJocNou(); }
})();
