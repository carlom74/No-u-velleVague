# No(u)velle vague 0.7.2 — Parsing semantico e navigazione

Incremento derivato dalla baseline 0.7.1 RC1; la baseline non è stata modificata.

## Correzioni introdotte
- Riconoscimento del comma inserito `1-bis` della L. 241/1990 art. 2-bis anche quando Normattiva lo serializza senza elemento AKN `num` e lo racchiude tra doppie parentesi.
- Riconoscimento del contenuto normativo aggiunto del D.L. 69/2013 art. 12-bis quando Normattiva lo colloca dentro `heading/ins`: la rubrica è separata dal comma inserito.
- I marker isolati `((29))` non sono trattati come commi normativi.
- Titoli e capi restano contenitori navigabili; la rubrica è modificabile e il contenitore può essere abrogato, se non risulta già abrogato/soppresso o citato.
- La selezione di una partizione nell'indice porta il testo corrispondente al centro della finestra.
- L'importazione di progetti è esposta dalla home e rimossa dal workspace.

## Limiti e verifiche
- La gestione delle doppie parentesi è contestuale ai pattern riscontrati nei due XML di regressione; non costituisce ancora una grammatica completa di tutte le serializzazioni Normattiva.
- Il browser E2E non è stato completato in questo ambiente; il collaudo visivo e funzionale su GitHub Pages resta richiesto.
- Non sono ancora completati l'evidenziazione scenario nel testo/indice, il dirty-state con dialog Salva/Non salvare/Annulla, e la normalizzazione redazionale delle aggregazioni.
