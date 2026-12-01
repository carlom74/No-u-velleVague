## 0.5.3 — Conservazione tabelle AKN e cache-busting

- Corretto l'attraversamento dei figli XML usando `childNodes` e filtraggio esplicito degli elementi, più robusto con namespace AKN.
- Conservati ruolo tabellare, ordine e contenuto di tabelle, righe e celle, incluse le celle vuote.
- Rafforzato il test browser sull'allegato AS1786-A: attesi 42 righe, 84 celle, 18 celle vuote e confronto integrale del testo delle celle.
- Aggiunta versione `0.5.3` alle URL di CSS e moduli JavaScript per invalidare le cache delle risorse a ogni rilascio.

# Changelog

## 0.5.4 — Ispezione del modello canonico

- Aggiunta una pagina browser dedicata all’esplorazione del modello canonico AKN.
- Albero gerarchico espandibile/comprimibile con filtro testuale.
- Dettaglio del nodo con testo, tipo, etichetta, rubrica, eId, identificativo sorgente, attributi XML e metadati.
- Anteprima delle tabelle con righe e celle conservate nel modello.
- Riepilogo delle statistiche e consultazione delle diagnostiche.
- Caricamento dei quattro campioni inclusi e apertura di file AKN/XML locali.
- Nessun componente server o dipendenza runtime aggiunta.


## 0.5.2 — conservazione struttura tabellare e identificazione versione

- Corretto l'adattatore AKN: `table`, `tr`, `td` e `th` conservano il nome dell'elemento sorgente nei metadati `nomeElementoAkn`.
- Mantenute righe e celle nell'albero canonico senza trasformarle in partizioni normative.
- Il controllo browser confronta la sequenza testuale delle celle XML con quella importata nel modello.
- Centralizzata la versione applicativa in `public/js/version.js`; home page e report browser espongono la versione.
- Il report distingue versione applicativa, schema del modello, audit e test.


## 0.1 — prima versione dell'interfaccia

- Form per tipo, data e numero dell'atto.
- Generazione della URN e campo per il numero dell'articolo.
- Acquisizione diretta dal browser tramite API Open Data Normattiva.
- Selezione preliminare della versione vigente, originaria o a una data.
- Parsing del DOM ricevuto e visualizzazione gerarchica delle partizioni riconosciute.
- Dettaglio del nodo selezionato, avvisi del parser e valutazione prudenziale.
- HTML grezzo e metadati consultabili.
- Campione locale della legge 241/1990 per testare l'interfaccia offline.
- Ricognizione sperimentale dell'atto con richieste successive articolo per articolo.


## v0.2 — acquisizione progressiva
- Rimosso il tetto fisso di 80 articoli nella ricognizione dell'atto.
- Scansione sequenziale fino a quattro numeri consecutivi non acquisibili; nessun massimo prefissato di articoli.
- Stato di avanzamento con ultimo numero esaminato, articoli acquisiti e stima dimensione HTML.
- Avvisi informativi per corpus grandi, senza interruzione automatica in base alla dimensione.
- Documentato che la scansione non garantisce ancora suffissi, allegati e gerarchia titolo/capo.

## [0.2.0] - 2026-11-09

- Introdotto il modello normativo canonico (`src/model.ts`).
- Aggiunto l'adattatore dall'attuale parser HTML Normattiva al modello canonico.
- Integrata la costruzione del modello canonico nel flusso di acquisizione già esistente.
- Aggiunti profilo strutturale standard, diagnostica, statistiche e indice eId che conserva le collisioni.
- Aggiunto l'adattatore preliminare AKN/XML lato browser (`daAkn`), senza dipendenze server.
- Aggiunti test unitari del modello e aggiornato lo script di build.

## v0.3.0 — Importazione AKN e ancore testuali
- Raffinato l'adattatore AKN: attraversa i contenitori `content`, `intro`, `list`, `p` e gli altri elementi figli; conserva gli elementi non mappati come XML serializzato.
- Conservato separatamente l'identificativo XML sorgente (`id`) dall'eventuale `eId`; gli identificativi interni sono derivati dal percorso e dall'identificativo sorgente.
- Riconosciuti ulteriori elementi AKN (`bill`, `doc`, `mainBody`, `hcontainer`, `step`, testi citati).
- Introdotti i tipi per bersagli normativi e ancore testuali, con risoluzione che segnala assenza, ambiguità e mancata corrispondenza del contesto senza selezioni arbitrarie.
- Aggiunti test per la risoluzione delle ancore.

## v0.4 — Correzione estrazione testo AKN e test browser
- Corretto `directText()` per attraversare `content`, `p`, `intro` e i contenitori intermedi senza perdere il testo.
- Il testo dei nodi normativi non ingloba quello delle partizioni normative discendenti.
- Gli elementi inline AKN (`i`, `b`, `span`, `eol`, `img`) sono conservati come elementi, senza diagnostica di elemento sconosciuto.
- `num` e `heading` sono trattati come etichetta/rubrica e non duplicati come nodi figli.
- Aggiunti i quattro AKN reali come fixture e una pagina di test browser basata sul `DOMParser` nativo.


## v0.4.1 — anteprima pubblicabile
- Aggiornata l’identificazione della versione nell’interfaccia.
- Aggiunto accesso diretto al test browser dell’importazione AKN dalla barra superiore.
- Aggiornata la documentazione introduttiva.


## v0.5.0 — Audit strutturale AKN

- Aggiunto `src/audit.ts` con inventario degli elementi XML, conteggi per categoria e rilevazione delle partizioni strutturali prive di testo.
- Esteso il test browser per mostrare l'audit di ciascuno dei quattro campioni AKN.
- Classificati gli elementi inline/presentazionali del corpus (`i`, `b`, `span`, `eol`, `img` e affini), evitando di trattarli come tag ignoti.
- Aggiornata l'etichetta dell'interfaccia alla versione 0.5.
- Nessuna dipendenza runtime aggiunta; esecuzione interamente client-side.


## [0.5.1] - 2026-11-09

### Correzioni e verifiche AKN
- La classificazione dell'elemento `step` è contestuale: quando è figlio di `workflow` viene trattato come metadato del ciclo di vita, non come partizione normativa vuota.
- Gli eventi `workflow/step` sono conservati nei metadati del nodo radice del modello canonico, con identificativo, data, attore, esito e collegamento.
- L'audit rileva per ciascuna tabella numero di righe, celle, celle vuote e caratteri testuali.
- Il test browser confronta la sequenza del testo delle celle XML con quella conservata nei nodi del modello.
- La pagina di test verifica anche la conservazione degli eventi workflow.
- Chiarito che il controllo è strutturale e di conservazione, non una validazione XSD o una certificazione di conformità AKN.


## v0.6.2 — Identificativi interni e regressione AKN

- Separato il percorso interno univoco (`idInterno`) dall'identificativo di navigazione/redazionale (`id`), preservando gli ID semantici delle partizioni normative.
- La validazione del modello rileva le collisioni sul percorso interno comprensivo dei wrapper non normativi.
- Riconosciuto l'elemento AKN `ref` come elemento inline/presentazionale sia nel modello sia nell'audit lessicale.
- Inseriti nel corpus di test quattro AKN Senato e quattro XML Normattiva.
- Aggiunta la pagina browser `test/browser/id-regression.html` per la verifica di regressione sul corpus.
- Aggiornati i moduli JavaScript compilati e la versione dell'interfaccia a 0.6.2.
- Non modificata in questa versione la semantica delle doppie parentesi Normattiva: richiede un intervento dedicato sulle convenzioni di aggiornamento e sulle note.


## v0.6.3 — Regressione funzionale e formule Fetta 1

- Corrette le formule emendative per sostituzione testuale, sostituzione integrale, soppressione e inserimento di comma, nei casi coperti dal Catalogo v0.11.
- La numerazione della partizione è resa esplicita nel testo formulare senza contaminare il testo canonico del nodo.
- Aggiunto un test funzionale sul testo effettivo dell'A.S. 1308, articolo 1, comma 1, e una pagina browser per la prova con DOMParser e motore reali.
- Aggiunti controlli unitari sulle formule; suite Fetta 1: 7/7 PASS.
- La suite completa resta parzialmente bloccata dall'assenza locale della dipendenza `linkedom`; il test browser end-to-end è da eseguire in browser ordinario.

## 0.7.2 RC1 — Parsing semantico e navigazione

- Riconoscimento di contenuto normativo inserito tra doppie parentesi in `paragraph` senza `num` e in `article/heading/ins`.
- Separazione della rubrica dal testo normativo aggiunto (caso art. 12-bis D.L. 69/2013).
- Esclusione dei marker isolati `((29))` dalle partizioni normative.
- Abrogazione possibile per titoli e capi; rubriche modificabili indipendentemente dal contenitore.
- Navigazione indice-testo con scroll sul nodo selezionato.
- Import progetto disponibile solo dalla home.

## 0.7.3 RC1 — Apparato documentale e gerarchia dell'articolato
- Note `AGGIORNAMENTO (n)` e richiami `((n))` tipizzati e separati dall'articolato.
- Apparato degli aggiornamenti consultabile in coda all'articolo.
- Ricostruzione della gerarchia Titolo/Capo per la struttura osservata negli XML Normattiva del D.L. 69/2013.
- Titoli e Capi abrogabili; rubriche modificabili autonomamente.
- 42 test Node PASS; test browser predisposto ma non eseguito.
