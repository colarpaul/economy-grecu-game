// istorie/date.js — evenimente pe ani (luna: 0 = ianuarie). Un eveniment nou = un obiect nou.
// efect(S) poate întoarce un text cu ce s-a întâmplat familiei. optiuni: alegeri pentru jucător.
(function () {
  'use strict';
  const J = globalThis.J;
  const H = () => J.istorie;
  const reg = () => J.date.regiune[J.S.regiuneAcasa];

  J.date.evenimente = [
    {
      id: 'seceta1904', an: 1904, luna: 3, titlu: 'Seceta din 1904',
      text: 'Primăvara nu plouă deloc. Recoltele de anul acesta vor fi mult mai slabe, iar prețurile grânelor cresc.',
      efect() { J.adaugaEfect('randament', 0.55, 6); J.adaugaEfect('pret_agri', 1.2, 10); },
    },
    {
      id: 'rascoala1907', an: 1907, luna: 2, titlu: 'Răscoala țăranilor din 1907',
      text: S => J.teren.haArenda() >= 20 || S.rang >= 3
        ? 'Țăranii se ridică împotriva arendașilor și a moșierilor. Conacele ard. Ești și tu arendaș: ce faci?'
        : 'Țăranii din toată țara se ridică împotriva arendașilor. Armata înăbușă răscoala: mii de morți. Satul tău e în fierbere.',
      optiuni: [
        { text: 'Scad dijmele și arenda pentru țărani', nota: 'Costă bani, dar ești în siguranță', efect(S) {
          if (J.teren.haArenda() < 20 && S.rang < 3) return 'Familia stă deoparte și trece cu bine prin răscoală.';
          const c = Math.max(S.bani * 0.1, 0); J.cheltuie('Răscoală', c);
          return `Ai cedat ${J.fmtBani(c)} țăranilor. Sătenii te cruță.`;
        } },
        { text: 'Nu cedez nimic', nota: 'Risc mare dacă ești arendaș', efect(S) {
          if (J.teren.haArenda() < 20 && S.rang < 3) return 'Familia nu se amestecă. Răscoala trece.';
          if (J.sansa(0.55)) {
            for (const b of Object.keys(S.stoc)) J.scoateStoc(b, J.stoc(b) * 0.7);
            S.cladiri.forEach(c => { c.oprit = 6; });
            return 'Răsculații au ars hambarele și atelierele. Ai pierdut 70% din stocuri, iar atelierele stau 6 luni.';
          }
          return 'Ai scăpat de data aceasta, fără pagube.';
        } },
      ],
    },
    {
      id: 'razboi1914', an: 1914, luna: 7, titlu: 'Începe Primul Război Mondial',
      text: 'Europa intră în război. România rămâne neutră deocamdată. Leul iese din etalonul aur, iar statele în război cumpără grâne scumpe.',
      efect() { J.adaugaEfect('pret_agri', 1.3, 24); },
    },
    {
      id: 'intrare1916', an: 1916, luna: 7, titlu: 'România intră în război',
      text: 'Bărbații între 20 și 45 de ani sunt mobilizați. Gospodăria rămâne pe mâna femeilor, a copiilor și a bătrânilor.',
      efect() { const n = H().mobilizeaza(true); return n ? `${n} bărbați din familie au plecat pe front.` : 'Nimeni din familie nu e mobilizat.'; },
    },
    {
      id: 'ocupatie1916', an: 1916, luna: 11, titlu: 'Ocupația și refugiul',
      text: 'Bucureștiul cade. Sudul țării e ocupat de Puterile Centrale, care rechiziționează vite și grâne. Moldova primește refugiații și tifosul.',
      efect() {
        if (reg().sud) { H().rechizitie(0.4, 0.5); return 'Ocupanții au luat 40% din vite și jumătate din grâne.'; }
        J.adaugaEfect('mortalitate', 2.5, 8); return 'Tifosul bântuie prin Moldova.';
      },
    },
    { id: 'gripa1918', an: 1918, luna: 9, titlu: 'Gripa spaniolă', text: 'O gripă ucigătoare se răspândește în toată Europa.', efect() { J.adaugaEfect('mortalitate', 2, 5); } },
    {
      id: 'armistitiu1918', an: 1918, luna: 10, titlu: 'Sfârșitul războiului',
      text: 'Armistițiul e semnat. Soldații se întorc acasă.',
      efect() { const n = H().mobilizeaza(false); return n ? `${n} bărbați s-au întors acasă.` : ''; },
    },
    { id: 'unire1918', an: 1918, luna: 11, titlu: 'Marea Unire', text: 'Transilvania, Banatul, Bucovina și Basarabia se unesc cu România. Pentru gospodarii de treapta a doua se deschid pământuri noi.' },
    {
      id: 'reforma1921', an: 1921, luna: 6, titlu: 'Reforma agrară din 1921',
      text: 'Statul expropriază circa 5,8 milioane de hectare de la marii proprietari și le împarte țăranilor. Proprietățile mai mari de 100 ha se micșorează, cu despăgubiri mici.',
      efect(S) {
        const luat = H().expropriere(100, 0.2);
        let t = luat > 0 ? `Ți s-au expropriat ${J.fmt(luat)} ha, cu despăgubiri de 20%.` : '';
        if (J.teren.haProprii(true) < 5) { J.teren.nouaParcela(S.regiuneAcasa, 2, 'proprietate', { nume: 'Lot de împroprietărire' }); t += ' Familia a primit 2 ha la împroprietărire.'; }
        return t.trim();
      },
    },
    { id: 'crah1929', an: 1929, luna: 9, titlu: 'Marea Criză', text: 'Bursa de la New York se prăbușește. În anii următori, prețurile agricole scad cu 60–70%. Cine are datorii riscă falimentul.', efect() { J.adaugaEfect('bursa', 0.92, 18); } },
    {
      id: 'conversiune1934', an: 1934, luna: 3, titlu: 'Conversiunea datoriilor agricole',
      text: 'Legea conversiunii reduce la jumătate datoriile agricultorilor.',
      cond: S => S.datorie > 0, efect(S) { const d = S.datorie / 2; S.datorie -= d; return `Datoria ta a scăzut cu ${J.fmtBani(d)}.`; },
    },
    {
      id: 'cedari1940', an: 1940, luna: 5, titlu: 'Pierderea Basarabiei',
      text: 'Uniunea Sovietică ocupă Basarabia și nordul Bucovinei. În toamnă se pierd și nordul Transilvaniei și Cadrilaterul.',
      efect() { const ha = H().pierdeRegiune('basarabia'); return ha ? `Ai pierdut ${J.fmt(ha)} ha în Basarabia.` : ''; },
    },
    {
      id: 'razboi1941', an: 1941, luna: 5, titlu: 'România intră în al Doilea Război Mondial',
      text: 'Bărbații sunt din nou mobilizați. Statul rechiziționează animale și grâne pentru armată.',
      efect() { const n = H().mobilizeaza(true); H().rechizitie(0.15, 0.2); J.adaugaEfect('pret', 1.4, 48); return n ? `${n} bărbați din familie au plecat pe front.` : ''; },
    },
    {
      id: 'bombardament1944', an: 1944, luna: 3, titlu: 'Bombardamentele aliate',
      text: 'Avioanele americane bombardează Bucureștiul și rafinăriile de la Ploiești.',
      efect(S) {
        let n = 0;
        S.cladiri.forEach(c => { if (['rafinarie', 'sonde'].includes(c.tip) || (J.date.cladire[c.tip].fabrica && J.sansa(0.3))) { c.oprit = 6; n++; } });
        return n ? `${n} clădiri ale tale au fost avariate și stau 6 luni.` : '';
      },
    },
    {
      id: 'august1944', an: 1944, luna: 8, titlu: 'Armata Roșie în România',
      text: 'România trece de partea Aliaților. Trupele sovietice rechiziționează vite, cai și grâne.',
      efect() { H().rechizitie(0.3, 0.3); return 'S-au luat 30% din animale și din grâne.'; },
    },
    {
      id: 'reforma1945', an: 1945, luna: 2, titlu: 'Reforma agrară din 1945',
      text: 'Noul guvern ia fără despăgubire pământul care depășește 50 ha.',
      efect() { const luat = H().expropriere(50, 0); return luat > 0 ? `Ai pierdut ${J.fmt(luat)} ha.` : 'Familia nu pierde nimic.'; },
    },
    { id: 'pace1945', an: 1945, luna: 4, titlu: 'Sfârșitul războiului în Europa', text: 'Germania capitulează. Soldații care au supraviețuit se întorc.', efect() { H().mobilizeaza(false); } },
    {
      id: 'foamete1946', an: 1946, luna: 5, titlu: 'Seceta și foametea din 1946–1947',
      text: 'O secetă cumplită lovește mai ales Moldova. Oamenii mor de foame.',
      efect(S) { J.adaugaEfect('randament', 0.4, 14); J.adaugaEfect('mortalitate', S.regiuneAcasa === 'moldova' ? 2.5 : 1.4, 12); J.adaugaEfect('pret_agri', 1.5, 14); },
    },
    {
      id: 'stabilizare1947', an: 1947, luna: 7, titlu: 'Stabilizarea monetară din 1947',
      text: S => 'Din 15 august, 20.000 de lei vechi devin 1 leu nou. Schimbul are limite, așa că o mare parte din economii se pierde.' + (S.aur > 0 ? ` Aurul trebuie predat la Banca Națională. Familia are ${J.fmt(S.aur)} g de aur.` : ''),
      optiuni: [
        { text: 'Predau aurul (dacă am) și schimb banii', nota: 'Primești jumătate din valoarea aurului', efect(S) { const g = S.aur; S.aur = 0; schimb1947(S); if (g > 0) J.venit('Aur predat', g * J.bani.pretAur() * 0.5); return 'Banii au fost schimbați la noul leu.'; } },
        { text: 'Ascund aurul', nota: '30% risc: aurul e confiscat și cineva e arestat', efect(S) {
          schimb1947(S);
          if (S.aur > 0 && J.sansa(0.3)) {
            S.aur = 0;
            const m = S.familie.filter(x => J.familie.varsta(x) >= 18).sort((a, b) => a.nascut - b.nascut)[0];
            if (m) m.absentPanaLa = J.t() + 2;
            return `Securitatea a găsit aurul. ${m ? m.nume + ' e închis pentru 2 ani.' : ''}`;
          }
          return 'Aurul a rămas ascuns în grădină.';
        } },
      ],
    },
    {
      id: 'nationalizare1948', an: 1948, luna: 5, titlu: 'Naționalizarea din 11 iunie 1948',
      text: 'Statul ia fabricile, minele, băncile și firmele mari. Arenda e desființată, comerțul privat aproape oprit. Ce ai în străinătate rămâne înghețat.',
      efect(S) {
        const v = H().nationalizeaza();
        S.parcele = S.parcele.filter(p => p.tip !== 'arenda');
        S.regim = 'comunist';
        H().ingheataStrainatate(true);
        S.angajati = 0;
        return v > 0 ? `Ai pierdut fabrici și acțiuni în valoare de ${J.fmt(v)} lei (1900).` : '';
      },
    },
    {
      id: 'colectivizare1949', an: 1949, luna: 2, titlu: 'Începe colectivizarea',
      text: 'Partidul cere țăranilor să intre în gospodăriile colective. Cine are pământ mult sau a avut argați e declarat chiabur.',
      cond: S => J.teren.haProprii(true) > 0.31,
      optiuni: [
        { text: 'Intrăm în colectiv acum', nota: 'Pierzi pământul, dar familia e lăsată în pace', efect(S) { const ha = H().colectivizeaza(); return `Familia a dat ${J.fmt(ha)} ha la colectiv și a păstrat lotul ajutător.`; } },
        { text: 'Rezistăm cât putem', nota: 'Păstrezi pământul, dar cotele sunt mari și riști arestări', efect(S) { S.rezista = true; return 'Familia refuză să intre în colectiv.'; } },
      ],
    },
    {
      id: 'reforma1952', an: 1952, luna: 0, titlu: 'Reforma monetară din 1952',
      text: 'Prețurile se schimbă 20 la 1, dar numerarul se schimbă mult mai prost. Depunerile la CEC sunt protejate mai bine.',
      efect(S) { const inainte = S.bani; J.bani.reforma({ numerar: 50, depozit: 20, datorie: 20, actiuni: 20 }); return `Numerarul tău a scăzut de la ${J.fmt(inainte)} la ${J.fmt(S.bani)} lei.`; },
    },
    {
      id: 'colectivizare1962', an: 1962, luna: 3, titlu: 'Colectivizarea se încheie',
      text: 'Partidul anunță încheierea colectivizării. Tot pământul satului trece la CAP. Familiei îi rămâne lotul ajutător, de cel mult 0,3 ha.',
      cond: S => !S.colectivizat,
      efect() { const ha = H().colectivizeaza(); return `Familia a pierdut ${J.fmt(ha)} ha.`; },
    },
    { id: 'decret1967', an: 1966, luna: 9, titlu: 'Decretul 770', text: 'Avortul e interzis. Familiile au mai mulți copii.', mare: false },
    { id: 'cutremur1977', an: 1977, luna: 2, titlu: 'Cutremurul din 4 martie 1977', text: 'Un cutremur de 7,2 grade lovește România. Bucureștiul e cel mai afectat.', efect(S) { const c = J.nom(20); J.cheltuie('Reparații', Math.min(c, Math.max(0, S.bani))); return 'Casa familiei a avut nevoie de reparații.'; } },
    { id: 'rationalizare1982', an: 1982, luna: 0, titlu: 'Raționalizarea alimentelor', text: 'Ceaușescu vrea să plătească datoria externă. Alimentele se dau pe cartelă, iar lotul și animalele de pe lângă casă devin vitale.', efect() { J.adaugaEfect('pret', 1.25, 95); } },
    {
      id: 'revolutie1989', an: 1989, luna: 11, titlu: 'Revoluția din decembrie 1989',
      text: 'Regimul Ceaușescu cade. Comerțul, afacerile și proprietatea privată devin din nou posibile.',
      efect(S) {
        S.regim = 'liber';
        H().ingheataStrainatate(false);
        for (const m of S.familie) if (m.rol === 'cap') m.rol = 'gospodarie';
        return 'Familia își poate reface afacerea.';
      },
    },
    {
      id: 'legea18', an: 1991, luna: 1, titlu: 'Legea fondului funciar (18/1991)',
      text: 'Pământul luat la colectivizare se înapoiază, dar cel mult 10 ha de familie.',
      efect() { const ha = H().retrocedeaza(10); return ha > 0 ? `Familia a primit înapoi ${J.fmt(ha)} ha.` : 'Familia nu avea pământ de primit înapoi.'; },
    },
    {
      id: 'legea1_2000', an: 2000, luna: 0, titlu: 'Legea 1/2000',
      text: 'Retrocedarea se extinde: se pot primi înapoi până la 50 ha de teren agricol.',
      efect() { const ha = H().retrocedeaza(50); return ha > 0 ? `Familia a mai primit ${J.fmt(ha)} ha.` : ''; },
    },
    { id: 'leu2005', an: 2005, luna: 6, titlu: 'Leul nou (RON)', text: 'Din 1 iulie 2005, 10.000 de lei vechi devin 1 leu nou.', efect() { J.bani.reforma({ numerar: 10000, depozit: 10000, datorie: 10000, actiuni: 10000 }); } },
    {
      id: 'proprietatea2006', an: 2006, luna: 0, titlu: 'Despăgubiri prin Fondul Proprietatea',
      text: 'Statul despăgubește o parte din ce s-a naționalizat, în acțiuni.',
      cond: S => (S.nationalizat || 0) > 0,
      efect(S) { const v = J.nom(S.nationalizat * 0.15); S.actiuni += v; return `Ai primit acțiuni în valoare de ${J.fmtBani(v)}.`; },
    },
    { id: 'ue2007', an: 2007, luna: 0, titlu: 'Aderarea la Uniunea Europeană', text: 'România intră în UE. Pentru fiecare hectar lucrat primești subvenție în decembrie, iar piața și investițiile în Europa se deschid (de la treapta Arendași).' },
    { id: 'criza2008', an: 2008, luna: 9, titlu: 'Criza financiară', text: 'Băncile din lume intră în criză. Bursele cad, creditele se scumpesc.', efect() { J.adaugaEfect('bursa', 0.93, 8); J.adaugaEfect('pret_ind', 0.85, 18); } },
    { id: 'pandemie2020', an: 2020, luna: 2, titlu: 'Pandemia de COVID-19', text: 'Granițele se închid pentru câteva luni, piețele se blochează, bătrânii sunt cei mai expuși.', efect() { J.adaugaEfect('pret_proc', 0.8, 4); J.adaugaEfect('mortalitate', 1.3, 12); } },
    { id: 'ucraina2022', an: 2022, luna: 1, titlu: 'Războiul din Ucraina', text: 'Rusia invadează Ucraina. Grânele, îngrășămintele și energia se scumpesc brusc.', efect() { J.adaugaEfect('pret_ind', 1.3, 18); } },
    // ---- 2027–2030: scenarii fictive ----
    { id: 'seceta2027', an: 2027, luna: 4, fictiv: true, titlu: 'Scenariu fictiv: vara fierbinte din 2027', text: 'Un val de căldură fără precedent lovește sud-estul Europei. Clima se încălzește cu jumătate de grad. Parcelele irigate se descurcă mai bine.', efect(S) { S.incalzire += 0.5; J.adaugaEfect('randament', 0.7, 6, { regiuni: ['campia', 'baragan', 'oltenia', 'dobrogea', 'moldova'] }); } },
    {
      id: 'carbon2028', an: 2028, luna: 2, fictiv: true, titlu: 'Scenariu fictiv: creditele de carbon',
      text: 'UE plătește fermierii pentru carbonul stocat în păduri, livezi și vii.',
      efect(S) {
        const ha = S.parcele.filter(p => p.cultura && J.date.cultura[p.cultura].perena).reduce((s, p) => s + p.ha, 0);
        const v = ha * J.nom(60); J.venit('Credite de carbon', v);
        return ha ? `Ai primit ${J.fmtBani(v)} pentru ${J.fmt(ha)} ha.` : 'Nu ai pomi, vii sau păduri.';
      },
    },
    { id: 'roboti2029', an: 2029, luna: 0, fictiv: true, titlu: 'Scenariu fictiv: roboții agricoli', text: 'Roboții agricoli devin ieftini. Producția crește peste tot.', efect() { J.adaugaEfect('randament', 1.1, 24); } },
    { id: 'final2030', an: 2030, luna: 11, fictiv: true, titlu: 'Ultima lună a jocului', text: 'E decembrie 2030. După această lună se trage linie și se vede unde a ajuns familia în 130 de ani.' },
  ];

  function schimb1947(S) {
    // numerarul peste limita de schimb se pierde în mare parte
    J.bani.reforma({ numerar: 20000, depozit: 20000, datorie: 20000, actiuni: 20000 });
    const limita = J.nom(150);
    if (S.bani > limita) S.bani = limita + (S.bani - limita) * 0.2;
    S.depozit *= 0.6;
  }

  // ---- evenimente întâmplătoare (p = șansa pe lună) ----
  const liber = S => S.regim !== 'comunist';
  J.date.aleatoare = [
    {
      id: 'vecin_vinde', p: 0.03, cond: liber,
      pregateste(S, ev) {
        const ha = Math.round(J.rand(1, 4) * (S.rang >= 3 ? 12 : 1) * 2) / 2;
        S.oferta = { ha, pret: J.teren.pretHa(S.regiuneAcasa) * ha * 0.75 };
        ev.titlu = 'Un vecin vinde pământ';
        ev.text = `Un vecin are nevoie de bani și vinde ${J.fmt(ha)} ha cu ${J.fmtBani(S.oferta.pret)}, adică un sfert sub prețul pieței.`;
      },
      optiuni: [
        { text: 'Cumpăr', efect(S) {
          const o = S.oferta; if (!o) return;
          if (!J.poatePlati(o.pret)) return 'Nu ai avut destui bani. Vecinul a vândut altcuiva.';
          J.cheltuie('Pământ cumpărat', o.pret);
          J.teren.nouaParcela(S.regiuneAcasa, o.ha, 'proprietate', { nume: 'Pământul vecinului' });
          return `Ai cumpărat ${J.fmt(o.ha)} ha de la vecin.`;
        } },
        { text: 'Nu acum' },
      ],
    },
    {
      id: 'boier_arendas', p: 0.02, cond: S => liber(S) && S.rang >= 2,
      pregateste(S, ev) {
        const ha = Math.round(J.rand(30, 120) / 10) * 10;
        S.oferta = { ha };
        ev.titlu = 'Un moșier caută arendaș';
        ev.text = `Un mare proprietar pleacă la Paris și îți oferă ${ha} ha în arendă, fără avans, cu 20% sub prețul obișnuit.`;
      },
      optiuni: [
        { text: 'Iau moșia în arendă', efect(S) {
          const o = S.oferta; if (!o) return;
          J.teren.nouaParcela(S.regiuneAcasa, o.ha, 'arenda', { nume: 'Moșia boierului', avansLuni: 2, fertilitate: 1.05 });
          return `Ai luat în arendă ${o.ha} ha.`;
        } },
        { text: 'Refuz' },
      ],
    },
    {
      id: 'grindina', p: 0.03, cond: S => S.luna >= 4 && S.luna <= 7,
      efect(S) {
        const p = J.alege(S.parcele.filter(x => x.cultura && !x.inghetat && !x.sera) || []);
        if (!p) return null;
        p.calitate *= 0.4;
        return `Grindina a bătut ${J.date.cultura[p.cultura].nume.toLowerCase()} de pe ${J.fmt(p.ha)} ha.`;
      },
    },
    { id: 'pesta', p: 0.0015, cond: S => J.animale.numar('porci') > 0, efect() { J.animale.pierde(0.5, ['porci']); return 'Pesta porcină: au murit jumătate din porci.'; } },
    { id: 'febra', p: 0.001, cond: S => J.animale.numar('vaci') + J.animale.numar('boi') > 0, efect() { J.adaugaEfect('boalaAnimale', 4, 3); return 'Febra aftoasă bântuie vitele din regiune.'; } },
    {
      id: 'incendiu', p: 0.004, cond: S => S.cladiri.length > 0,
      efect(S) {
        const c = J.alege(S.cladiri); c.oprit = 3;
        return `Un incendiu a lovit clădirea „${J.date.cladire[c.tip].nume}”. Stă 3 luni pentru reparații.`;
      },
    },
    { id: 'targ_bun', p: 0.02, efect() { J.adaugaEfect('pret_agri', 1.15, 2); return 'Negustorii străini cumpără mult: prețurile agricole cresc pentru două luni.'; }, tip: 'bine' },
    {
      id: 'chiabur', p: 0.012, cond: S => S.rezista && !S.colectivizat,
      efect(S) {
        const adulti = S.familie.filter(m => J.familie.varsta(m) >= 18 && !(m.absentPanaLa > J.t()));
        const m = J.alege(adulti); if (!m) return null;
        m.absentPanaLa = J.t() + 3;
        return `Miliția l-a arestat pe ${m.nume} pentru „sabotaj”. Lipsește 3 ani.`;
      },
    },
    {
      id: 'cote', p: 1, cond: S => S.rezista && !S.colectivizat && S.luna === 7,
      efect() {
        for (const b of ['grau', 'porumb', 'orz', 'ovaz', 'secara', 'floarea']) J.scoateStoc(b, J.stoc(b) * 0.4);
        return 'Cotele obligatorii: statul a luat 40% din grâne.';
      },
    },
  ];
})();
