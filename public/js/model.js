export const PROFILO_STANDARD = {
    id: 'profilo-normativo-standard', commiNumerati: true,
    partizioni: ['libro', 'parte', 'titolo', 'capo', 'sezione', 'articolo', 'comma', 'capoverso', 'lettera', 'numero'],
    alfabetoLettere: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'z'],
    numerazioneAggiuntiva: { primaPartizione: 'zero-prefisso', dopoUltima: 'bis-ter', intermedia: 'sottoarticolazione', riusoNumeriAbrogati: false },
    riferimenti: { articoloConCommaUnicoNonNumerato: 'articolo' }
};
const slug = (s) => s.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'nodo';
function node(id, tipo, etichetta, testo, origine, figli = []) {
    return { id, idInterno: id, tipo, etichetta, rubrica: null, testo, eId: null, identificativoSorgente: null, eIdDuplicato: false, origine, attributi: {}, figli, contenutoNonInterpretato: null, citato: false, metadati: {} };
}
function fromParser(n, path) {
    const x = node(path, n.tipo, n.etichetta || null, n.testo, 'normattiva-html', n.figli.map((c, i) => fromParser(c, `${path}/${c.tipo}-${slug(c.etichetta || String(i + 1))}`)));
    x.metadati = { marca: n.marca, implicito: n.implicito, inserito: n.inserito, continuazioni: n.continuazioni, origineParser: n.origine };
    return x;
}
export function daArticoliNormattiva(articoli, meta = {}, urn = null) {
    const diagnostica = [];
    const children = articoli.map((a, i) => {
        const id = `atto/articolo-${slug(a.numero || String(i + 1))}`;
        const art = node(id, 'articolo', a.numero, a.commi.map(c => `${c.marca}${c.testo}${c.continuazioni.map(k => k.testo).join('')}`).join('\n'), 'normattiva-html', a.commi.map((c, j) => fromParser(c, `${id}/${c.tipo}-${slug(c.etichetta || String(j + 1))}`)));
        art.rubrica = a.rubrica;
        art.metadati = { note: a.note, aggiornamenti: a.aggiornamenti, piatto: a.piatto, tabella: a.tabella, conservazione: a.conservazione };
        a.avvisi.forEach(v => diagnostica.push({ codice: v.codice, severita: 'avviso', messaggio: v.messaggio, percorso: id }));
        if (!a.conservazione.ok)
            diagnostica.push({ codice: 'conservazione-non-verificata', severita: 'errore', messaggio: a.conservazione.dettaglio || 'Conservazione non verificata', percorso: id });
        return art;
    });
    return finalize({ schemaVersion: '1.0.0', id: `atto-${slug(urn || meta.urn || 'normattiva')}`, identita: { urn, titolo: meta.titolo ?? null, tipo: meta.tipo ?? null, numero: meta.numero ?? null, data: meta.data ?? null, versione: meta.versione ?? null }, fonte: { tipo: 'normattiva-html', acquisitaIl: new Date().toISOString() }, profilo: structuredClone(PROFILO_STANDARD), radice: node('atto', 'atto', null, '', 'normattiva-html', children), diagnostica, indiceEid: {}, statistiche: { nodi: 0, testoCaratteri: 0 } });
}
const MAP = {
    akomaNtoso: 'atto', act: 'atto', bill: 'atto', doc: 'atto', body: 'elemento', mainBody: 'elemento',
    book: 'libro', part: 'parte', title: 'titolo', chapter: 'capo', section: 'sezione', article: 'articolo',
    paragraph: 'comma', subparagraph: 'capoverso', point: 'lettera', indent: 'numero', step: 'numero',
    list: 'elemento', intro: 'elemento', content: 'elemento', hcontainer: 'elemento',
    annex: 'allegato', table: 'tabella', tr: 'elemento', td: 'elemento', th: 'elemento', container: 'elemento', attachments: 'elemento', attachment: 'elemento',
    // Elementi inline/presentazionali riconosciuti: non sono partizioni normative, ma non vanno segnalati come tag ignoti.
    p: 'elemento', ref: 'elemento', i: 'elemento', b: 'elemento', span: 'elemento', eol: 'elemento', img: 'elemento', br: 'elemento', u: 'elemento', sup: 'elemento', sub: 'elemento', a: 'elemento', del: 'elemento', ins: 'elemento', mark: 'elemento', note: 'nota',
    quotedText: 'testo-citato', quotedStructure: 'testo-citato', quotedBlock: 'testo-citato',
};
const IGNORE = new Set(['num', 'heading', 'meta', 'authorialNote', 'remark', 'identification', 'lifecycle', 'workflow', 'references', 'proprietary', 'presentation']);
function localName(el) { return (el.localName || el.tagName).replace(/^.*:/, ''); }
/** Usa childNodes anziché Element.children: è più robusto con XML namespaced e DOMParser. */
function elementChildren(el) { return Array.from(el.childNodes).filter((n) => n.nodeType === 1); }
function directText(el) {
    // Estrae il testo appartenente al nodo, attraversando i contenitori AKN
    // (content, p, intro, list), ma senza inglobare il testo di partizioni
    // normative annidate: paragraph, point, article, ecc.
    const out = [];
    const structural = new Set(['book', 'part', 'title', 'chapter', 'section', 'article', 'paragraph', 'subparagraph', 'point', 'indent', 'step', 'annex', 'quotedText', 'quotedStructure', 'quotedBlock']);
    const excluded = new Set([...IGNORE, 'num', 'heading', 'meta', 'authorialNote', 'remark']);
    const walk = (n, isRoot = false) => {
        for (const c of Array.from(n.childNodes)) {
            if (c.nodeType === 3) {
                out.push(c.textContent || '');
                continue;
            }
            if (c.nodeType !== 1)
                continue;
            const child = c;
            const name = localName(child);
            if (excluded.has(name))
                continue;
            if (structural.has(name))
                continue;
            walk(child);
        }
    };
    walk(el, true);
    return out.join('').replace(/[\t\r\n ]+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}
function xmlNode(el, path, diagnostica, eidSeen) {
    const local = localName(el);
    let tipo = MAP[local] || 'sconosciuto';
    const eid = el.getAttribute('eId');
    const sourceId = el.getAttribute('id');
    const id = `${path}/${slug(sourceId || eid || `${local}-${Array.from(el.parentElement?.children || []).indexOf(el) + 1}`)}`;
    const childElements = elementChildren(el);
    const num = childElements.find(c => localName(c) === 'num');
    const heading = childElements.find(c => localName(c) === 'heading');
    let children = childElements.filter(c => !IGNORE.has(localName(c)) && !['num', 'heading'].includes(localName(c)))
        .map((c, i) => xmlNode(c, `${id}/${localName(c)}-${i + 1}`, diagnostica, eidSeen));
    let label = num?.textContent?.replace(/\s+/g, ' ').trim() || null;
    let bodyText = directText(el);
    let headingText = heading?.textContent?.replace(/[\r\n\t]+/g, ' ').trim() || null;
    const insertedParagraph = local === 'paragraph' && !label && /^\s*\(\(\s*\d+(?:-[a-z]+)?\s*\./i.test(bodyText);
    if (insertedParagraph) {
        const m = /^\s*\(\(\s*(\d+(?:-[a-z]+)?)\.\s*/i.exec(bodyText);
        if (m) { label = `${m[1]}.`; bodyText = bodyText.slice(m[0].length).replace(/\s*\)\)\s*$/, '').trim(); }
    }
    // Normattiva può collocare l'intero testo di un articolo aggiunto dentro
    // heading/ins, racchiuso da (( ... )). Non è una rubrica: è contenuto vigente.
    let headingInserted = null;
    if (local === 'article' && headingText && /^\s*\(\(/.test(headingText)) {
        const inner = headingText.replace(/^\s*\(\(\s*/, '').replace(/\s*\)\)\s*$/, '').trim();
        const m = /^\(([^)]+)\)\s*/.exec(inner);
        const rubric = m ? m[1].trim() : null;
        const rest = m ? inner.slice(m[0].length).trim() : inner;
        headingInserted = { rubric, text: rest };
        headingText = rubric;
        const pm = /^(\d+(?:-[a-z]+)?)\.\s*([\s\S]*)$/i.exec(rest);
        if (pm) {
            const para = node(`${id}/paragraph-inserted-${pm[1]}`, 'comma', `${pm[1]}.`, pm[2].replace(/\s*\)\)\s*$/, '').trim(), 'akn-ins', []);
            para.metadati = { inserito: true, origineInserimento: 'akn-heading-ins', marcatoriNormattiva: '((...))' };
            children.push(para);
        }
    }
    // L'apparato AGGIORNAMENTO è contenuto documentale, non una partizione normativa.
    const updateMatch = local === 'paragraph' ? /^\s*-{3,}\s*AGGIORNAMENTO\s*\((\d+)\)\s*([\s\S]*)$/i.exec(bodyText) : null;
    const referenceMatch = local === 'paragraph' ? /^\s*\(\(\s*(\d+)\s*\)\)\s*$/.exec(bodyText) : null;
    if (updateMatch) tipo = 'nota-aggiornamento';
    if (referenceMatch) tipo = 'richiamo-aggiornamento';
    const x = node(id, tipo, label, updateMatch ? updateMatch[2].trim() : bodyText, 'akn', children);
    x.eId = eid;
    x.identificativoSorgente = sourceId || null;
    x.metadati = { ...x.metadati, idModelloSorgente: id };
    x.rubrica = local === 'chapter' ? headingText : (headingText ? cleanLabel(headingText) : null);
    if (insertedParagraph || headingInserted) x.metadati = { ...x.metadati, inserito: true, origineInserimento: headingInserted ? 'akn-heading-ins' : 'akn-paragraph-ins', marcatoriNormattiva: '((...))' };
    if (updateMatch) x.metadati = { ...x.metadati, tipoContenuto: 'nota_aggiornamento', numeroAggiornamento: updateMatch[1], nonNovellabile: true, classificazione: 'apparato_aggiornamenti' };
    if (referenceMatch) x.metadati = { ...x.metadati, tipoContenuto: 'richiamo_aggiornamento', numeroAggiornamento: referenceMatch[1], nonNovellabile: true, classificazione: 'apparato_aggiornamenti' };
    if (local === 'paragraph' && !label && !updateMatch && !referenceMatch && /^\s*AGGIORNAMENTO\s*\((\d+)\)/i.test(bodyText)) {
        const m = /^\s*AGGIORNAMENTO\s*\((\d+)\)\s*([\s\S]*)$/i.exec(bodyText);
        tipo = 'nota-aggiornamento'; x.tipo = tipo; x.testo = m?.[2]?.trim() || bodyText;
        x.metadati = { ...x.metadati, tipoContenuto: 'nota_aggiornamento', numeroAggiornamento: m?.[1] || null, nonNovellabile: true, classificazione: 'apparato_aggiornamenti' };
    }
    if (local === 'article') {
        const notes = children.filter(c => c.tipo === 'nota-aggiornamento').map(c => ({ id: c.id, numero: c.metadati.numeroAggiornamento || null, testo: c.testo, fonte: 'Normattiva', richiamata: false }));
        const refs = children.filter(c => c.tipo === 'richiamo-aggiornamento').map(c => ({ id: c.id, numero: c.metadati.numeroAggiornamento || null, testoOriginale: c.testo }));
        const byNumber = new Map(notes.filter(n => n.numero).map(n => [String(n.numero), n]));
        refs.forEach(r => { const note = byNumber.get(String(r.numero)); if (note) note.richiamata = true; });
        const inlineRefs = [];
        const collectRefs = n => {
            const re = /\(\(\s*(\d+)\s*\)\)/g; let m;
            while ((m = re.exec(n.testo || ''))) inlineRefs.push({ nodoId: n.id, numero: m[1], marcatore: m[0] });
            (n.figli || []).forEach(collectRefs);
        };
        children.filter(c => !['nota-aggiornamento','richiamo-aggiornamento'].includes(c.tipo)).forEach(collectRefs);
        inlineRefs.forEach(r => { const note = byNumber.get(String(r.numero)); if (note) note.richiamata = true; });
        x.metadati = { ...x.metadati, noteAggiornamento: notes, richiamiAggiornamento: [...refs, ...inlineRefs], apparatoAggiornamenti: { conteggioNote: notes.length, conteggioRichiami: refs.length + inlineRefs.length } };
        x.figli = children.filter(c => !['nota-aggiornamento','richiamo-aggiornamento'].includes(c.tipo));
    }
    for (const a of Array.from(el.attributes)) x.attributi[a.name] = a.value;
    if (eid) {
        const paths = eidSeen.get(eid) || [];
        paths.push(id);
        eidSeen.set(eid, paths);
    }
    if (tipo === 'sconosciuto') {
        x.contenutoNonInterpretato = new XMLSerializer().serializeToString(el);
        diagnostica.push({ codice: 'akn-elemento-non-mappato', severita: 'info', messaggio: `Elemento AKN non mappato: ${local}; conservato integralmente.`, percorso: id });
    }
    if (local === 'hcontainer' && el.getAttribute('name')) x.metadati = { ...x.metadati, nomeContenitore: el.getAttribute('name') };
    if (['table', 'tr', 'td', 'th'].includes(local)) x.metadati = { ...x.metadati, nomeElementoAkn: local, ruoloTabellare: { table: 'tabella', tr: 'riga', td: 'cella', th: 'cella-intestazione' }[local] };
    if (['p', 'ref', 'i', 'b', 'span', 'eol', 'img', 'br', 'u', 'sup', 'sub', 'a', 'del', 'ins', 'mark'].includes(local)) x.metadati = { ...x.metadati, categoriaAkn: 'presentazione-inline' };
    if (local === 'quotedText' || local === 'quotedStructure' || local === 'quotedBlock') x.citato = true;
    return x;
}

const NORMATIVE_TYPES = new Set(['articolo', 'comma', 'capoverso', 'lettera', 'numero']);
const REPEALED_MARKERS = [
    { re: /^\s*(?:\(\s*)*(?:TITOLO)\s+(?:ABROGATO|SOPPRESSO)\b/i, status: 'abrogata', scope: 'titolo' },
    { re: /^\s*(?:\(\s*)*(?:CAPO)\s+(?:ABROGATO|SOPPRESSO)\b/i, status: 'abrogata', scope: 'capo' },
    { re: /^\s*(?:\(\s*)*(?:ARTICOLO)\s+(?:ABROGATO|SOPPRESSO)\b/i, status: 'abrogata', scope: 'articolo' },
    { re: /^\s*(?:\(\s*)*(?:COMMA)\s+(?:ABROGATO|SOPPRESSO)\b/i, status: 'abrogata', scope: 'comma' },
    { re: /^\s*(?:\(\s*)*(?:LETTERA)\s+(?:ABROGATA|SOPPRESSA)\b/i, status: 'abrogata', scope: 'lettera' },
    { re: /^\s*(?:\(\s*)*(?:NUMERO)\s+(?:ABROGATO|SOPPRESSO)\b/i, status: 'abrogata', scope: 'numero' },
];
export function rilevaStatoPartizione(tipo, testo) { const t=String(testo||'');const marker=REPEALED_MARKERS.find(x=>x.scope===tipo&&x.re.test(t));return marker?( /SOPPRESS/i.test(t)?'soppressa':'abrogata' ):null; }
function ownAndDescendantText(n) { return [n.rubrica || '', n.testo || '', ...(n.figli || []).map(ownAndDescendantText)].join(' '); }
function classifyBodyNode(n, inheritedBlocked = false) {
    const all = ownAndDescendantText(n);
    let status = null;
    const markerCandidates = ['articolo', 'titolo', 'capo'].includes(n.tipo)
        ? [n.etichetta || '', n.rubrica || '', n.testo || '', ...(n.figli || []).map(c => ownAndDescendantText(c))]
        : [n.testo || ''];
    status = markerCandidates.map(t => rilevaStatoPartizione(n.tipo, t)).find(Boolean) || null;
    const isCited = !!n.citato || !!n.metadati?.sottoalberoCitato;
    const structuralGroup = ['libro', 'parte', 'titolo', 'capo', 'sezione'].includes(n.tipo);
    const isNormative = NORMATIVE_TYPES.has(n.tipo);
    const isAbrogableContainer = ['titolo', 'capo'].includes(n.tipo);
    const blocked = inheritedBlocked || !!status || isCited;
    n.metadati = { ...n.metadati,
        classificazione: isCited ? 'testo-citato' : structuralGroup ? 'struttura_articolato' : isNormative ? 'articolato_vigente' : n.tipo === 'allegato' ? 'allegato_non_novellabile' : 'elemento_accessorio',
        statoVigenza: status || (inheritedBlocked ? 'contenuto_di_partizione_non_vigente' : 'vigente_non_attestato'),
        novellabile: (isNormative || isAbrogableContainer) && !blocked,
        motivazioneNonNovellabile: isCited ? 'Testo citato: non è parte dell’articolato modificabile.' : status ? 'La fonte identifica espressamente la partizione come abrogata o soppressa.' : inheritedBlocked ? 'La partizione appartiene a un contenitore abrogato o soppresso.' : structuralGroup && !isAbrogableContainer ? 'Elemento di articolazione e navigazione: è novellabile la rubrica, non il contenitore.' : !isNormative && !isAbrogableContainer ? 'Elemento documentale o accessorio, non appartenente alle partizioni novellabili.' : null
    };
    for (const c of n.figli || []) classifyBodyNode(c, blocked);
}

function stableToken(n, index) {
    const t = n.tipo;
    let label = (n.etichetta || '').trim();
    // Le etichette AKN degli articoli possono includere la sigla redazionale (es. 'Art. 3').
    if (t === 'articolo')
        label = label.replace(/^art(?:icolo)?\.?\s*/i, '');
    const raw = label.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const prefix = { articolo: 'art', comma: 'com', lettera: 'let', numero: 'num', libro: 'lib', parte: 'par', titolo: 'tit', capo: 'cap', sezione: 'sez', allegato: 'all', 'testo-citato': 'cit' };
    if (t === 'atto')
        return 'atto';
    if (t === 'elemento')
        return `el${index + 1}`;
    if (t === 'testo-citato')
        return `cit${index + 1}`;
    return `${prefix[t] || t}${raw || index + 1}`;
}
function assegnaIdStabili(n, parentSemantico = '', parentInterno = 'atto', wrappers = { value: 0 }, used = new Map()) {
    const counts = new Map();
    n.figli.forEach((c, i) => {
        const base = stableToken(c, i);
        const count = (counts.get(base) || 0) + 1;
        counts.set(base, count);
        const suffix = `${base}${count > 1 ? `-${count}` : ''}`;
        const structural = !['elemento', 'atto'].includes(c.tipo);
        let nextSemantico = structural ? (parentSemantico ? `${parentSemantico}-${suffix}` : suffix) : parentSemantico;
        if (structural) {
            const seen = (used.get(nextSemantico) || 0) + 1;
            used.set(nextSemantico, seen);
            if (seen > 1) nextSemantico = `${nextSemantico}~${seen}`;
        }
        const nextInterno = `${parentInterno}/${suffix}${structural ? '' : `#${++wrappers.value}`}`;
        c.id = structural ? nextSemantico : `atto-wrapper${wrappers.value}`;
        c.idInterno = nextInterno;
        if (c.citato || n.citato) {
            c.citato = true;
            c.metadati = { ...c.metadati, sottoalberoCitato: true };
        }
        assegnaIdStabili(c, nextSemantico, nextInterno, wrappers, used);
    });
}
function finalize(a) {
    a.radice.idInterno = 'atto';
    assegnaIdStabili(a.radice, '', 'atto');
    const sourceToStable = new Map();
    const collectStable = n => { if (n.metadati?.idModelloSorgente) sourceToStable.set(n.metadati.idModelloSorgente, n.id); (n.figli || []).forEach(collectStable); };
    collectStable(a.radice);
    const remapReferences = n => { if (Array.isArray(n.metadati?.richiamiAggiornamento)) n.metadati.richiamiAggiornamento = n.metadati.richiamiAggiornamento.map(r => r.nodoId ? { ...r, nodoId: sourceToStable.get(r.nodoId) || r.nodoId } : r); (n.figli || []).forEach(remapReferences); };
    remapReferences(a.radice);
    const ids = new Map();
    let count = 0, chars = 0, apparatusChars = 0, partizioni = 0, novellabili = 0;
    const walk = (n) => {
        count++;
        chars += n.testo.length;
        apparatusChars += (n.metadati?.noteAggiornamento || []).reduce((sum, note) => sum + String(note.testo || '').length, 0);
        if (NORMATIVE_TYPES.has(n.tipo)) { partizioni++; if (n.metadati?.novellabile) novellabili++; }
        if (n.eId) { const xs = ids.get(n.eId) || []; xs.push(n.id); ids.set(n.eId, xs); }
        n.figli.forEach(walk);
    };
    walk(a.radice);
    for (const [eid, paths] of ids) if (paths.length > 1) {
        paths.forEach(p => { const n = findNode(a.radice, p); if (n) n.eIdDuplicato = true; });
        a.diagnostica.push({ codice: 'eid-duplicato', severita: 'avviso', messaggio: `eId "${eid}" presente ${paths.length} volte: conservate tutte le occorrenze.` });
    }
    a.indiceEid = Object.fromEntries(ids);
    a.statistiche = { ...a.statistiche, nodi: count, testoCaratteri: chars, testoApparatoCaratteri: apparatusChars, partizioniNormative: partizioni, partizioniNovellabili: novellabili };
    return a;
}

function cleanLabel(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
function splitTitleChapterHeading(headingText) {
    const raw = String(headingText || '').replace(/[\r\n\t]+/g, ' ').trim();
    const match = /\s{2,}CAPO\s+([IVXLCDM]+(?:-[A-Z]+)?)\b\s*/i.exec(raw);
    if (!match) return { titleRubric: cleanLabel(raw) || null, capoLabel: null, capoRubric: null };
    return { titleRubric: cleanLabel(raw.slice(0, match.index)) || null, capoLabel: `CAPO ${match[1]}`, capoRubric: cleanLabel(raw.slice(match.index + match[0].length)) || null };
}
function buildBodyHierarchy(elements, diagnostica, seen) {
    const parsed = elements.map((el, i) => xmlNode(el, `atto/body-${localName(el)}-${i + 1}`, diagnostica, seen));
    const out = []; let currentTitle = null;
    for (let i = 0; i < parsed.length; i++) {
        const n = parsed[i];
        if (n.tipo !== 'capo') { out.push(n); currentTitle = null; continue; }
        const num = cleanLabel(n.etichetta);
        if (/^TITOLO\s+/i.test(num)) {
            const split = splitTitleChapterHeading(n.rubrica);
            const title = node(`${n.id}/titolo-ricostruito`, 'titolo', num.replace(/[.\s]+$/, ''), '', 'akn-ricostruito', []);
            title.rubrica = split.titleRubric || n.rubrica;
            title.metadati = { ...title.metadati, ricostruitoDaChapter: true, identificativoContenitoreOrigine: n.identificativoSorgente, classificazione: 'struttura_articolato' };
            if (split.capoLabel) {
                n.tipo = 'capo'; n.etichetta = split.capoLabel; n.rubrica = split.capoRubric;
                n.metadati = { ...n.metadati, ricostruitoDaChapter: true, livelloOriginale: 'chapter', classificazione: 'struttura_articolato' };
                title.figli.push(n);
            } else {
                title.figli.push(...n.figli);
                title.metadati = { ...title.metadati, capitoloOrigineSenzaCapo: true };
            }
            out.push(title); currentTitle = title; continue;
        }
        if (/^CAPO\s+/i.test(num) && currentTitle) { n.rubrica = cleanLabel(n.rubrica); currentTitle.figli.push(n); continue; }
        n.rubrica = cleanLabel(n.rubrica); out.push(n); currentTitle = null;
    }
    return out;
}

function findNode(n, id) { if (n.id === id)
    return n; for (const c of n.figli) {
    const x = findNode(c, id);
    if (x)
        return x;
} return null; }
export function daAkn(xml, options = {}) {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const pe = doc.querySelector('parsererror');
    if (pe) throw new Error(`AKN/XML non valido: ${pe.textContent || 'errore di parsing'}`);
    const root = doc.documentElement;
    if (!root) throw new Error('Documento XML vuoto.');
    const diagnostica = [];
    const seen = new Map();
    const act = localName(root) === 'akomaNtoso' ? elementChildren(root).find(e => ['act', 'bill', 'doc'].includes(localName(e))) : root;
    if (!act) throw new Error('Contenitore dell’atto non individuato nel documento Akoma Ntoso.');
    const body = elementChildren(act).find(e => ['body', 'mainBody'].includes(localName(e)));
    if (!body) throw new Error('Sezione body/mainBody non individuata: impossibile isolare l’articolato in sicurezza.');
    const radice = node('atto', 'atto', null, '', 'akn', []);
    const bodyChildren = elementChildren(body).filter(e => !IGNORE.has(localName(e)) && !['num', 'heading'].includes(localName(e)));
    radice.figli = buildBodyHierarchy(bodyChildren, diagnostica, seen);
    radice.metadati = { ...radice.metadati, tipoDocumentoAkn: localName(act), componentiNonNovellabili: elementChildren(act).filter(e => !['body', 'mainBody', 'meta'].includes(localName(e))).map(e => ({ tipo: localName(e), testo: (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 1000), nonNovellabile: true })) };
    for (const c of radice.figli) classifyBodyNode(c, false);
    const byLocal = (name) => Array.from(doc.getElementsByTagName('*')).find(e => localName(e) === name);
    const meta = byLocal('FRBRthis')?.getAttribute('value') || null;
    const work = byLocal('FRBRdate')?.getAttribute('date') || null;
    const title = byLocal('docTitle')?.textContent?.trim() || byLocal('publication')?.textContent?.trim() || null;
    const workflow = byLocal('workflow');
    if (workflow) {
        const events = elementChildren(workflow).filter(e => localName(e) === 'step').map(x => ({ id: x.getAttribute('id'), date: x.getAttribute('date'), actor: x.getAttribute('actor'), outcome: x.getAttribute('outcome'), href: x.getAttribute('href') }));
        radice.metadati = { ...radice.metadati, workflow: { eventi: events } };
    }
    if (seen.size === 0) diagnostica.push({ codice: 'akn-eid-assenti', severita: 'info', messaggio: 'Il documento non usa eId: gli identificativi XML presenti (attributo id) sono conservati separatamente e usati per gli identificativi interni.' });
    const components = radice.metadati.componentiNonNovellabili || [];
    const preface = components.find(x => x.tipo === 'preface');
    const preamble = components.find(x => x.tipo === 'preamble');
    const conclusions = components.find(x => x.tipo === 'conclusions');
    const attachments = components.find(x => x.tipo === 'attachments');
    radice.metadati.sezioniDocumento = {
        partiIniziali: [preface, preamble].filter(Boolean).map(x => ({ ...x, etichetta: x.tipo === 'preamble' ? 'Preambolo e motivazione' : 'Intestazione e formula di emanazione' })),
        partiFinali: [conclusions].filter(Boolean).map(x => ({ ...x, etichetta: 'Formula finale e sottoscrizioni' })),
        allegati: [attachments].filter(Boolean).map(x => ({ ...x, etichetta: 'Allegati' }))
    };
    return finalize({ schemaVersion: '1.1.0', id: `atto-${slug(options.urn || meta || 'akn-importato')}`, identita: { urn: options.urn || null, titolo: title, tipo: null, numero: null, data: work, versione: meta }, fonte: { tipo: 'akn', acquisitaIl: new Date().toISOString(), ...(options.nomeFile ? { nomeFile: options.nomeFile } : {}), xmlOriginale: xml }, profilo: structuredClone(PROFILO_STANDARD), radice, diagnostica, indiceEid: {}, statistiche: { nodiXml: Array.from(doc.getElementsByTagName('*')).length, nodi: 0, testoCaratteri: 0 } });
}

export function validaModello(a) {
    const out = [...a.diagnostica];
    const ids = new Set();
    const walk = (n) => { if (ids.has(n.idInterno))
        out.push({ codice: 'id-interno-duplicato', severita: 'errore', messaggio: `Identificativo interno duplicato: ${n.idInterno}` }); ids.add(n.idInterno); n.figli.forEach(walk); };
    walk(a.radice);
    return out;
}
/** Risolve un'ancora solo quando testo e contesto individuano una singola occorrenza. */
export function risolviAncora(radice, ancora) {
    const n = findNode(radice, ancora.nodoId);
    if (!n)
        return { stato: 'assente', nodoId: ancora.nodoId, messaggio: 'Nodo dell’ancora non presente nel modello.' };
    const testo = n.testo, needle = ancora.testoAtteso;
    if (!needle)
        return { stato: 'assente', nodoId: n.id, messaggio: 'Il testo atteso dell’ancora è vuoto.' };
    const pos = [];
    let from = 0;
    while (true) {
        const i = testo.indexOf(needle, from);
        if (i < 0)
            break;
        pos.push(i);
        from = i + Math.max(1, needle.length);
    }
    if (!pos.length)
        return { stato: 'assente', nodoId: n.id, messaggio: 'Il testo atteso non è presente nel nodo indicato.' };
    const contextual = pos.filter(i => {
        const before = ancora.contestoPrecedente || '', after = ancora.contestoSuccessivo || '';
        return (!before || testo.slice(Math.max(0, i - before.length), i) === before) && (!after || testo.slice(i + needle.length, i + needle.length + after.length) === after);
    });
    if ((ancora.contestoPrecedente || ancora.contestoSuccessivo) && !contextual.length)
        return { stato: 'contesto-non-corrispondente', nodoId: n.id, occorrenze: pos, messaggio: 'Il testo è presente, ma il contesto specificato non coincide.' };
    const candidates = (ancora.contestoPrecedente || ancora.contestoSuccessivo) ? contextual : pos;
    if (ancora.occorrenza !== undefined) {
        const i = candidates[ancora.occorrenza - 1];
        if (i === undefined)
            return { stato: 'assente', nodoId: n.id, messaggio: `L’occorrenza ${ancora.occorrenza} non esiste.` };
        return { stato: 'risolta', nodoId: n.id, inizio: i, fine: i + needle.length, occorrenza: ancora.occorrenza };
    }
    if (candidates.length !== 1)
        return { stato: 'ambigua', nodoId: n.id, occorrenze: candidates, messaggio: `Trovate ${candidates.length} occorrenze: è necessaria una disambiguazione esplicita.` };
    return { stato: 'risolta', nodoId: n.id, inizio: candidates[0], fine: candidates[0] + needle.length, occorrenza: 1 };
}
