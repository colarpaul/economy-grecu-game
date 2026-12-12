// ateliere/date.js — clădiri cu rețete intră → iese (pe lună, la nivelul 1).
// cost în lei 1900. munca: zile/lună ale familiei sau zilierilor. muncitori: angajați plătiți.
// variante: rețete alternative (prima posibilă se folosește). fabrica: contează pentru treapta Industriași.
// casnic: rămâne în familie și în comunism. combustibil: lei 1900/lună.
(function () {
  'use strict';
  const J = globalThis.J;
  const L = [];
  const a = (id, nume, cost, variante, o) => L.push(Object.assign({ id, nume, cost, variante, munca: 0, muncitori: 0, combustibil: 0, an: 1900, rang: 1 }, o));
  const v = (intra, iese) => ({ intra, iese });

  a('razboi', 'Război de țesut în casă', 25, [v({ in: 0.02 }, { panza: 45 }), v({ canepa: 0.02 }, { panza: 40 }), v({ lana: 0.015 }, { panza: 35 })], { munca: 10, casnic: true });
  a('darac', 'Darac și tors', 40, [v({ lana: 0.02 }, { fire: 0.017 })], { munca: 12, casnic: true });
  a('valtoare', 'Vâltoare și piuă', 150, [v({ fire: 0.02 }, { dimie: 40 })], { munca: 8 });
  a('viermi', 'Crescătorie de viermi de mătase', 50, [v({ frunze_dud: 0.6 }, { gogosi: 0.03 })], { munca: 10, casnic: true });
  a('borangic', 'Filatură de borangic', 300, [v({ gogosi: 0.03 }, { borangic: 0.0045 })], { munca: 10 });
  a('franghierie', 'Frânghierie', 120, [v({ canepa: 0.1 }, { sfori: 0.09 })], { munca: 8 });
  a('moara_apa', 'Moară de apă sau de vânt', 1500, [v({ grau: 6 }, { faina: 4.6, tarate: 1.2 }), v({ porumb: 6 }, { faina: 4.4, tarate: 1.4 }), v({ secara: 6 }, { faina: 4.4, tarate: 1.4 })], { munca: 15 });
  a('moara_abur', 'Moară cu aburi', 25000, [v({ grau: 60 }, { faina: 47, tarate: 12 }), v({ porumb: 60 }, { faina: 45, tarate: 14 })], { muncitori: 6, combustibil: 80, fabrica: true, rang: 3 });
  a('brutarie', 'Brutărie', 800, [v({ faina: 3 }, { paine: 3.9 })], { munca: 25 });
  a('lactarie', 'Stână și lăptărie', 200, [v({ lapte: 1 }, { branza: 0.2, unt: 0.02 })], { munca: 10, casnic: true });
  a('crama', 'Cramă', 500, [v({ struguri: 3 }, { vin: 20 })], { munca: 8 });
  a('povarna', 'Povarnă (țuică)', 250, [v({ prune: 3 }, { tuica: 6 }), v({ mere: 4 }, { tuica: 5 })], { munca: 6 });
  a('presa_ulei', 'Presă de ulei', 600, [v({ floarea: 1 }, { ulei: 0.38 }), v({ rapita: 1 }, { ulei: 0.38 }), v({ masline: 2 }, { ulei: 0.4 }), v({ in: 0.5 }, { ulei: 0.12 })], { munca: 6 });
  a('tabacarie', 'Tăbăcărie', 400, [v({ piei: 12 }, { piele: 12 })], { munca: 10 });
  a('cizmarie', 'Cizmărie', 200, [v({ piele: 4 }, { incaltaminte: 12 })], { munca: 14 });
  a('fierarie', 'Fierărie', 500, [v({ fier: 0.2, carbune: 0.3 }, { unelte: 22 })], { munca: 15 });
  a('rotarie', 'Rotărie și dulgherie', 300, [v({ busteni: 4 }, { butoaie: 9 })], { munca: 15 });
  a('olarie', 'Olărie', 150, [v({ lut: 2 }, { vase: 160 })], { munca: 15 });
  a('caramidarie', 'Cărămidărie', 2500, [v({ lut: 20, carbune: 4 }, { caramizi: 22 })], { munca: 20, muncitori: 3, rang: 2 });
  a('joagar', 'Joagăr (fierăstrău pe apă)', 1500, [v({ busteni: 30 }, { scanduri: 19 })], { munca: 12 });
  a('iaz', 'Iaz cu pești', 400, [v({ porumb: 0.05 }, { peste: 0.12 })], { munca: 4 });
  a('gater', 'Gater cu aburi', 30000, [v({ busteni: 300 }, { scanduri: 200 })], { muncitori: 12, combustibil: 60, fabrica: true, rang: 3 });
  a('bere', 'Fabrică de bere', 60000, [v({ orz: 20, hamei: 0.4 }, { bere: 1400 })], { muncitori: 25, combustibil: 150, fabrica: true, rang: 4 });
  a('zahar', 'Fabrică de zahăr', 300000, [v({ sfecla: 300 }, { zahar: 38 })], { muncitori: 60, combustibil: 1000, fabrica: true, rang: 4 });
  a('hartie', 'Fabrică de hârtie', 250000, [v({ busteni: 100 }, { hartie: 30 })], { muncitori: 50, combustibil: 900, fabrica: true, rang: 4 });
  a('sonde', 'Sonde de țiței', 150000, [v({}, { titei: 220 })], { muncitori: 30, combustibil: 300, fabrica: true, rang: 4 });
  a('rafinarie', 'Rafinărie', 200000, [v({ titei: 200 }, { petrol: 120, benzina: 35 })], { muncitori: 30, combustibil: 500, fabrica: true, rang: 4 });
  a('tesatorie', 'Țesătorie mecanică', 300000, [v({ fire: 3 }, { stofa: 9500 })], { muncitori: 80, combustibil: 800, fabrica: true, an: 1905, rang: 5 });
  a('abator', 'Abator și fabrică de mezeluri', 40000, [v({ carne: 3 }, { mezeluri: 2.6 })], { muncitori: 10, combustibil: 100, fabrica: true, an: 1920, rang: 3 });
  a('fabrica_lapte', 'Fabrică de lactate', 50000, [v({ lapte: 20 }, { branza: 4, unt: 0.5 })], { muncitori: 12, combustibil: 150, fabrica: true, an: 1925, rang: 3 });
  a('solar', 'Parc fotovoltaic', 20000, [v({}, { energie: 120 })], { muncitori: 1, fabrica: true, an: 2010, rang: 3 });
  a('ferma_verticala', 'Fermă verticală (scenariu fictiv)', 60000, [v({ energie: 30 }, { legume_sera: 25 })], { muncitori: 8, fabrica: true, an: 2027, rang: 3 });

  J.date.cladiri = L;
  J.date.cladire = Object.fromEntries(L.map(x => [x.id, x]));

  // ---- unelte și tehnică, în ordinea deblocării ----
  // efecte: randament (×), munca (×), tractiune (+ha/lună), transport (×), ateliere (×)
  const U = [
    { id: 'plug_lemn', nume: 'Plug de lemn', an: 1900, cost: 0, efect: {}, initial: true, desc: 'Ce are familia la început.' },
    { id: 'plug_fier', nume: 'Plug de fier', an: 1900, cost: 60, efect: { randament: 1.08 }, desc: 'Ară mai adânc: +8% recoltă.' },
    { id: 'grapa', nume: 'Grapă și tăvălug', an: 1900, cost: 40, efect: { randament: 1.04 }, desc: '+4% recoltă.' },
    { id: 'semanatoare', nume: 'Semănătoare', an: 1900, cost: 350, rang: 2, efect: { munca: 0.85, randament: 1.05 }, desc: '−15% muncă, +5% recoltă.' },
    { id: 'seceratoare', nume: 'Secerătoare mecanică', an: 1900, cost: 600, rang: 2, efect: { munca: 0.8 }, desc: '−20% muncă la câmp.' },
    { id: 'batoza', nume: 'Batoză cu aburi', an: 1900, cost: 4000, rang: 3, mare: true, efect: { munca: 0.75, randament: 1.03 }, desc: 'Treieră repede: −25% muncă.' },
    { id: 'tren', nume: 'Contract cu calea ferată', an: 1900, cost: 2000, rang: 3, efect: { transport: 0.55 }, desc: 'Transport mai ieftin spre orașe și porturi.' },
    { id: 'soiuri', nume: 'Soiuri ameliorate', an: 1925, cost: 1500, rang: 2, efect: { randament: 1.15 }, desc: '+15% recoltă.' },
    { id: 'tractor', nume: 'Tractor', an: 1925, cost: 2500, rang: 3, mare: true, efect: { tractiune: 60, munca: 0.75 }, desc: 'Ară 60 ha pe lună, −25% muncă.' },
    { id: 'camion', nume: 'Camion', an: 1930, cost: 1500, rang: 2, mare: true, efect: { transport: 0.7 }, desc: '−30% cost de transport.' },
    { id: 'ingrasaminte', nume: 'Îngrășăminte chimice', an: 1930, cost: 800, rang: 2, efect: { randament: 1.3 }, desc: '+30% recoltă; costă 8 lei (1900) pe ha la semănat.' },
    { id: 'combina', nume: 'Combină', an: 1950, cost: 4000, rang: 3, mare: true, cere: 'tractor', efect: { munca: 0.6, randament: 1.05 }, desc: '−40% muncă la recoltat.' },
    { id: 'hibride', nume: 'Soiuri hibride', an: 1960, cost: 1500, rang: 2, cere: 'soiuri', efect: { randament: 1.4 }, desc: '+40% recoltă; sămânța e mai scumpă.' },
    { id: 'calculator', nume: 'Contabilitate pe calculator', an: 1995, cost: 300, efect: { ateliere: 1.1 }, desc: '+10% producție în ateliere.' },
    { id: 'gps', nume: 'Agricultură cu GPS', an: 2010, cost: 3000, rang: 3, cere: 'tractor', efect: { munca: 0.85, randament: 1.08 }, desc: '−15% muncă, +8% recoltă.' },
    { id: 'drone', nume: 'Drone de monitorizare', an: 2018, cost: 2000, rang: 3, cere: 'gps', efect: { randament: 1.05, munca: 0.9 }, desc: '+5% recoltă, −10% muncă.' },
    { id: 'ia_agri', nume: 'Fermă autonomă cu IA (scenariu fictiv)', an: 2027, cost: 8000, rang: 3, cere: 'gps', efect: { munca: 0.5, randament: 1.1 }, desc: '−50% muncă, +10% recoltă.' },
  ];
  J.date.unelte = U;
  J.date.unealta = Object.fromEntries(U.map(x => [x.id, x]));
})();
