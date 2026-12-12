// comert/bunuri.js — bunurile jocului. pret = lei 1900 pe unitate, la oraș.
// cat: agri (urmează prețul real agricol), anim, proc (prelucrat), ind (industrial), mat (materie primă).
// adanc: cât absoarbe pe lună târgul din sat fără să scadă prețul mult. strica: se strică dacă nu se vinde.
(function () {
  'use strict';
  const J = globalThis.J;
  const B = [];
  const b = (id, nume, unit, pret, cat, adanc, extra) => B.push(Object.assign({ id, nume, unit, pret, cat, adanc }, extra || {}));

  // cereale și leguminoase (t)
  b('grau', 'Grâu', 't', 130, 'agri', 8); b('porumb', 'Porumb', 't', 90, 'agri', 10); b('orz', 'Orz', 't', 95, 'agri', 5);
  b('ovaz', 'Ovăz', 't', 100, 'agri', 5); b('secara', 'Secară', 't', 105, 'agri', 4); b('mei', 'Mei', 't', 100, 'agri', 2);
  b('hrisca', 'Hrișcă', 't', 140, 'agri', 1); b('orez', 'Orez', 't', 250, 'agri', 2); b('sorg', 'Sorg', 't', 85, 'agri', 2);
  b('fasole', 'Fasole', 't', 220, 'agri', 2); b('mazare', 'Mazăre', 't', 180, 'agri', 2); b('linte', 'Linte', 't', 250, 'agri', 1);
  b('naut', 'Năut', 't', 230, 'agri', 1); b('bob', 'Bob', 't', 140, 'agri', 1); b('soia', 'Soia', 't', 200, 'agri', 2);
  // tehnice
  b('cartof', 'Cartofi', 't', 30, 'agri', 10, { strica: 0.04 }); b('sfecla', 'Sfeclă de zahăr', 't', 18, 'agri', 10, { strica: 0.08 });
  b('floarea', 'Semințe de floarea-soarelui', 't', 200, 'agri', 3); b('rapita', 'Rapiță', 't', 210, 'agri', 2);
  b('in', 'In (fibră)', 't', 400, 'agri', 0.5); b('canepa', 'Cânepă (fibră)', 't', 350, 'agri', 0.5); b('bumbac', 'Bumbac', 't', 700, 'agri', 0.3);
  b('frunze_dud', 'Frunze de dud', 't', 15, 'agri', 2, { strica: 0.5 }); b('tutun', 'Tutun', 't', 600, 'agri', 0.5); b('hamei', 'Hamei', 't', 800, 'agri', 0.2);
  b('mac', 'Mac', 't', 600, 'agri', 0.3); b('mustar', 'Muștar', 't', 250, 'agri', 0.3); b('sofran', 'Șofran', 't', 100000, 'agri', 0.002);
  // fructe și legume (t)
  b('struguri', 'Struguri', 't', 80, 'agri', 3, { strica: 0.4 }); b('masline', 'Măsline', 't', 200, 'agri', 1, { strica: 0.1 });
  b('mere', 'Mere', 't', 60, 'agri', 4, { strica: 0.08 }); b('pere', 'Pere', 't', 70, 'agri', 2, { strica: 0.15 });
  b('prune', 'Prune', 't', 50, 'agri', 4, { strica: 0.3 }); b('cirese', 'Cireșe', 't', 120, 'agri', 1, { strica: 0.6 });
  b('caise', 'Caise', 't', 120, 'agri', 1, { strica: 0.5 }); b('piersici', 'Piersici', 't', 120, 'agri', 1, { strica: 0.5 });
  b('nuci', 'Nuci', 't', 300, 'agri', 1); b('alune', 'Alune', 't', 400, 'agri', 0.5); b('smochine', 'Smochine', 't', 200, 'agri', 0.5, { strica: 0.3 });
  b('portocale', 'Portocale', 't', 150, 'agri', 2, { strica: 0.15 }); b('lamai', 'Lămâi', 't', 180, 'agri', 1, { strica: 0.1 });
  b('ceapa', 'Ceapă', 't', 50, 'agri', 4, { strica: 0.03 }); b('usturoi', 'Usturoi', 't', 200, 'agri', 1, { strica: 0.03 });
  b('rosii', 'Roșii', 't', 60, 'agri', 3, { strica: 0.5 }); b('ardei', 'Ardei', 't', 80, 'agri', 2, { strica: 0.4 });
  b('castraveti', 'Castraveți', 't', 50, 'agri', 2, { strica: 0.5 }); b('pepene_galben', 'Pepeni galbeni', 't', 60, 'agri', 2, { strica: 0.4 });
  b('pepene_verde', 'Pepeni verzi', 't', 30, 'agri', 4, { strica: 0.3 }); b('dovleac', 'Dovleci', 't', 15, 'agri', 3, { strica: 0.05 });
  b('morcov', 'Morcovi', 't', 40, 'agri', 3, { strica: 0.05 }); b('capsuni', 'Căpșuni', 't', 250, 'agri', 0.5, { strica: 0.8 });
  b('zmeura', 'Zmeură', 't', 250, 'agri', 0.5, { strica: 0.8 });
  b('fan', 'Fân', 't', 20, 'agri', 10); b('busteni', 'Bușteni', 'm³', 8, 'mat', 20);
  // animale
  b('lapte', 'Lapte', 't', 300, 'anim', 2, { strica: 1 }); b('lana', 'Lână', 't', 1500, 'anim', 0.2); b('carne', 'Carne', 't', 700, 'anim', 1, { strica: 0.5 });
  b('oua', 'Ouă', 'mii', 100, 'anim', 1, { strica: 0.5 }); b('pene', 'Pene', 't', 3000, 'anim', 0.05); b('miere', 'Miere', 't', 1200, 'anim', 0.3);
  b('ceara', 'Ceară', 't', 3000, 'anim', 0.05); b('piei', 'Piei crude', 'buc', 3, 'anim', 20); b('gogosi', 'Gogoși de mătase', 't', 2000, 'anim', 0.1);
  b('gunoi', 'Gunoi de grajd', 't', 0, 'mat', 0, { intern: true }); b('peste', 'Pește', 't', 500, 'anim', 0.5, { strica: 0.7 });
  // prelucrate
  b('faina', 'Făină', 't', 210, 'proc', 4); b('tarate', 'Tărâțe', 't', 50, 'proc', 3); b('paine', 'Pâine', 't', 300, 'proc', 2, { strica: 0.9 });
  b('branza', 'Brânză', 't', 1800, 'proc', 0.5, { strica: 0.05 }); b('unt', 'Unt', 't', 2500, 'proc', 0.2, { strica: 0.2 });
  b('vin', 'Vin', 'hl', 15, 'proc', 30); b('tuica', 'Țuică', 'hl', 40, 'proc', 10); b('bere', 'Bere', 'hl', 12, 'proc', 40);
  b('ulei', 'Ulei', 't', 900, 'proc', 0.5); b('panza', 'Pânză', 'm', 0.4, 'proc', 400); b('fire', 'Fire de lână', 't', 2600, 'proc', 0.1);
  b('dimie', 'Dimie', 'm', 1.8, 'proc', 100); b('borangic', 'Borangic', 't', 30000, 'proc', 0.01); b('sfori', 'Sfori și saci', 't', 600, 'proc', 0.5);
  b('piele', 'Piele tăbăcită', 'buc', 8, 'proc', 20); b('incaltaminte', 'Încălțăminte', 'per.', 6, 'proc', 40);
  b('unelte', 'Unelte', 'buc', 4, 'ind', 30); b('butoaie', 'Butoaie și care', 'buc', 12, 'ind', 10); b('vase', 'Vase de lut', 'buc', 0.4, 'ind', 200);
  b('caramizi', 'Cărămizi', 'mii', 30, 'ind', 5); b('scanduri', 'Scânduri', 'm³', 25, 'ind', 10); b('zahar', 'Zahăr', 't', 600, 'proc', 1);
  b('hartie', 'Hârtie', 't', 500, 'ind', 0.5); b('titei', 'Țiței', 't', 40, 'mat', 5); b('petrol', 'Petrol lampant', 't', 90, 'ind', 3);
  b('benzina', 'Benzină', 't', 150, 'ind', 2); b('stofa', 'Stofă', 'm', 1.5, 'ind', 300); b('mezeluri', 'Mezeluri', 't', 1400, 'proc', 0.5, { strica: 0.2 });
  b('energie', 'Energie electrică', 'MWh', 6, 'ind', 50); b('legume_sera', 'Legume ecologice', 't', 200, 'proc', 1, { strica: 0.5 });
  // materii cumpărate
  b('lut', 'Lut', 't', 3, 'mat', 50); b('fier', 'Fier', 't', 150, 'mat', 2); b('carbune', 'Cărbune', 't', 20, 'mat', 20);

  J.date.bunuri = B;
  J.date.bun = Object.fromEntries(B.map(x => [x.id, x]));
})();
