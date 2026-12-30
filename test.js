// node test.js : vérifie formules, équations équilibrées et géométries
const fs = require('fs'), vm = require('vm');
const C = vm.runInThisContext('(()=>{' + fs.readFileSync(__dirname + '/data.js', 'utf8') + fs.readFileSync(__dirname + '/moteur.js', 'utf8').replace(/if \(typeof module.*/, '') + 'return Chimie})()');
let ko = 0; const err = m => { ko++; console.log('✗', m); };
if (C.LISTE.length !== 118) err('éléments ' + C.LISTE.length);
C.LISTE.forEach(e => { const s = C.couches(e.z).reduce((a, b) => a + b); if (s !== e.z) err('couches ' + e.s); });
function equilibre(eq, nom) {
  const cote = t => t.split(' + ').reduce((c, x) => { const m = /^(\d*)(.+)$/.exec(x.trim()), f = C.lire(m[2]); if (!f) err('formule ' + m[2]); for (const e in f) c[e] = (c[e] || 0) + f[e] * (+m[1] || 1); return c; }, {});
  const [g, d] = eq.split(' → ').map(cote); if (C.cle(g) !== C.cle(d)) err(`équation ${nom} : ${eq} (${C.cle(g)} / ${C.cle(d)})`);
}
let pire = [], t0 = Date.now(), lent = 0;
for (const x of C.CAT) {
  if (!x.st) { err('pas de structure ' + x.F); continue; }
  if (C.cle(C.compte(x.st)) !== x.k) err(`structure ${x.F} ${x.n} : ${C.cle(C.compte(x.st))} au lieu de ${x.k}`);
  if (x.eq) equilibre(x.eq, x.n);
  const t = Date.now(), P = C.geometrie(x.st); lent = Math.max(lent, Date.now() - t); pire.push([P.err, x.F, C.forme(x.st)]);
  if (P.flat().some(isNaN)) err('NaN ' + x.F);
}
const g = n => Object.keys(C.portrait(C.CAT.find(x => x.n === n).st).groupes).sort().join();
for (const [n, v] of [['Acide acétylsalicylique', 'acide,ester'], ['Paracétamol', 'amide,phenol'], ['Éthanol', 'alcool'], ['Acétone', 'cetone'], ['Vanilline', 'aldehyde,ether,phenol'], ['Dopamine', 'amine,phenol'], ['Benzène', ''], ['Méthanethiol', 'thiol'], ['Glycine', 'acide,amine'], ['Limonène', 'alcene']]) if (g(n) !== v) err(`portrait ${n} : ${g(n)}`);
if (C.portrait(C.CAT.find(x => x.n === 'Naphtalène').st).aromatiques !== 2) err('naphtalène');
const S = n => C.CAT.find(x => x.n === n), nom = st => C.reconnaitre(st).n;
{ // construire à la main : méthane -> éthane -> éthanol ou éther, puis retirer
  let r = C.greffer(S('Méthane').st, 0, 'C'); let e = C.hydrogener(r.st); if (nom(e) !== 'Éthane') err('greffe éthane ' + nom(e));
  r = C.greffer(e, 0, 'O'); if (nom(C.hydrogener(r.st)) !== 'Éthanol') err('greffe éthanol');
  r = C.greffer(C.greffer({ at: [{ e: 'O', q: 0 }], li: [] }, 0, 'C').st, 0, 'C'); if (nom(C.hydrogener(r.st)) !== 'Éther diméthylique') err('greffe éther');
  r = C.greffer({ at: [{ e: 'C', q: 0 }], li: [] }, 0, 'O', 2); r = C.greffer(r.st, 0, 'O', 2); if (nom(r.st) !== 'Dioxyde de carbone') err('greffe CO2'); if (!C.greffer(r.st, 0, 'O').erreur) err('C plein accepté');
  if (nom(C.greffer({ at: [{ e: 'Cl', q: 0 }], li: [] }, 0, 'Na').st) !== 'Chlorure de sodium') err('greffe NaCl');
  if (C.empreinte(S('Butane').st) === C.empreinte(S('Isobutane').st) || C.empreinte(S('Glucose').st) === C.empreinte(S('Fructose').st)) err('empreintes');
  if (C.compte(C.oter(S('Éthanol').st, 2)).C !== 2) err('retrait');
}
for (const x of C.CAT) { const t = C.coder(x.st), d = C.decoder(t, 200); if (x.st.at.length < 2) continue; if (!/^[A-Za-z0-9-]+$/.test(t)) err('lien ' + t); // aller-retour, sauf les composés en plusieurs morceaux
  if (d ? C.empreinte(d) !== C.empreinte(x.st) || C.cle(C.compte(d)) !== C.cle(C.compte(x.st)) || C.coder(d) !== t : !/^(?:.*\.)/.test(x.smi || '.')) err(`lien ${x.n} ${t}`); }
for (const t of ['', 'C', 'C-C', 'Xx-C-0s1', 'C-C-0s0', 'C-C-0s5', 'C-C-0s1-1s0', 'C99-C99-C99-0s1-1s2', '0s1-C-C']) if (C.decoder(t, 200)) err('lien faux accepté : ' + t);
let ions = 0; for (const [k, l] of C.IONS) for (const x of l) { ions++; const st = C.structureIon(x.ion); if (C.cle(C.compte(st)) !== k) err('ion ' + x.F); equilibre(C.reaction(x), x.n); }
pire.sort((a, b) => b[0] - a[0]);
console.log(C.CAT.length, 'au catalogue,', ions, 'composés ioniques,', ko, 'erreur(s) ; plus lent', lent, 'ms');
console.log('écarts max (Å)', pire.slice(0, 14).map(p => p[1] + ' ' + p[0].toFixed(2)).join(', '));
console.log(pire.filter(p => p[2]).map(p => p[1] + ':' + p[2]).join(', '));
if (process.argv[2]) for (const f of process.argv.slice(2)) for (const x of C.chercher(C.lire(f))) console.log(f, x.type, x.genre || '', x.n, x.eq || '', x.libre ?? '');
process.exit(ko ? 1 : 0);
