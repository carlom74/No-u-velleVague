# Rapporto di verifica — No(u)velle vague 0.7.3 RC1

## Baseline e perimetro
- Baseline: `No-u-velleVague-v0.7.2-RC1-GitHubPages.zip`.
- Lavoro effettuato su copia separata; la baseline non è stata sovrascritta.
- Runtime attivo: moduli statici in `public/js/`, caricati da `v07-app.js`.
- Nessun backend, proxy o componente server applicativo introdotto.

## Verifiche eseguite

| Verifica | Esito |
|---|---|
| `node --check public/js/model.js` | PASS |
| `node --check public/js/novella-core.js` | PASS |
| `node --check v07-app.js` | PASS |
| TypeScript `src/model.ts` (`tsc --noEmit`) | PASS |
| `node scripts/build-check.mjs` | PASS |
| `npm test` | 43 PASS · 0 FAIL |
| `npm run test:legacy` | 14 PASS · 3 BLOCCATI per dipendenza `linkedom` assente |
| Browser DOMParser su fixture XML | NON ESEGUITO: Chromium headless non completa l'avvio |
| GitHub Pages | NON ESEGUITO: richiede pubblicazione e collaudo utente |

## Test automatici aggiunti
- ammissibilità di abrogazione e modifica della rubrica di Titoli e Capi;
- simulazione dell'abrogazione di un Capo su copia, con conservazione del Titolo nella fonte;
- generazione del riferimento gerarchico «Il capo I del titolo I è abrogato.»;
- esclusione delle note di aggiornamento dai bersagli normativi.

## Test browser predisposto
Aprire `test/browser/nv073-model-regression.html` tramite un server statico. Il test carica le fixture `test/fixtures/l241-art2bis-fixture.xml` e `test/fixtures/dl69-title-chapters-fixture.xml` e controlla:
1. riconoscimento dell'art. 2-bis L. 241/1990;
2. separazione della nota di aggiornamento 29;
3. classificazione del richiamo `((29))`;
4. conservazione del comma 1-bis come contenuto normativo;
5. ricostruzione del Titolo I e separazione del Capo I;
6. ricollocazione dei Capi II e III sotto il Titolo I;
7. distinzione dei Titoli II e III;
8. separazione della rubrica del Titolo III da quella del Capo I;
9. ammissibilità delle operazioni sui contenitori;
10. simulazione e formula di abrogazione del Capo.

**Stato: predisposto, non eseguito in questa sessione.** Non equivale a collaudo browser PASS.

## Stato della release
RC parziale pronta per collaudo browser e utente. Non dichiarata release completa.

## Verifica delle fixture
- Integrità XML e presenza dei casi attesi nelle fixture ridotte: PASS (verifica strutturale con parser XML).
- Questo controllo verifica le fixture, non sostituisce l'esecuzione di `daAkn` nel browser.
