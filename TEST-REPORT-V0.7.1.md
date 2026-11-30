# Rapporto test — No(u)velle vague v0.7.1

## Esiti eseguiti in ambiente di sviluppo

| Verifica | Esito | Evidenza |
|---|---|---|
| Test automatici core/UI/corpus | PASS | `npm test` — 36 test, 36 PASS, 0 FAIL |
| Controllo statico del pacchetto | PASS | `npm run build` — 6 file essenziali presenti |
| Type-check del modello TypeScript | PASS | `npm run check:types` |
| Sintassi JavaScript | PASS | `node --check` su `v07-app.js`, `public/js/model.js`, `public/js/novella-core.js` |
| Ben-formazione XML Normattiva | PASS | Entrambi gli XML di collaudo letti con ElementTree |
| Analisi marker L. 241/1990 | PASS preliminare | 51 articoli, 215 paragraph; 11 marker comma (abrogazione/soppressione) e 1 marker articolo rilevati con controllo strutturale indipendente |
| Analisi marker D.L. 69/2013 | PASS preliminare | 125 articoli, 519 paragraph; 20 marker comma (abrogazione/soppressione) e 9 marker articolo rilevati con controllo strutturale indipendente |
| Browser E2E | NON ESEGUITO | Pagina aggiornata con casi sui due XML; nessuna esecuzione browser reale in questo ambiente |
| GitHub Pages | NON ESEGUITO | Da verificare dopo pubblicazione |

## Cosa coprono i 36 test automatici

- regressione del modello di interventi, scenari, conflitti, simulazione e composizione;
- blocco del bersaglio non novellabile;
- riconoscimento delle formule espresse di abrogazione/soppressione;
- normalizzazione degli ID duplicati in importazione progetto;
- contratto UI per importazione dalla home e separazione dei conteggi;
- presenza del corpus di regressione.

## Limiti della prova

I test Node non eseguono il DOMParser del browser e non equivalgono a un test di importazione XML end-to-end. I conteggi dei marker riportati sopra derivano da un'analisi strutturale indipendente dei due XML e non sostituiscono il test browser della funzione `daAkn`. La pagina `test/browser/novellazione-e2e.html` contiene ora asserzioni specifiche per entrambi i documenti e deve essere eseguita in browser reale.
