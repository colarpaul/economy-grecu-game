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

  // ---- tehnologii (nu se uzează): soiuri, îngrășăminte, contracte, informatică ----
  // efecte: randament (×), munca (×), transport (×), ateliere (×). cereEchip: [slot, epoca minimă].
  // Uneltele de câmp, căruțele și morile sunt utilaje cu uzură: vezi J.date.echipamente mai jos.
  const U = [
    { id: 'tren', nume: 'Contract cu calea ferată', an: 1900, cost: 2000, rang: 3, efect: { transport: 0.55 }, desc: 'Transport mai ieftin și mai rapid spre orașe și porturi.' },
    { id: 'soiuri', nume: 'Soiuri ameliorate', an: 1925, cost: 1500, rang: 2, efect: { randament: 1.15 }, desc: '+15% recoltă.' },
    { id: 'ingrasaminte', nume: 'Îngrășăminte chimice', an: 1930, cost: 800, rang: 2, efect: { randament: 1.3 }, desc: '+30% recoltă; costă 8 lei (1900) pe ha la semănat.' },
    { id: 'hibride', nume: 'Soiuri hibride', an: 1960, cost: 1500, rang: 2, cere: 'soiuri', efect: { randament: 1.4 }, desc: '+40% recoltă; sămânța e mai scumpă.' },
    { id: 'calculator', nume: 'Contabilitate pe calculator', an: 1995, cost: 300, efect: { ateliere: 1.1 }, desc: '+10% producție în ateliere.' },
    { id: 'gps', nume: 'Agricultură cu GPS', an: 2010, cost: 3000, rang: 3, cereEchip: ['camp', 3], efect: { munca: 0.85, randament: 1.08 }, desc: '−15% muncă, +8% recoltă. Cere tractor.' },
    { id: 'drone', nume: 'Drone de monitorizare', an: 2018, cost: 2000, rang: 3, cere: 'gps', efect: { randament: 1.05, munca: 0.9 }, desc: '+5% recoltă, −10% muncă.' },
    { id: 'ia_agri', nume: 'Fermă autonomă cu IA (scenariu fictiv)', an: 2027, cost: 8000, rang: 3, cere: 'gps', efect: { munca: 0.5, randament: 1.1 }, desc: '−50% muncă, +10% recoltă.' },
  ];
  // uneltele vechi din salvări, transformate în utilaje
  J.date.uneltaVeche = { plug_fier: ['camp', 'plug_otel'], grapa: null, plug_lemn: null, semanatoare: ['camp', 'plug_otel'], seceratoare: ['camp', 'plug_otel'], batoza: ['procesare', 'moara_cai'], tractor: ['camp', 'tractor_primar'], combina: ['camp', 'combina'], camion: ['transport', 'autocamion'] };

  // ---- utilaje pe epoci: câte unul pe slot (câmp, transport, procesare) ----
  // Epoca I tradițională, II atelaje, III mecanizare timpurie, IV agricultură modernă.
  // randament/munca/transport/ateliere: înmulțitori; tractiune: ha arate pe lună; kg: capacitatea de transport;
  // pierderiRecolta: % pierdut la cules; intretinere: lei 1900 pe lună (combustibil, piese); mare: se ia la colectivizare.
  J.date.echipamente = [
    { id: 'secera', slot: 'camp', ep: 1, nume: 'Seceră și coasă', an: 1900, cost: 0, initial: true, randament: 0.96, munca: 1, pierderi: 4, viteza: 1, desc: 'Lucru manual de bază; 4% din recoltă se pierde la cules.' },
    { id: 'plug_otel', slot: 'camp', ep: 2, nume: 'Plug de oțel și secerătoare trasă de cai', an: 1900, cost: 260, randament: 1.2, munca: 0.8, pierderi: 3.5, viteza: 1.25, intretinere: 0.3, desc: '+25% viteză și randament la hectar față de lucrul manual.' },
    { id: 'tractor_primar', slot: 'camp', ep: 3, nume: 'Tractor primar cu semănătoare', an: 1925, cost: 3000, rang: 3, mare: true, randament: 1.26, munca: 0.27, tractiune: 60, pierderi: 3.2, viteza: 3.75, intretinere: 8, desc: 'Lucrează de 3× mai repede decât atelajele; ară 60 ha pe lună.' },
    { id: 'combina', slot: 'camp', ep: 4, nume: 'Tractor modern și combină', an: 1960, cost: 7000, rang: 3, mare: true, randament: 1.33, munca: 0.15, tractiune: 150, pierderi: 2.5, viteza: 6.5, intretinere: 18, desc: 'Viteză maximă; pierderi la recoltat sub 3%; ară 150 ha pe lună.' },
    { id: 'roaba', slot: 'transport', ep: 1, nume: 'Roabă și samare', an: 1900, cost: 0, kg: 120, transport: 1.6, doarLocal: true, zile: 1.4, desc: '120 kg, doar la târgul din sat.' },
    { id: 'caruta', slot: 'transport', ep: 1, nume: 'Căruță simplă de lemn', an: 1900, cost: 30, initial: true, kg: 450, transport: 1, zile: 1, cereTractiune: true, desc: '450 kg, cu un cal sau doi boi, pe drumuri de pământ.' },
    { id: 'caruta_fier', slot: 'transport', ep: 2, nume: 'Căruță ranforsată cu osii de fier', an: 1900, cost: 120, kg: 1100, transport: 0.8, zile: 0.95, cereTractiune: true, intretinere: 0.1, desc: '1.100 kg; mai rezistentă pe drumuri proaste.' },
    { id: 'coviltir', slot: 'transport', ep: 2, nume: 'Car cu coviltir', an: 1900, cost: 250, kg: 1800, transport: 0.7, zile: 1, protejeaza: true, cereTractiune: true, intretinere: 0.15, desc: '1.800 kg; coviltirul apără marfa de ploaie.' },
    { id: 'remorca', slot: 'transport', ep: 3, nume: 'Remorcă agricolă grea', an: 1925, cost: 900, rang: 2, cereEchip: ['camp', 3], mare: true, kg: 3500, transport: 0.55, zile: 0.7, protejeaza: true, intretinere: 1, desc: '3.500 kg, trasă de tractor.' },
    { id: 'autocamion', slot: 'transport', ep: 3, nume: 'Autocamion ușor de marfă', an: 1930, cost: 1500, rang: 2, mare: true, kg: 4000, transport: 0.45, zile: 0.45, protejeaza: true, rapid: true, intretinere: 6, desc: '4.000 kg; acces rapid la piețele județene (piața orașului absoarbe mai mult).' },
    { id: 'tir', slot: 'transport', ep: 4, nume: 'Camion TIR / cisternă frigorifică', an: 1970, cost: 6000, rang: 3, mare: true, kg: 20000, transport: 0.3, zile: 0.35, protejeaza: true, rapid: true, frigorific: true, intretinere: 15, desc: '20.000 kg; transport european fără ca marfa să se altereze.' },
    { id: 'rasnita', slot: 'procesare', ep: 1, nume: 'Râșniță manuală', an: 1900, cost: 0, initial: true, ateliere: 1, pierderiHambar: 1, desc: 'Procesare lentă, de bază.' },
    { id: 'moara_cai', slot: 'procesare', ep: 2, nume: 'Moară și batoză acționate de cai', an: 1900, cost: 400, ateliere: 1.25, munca: 0.92, pierderiHambar: 1, intretinere: 0.3, desc: '+25% randament la produsele prelucrate în ateliere; treieratul cere mai puțină muncă.' },
    { id: 'moara_motor', slot: 'procesare', ep: 3, nume: 'Moară cu motor', an: 1925, cost: 2500, rang: 2, mare: true, ateliere: 1.4, munca: 0.88, pierderiHambar: 0.6, intretinere: 5, desc: 'Procesare rapidă în volum mediu: +40% în ateliere.' },
    { id: 'siloz', slot: 'procesare', ep: 4, nume: 'Silozuri și linie automatizată', an: 1965, cost: 8000, rang: 3, mare: true, ateliere: 1.5, munca: 0.85, pierderiHambar: 0, intretinere: 12, desc: 'Pierderi 0% în hambar; capacitate industrială: +50% în ateliere.' },
  ];
  J.date.echipament = Object.fromEntries(J.date.echipamente.map(x => [x.id, x]));
  J.date.EPOCI = ['', 'Epoca I · tradițională', 'Epoca II · atelaje', 'Epoca III · mecanizare timpurie', 'Epoca IV · agricultură modernă'];
  J.date.unelte = U;
  J.date.unealta = Object.fromEntries(U.map(x => [x.id, x]));
})();
