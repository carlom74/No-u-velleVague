# Collaudo manuale — No(u)velle vague 0.7.2 RC1

## A. L. 241/1990
1. Importare `test/fixtures/atti/legge_1990-08-07_n241__vig2026-01-01__ver2026-01-01.xml`.
2. Verificare che art. 2-bis, comma 1-bis sia visualizzato come partizione autonoma e sia novellabile.
3. Verificare che il marker `((29))` non compaia come comma normativo modificabile.
4. Verificare che art. 31 sia visualizzato come abrogato e non novellabile.
5. Selezionare art. 2-bis e poi il comma 1-bis dall'indice: il testo deve scorrere sul bersaglio.

## B. D.L. 69/2013
1. Importare `test/fixtures/atti/decreto-legge_2013-06-21_n69__vig2026-01-01__ver2026-01-01.xml`.
2. Verificare art. 12-bis: rubrica autonoma e testo aggiunto ricostruito come comma 1.
3. Verificare che il comma aggiunto sia novellabile e che il testo non risulti interamente formattato come rubrica o contenuto accessorio.
4. Verificare art. 6 abrogato e non novellabile.

## C. Titoli e capi
1. Selezionare un titolo e un capo vigenti.
2. Verificare che le operazioni disponibili siano limitate all'abrogazione del contenitore e alla modifica/soppressione della rubrica.
3. Verificare che il contenuto discendente non venga trasformato in bersaglio unico del contenitore.

## D. Persistenza e home
1. Esportare un progetto `.nvw` e rientrare alla home.
2. Importare il progetto dalla home.
3. Verificare che l'importazione non sia esposta nel workspace.
4. Verificare il ripristino automatico dopo refresh.

## E. Navigazione
1. Selezionare più partizioni dall'indice, anche in fondo all'atto.
2. Verificare lo scroll del testo fino alla partizione corrispondente.

Annotare separatamente PASS, FAIL, NON ESEGUITO e BLOCCATO; non considerare il test harness automatico come sostitutivo del collaudo funzionale.
