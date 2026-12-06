# Ricettario Vault Bocchi

> **Tieni aggiornato questo file.** Ogni modifica al progetto (funzioni, file, stile, regole, repo, deploy) va
> riportata qui nella sezione giusta, più una riga nel registro in fondo con la data. Fa parte del lavoro, non è
> un extra: si aggiorna nello stesso commit della modifica.

Ricettario di casa dell'utente, da consultare soprattutto dallo smartphone. Lingua: italiano (testi, codice,
commit). **Non c'è pannello admin**: le ricette le manda l'utente in chat e Claude Code le inserisce.

## Dove sta

| | |
|---|---|
| Sito | **https://siranderson.github.io/ricettario-vault-bocchi/** |
| Repo | [`SirAnderson/ricettario-vault-bocchi`](https://github.com/SirAnderson/ricettario-vault-bocchi), **pubblico**, ramo `main` |
| Cartella locale | `C:\Projects\Ricette Vault Bocchi` |
| Hosting | GitHub Pages, "deploy from branch" `main` / radice (nessun workflow nostro) |

## Come si "builda" e si prova

**Non c'è build**: HTML, CSS e JavaScript (moduli ES) scritti a mano, nessuna dipendenza, nessun `npm`.
Si servono i file così come sono (c'è `.nojekyll`, Pages non li tocca).

- **Anteprima locale**: il sito legge `data/ricette.json` con `fetch`, quindi serve un server (aprire
  `index.html` con doppio clic non funziona). `.claude/launch.json` ha la configurazione `ricettario`
  (`python -m http.server 8642`) → `http://localhost:8642`. A mano:
  ```powershell
  python -m http.server 8642 --bind 127.0.0.1
  ```
- **Controllo dei dati** (sempre prima di un commit che tocca le ricette):
  ```powershell
  node strumenti/controlla.mjs
  ```
  Errori bloccanti: JSON non valido, id doppi o non `minuscolo-con-trattini`, categoria inesistente, `bimby` non
  booleano, `tempo` non intero, ingredienti o procedimento mancanti, `**` non chiusi, data non `AAAA-MM-GG`.
  Avviso (non bloccante): ingrediente che non compare mai in grassetto nel procedimento.
- **Prove grafiche**: ogni modifica si prova a **375 px** (telefono) e su schermo largo, nel browser
  dell'app (`preview_start` con `ricettario`), controllando anche la console.

## Pubblicazione

**Prima del commit, se hai cambiato CSS, JS o immagini**: `node strumenti/versione.mjs`. Aumenta il `?v=N` con
cui `index.html` e `js/app.js` richiamano `css/stile.css`, `js/app.js` e `img/cuoco.svg`. GitHub Pages fa tenere
i file in cache ai browser per 10 minuti (`Cache-Control: max-age=600`): senza il nuovo `?v=` il telefono
continua a mostrare la versione vecchia. Le ricette non ne hanno bisogno (`data/ricette.json` si legge sempre
senza cache). Un nuovo file richiamato da HTML o JS va scritto con `?v=N` come gli altri.

`git push` su `main` → GitHub Pages pubblica da solo in circa un minuto. Per controllare:
```powershell
gh api repos/SirAnderson/ricettario-vault-bocchi/pages/builds/latest --jq '.status + " " + .commit'
```
Dopo il push verifica che lo stato sia `built` e che il sito servito contenga la modifica.

Commit: messaggio in italiano, autore con la mail anonima `7189387+SirAnderson@users.noreply.github.com`
(già impostata nella config locale del repo: il repo è pubblico, la mail personale non deve mai comparire),
riga finale `Co-Authored-By` di Claude.

## Struttura dei file

| File | Cosa contiene |
|---|---|
| `index.html` | Guscio: simbolo SVG `#tappo` (tappo a corona dei preferiti), testata (cuoco + nome), `<main id="app">` riempito dal JS, piè di pagina. `noindex`. |
| `js/app.js` | Tutto il sito: caricamento dati, instradamento, elenco e filtri, scheda ricetta, preferiti, modalità cucina, avvisi, animazioni. |
| `css/stile.css` | Stile unico. Variabili colore/font in `:root`; stile telefono in `@media (max-width: 600px)`; animazioni nella sezione "animazioni". |
| `data/ricette.json` | **Le ricette e le categorie.** L'unico file da toccare per aggiungere o correggere ricette. |
| `img/cuoco.svg` | Mascotte originale animata: cuoco con elmo da armatura atomica in stile T-60 e cappello da chef sopra. CSS dentro l'SVG: mestolo, saltello, oculari che si illuminano e "sbattono". `viewBox` 0 -12 200 292 (in `index.html` `width`/`height` 200×292). |
| `img/icona.svg` | Icona del sito e della scorciatoia sul telefono. |
| `manifest.webmanifest` | Per "Aggiungi a schermata Home". |
| `robots.txt` | Blocca i motori di ricerca. |
| `strumenti/controlla.mjs` | Controllo dei dati (vedi sopra). |
| `strumenti/versione.mjs` | Aumenta il `?v=N` dei file per scavalcare la cache dei browser (vedi Pubblicazione). |
| `.claude/launch.json` | Server di anteprima locale. |

## Come funziona il sito (`js/app.js`)

- **Instradamento con l'hash**: `#/` = elenco, `#/ricetta/<id>` = scheda. Ogni ricetta ha quindi un link suo.
- **Elenco**: ricerca (titolo, note, nomi degli ingredienti, senza accenti), categorie a biglietto (solo quelle
  con almeno una ricetta, con il conteggio), filtro Bimby (Tutte / Bimby / No Bimby), Preferiti (con il tappo), ⏱ ≤ 30 min,
  🎲 ricetta a caso (tra quelle filtrate). I filtri restano in memoria finché la pagina è aperta; tornando
  all'elenco si riparte dalla stessa posizione di scorrimento.
- **Scheda ricetta**: tempo medio + nota, dosi, timbro Bimby (rosso) / Fornello (blu), ingredienti da spuntare,
  passi da spuntare, note. `**testo**` nel procedimento e nelle note diventa **grassetto** (funzione `conGrassetto`).
- **Preferiti**: `localStorage` chiave `vb-preferiti` (array di id). Sono **per dispositivo**, non si sincronizzano.
  L'icona è un **tappo a corona** (al posto delle stelle, richiesta dell'utente: "i tappi di Nuka Cola"), simbolo
  SVG `#tappo` in `index.html` usato con `tappo(classe)` in `js/app.js`: grigio = non preferita, rosso = preferita
  (classe `attiva` sul pulsante). Disegno originale, **senza logo né scritta Nuka-Cola** (marchio Bethesda).
- **Modalità cucina** (🔆 Cucina): usa la Screen Wake Lock API per non far spegnere lo schermo mentre si cucina;
  si spegne cambiando pagina, si riprende tornando nell'app. Se il browser non la supporta o la nega, lo dice
  con un avviso (es. l'anteprima nel browser dell'app la nega sempre: si prova solo sul telefono, in HTTPS).
- **Avvisi a comparsa** (`avviso(testo)`): striscia blu in basso per 2,6 s, per ogni azione che altrimenti non
  si vedrebbe (preferiti, modalità cucina).
- **Animazioni** (semplici, disattivate con "riduci movimento"): la ricetta entra da destra, l'elenco torna da
  sinistra, primo caricamento in dissolvenza; schede e pulsanti "affondano" quando si premono; il tappo gira come una moneta;
  il numero del passo fa uno scatto quando si spunta; il 🎲 ruota.

## Dati: `data/ricette.json`

```json
{
  "id": "nome-ricetta-minuscolo",          // unico, diventa l'indirizzo #/ricetta/<id>; non cambiarlo dopo
  "titolo": "Nome ricetta",
  "categoria": "secondi",                  // un id di "categorie"
  "bimby": false,                          // true = ricetta Bimby (timbro rosso), false = Fornello
  "tempo": 25,                             // tempo medio totale in minuti (intero)
  "tempoNota": "cottura 10-15 min",        // facoltativo, breve
  "dosi": "4 persone",                     // facoltativo
  "ingredienti": [ { "q": "500 g", "nome": "patate" }, { "q": "q.b.", "nome": "sale" } ],
  "procedimento": [ "Pelare le **patate**.", "Aggiungere il **sale**." ],
  "note": "",                              // facoltativo, accetta **grassetto**
  "aggiunta": "2026-12-06"                 // data di inserimento
}
```

Categorie esistenti: antipasti, primi, secondi, contorni, pizze-e-lievitati, dolci, salse, bevande (con emoji).
Se ne serve una nuova si aggiunge in `categorie`; nell'elenco compaiono solo quelle che hanno ricette.
Formato del file: indentazione di 2 spazi, ingredienti e categorie su una riga ciascuno.

## Regole per scrivere le ricette

- L'utente manda la ricetta come testo libero: riscrivila in ordine **senza inventare**. Se manca un dato
  (quantità, metodo di cottura, Bimby sì/no) usa `q.b.` o una frase neutra e **chiedi**. Le sue osservazioni
  ("forse 10-15 m?") finiscono in `tempoNota` o `note`, non si perdono.
- **Nel procedimento gli ingredienti vanno sempre in grassetto** (`**olio**`), almeno la prima volta che
  compaiono in ogni passo. `controlla.mjs` avvisa se un ingrediente non è mai in grassetto.
- Passi brevi, uno per azione, verbi all'infinito ("Pelare", "Cuocere").
- Ricette Bimby: nei passi tempo / temperatura / velocità come sul Bimby (es. "5 min / 100° / vel. 1").
- `tempo` è il totale medio; il dettaglio (cottura, riposo) va in `tempoNota`.

## Stile e grafica

- **Manifesto retro anni '30 alla Fallout**: fondo carta con grana, blu `#1f3a5f`, giallo `#f2c14e`, rosso
  `#c0412a`, ombre nette "stampate", testata a raggi. Font: Limelight (titoli), Oswald (etichette),
  Courier Prime (testo), da Google Fonts.
- **Un solo tema.** Niente tema "terminale" a fosfori verdi: l'utente l'ha scartato.
- **"Vault" non si traduce mai** ("rifugio" no): "Vault 5", "Vault Bocchi".
- **Niente loghi o personaggi di Fallout/Vault-Tec**: il repo è pubblico. Il Vault Boy di GeekHome è di
  Bethesda e resta solo lì (uso privato). La mascotte qui è il cuoco originale `img/cuoco.svg`, in testata e
  nella "Dispensa vuota": porta un elmo da armatura atomica disegnato da zero sul modello del **T-60 della
  Confraternita d'Acciaio**. Tratti da mantenere: fronte
  "arrabbiata" a M, cresta centrale, oculari gialli inclinati, muso con filtro tondo a raggi, scanalature a V
  sulle guance, lampada sul lato destro, dischi dorati ai lati, collare e soprattutto i **due cilindri agli
  angoli della mandibola con i grossi tubi corrugati che sporgono di lato e girano verso la nuca**: sono loro a
  far sembrare larga la mandibola (il guscio resta un po' rastremato). Riferimento visto: foto dell'elmo T-60 di
  Fallout 76 sul wiki di Fandom (raggiunto con Claude in Chrome: i wiki bloccano il
  browser dell'app). **Senza lo stemma** della Confraternita (marchio Bethesda). Il cappello da chef sta sopra l'elmo.
- **Telefono prima di tutto** (~375 px): tutto compatto in verticale per vedere più cose senza scorrere.
  Etichette e pulsanti di una o due parole, righe di filtri che scorrono di lato invece di andare a capo,
  testate basse, schede basse una per riga. Piè di pagina solo "Ricettario Vault Bocchi".

## Repo e protezioni (impostate il 2026-12-06)

Solo l'utente (proprietario, nessun collaboratore) può fare push, merge e cambiare Pages. In più:
- regola "Proteggi main": vietati cancellazione e force push su `main`;
- Issues, Wiki, Projects, Discussions spenti;
- limite interazioni "solo collaboratori" (nessun estraneo apre PR o commenta): **scade il 2027-06-06**, va
  rinnovato con
  `gh api -X PUT repos/SirAnderson/ricettario-vault-bocchi/interaction-limits -f limit=collaborators_only -f expiry=six_months`;
- Actions: solo azioni di GitHub, token in sola lettura, approvazione obbligatoria per i workflow da fork.

Il sito è visibile a chiunque abbia l'indirizzo (Pages è sempre pubblico); `noindex` e `robots.txt` lo tengono
fuori dai motori di ricerca. Niente dati personali nelle ricette.

## Registro modifiche

- 2026-12-06 — Primo sito: elenco con categorie, ricerca, filtri Bimby / preferiti / 30 min, ricetta a caso,
  scheda con ingredienti e passi da spuntare, modalità cucina. Ricette: cotolette di pollo, patate lesse.
- 2026-12-06 — Repo reso pubblico con GitHub Pages e protezioni; commit con mail anonima.
- 2026-12-06 — Tolto il tema terminale; mascotte cuoco al posto del Vault Boy; piè di pagina ridotto.
- 2026-12-06 — Versione compatta per smartphone; "Archivio" → "Indietro"; 🎲 accanto alla ricerca.
- 2026-12-06 — Ingredienti in grassetto nel procedimento (`**...**`); avvisi a comparsa per preferiti e
  modalità cucina; animazioni semplici (cambio pagina, pressione, stella, passi); ritorno alla posizione
  nell'elenco. CLAUDE.md riscritto completo.
- 2026-12-06 — Il cuoco porta un elmo da armatura atomica (stile Confraternita, senza stemma), cappello da
  chef sopra; oculari che si illuminano.
- 2026-12-06 — Elmo ridisegnato sul modello del T-60 della Confraternita (la prima versione non convinceva).
- 2026-12-06 — Elmo: mandibola e muso più larghi e squadrati, tubi che scendono verso le spalle.
- 2026-12-06 — Elmo: mandibola larga data dai cilindri e dai tubi corrugati laterali (non dal guscio), come nel T-60;
  aggiunti i dischi dorati ai lati.
- 2026-12-06 — Numero di versione `?v=N` su CSS, JS e cuoco (`strumenti/versione.mjs`): il telefono mostrava ancora
  il cuoco vecchio per la cache di 10 minuti di GitHub Pages.
- 2026-12-06 — Preferiti con il tappo a corona (stile tappi Nuka-Cola, senza marchio) al posto delle stelle.
