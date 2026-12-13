# Din 1900: o familie, 130 de ani

Joc de economie în browser. O familie de țărani din România, din ianuarie 1900 până în decembrie 2030. O tură = o lună.

## Pornire
- **Dublu-clic pe `dist/joc.html`**: un singur fișier, cu harta inclusă. Nu cere nimic instalat.
- După ce modifici ceva în `src/`, rulează `node build.js` ca să refaci `dist/joc.html`.
- Pentru lucru: `node server.js` → http://localhost:8190 (fișierele separate, fără rebuild)
- `node test/simulare.js [sămânță]`: joacă automat 130 de ani, fără browser, și verifică că nu apar erori

## Bucăți (fiecare în fișierul ei)
| Folder | Ce conține |
|---|---|
| `src/nucleu` | starea jocului, tura, salvare, mesaje, aleator cu sămânță |
| `src/timp` | luni, anotimpuri, epoci |
| `src/bani` | inflație, reforme monetare (1947, 1952, 2005), CEC, credit, aur, bursă, cursuri |
| `src/familie` | membri, muncă, școală, nașteri, moarte; arbore genealogic (`S.arbore`), moștenitor ales, retragere, căsătorii aranjate cu zestre; `trasaturi.js`: 7 trăsături de caracter, moștenite și dobândite, care contează prin funcțiile din gospodărie |
| `src/teren` | regiuni cu climă, parcele, cumpărare, arendă, irigații, sere; plafon de hectare pe regiune (scara 1:500 din datele INS), luncă / deal / lângă oraș |
| `src/culturi` | `date.js` (56 de culturi, date FAO EcoCrop), semănat și recoltă, gunoi de grajd, favorite |
| `src/animale` | specii, rase, hrană, grajduri, pui și viței de vândut; calculatorul de furaje (UVM APIA) și alerta de iarnă |
| `src/comert` | `bunuri.js` și piețele (sat, oraș, porturi, export, bursele europene); `contracte.js` (contracte, licitații cu rivalii, clienți fideli); `transport.js` (convoaie plătite la sosire, întâmplări pe drum) |
| `src/ateliere` | `date.js` (clădiri, rețete, tehnologii, utilaje pe 4 epoci), producție; `echipamente.js` (3 utilaje: câmp, transport, procesare, cu uzură și reparație) |
| `src/reputatie` | onestitate comercială, prestigiu, scara influenței (Local → European), investiții în comunitate, târgul agricol |
| `src/rivali` | 11 familii rivale din România și Europa: pământ, licitații, războaie ale prețurilor, parteneriate, alianțe prin căsătorie |
| `src/istorie` | `date.js` (evenimente pe ani, plus cele întâmplătoare), motorul de evenimente |
| `src/progres` | cele 6 trepte, averea, subvenții UE |
| `src/interfata` | ecrane și stil; `ui_extins.js` (arbore, reputație, rivali, utilaje, contracte, harta vie), `previzualizare.js` (panoul „Înainte → După”), `pornire.js` |
| `src/harta` | harta Europei (`harta.html`) cu stratul jocului (parcele, căruțe și camioane, drumuri pe epoci, orașe care cresc, steaguri ale rivalilor); `lume.js` trimite starea prin postMessage |

Culturile, animalele, clădirile, uneltele și evenimentele sunt liste de date: un rând nou adaugă un element nou, fără alt cod.
Ordinea încărcării: `index.html` (și `src/ordine.json`, pentru test). Salvările vechi se încarcă: fiecare bucată are `migreaza(S)`, care completează câmpurile noi.

Extinderea după „Document de Design și Specificații” (dinastie, transparență, utilaje pe epoci, reputație, rivali, date reale, harta vie) e descrisă pe bucăți mai sus.
