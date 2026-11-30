# Collaudo manuale — No(u)velle vague v0.7.1

## Preparazione
1. Aprire la release pubblicata su GitHub Pages oppure servire localmente la cartella con un server statico.
2. Importare il file XML Normattiva della L. 241/1990 vigente al 1° gennaio 2026.
3. Verificare che l'indice contenga l'articolato e non proponga preambolo, formula di emanazione, note di aggiornamento o conclusioni come bersagli.
4. Verificare i conteggi distinti: elementi XML, nodi modello, partizioni normative, partizioni novellabili.

## Partizioni non novellabili
5. Cercare l'articolo 31 della L. 241/1990: deve essere indicato come abrogato e il form di intervento non deve essere disponibile.
6. Cercare l'articolo 2-bis, comma 2: deve essere indicato come abrogato e non deve essere novellabile.
7. Verificare un comma vigente dell'articolo 2: il form deve essere disponibile.
8. Provare a selezionare un capo/titolo: deve essere navigabile ma non deve consentire la registrazione di una novella diretta.
9. Ripetere i controlli principali sul D.L. 69/2013: articolo 6 (abrogato) e articolo 1, comma 3 (soppresso).

## Persistenza e portabilità
10. Registrare un intervento semplice su un comma vigente e includerlo in uno scenario.
11. Esportare il progetto `.nvw`, assegnando un nome riconoscibile.
12. Chiudere il progetto e tornare alla home; importare il `.nvw` dalla home.
13. Verificare ricostruzione di atto, registro, scenari e decisioni.
14. Importare anche un progetto `.nvw` creato con la v0.7.0, se disponibile: l'importazione deve normalizzare gli ID duplicati e mostrare il progetto.

## Esito
Per ogni prova annotare PASS/FAIL, browser e versione, data, descrizione dell'anomalia e screenshot se utile. Il test browser automatico è distinto dal presente collaudo manuale.
