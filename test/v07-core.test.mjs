import test from 'node:test';import assert from 'node:assert/strict';
import {VERSION,walk,findNode,findPath,locator,validateOperation,addIntervention,analyzeRelations,makeScenario,setScenarioDecision,validateScenario,applyScenario,composeDocument,createProject,validateProject,normalizeImportedProject,proposeAggregations} from '../public/js/novella-core.js';
import {rilevaStatoPartizione} from '../public/js/model.js';
const node=(id,tipo,etichetta,testo='',figli=[])=>({id,idInterno:id,tipo,etichetta,rubrica:null,testo,eId:null,identificativoSorgente:null,eIdDuplicato:false,origine:'sintetico',attributi:{},figli,contenutoNonInterpretato:null,citato:false,metadati:{novellabile:['articolo','comma','capoverso','lettera','numero'].includes(tipo),classificazione:['articolo','comma','capoverso','lettera','numero'].includes(tipo)?'articolato_vigente':'elemento_accessorio',statoVigenza:'vigente_non_attestato'}});
const comma=node('art1-com1','comma','1','Il testo vigente disciplina la procedura amministrativa.');const art=node('art1','articolo','1','',[comma]);const base={schemaVersion:'1.0.0',id:'fixture',identita:{urn:'urn:test',titolo:'Legge di prova',tipo:'legge',numero:'1',data:'2020-01-01',versione:'vigente'},fonte:{tipo:'akn',acquisitaIl:'2026-11-18'},profilo:{commiNumerati:true},radice:node('atto','atto',null,'',[art]),diagnostica:[],statistiche:{nodi:3,testoCaratteri:52}};
const state=()=>({base:structuredClone(base),registry:[],relations:[],scenarios:[],activeScenarioId:null});
test('versione 0.7.3 identificata',()=>assert.equal(VERSION,'0.7.3'));
test('walk percorre tutti i nodi e findNode è deterministico',()=>{let ids=[];walk(base.radice,n=>ids.push(n.id));assert.deepEqual(ids,['atto','art1','art1-com1']);assert.equal(findNode(base.radice,'art1-com1').etichetta,'1');});
test('findPath restituisce la gerarchia completa',()=>assert.deepEqual(findPath(base.radice,'art1-com1').map(x=>x.id),['atto','art1','art1-com1']));
test('locator conserva articolo e comma',()=>assert.equal(locator(base.radice,'art1-com1'),'articolo 1 › comma 1'));
test('ammissibilità: sostituzione testo sul comma',()=>assert.equal(validateOperation(base.radice,'sostituzione_testo','art1-com1',{testoAtteso:'procedura',testoNuovo:'attività'}).esito,'ammessa'));
test('ammissibilità blocca testo non univoco',()=>assert.equal(validateOperation(base.radice,'sostituzione_testo','art1-com1',{testoAtteso:'a'}).esito,'bloccata'));
test('ammissibilità blocca operazione su tipo incompatibile',()=>assert.equal(validateOperation(base.radice,'abrogazione','atto').esito,'bloccata'));
test('registrazione conserva due operazioni confliggenti',()=>{const s=state();addIntervention(s,'abrogazione','art1-com1');addIntervention(s,'sostituzione_partizione','art1-com1',{testoNuovo:'Nuovo testo.'});assert.equal(s.registry.length,2);assert.equal(s.relations.length,1);assert.equal(s.relations[0].certainty,'certa');});
test('abrogazione e sostituzione stesso comma sono conflitto certo',()=>{const s=state();addIntervention(s,'abrogazione','art1-com1');addIntervention(s,'sostituzione_partizione','art1-com1',{testoNuovo:'Nuovo.'});assert.equal(s.relations[0].type,'incompatibilita_applicativa');});
test('scenario esclude la sostituzione e applica abrogazione',()=>{const s=state();const a=addIntervention(s,'abrogazione','art1-com1');const b=addIntervention(s,'sostituzione_partizione','art1-com1',{testoNuovo:'Nuovo.'});const sc=makeScenario(s,'Solo abrogazione');setScenarioDecision(sc,a.id,'incluso');setScenarioDecision(sc,b.id,'escluso');assert.equal(validateScenario(s,sc).status,'valido');const result=applyScenario(s,sc);assert.equal(result.atto.radice.figli[0].figli.length,0);assert.equal(s.base.radice.figli[0].figli.length,1);});
test('scenario incompatibile blocca applicazione congiunta',()=>{const s=state();const a=addIntervention(s,'abrogazione','art1-com1');const b=addIntervention(s,'sostituzione_partizione','art1-com1',{testoNuovo:'Nuovo.'});const sc=makeScenario(s);setScenarioDecision(sc,a.id,'incluso');setScenarioDecision(sc,b.id,'incluso');assert.equal(validateScenario(s,sc).status,'non_valido');assert.throws(()=>applyScenario(s,sc),/Scenario non valido/);});
test('scenario alternativo applica sostituzione integrale',()=>{const s=state();const a=addIntervention(s,'abrogazione','art1-com1');const b=addIntervention(s,'sostituzione_partizione','art1-com1',{testoNuovo:'Nuovo testo.'});const sc=makeScenario(s);setScenarioDecision(sc,a.id,'escluso');setScenarioDecision(sc,b.id,'incluso');assert.equal(applyScenario(s,sc).atto.radice.figli[0].figli[0].testo,'Nuovo testo.');});
test('sostituzione testuale è applicata su copia immutabile',()=>{const s=state();const a=addIntervention(s,'sostituzione_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'aggiornato'});const sc=makeScenario(s);setScenarioDecision(sc,a.id,'incluso');const out=applyScenario(s,sc);assert.match(out.atto.radice.figli[0].figli[0].testo,/aggiornato/);assert.match(s.base.radice.figli[0].figli[0].testo,/vigente/);});
test('inserimento testuale dopo ancora',()=>{const s=state();const a=addIntervention(s,'inserimento_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:' e applicabile'});const sc=makeScenario(s);setScenarioDecision(sc,a.id,'incluso');assert.match(applyScenario(s,sc).atto.radice.figli[0].figli[0].testo,/vigente e applicabile/);});
test('relazione gerarchica certa per abrogazione articolo e modifica comma',()=>{const s=state();addIntervention(s,'abrogazione','art1');addIntervention(s,'sostituzione_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'nuovo'});assert.equal(s.relations[0].type,'conflitto_gerarchico');assert.equal(s.relations[0].certainty,'certa');});
test('compositore produce blocco tracciabile',()=>{const s=state();const r=addIntervention(s,'sostituzione_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'aggiornato'});const sc=makeScenario(s);setScenarioDecision(sc,r.id,'incluso');const d=composeDocument(s,sc);assert.equal(d.blocks.length,1);assert.deepEqual(d.blocks[0].interventionIds,[r.id]);assert.match(d.text,/aggiornato/);});
test('progetto esportabile e validabile round-trip',()=>{const s=state();const r=addIntervention(s,'sostituzione_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'nuovo'});const sc=makeScenario(s);setScenarioDecision(sc,r.id,'incluso');const p=createProject({...s,activeScenarioId:sc.id});assert.equal(validateProject(JSON.parse(JSON.stringify(p))),true);});
test('progetto alterato è rifiutato',()=>{const p={formatId:'bad'};assert.throws(()=>validateProject(p),/non valido/);});
test('conflitto non cambia stato o identità dei record',()=>{const s=state();const a=addIntervention(s,'abrogazione','art1-com1');const b=addIntervention(s,'sostituzione_partizione','art1-com1',{testoNuovo:'Nuovo.'});assert.equal(s.registry.find(x=>x.id===a.id).status,'confermato');assert.equal(s.registry.find(x=>x.id===b.id).status,'confermato');});
test('aggregazione proposta e validata senza fondere gli interventi',()=>{const s=state();const a=addIntervention(s,'sostituzione_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'attuale'});const extra=node('art1-com2','comma','2','Ulteriore disposizione.');s.base.radice.figli[0].figli.push(extra);const b=addIntervention(s,'sostituzione_testo','art1-com2',{testoAtteso:'Ulteriore',testoNuovo:'Altra'});const sc=makeScenario(s);setScenarioDecision(sc,a.id,'incluso');setScenarioDecision(sc,b.id,'incluso');const groups=proposeAggregations(s,sc);assert.equal(groups.length,1);assert.equal(groups[0].interventionIds.length,2);const d=composeDocument(s,sc,groups);assert.equal(d.blocks.length,1);assert.equal(d.blocks[0].interventionIds.length,2);assert.equal(s.registry.length,2);});
test('intervento annullato non è applicato nello scenario',()=>{const s=state();const r=addIntervention(s,'sostituzione_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'nuovo'});r.status='annullato';const sc=makeScenario(s);setScenarioDecision(sc,r.id,'incluso');assert.equal(validateScenario(s,sc).included.length,0);});
test('formule candidate sono marcate e non presentate come attestate',()=>{const s=state();const r=addIntervention(s,'inserimento_testo','art1-com1',{testoAtteso:'vigente',testoNuovo:'nuovo'});assert.equal(r.redaction.status,'formula_candidata');const sc=makeScenario(s);setScenarioDecision(sc,r.id,'incluso');const d=composeDocument(s,sc);assert.equal(d.blocks[0].certainty,'formula_candidata');assert.match(d.text,/FORMULA CANDIDATA/);});

test('una partizione marcata abrogata non è novellabile',()=>{const n=node('art1-com2','comma','2','COMMA ABROGATO DAL D.LGS. 1/2020.');n.metadati={novellabile:false,statoVigenza:'abrogata',motivazioneNonNovellabile:'Partizione abrogata.'};assert.equal(validateOperation({tipo:'atto',id:'atto',figli:[n]},'abrogazione','art1-com2').esito,'bloccata');assert.throws(()=>addIntervention({base:{radice:{tipo:'atto',id:'atto',figli:[n]}},registry:[],relations:[]},'abrogazione','art1-com2'),/Partizione abrogata/);});
test('importazione progetto normalizza ID semantici duplicati della 0.7.0',()=>{const duplicate=node('com1','comma','1','Prima occorrenza.');const second=node('com1','comma','1','Seconda occorrenza.');const p={formatId:'no-velle-vague-project',formatVersion:'0.7.0',base:{radice:node('atto','atto',null,'',[node('art1','articolo','1','',[duplicate,second])])},registry:[],relations:[],scenarios:[],activeScenarioId:null};const migrated=normalizeImportedProject(p);const ids=[];walk(migrated.base.radice,n=>ids.push(n.id));assert.equal(new Set(ids).size,ids.length);assert.equal(migrated.base.radice.figli[0].figli[0].id,'com1');assert.equal(migrated.base.radice.figli[0].figli[1].id,'com1~import-2');assert.equal(migrated.migrationDiagnostics[0].code,'duplicate-semantic-ids-normalized');assert.equal(validateProject(migrated),true);});
test('un progetto senza bersagli novellabili non abilita operazioni su nodi accessori',()=>{const accessory=node('annex1','allegato','A','Testo allegato.');accessory.metadati.novellabile=false;assert.equal(validateOperation({tipo:'atto',id:'atto',figli:[accessory]},'sostituzione_testo','annex1',{testoAtteso:'Testo',testoNuovo:'Nuovo'}).esito,'bloccata');});

test('parser classifica le formule espresse di abrogazione/soppressione',()=>{assert.equal(rilevaStatoPartizione('articolo','((ARTICOLO ABROGATO DALLA L. 1/2020))'),'abrogata');assert.equal(rilevaStatoPartizione('comma','COMMA SOPPRESSO DALLA L. 1/2020.'),'soppressa');assert.equal(rilevaStatoPartizione('lettera','((LETTERA ABROGATA DAL D.LGS. 1/2020))'),'abrogata');assert.equal(rilevaStatoPartizione('numero','NUMERO SOPPRESSO DAL D.LGS. 1/2020.'),'soppressa');assert.equal(rilevaStatoPartizione('comma','Il comma abrogato dalla legge è richiamato in questa disposizione.'),null);});

test('abrogazione di titolo e capo è ammessa solo se classificati novellabili', async () => {
  const { validateOperation, makeScenario, addIntervention, applyScenario } = await import('../public/js/novella-core.js');
  const base = { id:'atto', tipo:'atto', etichetta:null, testo:'', rubrica:null, metadati:{}, figli:[
    {id:'titolo-I',tipo:'titolo',etichetta:'I',testo:'',rubrica:'Disposizioni generali',metadati:{novellabile:true},figli:[
      {id:'capo-I',tipo:'capo',etichetta:'I',testo:'',rubrica:'Principi',metadati:{novellabile:true},figli:[]}
    ]}
  ]};
  assert.equal(validateOperation(base,'abrogazione','titolo-I').esito,'ammessa');
  assert.equal(validateOperation(base,'abrogazione','capo-I').esito,'ammessa');
  base.figli[0].metadati.novellabile=false;
  assert.equal(validateOperation(base,'abrogazione','titolo-I').esito,'bloccata');
});

test('v0.7.3: titolo e capo sono bersagli abrogabili e rubricabili',()=>{
 const capo=node('capo1','capo','CAPO I','',[node('art2','articolo','2','',[node('com1','comma','1','Testo.')])]);
 capo.rubrica='Disposizioni generali';capo.metadati={...capo.metadati,novellabile:true,classificazione:'struttura_articolato'};
 const titolo=node('tit1','titolo','TITOLO I','',[capo]);titolo.rubrica='Disposizioni principali';titolo.metadati={...titolo.metadati,novellabile:true,classificazione:'struttura_articolato'};
 const root=node('atto','atto',null,'',[titolo]);
 assert.equal(validateOperation(root,'abrogazione','tit1').esito,'ammessa');
 assert.equal(validateOperation(root,'abrogazione','capo1').esito,'ammessa');
 assert.equal(validateOperation(root,'sostituzione_rubrica','tit1',{testoNuovo:'Nuovo titolo'}).esito,'ammessa');
 assert.equal(validateOperation(root,'sostituzione_rubrica','capo1',{testoNuovo:'Nuovo capo'}).esito,'ammessa');
});
test('v0.7.3: simulazione abrogazione capo conserva il titolo e formula il riferimento gerarchico',()=>{
 const capo=node('capo1','capo','CAPO I','',[node('art2','articolo','2','',[node('com1','comma','1','Testo.')])]);capo.rubrica='Disposizioni generali';capo.metadati={...capo.metadati,novellabile:true};
 const titolo=node('tit1','titolo','TITOLO I','',[capo]);titolo.rubrica='Disposizioni principali';titolo.metadati={...titolo.metadati,novellabile:true};
 const s={base:{radice:node('atto','atto',null,'',[titolo])},registry:[],relations:[],scenarios:[],activeScenarioId:null};
 const r=addIntervention(s,'abrogazione','capo1');const sc=makeScenario(s,'Abrogazione capo');setScenarioDecision(sc,r.id,'incluso');
 const out=applyScenario(s,sc);assert.equal(out.atto.radice.figli[0].figli.length,0);assert.equal(s.base.radice.figli[0].figli.length,1);
 assert.match(composeDocument(s,sc).text,/Il capo I del titolo I è abrogato\./);
});
test('v0.7.3: le note di aggiornamento non sono bersagli normativi',()=>{
 const note=node('nota29','nota-aggiornamento','29','Il D.L. ha disposto...',[]);note.metadati={tipoContenuto:'nota_aggiornamento',nonNovellabile:true};
 const root=node('atto','atto',null,'',[note]);
 assert.equal(validateOperation(root,'abrogazione','nota29').esito,'bloccata');
});
test('v0.7.3: migrazione progetto 0.7.2 riabilita Titoli e Capi vigenti e mantiene bloccati i discendenti abrogati',()=>{
 const capo=node('capo1','capo','CAPO I','',[node('art2','articolo','2','',[node('com1','comma','1','Testo.')])]);capo.metadati={...capo.metadati,novellabile:false,statoVigenza:'vigente_non_attestato'};
 const titolo=node('tit1','titolo','TITOLO I','',[capo]);titolo.metadati={...titolo.metadati,novellabile:false,statoVigenza:'vigente_non_attestato'};
 const p={formatId:'no-velle-vague-project',formatVersion:'0.7.2',base:{radice:node('atto','atto',null,'',[titolo])},registry:[],relations:[],scenarios:[],activeScenarioId:null};
 const migrated=normalizeImportedProject(p);const t=migrated.base.radice.figli[0],c=t.figli[0];assert.equal(t.metadati.novellabile,true);assert.equal(c.metadati.novellabile,true);
 const repealed=node('tit2','titolo','TITOLO II','',[node('art3','articolo','3','',[node('com2','comma','1','Testo.')])]);repealed.rubrica='TITOLO ABROGATO';repealed.metadati={novellabile:false};
 const p2={formatId:'no-velle-vague-project',formatVersion:'0.7.2',base:{radice:node('atto','atto',null,'',[repealed])},registry:[],relations:[],scenarios:[],activeScenarioId:null};
 const m2=normalizeImportedProject(p2);assert.equal(m2.base.radice.figli[0].metadati.statoVigenza,'abrogata');assert.equal(m2.base.radice.figli[0].figli[0].metadati.novellabile,false);
});
