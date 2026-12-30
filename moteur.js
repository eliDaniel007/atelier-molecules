// Moteur chimique : lecture des structures, composés ioniques, assemblage libre, géométrie 3D.
// Aucun affichage ici, pour pouvoir le tester avec Node (voir test.js).
const Chimie = (() => {
  // ---------- Éléments ----------
  const EL = {}, LISTE = [];
  const NOBLES = [0, 2, 10, 18, 36, 54, 86, 118];
  ELEMENTS_TXT.split('\n').forEach((l, i) => {
    const [s, nom, m, en, r, cat, fait] = l.split('|');
    const z = i + 1, per = NOBLES.findIndex(n => n >= z), k = z - NOBLES[per - 1];
    let col, lig = per;
    if (per === 1) col = z === 1 ? 1 : 18;
    else if (per < 4) col = k <= 2 ? k : k + 10;
    else if (per < 6) col = k;
    else if (k <= 2) col = k;
    else if (k <= 17) { col = k; lig = per + 2; }   // lanthanides et actinides, à part
    else col = k - 14;
    // électrons de valence des éléments principaux
    const val = z === 2 ? 2 : lig > 7 ? 3 : col <= 2 ? col : col > 12 ? col - 10 : 0;
    EL[s] = { s, nom, m: +m, en: +en, r: r / 100, cat, fait, z, per, col, lig, val };
    LISTE.push(EL[s]);
  });
  const estMetal = s => 'abtplc'.includes(EL[s].cat);

  // ---------- Formules ----------
  function lire(f) {                       // "Ca(OH)2" -> {Ca:1,O:2,H:2}, ou null
    const pile = [{}]; let i = 0;
    const nb = () => { const m = /^\d+/.exec(f.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; };
    while (i < f.length) {
      if (f[i] === '(') { pile.push({}); i++; }
      else if (f[i] === ')') {
        if (pile.length < 2) return null;
        i++; const g = pile.pop(), n = nb(), h = pile[pile.length - 1];
        for (const e in g) h[e] = (h[e] || 0) + g[e] * n;
      } else {
        const m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) return null;
        let e = m[0]; if (!EL[e]) e = e[0]; if (!EL[e]) return null;
        i += e.length; const n = nb(), h = pile[pile.length - 1];
        h[e] = (h[e] || 0) + n;
      }
    }
    return pile.length === 1 ? pile[0] : null;
  }
  const ordre = c => { const k = Object.keys(c).filter(e => c[e] > 0).sort(); if (!c.C) return k;
    return ['C', ...(c.H ? ['H'] : []), ...k.filter(e => e !== 'C' && e !== 'H')]; };
  const cle = c => ordre(c).map(e => e + c[e]).join('');
  const brute = c => ordre(c).map(e => e + (c[e] > 1 ? c[e] : '')).join('');
  const total = c => Object.values(c).reduce((a, b) => a + b, 0);
  const masse = c => Object.keys(c).reduce((t, e) => t + EL[e].m * c[e], 0);

  // ---------- Structures (sous-ensemble de SMILES) ----------
  const VALENCES = { B: [3], C: [4], N: [3, 5], O: [2], P: [3, 5], S: [2, 4, 6], F: [1], Cl: [1], Br: [1], I: [1] };
  function structure(smi, attaches = [], fragment = false) {
    const at = [], li = [], pile = [], anneaux = {}, libre = []; let prec = -1, o = 1, i = 0;
    const lier = (a, b, n) => li.push({ a, b, o: n, ion: !fragment && n === 1 && estMetal(at[a].e) !== estMetal(at[b].e) });
    while (i < smi.length) {
      const c = smi[i];
      if (c === '(') { pile.push(prec); i++; continue; }
      if (c === ')') { prec = pile.pop(); i++; continue; }
      if (c === '=') { o = 2; i++; continue; }
      if (c === '#') { o = 3; i++; continue; }
      if (c === '-' || c === '/' || c === '\\') { i++; continue; }
      if (c === '.') { prec = -1; o = 1; i++; continue; }
      if (/[\d%]/.test(c)) {
        const r = c === '%' ? smi.slice(i + 1, i + 3) : c; i += c === '%' ? 3 : 1;
        if (anneaux[r]) { lier(anneaux[r].a, prec, Math.max(o, anneaux[r].o)); delete anneaux[r]; } else anneaux[r] = { a: prec, o };
        o = 1; continue;
      }
      let e, h = -1, q = 0;
      if (c === '[') {
        const f = smi.indexOf(']', i), m = /^\d*([A-Z][a-z]?)@{0,2}(?:H(\d*))?([+-]\d*)?$/.exec(smi.slice(i + 1, f));
        if (!m || !EL[m[1]]) return null;
        e = m[1]; h = m[2] === undefined ? 0 : +(m[2] || 1); q = m[3] ? +(m[3] + (m[3].length > 1 ? '' : '1')) : 0; i = f + 1;
      } else { e = EL[smi.slice(i, i + 2)] && /[a-z]/.test(smi[i + 1] || '') ? smi.slice(i, i + 2) : c; i += e.length; if (!EL[e]) return null; }
      at.push({ e, q }); libre.push(h);
      if (prec >= 0) lier(prec, at.length - 1, o);
      prec = at.length - 1; o = 1;
    }
    const n0 = at.length;
    for (let a = 0; a < n0; a++) {
      let h = libre[a]; if (at[a].e === 'H' && libre[a] < 0) h = 0;
      if (h < 0) {
        const s = li.reduce((t, l) => t + (l.a === a || l.b === a ? l.o : 0), 0) + attaches.filter(x => x === a).length;
        const v = VALENCES[at[a].e]; h = Math.max(0, (v.find(x => x >= s) ?? s) - s);
      }
      while (h-- > 0) { at.push({ e: 'H', q: 0 }); li.push({ a, b: at.length - 1, o: 1, ion: false }); }
    }
    return { at, li };
  }
  const compte = st => st.at.reduce((c, a) => (c[a.e] = (c[a.e] || 0) + 1, c), {});

  // ---------- Composés ioniques ----------
  const CHARGES = `Li1 Na1 K1 Rb1 Cs1 Fr1 Ag1 Be2 Mg2 Ca2 Sr2 Ba2 Ra2 Zn2 Cd2 Hg2 Ni2 Pd2 Al3 Ga3 In3 Sc3 Y3 La3 Pr3 Nd3 Pm3 Sm3
    Gd3 Tb3 Dy3 Ho3 Er3 Tm3 Yb3 Lu3 Ac3 Am3 Cm3 Bi3 Rh3 Eu3,2 Ti4,3 V5,3 Cr3,2 Mn2,4 Fe2,3 Co2,3 Cu2,1 Sn2,4 Pb2,4 Tl1,3 Au1,3
    Pt2,4 Zr4 Hf4 Nb5 Ta5 Mo6,4 W6 Re7 Ru3,4 Os4,8 Ir3,4 Ce3,4 Th4 Pa5 U4,6 Np4 Pu4`.trim().split(/\s+/)
    .map(t => { const m = /^([A-Z][a-z]?)(.+)$/.exec(t); return [m[1], m[2].split(',').map(Number)]; });
  // nom, formule, charge, structure, points d'attache, acide, explication, corps simple
  const SIMPLE = 'direct';
  const ANIONS = [
    ['Fluorure', 'F', 1, '[F]', [0], SIMPLE, 'halo', 'F2'], ['Chlorure', 'Cl', 1, '[Cl]', [0], SIMPLE, 'halo', 'Cl2'],
    ['Bromure', 'Br', 1, '[Br]', [0], SIMPLE, 'halo', 'Br2'], ['Iodure', 'I', 1, '[I]', [0], SIMPLE, 'halo', 'I2'],
    ['Oxyde', 'O', 2, '[O]', [0, 0], SIMPLE, 'oxyde', 'O2'], ['Sulfure', 'S', 2, '[S]', [0, 0], SIMPLE, 'sulfure', 'S8'],
    ['Séléniure', 'Se', 2, '[Se]', [0, 0], SIMPLE, 'sulfure', 'Se'], ['Tellurure', 'Te', 2, '[Te]', [0, 0], SIMPLE, 'sulfure', 'Te'],
    ['Nitrure', 'N', 3, '[N]', [0, 0, 0], SIMPLE, 'nitrure', 'N2'], ['Phosphure', 'P', 3, '[P]', [0, 0, 0], SIMPLE, 'phosphure', 'P4'],
    ['Hydrure', 'H', 1, '[H]', [0], SIMPLE, 'hydrure', 'H2'],
    ['Hydroxyde', 'OH', 1, 'O', [0], '', 'hydroxyde'],
    ['Nitrate', 'NO3', 1, 'ON(=O)=O', [0], 'HNO3', 'nitrate'], ['Nitrite', 'NO2', 1, 'ON=O', [0], 'HNO2', 'sel'],
    ['Sulfate', 'SO4', 2, 'OS(=O)(=O)O', [0, 4], 'H2SO4', 'sulfate'], ['Sulfite', 'SO3', 2, 'OS(=O)O', [0, 3], 'H2SO3', 'sel'],
    ['Carbonate', 'CO3', 2, 'OC(=O)O', [0, 3], 'H2CO3', 'carbonate'], ['Hydrogénocarbonate', 'HCO3', 1, 'OC(=O)O', [3], 'H2CO3', 'carbonate'],
    ['Phosphate', 'PO4', 3, 'OP(=O)(O)O', [0, 3, 4], 'H3PO4', 'phosphate'],
    ['Hypochlorite', 'ClO', 1, 'O[Cl]', [0], 'HClO', 'chlore'], ['Chlorate', 'ClO3', 1, 'O=[Cl](=O)O', [3], 'HClO3', 'chlore'],
    ['Perchlorate', 'ClO4', 1, 'O=[Cl](=O)(=O)O', [4], 'HClO4', 'chlore'],
    ['Cyanure', 'CN', 1, 'C#N', [0], 'HCN', 'sel'], ['Thiocyanate', 'SCN', 1, 'SC#N', [0], 'HSCN', 'sel'],
    ['Chromate', 'CrO4', 2, 'O[Cr](=O)(=O)O', [0, 4], 'H2CrO4', 'sel'],
    ['Dichromate', 'Cr2O7', 2, 'O[Cr](=O)(=O)O[Cr](=O)(=O)O', [0, 8], 'H2Cr2O7', 'sel'],
    ['Permanganate', 'MnO4', 1, 'O=[Mn](=O)(=O)O', [4], 'HMnO4', 'sel'],
    ['Acétate', 'CH3COO', 1, 'CC(=O)O', [3], 'CH3COOH', 'organique'], ['Oxalate', 'C2O4', 2, 'OC(=O)C(=O)O', [0, 5], 'C2H2O4', 'organique'],
    ['Silicate', 'SiO3', 2, 'O[Si](=O)O', [0, 3], 'H2SiO3', 'silicate']
  ];
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const de = n => (/^[aeiouyéèêâîhAEIOUYÉÎH]/.test(n) ? "d'" : 'de ') + n.toLowerCase();
  const groupe = (f, n) => n === 1 ? f : (f.replace(/[a-z]/g, '').length > 1 || /\d/.test(f) ? `(${f})` : f) + n;

  const IONS = new Map();
  function ajouterIon(cat, ch, multi, an) {
    const [nomA, fA, qA, , , , fam] = an, g = pgcd(ch, qA), nc = qA / g, na = ch / g;
    const org = fA === 'CH3COO';
    const formule = org ? groupe(fA, na) + groupe(cat, nc) : groupe(cat, nc) + groupe(fA, na);
    const nomC = cat === 'NH4' ? 'ammonium' : EL[cat].nom.toLowerCase();
    const c = lire(formule), k = cle(c);
    const x = { F: formule, n: `${nomA} ${de(nomC)}${multi ? `(${ROM[ch]})` : ''}`, ion: { cat, ch, an, nc, na }, fam, c, gen: true };
    (IONS.get(k) || IONS.set(k, []).get(k)).push(x);
  }
  for (const [m, qs] of CHARGES) for (const q of qs) for (const an of ANIONS) {
    if (q > 3 && !(an[5] === SIMPLE && an[2] < 3 && an[1] !== 'H')) continue;
    ajouterIon(m, q, qs.length > 1, an);
  }
  for (const an of ANIONS) if (!['O', 'N', 'P', 'H', 'Se', 'Te', 'ClO', 'ClO3', 'ClO4', 'MnO4'].includes(an[1])) ajouterIon('NH4', 1, false, an);

  // Réaction de principe, équilibrée, pour un composé ionique calculé
  function reaction({ F, ion: { cat, ch, an, nc, na } }) {
    const [, fA, qA, , , acide, , corps] = an, t = (n, f) => (n > 1 ? n : '') + f;
    const eq = (g, d) => { const k = [...g, ...d].map(x => x[0]).reduce(pgcd); return g.map(([n, f]) => t(n / k, f)).join(' + ') + ' → ' + d.map(([n, f]) => t(n / k, f)).join(' + '); };
    if (cat === 'NH4') return fA === 'OH' ? 'NH3 + H2O → NH4OH' : acide === SIMPLE ? eq([[nc, 'NH3'], [na, `H${qA > 1 ? qA : ''}${fA}`]], [[1, F]]) : eq([[nc, 'NH3'], [na, acide]], [[1, F]]);
    if (acide === SIMPLE) { const s = +(/\d+$/.exec(corps) || [1])[0]; return eq([[nc * s, cat], [na, corps]], [[s, F]]); }
    if (fA === 'OH') { const g = pgcd(ch, 2), ox = groupe(cat, 2 / g) + groupe('O', ch / g); return eq([[1, ox], [ch / g, 'H2O']], [[2 / g, F]]); }
    return eq([[nc, cat + groupe('OH', ch)], [na, acide]], [[1, F], [nc * ch, 'H2O']]);
  }
  const FAM = {
    halo: ['Un sel : le métal a cédé ses électrons, et les ions s\'empilent en cristal.', 'On l\'obtient en faisant réagir le métal avec le corps simple, ou avec l\'acide correspondant. Dans la nature, ce type de sel se dépose souvent quand une eau salée s\'évapore.'],
    oxyde: ['Un oxyde : le métal combiné à l\'oxygène.', 'Beaucoup de métaux s\'oxydent au contact de l\'air, lentement ou en brûlant. C\'est aussi sous forme d\'oxydes que l\'on trouve de nombreux minerais.'],
    sulfure: ['Un composé de la famille des sulfures, souvent sombre et peu soluble dans l\'eau.', 'On chauffe les deux éléments ensemble. Dans la nature, les sulfures cristallisent dans les eaux chaudes souterraines.'],
    nitrure: ['Un nitrure, souvent dur et résistant à la chaleur.', 'On chauffe fortement le métal dans de l\'azote ou de l\'ammoniac.'],
    phosphure: ['Un phosphure.', 'On chauffe le métal avec du phosphore, à l\'abri de l\'air.'],
    hydrure: ['Un hydrure : l\'hydrogène y porte une charge négative.', 'On chauffe le métal dans du dihydrogène, à l\'abri de l\'eau.'],
    hydroxyde: ['Un hydroxyde, c\'est-à-dire une base.', 'Certains oxydes réagissent avec l\'eau. Pour la plupart des métaux, on verse plutôt de la soude dans une solution de leur sel, et un solide se dépose.'],
    nitrate: ['Un nitrate. Les nitrates se dissolvent très bien dans l\'eau.', 'On dissout le métal, son oxyde ou son hydroxyde dans l\'acide nitrique.'],
    sulfate: ['Un sulfate, le sel de l\'acide sulfurique.', 'On fait réagir l\'oxyde ou l\'hydroxyde du métal avec de l\'acide sulfurique, puis on laisse l\'eau s\'évaporer.'],
    carbonate: ['Un sel de l\'acide carbonique. Il pétille avec un acide.', 'Il se dépose quand une eau riche en CO2 rencontre les ions du métal. C\'est ainsi que se forment beaucoup de roches.'],
    phosphate: ['Un phosphate, de la famille des minéraux des os et des engrais.', 'On fait réagir l\'acide phosphorique avec l\'hydroxyde du métal.'],
    chlore: ['Un sel oxydant, qui contient du chlore et de l\'oxygène.', 'Ces sels sont produits dans l\'industrie, à partir de chlore ou par électrolyse. Ils sont presque absents de la nature.'],
    organique: ['Le sel d\'un acide organique.', 'On fait réagir l\'acide avec l\'hydroxyde ou le carbonate du métal.'],
    silicate: ['Un silicate, la grande famille des roches et du verre.', 'Il cristallise dans le magma qui refroidit, ou se forme en fondant du sable avec un oxyde.'],
    sel: ['Un sel : un ion positif associé à un ion formé de plusieurs atomes.', 'On fait réagir l\'acide correspondant avec l\'hydroxyde, ou on mélange deux sels dissous.']
  };

  function structureIon({ cat, ch, an, nc, na }) {
    const at = [], li = [], sc = [], sa = [];
    const poser = (st, atts) => { const d = at.length; at.push(...st.at.map(a => ({ ...a }))); li.push(...st.li.map(l => ({ ...l, a: l.a + d, b: l.b + d }))); return atts.map(x => x + d); };
    for (let i = 0; i < nc; i++) sc.push(cat === 'NH4' ? poser(structure('[NH4+]'), [1]) : poser({ at: [{ e: cat, q: 0 }], li: [] }, Array(ch).fill(0)));
    for (let i = 0; i < na; i++) sa.push(poser(structure(an[3], an[4], true), an[4]));
    // on relie d'abord les morceaux encore séparés, pour obtenir un seul ensemble
    const p = [...sc, ...sa].map((_, i) => i), rac = i => p[i] === i ? i : rac(p[i]), mis = new Map();
    const relier = (i, j) => { const a = sc[i].pop(), b = sa[j].pop(), k = a + '-' + b; p[rac(i)] = rac(nc + j); if (mis.has(k)) mis.get(k).n++; else { const l = { a, b, o: 1, ion: true, n: 1 }; mis.set(k, l); li.push(l); } };
    for (let garde = 0; garde < 99; garde++) {
      let m = null;
      for (let i = 0; i < nc; i++) for (let j = 0; j < na; j++) if (sc[i].length && sa[j].length) {
        const s = (rac(i) !== rac(nc + j) ? 100 : 0) + sc[i].length + sa[j].length;
        if (!m || s > m[0]) m = [s, i, j];
      }
      if (!m) break; relier(m[1], m[2]);
    }
    return { at, li };
  }

  // ---------- Catalogue ----------
  const CAT = []; { let rub = '';
    for (const l of CATALOGUE_TXT.trim().split('\n')) {
      if (l[0] === '#') { rub = l.slice(1); continue; }
      const [F, n, courant, etat, smi, eq, quoi, vie, danger] = l.split('|'), c = lire(F), k = cle(c);
      const st = smi ? structure(smi) : IONS.has(k) ? structureIon(IONS.get(k)[0].ion) : null;
      CAT.push({ F, n, courant, etat, smi, eq, quoi, vie, danger, c, k, st, rub, id: CAT.length });
    } }
  const PAR_CLE = new Map(); for (const x of CAT) (PAR_CLE.get(x.k) || PAR_CLE.set(x.k, []).get(x.k)).push(x);

  // ---------- Assemblage libre : on remplit les valences ----------
  function valence(s) {
    const e = EL[s]; if (e.cat === 'g' || e.cat === 'u') return 0;
    if (estMetal(s)) return (CHARGES.find(x => x[0] === s) || [0, [2]])[1][0];
    return s === 'H' ? 1 : e.val <= 4 ? e.val : 8 - e.val;
  }
  function assembler(c) {
    const at = [], li = [];
    ordre(c).flatMap(e => Array(c[e]).fill(e)).sort((a, b) => valence(b) - valence(a) || EL[a].en - EL[b].en).forEach(e => at.push({ e, q: 0 }));
    const v = at.map(a => valence(a.e)), libre = v.slice();
    for (let i = 1; i < at.length; i++) {
      if (!libre[i]) continue;
      let m = -1; for (let j = 0; j < i; j++) if (libre[j] && (m < 0 || (v[i] > 1 ? libre[j] > libre[m] || (libre[j] === libre[m] && j > m) : libre[j] > libre[m]))) m = j;
      if (m < 0) continue;
      li.push({ a: m, b: i, o: 1, ion: estMetal(at[m].e) !== estMetal(at[i].e) }); libre[m]--; libre[i]--;
    }
    for (let t = 0; t < 2; t++) for (const l of li) if (l.o < 3 && !l.ion && libre[l.a] && libre[l.b]) { l.o++; libre[l.a]--; libre[l.b]--; }
    return { at, li, libre: libre.reduce((a, b) => a + b, 0) };
  }

  // Atomes de métal empilés de façon compacte (réseau cubique à faces centrées)
  function amas(c) {
    const at = ordre(c).flatMap(e => Array(c[e]).fill(e)).map((e, i) => ({ e, q: 0, t: (i * 7919) % 97 })).sort((a, b) => a.t - b.t), pts = [];
    const d = Math.max(...at.map(a => EL[a.e].r)) * 1.25;
    for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) if ((x + y + z) % 2 === 0) pts.push([x, y, z]);
    const f = p => Math.hypot(p[0] - .45, p[1] - .4, p[2] - .35); pts.sort((a, b) => f(a) - f(b));
    return { at, li: [], libre: 0, P: orienter(pts.slice(0, at.length).map(p => p.map(x => x * d))) };
  }

  const noms = es => { const l = es.map(e => de(EL[e].nom)); return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : EL[es[0]].nom.toLowerCase(); };
  // Fragments connus, qui n'existent qu'un court instant
  const FRAGMENTS = {}; for (const t of 'HO Hydroxyle|CH Méthylidyne|CH2 Méthylène|CH3 Méthyle|NH Imidogène|NH2 Amidogène|HS Sulfanyle|CN Cyano|C2 Dicarbone|HO2 Hydroperoxyle|C2H5 Éthyle|C2H3 Vinyle|C6H5 Phényle|CHO Formyle|CH3O Méthoxyle|ClO Monoxyde de chlore|SO Monoxyde de soufre|NO3 Trioxyde d\'azote|SiO Monoxyde de silicium|C3 Tricarbone|N3 Azoture|CF2 Difluorocarbène|CCl2 Dichlorocarbène|CF3 Trifluorométhyle'.split('|')) { const i = t.indexOf(' '); FRAGMENTS[cle(lire(t.slice(0, i)))] = t.slice(i + 1); }

  // Toutes les réponses possibles pour une composition
  function chercher(c) {
    const k = cle(c), n = total(c); if (!n) return [];
    if (n === 1) return [{ type: 'atome', e: EL[ordre(c)[0]], F: k.slice(0, -1), n: EL[ordre(c)[0]].nom, st: { at: [{ e: ordre(c)[0], q: 0 }], li: [] }, c }];
    if (PAR_CLE.has(k)) return PAR_CLE.get(k).map(x => ({ ...x, type: 'catalogue' }));
    if (IONS.has(k)) return IONS.get(k).map(x => ({ ...x, type: 'ions', eq: reaction(x), quoi: FAM[x.fam][0], vie: FAM[x.fam][1], st: structureIon(x.ion) }));
    const es = ordre(c), st = es.every(estMetal) ? amas(c) : assembler(c);
    const genre = es.every(estMetal) ? 'alliage' : es.some(e => valence(e) === 0) ? 'inerte' : st.libre ? 'incomplet' : 'possible';
    return [{ type: 'libre', genre, F: brute(c), n: genre === 'alliage' ? (es.length > 1 ? 'Alliage ' : 'Métal : ') + noms(es) : FRAGMENTS[k] || 'Composé ' + noms(es), st, c, libre: st.libre }];
  }
  function suggestions(c, max = 8) {
    const r = [];
    for (const x of CAT) {
      let d = {}, n = 0, ok = true;
      for (const e in c) if ((x.c[e] || 0) < c[e]) { ok = false; break; }
      if (!ok) continue;
      for (const e in x.c) { const m = x.c[e] - (c[e] || 0); if (m) { d[e] = m; n += m; } }
      if (n) r.push({ x, d, n, g: Object.keys(d).length });
    }
    r.sort((a, b) => a.n - b.n || a.g - b.g || a.x.id - b.x.id);
    const vu = new Set(); return r.filter(s => !vu.has(s.x.k) && vu.add(s.x.k)).slice(0, max);
  }

  // ---------- Géométrie ----------
  const S5 = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-.5, .866, 0], [-.5, -.866, 0]];
  const S6 = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  function analyser(st) {
    const n = st.at.length, v = st.at.map(() => []);
    st.li.forEach(l => { v[l.a].push({ j: l.b, l }); v[l.b].push({ j: l.a, l }); });
    const dbl = v.map(x => x.some(y => y.l.o > 1));
    const info = st.at.map((a, i) => {
      const s = v[i].reduce((t, y) => t + y.l.o, 0), nb = v[i].length;
      let pl = estMetal(a.e) ? 0 : Math.max(0, Math.ceil((EL[a.e].val - s - a.q) / 2));
      const radical = !estMetal(a.e) && (EL[a.e].val - s - a.q) === 1;
      const plat = 'NO'.includes(a.e) && !dbl[i] && pl && nb > 1 && v[i].some(y => dbl[y.j] && 'CN'.includes(st.at[y.j].e));
      return { nb, pl, sn: nb + pl, radical, plat: plat && a.e === 'N' };
    });
    return { v, info, dbl, n };
  }
  function angle(st, an, i) {
    const { nb, pl, sn, radical, plat } = an.info[i], e = st.at[i].e, h = an.v[i].some(y => st.at[y.j].e === 'H');
    if (plat) return 120;
    if (sn <= 2) return 180;
    if (sn === 3) return radical ? 134 : pl ? 118 : 120;
    if (sn === 4) return !pl ? 109.47 : EL[e].per === 2 ? (pl === 1 ? 107 : 104.5) : h ? 93 : 102;
    return nb === 2 ? 180 : 100;
  }
  function anneau(v, j, i, k, max) {      // taille du cycle passant par i-j-k
    let bord = [i], vus = new Set([i, j]);
    for (let d = 1; d <= max - 2; d++) { const s = []; for (const x of bord) for (const y of v[x]) { if (y.j === k && x !== j) return d + 2; if (!vus.has(y.j)) { vus.add(y.j); s.push(y.j); } } bord = s; }
    return 0;
  }
  function geometrie(st) {
    if (st.P) return st.P;
    const an = analyser(st), { v, info, n } = an, D = [], vol = [], lie = new Set(), K = (a, b) => a < b ? a * n + b : b * n + a;
    if (n === 1) return [[0, 0, 0]];
    const R = st.at.map(a => EL[a.e].r);
    st.li.forEach(l => { D.push([l.a, l.b, (R[l.a] + R[l.b]) * [1, .87, .78][l.o - 1], 1]); lie.add(K(l.a, l.b)); });
    const dl = (a, b) => D[st.li.findIndex(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))][2];
    for (let i = 0; i < n; i++) {
      const vs = v[i], th = angle(st, an, i), dirs = info[i].sn === 5 ? S5 : info[i].sn === 6 ? S6 : null;
      for (let p = 0; p < vs.length; p++) for (let q = p + 1; q < vs.length; q++) {
        const a = vs[p].j, b = vs[q].j; if (lie.has(K(a, b))) continue;
        let t = th * Math.PI / 180;
        if (dirs) t = Math.acos(Math.max(-1, Math.min(1, dirs[p][0] * dirs[q][0] + dirs[p][1] * dirs[q][1] + dirs[p][2] * dirs[q][2])));
        const c = anneau(v, i, a, b, 8);
        if (c && c < 6) t = Math.min(t, Math.PI * (1 - 2 / c));
        else if (c === 6 && Math.abs(th - 118) < 1) t = Math.PI * 2 / 3;
        else if (th >= 118 && th <= 120 && vs.length === 3) { // liaison qui sort d'un petit cycle plat
          const o = vs.find(y => y.j !== a && y.j !== b).j, s = Math.max(...[a, b].map(x => { const z = anneau(v, i, x, o, 5); return z || 0; }));
          if (s) t = Math.PI * (1 + 2 / s) / 2;
        }
        const x = dl(i, a), y = dl(i, b);
        D.push([a, b, Math.sqrt(x * x + y * y - 2 * x * y * Math.cos(t)), .8]); lie.add(K(a, b));
      }
      if (vs.length === 3 && (info[i].sn === 3 || info[i].plat)) vol.push([i, vs[0].j, vs[1].j, vs[2].j]);
    }
    st.li.forEach(l => { if (l.o === 2) for (const x of v[l.a]) for (const y of v[l.b]) if (x.j !== l.b && y.j !== l.a && x.j !== y.j) vol.push([x.j, l.a, l.b, y.j]); });
    // morceaux non reliés : on les garde côte à côte
    const p = st.at.map((_, i) => i), rac = i => p[i] === i ? i : rac(p[i]); st.li.forEach(l => { p[rac(l.a)] = rac(l.b); });
    const lache = []; for (let i = 1; i < n; i++) if (rac(i) !== rac(0)) { lache.push([0, i, 2.2 + R[i] + R[0]]); p[rac(i)] = rac(0); }
    const NL = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!lie.has(K(i, j))) NL.push([i, j, st.at[i].e === 'H' || st.at[j].e === 'H' ? 2.3 : 2.9 + Math.max(0, R[i] + R[j] - 1.6)]);

    let g = 12345; const alea = () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff - .5;
    let best = null, essais = n < 6 ? 3 : 10;
    for (let e = 0; e < essais; e++) {
      const T = Math.cbrt(n) * 3, P = st.at.map(() => [alea() * T, alea() * T, alea() * T]);
      const tirer = (a, b, d, w, mode) => {
        const A = P[a], B = P[b], x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], L = Math.hypot(x, y, z) || 1e-6;
        if (mode && L >= d) return; const k = w * (L - d) / L / 2;
        A[0] += x * k; A[1] += y * k; A[2] += z * k; B[0] -= x * k; B[1] -= y * k; B[2] -= z * k;
      };
      const N = 700;
      for (let it = 0; it < N; it++) {
        const f = it / N;
        if (f > .12 && f < .93) for (const [a, b, d] of NL) tirer(a, b, d, .12, true);
        for (const [a, b, d] of lache) tirer(a, b, d, .1);
        for (const [a, b, d, w] of D) tirer(a, b, d, w * .7);
        if (f > .2) for (const q of vol) {       // aplatit les groupes de quatre atomes
          const [A, B, C, E] = q.map(i => P[i]), s = (u, w) => [u[0] - w[0], u[1] - w[1], u[2] - w[2]], X = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          const b = s(B, A), c = s(C, A), d = s(E, A), gb = X(c, d), gc = X(d, b), gd = X(b, c), ga = [0, 1, 2].map(i => -gb[i] - gc[i] - gd[i]);
          const V = b[0] * gb[0] + b[1] * gb[1] + b[2] * gb[2], S = [ga, gb, gc, gd].reduce((t, u) => t + u[0] ** 2 + u[1] ** 2 + u[2] ** 2, 0) + 1e-6, k = -V / S * .5;
          [A, B, C, E].forEach((pt, i) => { const u = [ga, gb, gc, gd][i]; pt[0] += u[0] * k; pt[1] += u[1] * k; pt[2] += u[2] * k; });
        }
      }
      let err = 0; const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2]);
      for (const [a, b, d] of D) err += (dist(a, b) - d) ** 2;
      let doux = 0; for (const [a, b, d] of NL) { const x = d - dist(a, b); if (x > 0) doux += x * x; }
      const s = err + doux * .05; if (!best || s < best.s) best = { s, err: Math.sqrt(err / D.length), P };
    }
    const P = orienter(best.P); P.err = best.err; return P;
  }
  function orienter(P) {                   // le plus long à l'horizontale, le plus plat face à nous
    const n = P.length, c = [0, 1, 2].map(k => P.reduce((t, p) => t + p[k], 0) / n), Q = P.map(p => p.map((x, k) => x - c[k]));
    const M = [0, 1, 2].map(i => [0, 1, 2].map(j => Q.reduce((t, p) => t + p[i] * p[j], 0)));
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const axe = (dep, hors) => { let u = dep; for (let i = 0; i < 80; i++) { if (hors) { const d = dot(u, hors); u = u.map((x, k) => x - d * hors[k]); } u = norm(u); const w = M.map(r => dot(r, u)); if (Math.hypot(...w) < 1e-9) break; u = norm(w); } if (hors) { const d = dot(u, hors); u = norm(u.map((x, k) => x - d * hors[k])); } return u; };
    const x = axe([.9, .3, .2]); let y = axe(Math.abs(x[1]) < .9 ? [.1, 1, .2] : [1, .1, .2], x); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return Q.map(p => [dot(p, x), dot(p, y), dot(p, z)]);
  }
  function forme(st) {
    const an = analyser(st), n = st.at.length; if (n < 2) return ''; if (n === 2) return 'Linéaire';
    const i = an.info.findIndex(x => x.nb === n - 1); if (i < 0 || st.li.length !== n - 1) return '';
    const { nb, sn, plat } = an.info[i];
    return { 22: 'Linéaire', 23: 'Coudée', 24: 'Coudée', 25: 'Linéaire', 33: 'Triangle plat', 34: plat ? 'Triangle plat' : 'Pyramide à base triangulaire', 35: 'En T', 44: 'Tétraèdre', 45: 'Balançoire', 46: 'Carré plan', 55: 'Double pyramide', 56: 'Pyramide à base carrée', 66: 'Octaèdre' }[nb * 10 + sn] || '';
  }
  function liaison(st) {
    if (st.at.length > 1 && st.at.every(a => estMetal(a.e))) return 'Métallique';
    if (!st.li.length) return '';
    const io = st.li.some(l => l.ion), co = st.li.some(l => !l.ion);
    if (io) { const d = Math.max(...st.li.filter(l => l.ion).map(l => Math.abs(EL[st.at[l.a].e].en - EL[st.at[l.b].e].en)), st.at.some(a => a.q) ? 2 : 0);
      const t = d >= 1.7 ? 'Ionique' : 'Entre ionique et covalente'; return co ? t + ', et covalente dans les ions composés' : t; }
    const p = st.li.some(l => Math.abs(EL[st.at[l.a].e].en - EL[st.at[l.b].e].en) >= .5); return p ? 'Covalente polarisée' : 'Covalente';
  }
  // ---------- Récit des liaisons, atome après atome ----------
  // Chaque liaison est décrite par p paires partagées, d paires fournies par un seul atome (dep), ou n électrons donnés (ionique).
  function recit(st) {
    const n = st.at.length; if (n < 2 || !st.li.length) return [];
    const val = st.at.map(a => EL[a.e].val), but = st.at.map(a => a.e === 'H' ? 2 : a.e === 'B' ? 6 : 8), v = st.at.map(() => []);
    const B = st.li.map(l => ({ ...l, p: l.ion ? 0 : l.o, d: 0, dep: -1, n: l.n || 1 })); B.forEach(l => { v[l.a].push(l); v[l.b].push(l); });
    const metal = st.at.map(a => estMetal(a.e)), autre = (l, i) => l.a === i ? l.b : l.a;
    const gain = (l, i) => l.ion ? (donneur(l) === i ? 0 : l.n) : l.p + (l.d && l.dep !== i ? 2 * l.d : 0);
    const donneur = l => metal[l.a] || (st.at[l.a].e === 'H' && !metal[l.b]) ? l.a : l.b;
    const somme = (i, f = () => true) => val[i] - st.at[i].q + v[i].filter(f).reduce((t, l) => t + gain(l, i), 0);
    // C, N, O et F ne dépassent jamais 8 : une paire vient alors d'un seul des deux atomes
    st.at.forEach((a, i) => { if (!'CNOF'.includes(a.e)) return; for (let k = 0; k < 3 && somme(i) > 8; k++) {
      const l = v[i].filter(l => l.p > 1).sort((x, y) => somme(autre(x, i)) - somme(autre(y, i)))[0]; if (!l) break;
      const plein = somme(autre(l, i)) >= but[autre(l, i)]; l.p -= plein ? 2 : 1; l.d++; l.dep = i; } });
    let c = 0; const poids = i => v[i].length * 10 + (st.at[i].e === 'H' ? -50 : 0) + EL[st.at[i].e].val / 10 + (metal[i] ? -5 : 0);
    for (let i = 1; i < n; i++) if (poids(i) > poids(c)) c = i;
    const mis = new Set([c]), faits = new Set(), pas = [], comp = { [st.at[c].e]: 1 };
    while (mis.size < n) {
      let l = null, s = -1e9;
      for (const x of B) if (!faits.has(x) && mis.has(x.a) !== mis.has(x.b)) { const j = mis.has(x.a) ? x.b : x.a, k = (x.ion && !metal[x.a] && !metal[x.b] ? -20 : 0) + (st.at[j].e === 'H' ? 0 : 5) - [...mis].indexOf(autre(x, j)) * .01; if (k > s) { s = k; l = x; } }
      if (!l) { const j = st.at.findIndex((_, i) => !mis.has(i)); mis.add(j); comp[st.at[j].e] = (comp[st.at[j].e] || 0) + 1; pas.push({ seul: j, e: st.at[j].e, F: brute(comp) }); continue; }
      const i = mis.has(l.a) ? l.a : l.b, j = autre(l, i), avant = brute(comp), f = x => faits.has(x), ia = somme(i, f), ja = somme(j, f);
      faits.add(l); mis.add(j); comp[st.at[j].e] = (comp[st.at[j].e] || 0) + 1;
      const anneaux = B.filter(x => !faits.has(x) && mis.has(x.a) && mis.has(x.b)); anneaux.forEach(x => faits.add(x));
      const reste = [...mis].filter(x => !metal[x] && somme(x, f) < but[x]).map(x => ({ e: st.at[x].e, n: but[x] - somme(x, f) }));
      const dv = l.ion ? donneur(l) : l.d ? l.dep : -1;
      pas.push({ i, j, ei: st.at[i].e, ej: st.at[j].e, avant, F: brute(comp), ion: !!l.ion, n: l.n, p: l.p, d: l.d, don: dv < 0 ? null : dv === i ? 'i' : 'j', ia, ja, ib: somme(i, f), jb: somme(j, f), bi: but[i], bj: but[j], mi: metal[i], mj: metal[j], qi: st.at[i].q, qj: st.at[j].q, anneaux: anneaux.map(x => [st.at[x.a].e, st.at[x.b].e]), reste, places: [...mis], liens: [...faits].map(x => B.indexOf(x)) });
    }
    return pas;
  }
  // ---------- Portrait d'une molécule quelconque, d'après sa seule structure ----------
  function portrait(st) {
    const { at, li } = st, n = at.length, v = at.map(() => []); li.forEach(l => { v[l.a].push({ j: l.b, o: l.o, ion: l.ion }); v[l.b].push({ j: l.a, o: l.o, ion: l.ion }); });
    const e = i => at[i].e, vois = (i, s, o) => v[i].filter(y => e(y.j) === s && (!o || y.o === o) && !y.ion), g = {}, plus = k => g[k] = (g[k] || 0) + 1;
    // anneaux aromatiques : six atomes C ou N, chacun avec une liaison double dans l'anneau
    const aro = new Set(), vus = new Map(), dbl = i => v[i].some(y => y.o === 2);
    const suivre = ch => { const d = ch[ch.length - 1]; for (const y of v[d]) { if (ch.length === 6) { if (y.j === ch[0]) vus.set([...ch].sort((a, b) => a - b).join(), ch); } else if (!ch.includes(y.j) && 'CN'.includes(e(y.j)) && dbl(y.j) && y.j > ch[0]) suivre([...ch, y.j]); } };
    for (let i = 0; i < n; i++) if ('CN'.includes(e(i)) && dbl(i)) suivre([i]);
    const cand = new Set([...vus.values()].flat()); // deux anneaux soudés partagent parfois leur liaison double
    for (const [k, ch] of vus) if (ch.every(x => v[x].some(z => z.o === 2 && cand.has(z.j)))) ch.forEach(x => aro.add(x)); else vus.delete(k);
    for (let i = 0; i < n; i++) {
      if (e(i) === 'C') {
        const oxo = vois(i, 'O', 2), os = vois(i, 'O', 1), ns = vois(i, 'N', 1);
        if (oxo.length === 1) {
          const libre = os.some(y => vois(y.j, 'H').length || at[y.j].q < 0 || v[y.j].some(z => z.ion)), lie = os.some(y => vois(y.j, 'C').length > 1);
          if (libre) plus('acide'); else if (ns.length) plus('amide'); else if (lie) plus('ester'); else if (vois(i, 'H').length) plus('aldehyde'); else if (vois(i, 'C').length === 2) plus('cetone');
        }
        if (vois(i, 'N', 3).length) plus('nitrile');
        if (!aro.has(i) && vois(i, 'C', 2).some(y => y.j > i && !aro.has(y.j))) plus('alcene');
        if (vois(i, 'C', 3).some(y => y.j > i)) plus('alcyne');
      } else if (e(i) === 'O') {
        const c = vois(i, 'C', 1), carb = c.some(y => vois(y.j, 'O', 2).length);
        if (c.length === 1 && vois(i, 'H').length && !carb) plus(aro.has(c[0].j) ? 'phenol' : 'alcool'); if (c.length === 2 && !carb) plus('ether');
      } else if (e(i) === 'N') {
        if (vois(i, 'O').length >= 2) plus('nitro'); else if (!aro.has(i) && !dbl(i) && !v[i].some(y => y.o === 3) && vois(i, 'C').length && !vois(i, 'C').some(y => vois(y.j, 'O', 2).length)) plus('amine');
      } else if (e(i) === 'S') { if (vois(i, 'C').length === 1 && vois(i, 'H').length) plus('thiol'); if (vois(i, 'O', 2).length === 2) plus('sulfonyle'); }
      else if (['F', 'Cl', 'Br', 'I'].includes(e(i)) && vois(i, 'C').length) plus('halogene');
    }
    const p = at.map((_, i) => i), rac = i => { while (p[i] !== i) i = p[i]; return i; }; li.forEach(l => { p[rac(l.a)] = rac(l.b); });
    const morceaux = new Set(at.map((_, i) => rac(i))).size, cycles = li.filter(l => !l.ion).length === li.length ? li.length - n + morceaux : 0;
    const org = at.some((a, i) => a.e === 'C' && v[i].some(y => 'CH'.includes(e(y.j))));
    return { n, org, groupes: g, aromatiques: vus.size, cycles, morceaux, ionique: li.some(l => l.ion) || at.some(a => a.q > 0) && morceaux > 1, hydrocarbure: org && at.every(a => 'CH'.includes(a.e)) };
  }
  // ---------- Construction atome par atome, à l'endroit choisi ----------
  // empreinte identique pour deux structures ayant les mêmes atomes reliés de la même façon (sans la géométrie gauche/droite)
  function empreinte(st) {
    const h = t => { let x = 2166136261; for (let i = 0; i < t.length; i++) x = Math.imul(x ^ t.charCodeAt(i), 16777619); return (x >>> 0).toString(36); };
    const v = st.at.map(() => []); st.li.forEach(l => { v[l.a].push(l.b); v[l.b].push(l.a); });
    let k = st.at.map((a, i) => h(a.e + v[i].length)); for (let r = 0; r < Math.min(30, st.at.length); r++) k = k.map((x, i) => h(x + v[i].map(j => k[j]).sort().join()));
    return k.sort().join('');
  }
  const usage = (st, i) => st.li.reduce((t, l) => t + (l.a === i || l.b === i ? l.n || l.o : 0), 0);
  const places = (st, i, large) => { const { e, q } = st.at[i], u = usage(st, i), b = valence(e) + (e === 'N' || e === 'O' ? q : 0), cap = large && e === 'P' ? Math.max(5, b) : large && e === 'S' ? 6 : b; return Math.max(0, cap - u); };
  const copie = st => ({ at: st.at.map(a => ({ e: a.e, q: a.q || 0 })), li: st.li.map(l => ({ a: l.a, b: l.b, o: l.o, ion: !!l.ion, ...(l.n ? { n: l.n } : {}) })) });
  function garder(st, ok) { const m = new Map(); st.at.forEach((_, i) => ok(i) && m.set(i, m.size)); return { m, st: { at: st.at.filter((_, i) => ok(i)), li: st.li.filter(l => ok(l.a) && ok(l.b)).map(l => ({ ...l, a: m.get(l.a), b: m.get(l.b) })) } }; }
  // ajoute l'élément e sur l'atome i ; renvoie { st, nouveau, place, remplace } ou { erreur }
  function greffer(st0, i, e, ordre = 1) {
    let st = copie(st0); const vN = valence(e); if (!vN) return { erreur: `${EL[e].nom} ne forme pas de liaison.` }; if (!valence(st.at[i].e)) return { erreur: `${EL[st.at[i].e].nom} ne forme pas de liaison.` };
    const ion = estMetal(e) !== estMetal(st.at[i].e), metal = estMetal(e) && !ion, large = 'OFCl'.includes(e), voulu = ion ? 1 : ordre; let o = Math.min(voulu, vN);
    if (metal) return { erreur: 'Deux métaux ne forment pas une liaison localisée. Choisis un non-métal.' };
    let libre = places(st, i, large), remplace = 0;
    if (libre < o) { // on libère de la place en retirant des hydrogènes
      const hs = st.li.filter(l => l.a === i || l.b === i).map(l => l.a === i ? l.b : l.a).filter(j => st.at[j].e === 'H' && usage(st, j) === 1).slice(-(o - libre));
      remplace = hs.length; libre += hs.length; if (hs.length) { const r = garder(st, x => !hs.includes(x)); st = r.st; i = r.m.get(i); }
    }
    if (!libre) return { erreur: `${EL[st.at[i].e].nom} n'a plus de place libre ici.` };
    o = Math.min(o, libre); st.at.push({ e, q: 0 }); st.li.push({ a: i, b: st.at.length - 1, o, ion, ...(ion ? { n: 1 } : {}) });
    return { st, nouveau: st.at.length - 1, place: i, remplace, o };
  }
  function oter(st0, i) {                  // retire l'atome, ses hydrogènes, et ne garde que le plus grand morceau
    const st = copie(st0), hs = st.li.filter(l => l.a === i || l.b === i).map(l => l.a === i ? l.b : l.a).filter(j => st.at[j].e === 'H' && usage(st, j) === 1), r = garder(st, x => x !== i && (st.at[i].e === 'H' || !hs.includes(x))).st;
    const p = r.at.map((_, k) => k), rac = k => p[k] === k ? k : rac(p[k]); r.li.forEach(l => { p[rac(l.a)] = rac(l.b); }); const t = {}; r.at.forEach((_, k) => t[rac(k)] = (t[rac(k)] || 0) + 1);
    if (!r.li.length) return r; const g = +Object.keys(t).sort((a, b) => t[b] - t[a])[0]; return garder(r, k => rac(k) === g).st;
  }
  function hydrogener(st0) { const st = copie(st0); st0.at.forEach((a, i) => { if (estMetal(a.e) || a.e === 'H') return; let k = places(st, i); while (k-- > 0) { st.at.push({ e: 'H', q: 0 }); st.li.push({ a: i, b: st.at.length - 1, o: 1, ion: false }); } }); return st; }
  // structure <-> texte court pour les liens : C3-C2-O1-0s1-1s2 (atomes et leurs hydrogènes, puis liaisons s, d, t ; i = ionique ; P, M = charge)
  function coder(st) {
    const v = st.at.map(() => []); st.li.forEach(l => { v[l.a].push([l.b, l]); v[l.b].push([l.a, l]); });
    const cache = st.at.map((a, i) => a.e === 'H' && !a.q && v[i].length === 1 && !v[i][0][1].ion && v[i][0][1].o === 1 && st.at[v[i][0][0]].e !== 'H'), m = new Map(); st.at.forEach((_, i) => cache[i] || m.set(i, m.size));
    return [...st.at.flatMap((a, i) => cache[i] ? [] : [a.e + (v[i].filter(([j]) => cache[j]).length || '') + (a.q > 0 ? 'P' + a.q : a.q < 0 ? 'M' + -a.q : '')]), ...st.li.filter(l => !cache[l.a] && !cache[l.b]).map(l => m.get(l.a) + 'sdt'[l.o - 1] + m.get(l.b) + (l.ion ? 'i' + (l.n || 1) : ''))].join('-');
  }
  function decoder(t, max) {                // null si le texte ne décrit pas une structure correcte
    const at = [], li = [], nh = [], vu = new Set(); let r;
    for (const x of t.split('-')) {
      if (r = /^([A-Z][a-z]?)(\d{0,2})(?:([PM])([1-9]))?$/.exec(x)) { if (!EL[r[1]] || li.length) return null; at.push({ e: r[1], q: r[3] ? (r[3] === 'P' ? 1 : -1) * r[4] : 0 }); nh.push(+r[2]); }
      else if (r = /^(\d{1,3})([sdt])(\d{1,3})(?:i([1-9]))?$/.exec(x)) { const a = +r[1], b = +r[3], k = Math.min(a, b) + '.' + Math.max(a, b); if (a === b || !at[a] || !at[b] || vu.has(k)) return null; vu.add(k); li.push({ a, b, o: 'sdt'.indexOf(r[2]) + 1, ion: !!r[4], ...(r[4] ? { n: +r[4] } : {}) }); }
      else return null;
      if (at.length > max) return null;
    }
    nh.forEach((n, i) => { while (n-- > 0 && at.length <= max) { at.push({ e: 'H', q: 0 }); li.push({ a: i, b: at.length - 1, o: 1, ion: false }); } });
    if (at.length < 2 || at.length > max) return null;
    const vus = new Set([0]), pile = [0]; while (pile.length) { const i = pile.pop(); li.forEach(l => { const j = l.a === i ? l.b : l.b === i ? l.a : -1; if (j >= 0 && !vus.has(j)) { vus.add(j); pile.push(j); } }); }
    return vus.size === at.length ? { at, li } : null;
  }
  // donne son nom à une structure construite à la main
  function reconnaitre(st, autres = []) {
    const c = compte(st), k = cle(c), m = empreinte(st), l = chercher(c); if (st.at.length < 2) return { ...l[0], perso: true, c };
    const x = [...l.filter(x => x.type !== 'libre'), ...autres].find(x => { try { return empreinte(x.st || structure(x.smi)) === m; } catch { return false; } });
    if (x) return { ...x, st, perso: true };
    const libre = st.at.reduce((t, a, i) => t + places(st, i), 0);
    return { type: 'libre', genre: libre ? 'incomplet' : 'possible', F: brute(c), n: FRAGMENTS[k] && libre ? FRAGMENTS[k] : 'Ma molécule, faite ' + noms(ordre(c)), st, c, libre, perso: true };
  }
  // Cristaux de type sel gemme (alternance parfaite dans les trois directions)
  const ROCHE = new Set('LiF LiCl LiBr LiI NaF NaCl NaBr NaI KF KCl KBr KI RbF RbCl RbBr RbI AgF AgCl AgBr MgO CaO SrO BaO MgS CaS PbS NiO MnO CoO'.split(' '));
  function cristal(x) {
    if (!ROCHE.has(x.F)) return null;
    const [a, b] = Object.keys(lire(x.F)), d = EL[a].r + EL[b].r, at = [], li = [], P = [], N = 4, id = (i, j, k) => i * N * N + j * N + k;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      at.push({ e: (i + j + k) % 2 ? b : a, q: 0 }); P.push([i, j, k].map(t => (t - (N - 1) / 2) * d));
      if (i) li.push({ a: id(i - 1, j, k), b: id(i, j, k), o: 1, fin: true }); if (j) li.push({ a: id(i, j - 1, k), b: id(i, j, k), o: 1, fin: true }); if (k) li.push({ a: id(i, j, k - 1), b: id(i, j, k), o: 1, fin: true });
    }
    return { at, li, P };
  }
  function couches(z) {                    // électrons par couche
    const o = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6], [7, 2], [5, 14], [6, 10], [7, 6]], c = [0, 0, 0, 0, 0, 0, 0];
    let r = z; for (const [n, m] of o) { const k = Math.min(r, m); c[n - 1] += k; r -= k; if (!r) break; }
    const bouge = (a, b, n = 1) => { c[a - 1] -= n; c[b - 1] += n; };
    if ([24, 29].includes(z)) bouge(4, 3); if ([41, 42, 44, 45, 47].includes(z)) bouge(5, 4); if (z === 46) bouge(5, 4, 2);
    if ([78, 79].includes(z)) bouge(6, 5); if ([57, 58, 64].includes(z)) bouge(4, 5); if ([89, 91, 92, 93, 96].includes(z)) bouge(5, 6); if (z === 90) bouge(5, 6, 2); if (z === 103) { /* 7p1 : même couche */ }
    return c.filter(x => x);
  }
  return { EL, LISTE, CAT, IONS, lire, ordre, cle, brute, total, masse, structure, compte, structureIon, chercher, suggestions, geometrie, forme, liaison, cristal, couches, estMetal, reaction, recit, portrait, empreinte, places, copie, coder, decoder, greffer, oter, hydrogener, reconnaitre, valence, orienter };
})();
if (typeof module !== 'undefined') module.exports = Chimie;
