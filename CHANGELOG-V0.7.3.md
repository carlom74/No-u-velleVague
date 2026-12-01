# No(u)velle vague 0.7.3 RC1 — Apparato documentale e gerarchia dell'articolato

## Obiettivo
Correggere la rappresentazione semantica dei contenuti accessori Normattiva e ricostruire la gerarchia Titolo/Capo senza alterare il testo fonte. Rendere operative le operazioni ammesse sui contenitori: abrogazione del Titolo/Capo e modifica/soppressione della sola rubrica.

## Modifiche

### Apparato degli aggiornamenti
- Introdotte le tipologie runtime `nota-aggiornamento` e `richiamo-aggiornamento`.
- I paragrafi `AGGIORNAMENTO (n)` sono estratti dall'articolato e conservati in `articolo.metadati.noteAggiornamento`.
- I paragrafi isolati `((n))` sono classificati come richiami e non come commi.
- I richiami presenti nel testo sono registrati in `richiamiAggiornamento` e collegati alle note per numero, quando la nota corrispondente è presente.
- Il testo delle note è visualizzato in un apparato espandibile in coda all'articolo.
- Aggiunta la statistica `testoApparatoCaratteri`, distinta dal testo delle partizioni normative.

### Gerarchia Titolo/Capo
- I `chapter` AKN con `num` contenente `TITOLO ...` sono ricostruiti come nodi Titolo.
- Quando la rubrica contiene anche `CAPO I ...`, il contenuto è separato in una rubrica del Titolo e in un nodo Capo I.
- I successivi `chapter` numerati `CAPO II`, `CAPO III` ecc. sono ricondotti al Titolo corrente fino al successivo Titolo.
- Etichette visualizzate normalizzate (`Titolo I`, `Capo I`), evitando la duplicazione della parola nel locator.

### Operazioni
- La classificazione abilita i Titoli e i Capi come bersagli per abrogazione e operazioni sulla rubrica.
- Le partizioni discendenti di un contenitore abrogato restano bloccate nella classificazione dello scenario derivato.
- La normalizzazione dei progetti `.nvw` 0.7.2 riabilita i contenitori Titolo/Capo vigenti e mantiene il blocco dei discendenti quando il contenitore risulta abrogato.
- La formula di abrogazione del Capo considera il Titolo sovraordinato (es. «Il capo I del titolo I è abrogato.»).

### Test e manutenzione
- Aggiunto `test/browser/nv073-model-regression.html` con fixture XML ridotte ma estratte dagli atti Normattiva effettivamente collaudati.
- Aggiornati sorgenti runtime `public/js` e riferimento TypeScript `src/model.ts`.
- Nessun backend o componente server introdotto.

## Limiti noti
- Il test browser con DOMParser deve essere eseguito in un browser reale; l'esecuzione Chromium headless nell'ambiente di preparazione non si è completata.
- Il gruppo legacy completo non è eseguibile senza installare la dipendenza di sviluppo `linkedom`; i test legacy che non la richiedono sono passati.
- La ricostruzione Titolo/Capo è una regola mirata alla struttura osservata negli XML Normattiva del D.L. 69/2013. Altri schemi AKN dovranno essere aggiunti al corpus prima di generalizzarla ulteriormente.
- La normalizzazione dei progetti `.nvw` 0.7.2 riabilita i contenitori Titolo/Capo vigenti e mantiene il blocco dei discendenti quando il contenitore risulta abrogato.
- La formula di abrogazione è prodotta come formulazione candidata del motore; la sua validazione redazionale resta soggetta al Catalogo e alla Circolare.
- La migrazione dei progetti `.nvw` 0.7.2 ricalcola l'ammissibilità dei nodi già tipizzati come Titolo/Capo; per correggere anche una gerarchia storica errata è raccomandato reimportare l'XML Normattiva originale.
