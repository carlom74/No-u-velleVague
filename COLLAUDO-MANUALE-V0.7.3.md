# Collaudo manuale — No(u)velle vague 0.7.3 RC1

## A. L. 241/1990 — apparato aggiornamenti
1. Importare `legge_1990-08-07_n241__vig2026-01-01__ver2026-01-01.xml`.
2. Aprire l'art. 2-bis.
3. Verificare che il comma 1-bis sia visualizzato come partizione normativa vigente e novellabile.
4. Verificare che `((29))` non compaia nell'indice come comma.
5. Verificare che la nota `AGGIORNAMENTO (29)` sia mostrata nell'apparato documentale in coda all'articolo.
6. Attivare il richiamo 29 e verificare l'apertura/posizionamento sulla nota corrispondente.
7. Verificare che note e richiami non siano selezionabili come bersagli e non entrino nei conteggi delle partizioni normative.

## B. D.L. 69/2013 — gerarchia
1. Importare `decreto-legge_2013-06-21_n69__vig2026-01-01__ver2026-01-01.xml`.
2. Verificare che Titolo I, II e III siano nodi autonomi.
3. Verificare che Capo I, II, III del Titolo I siano figli del Titolo I e non fratelli del Titolo.
4. Verificare che la rubrica del Titolo III non includa il testo «CAPO I».
5. Verificare che la rubrica del Capo I sia autonoma.
6. Ripetere la verifica per Titolo II e i relativi Capi.

## C. Operazioni
1. Selezionare Titolo I: il form deve consentire abrogazione e modifica/soppressione della rubrica, non la sostituzione del contenitore come testo.
2. Selezionare Capo I del Titolo I: stesse operazioni ammesse.
3. Registrare abrogazione del Capo I, includerla in uno scenario e simulare.
4. Verificare che la simulazione rimuova il Capo dalla copia derivata, lasciando intatto il Titolo e la fonte originaria.
5. Verificare la formula localizzata: «Il capo I del titolo I è abrogato.»
6. Ripetere con abrogazione del Titolo I e verificare che i discendenti non siano più bersagli ammissibili nello scenario derivato.
7. Modificare la sola rubrica di un Titolo e di un Capo; verificare che i rispettivi testi e discendenti restino invariati.

## D. Regressione
- Ripetere i casi precedenti su XML completi, non soltanto sulle fixture ridotte.
- Annotare separatamente anomalie del parser, della gerarchia, della visualizzazione e del motore.
- Verificare che il testo base resti immutato dopo ogni simulazione.
