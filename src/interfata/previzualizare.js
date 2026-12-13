// interfata/previzualizare.js — panoul „Înainte → După” dinaintea oricărei îmbunătățiri.
// Face acțiunea pe o copie a stării, măsoară totul înainte și după, apoi pune copia deoparte:
// cifrele sunt exact cele pe care le va folosi jocul.
(function () {
  'use strict';
  const J = globalThis.J;
  const UI = J.ui;

  // ce măsurăm (pe starea curentă J.S)
  function masoara() {
    const S = J.S;
    const prod = {};
    let valProd = 0, haCult = 0;
    for (const p of S.parcele) {
      if (!p.cultura || p.inghetat) continue;
      const c = J.date.cultura[p.cultura];
      const q = J.culturi.estimare(p);
      prod[c.bun] = (prod[c.bun] || 0) + q;
      valProd += q * J.comert.pretBaza(c.bun);
      haCult += p.ha;
    }
    // ateliere: venit net estimat pe lună cu rețeta principală
    let profitAteliere = 0;
    const efBaza = J.tehno.multTehno('ateliere') * J.efect('ateliere') * J.trasaturi.mult('productieAtelier'), ep = J.echip.mult('ateliere');
    const iese = {};
    for (const c of S.cladiri) {
      if (c.inghetat) continue;
      const d = J.date.cladire[c.tip], v = d.variante[0], ef = efBaza * (d.fabrica ? Math.sqrt(ep) : ep);
      for (const [b, q] of Object.entries(v.iese)) iese[b] = (iese[b] || 0) + q * c.nivel * ef;
      profitAteliere += J.ateliere.profitVarianta(d, v, c.nivel) + Object.entries(v.iese).reduce((s, [b, q]) => s + J.comert.pret(b, 'oras', 'vinde') * q * c.nivel * (ef - 1), 0);
    }
    const oameni = S.familie.filter(m => J.trasaturi.activ(m) && m.rol !== 'scoala').length + S.angajati;
    const viteza = J.echip.item('camp').viteza * J.echip.eficienta('camp') + (1 - J.echip.eficienta('camp'));
    const pierderi = J.echip.item('camp').pierderi;
    const recurent = Object.keys(J.echip.SLOTURI).reduce((s, sl) => s + (S.echip[sl].defect ? 0 : J.echip.intretinereLuna(J.echip.item(sl))), 0)
      + S.parcele.filter(p => p.tip === 'arenda').reduce((s, p) => s + p.ha * J.teren.arendaHaAn(p.regiune) / 12, 0)
      + S.cladiri.reduce((s, c) => { const d = J.date.cladire[c.tip]; return s + (d.muncitori * J.familie.salariuAngajat() + J.nom(d.combustibil) * J.trasaturi.mult('intretinere')) * c.nivel; }, 0);
    return {
      prod, valProd, haCult, ha: J.teren.haTotal(), iese, profitAteliere,
      zileRecoltare: haCult ? Math.ceil(haCult * 8 / (viteza * Math.max(1, oameni))) + 2 : 0,
      pierderi, munca: J.tehno.munca(), randament: J.tehno.randament(),
      kg: J.echip.kg(), transportOras: J.comert.transport('grau', 'oras'), zileOras: J.lume.zileDrum('oras'),
      adapost: S.adapost, uvm: J.animale.uvm(), recurent,
      piete: J.comert.PIETE.filter(p => J.comert.deschisa(p.id)).map(p => p.nume),
      echipPosibile: J.date.echipamente.filter(e => !J.echip.poate(e)).map(e => e.nume),
      tehnoPosibile: J.date.unelte.filter(u => !J.tehno.are(u.id) && !J.tehno.poate(u)).map(u => u.nume),
      cladiriPosibile: J.date.cladiri.filter(d => !J.ateliere.poate(d)).map(d => d.nume),
      rang: S.rang, influenta: J.reputatie.calculeazaNivel(), avere: J.progres.avere(), prestigiu: S.prestigiu,
    };
  }

  // fă acțiunea pe o copie
  function simuleaza(fn) {
    const orig = J.S;
    const inainte = masoara();
    const copie = JSON.parse(JSON.stringify(orig));
    J.S = copie;
    let dupa = null, eroare = null, cost = 0;
    try {
      const b0 = copie.bani;
      const r = fn();
      if (typeof r === 'string') eroare = r;
      else { cost = b0 - copie.bani; dupa = masoara(); }
    } catch (e) { eroare = 'Nu se poate calcula: ' + e.message; }
    finally { J.S = orig; }
    return { inainte, dupa, eroare, cost };
  }

  const f = (n, z) => J.fmt(n, z);
  const lei = n => J.fmtBani(n);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const proc = (a, b) => (a > 1e-9 ? ` <span class="${b >= a ? 't-bine' : 't-rau'}">(${b >= a ? '+' : ''}${f((b / a - 1) * 100, 0)}%)</span>` : '');
  const kg = (q, b) => { const u = J.date.bun[b].unit; return u === 't' ? (q < 10 ? `${f(q * 1000, 0)} kg` : `${f(q, 1)} t`) : `${f(q, 1)} ${u}`; };

  function randuri(a, b) {
    const r = [];
    const rand = (eticheta, x, y, fmt, invers) => {
      if (Math.abs(x - y) < 0.005 * Math.max(Math.abs(x), Math.abs(y), 1e-9)) return;
      const bine = invers ? y < x : y > x;
      const p = x > 1e-9 && y >= 0 ? ` <span class="${bine ? 't-bine' : 't-rau'}">(${y >= x ? '+' : ''}${f((y / x - 1) * 100, 0)}%)</span>` : ` <span class="${bine ? 't-bine' : 't-rau'}">(${y >= x ? '+' : '−'}${fmt(Math.abs(y - x))})</span>`;
      r.push(`<tr><td>${eticheta}</td><td class="n">${fmt(x)}</td><td class="sageata">→</td><td class="n"><b>${fmt(y)}</b>${p}</td></tr>`);
    };
    const bunuri = new Set([...Object.keys(a.prod), ...Object.keys(b.prod)]);
    for (const x of bunuri) rand(`Producție pe an: ${J.date.bun[x].nume.toLowerCase()}`, a.prod[x] || 0, b.prod[x] || 0, q => kg(q, x));
    const iese = new Set([...Object.keys(a.iese), ...Object.keys(b.iese)]);
    for (const x of iese) rand(`Ateliere, pe lună: ${J.date.bun[x].nume.toLowerCase()}`, a.iese[x] || 0, b.iese[x] || 0, q => kg(q, x));
    rand('Pământ', a.ha, b.ha, q => `${f(q)} ha`);
    rand('Timp de recoltare', a.zileRecoltare, b.zileRecoltare, q => `${f(q, 0)} zile`, true);
    rand('Pierderi la cules', a.pierderi, b.pierderi, q => `${f(q, 1)}%`, true);
    rand('Recolte (tehnică)', a.randament, b.randament, q => `×${f(q, 2)}`);
    rand('Muncă la câmp', a.munca, b.munca, q => `×${f(q, 2)}`, true);
    rand('Capacitate de transport', a.kg, b.kg, q => `${f(q, 0)} kg`);
    rand('Transport la oraș (1 t grâu)', a.transportOras, b.transportOras, lei, true);
    rand('Drum până la oraș', a.zileOras, b.zileOras, q => `${f(q, 0)} zile`, true);
    rand('Locuri în grajd', a.adapost, b.adapost, q => f(q, 0));
    rand('Venit din recoltă, pe an', a.valProd, b.valProd, lei);
    rand('Profit ateliere, pe lună', a.profitAteliere, b.profitAteliere, lei);
    rand('Costuri recurente, pe lună', a.recurent, b.recurent, lei, true);
    rand('Prestigiu', a.prestigiu, b.prestigiu, q => f(q, 0));
    return r.join('');
  }
  function deblocari(a, b) {
    const nou = (x, y) => y.filter(v => !x.includes(v));
    const l = [];
    nou(a.piete, b.piete).forEach(p => l.push(`Piață nouă: ${p}`));
    nou(a.echipPosibile, b.echipPosibile).forEach(p => l.push(`Poți cumpăra: ${p}`));
    nou(a.tehnoPosibile, b.tehnoPosibile).forEach(p => l.push(`Tehnologie nouă: ${p}`));
    nou(a.cladiriPosibile, b.cladiriPosibile).forEach(p => l.push(`Poți construi: ${p}`));
    if (b.rang > a.rang) l.push(`Urci la treapta ${J.progres.TREPTE[b.rang - 1].nume}`);
    if (b.influenta > a.influenta) l.push(`Influența poate urca la ${J.reputatie.NIVELURI[b.influenta].nume}: ${J.reputatie.NIVELURI[b.influenta].deschide}`);
    return l;
  }

  // ---- ce înseamnă fiecare buton „…” ----
  const ACTIUNI = {
    cumparaPamant: d => ({ titlu: `Cumperi ${f(d.ha)} ha în ${J.teren.reg(UI.regiuneTeren).nume}`, fn: () => J.teren.cumpara(UI.regiuneTeren, d.ha), act: 'cumparaPamant' }),
    arenda: d => ({ titlu: `Iei în arendă ${f(d.ha)} ha în ${J.teren.reg(UI.regiuneTeren).nume}`, fn: () => J.teren.ia_in_arenda(UI.regiuneTeren, d.ha), act: 'arenda' }),
    iriga: d => ({ titlu: 'Irigații pe parcelă', fn: () => J.teren.iriga(+d.p), act: 'iriga' }),
    sera: d => ({ titlu: 'Seră pe parcelă', fn: () => J.teren.sera(+d.p), act: 'sera' }),
    grajd: () => ({ titlu: 'Grajd nou (+10 locuri)', fn: () => J.animale.construiesteGrajd(), act: 'grajd' }),
    construieste: d => ({ titlu: `Construiești: ${J.date.cladire[d.t].nume}`, fn: () => J.ateliere.construieste(d.t, UI.regiuneAtelier), act: 'construieste' }),
    imbunatateste: d => { const c = J.S.cladiri.find(x => x.id === +d.id); return { titlu: `${J.date.cladire[c.tip].nume}: nivelul ${c.nivel} → ${c.nivel + 1}`, fn: () => J.ateliere.imbunatateste(+d.id), act: 'imbunatateste' }; },
    echip: d => ({ titlu: `Utilaj nou: ${J.date.echipament[d.e].nume}`, fn: () => J.echip.cumpara(d.e), act: 'echip' }),
    tehno: d => ({ titlu: `Tehnologie: ${J.date.unealta[d.u].nume}`, fn: () => J.tehno.cumpara(d.u), act: 'tehno' }),
    repara: d => ({ titlu: `Reparație: ${J.echip.item(d.s).nume}`, fn: () => J.echip.repara(d.s), act: 'repara' }),
    comunitate: d => ({ titlu: J.reputatie.COMUNITATE.find(x => x.id === d.c).nume, fn: () => J.reputatie.investeste(d.c), act: 'comunitate' }),
    drum: d => ({ titlu: `Drum asfaltat spre ${d.o}`, fn: () => J.lume.construiesteDrum(d.o), act: 'drum' }),
  };

  UI.previzualizeaza = function (d) {
    const tip = d.tip;
    if (tip === 'cumparaPamant' || tip === 'arenda') d.ha = parseFloat(String((document.getElementById('cmpHa') || {}).value || '0').replace(',', '.')) || 0;
    const a = ACTIUNI[tip](d);
    const r = simuleaza(a.fn);
    const date = Object.assign({}, d, { act: a.act });
    UI.previzActiune = { date, fn: a.fn };
    if (r.eroare) {
      UI.fereastra(`<h2>${esc(a.titlu)}</h2><div class="sfat rosu">${esc(r.eroare)}</div><div class="rand"><button class="principal" data-act="inchide">Închide</button></div>`);
      return;
    }
    const tab = randuri(r.inainte, r.dupa);
    const deb = deblocari(r.inainte, r.dupa);
    const castigLuna = (r.dupa.valProd - r.inainte.valProd) / 12 + (r.dupa.profitAteliere - r.inainte.profitAteliere) - (r.dupa.recurent - r.inainte.recurent);
    const amortizare = r.cost > 0 && castigLuna > 0 ? r.cost / castigLuna : null;
    UI.fereastra(`<h2>${esc(a.titlu)}</h2>
      <div class="previz">
        <div class="previz-cost">Cost acum: <b>${lei(r.cost)}</b>${r.dupa.recurent > r.inainte.recurent + 1e-9 ? ` · costuri recurente noi: <b>${lei(r.dupa.recurent - r.inainte.recurent)}</b>/lună` : ''}</div>
        <table class="inainte-dupa"><tr><th></th><th class="n">Înainte</th><th></th><th class="n">După</th></tr>${tab || '<tr><td colspan="4" class="estompat">Nu se schimbă nimic măsurabil acum (efectul apare la sezonul următor sau la culturile viitoare).</td></tr>'}</table>
        ${deb.length ? `<h3>Se deblochează</h3><ul class="deblocari">${deb.map(x => `<li>🔓 ${esc(x)}</li>`).join('')}</ul>` : ''}
        <div class="previz-amortizare">${amortizare ? `Timp de amortizare estimat: <b>${amortizare < 24 ? f(amortizare, 0) + ' luni' : f(amortizare / 12, 1) + ' ani'}</b> <span class="estompat mic-text">(câștig ~${lei(castigLuna)}/lună la prețurile de azi)</span>` : r.cost > 0 ? '<span class="estompat">Câștigul nu se poate estima în bani (capacitate, siguranță sau prestigiu).</span>' : ''}</div>
      </div>
      <div class="rand"><button class="principal" data-act="confirmaPreviz">Confirmă</button><button data-act="inchide">Renunță</button></div>`);
  };
  UI.confirmaPreviz = function () {
    const p = UI.previzActiune;
    if (!p) return;
    UI.previzActiune = null;
    return p.fn();
  };
  UI.simuleaza = simuleaza;
})();
