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
| `src/familie` | membri, muncă, școală, căsătorii, nașteri, moarte, moștenire |
| `src/teren` | regiuni cu climă, parcele, cumpărare, arendă, irigații, sere |
| `src/culturi` | `date.js` (56 de culturi, date FAO EcoCrop), semănat și recoltă |
| `src/animale` | specii, rase, hrană, grajduri |
| `src/comert` | `bunuri.js` și piețele (sat, oraș, porturi, export) |
| `src/ateliere` | `date.js` (clădiri, rețete, unelte), producție |
| `src/istorie` | `date.js` (evenimente pe ani, plus cele întâmplătoare), motorul de evenimente |
| `src/progres` | cele 6 trepte, averea, subvenții UE |
| `src/interfata` | ecrane, stil |
| `src/harta` | harta Europei (`harta.html`), afișată în tabul „Harta Europei” |

Culturile, animalele, clădirile, uneltele și evenimentele sunt liste de date: un rând nou adaugă un element nou, fără alt cod.
Ordinea încărcării: `index.html` (și `src/ordine.json`, pentru test).
