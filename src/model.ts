/** Modello normativo canonico No(u)velle vague — prima implementazione.
 * Il modello conserva la fonte, distingue struttura/testo e non assume eId univoci.
 */
import type { Articolo, Nodo as NodoParser } from './parser.ts';

export type TipoPartizione = 'atto'|'libro'|'parte'|'titolo'|'capo'|'sezione'|'articolo'|'comma'|'capoverso'|'lettera'|'numero'|'allegato'|'tabella'|'nota'|'nota-aggiornamento'|'richiamo-aggiornamento'|'periodo'|'frase'|'parola'|'intervallo'|'elemento'|'testo-citato'|'sconosciuto';
export interface Diagnostica { codice:string; severita:'info'|'avviso'|'errore'; messaggio:string; percorso?:string }
export interface ProfiloStrutturale {
  id:string; commiNumerati:boolean; partizioni:TipoPartizione[]; alfabetoLettere:string[];
  numerazioneAggiuntiva:{ primaPartizione:string; dopoUltima:string; intermedia:string; riusoNumeriAbrogati:boolean };
  riferimenti:{ articoloConCommaUnicoNonNumerato:string };
}
export const PROFILO_STANDARD:ProfiloStrutturale = {
  id:'profilo-normativo-standard', commiNumerati:true,
  partizioni:['libro','parte','titolo','capo','sezione','articolo','comma','capoverso','lettera','numero'],
  alfabetoLettere:['a','b','c','d','e','f','g','h','i','l','m','n','o','p','q','r','s','t','u','v','z'],
  numerazioneAggiuntiva:{primaPartizione:'zero-prefisso',dopoUltima:'bis-ter',intermedia:'sottoarticolazione',riusoNumeriAbrogati:false},
  riferimenti:{articoloConCommaUnicoNonNumerato:'articolo'}
};
export interface NodoNormativo {
  /** ID di navigazione/redazionale (semantico per le partizioni normative). */
  id:string;
  /** Percorso interno univoco dell'albero, comprensivo dei wrapper non normativi. */
  idInterno:string;
  tipo:TipoPartizione; etichetta:string|null; rubrica:string|null; testo:string;
  eId:string|null; identificativoSorgente:string|null; eIdDuplicato:boolean; origine:'akn'|'normattiva-html'|'ricostruito'|'sintetico';
  attributi:Record<string,string>; figli:NodoNormativo[]; contenutoNonInterpretato:string|null;
  citato:boolean; metadati:Record<string,unknown>;
}
export type TipoBersaglio = 'partizione'|'capoverso'|'periodo'|'parola'|'espressione'|'intervallo';
export interface AncoraTestuale {
  nodoId:string; testoAtteso:string; contestoPrecedente?:string; contestoSuccessivo?:string;
  occorrenza?:number; intervallo?:{inizio:number;fine:number};
}
export interface BersaglioNormativo {
  tipo:TipoBersaglio; nodoId:string; ancora?:AncoraTestuale; estremi?:{inizio:AncoraTestuale;fine:AncoraTestuale};
}
export type EsitoRisoluzioneAncora =
 | {stato:'risolta';nodoId:string;inizio:number;fine:number;occorrenza:number}
 | {stato:'assente';nodoId:string;messaggio:string}
 | {stato:'ambigua';nodoId:string;occorrenze:number[];messaggio:string}
 | {stato:'contesto-non-corrispondente';nodoId:string;occorrenze:number[];messaggio:string};
export interface AttoCanonico {
  schemaVersion:'1.1.0'; id:string; identita:{ urn:string|null; titolo:string|null; tipo:string|null; numero:string|null; data:string|null; versione:string|null };
  fonte:{ tipo:'normattiva-html'|'akn'; acquisitaIl:string; nomeFile?:string; xmlOriginale?:string };
  profilo:ProfiloStrutturale; radice:NodoNormativo; diagnostica:Diagnostica[];
  indiceEid:Record<string,string[]>; statistiche:{ nodi:number; testoCaratteri:number; nodiXml?:number; partizioniNormative?:number; partizioniNovellabili?:number; testoApparatoCaratteri?:number };
}
const slug=(s:string)=>s.normalize('NFKD').replace(/[^\w.-]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'nodo';
function node(id:string,tipo:TipoPartizione,etichetta:string|null,testo:string,origine:NodoNormativo['origine'],figli:NodoNormativo[]=[]):NodoNormativo {
 return {id,idInterno:id,tipo,etichetta,rubrica:null,testo,eId:null,identificativoSorgente:null,eIdDuplicato:false,origine,attributi:{},figli,contenutoNonInterpretato:null,citato:false,metadati:{}};
}
function fromParser(n:NodoParser,path:string):NodoNormativo {
 const x=node(path,n.tipo,n.etichetta||null,n.testo,'normattiva-html',n.figli.map((c,i)=>fromParser(c,`${path}/${c.tipo}-${slug(c.etichetta||String(i+1))}`)));
 x.metadati={marca:n.marca,implicito:n.implicito,inserito:n.inserito,continuazioni:n.continuazioni,origineParser:n.origine,novellabile:['comma','capoverso','lettera','numero'].includes(n.tipo),classificazione:'articolato_vigente',statoVigenza:'vigente_non_attestato'}; return x;
}
export function daArticoliNormattiva(articoli:Articolo[], meta:Partial<AttoCanonico['identita']>={}, urn:string|null=null):AttoCanonico {
 const diagnostica:Diagnostica[]=[];
 const children=articoli.map((a,i)=>{
   const id=`atto/articolo-${slug(a.numero||String(i+1))}`;
   const art=node(id,'articolo',a.numero,a.commi.map(c=>`${c.marca}${c.testo}${c.continuazioni.map(k=>k.testo).join('')}`).join('\n'),'normattiva-html',a.commi.map((c,j)=>fromParser(c,`${id}/${c.tipo}-${slug(c.etichetta||String(j+1))}`)));
   art.rubrica=a.rubrica; art.metadati={note:a.note,aggiornamenti:a.aggiornamenti,piatto:a.piatto,tabella:a.tabella,conservazione:a.conservazione,novellabile:true,classificazione:'articolato_vigente',statoVigenza:'vigente_non_attestato'};
   a.avvisi.forEach(v=>diagnostica.push({codice:v.codice,severita:'avviso',messaggio:v.messaggio,percorso:id}));
   if(!a.conservazione.ok) diagnostica.push({codice:'conservazione-non-verificata',severita:'errore',messaggio:a.conservazione.dettaglio||'Conservazione non verificata',percorso:id});
   return art;
 });
 return finalize({schemaVersion:'1.1.0',id:`atto-${slug(urn||meta.urn||'normattiva')}`,identita:{urn,titolo:meta.titolo??null,tipo:meta.tipo??null,numero:meta.numero??null,data:meta.data??null,versione:meta.versione??null},fonte:{tipo:'normattiva-html',acquisitaIl:new Date().toISOString()},profilo:structuredClone(PROFILO_STANDARD),radice:node('atto','atto',null,'','normattiva-html',children),diagnostica,indiceEid:{},statistiche:{nodi:0,testoCaratteri:0}});
}
const MAP:Record<string,TipoPartizione>={
 akomaNtoso:'atto',act:'atto',bill:'atto',doc:'atto',body:'elemento',mainBody:'elemento',
 book:'libro',part:'parte',title:'titolo',chapter:'capo',section:'sezione',article:'articolo',
 paragraph:'comma',subparagraph:'capoverso',point:'lettera',indent:'numero',step:'numero',
 list:'elemento',intro:'elemento',content:'elemento',hcontainer:'elemento',
 annex:'allegato',table:'tabella',tr:'elemento',td:'elemento',th:'elemento',container:'elemento',attachments:'elemento',attachment:'elemento',
 // Elementi inline/presentazionali riconosciuti: non sono partizioni normative, ma non vanno segnalati come tag ignoti.
 p:'elemento',ref:'elemento',i:'elemento',b:'elemento',span:'elemento',eol:'elemento',img:'elemento',br:'elemento',u:'elemento',sup:'elemento',sub:'elemento',a:'elemento',del:'elemento',ins:'elemento',mark:'elemento',note:'nota',
 quotedText:'testo-citato',quotedStructure:'testo-citato',quotedBlock:'testo-citato',
};
const IGNORE=new Set(['num','heading','meta','authorialNote','remark','identification','lifecycle','workflow','references','proprietary','presentation']);
function localName(el:Element):string { return (el.localName||el.tagName).replace(/^.*:/,''); }
/** Usa childNodes anziché Element.children: è più robusto con XML namespaced e DOMParser. */
function elementChildren(el:Element):Element[] { return Array.from(el.childNodes).filter((n):n is Element=>n.nodeType===1) as Element[]; }
function directText(el:Element):string {
 // Estrae il testo appartenente al nodo, attraversando i contenitori AKN
 // (content, p, intro, list), ma senza inglobare il testo di partizioni
 // normative annidate: paragraph, point, article, ecc.
 const out:string[]=[];
 const structural=new Set(['book','part','title','chapter','section','article','paragraph','subparagraph','point','indent','step','annex','quotedText','quotedStructure','quotedBlock']);
 const excluded=new Set([...IGNORE,'num','heading','meta','authorialNote','remark']);
 const walk=(n:Node,isRoot=false)=>{
  for(const c of Array.from(n.childNodes)){
   if(c.nodeType===3){out.push(c.textContent||'');continue;}
   if(c.nodeType!==1)continue;
   const child=c as Element; const name=localName(child);
   if(excluded.has(name))continue;
   if(structural.has(name))continue;
   walk(child);
  }
 };
 walk(el,true);
 return out.join('').replace(/[\t\r\n ]+/g,' ').replace(/\s+([,.;:!?])/g,'$1').trim();
}
function xmlNode(el:Element,path:string,diagnostica:Diagnostica[],eidSeen:Map<string,string[]>):NodoNormativo {
 const local=localName(el);let tipo=MAP[local]||'sconosciuto';
 const eid=el.getAttribute('eId'),sourceId=el.getAttribute('id');
 const id=`${path}/${slug(sourceId||eid||`${local}-${Array.from(el.parentElement?.children||[]).indexOf(el)+1}`)}`;
 const childElements=elementChildren(el),num=childElements.find(c=>localName(c)==='num'),heading=childElements.find(c=>localName(c)==='heading');
 let children=childElements.filter(c=>!IGNORE.has(localName(c))&&!['num','heading'].includes(localName(c))).map((c,i)=>xmlNode(c,`${id}/${localName(c)}-${i+1}`,diagnostica,eidSeen));
 let label=num?.textContent?.replace(/\s+/g,' ').trim()||null;
 let bodyText=directText(el),headingText=heading?.textContent?.replace(/[\r\n\t]+/g,' ').trim()||null;
 const insertedParagraph=local==='paragraph'&&!label&&/^\s*\(\(\s*\d+(?:-[a-z]+)?\s*\./i.test(bodyText);
 const updateMatch=local==='paragraph'?/^\s*-{3,}\s*AGGIORNAMENTO\s*\((\d+)\)\s*([\s\S]*)$/i.exec(bodyText):null;
 const referenceMatch=local==='paragraph'?/^\s*\(\(\s*(\d+)\s*\)\)\s*$/.exec(bodyText):null;
 if(updateMatch)tipo='nota-aggiornamento';if(referenceMatch)tipo='richiamo-aggiornamento';
 if(insertedParagraph){const m=/^\s*\(\(\s*(\d+(?:-[a-z]+)?)\.\s*/i.exec(bodyText);if(m){label=`${m[1]}.`;bodyText=bodyText.slice(m[0].length).replace(/\s*\)\)\s*$/,'').trim();}}
 let headingInserted:{rubric:string|null;text:string}|null=null;
 if(local==='article'&&headingText&&/^\s*\(\(/.test(headingText)){
  const inner=headingText.replace(/^\s*\(\(\s*/,'').replace(/\s*\)\)\s*$/,'').trim(),m=/^\(([^)]+)\)\s*/.exec(inner),rubric=m?m[1].trim():null,rest=m?inner.slice(m[0].length).trim():inner;
  headingInserted={rubric,text:rest};headingText=rubric;
  const pm=/^(\d+(?:-[a-z]+)?)\.\s*([\s\S]*)$/i.exec(rest);
  if(pm){const para=node(`${id}/paragraph-inserted-${pm[1]}`,'comma',`${pm[1]}.`,pm[2].replace(/\s*\)\)\s*$/,'').trim(),'akn',[]);para.metadati={inserito:true,origineInserimento:'akn-heading-ins',marcatoriNormattiva:'((...))'};children.push(para);}
 }
 const x=node(id,tipo,label,updateMatch?updateMatch[2].trim():bodyText,'akn',children);x.eId=eid;x.identificativoSorgente=sourceId||null;x.rubrica=local==='chapter'?headingText:(headingText?headingText.replace(/\s+/g,' ').trim():null);x.metadati={...x.metadati,idModelloSorgente:id};
 if(insertedParagraph||headingInserted)x.metadati={...x.metadati,inserito:true,origineInserimento:headingInserted?'akn-heading-ins':'akn-paragraph-ins',marcatoriNormattiva:'((...))'};
 if(updateMatch)x.metadati={...x.metadati,tipoContenuto:'nota_aggiornamento',numeroAggiornamento:updateMatch[1],nonNovellabile:true,classificazione:'apparato_aggiornamenti'};
 if(referenceMatch)x.metadati={...x.metadati,tipoContenuto:'richiamo_aggiornamento',numeroAggiornamento:referenceMatch[1],nonNovellabile:true,classificazione:'apparato_aggiornamenti'};
 for(const a of Array.from(el.attributes))x.attributi[a.name]=a.value;
 if(local==='article'){const notes=children.filter(c=>c.tipo==='nota-aggiornamento').map(c=>({id:c.id,numero:c.metadati.numeroAggiornamento||null,testo:c.testo,fonte:'Normattiva',richiamata:false}));const refs=children.filter(c=>c.tipo==='richiamo-aggiornamento').map(c=>({id:c.id,numero:c.metadati.numeroAggiornamento||null,testoOriginale:c.testo}));const byNumber=new Map(notes.filter(n=>n.numero).map(n=>[String(n.numero),n]));refs.forEach(r=>{const note=byNumber.get(String(r.numero));if(note)note.richiamata=true;});const inlineRefs:{nodoId:string;numero:string;marcatore:string}[]=[];const collect=(n:NodoNormativo)=>{const re=/\(\(\s*(\d+)\s*\)\)/g;let m:RegExpExecArray|null;while((m=re.exec(n.testo||'')))inlineRefs.push({nodoId:n.id,numero:m[1],marcatore:m[0]});n.figli.forEach(collect);};children.filter(c=>!['nota-aggiornamento','richiamo-aggiornamento'].includes(c.tipo)).forEach(collect);inlineRefs.forEach(r=>{const note=byNumber.get(String(r.numero));if(note)note.richiamata=true;});x.metadati={...x.metadati,noteAggiornamento:notes,richiamiAggiornamento:[...refs,...inlineRefs],apparatoAggiornamenti:{conteggioNote:notes.length,conteggioRichiami:refs.length+inlineRefs.length}};x.figli=children.filter(c=>!['nota-aggiornamento','richiamo-aggiornamento'].includes(c.tipo));}
 if(eid){const paths=eidSeen.get(eid)||[];paths.push(id);eidSeen.set(eid,paths);}
 if(tipo==='sconosciuto'){x.contenutoNonInterpretato=new XMLSerializer().serializeToString(el);diagnostica.push({codice:'akn-elemento-non-mappato',severita:'info',messaggio:`Elemento AKN non mappato: ${local}; conservato integralmente.`,percorso:id});}
 if(local==='hcontainer'&&el.getAttribute('name'))x.metadati={...x.metadati,nomeContenitore:el.getAttribute('name')};
 if(['table','tr','td','th'].includes(local))x.metadati={...x.metadati,nomeElementoAkn:local,ruoloTabellare:({table:'tabella',tr:'riga',td:'cella',th:'cella-intestazione'} as Record<string,string>)[local]};
 if(['p','ref','i','b','span','eol','img','br','u','sup','sub','a','del','ins','mark'].includes(local))x.metadati={...x.metadati,categoriaAkn:'presentazione-inline'};
 if(['quotedText','quotedStructure','quotedBlock'].includes(local))x.citato=true;
 return x;
}
const NORMATIVE_TYPES=new Set<TipoPartizione>(['articolo','comma','capoverso','lettera','numero']);
const REPEALED_MARKERS:{scope:TipoPartizione;status:string;re:RegExp}[]=[
 {scope:'titolo',status:'abrogata',re:/^\s*(?:\(\s*)*TITOLO\s+(?:ABROGATO|SOPPRESSO)\b/i},
 {scope:'capo',status:'abrogata',re:/^\s*(?:\(\s*)*CAPO\s+(?:ABROGATO|SOPPRESSO)\b/i},
 {scope:'articolo',status:'abrogata',re:/^\s*(?:\(\s*)*ARTICOLO\s+(?:ABROGATO|SOPPRESSO)\b/i},
 {scope:'comma',status:'abrogata',re:/^\s*(?:\(\s*)*COMMA\s+(?:ABROGATO|SOPPRESSO)\b/i},
 {scope:'lettera',status:'abrogata',re:/^\s*(?:\(\s*)*LETTERA\s+(?:ABROGATA|SOPPRESSA)\b/i},
 {scope:'numero',status:'abrogata',re:/^\s*(?:\(\s*)*NUMERO\s+(?:ABROGATO|SOPPRESSO)\b/i},
];
export function rilevaStatoPartizione(tipo:TipoPartizione,testo:string):string|null{const t=String(testo||''),marker=REPEALED_MARKERS.find(x=>x.scope===tipo&&x.re.test(t));return marker?(/SOPPRESS/i.test(t)?'soppressa':'abrogata'):null;}
function testoDiscendente(n:NodoNormativo):string{return [n.rubrica||'',n.testo||'',...n.figli.map(testoDiscendente)].join(' ');}
function classificaNodoArticolato(n:NodoNormativo,parentBlocked=false):void {
 const markerCandidates=['articolo','titolo','capo'].includes(n.tipo)?[n.etichetta||'',n.rubrica||'',n.testo||'',...n.figli.map(testoDiscendente)]:[n.testo||''];
 const status=markerCandidates.map(t=>rilevaStatoPartizione(n.tipo,t)).find(Boolean)||null,cited=!!n.citato||!!n.metadati.sottoalberoCitato;
 const group=['libro','parte','titolo','capo','sezione'].includes(n.tipo),normative=NORMATIVE_TYPES.has(n.tipo),abrogableContainer=['titolo','capo'].includes(n.tipo),blocked=parentBlocked||!!status||cited;
 n.metadati={...n.metadati,classificazione:cited?'testo-citato':group?'struttura_articolato':normative?'articolato_vigente':n.tipo==='allegato'?'allegato_non_novellabile':'elemento_accessorio',statoVigenza:status||(parentBlocked?'contenuto_di_partizione_non_vigente':'vigente_non_attestato'),novellabile:(normative||abrogableContainer)&&!blocked,motivazioneNonNovellabile:cited?'Testo citato: non è parte dell’articolato modificabile.':status?'La fonte identifica espressamente la partizione come abrogata o soppressa.':parentBlocked?'La partizione appartiene a un contenitore abrogato o soppresso.':group&&!abrogableContainer?'Elemento di articolazione e navigazione: è novellabile la rubrica, non il contenitore.':!normative&&!abrogableContainer?'Elemento documentale o accessorio, non appartenente alle partizioni novellabili.':null};
 n.figli.forEach(c=>classificaNodoArticolato(c,blocked));
}

function stableToken(n:NodoNormativo,index:number):string {
 const t=n.tipo; let label=(n.etichetta||'').trim();
 // Le etichette AKN degli articoli possono includere la sigla redazionale (es. 'Art. 3').
 if(t==='articolo') label=label.replace(/^art(?:icolo)?\.?\s*/i,'');
 const raw=label.toLowerCase().replace(/[^a-z0-9]+/g,'');
 const prefix:Record<string,string>={articolo:'art',comma:'com',lettera:'let',numero:'num',libro:'lib',parte:'par',titolo:'tit',capo:'cap',sezione:'sez',allegato:'all','testo-citato':'cit'};
 if(t==='atto')return 'atto';
 if(t==='elemento')return `el${index+1}`;
 if(t==='testo-citato')return `cit${index+1}`;
 return `${prefix[t]||t}${raw||index+1}`;
}
function assegnaIdStabili(n:NodoNormativo,parentSemantico='',parentInterno='atto',wrappers:{value:number}={value:0},used:Map<string,number>=new Map()):void {
 const counts=new Map<string,number>();n.figli.forEach((c,i)=>{const base=stableToken(c,i),count=(counts.get(base)||0)+1;counts.set(base,count);const suffix=`${base}${count>1?`-${count}`:''}`,structural=!['elemento','atto'].includes(c.tipo);let next=structural?(parentSemantico?`${parentSemantico}-${suffix}`:suffix):parentSemantico;if(structural){const seen=(used.get(next)||0)+1;used.set(next,seen);if(seen>1)next=`${next}~${seen}`;}const nextInternal=`${parentInterno}/${suffix}${structural?'':`#${++wrappers.value}`}`;c.id=structural?next:`atto-wrapper${wrappers.value}`;c.idInterno=nextInternal;if(c.citato||n.citato){c.citato=true;c.metadati={...c.metadati,sottoalberoCitato:true};}assegnaIdStabili(c,next,nextInternal,wrappers,used);});
}
function finalize(a:AttoCanonico):AttoCanonico {
 a.radice.idInterno='atto';assegnaIdStabili(a.radice,'','atto');const sourceToStable=new Map<string,string>();
 const collectStable=(n:NodoNormativo)=>{const source=n.metadati.idModelloSorgente;if(typeof source==='string')sourceToStable.set(source,n.id);n.figli.forEach(collectStable);};collectStable(a.radice);
 const remap=(n:NodoNormativo)=>{const refs=n.metadati.richiamiAggiornamento;if(Array.isArray(refs))n.metadati.richiamiAggiornamento=refs.map((r:any)=>r.nodoId?{...r,nodoId:sourceToStable.get(r.nodoId)||r.nodoId}:r);n.figli.forEach(remap);};remap(a.radice);
 const ids=new Map<string,string[]>();let count=0,chars=0,apparatusChars=0,parts=0,editable=0;
 const walk=(n:NodoNormativo)=>{count++;chars+=n.testo.length;const notes=n.metadati.noteAggiornamento;if(Array.isArray(notes))apparatusChars+=(notes as any[]).reduce((sum,note)=>sum+String(note.testo||'').length,0);if(NORMATIVE_TYPES.has(n.tipo)){parts++;if(n.metadati.novellabile===true)editable++;}if(n.eId){const xs=ids.get(n.eId)||[];xs.push(n.id);ids.set(n.eId,xs);}n.figli.forEach(walk);};walk(a.radice);
 for(const [eid,paths] of ids)if(paths.length>1){paths.forEach(p=>{const n=findNode(a.radice,p);if(n)n.eIdDuplicato=true;});a.diagnostica.push({codice:'eid-duplicato',severita:'avviso',messaggio:`eId "${eid}" presente ${paths.length} volte: conservate tutte le occorrenze.`});}
 a.indiceEid=Object.fromEntries(ids);a.statistiche={...a.statistiche,nodi:count,testoCaratteri:chars,testoApparatoCaratteri:apparatusChars,partizioniNormative:parts,partizioniNovellabili:editable};return a;
}

function findNode(n:NodoNormativo,id:string):NodoNormativo|null {if(n.id===id)return n;for(const c of n.figli){const x=findNode(c,id);if(x)return x;}return null;}
function splitTitleChapterHeading(headingText:string|null):{titleRubric:string|null;capoLabel:string|null;capoRubric:string|null}{const raw=String(headingText||'').replace(/[\r\n\t]+/g,' ').trim();const m=/\s{2,}CAPO\s+([IVXLCDM]+(?:-[A-Z]+)?)\b\s*/i.exec(raw);const clean=(v:string)=>v.replace(/\s+/g,' ').trim();return m?{titleRubric:clean(raw.slice(0,m.index))||null,capoLabel:`CAPO ${m[1]}`,capoRubric:clean(raw.slice(m.index+m[0].length))||null}:{titleRubric:clean(raw)||null,capoLabel:null,capoRubric:null};}
function buildBodyHierarchy(elements:Element[],diagnostica:Diagnostica[],seen:Map<string,string[]>):NodoNormativo[]{const parsed=elements.map((e,i)=>xmlNode(e,`atto/body-${localName(e)}-${i+1}`,diagnostica,seen));const out:NodoNormativo[]=[];let currentTitle:NodoNormativo|null=null;for(const n of parsed){if(n.tipo!=='capo'){out.push(n);currentTitle=null;continue;}const num=(n.etichetta||'').replace(/\s+/g,' ').trim();if(/^TITOLO\s+/i.test(num)){const split=splitTitleChapterHeading(n.rubrica);const title=node(`${n.id}/titolo-ricostruito`,'titolo',num.replace(/[.\s]+$/,''),'','ricostruito',[]);title.rubrica=split.titleRubric||n.rubrica;title.metadati={...title.metadati,ricostruitoDaChapter:true,identificativoContenitoreOrigine:n.identificativoSorgente,classificazione:'struttura_articolato'};if(split.capoLabel){n.tipo='capo';n.etichetta=split.capoLabel;n.rubrica=split.capoRubric;n.metadati={...n.metadati,ricostruitoDaChapter:true,livelloOriginale:'chapter',classificazione:'struttura_articolato'};title.figli.push(n);}else title.figli.push(...n.figli);out.push(title);currentTitle=title;continue;}if(/^CAPO\s+/i.test(num)&&currentTitle){n.rubrica=String(n.rubrica||'').replace(/\s+/g,' ').trim();currentTitle.figli.push(n);continue;}n.rubrica=String(n.rubrica||'').replace(/\s+/g,' ').trim();out.push(n);currentTitle=null;}return out;}
export function daAkn(xml:string,options:{urn?:string|null;nomeFile?:string|null}={}):AttoCanonico {
 const doc=new DOMParser().parseFromString(xml,'application/xml'),pe=doc.querySelector('parsererror');if(pe)throw new Error(`AKN/XML non valido: ${pe.textContent||'errore di parsing'}`);
 const root=doc.documentElement;if(!root)throw new Error('Documento XML vuoto.');const diagnostica:Diagnostica[]=[],seen=new Map<string,string[]>();
 const act=localName(root)==='akomaNtoso'?elementChildren(root).find(e=>['act','bill','doc'].includes(localName(e))):root;if(!act)throw new Error('Contenitore dell’atto non individuato nel documento Akoma Ntoso.');
 const body=elementChildren(act).find(e=>['body','mainBody'].includes(localName(e)));if(!body)throw new Error('Sezione body/mainBody non individuata: impossibile isolare l’articolato in sicurezza.');
 const radice=node('atto','atto',null,'','akn',[]),bodyChildren=elementChildren(body).filter(e=>!IGNORE.has(localName(e))&&!['num','heading'].includes(localName(e)));radice.figli=buildBodyHierarchy(bodyChildren,diagnostica,seen);
 const outside=elementChildren(act).filter(e=>!['body','mainBody','meta'].includes(localName(e))).map(e=>({tipo:localName(e),testo:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,1000),nonNovellabile:true}));
 radice.metadati={...radice.metadati,tipoDocumentoAkn:localName(act),componentiNonNovellabili:outside};radice.figli.forEach(c=>classificaNodoArticolato(c,false));
 const byLocal=(name:string)=>Array.from(doc.getElementsByTagName('*')).find(e=>localName(e as Element)===name) as Element|undefined;
 const meta=byLocal('FRBRthis')?.getAttribute('value')||null,work=byLocal('FRBRdate')?.getAttribute('date')||null,title=byLocal('docTitle')?.textContent?.trim()||byLocal('publication')?.textContent?.trim()||null;
 const workflow=byLocal('workflow');if(workflow){const events=Array.from(workflow.children).filter(e=>localName(e as Element)==='step').map(e=>{const x=e as Element;return {id:x.getAttribute('id'),date:x.getAttribute('date'),actor:x.getAttribute('actor'),outcome:x.getAttribute('outcome'),href:x.getAttribute('href')}});radice.metadati={...radice.metadati,workflow:{eventi:events}};}
 if(seen.size===0)diagnostica.push({codice:'akn-eid-assenti',severita:'info',messaggio:'Il documento non usa eId: gli identificativi XML presenti (attributo id) sono conservati separatamente e usati per gli identificativi interni.'});
 const get=(tipo:string)=>outside.find(x=>x.tipo===tipo),preface=get('preface'),preamble=get('preamble'),conclusions=get('conclusions'),attachments=get('attachments');
 radice.metadati={...radice.metadati,sezioniDocumento:{partiIniziali:[preface,preamble].filter(Boolean).map(x=>({...x,etichetta:x!.tipo==='preamble'?'Preambolo e motivazione':'Intestazione e formula di emanazione'})),partiFinali:conclusions?[{...conclusions,etichetta:'Formula finale e sottoscrizioni'}]:[],allegati:attachments?[{...attachments,etichetta:'Allegati'}]:[]}};
 return finalize({schemaVersion:'1.1.0',id:`atto-${slug(options.urn||meta||'akn-importato')}`,identita:{urn:options.urn||null,titolo:title,tipo:null,numero:null,data:work,versione:meta},fonte:{tipo:'akn',acquisitaIl:new Date().toISOString(),...(options.nomeFile?{nomeFile:options.nomeFile}:{}),xmlOriginale:xml},profilo:structuredClone(PROFILO_STANDARD),radice,diagnostica,indiceEid:{},statistiche:{nodiXml:doc.getElementsByTagName('*').length,nodi:0,testoCaratteri:0}});
}

export function validaModello(a:AttoCanonico):Diagnostica[] {
 const out=[...a.diagnostica];const ids=new Set<string>();
 const walk=(n:NodoNormativo)=>{if(ids.has(n.idInterno))out.push({codice:'id-interno-duplicato',severita:'errore',messaggio:`Identificativo interno duplicato: ${n.idInterno}`});ids.add(n.idInterno);n.figli.forEach(walk);};walk(a.radice);return out;
}

/** Risolve un'ancora solo quando testo e contesto individuano una singola occorrenza. */
export function risolviAncora(radice:NodoNormativo,ancora:AncoraTestuale):EsitoRisoluzioneAncora {
 const n=findNode(radice,ancora.nodoId);
 if(!n)return {stato:'assente',nodoId:ancora.nodoId,messaggio:'Nodo dell’ancora non presente nel modello.'};
 const testo=n.testo,needle=ancora.testoAtteso;
 if(!needle)return {stato:'assente',nodoId:n.id,messaggio:'Il testo atteso dell’ancora è vuoto.'};
 const pos:number[]=[];let from=0;
 while(true){const i=testo.indexOf(needle,from);if(i<0)break;pos.push(i);from=i+Math.max(1,needle.length);}
 if(!pos.length)return {stato:'assente',nodoId:n.id,messaggio:'Il testo atteso non è presente nel nodo indicato.'};
 const contextual=pos.filter(i=>{
  const before=ancora.contestoPrecedente||'',after=ancora.contestoSuccessivo||'';
  return (!before||testo.slice(Math.max(0,i-before.length),i)===before)&&(!after||testo.slice(i+needle.length,i+needle.length+after.length)===after);
 });
 if((ancora.contestoPrecedente||ancora.contestoSuccessivo)&&!contextual.length)
  return {stato:'contesto-non-corrispondente',nodoId:n.id,occorrenze:pos,messaggio:'Il testo è presente, ma il contesto specificato non coincide.'};
 const candidates=(ancora.contestoPrecedente||ancora.contestoSuccessivo)?contextual:pos;
 if(ancora.occorrenza!==undefined){const i=candidates[ancora.occorrenza-1];if(i===undefined)return {stato:'assente',nodoId:n.id,messaggio:`L’occorrenza ${ancora.occorrenza} non esiste.`};return {stato:'risolta',nodoId:n.id,inizio:i,fine:i+needle.length,occorrenza:ancora.occorrenza};}
 if(candidates.length!==1)return {stato:'ambigua',nodoId:n.id,occorrenze:candidates,messaggio:`Trovate ${candidates.length} occorrenze: è necessaria una disambiguazione esplicita.`};
 return {stato:'risolta',nodoId:n.id,inizio:candidates[0],fine:candidates[0]+needle.length,occorrenza:1};
}
