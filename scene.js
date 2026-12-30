// Affichage 3D. Scene3D.montrer(structure, positions) anime vers la nouvelle molécule.
const FAMILLES = { a: ['Alcalins', '#ff8a5c'], b: ['Alcalino-terreux', '#ffc247'], t: ['Métaux de transition', '#8fa9c9'], p: ['Métaux pauvres', '#6fc3c9'], m: ['Métalloïdes', '#c7b45a'], n: ['Non-métaux', '#5fa8ff'], h: ['Halogènes', '#5fd068'], g: ['Gaz nobles', '#d58cf0'], l: ['Lanthanides', '#f590b5'], c: ['Actinides', '#e07a8b'], u: ['Mal connus', '#a9b2bd'] };
const TEINTES = { H: '#ffffff', C: '#2b2f36', N: '#8fb8ff', O: '#f0282d', F: '#a8f07a', Cl: '#35d04a', Br: '#a33a1c', I: '#7a2bb5', S: '#ffd91a', P: '#ff8c1a', Na: '#b07cf5', K: '#8b4fd6', Li: '#d98cff', Mg: '#7fe3a0', Ca: '#c9d3df', Fe: '#d9622b', Cu: '#d9824a', Ag: '#d5dbe3', Au: '#ffc420', Zn: '#8e93c4', Al: '#c4b2b2', Si: '#e8c08a', B: '#ffb5a0', Ti: '#aab2bd', Hg: '#c3c7d6', Pb: '#6f7686', U: '#3fbf6a', Ba: '#5fae3f', Mn: '#a97ad0', Cr: '#8094cf', Xe: '#5fc4cf', He: '#d9ffff', Ne: '#ff9a8a' };
const teinte = s => TEINTES[s] || FAMILLES[Chimie.EL[s].cat][1];
const clair = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 135; };

const Scene3D = (() => {
  const toile = document.getElementById('toile'), calme = matchMedia('(prefers-reduced-motion:reduce)');
  let rendu; try { rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true }); }
  catch (e) { document.getElementById('sans3d').hidden = false; return { montrer() {}, etiquettes() {}, reserve() {}, choisir() {}, electrons() {}, quand() {} }; }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 200); cam.position.z = 30;
  // petit studio lumineux, pour les reflets sur les billes
  { const st = new THREE.Scene(), boite = (c, i, s, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); st.add(m); };
    boite('#5f93d0', .55, [40, 40, 40], [0, 0, 0]); boite('#ffffff', 7, [9, .2, 6], [-4, 12, 5]); boite('#ffffff', 3, [.2, 8, 4], [14, 2, 6]);
    const g = new THREE.PMREMGenerator(rendu); sc.environment = g.fromScene(st, .03).texture; g.dispose(); }
  const soleil = new THREE.DirectionalLight('#fff', 2); soleil.position.set(-6, 10, 12); sc.add(soleil);
  const mol = new THREE.Group(), deco = new THREE.Group(); sc.add(deco, mol);

  const BILLE = new THREE.SphereGeometry(1, 48, 32), TIGE = new THREE.CylinderGeometry(1, 1, 1, 20), mats = {}, texs = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .6, clearcoatRoughness: .2 }));
  const matTige = mat('#dfe9f5'), matIon = mat('#ffd60a');
  function etiquette(s) {
    if (!texs[s]) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = `700 ${s.length > 1 ? 62 : 74}px Rubik,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = clair(teinte(s)) ? '#0c2340' : '#fff'; x.fillText(s, 64, 69); texs[s] = new THREE.CanvasTexture(c); texs[s].colorSpace = THREE.SRGBColorSpace; }
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: texs[s], transparent: true, depthWrite: false }));
  }
  const rayon = s => .2 + .36 * Chimie.EL[s].r;
  function bille(s, r) { const m = new THREE.Mesh(BILLE, mat(teinte(s))), g = new THREE.Group(), l = etiquette(s); m.scale.setScalar(r); l.scale.setScalar(r * 1.5); g.add(m, l); g.userData = { s, r, m, l }; m.userData.g = g; return g; }

  // ---------- Atomes flottants : décor lointain et réserve cliquable ----------
  const RESERVE = 'H O C N Cl Na S Ca Fe K'.split(' ');
  const large = [[.09, .52], [.17, .70], [.08, .84], [.72, .12], [.84, .22], [.92, .36], [.86, .52], [.92, .67], [.84, .80], [.28, .84]];
  const etroit = [[.09, .47], [.91, .34], [.09, .62], [.91, .49], [.10, .74], [.90, .62], [.29, .73], [.90, .76], [.71, .73], [.50, .75]];
  const flot = RESERVE.map((s, i) => { const g = bille(s, .34 + .12 * Chimie.EL[s].r); g.userData.reserve = i; g.userData.ph = i * 1.7; sc.add(g); return g; });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(BILLE, new THREE.MeshStandardMaterial({ color: '#2d7fd6', roughness: .9, transparent: true, opacity: .55 })); m.scale.setScalar(.35 + (i * 37 % 10) / 9); m.position.set((i * 53 % 31 - 15) * 1.3, (i * 29 % 17 - 8) * 1.1, -12 - i % 5 * 3); m.userData.y = m.position.y; deco.add(m); }

  let reserve = true, W = 1, H = 1, vw = 1, vh = 1, zoom = 1, ech = 1, cible = 1, ray = 1;
  function taille() {
    W = toile.clientWidth; H = toile.clientHeight; if (!W || !H) return;
    rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); rendu.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    vh = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360); vw = vh * W / H;
    const pos = W < 620 ? etroit : large; flot.forEach((g, i) => { g.userData.x = (pos[i][0] - .5) * vw; g.userData.y = (.5 - pos[i][1]) * vh; g.scale.setScalar(Math.max(24, Math.min(34, H * .05)) * vh / H / .55); });
    mol.position.y = W < 620 ? -vh * .04 : -vh * .03; cadrer();
  }
  const cadrer = () => { cible = (reserve ? Math.min((W < 620 ? .29 : .33) * vw, .34 * vh, 5.2) : Math.min(.42 * vw, .35 * vh)) / ray; };

  // ---------- Molécule ----------
  let atomes = [], tiges = [], partants = [], anim = 1, couches = null, voirNoms = true, surAjout = () => {}, surRetrait = () => {}, fixe = false, depart = null;
  function tige(l) {
    const g = new THREE.Group(); g.userData = l;
    if (l.ion) for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(BILLE, matIon); m.scale.setScalar(.055); g.add(m); }
    else for (let i = 0; i < l.o; i++) g.add(new THREE.Mesh(TIGE, matTige));
    return g;
  }
  const Y = V(0, 1, 0);
  function poserTiges(k) {
    for (const t of tiges) {
      const l = t.userData, A = atomes[l.a].position, B = atomes[l.b].position, d = B.clone().sub(A), L = d.length() || .001; d.divideScalar(L);
      if (l.ion) { const a = atomes[l.a].userData.r, b = atomes[l.b].userData.r; t.children.forEach((m, i) => { m.position.copy(A).addScaledVector(d, a + (L - a - b) * (i + .5) / 5); m.scale.setScalar(.055 * k); }); continue; }
      const cote = l.n.clone().cross(d); if (cote.lengthSq() < 1e-4) cote.set(1, 0, 0).cross(d); cote.normalize();
      const e = l.o === 3 ? .15 : .1, r = (l.fin ? .04 : l.o > 1 ? .055 : .09) * k + 1e-4;
      t.children.forEach((m, i) => { m.position.copy(A).addScaledVector(d, L / 2).addScaledVector(cote, (i - (l.o - 1) / 2) * e * (l.o === 2 ? 1.6 : 1)); m.quaternion.setFromUnitVectors(Y, d); m.scale.set(r, L, r); });
    }
  }
  function montrer(st, P, opt = {}) {
    fixe = !!opt.fixe; choisir(-1); electrons(null);
    const reste = atomes.slice(), neufs = [], avant = atomes.length;
    st.at.forEach((a, i) => {
      const k = reste.findIndex(g => g.userData.s === a.e); let g;
      if (k >= 0) g = reste.splice(k, 1)[0];
      else {
        g = bille(a.e, rayon(a.e)); const f = flot.find(x => x.userData.s === a.e); g.scale.setScalar(.01);
        if (depart) g.position.copy(depart); else if (f && avant) g.position.copy(mol.worldToLocal(f.position.clone())); else g.position.set(P[i][0] * 3, P[i][1] * 3, P[i][2] * 3 + 2);
        mol.add(g);
      }
      g.userData.de = g.position.clone(); g.userData.vers = V(...P[i]); g.userData.e0 = g.scale.x; neufs.push(g);
    });
    depart = null;
    reste.forEach(g => { g.userData.de = g.position.clone(); g.userData.vers = g.position.clone().multiplyScalar(2.5).add(V(0, 0, 3)); partants.push(g); });
    atomes = neufs; tiges.forEach(t => mol.remove(t));
    const vois = st.at.map(() => []); st.li.forEach(l => { vois[l.a].push(l.b); vois[l.b].push(l.a); });
    tiges = st.li.map(l => {                 // plan local, pour placer les liaisons doubles
      let n = V(0, 0, 1); const d = V(...P[l.b]).sub(V(...P[l.a]));
      for (const [x, y] of [[l.a, l.b], [l.b, l.a]]) { const w = vois[x].find(q => q !== y); if (w !== undefined) { const c = V(...P[w]).sub(V(...P[x])).cross(d); if (c.lengthSq() > .05) { n = c.normalize(); break; } } }
      return tige({ ...l, n });
    }); tiges.forEach(t => mol.add(t));
    if (couches) { mol.remove(couches); couches.traverse(o => o.userData.jetable && o.geometry.dispose()); couches = null; }
    ray = Math.max(.9, ...P.map((p, i) => Math.hypot(...p) + rayon(st.at[i].e)));
    if (opt.couches) {
      couches = new THREE.Group(); const r0 = rayon(st.at[0].e) + .3, trait = new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: .6 });
      opt.couches.forEach((n, i) => { const g = new THREE.Group(), r = r0 + i * .34, t = new THREE.Mesh(new THREE.TorusGeometry(r, .012, 8, 90), trait); t.userData.jetable = true; g.add(t);
        for (let k = 0; k < n; k++) { const e = new THREE.Mesh(BILLE, matIon), a = k / n * Math.PI * 2; e.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); e.scale.setScalar(.065); g.add(e); } g.userData.v = (i % 2 ? -1 : 1) * .5 / (i + 1); couches.add(g); ray = Math.max(ray, r + .1); });
      couches.rotation.x = -.5; mol.add(couches);
    }
    if (st.at.length === 0) ray = 1; zoom = 1; cadrer(); anim = calme.matches ? 1 : 0; if (anim) image(1);
    // vue de trois quarts : montre le volume sans écraser les molécules plates
    if (!avant || opt.fixe) mol.quaternion.setFromEuler(new THREE.Euler(.35, -.5, 0));
  }
  // atome choisi : une coque jaune autour de la bille
  const coque = new THREE.Mesh(BILLE, new THREE.MeshBasicMaterial({ color: '#ffd60a', side: THREE.BackSide })); let choisi = null;
  function choisir(i) { if (coque.parent) coque.parent.remove(coque); choisi = atomes[i] || null; if (choisi) { choisi.add(coque); coque.scale.setScalar(choisi.userData.r * 1.14); } }

  // électrons de l'étape affichée : ils partent de leur atome, puis se placent dans la liaison
  let el = [], elSpec = null, elT = 0; const matJ = new THREE.MeshBasicMaterial({ color: '#ffd60a' }), matR = new THREE.MeshBasicMaterial({ color: '#ff3d8b' });
  function electrons(s) {
    el.forEach(m => mol.remove(m)); el = []; elSpec = s; elT = 0; if (!s) return;
    const ajoute = (mat, role) => { const m = new THREE.Mesh(BILLE, mat); m.scale.setScalar(.001); m.userData = role; mol.add(m); el.push(m); };
    for (let k = 0; k < s.seulsA; k++) ajoute(matJ, { sur: 'A', k, n: s.seulsA }); for (let k = 0; k < s.seulsB; k++) ajoute(matR, { sur: 'B', k, n: s.seulsB });
    s.liens.forEach((x, k) => ajoute(x.de === 'A' ? matJ : matR, { lien: x, k, n: s.liens.length }));
  }
  function placerElectrons(dt) {
    if (!elSpec || !atomes[elSpec.a] || !atomes[elSpec.b]) return; elT += dt; const A = atomes[elSpec.a], B = atomes[elSpec.b], d = B.position.clone().sub(A.position), L = d.length() || 1; d.divideScalar(L);
    const p = V(0, 0, 1).cross(d); if (p.lengthSq() < .01) p.set(1, 0, 0).cross(d); p.normalize(); const q = d.clone().cross(p), k0 = calme.matches ? 1 : Math.max(0, Math.min(1, (elT - 1.3) / 1.3)), u = k0 * k0 * (3 - 2 * k0), tour = T * .5, gr = Math.min(1, elT / .5);
    const surf = (X, sens, a, r) => X.position.clone().addScaledVector(d, sens * Math.cos(a) * r).addScaledVector(p.clone().multiplyScalar(Math.cos(tour)).addScaledVector(q, Math.sin(tour)), Math.sin(a) * r);
    for (const m of el) { const e = m.userData; m.scale.setScalar(.075 * gr);
      if (e.sur) { const X = e.sur === 'A' ? A : B, a = (e.n === 1 ? 180 : 65 + 230 * e.k / (e.n - 1)) * Math.PI / 180; m.position.copy(surf(X, e.sur === 'A' ? 1 : -1, a, X.userData.r * 1.22)); continue; }
      const x = e.lien, de = x.de === 'A' ? A : B, vers = x.de === 'A' ? B : A, s = x.de === 'A' ? 1 : -1, dep = surf(de, s, (e.k - (e.n - 1) / 2) * .45, de.userData.r * 1.22);
      let fin; if (elSpec.ion) fin = surf(vers, -s, (e.k - (e.n - 1) / 2) * .45, vers.userData.r * 1.22);
      else { const g = (A.userData.r + (L - B.userData.r)) / 2, a = T * 1.6 + e.k / e.n * Math.PI * 2; fin = A.position.clone().addScaledVector(d, g).addScaledVector(p, Math.cos(a) * .24).addScaledVector(q, Math.sin(a) * .24); }
      m.position.lerpVectors(dep, fin, u); }
  }
  function image(k) {
    const f = 1 - (1 - k) ** 3;
    atomes.forEach(g => { g.position.lerpVectors(g.userData.de, g.userData.vers, f); g.scale.setScalar(g.userData.e0 + (1 - g.userData.e0) * f); });
    partants.forEach(g => { g.position.lerpVectors(g.userData.de, g.userData.vers, f); g.scale.setScalar(Math.max(.001, 1 - f)); });
    if (k >= 1) { partants.forEach(g => mol.remove(g)); partants = []; }
    poserTiges(Math.max(0, (f - .4) / .6));
  }

  // ---------- Gestes ----------
  const doigts = new Map(); let bouge = 0, ecart = 0, vx = 0, vy = 0; const rc = new THREE.Raycaster();
  function tourner(dx, dy) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(dy * .008, dx * .008, 0)); mol.quaternion.premultiply(q); }
  function viser(e) {
    const b = toile.getBoundingClientRect(); rc.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    const h = rc.intersectObjects([...(reserve ? flot : []), ...atomes].map(g => g.userData.m), false)[0]; return h && h.object.userData.g;
  }
  toile.addEventListener('pointerdown', e => { doigts.set(e.pointerId, e); toile.setPointerCapture(e.pointerId); if (doigts.size === 1) bouge = 0; else bouge = 99; ecart = 0; });
  toile.addEventListener('pointermove', e => {
    const a = doigts.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse') toile.style.cursor = viser(e) ? 'pointer' : ''; return; }
    const dx = e.clientX - a.clientX, dy = e.clientY - a.clientY; doigts.set(e.pointerId, e);
    if (doigts.size === 2) { const [p, q] = [...doigts.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (ecart) zoom = Math.max(.5, Math.min(3, zoom * d / ecart)); ecart = d; return; }
    bouge += Math.abs(dx) + Math.abs(dy); if (bouge > 5) { tourner(dx, dy); vx = dx; vy = dy; }
  });
  const fin = e => { const clic = e.type === 'pointerup' && doigts.size === 1 && bouge <= 5; doigts.delete(e.pointerId); ecart = 0; if (!clic) return;
    const g = viser(e); if (!g) return; if (g.userData.reserve !== undefined) { depart = mol.worldToLocal(g.position.clone()); surAjout(g.userData.s); depart = null; } else if (!fixe) surRetrait(atomes.indexOf(g)); };
  toile.addEventListener('pointerup', fin); toile.addEventListener('pointercancel', fin);
  toile.addEventListener('wheel', e => { if (!e.ctrlKey && !e.altKey && document.activeElement !== toile && !e.shiftKey && Math.abs(e.deltaY) > 0 && !dedans) return; e.preventDefault(); zoom = Math.max(.5, Math.min(3, zoom * Math.exp(-e.deltaY * .0012))); }, { passive: false });
  let dedans = false; toile.addEventListener('pointerdown', () => dedans = true); addEventListener('pointerdown', e => { if (e.target !== toile) dedans = false; });

  // ---------- Boucle ----------
  let visible = true, t0 = 0, T = 0; const vue = new IntersectionObserver(x => visible = x[0].isIntersecting); vue.observe(toile);
  const obsT = new ResizeObserver(taille); obsT.observe(toile);
  function boucle(t) {
    requestAnimationFrame(boucle); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!visible || document.hidden) return;
    const vif = !calme.matches; if (vif) T += dt;
    if (anim < 1) { anim = Math.min(1, anim + dt / .9); image(anim); }
    if (!doigts.size) { if (Math.abs(vx) + Math.abs(vy) > .05) { tourner(vx, vy); vx *= .94; vy *= .94; } else if (vif) tourner(dt * 32, 0); }
    ech += (cible * zoom - ech) * (vif ? Math.min(1, dt * 5) : 1); mol.scale.setScalar(ech); mol.position.x = 0;
    // le symbole est à plat face à l'écran : on l'avance assez pour qu'il ne coupe pas la bille, même au bord de l'image
    const arriere = cam.getWorldDirection(V(0, 0, 0)).negate(), devant = (l, d, ax, r) => { l.position.copy(d); l.position.setLength(r / Math.max(.5, l.position.dot(ax) / l.position.length())); };
    flot.forEach(g => { const u = g.userData; g.position.set(u.x + Math.sin(T * .7 + u.ph) * .12, u.y + Math.sin(T + u.ph * 2) * .18, 0); devant(u.l, cam.position.clone().sub(g.position), arriere, u.r * 1.05); });
    deco.children.forEach((m, i) => m.position.y = m.userData.y + Math.sin(T * .3 + i) * .8);
    placerElectrons(dt);
    if (couches) couches.children.forEach(g => g.rotation.z = T * g.userData.v);
    mol.updateMatrixWorld(); const oeil = mol.worldToLocal(cam.position.clone());
    const axe = arriere.applyQuaternion(mol.quaternion.clone().invert());
    [...atomes, ...partants].forEach(g => { g.userData.l.visible = voirNoms; devant(g.userData.l, oeil.clone().sub(g.position), axe, g.userData.r * 1.04); });
    rendu.render(sc, cam);
  }
  requestAnimationFrame(boucle);
  document.fonts?.load('700 60px Rubik').then(() => { for (const s in texs) { const c = texs[s].image, x = c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillText(s, 64, 69); texs[s].needsUpdate = true; } });
  return { montrer, choisir, electrons, etiquettes: v => voirNoms = v, reserve: v => { reserve = v; deco.visible = v; flot.forEach(g => g.visible = v); cadrer(); }, quand: (a, r) => { surAjout = a; surRetrait = r; } };
})();
