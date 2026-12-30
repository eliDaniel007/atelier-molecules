// Accès en direct à PubChem (NIH) par son API publique PUG REST.
// Un hébergement qui interdit les appels externes rend PubChem injoignable : l'appli continue alors avec ses propres données.
const PubChem = (() => {
  const API = 'https://pubchem.ncbi.nlm.nih.gov/rest', C = Chimie; let direct = null, bloque = false, raison = '', prevenir = () => {}, file = Promise.resolve();
  const memo = new Map();
  // le navigateur signale lui-même quand l'hébergeur de la page interdit l'appel
  document.addEventListener('securitypolicyviolation', e => { if (e.blockedURI.includes('pubchem')) bloque = true; });
  async function json(chemin, essai = 0) {             // null : introuvable ; undefined : injoignable
    if (direct === false) return undefined; if (memo.has(chemin)) return memo.get(chemin);
    const tour = file; let suite; file = new Promise(r => suite = r); await tour; setTimeout(suite, 220); // 5 requêtes par seconde au plus
    if (direct === false) return undefined;
    try { const r = await fetch(API + chemin, { signal: AbortSignal.timeout(30000) }); direct = true;
      if (r.status >= 500) { if (essai < 2) { await new Promise(s => setTimeout(s, 2000 * (essai + 1))); return json(chemin, essai + 1); } raison = 'lent'; prevenir(); return undefined; }
      raison = ''; prevenir();
      const j = r.ok ? await r.json() : null; memo.set(chemin, j); return j; }
    catch (e) {
      await new Promise(s => setTimeout(s, 50)); raison = bloque || location.protocol === 'about:' ? 'interdit' : e.name === 'TimeoutError' ? 'lent' : 'reseau';
      if (direct === null && raison !== 'lent') direct = false; prevenir(); return undefined;
    }
  }
  const PROP = '/property/Title,MolecularFormula,SMILES/JSON';
  const fiche = p => ({ cid: p.CID, n: p.Title || `Composé ${p.CID}`, F: p.MolecularFormula, smi: p.SMILES || p.IsomericSMILES || p.CanonicalSMILES });
  // PubChem écrit les formules comme le système de Hill, avec les charges en suffixe
  async function formule(F) {               // toutes les molécules de même formule (40 au plus) ; null si injoignable
    const l = await json(`/pug/compound/fastformula/${encodeURIComponent(F)}/cids/JSON?MaxRecords=40`); if (l === undefined) return null;
    const ids = (l?.IdentifierList?.CID || []).filter(x => x).slice(0, 40); if (!ids.length) return [];
    const p = await json(`/pug/compound/cid/${ids.join(',')}${PROP}`); if (p === undefined) return null;
    return (p?.PropertyTable?.Properties || []).map(fiche).filter(m => m.F === F);
  }
  // ---------- Exploration paginée de toute la base ----------
  const PAGE = 24, ENTETE = '/pug/compound/';
  const VOIES = {
    mot: q => `name/${encodeURIComponent(q)}/cids/JSON?name_type=word`, formule: q => `fastformula/${encodeURIComponent(q)}/cids/JSON?MaxRecords=20000`,
    smiles: q => `smiles/cids/JSON?smiles=${encodeURIComponent(q)}`, inchikey: q => `inchikey/${encodeURIComponent(q)}/cids/JSON`, proche: q => `fastsimilarity_2d/cid/${encodeURIComponent(q)}/cids/JSON?Threshold=90&MaxRecords=5000`
  };
  const details = async ids => { const p = await json(`${ENTETE}cid/${ids.join(',')}${PROP}`); return p === undefined ? undefined : (p?.PropertyTable?.Properties || []).filter(x => x.MolecularFormula).map(fiche); };
  // renvoie { l: fiches de la page, total (si connu), suite } ; undefined si injoignable
  async function explorer(mode, q, page) {
    if (mode === 'cid' || mode === 'sid') {
      const d = +q + page * PAGE, ids = Array.from({ length: PAGE }, (_, i) => d + i);
      if (mode === 'cid') { const l = await details(ids); return l && { l, suite: true, d }; }
      const r = await json(`/pug/substance/sid/${ids.join(',')}/cids/JSON`); if (r === undefined) return undefined;
      const s = (r?.InformationList?.Information || []).filter(x => x.CID?.length); if (!s.length) return { l: [], suite: true, d };
      const l = await details([...new Set(s.map(x => x.CID[0]))]); if (!l) return undefined; const m = new Map(l.map(x => [x.cid, x]));
      return { l: s.filter(x => m.has(x.CID[0])).map(x => ({ ...m.get(x.CID[0]), sid: x.SID })), suite: true, d };
    }
    const r = await json(ENTETE + VOIES[mode](q)); if (r === undefined) return undefined;
    const ids = (r?.IdentifierList?.CID || []).filter(x => x), ici = ids.slice(page * PAGE, (page + 1) * PAGE); if (!ici.length) return { l: [], total: ids.length, suite: false };
    const l = await details(ici); return l && { l, total: ids.length, suite: ids.length > (page + 1) * PAGE };
  }
  const un = async ch => { const p = await json(ch + PROP), x = p?.PropertyTable?.Properties?.[0]; return x ? fiche(x) : null; };
  const cid = n => un(`/pug/compound/cid/${n}`);
  const nom = q => un(`/pug/compound/name/${encodeURIComponent(q)}`);
  async function sid(n) {
    const r = await json(`/pug/substance/sid/${n}/cids/JSON`), i = r?.InformationList?.Information?.[0]; if (!r) return null;
    return i?.CID?.length ? cid(i.CID[0]) : { note: 'Cette substance n\'est reliée à aucune structure dans PubChem.' };
  }
  async function propositions(q) {
    const r = await json(`/autocomplete/compound/${encodeURIComponent(q)}/json?limit=8`);
    return r?.dictionary_terms?.compound || [];
  }
  const SY = C.LISTE.map(e => e.s);
  function convertir(r) {
    const c = r?.PC_Compounds?.[0]; if (!c?.atoms) return null; const id = new Map(c.atoms.aid.map((a, i) => [a, i])), at = c.atoms.element.map(z => ({ e: SY[z - 1], q: 0 }));
    if (at.some(a => !a.e) || at.length > 400) return null; (c.atoms.charge || []).forEach(x => at[id.get(x.aid)].q = x.value);
    const li = (c.bonds?.aid1 || []).map((a, i) => { const x = id.get(a), y = id.get(c.bonds.aid2[i]), o = c.bonds.order[i]; return { a: x, b: y, o: o >= 1 && o <= 3 ? o : 1, ion: (o === 1 || o > 3) && C.estMetal(at[x].e) !== C.estMetal(at[y].e) }; });
    const st = { at, li }, k = c.coords?.[0], f = k?.conformers?.[0]; if (f?.z && k.aid.length === at.length) { const P = []; k.aid.forEach((a, i) => P[id.get(a)] = [f.x[i], f.y[i], f.z[i]]); st.P = C.orienter(P); } return st;
  }
  // forme 3D officielle si elle existe, sinon forme calculée par le moteur de l'appli
  async function structure(n, smi) {
    const d3 = convertir(await json(`/pug/compound/cid/${n}/record/JSON?record_type=3d`)); if (d3) return d3;
    if (!smi) smi = (await cid(n))?.smi; let st = null; try { st = smi && C.structure(smi); } catch { /* SMILES hors du sous-ensemble géré */ }
    st ||= convertir(await json(`/pug/compound/cid/${n}/record/JSON`)); return st && st.at.length <= 160 ? st : null;
  }
  async function description(n) {
    const r = await json(`/pug/compound/cid/${n}/description/JSON`), i = r?.InformationList?.Information?.find(x => x.Description);
    return i ? { t: i.Description.replace(/<[^>]*>/g, ''), s: i.DescriptionSourceName } : null;
  }
  async function tableau() {                // données officielles du tableau périodique
    const t = (await json('/pug/periodictable/JSON'))?.Table; if (!t) return null;
    const col = t.Columns.Column, N = { ElectronConfiguration: 'config', OxidationStates: 'ox', Electronegativity: 'en', AtomicRadius: 'rayon', IonizationEnergy: 'ion', ElectronAffinity: 'aff', MeltingPoint: 'fus', BoilingPoint: 'eb', Density: 'dens', YearDiscovered: 'an', StandardState: 'etat', AtomicMass: 'm' }, TX = ['config', 'ox', 'etat'], o = {};
    for (const { Cell } of t.Row) { const r = {}; let s; col.forEach((k, i) => { const v = Cell[i]; if (k === 'Symbol') s = v; else if (N[k] && v !== '' && v != null) r[N[k]] = TX.includes(N[k]) || isNaN(v) ? v : +v; }); o[s] = r; }
    return Object.keys(o).length === 118 ? o : null;
  }
  return { explorer, PAGE, reessayer: () => { if (direct === false) direct = null; }, tableau, formule, cid, sid, nom, propositions, structure, description, joignable: () => direct !== false, raison: () => raison, quand: g => { prevenir = g; } };
})();
