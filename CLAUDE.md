# Ricettario Vault Bocchi

Sito statico (HTML, CSS, JS senza build) pubblicato con GitHub Pages dal ramo `main` del repo **pubblico**
`SirAnderson/ricettario-vault-bocchi`: **https://siranderson.github.io/ricettario-vault-bocchi/**. Non c'è pannello admin: le ricette le aggiunge Claude Code su richiesta
dell'utente, modificando `data/ricette.json`. Lingua: italiano. "Vault" non si traduce mai ("rifugio" no).

## File

- `index.html` – guscio della pagina; `js/app.js` – tutto il sito (elenco, filtri, dettaglio, preferiti);
  `css/stile.css` – stile manifesto retro anni '30 alla Fallout (carta, blu, giallo). Un solo tema: niente
  tema "terminale" a fosfori verdi, l'utente non lo vuole.
- `data/ricette.json` – **l'unico file da toccare per le ricette**: `categorie` e `ricette`.
- `strumenti/controlla.mjs` – controllo dei dati: `node strumenti/controlla.mjs` (va lanciato prima di ogni commit).
- Anteprima locale: `.claude/launch.json` (server Python su `http://localhost:8642`).

## Telefono prima di tutto

Il sito si usa soprattutto dallo smartphone (stretto, ~375 px): tutto deve stare compatto in verticale, per
vedere più informazioni possibile senza scorrere. Etichette e pulsanti brevi (una o due parole), righe di filtri
che scorrono di lato invece di andare a capo, `tempoNota` breve (es. "cottura 10-15 min"). Ogni modifica
grafica va provata a 375 px (stile per telefono in `@media (max-width: 600px)` di `css/stile.css`).

## Aggiungere una ricetta

L'utente manda la ricetta come testo libero. Riscrivila in ordine senza inventare: se manca un dato (quantità,
metodo di cottura, Bimby sì/no) usa `q.b.`, una frase neutra o chiedi. Le osservazioni dell'utente ("forse 10-15 m?")
vanno in `tempoNota` o `note`, non si perdono.

```json
{
  "id": "nome-ricetta-minuscolo",          // unico, diventa l'indirizzo #/ricetta/<id>
  "titolo": "Nome ricetta",
  "categoria": "secondi",                  // un id di "categorie"; se serve una categoria nuova, aggiungila lì
  "bimby": false,                          // true = ricetta Bimby (timbro rosso), false = Fornello
  "tempo": 25,                             // tempo medio totale in minuti (intero)
  "tempoNota": "cottura 10-15 min",        // facoltativo, breve
  "dosi": "4 persone",                     // facoltativo
  "ingredienti": [ { "q": "500 g", "nome": "patate" }, { "q": "q.b.", "nome": "sale" } ],
  "procedimento": [ "Un passo per elemento.", "Frasi brevi, all'infinito." ],
  "note": "",                              // facoltativo
  "aggiunta": "2026-12-06"                 // data di inserimento
}
```

Per le ricette Bimby scrivi nei passi tempo / temperatura / velocità come sul Bimby (es. "5 min / 100° / vel. 1").

Dopo la modifica: `node strumenti/controlla.mjs`, commit (messaggio in italiano), `git push`. GitHub Pages
pubblica da solo in circa un minuto.

## Repo e protezioni (impostate il 2026-12-06)

Solo l'utente (proprietario, nessun collaboratore) può fare push, merge e cambiare Pages. In più:
- regola "Proteggi main": vietati cancellazione e force push su `main`;
- Issues, Wiki, Projects, Discussions spenti;
- limite interazioni "solo collaboratori" (nessun estraneo apre PR o commenta): **scade il 2027-06-06**, va
  rinnovato con `gh api -X PUT repos/SirAnderson/ricettario-vault-bocchi/interaction-limits -f limit=collaborators_only -f expiry=six_months`;
- Actions: solo azioni GitHub, token in sola lettura, approvazione obbligatoria per i workflow da fork.
- I commit usano la mail anonima `7189387+SirAnderson@users.noreply.github.com` (config locale del repo):
  il repo è pubblico, la mail personale non deve comparire.

## Note

- I preferiti stanno nel `localStorage` del browser: sono per dispositivo, non si sincronizzano.
- Il sito ha `noindex` e `robots.txt` che blocca i motori di ricerca, ma l'indirizzo è raggiungibile da chiunque
  lo conosca: niente dati personali nelle ricette.
- Stile: ispirato ai manifesti retro-futuristici anni '30/'50, ma senza loghi o personaggi di Fallout/Vault-Tec:
  il repo è pubblico, quindi **niente Vault Boy** (quello di GeekHome è di Bethesda, solo per uso privato).
  La mascotte è il cuoco originale `img/cuoco.svg` (SVG animato con CSS interno: mestolo, saltello, occhiolino),
  in testata e nello stato "Dispensa vuota".
