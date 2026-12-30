{
  const $ = i => document.getElementById(i), C = Chimie, MAX = 60;
  const echap = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
  // indices en bas : H2O -> H₂O ; les coefficients d'une équation restent en grand
  const f = s => echap(s).replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
  const texte = s => echap(s).replace(/(?<![A-Za-z0-9])(?:[A-Z][a-z]?\d*)+(?![a-zà-ÿ])/g, m => /\d/.test(m) && C.lire(m) ? f(m) : m);
  const fr = (n, d) => n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const lireLoc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

  let c = {}, choix = 0, passe = [], rep = [], enCristal = false, etape = -1, jeton = 0, avis = '';
  const vus = new Set(lireLoc('molecules-vues', []));
  const geo = new Map(), positions = x => { if (x.perso) return x.st.P ||= C.geometrie(x.st); const k = x.type + x.F + x.n + (x.cid || ''); if (!geo.has(k)) geo.set(k, C.geometrie(x.st)); return geo.get(k); };
  const nommer = (id, long, court) => { const b = $(id); b.setAttribute('aria-label', long); b.querySelector('.long').textContent = long; b.querySelector('.court').textContent = court; };
  let minuteur; const dire = t => { $('message').textContent = t; $('message').classList.add('on'); clearTimeout(minuteur); minuteur = setTimeout(() => $('message').classList.remove('on'), 2600); };

  function changer(n, i = 0, memo = true, fiches = null) {
    for (const e in n) if (!(n[e] > 0)) delete n[e];
    if (!fiches && C.total(n) > MAX && C.total(n) > C.total(c)) return dire(`${MAX} atomes au maximum.`);
    if (memo) { passe.push([c, choix, rep]); if (passe.length > 100) passe.shift(); }
    c = n; choix = i; enCristal = false; rep = fiches || C.chercher(c); etape = -1; dessiner(); completer();
  }
  // ---------- Ajouter, retirer, choisir un atome ----------
  let sel = -1, ordreL = 1;
  function poser(st, garde = -1) {           // affiche une structure construite à la main
    if (!st.at.length) return changer({}); const x = C.reconnaitre(st, rep.filter(r => r.type === 'pubchem'));
    if (x.type === 'atome') return changer({ ...x.c });
    changer({ ...x.c }, 0, true, [x, ...C.chercher(x.c).filter(r => r.type !== 'libre' && r.n !== x.n)]); if (garde >= 0) choisir(garde);
  }
  function ajouter(e) {
    const x = rep[choix]; let i = sel;
    if (i < 0 && x?.perso && x.st.at.length > 1) i = x.st.at.findIndex((_, k) => C.places(x.st, k, 'OFCl'.includes(e)) > 0);
    if (!x || i < 0) return changer({ ...c, [e]: (c[e] || 0) + 1 });
    const r = C.greffer(x.st, i, e, ordreL); if (r.erreur) return dire(r.erreur); if (r.st.at.length > MAX) return dire(`${MAX} atomes au maximum.`);
    poser(r.st, C.places(r.st, r.nouveau) ? r.nouveau : r.place); if (r.remplace) dire(`${pl(r.remplace, 'hydrogène')} a laissé la place à ${e}.`.replace('hydrogènes a', 'hydrogènes ont'));
  }
  function retirer(e) {
    const x = rep[choix]; if (!x?.perso) return changer({ ...c, [e]: (c[e] || 0) - 1 });
    const l = x.st.at.map((a, i) => [a.e === e ? x.st.li.filter(k => k.a === i || k.b === i).length : 99, i]).sort((a, b) => a[0] - b[0] || b[1] - a[1]); poser(C.oter(x.st, l[0][1]));
  }
  function choisir(i) {
    const x = rep[choix], a = x?.st?.at[i]; sel = a && i !== sel ? i : -1; Scene3D.choisir(sel); $('choisi').hidden = sel < 0; if (sel < 0) return;
    const p = C.places(x.st, i, true), hs = x.st.li.some(l => (l.a === i && x.st.at[l.b].e === 'H') || (l.b === i && x.st.at[l.a].e === 'H'));
    $('choisi').innerHTML = `<span>${C.EL[a.e].nom} choisi : ${p ? pl(p, 'place') + ' libre' + (p > 1 ? 's' : '') + '. Ajoute un atome, il s\'accrochera ici.' : hs && a.e !== 'H' ? 'un nouvel atome prendra la place d\'un hydrogène.' : 'plus de place libre.'}</span>${[1, 2, 3].map(o => `<button data-o="${o}" aria-pressed="${o === ordreL}">${['', 'Simple', 'Double', 'Triple'][o]}</button>`).join('')}<button data-h>Compléter en H</button><button data-r>Retirer</button><button data-x>Fermer</button>`;
  }
  $('choisi').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const x = rep[choix], i = sel;
    if (b.dataset.o) { ordreL = +b.dataset.o; sel = -1; choisir(i); } else if ('h' in b.dataset) { const n = C.hydrogener(x.st); if (n.at.length === x.st.at.length) dire('Toutes les places sont déjà prises.'); else if (n.at.length > MAX) dire(`${MAX} atomes au maximum.`); else poser(n); } else if ('r' in b.dataset) { ordreL = 1; x.st.at.length < 2 ? changer({}) : poser(C.oter(x.st, i)); } else choisir(i); });

  function dessiner() {
    const x = rep[choix], vide = !x; sel = -1; $('choisi').hidden = true; clearTimeout(film);
    if (vide) Scene3D.montrer({ at: [], li: [] }, []);
    else if (enCristal) { const k = C.cristal(x); Scene3D.montrer(k, k.P, { fixe: true }); }
    else montrer3D(x);
    verifierDefi();
    $('formule').innerHTML = vide ? 'À toi' : f(x.F);
    $('nom').textContent = vide ? 'Ajoute un premier atome' : x.n + (x.courant ? ` · ${x.courant}` : '');
    const loc = rep.map((r, i) => [r, i]).filter(([r]) => r.type === 'catalogue' || r.type === 'ions');
    $('isomeres').innerHTML = loc.length > 1 ? loc.map(([r, i]) => `<button data-i="${i}" aria-pressed="${i === choix}">${echap(r.n)}</button>`).join('') : '';
    const k = x && x.type !== 'atome' && C.cristal(x); $('cristal').hidden = !k; nommer('cristal', enCristal ? 'Voir la formule' : 'Voir le cristal', enCristal ? 'Formule' : 'Cristal');
    $('annuler').disabled = !passe.length; $('vider').disabled = vide;
    $('pas').innerHTML = vide ? 'Aucun atome pour l\'instant.' : Object.keys(c).map(e => `<span class="pas"><button data-m="${e}" aria-label="Retirer ${C.EL[e].nom}">−</button><b>${e} ${c[e]}</b><button data-p="${e}" aria-label="Ajouter ${C.EL[e].nom}">+</button></span>`).join('');
    const s = C.suggestions(c);
    $('idees').innerHTML = s.length ? s.map(({ x, d }) => `<button data-id="${x.id}">+ ${Object.keys(d).map(e => (d[e] > 1 ? d[e] + ' ' : '') + e).join(' + ')}<span>${echap(x.n)}</span></button>`).join('') : 'Rien dans le catalogue avec plus d\'atomes. Continue librement, ou retire un atome.';
    $('idees').scrollLeft = 0;
    document.querySelectorAll('#grille button').forEach(b => b.classList.toggle('mis', !!c[b.dataset.e]));
    if (x && x.type === 'catalogue' && !vus.has(x.n)) { vus.add(x.n); ecrire('molecules-vues', [...vus]); }
    fiche(x); liaisons(x); score(); ecrire('molecules-en-cours', etat()); adresse(x);
  }

  const etat = () => ({ c, a: ancre(rep[choix]), st: rep[choix]?.perso && rep[choix].st.at.length > 1 ? C.copie(rep[choix].st) : undefined, choix: rep[choix]?.type === 'pubchem' ? 0 : choix, cid: rep[choix]?.type === 'pubchem' ? rep[choix].cid : undefined });

  // ---------- Un lien par molécule : #cid-2244, #mol-eau, #f-C2H7N, ou #s-… pour une structure faite à la main ----------
  const court = x => plat(x.n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ancre = x => !x ? '' : x.type === 'pubchem' ? `cid-${x.cid}` : x.type === 'catalogue' ? `mol-${court(x)}` : x.perso && x.st.at.length > 1 ? `s-${C.coder(x.st)}` : `f-${C.brute(c)}`;
  function adresse(x) { const a = ancre(x); if (a && location.hash.slice(1) !== a) try { history.replaceState(null, '', '#' + a); } catch { /* aperçu sans adresse */ } }
  function lireAdresse() {                  // vrai si l'adresse désigne une molécule
    const m = /^#(cid|mol|f|s)-([A-Za-z0-9-]+)$/.exec(location.hash); if (!m) return false;
    if (m[1] === 'cid' && /^\d+$/.test(m[2])) { if (!C.total(c)) changer({ H: 2, O: 1 }, 0, false); ouvrirPub(() => PubChem.cid(+m[2])); return true; }
    if (m[1] === 'mol') { const x = C.CAT.find(y => court(y) === m[2]); if (x) { ouvrir(x.id); return true; } }
    if (m[1] === 's') { const st = C.decoder(m[2], MAX); if (st) { poser(st); return true; } }
    if (m[1] === 'f') { const k = C.lire(m[2]); if (k && C.total(k) && C.total(k) <= 200) { changer(k, 0, true, C.chercher(k)); return true; } }
    return false;
  }

  // ---------- Résumé en français, déduit de la structure ----------
  const GROUPES = { acide: ['acide carboxylique', 'comme dans le vinaigre'], ester: ['ester', 'fréquent dans les arômes de fruits et les graisses'], amide: ['amide', 'la liaison qui tient les protéines'], aldehyde: ['aldéhyde', 'comme dans la vanilline'], cetone: ['cétone', 'comme dans l\'acétone'], alcool: ['alcool', 'un groupe O–H, comme dans l\'éthanol'], phenol: ['phénol', 'un groupe O–H fixé sur un anneau aromatique'], ether: ['éther', 'un oxygène entre deux carbones'], amine: ['amine', 'un azote qui peut capter un H⁺'], nitrile: ['nitrile', 'un carbone lié trois fois à un azote'], nitro: ['nitro', 'un azote portant deux oxygènes'], thiol: ['thiol', 'un groupe S–H, souvent très odorant'], sulfonyle: ['sulfonyle', 'un soufre portant deux oxygènes'], halogene: ['atome d\'halogène', 'fluor, chlore, brome ou iode fixé sur un carbone'], alcene: ['double liaison entre carbones', 'un point réactif'], alcyne: ['triple liaison entre carbones', 'une partie toute droite'] };
  function resumeFr(st) {
    const p = C.portrait(st), k = Object.entries(p.groupes), r = [];
    r.push(p.hydrocarbure ? `C'est un hydrocarbure : ${p.n} atomes, uniquement du carbone et de l'hydrogène.` : p.ionique ? `C'est un composé ionique de ${p.n} atomes : ses morceaux portent des charges opposées et s'attirent.` : p.org ? `C'est une molécule organique de ${p.n} atomes, construite autour du carbone.` : `C'est un composé inorganique de ${p.n} atome${p.n > 1 ? 's' : ''}.`);
    if (p.cycles > 0) r.push(`Elle contient ${pl(p.cycles, 'anneau').replace('anneaus', 'anneaux')}${p.aromatiques ? `, dont ${p.aromatiques} aromatique${p.aromatiques > 1 ? 's' : ''}, plat${p.aromatiques > 1 ? 's' : ''} et très stable${p.aromatiques > 1 ? 's' : ''}` : ''}.`);
    if (k.length) r.push(`On y reconnaît : ${k.map(([g, n]) => `${n} ${GROUPES[g][0]}${n > 1 && !/ /.test(GROUPES[g][0]) && g !== 'nitro' ? 's' : ''} (${GROUPES[g][1]})`).join(' ; ')}.`);
    return r.join(' ');
  }

  // ---------- Voyant PubChem ----------
  function voyant() {
    const q = PubChem.raison(), ok = PubChem.joignable() && !q; $('voyant').dataset.etat = ok ? 'ok' : q === 'lent' ? 'attente' : 'non';
    $('voyant').textContent = ok ? 'PubChem connecté' : q === 'lent' ? 'PubChem est occupé. Toucher pour réessayer.' : q === 'interdit' ? 'PubChem indisponible : cet aperçu interdit les appels externes.' : 'PubChem indisponible. Toucher pour réessayer.';
  }
  PubChem.quand(voyant);

  // ---------- PubChem ----------
  const fichePub = m => ({ type: 'pubchem', cid: m.cid, n: m.n, F: m.F, c: m.c, smi: m.smi, st: m.st, desc: m.desc, courant: '', etat: '', danger: '' });
  async function completer() {               // cherche dans PubChem toutes les molécules de même formule
    const j = ++jeton, n = C.total(c); avis = ''; if (n < 2 || !n) return;
    if (rep.some(r => r.type === 'pubchem') && rep.length > 1) return;
    avis = 'attente'; panneauAutres();
    await new Promise(r => setTimeout(r, 350)); if (j !== jeton) return;
    const l = await PubChem.formule(C.brute(c)); if (j !== jeton) return;
    if (!l) { avis = 'hors'; return panneauAutres(); }
    avis = l.length ? '' : 'aucune';
    const deja = new Set(rep.filter(r => r.cid).map(r => r.cid)), seul = rep[choix]?.type === 'libre' && !rep[choix].perso && rep[choix].genre !== 'alliage';
    const suite = l.filter(m => !deja.has(m.cid)).map(fichePub);
    if (rep[choix]?.perso && rep[choix].type === 'libre') { // PubChem connaît-il la molécule construite à la main ?
      const x = C.reconnaitre(rep[choix].st, suite); if (x.type === 'pubchem') { rep = [x, ...rep.filter((_, i) => i !== choix), ...suite.filter(m => m.cid !== x.cid)]; return prendre(0); } }
    if (seul && suite.length) { rep = [...suite, ...rep]; return prendre(0); }
    rep = [...rep, ...suite]; panneauAutres();
  }
  async function prendre(i) {
    const x = rep[i]; if (!x) return; const j = jeton;
    if (x.type === 'pubchem' && !x.st) { dire('Chargement de la forme 3D…'); const st = await PubChem.structure(x.cid, x.smi); if (j !== jeton) return; if (!st) return dire('PubChem n\'a pas de structure dessinable pour cette fiche.'); x.st = st; }
    choix = i; enCristal = false; etape = -1; dessiner();
    if (x.type === 'pubchem' && x.desc === undefined) { x.desc = await PubChem.description(x.cid); if (rep[choix] === x) fiche(x); }
  }
  async function ouvrirPub(demande) {
    PubChem.reessayer(); const j = ++jeton; dire('Recherche dans PubChem…'); const m = await demande(); if (j !== jeton) return;
    if (!m) return dire(PubChem.joignable() ? 'Rien trouvé dans PubChem.' : 'PubChem est injoignable depuis cette page.');
    if (m.note) return dire(m.note);
    const st = m.st || await PubChem.structure(m.cid, m.smi); if (j !== jeton) return; if (!st) return dire('PubChem n\'a pas de structure dessinable pour cette fiche.');
    const x = fichePub({ ...m, st, c: C.compte(st) }); changer(x.c, 0, true, [x]); prendre(0);
  }
  const descPub = x => (x.desc === undefined ? '<p>Chargement de la description…</p>' : x.desc ? `<details><summary>Lire la description en anglais</summary><p lang="en">${echap(x.desc.t)}</p><p class="note">Source : ${echap(x.desc.s)}, via PubChem.</p></details>` : '<p>PubChem n\'a pas de description rédigée pour cette molécule. Le résumé en français vient de sa structure.</p>') + `<p><a href="https://pubchem.ncbi.nlm.nih.gov/compound/${x.cid}" target="_blank" rel="noopener">Voir la fiche complète sur PubChem</a></p>`;
  function autres() {
    const l = rep.map((r, i) => [r, i]), p = l.filter(([r]) => r.type === 'pubchem').length;
    const t = { attente: 'Recherche dans PubChem…', hors: PubChem.joignable() ? 'PubChem est occupé. Réessaie dans un instant.' : 'Cette page n\'a pas le droit de joindre PubChem. Les molécules embarquées restent disponibles.', aucune: 'PubChem n\'a pas trouvé d\'autre molécule avec exactement ces atomes.' }[avis] || (p ? 'Les mêmes atomes peuvent former :' : '');
    return `<div id="autres">${t || l.length > 1 ? `<h3>Autres molécules avec ces atomes</h3><p>${t}</p>` : ''}${l.length > 1 ? `<div>${l.map(([r, i]) => `<button data-i="${i}" aria-pressed="${i === choix}">${echap(r.n)}</button>`).join('')}</div>` : ''}${p ? '<p style="margin-top:8px"><button id="tout-pub">Voir toutes celles de PubChem</button></p>' : ''}</div>`;
  }
  const panneauAutres = () => { const e = $('autres'); if (e) e.outerHTML = autres(); };

  // ---------- Comment les liaisons se forment ----------
  const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`, NOMB = ['', 'simple', 'double', 'triple'];
  const enS = (a, b) => a === b ? `les deux ${a}` : `${a} et ${b}`;
  function phrase(p) {
    const [don, rec] = p.don === 'j' ? [p.ej, p.ei] : [p.ei, p.ej], r = [];
    if (p.ion) return (don === 'H' ? `Le groupe chargé + attire ${rec}, chargé −.` : `${don} donne ${pl(p.n, 'électron')} à ${rec}. ${don} devient positif, ${rec} devient négatif : ils s'attirent comme deux aimants.`);
    if (p.p) r.push(`${enS(p.ei, p.ej)} mettent chacun ${pl(p.p, 'électron')} en commun`.replace(/^l/, 'L'));
    if (p.d) r.push(`${p.don === 'j' ? p.ej : p.ei} (${p.don === 'j' ? 'le nouveau' : 'déjà là'}) prête ${p.d > 1 ? p.d + ' paires' : 'une paire'} d'électrons à l'autre atome`);
    return r.join(', puis ') + `. C'est une liaison ${NOMB[p.p + p.d]} : ${2 * (p.p + p.d)} électrons partagés.`;
  }
  const compteE = (e, n, b, m) => m ? `${e} a cédé des électrons.` : `${e} compte ${pl(n, 'électron')} autour de lui, ${n < b ? `sur ${b}` : n > b ? `plus que ${b} : c'est possible à partir de la 3e ligne du tableau` : 'c\'est complet'}.`;
  const resteT = (p, fin) => { if (!p.reste.length) return fin ? 'Il ne reste aucune place libre : l\'assemblage est complet.' : 'Plus aucune place libre à cette étape. L\'atome suivant se fixe grâce à des électrons encore disponibles.';
    const g = {}; p.reste.forEach(r => g[r.e] = (g[r.e] || 0) + r.n); const t = Object.values(g).reduce((a, b) => a + b, 0);
    return `Il reste ${pl(t, 'place')} libre${t > 1 ? 's' : ''} : ${Object.entries(g).map(([e, n]) => `${n} sur ${e}`).join(', ')}. ${fin ? (t === 1 ? 'Un électron est resté seul : la molécule est réactive.' : 'Elle peut encore accrocher des atomes.') : ''}`; };
  function dessin(p) {                      // deux couches externes qui se recouvrent, avec leurs électrons
    const D = [], R = 74, ecart = p.ion ? 96 : 55, xi = 200 - ecart, xj = 200 + ecart, y = 92, enc = '#0c2340';
    const pt = (x, yy, k) => D.push(`<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="6.5" fill="${k ? '#e0115f' : '#ffd60a'}" stroke="${enc}" stroke-width="1.5"/>`);
    const lib = (x, n, sens, k) => { for (let i = 0; i < n; i++) { const a = (n === 1 ? 0 : -100 + 200 * i / (n - 1)) * Math.PI / 180; pt(x - sens * Math.cos(a) * R, y + Math.sin(a) * R, k); } };
    const [li, lj] = seuls(p);
    lib(xi, li, 1, 0); lib(xj, lj, -1, 1);
    if (p.ion) for (let i = 0; i < p.n; i++) { const v = p.don === 'j' ? xi + R : xj - R; pt(v, y + (i - (p.n - 1) / 2) * 17, p.don === 'j'); }
    else { const L = p.p + p.d; for (let i = 0; i < L; i++) { const yy = y + (i - (L - 1) / 2) * 26, dn = i >= p.p ? p.don : null; pt(191, yy, dn === 'j'); pt(209, yy, dn !== 'i'); } }
    const at = (x, e, ch) => `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="var(--doux)" stroke-width="2"/><circle cx="${x + (p.ion ? 0 : x < 200 ? -14 : 14)}" cy="${y}" r="25" fill="${teinte(e)}" stroke="${enc}"/><text x="${x + (p.ion ? 0 : x < 200 ? -14 : 14)}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${clair(teinte(e)) ? enc : '#fff'}">${e}</text>${ch ? `<text x="${x + 32}" y="${y - 20}" font-size="20" font-weight="700" fill="var(--ink)">${ch}</text>` : ''}`;
    const sg = (don, n) => (n > 1 ? n : '') + (don ? '+' : '−');
    return `<svg viewBox="0 0 400 184" role="img" aria-label="Couches externes de ${p.ei} et ${p.ej}">${at(xi, p.ei, p.ion && sg(p.don === 'i', p.n))}${at(xj, p.ej, p.ion && sg(p.don === 'j', p.n))}${D.join('')}</svg>`;
  }
  function liaisons(x) {
    const z = $('liaisons'); $('resume').textContent = ''; z.hidden = !x; if (!x) return;
    const titre = '<h2>Comment les liaisons se forment</h2>', actions = `<div class="actions" style="margin:10px 0 0"><button id="rejouer">Rejouer en 3D depuis le début</button><button id="electrons" aria-pressed="${voirE}">${voirE ? 'Cacher les électrons' : 'Montrer les électrons'}</button></div>`;
    if (x.type === 'atome') {
      const e = x.e, k = C.couches(e.z), v = C.valence(e.s), ext = k[k.length - 1], metal = C.estMetal(e.s);
      const suite = e.cat === 'g' ? 'Sa couche externe est pleine : il ne cherche pas à se lier.' : e.cat === 'u' ? 'Sa chimie est presque inconnue.' : metal ? `C'est un métal : il préfère donner des électrons, ${v} le plus souvent.` : `Il lui en faut ${e.s === 'H' ? 2 : e.s === 'B' ? 6 : 8} pour être complet : il a donc ${pl(v, 'place')} libre${v > 1 ? 's' : ''}.`;
      $('resume').textContent = `${pl(e.z, 'électron')}. ${suite}`;
      z.innerHTML = `${titre}<ol><li><b>Au départ</b>${e.nom} a ${pl(e.z, 'électron')}, rangés par couches : ${k.join(', ')}. ${e.cat === 'u' ? '' : `Sa couche externe en contient ${ext}, et c'est elle qui décide des liaisons.`}</li><li class="reste"><b>Ce qui reste</b>${suite}</li></ol><p style="margin-top:12px">Ajoute un atome pour voir ce qui se passe.</p>`; return;
    }
    const pas = C.recit(x.st);
    if (!pas.length) { $('resume').textContent = 'Les électrons circulent entre tous les atomes.'; z.innerHTML = `${titre}<p>Ces atomes de métal ne forment pas de paires. Chacun libère des électrons, qui circulent dans tout le bloc et le tiennent ensemble : c'est la liaison métallique.</p>`; return; }
    const i = etape < 0 || etape >= pas.length ? pas.length - 1 : etape, fin = i === pas.length - 1, p = fin ? { ...pas[i], F: x.F } : pas[i], der = pas[pas.length - 1];
    // un assemblage incomplet : même compte que la fiche, métaux compris
    if (x.genre === 'incomplet' && der.reste) der.reste = x.st.at.map((a, i) => ({ e: a.e, n: C.places(x.st, i) })).filter(r => r.n);
    $('resume').textContent = der.seul === undefined ? resteT(der, true) : '';
    const nav = `<div class="nav"><button data-sens="a" data-k="${i - 1}" ${i ? '' : 'disabled'}>Étape précédente</button><span>${i + 1} sur ${pas.length}</span><button data-sens="s" data-k="${i + 1}" ${fin ? 'disabled' : ''}>Étape suivante</button></div>`;
    if (p.seul !== undefined) { z.innerHTML = `${titre}<p>${p.e} rejoint l'ensemble sans former de liaison : il reste à côté des autres, comme un ion dans un sel ou un gaz noble.</p>${nav}`; return; }
    const tot = C.EL[p.ej].z, ext = p.mj ? '' : `, dont ${p.ja} sur sa couche externe`, dep = p.mi ? `${p.ei} est un métal, prêt à donner des électrons.` : i === 0 && C.EL[p.ei].z > 2 ? `${p.ei} a ${pl(C.EL[p.ei].z, 'électron')} en tout, dont ${p.ia} sur sa couche externe, qui peut en compter ${p.bi}.` : `${p.ei} a ${pl(p.ia, 'électron')} autour de lui${p.ia < p.bi ? `, sur ${p.bi} possibles` : ''}.`;
    z.innerHTML = `${titre}<p class="eq">${f(p.avant)} + ${p.ej} → ${f(p.F)}</p>${dessin(p)}
      <ol><li><b>Avant</b>${dep} ${p.ej} arrive avec ${pl(tot, 'électron')}${tot === 1 ? '' : ext}.</li>
      <li><b>Ce qui se passe</b>${phrase(p)}${p.anneaux.length ? ` En même temps, une liaison ${p.anneaux.map(a => a.join('–')).join(' et ')} referme un anneau.` : ''}</li>
      <li><b>Le résultat</b>${compteE(p.ei, p.ib, p.bi, p.mi)} ${compteE(p.ej, p.jb, p.bj, p.mj)}</li>
      <li class="reste"><b style="color:inherit">Ce qui reste</b>${resteT(p, fin)}</li></ol>${pas.length > 1 ? nav : ''}${actions}
      <p class="note" style="margin-top:12px">Seule la couche externe est dessinée. Jaune : électrons de ${p.ei}${p.ei === p.ej ? ' (à gauche)' : ''}. Rose : électrons de ${p.ej}${p.ei === p.ej ? ' (à droite)' : ''}. L'ordre des étapes sert à comprendre, la vraie réaction suit souvent un autre chemin.</p>`;
  }

  // ---------- Mes molécules et comparaison ----------
  const signe = x => x.type === 'pubchem' ? 'cid' + x.cid : x.perso && x.type === 'libre' ? 'p' + C.empreinte(x.st) : ancre(x) + x.n;
  let miennes = lireLoc('molecules-gardees', []); miennes = Array.isArray(miennes) ? miennes.filter(m => m && m.id && valideSt(m.st)) : []; let duel = [];
  function valideSt(st) { return st && Array.isArray(st.at) && st.at.every(a => a && C.EL[a.e]) && Array.isArray(st.li); }
  const estGardee = x => miennes.some(m => m.id === signe(x));
  function garder(x) {
    const id = signe(x); if (estGardee(x)) { miennes = miennes.filter(m => m.id !== id); duel = duel.filter(d => d !== id); }
    else { const P = positions(x); miennes.push({ id, n: x.n, F: x.F, type: x.type, perso: !!x.perso, cid: x.cid, etat: x.etat || '', st: { ...C.copie(x.st), P: P.map(p => p.map(v => Math.round(v * 100) / 100)) } }); dire('Ajoutée à mes molécules.'); }
    ecrire('molecules-gardees', miennes); fiche(rep[choix]); mesMolecules();
  }
  function croquis(st) {                    // petit dessin en relief, sans 3D
    const P = st.P || C.geometrie(st), a = .5, Q = P.map(([x, y, z]) => [x * Math.cos(a) + z * Math.sin(a), -y * .95 + z * .25, z * Math.cos(a) - x * Math.sin(a)]), r = st.at.map(t => .2 + .36 * C.EL[t.e].r);
    const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), m = 1, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, w = Math.max(...xs) + m - x0, h = Math.max(...ys) + m - y0;
    const L = st.li.map(l => [(Q[l.a][2] + Q[l.b][2]) / 2, `<line x1="${Q[l.a][0]}" y1="${Q[l.a][1]}" x2="${Q[l.b][0]}" y2="${Q[l.b][1]}" stroke="${l.ion ? '#ffd60a' : '#dfe9f5'}" stroke-width="${.1 + .08 * l.o}"${l.ion ? ' stroke-dasharray=".12 .16"' : ''}/>`]);
    const A = Q.map((q, i) => [q[2] + .01, `<circle cx="${q[0]}" cy="${q[1]}" r="${r[i]}" fill="${teinte(st.at[i].e)}" stroke="#0c2340" stroke-width=".04"/><circle cx="${q[0] - r[i] * .3}" cy="${q[1] - r[i] * .35}" r="${r[i] * .22}" fill="#fff" opacity=".6"/>`]);
    return `<svg viewBox="${x0} ${y0} ${w} ${h}" aria-hidden="true">${[...L, ...A].sort((p, q) => p[0] - q[0]).map(t => t[1]).join('')}</svg>`;
  }
  function mesMolecules() {
    $('mien-aide').textContent = miennes.length ? 'Choisis-en deux pour les comparer côte à côte.' : 'Rien pour l\'instant. Construis une molécule, puis touche « Garder dans mes molécules » dans sa fiche. Tout reste dans ce navigateur.';
    $('mien-liste').innerHTML = miennes.map((m, i) => `<div class="carte">${croquis(m.st)}<b>${echap(m.n)}</b><span>${f(m.F)}</span><div><button data-i="${i}" data-a="ouvrir">Ouvrir</button><button data-i="${i}" data-a="duel" aria-pressed="${duel.includes(m.id)}">Comparer</button><button data-i="${i}" data-a="oter" aria-label="Retirer ${echap(m.n)}">Retirer</button></div></div>`).join('');
    const d = duel.map(id => miennes.find(m => m.id === id)).filter(Boolean); if (d.length < 2) { $('comparer').innerHTML = ''; return; }
    const cp = d.map(m => C.compte(m.st)), po = d.map(m => C.portrait(m.st)), li = (t, g) => `<tr><th>${t}</th>${d.map((m, i) => `<td>${g(m, i)}</td>`).join('')}</tr>`;
    $('comparer').innerHTML = `<table><thead class="duel"><tr><th></th>${d.map(m => `<th>${croquis(m.st)}${echap(m.n)}</th>`).join('')}</tr></thead><tbody>${li('Formule', m => f(m.F))}${li('Masse molaire', (m, i) => fr(C.masse(cp[i]), 2) + ' g/mol')}${li('Nombre d\'atomes', m => m.st.at.length)}${li('Composition', (m, i) => C.ordre(cp[i]).map(e => `${cp[i][e]} ${e}`).join(', '))}${li('État à 20 °C', m => ETATS[m.etat] || 'Non renseigné')}${li('Liaison', m => C.liaison(m.st))}${li('Anneaux', (m, i) => po[i].cycles)}${li('Groupes', (m, i) => Object.keys(po[i].groupes).map(g => GROUPES[g][0]).join(', ') || 'Aucun repéré')}</tbody></table><p class="note">${C.cle(cp[0]) === C.cle(cp[1]) ? 'Ces deux molécules ont exactement les mêmes atomes : ce sont des isomères.' : `La plus lourde pèse ${fr(Math.max(...cp.map(C.masse)) / Math.min(...cp.map(C.masse)), 1)} fois la plus légère.`}</p>`;
  }
  $('mien-liste').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = miennes[b.dataset.i], a = b.dataset.a;
    if (a === 'oter') { miennes.splice(b.dataset.i, 1); duel = duel.filter(d => d !== m.id); ecrire('molecules-gardees', miennes); mesMolecules(); fiche(rep[choix]); }
    else if (a === 'duel') { duel = duel.includes(m.id) ? duel.filter(d => d !== m.id) : [...duel, m.id].slice(-2); mesMolecules(); }
    else { const k = C.compte(m.st); if (m.type === 'pubchem') { changer(k, 0, true, [fichePub({ cid: m.cid, n: m.n, F: m.F, c: k, st: m.st })]); prendre(0); } else if (m.perso) poser(C.copie(m.st)); else changer({ ...k }, Math.max(0, C.chercher(k).findIndex(r => r.n === m.n))); monter('scene'); } });

  // ---------- Mode défi ----------
  const DEFIS = [['Eau', 'Construis la molécule qui remplit les océans.'], ['Dioxyde de carbone', 'Construis le gaz des boissons pétillantes.'], ['Chlorure de sodium', 'Construis le sel de table.'], ['Méthane', 'Construis le composant principal du gaz de ville.'], ['Ammoniac', 'Construis le gaz piquant qui sert à faire les engrais.'], ['Dihydrogène', 'Construis le gaz le plus léger.'], ['Ozone', 'Construis le gaz qui nous protège des ultraviolets.'], ['Diazote', 'Construis le gaz principal de l\'air.'], ['Peroxyde d\'hydrogène', 'Construis l\'eau oxygénée.'], ['Monoxyde de carbone', 'Construis le gaz mortel et sans odeur des chauffages mal réglés.'], ['Sulfure d\'hydrogène', 'Construis le gaz des œufs pourris.'], ['Dioxyde de soufre', 'Construis le gaz des volcans qui sent l\'allumette.'], ['Dioxyde de silicium', 'Construis la formule du sable et du verre.'], ['Oxyde de fer(III)', 'Construis la rouille.'], ['Carbonate de calcium', 'Construis la craie et les coquillages.'], ['Chlorure d\'hydrogène', 'Construis l\'acide de ton estomac.'], ['Éthanol', 'Construis l\'alcool des boissons et des gels désinfectants.'], ['Acide acétique', 'Construis l\'acide du vinaigre.'], ['Propane', 'Construis le gaz des barbecues, une chaîne de trois carbones.'], ['Acétone', 'Construis le dissolvant à ongles.'], ['Hydroxyde de sodium', 'Construis la soude, qui débouche les canalisations.'], ['Protoxyde d\'azote', 'Construis le gaz hilarant.'], ['Fluorure de sodium', 'Construis le fluor du dentifrice.'], ['Benzène', 'Construis le célèbre anneau de six carbones.']];
  let df = null, points = +lireLoc('molecules-points', 0) || 0, faits = lireLoc('molecules-defis', []); if (!Array.isArray(faits)) faits = [];
  function dessinerDefi() {
    $('defi-score').textContent = `Défis : ${pl(points, 'point')}, ${faits.length} réussi${faits.length > 1 ? 's' : ''} sur ${DEFIS.length}`; $('defi-lancer').textContent = df ? 'Arrêter' : 'Lancer un défi'; $('defi-jeu').hidden = !df; document.body.classList.toggle('en-defi', !!df && !df.gagne); if (!df) return;
    const x = C.CAT.find(y => y.n === DEFIS[df.i][0]), ind = [`Il te faut : ${C.ordre(x.c).map(e => C.EL[e].nom.toLowerCase()).join(', ')}.`, `Il y a ${C.total(x.c)} atomes en tout.`, `La formule est ${f(x.F)}.`];
    $('defi-jeu').innerHTML = df.gagne ? `<p>Bravo, c'est bien : ${echap(x.n)}. ${pl(df.gain, 'point')} de plus.</p><div><button data-a="suite">Défi suivant</button></div>` : `<p>${echap(DEFIS[df.i][1])}</p>${ind.slice(0, df.ind).map(t => `<p style="font-size:16px;font-weight:400">Indice : ${t}</p>`).join('')}<div>${df.ind < 3 ? '<button data-a="indice">Un indice (−1 point)</button>' : ''}<button data-a="suite">Passer</button></div>`;
  }
  function nouveauDefi() { const l = DEFIS.map((_, i) => i).filter(i => !faits.includes(DEFIS[i][0]) && i !== df?.i), t = l.length ? l : DEFIS.map((_, i) => i).filter(i => i !== df?.i); df = { i: t[Math.floor(Math.random() * Math.min(t.length, 5))], ind: 0 }; changer({}); dessinerDefi(); }
  function verifierDefi() {
    if (!df || df.gagne) return; const n = DEFIS[df.i][0], k = rep.findIndex(r => r.type === 'catalogue' && r.n === n); if (k < 0) return;
    df.gagne = true; df.gain = 4 - df.ind; points += df.gain; if (!faits.includes(n)) faits.push(n); ecrire('molecules-points', points); ecrire('molecules-defis', faits); dessinerDefi(); if (k !== choix) setTimeout(() => prendre(rep.findIndex(r => r.type === 'catalogue' && r.n === n)), 0);
  }
  $('defi-lancer').addEventListener('click', () => { if (df) { df = null; dessinerDefi(); } else nouveauDefi(); });
  $('defi-jeu').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (a === 'indice') { df.ind++; dessinerDefi(); } else if (a) nouveauDefi(); });

  const ETATS = { g: 'Gaz', l: 'Liquide', s: 'Solide' };
  // ---------- L'étape affichée, avec ses électrons ----------
  let film, voirE = lireLoc('molecules-electrons', true);
  const seuls = p => { const s = 2 * (p.p + p.d); return [p.mi ? 0 : Math.max(0, p.ib - (p.ion ? (p.don === 'j' ? p.n : 0) : s)), p.mj ? 0 : Math.max(0, p.jb - (p.ion ? (p.don === 'i' ? p.n : 0) : s))]; };
  function montrer3D(x) {
    if (x.type === 'atome') return Scene3D.montrer(x.st, positions(x), { couches: C.couches(x.e.z) });
    const P = positions(x), pas = C.recit(x.st), k = etape < 0 ? pas.length - 1 : etape, p = pas[k]; let st = x.st, Q = P, id = i => i;
    if (p?.places && k < pas.length - 1) { const m = new Map(p.places.map((a, i) => [a, i])); id = i => m.get(i); Q = p.places.map(i => P[i]); st = { at: p.places.map(i => x.st.at[i]), li: p.liens.map(i => ({ ...x.st.li[i], a: m.get(x.st.li[i].a), b: m.get(x.st.li[i].b) })) }; }
    Scene3D.montrer(st, Q, { fixe: st !== x.st });
    if (!voirE || !p || p.seul !== undefined) return; const [seulsA, seulsB] = seuls(p), liens = [];
    if (p.ion) for (let i = 0; i < p.n; i++) liens.push({ de: p.don === 'i' ? 'A' : 'B' });
    else for (let i = 0; i < p.p + p.d; i++) { const u = i >= p.p; liens.push({ de: u && p.don === 'j' ? 'B' : 'A' }, { de: u && p.don === 'i' ? 'A' : 'B' }); }
    Scene3D.electrons({ a: id(p.i), b: id(p.j), seulsA, seulsB, liens, ion: p.ion });
  }
  function rejouer() {
    clearTimeout(film); const x = rep[choix], n = C.recit(x.st).length; enCristal = false; etape = 0; const suite = () => { liaisons(x); montrer3D(x); if (etape < n - 1) film = setTimeout(() => { etape++; suite(); }, 3400); }; suite();
  }

  function fiche(x) {
    if (!x) { $('fiche').innerHTML = '<div><h2>Construis, puis lis</h2><p>Dès que tes atomes forment quelque chose de connu, l\'explication apparaît ici.</p></div>'; return; }
    let quoi = x.quoi, vie = x.vie, statut = '', titre = 'Dans la vraie vie', extra = '';
    if (x.type === 'atome') {
      const e = x.e; statut = `Un seul atome · ${FAMILLES[e.cat][0].toLowerCase()} · numéro ${e.z}`; quoi = e.fait; titre = 'Autour du noyau';
      const k = C.couches(e.z); vie = `Il a ${e.z} électron${e.z > 1 ? 's' : ''}, répartis en ${k.length} couche${k.length > 1 ? 's' : ''} : ${k.join(', ')}. Les billes jaunes les représentent. ` + (e.cat === 'g' ? 'Sa couche externe est pleine : il ne s\'associe presque jamais.' : e.cat === 'u' ? 'On en a produit trop peu pour bien connaître sa chimie.' : 'Ceux de la couche externe servent à former des liaisons avec d\'autres atomes.');
      extra = `<div><dt>Électronégativité</dt><dd>${e.en ? fr(e.en, 2) : 'Non mesurée'}</dd></div>`;
    } else if (x.type === 'ions') statut = 'Composé calculé à partir des charges des ions. Certains de ce type sont instables ou n\'ont jamais été observés.';
    else if (x.type === 'libre') {
      statut = 'Absent du catalogue.'; titre = 'Que faire maintenant ?';
      [quoi, vie] = {
        incomplet: [`Il reste ${x.libre} liaison${x.libre > 1 ? 's' : ''} libre${x.libre > 1 ? 's' : ''}. Un assemblage comme celui-ci est en général très réactif : il existe au mieux un court instant, au milieu d'une réaction.`, 'Continue d\'ajouter des atomes pour remplir les liaisons. Les boutons jaunes te montrent les molécules les plus proches.'],
        possible: ['Toutes les liaisons sont remplies : les règles de valence l\'autorisent. L\'appli n\'a pas de fiche dessus et ne peut pas te dire si cette molécule existe ou si elle est stable.', 'La forme montrée est un arrangement possible. Les mêmes atomes peuvent souvent s\'assembler de plusieurs façons.'],
        inerte: ['Un de ces atomes refuse en général de se lier : gaz noble, ou élément trop instable pour avoir une chimie bien connue.', 'Retire-le, ou essaie le xénon avec du fluor : c\'est l\'une des rares exceptions.'],
        alliage: ['Des atomes de métal ne forment pas une molécule. Ils s\'empilent et partagent leurs électrons, ce qui les rend conducteurs.', 'On fond les métaux ensemble puis on laisse refroidir. Le bronze, par exemple, est fait de cuivre et d\'étain. Ajoute un non-métal, comme O ou Cl, pour former un composé.']
      }[x.genre];
    } else if (x.type === 'pubchem') { statut = `PubChem, numéro CID ${x.cid}`; quoi = resumeFr(x.st); titre = 'Ce que dit PubChem'; vie = ''; }
    else statut = x.courant || '';
    const t = C.masse(c), parts = C.ordre(c).map(e => [e, C.EL[e].m * c[e] / t * 100]).sort((a, b) => b[1] - a[1]), li = C.liaison(x.st), fo = x.type === 'catalogue' && !x.st.li.some(l => l.ion) && !['SiO2', 'SiC', 'WC', 'GaAs', 'GaN'].includes(x.F) ? C.forme(x.st) : '';
    const d = (a, b) => b ? `<div><dt>${a}</dt><dd>${b}</dd></div>` : '';
    $('fiche').innerHTML = `<div><h2>${echap(x.n)}</h2>${statut ? `<p class="statut">${echap(statut)}</p>` : ''}
      ${quoi ? `<h3>C'est quoi ?</h3><p>${x.type === 'atome' ? echap(quoi) : texte(quoi)}</p>` : ''}${x.danger ? `<p class="danger">Attention : ${echap(x.danger[0].toLowerCase() + x.danger.slice(1))}</p>` : ''}
      <dl>${d('Masse molaire', fr(t, 2) + ' g/mol')}${d('À 20 °C', ETATS[x.etat])}${d('Liaison', li)}${d('Forme', fo)}${extra}</dl><div class="actions">${x.st.at.length > 1 ? `<button id="garder">${estGardee(x) ? 'Retirer de mes molécules' : 'Garder dans mes molécules'}</button>` : ''}${location.protocol.startsWith('http') && window.top === window ? '<button id="copier">Copier le lien</button>' : ''}</div></div>
      <div id="vie"><h3>${titre === 'Dans la vraie vie' ? 'Comment ça se forme dans la vraie vie' : titre}</h3>${x.type === 'pubchem' ? descPub(x) : `<p>${texte(vie)}</p>`}${x.eq ? `<p class="eq">${x.eq.split(' ').map(f).join(' ')}</p>` : ''}
      ${parts.length > 1 ? `<h3>Répartition de la masse</h3><div class="masse">${parts.map(([e, p]) => `<i style="width:${p}%;background:${teinte(e)}"></i>`).join('')}</div><div class="parts">${parts.map(([e, p]) => `<span><b>${C.EL[e].nom}</b> ${fr(p, 1)} %</span>`).join('')}</div>` : ''}</div>${autres()}`;
  }

  // ---------- Tableau, catalogue, recherche ----------
  let TP = TABLEAU;
  const ETAT_EL = { Solid: 'Solide', Liquid: 'Liquide', Gas: 'Gaz', 'Expected to be a Solid': 'Solide (prévu)', 'Expected to be a Gas': 'Gaz (prévu)', 'Expected to be a Liquid': 'Liquide (prévu)' };
  const PROPS = [['nom', 'Nom', ''], ['m', 'Masse atomique', 'u'], ['etat', 'État à température ambiante', ''], ['config', 'Configuration électronique', ''], ['ox', 'Nombres d\'oxydation', ''], ['en', 'Électronégativité (Pauling)', ''], ['rayon', 'Rayon atomique (van der Waals)', 'pm'], ['ion', 'Énergie d\'ionisation', 'eV'], ['aff', 'Affinité électronique', 'eV'], ['fus', 'Point de fusion', 'K'], ['eb', 'Point d\'ébullition', 'K'], ['dens', 'Densité', 'g/cm³'], ['an', 'Année de découverte', '']];
  const vp = (e, k) => k === 'nom' ? e.nom : k === 'etat' ? ETAT_EL[TP[e.s]?.etat] || TP[e.s]?.etat || '' : TP[e.s]?.[k] ?? (k === 'm' ? e.m : k === 'en' ? e.en || '' : '');
  const joli = v => typeof v === 'number' ? v.toLocaleString('fr-FR', { useGrouping: false, maximumSignificantDigits: 6 }) : v === 'Ancient' ? 'Antiquité' : v;
  $('grille').innerHTML = '<div id="infos"></div>' + C.LISTE.map(e => `<button data-e="${e.s}" aria-label="Ajouter ${e.nom}" style="grid-area:${e.lig}/${e.col}${e.lig === 8 ? ';margin-top:12px' : ''}"><span>${e.z}</span><b>${e.s}</b><span class="v"></span></button>`).join('');
  $('propriete').innerHTML = PROPS.filter(([k]) => C.LISTE.some(e => vp(e, k) !== '')).map(([k, n, u]) => `<option value="${k}">${n}${u ? ` (${u})` : ''}</option>`).join('');
  function colorer() {
    const k = $('propriete').value, l = C.LISTE.map(e => vp(e, k)), nb = l.filter(v => typeof v === 'number'), num = nb.length > 60 && k !== 'an', log = k === 'dens', g = v => log ? Math.log(v) : v, lo = Math.min(...nb.map(g)), hi = Math.max(...nb.map(g));
    document.querySelectorAll('#grille button').forEach((b, i) => { const v = l[i], e = C.LISTE[i]; b.querySelector('.v').textContent = v === '' ? '–' : joli(v); b.title = v === '' ? '' : String(joli(v));
      b.style.setProperty('--c', num ? (typeof v === 'number' ? `color-mix(in oklab,#e0115f ${Math.round((g(v) - lo) / (hi - lo) * 100)}%,#ffe27a)` : '#a9b2bd') : k === 'etat' ? ({ S: '#8fa9c9', L: '#5fa8ff', G: '#ffc247' })[String(v)[0]] || '#a9b2bd' : FAMILLES[e.cat][1]); });
    $('familles').innerHTML = num ? '<span><i style="--c:#ffe27a"></i>Valeur basse</span><span><i style="--c:#e0115f"></i>Valeur haute</span><span><i style="--c:#a9b2bd"></i>Pas de donnée</span>' : k === 'etat' ? '' : Object.values(FAMILLES).map(([n, q]) => `<span><i style="--c:${q}"></i>${n}</span>`).join('');
  }
  $('propriete').addEventListener('change', colorer); colorer();
  const lienTP = '<a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/" target="_blank" rel="noopener">tableau périodique de PubChem</a>';
  $('source-tableau').innerHTML = `Présentation inspirée du ${lienTP}. Données embarquées : bibliothèque mendeleev. Noms et textes en français ajoutés par l'appli.`;
  const chargerTableau = () => PubChem.tableau().then(t => { if (!t) return; TP = t; colorer(); info('O'); $('source-tableau').innerHTML = `Données chargées en direct depuis le ${lienTP}. Noms et textes en français ajoutés par l'appli.`; }); chargerTableau();
  $('voyant').addEventListener('click', () => { $('voyant').dataset.etat = 'attente'; $('voyant').textContent = 'Connexion à PubChem…'; PubChem.reessayer(); chargerTableau().then(() => { voyant(); completer(); }); });
  const info = s => { const e = C.EL[s]; $('infos').innerHTML = `<strong>${e.z}. ${e.nom} (${e.s})</strong>${echap(e.fait)}<dl>${[['m', 'Masse'], ['config', 'Configuration'], ['ox', 'Oxydation'], ['etat', 'État']].filter(([k]) => vp(e, k) !== '').map(([k, n]) => `<div><dt>${n}</dt><dd>${echap(joli(vp(e, k)))}</dd></div>`).join('')}</dl>`; }; info('O');
  for (const ev of ['pointerover', 'focusin']) $('grille').addEventListener(ev, e => { const b = e.target.closest('button'); if (b) info(b.dataset.e); });
  $('grille').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { info(b.dataset.e); ajouter(b.dataset.e); } });

  const rub = [...new Set(C.CAT.map(x => x.rub))];
  $('rubriques').innerHTML = rub.map(r => `<div><h3>${echap(r)}</h3>${C.CAT.filter(x => x.rub === r).map(x => `<button data-id="${x.id}">${echap(x.n)}</button>`).join('')}</div>`).join('');
  function score() { $('score').textContent = `${C.CAT.filter(x => vus.has(x.n)).length} molécule${vus.size > 1 ? 's' : ''} découverte${vus.size > 1 ? 's' : ''} sur ${C.CAT.length}.`; document.querySelectorAll('#rubriques button').forEach(b => b.classList.toggle('vu', vus.has(C.CAT[b.dataset.id].n))); }
  const ouvrir = (id, haut) => { const x = C.CAT[id]; changer({ ...x.c }, C.chercher(x.c).findIndex(r => r.n === x.n)); if (haut) $('scene').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  $('rubriques').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ouvrir(+b.dataset.id, true); });
  $('idees').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ouvrir(+b.dataset.id); });
  $('pas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset.m || b.dataset.p, k = b.dataset.m ? 'm' : 'p'; k === 'm' ? retirer(s) : ajouter(s); document.querySelector(`#pas [data-${k}="${s}"]`)?.focus(); });

  const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe');
  function trouver(q) {
    q = plat(q.trim()); if (q.length < 2) return [];
    const note = x => { const n = plat(x.n), k = plat(x.courant), F = x.F.toLowerCase(); return F === q || n === q || k === q ? 0 : n.startsWith(q) || k.startsWith(q) ? 1 : new RegExp('(^|[^a-z])' + q.replace(/[^a-z0-9]/g, '.')).test(n + ' ' + k) ? 2 : (n + ' ' + k).includes(q) ? 3 : 9; };
    return C.CAT.map(x => [note(x), x]).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 6).map(r => r[1]);
  }
  let frappe;
  const boutonsLoc = l => l.map(x => `<button type="button" data-id="${x.id}">${echap(x.n)}</button>`).join('');
  $('q').addEventListener('input', () => {
    const v = $('q').value.trim(), l = trouver(v); $('trouve').innerHTML = boutonsLoc(l); clearTimeout(frappe);
    if (v.length > 2) frappe = setTimeout(async () => { const p = await PubChem.propositions(v); if ($('q').value.trim() !== v || !p) return; $('trouve').innerHTML = boutonsLoc(l) + p.map(n => `<button type="button" data-nom="${echap(n)}">${echap(n)} (PubChem)</button>`).join(''); }, 300);
  });
  const finir = () => { clearTimeout(frappe); $('q').value = ''; $('trouve').innerHTML = ''; };
  $('trouve').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.nom) ouvrirPub(() => PubChem.nom(b.dataset.nom)); else ouvrir(+b.dataset.id); finir(); });
  $('cherche').addEventListener('submit', e => {
    e.preventDefault(); const brut = $('q').value.trim(), v = brut.replace(/\s/g, '').replace(/[₀-₉]/g, d => d.charCodeAt() - 0x2080); if (!v) return;
    const id = /^(cid|sid)?:?(\d+)$/i.exec(v); if (id) { finir(); return ouvrirPub(() => /sid/i.test(id[1] || '') ? PubChem.sid(+id[2]) : PubChem.cid(+id[2])); }
    const r = trouver(brut), exact = C.lire(v);
    if (exact && C.total(exact) && !(r[0] && plat(r[0].n) === plat(v))) { if (C.total(exact) > 200) return dire('200 atomes au maximum.'); changer(exact, 0, true, C.total(exact) > MAX ? C.chercher(exact) : null); finir(); }
    else if (r[0]) { ouvrir(r[0].id); finir(); } else { ouvrirPub(() => PubChem.nom(brut)); finir(); }
  });

  // ---------- Boutons de la scène ----------
  Scene3D.quand(e => { info(e); ajouter(e); }, choisir);
  const plein = v => { document.body.classList.toggle('plein', v); nommer('plein', v ? 'Quitter le plein écran' : 'Plein écran', v ? 'Quitter' : 'Agrandir'); $('plein').setAttribute('aria-pressed', v); };
  $('plein').addEventListener('click', () => { const v = !document.body.classList.contains('plein'); plein(v); try { (v ? document.documentElement.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen())?.catch?.(() => {}); } catch { /* la page remplit au moins la fenêtre */ } });
  addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) plein(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') plein(false); });
  const voirReserve = v => { Scene3D.reserve(v); nommer('reserve', v ? 'Cacher les atomes autour' : 'Montrer les atomes autour', 'Autour'); $('reserve').setAttribute('aria-pressed', !v); ecrire('molecules-reserve', v); };
  $('reserve').addEventListener('click', () => voirReserve($('reserve').getAttribute('aria-pressed') === 'true')); voirReserve(lireLoc('molecules-reserve', true));
  const reduire = v => { document.body.classList.toggle('reduit', v); $('reduire').textContent = v ? 'Montrer l\'explication' : 'Réduire l\'explication'; $('reduire').setAttribute('aria-expanded', !v); ecrire('molecules-reduit', v); };
  $('reduire').addEventListener('click', () => reduire(!document.body.classList.contains('reduit'))); reduire(lireLoc('molecules-reduit', innerWidth < 900));

  // ---------- Explorer PubChem ----------
  let ex = null, tourEx = 0;
  async function explorer(mode, q, page = 0) {
    const t = ++tourEx; ex = { mode, q, page }; $('ex-etat').textContent = 'PubChem cherche…'; $('ex-avant').disabled = $('ex-apres').disabled = true;
    PubChem.reessayer(); const r = await PubChem.explorer(mode, q, page); if (t !== tourEx) return;
    if (!r) { $('ex-liste').innerHTML = ''; $('ex-etat').textContent = PubChem.raison() === 'interdit' ? 'La page où tu es interdit les appels vers PubChem. Télécharge atelier-molecules.html, puis ouvre-le depuis ton ordinateur avec Chrome, Edge ou Firefox.' : PubChem.raison() === 'reseau' ? `Ton navigateur n'a pas pu joindre PubChem (page ouverte en ${location.protocol}//). Vérifie ta connexion, ou un bloqueur de publicités, un VPN ou un pare-feu.` : 'PubChem est occupé ou trop lent. Réessaie dans un instant.'; return; }
    ex.l = r.l; $('ex-avant').disabled = !page; $('ex-apres').disabled = !r.suite;
    const n = x => x.toLocaleString('fr-FR'), d = page * PubChem.PAGE;
    $('ex-etat').textContent = r.d ? `${mode.toUpperCase()} ${n(r.d)} à ${n(r.d + PubChem.PAGE - 1)} : ${pl(r.l.length, 'fiche')} avec une structure.` : r.total ? `${n(r.total)} résultat${r.total > 1 ? 's' : ''}, de ${n(d + 1)} à ${n(Math.min(d + PubChem.PAGE, r.total))}.` : 'Aucun résultat.';
    $('ex-liste').innerHTML = r.l.map((m, i) => `<button data-i="${i}">${echap(m.n)}<span>${f(m.F)} · CID ${m.cid}${m.sid ? ` · SID ${m.sid}` : ''}</span></button>`).join('');
  }
  $('ex-form').addEventListener('submit', e => { e.preventDefault(); const m = $('ex-mode').value, q = $('ex-q').value.trim(); if (!q) return;
    if (['cid', 'sid', 'proche'].includes(m) && !/^[1-9]\d{0,9}$/.test(q)) return $('ex-etat').textContent = 'Entre un nombre entier, par exemple 2244.'; explorer(m, q); });
  $('ex-mode').addEventListener('change', () => { $('ex-q').value = { cid: '1', sid: '1', mot: 'vanillin', formule: 'C6H6', smiles: 'CCO', inchikey: 'LFQSCWFLJHTTHZ-UHFFFAOYSA-N', proche: '2244' }[$('ex-mode').value]; });
  $('ex-hasard').addEventListener('click', () => { const s = $('ex-mode').value === 'sid'; $('ex-mode').value = s ? 'sid' : 'cid'; $('ex-q').value = 1 + Math.floor(Math.random() * 1e8); explorer($('ex-mode').value, $('ex-q').value); });
  $('ex-avant').addEventListener('click', () => explorer(ex.mode, ex.q, ex.page - 1));
  $('ex-apres').addEventListener('click', () => explorer(ex.mode, ex.q, ex.page + 1));
  const monter = i => $(i).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  $('ex-liste').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = ex.l[b.dataset.i]; ouvrirPub(async () => m); monter('scene'); });
  const replier = v => { $('rubriques').hidden = v; $('replier').textContent = v ? 'Montrer le catalogue' : 'Cacher le catalogue'; $('replier').setAttribute('aria-expanded', !v); ecrire('molecules-replie', v); };
  $('replier').addEventListener('click', () => replier(!$('rubriques').hidden)); replier(lireLoc('molecules-replie', false));
  $('liaisons').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'rejouer') return rejouer(); if (b.id === 'electrons') { voirE = !voirE; ecrire('molecules-electrons', voirE); liaisons(rep[choix]); if (!enCristal) montrer3D(rep[choix]); return; }
    { clearTimeout(film); etape = +b.dataset.k; enCristal = false; liaisons(rep[choix]); montrer3D(rep[choix]); $('liaisons').querySelector(`[data-sens="${b.dataset.sens}"]`)?.focus(); } });
  $('fiche').addEventListener('click', e => { if (e.target.id === 'garder') return garder(rep[choix]); if (e.target.id === 'copier') { navigator.clipboard.writeText(location.href).then(() => dire('Lien copié.'), () => dire('Copie refusée. Le lien est dans la barre d\'adresse.')); return; } const b = e.target.closest('#autres button'); if (!b) return; if (b.id === 'tout-pub') { $('ex-mode').value = 'formule'; $('ex-q').value = C.brute(c); explorer('formule', C.brute(c)); monter('explorer'); } else prendre(+b.dataset.i); });

  $('isomeres').addEventListener('click', e => { const b = e.target.closest('button'); if (b) prendre(+b.dataset.i); });
  $('cristal').addEventListener('click', () => { enCristal = !enCristal; dessiner(); });
  $('etiquettes').addEventListener('click', e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', v); Scene3D.etiquettes(v); });
  $('annuler').addEventListener('click', () => { const p = passe.pop(); if (p) changer(p[0], p[1], false, p[2].length ? p[2] : null); });
  $('vider').addEventListener('click', () => changer({}));

  addEventListener('hashchange', () => { if (location.hash.slice(1) !== ancre(rep[choix])) lireAdresse(); });
  const valide = st => st && Array.isArray(st.at) && Array.isArray(st.li) && st.at.every(a => a && C.EL[a.e]) && st.li.every(l => st.at[l.a] && st.at[l.b] && l.o >= 1 && l.o <= 3);
  function demarrer(d) {
    const s = d && d.c ? d : lireLoc('molecules-en-cours', null); if (!(s?.a && '#' + s.a === location.hash) && lireAdresse()) return;
    if (valide(s?.st)) { const x = C.reconnaitre(s.st); return changer({ ...x.c }, 0, false, [x, ...C.chercher(x.c).filter(r => r.type !== 'libre' && r.n !== x.n)]); }
    const ok = s && s.c && Object.keys(s.c).length && Object.keys(s.c).every(e => C.EL[e] && s.c[e] > 0);
    if (ok && s.cid) { changer({ H: 2, O: 1 }, 0, false); return ouvrirPub(() => PubChem.cid(s.cid)); }
    const n = ok ? s.c : { H: 2, O: 1 }; changer({ ...n }, C.chercher(n)[s?.choix] ? s.choix : 0, false);
  }
  dessinerDefi(); mesMolecules();
  demarrer({});
}
