// comert/transport.js — marfa trimisă la oraș, în port, la export sau la bursă pleacă pe drum.
// Se vede pe harta vie; la port, export și bursă banii vin la sosire. Pe drum se pot întâmpla lucruri.
(function () {
  'use strict';
  const J = globalThis.J;

  const TR = (J.transport = {
    lista: () => J.S.transporturi,
    // contopește marfa trimisă în aceeași lună spre același loc
    trimite(o) {
      const S = J.S;
      const la = o.la || J.lume.destinatie(o.piata);
      const vehicul = J.echip.efectiv('transport').id;
      let t = S.transporturi.find(x => x.la === la && x.piata === o.piata && x.zileMerse === 0 && !x.contract && !o.contract && x.platit === (o.plata <= 0));
      if (!t) {
        t = { id: S.urmTransport++, de: S.regiuneAcasa, la, piata: o.piata, marfa: {}, plata: 0, valoare: 0, zileMerse: 0, zileTotal: J.lume.zileDrum(o.piata), vehicul, evenimente: [], platit: o.plata <= 0, contract: o.contract || null, client: o.client || null };
        S.transporturi.push(t);
        if (S.transporturi.length > 40) S.transporturi.shift();
      }
      t.marfa[o.bun] = (t.marfa[o.bun] || 0) + o.q;
      t.plata += Math.max(0, o.plata);
      t.valoare += o.valoare || o.plata;
      t.text = Object.entries(t.marfa).map(([b, q]) => `${J.fmt(q)} ${J.date.bun[b].unit} ${J.date.bun[b].nume.toLowerCase()}`).join(', ');
      return t;
    },
    peDrum: () => J.S.transporturi.filter(t => t.zileMerse < t.zileTotal),
    deIncasat: () => J.S.transporturi.reduce((s, t) => s + (t.platit ? 0 : t.plata), 0),
    tone: t => Object.entries(t.marfa).reduce((s, [b, q]) => s + q * J.comert.greutate(b), 0),
  });

  // întâmplări pe drum (o dată pe transport)
  function intamplari(S, t) {
    const drum = J.lume.nivelDrum(), ev = [];
    let k = 1;
    const perisabil = Object.keys(t.marfa).some(b => J.date.bun[b].strica);
    if (drum <= 1 && J.sansa(0.18)) { t.zileTotal += 4; ev.push('Noroi pe drumul de pământ: căruța a întârziat 4 zile.'); const st = S.echip.transport; st.stare = Math.max(0, st.stare - 2); }
    if ((t.piata === 'export' || t.piata === 'bursa') && J.sansa(0.6)) {
      const taxa = S.onestitate < -40 ? 0.08 : 0.03;
      k *= 1 - taxa; ev.push(`Control vamal la graniță: taxă de ${Math.round(taxa * 100)}%.`);
    }
    if (J.sansa(0.1)) { k *= 1.05; ev.push('Un negustor întâlnit pe drum a plătit mai bine pentru o parte din marfă (+5%).'); }
    if (perisabil && !J.echip.frigorific() && J.sansa(J.echip.protejeaza() ? 0.05 : 0.25)) { k *= 0.9; ev.push('Ploaie pe drum: o parte din marfă s-a udat (−10%).'); }
    if (J.sansa(0.03) && S.prestigiu < 50) { k *= 0.85; ev.push('Hoții de drumul mare au furat din căruță (−15%).'); }
    t.evenimente = ev;
    t.k = k;
  }

  J.inregistreaza({
    id: 'transport', ordine: 62,
    init(S) { S.transporturi = []; S.urmTransport = 1; },
    migreaza(S) { if (!S.transporturi) { S.transporturi = []; S.urmTransport = 1; } },
    lunar(S) {
      for (const t of S.transporturi) {
        if (t.zileMerse >= t.zileTotal) { t.zileMerse += 30; continue; }
        if (!t.evenimente.length && t.k === undefined) intamplari(S, t);
        t.zileMerse += 30;
        if (t.zileMerse < t.zileTotal) continue;
        // a ajuns
        J.lume.primeste(t.la, TR.tone(t));
        if (!t.platit) {
          const suma = t.plata * (t.k || 1);
          J.venit(t.contract ? 'Contracte livrate' : 'Vânzări (transporturi sosite)', suma);
          t.platit = true;
          t.incasat = suma;
          J.log(`Marfa a ajuns la ${t.la} (${t.text}). Ai încasat ${J.fmtBani(suma)}.${t.evenimente.length ? ' ' + t.evenimente.join(' ') : ''}`, 'bine');
        } else if (t.k && t.k !== 1 && t.evenimente.length) {
          // vânzare plătită deja: întâmplările de pe drum se socotesc la sosire
          const d = t.valoare * (t.k - 1);
          if (d > 0) J.venit('Vânzări (transporturi sosite)', d); else J.cheltuie('Pagube pe drum', -d);
          J.log(`Pe drumul spre ${t.la}: ${t.evenimente.join(' ')}`, d >= 0 ? 'bine' : 'rau');
        }
      }
      // cele sosite rămân o lună pe hartă, apoi dispar
      S.transporturi = S.transporturi.filter(t => t.zileMerse < t.zileTotal + 30);
    },
  });
})();
