// culturi/date.js — lista culturilor. O cultură nouă = un rând nou.
// °C și apa (mm pe sezon) = intervalele optime FAO EcoCrop din cercetare.
// randament: t/ha în condiții bune, cu tehnica din 1900. munca: zile/ha/an.
// samanta: lei 1900/ha (anuale) sau plantare: lei 1900/ha (perene).
// semanat: luni (0 = ianuarie); luni: câte luni până la recoltă.
// perena: { ani până la rod, recolta: [luni], viata: ani }; ger: cea mai joasă temperatură medie de ianuarie suportată.
(function () {
  'use strict';
  const J = globalThis.J;
  const R = [];
  function c(id, nume, bun, t1, t2, a1, a2, zile, unde, randament, munca, samanta, extra) {
    R.push(Object.assign({ id, nume, bun, tmin: t1, tmax: t2, apaMin: a1, apaMax: a2, zile, unde, randament, munca, samanta, an: 1900, cat: 'camp' }, extra));
  }
  const P = (ani, recolta, viata, plantare, extra) => Object.assign({ perena: { ani, recolta, viata }, plantare, cat: 'pomi' }, extra || {});
  const A = (semanat, luni, extra) => Object.assign({ semanat, luni }, extra || {});
  const LEG = { cat: 'legume' };

  // ---- cereale ----
  c('grau', 'Grâu', 'grau', 15, 23, 750, 900, '90–250', 'Câmpia Română, Ucraina, Franța', 1.2, 25, 18, A([8, 9], 10));
  c('porumb', 'Porumb', 'porumb', 18, 33, 600, 1200, '65–365', 'România, Ungaria, nordul Italiei', 1.2, 35, 8, A([3, 4], 6));
  c('orz', 'Orz', 'orz', 15, 20, 500, 1000, '90–240', 'Aproape toată Europa', 1.1, 22, 14, A([8, 9], 9));
  c('ovaz', 'Ovăz', 'ovaz', 16, 20, 600, 1000, '110–270', 'Nord și zone răcoroase', 1.0, 22, 12, A([2, 3], 5));
  c('secara', 'Secară', 'secara', 15, 20, 600, 1000, '110–270', 'Polonia, Germania, zone de munte', 1.0, 22, 14, A([8, 9], 10));
  c('mei', 'Mei', 'mei', 20, 32, 500, 750, '55–280', 'Stepa uscată', 0.8, 25, 4, A([4, 5], 4));
  c('hrisca', 'Hrișcă', 'hrisca', 17, 27, 700, 1000, '55–85', 'Polonia, Rusia, Bretania', 0.8, 22, 8, A([4, 5, 6], 3));
  c('orez', 'Orez', 'orez', 20, 30, 1500, 2000, '80–180', 'Valea Padului, Spania, lunci irigate', 2.5, 90, 20, A([3, 4], 6));
  c('sorg', 'Sorg', 'sorg', 27, 35, 500, 1000, '90–300', 'Sud cald și uscat', 1.2, 28, 5, A([3, 4], 6));
  // ---- leguminoase ----
  c('fasole', 'Fasole', 'fasole', 16, 25, 500, 2000, '50–270', 'România, Balcani', 0.7, 45, 20, A([3, 4], 5, { leguminoasa: true }));
  c('mazare', 'Mazăre', 'mazare', 10, 24, 800, 1200, '60–140', 'Europa temperată', 0.9, 30, 20, A([2, 3], 4, { leguminoasa: true }));
  c('linte', 'Linte', 'linte', 15, 29, 600, 1000, '70–240', 'Sud și sud-est', 0.7, 35, 18, A([2, 3], 5, { leguminoasa: true }));
  c('naut', 'Năut', 'naut', 15, 29, 600, 1000, '90–180', 'Mediterana', 0.8, 35, 20, A([2, 3], 5, { leguminoasa: true }));
  c('bob', 'Bob', 'bob', 18, 28, 650, 1000, '100–150', 'Europa temperată', 1.2, 30, 20, A([2, 3], 5, { leguminoasa: true }));
  c('soia', 'Soia', 'soia', 20, 33, 600, 1500, '75–180', 'Sud-estul Europei', 1.0, 30, 20, A([3, 4], 6, { leguminoasa: true, an: 1930 }));
  // ---- tuberculi, industriale ----
  c('cartof', 'Cartof', 'cartof', 15, 25, 500, 800, '90–160', 'Nord, centru, depresiuni', 8, 60, 60, A([2, 3], 6));
  c('sfecla', 'Sfeclă de zahăr', 'sfecla', 15, 25, 600, 800, '160–240', 'Germania, Franța, Transilvania', 18, 70, 15, A([2, 3], 8));
  c('floarea', 'Floarea-soarelui', 'floarea', 17, 34, 600, 1000, '70–200', 'Ucraina, România, Spania', 0.8, 25, 6, A([3], 6));
  c('rapita', 'Rapiță', 'rapita', 15, 25, 500, 1000, '85–340', 'Centru și nord-vest', 1.0, 22, 6, A([7, 8], 11));
  c('in', 'In', 'in', 16, 24, 500, 800, '80–180', 'Țările baltice, Belgia, dealuri', 0.5, 70, 15, A([2, 3], 5));
  c('canepa', 'Cânepă', 'canepa', 15, 28, 600, 1200, '90–170', 'Lunci de râu', 0.6, 60, 12, A([3, 4], 5));
  c('bumbac', 'Bumbac', 'bumbac', 22, 36, 750, 1200, '150–200', 'Grecia, Spania, Turcia', 0.5, 120, 15, A([3, 4], 7));
  c('tutun', 'Tutun', 'tutun', 15, 30, 500, 750, '70–150', 'Balcani', 1.0, 200, 20, A([4], 5));
  c('mac', 'Mac', 'mac', 15, 24, 800, 1200, '135–210', 'Centru și est', 0.6, 40, 6, A([2, 3], 5));
  c('mustar', 'Muștar', 'mustar', 10, 25, 700, 1100, '110–180', 'Europa temperată', 0.8, 25, 6, A([2, 3], 4));
  // ---- legume ----
  c('ceapa', 'Ceapă', 'ceapa', 12, 25, 350, 600, '85–175', 'Peste tot', 12, 150, 40, A([2, 3], 5, LEG));
  c('usturoi', 'Usturoi', 'usturoi', 18, 30, 750, 1600, '90–120', 'Europa temperată', 5, 150, 80, A([9], 9, LEG));
  c('rosii', 'Roșii', 'rosii', 20, 27, 600, 1300, '70–150', 'Sud și grădini', 15, 200, 30, A([4], 4, LEG));
  c('ardei', 'Ardei', 'ardei', 17, 30, 600, 1250, '60–180', 'Balcani, Ungaria, Spania', 10, 200, 30, A([4], 5, LEG));
  c('castraveti', 'Castraveți', 'castraveti', 18, 32, 1000, 1200, '40–180', 'Grădini irigate', 15, 180, 20, A([4], 3, LEG));
  c('pepene_galben', 'Pepene galben', 'pepene_galben', 18, 30, 1000, 1300, '50–120', 'Sud', 12, 120, 15, A([4], 4, LEG));
  c('pepene_verde', 'Pepene verde', 'pepene_verde', 20, 35, 500, 700, 'scurt', 'Sudul României, Mediterana', 18, 100, 12, A([4], 4, LEG));
  c('dovleac', 'Dovleac', 'dovleac', 17, 30, 600, 1500, '40–100', 'Peste tot, printre porumb', 15, 60, 8, A([4], 5, LEG));
  c('morcov', 'Morcov', 'morcov', 15, 24, 600, 1200, '40–150', 'Peste tot', 15, 150, 20, A([2, 3], 5, LEG));
  // ---- furaje ----
  c('lucerna', 'Lucernă', 'fan', 21, 27, 600, 1200, '100–210', 'Furaj, câmpie', 6, 20, 0, P(1, [4, 5, 7], 5, 25, { cat: 'furaj', leguminoasa: true }));
  c('trifoi', 'Trifoi', 'fan', 18, 25, 700, 1200, '120–300', 'Furaj, zone umede', 5, 20, 0, P(1, [4, 6], 3, 20, { cat: 'furaj', leguminoasa: true }));
  c('faneata', 'Fâneață naturală', 'fan', 10, 24, 500, 1200, 'tot anul', 'Peste tot', 2.2, 8, 0, P(0, [5], 200, 5, { cat: 'furaj' }));
  c('padure', 'Pădure (lemn)', 'busteni', 6, 22, 500, 1500, 'ani', 'Dealuri și munte', 3, 6, 0, P(0, [10], 500, 30, { cat: 'furaj' }));
  // ---- vie și pomi ----
  c('dud', 'Dud (pentru mătase)', 'frunze_dud', 20, 28, 700, 2500, '180–330', 'Italia, sudul Franței, România', 5, 40, 0, P(3, [4, 5], 40, 120, { ger: -15 }));
  c('hamei', 'Hamei', 'hamei', 15, 19, 400, 700, '150–210', 'Boemia, Bavaria, Anglia', 1.0, 150, 0, P(2, [8], 20, 300, { ger: -25 }));
  c('vita', 'Viță-de-vie', 'struguri', 18, 30, 700, 850, '160–270', 'Dealuri din sud și centru', 5, 120, 0, P(3, [8], 40, 300, { ger: -15 }));
  c('maslin', 'Măslin', 'masline', 20, 34, 400, 700, 'tot anul', 'Coasta Mediteranei', 2, 50, 0, P(6, [10], 100, 200, { ger: -5 }));
  c('mar', 'Măr', 'mere', 14, 27, 700, 2500, '180–320', 'Dealuri temperate', 8, 60, 0, P(5, [8], 40, 150, { ger: -25 }));
  c('par', 'Păr', 'pere', 20, 35, 600, 900, '180–270', 'Europa temperată', 7, 60, 0, P(5, [7], 40, 150, { ger: -22 }));
  c('prun', 'Prun', 'prune', 18, 33, 900, 1500, '180–210', 'Subcarpați, Balcani', 6, 50, 0, P(4, [7], 35, 120, { ger: -25 }));
  c('cires', 'Cireș', 'cirese', 18, 28, 500, 900, '180–240', 'Europa temperată', 5, 80, 0, P(4, [5], 30, 150, { ger: -20 }));
  c('cais', 'Cais', 'caise', 14, 35, 900, 1300, '180–240', 'Sud, Ungaria', 5, 70, 0, P(4, [6], 25, 150, { ger: -15 }));
  c('piersic', 'Piersic', 'piersici', 20, 33, 900, 1100, '240–270', 'Sud', 6, 80, 0, P(3, [7], 20, 160, { ger: -12 }));
  c('nuc', 'Nuc', 'nuci', 15, 30, 800, 1700, '150–180', 'Dealuri', 2, 25, 0, P(8, [8], 80, 100, { ger: -20 }));
  c('alun', 'Alun', 'alune', 10, 24, 900, 1100, '150–210', 'Turcia, Italia', 1.2, 40, 0, P(4, [7], 40, 120, { ger: -20 }));
  c('smochin', 'Smochin', 'smochine', 16, 26, 700, 1500, '120–300', 'Mediterana', 4, 60, 0, P(3, [7], 40, 150, { ger: -4 }));
  c('portocal', 'Portocal', 'portocale', 20, 30, 1200, 2000, '180–365', 'Spania, Italia, irigat', 15, 90, 0, P(4, [11], 50, 300, { ger: 3 }));
  c('lamai', 'Lămâi', 'lamai', 15, 28, 1000, 2300, '210–365', 'Sicilia, sudul Spaniei', 15, 90, 0, P(4, [11], 50, 300, { ger: 4 }));
  c('capsun', 'Căpșun', 'capsuni', 11, 24, 600, 900, '180–270', 'Europa temperată', 5, 200, 0, P(1, [4], 4, 150, { cat: 'legume', ger: -20 }));
  c('zmeur', 'Zmeur', 'zmeura', 17, 23, 800, 1200, '120–180', 'Munte și deal', 4, 150, 0, P(1, [6], 10, 150, { cat: 'legume', ger: -25 }));
  c('sofran', 'Șofran', 'sofran', 7, 19, 800, 900, '180–210', 'Spania', 0.008, 400, 0, P(1, [9], 6, 400, { cat: 'legume', ger: -15 }));

  J.date.culturi = R;
  J.date.cultura = Object.fromEntries(R.map(x => [x.id, x]));
})();
