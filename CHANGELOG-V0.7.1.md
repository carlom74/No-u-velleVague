# No(u)velle vague — Changelog v0.7.1

**Base:** v0.7.0 RC1, mantenuta invariata nel pacchetto storico.

## Correzioni incluse

### Parsing e perimetro novellabile
- La ricostruzione dell'albero AKN parte esclusivamente da `body`/`mainBody`.
- `preface`, `preamble`, `conclusions`, `attachments` e gli altri elementi esterni al body non entrano nell'indice normativo; sono conservati come componenti documentali non novellabili.
- Note e metadati editoriali collocati fuori dal body non diventano bersagli dell'editor.
- Le formule espresse di abrogazione/soppressione di articolo, comma, lettera e numero sono riconosciute con pattern ancorati all’inizio del testo della partizione; lo stato distingue abrogazione e soppressione.
- Le partizioni abrogate/soppresse e i relativi discendenti sono marcati non novellabili.
- Il motore applica un controllo di ammissibilità indipendente dalla UI: un intervento su un nodo non marcato `novellabile: true` viene bloccato.
- Gli elementi di articolazione (libro/parte/titolo/capo/sezione) restano navigabili ma non sono bersagli diretti di novella.
- Gli elementi AKN non riconosciuti non sono più presentati come voci selezionabili "sconosciute" nell'indice.

### Identificativi e progetti
- Gli identificativi semantici sono resi univoci anche quando partizioni omonime si trovano sotto wrapper differenti.
- Importazione di progetti 0.7.0 con normalizzazione deterministica degli ID semantici duplicati; la prima occorrenza conserva l'ID storico, le successive ricevono un suffisso di migrazione.
- Validazione distinta degli ID semantici e degli ID interni.
- Importazione progetto disponibile anche dalla home page.
- Esportazione `.nvw` con scelta del nome file.

### Diagnostica e interfaccia
- Distinti i conteggi degli elementi XML, nodi del modello, partizioni normative e partizioni novellabili.
- L'indice mostra sezioni documentali non interattive per parti iniziali, formula finale e allegati quando presenti.
- Le partizioni non novellabili restano consultabili, ma il form di intervento non è disponibile e viene esposta la motivazione.

## Limiti non risolti in questa versione
- Il riconoscimento di abrogazione/soppressione è basato sulle formule testuali espresse della fonte; non certifica autonomamente ogni possibile rappresentazione o caso redazionale atipico.
- La completezza rispetto all'intero atto pubblicato da Normattiva non è attestata dal solo parsing del file ricevuto.
- La sincronizzazione avanzata indice/testo/registro, la selezione testuale con disambiguazione delle occorrenze e l'evidenziazione per scenario restano nell'incremento successivo.
- Le formule delle aggregazioni e i metadati/footer degli export restano nell'incremento successivo.
- Il test browser end-to-end è predisposto ma deve essere eseguito in un browser reale; non viene dichiarato superato in questo report.
