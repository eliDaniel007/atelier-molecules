# python3 assembler.py three.module.min.js : réunit tout dans un seul fichier, à ouvrir directement dans un navigateur
import re, sys, pathlib
d = pathlib.Path(__file__).parent; h = (d / 'index.html').read_text()
lis = lambda p: pathlib.Path(p).read_text().replace('</script', '<\\/script')
# un fichier ouvert en local ne peut pas importer de module : on transforme les exports de three en objet THREE
def exports(m):
    return 'return {' + ','.join((lambda p: f'{p[-1]}:{p[0]}')(x.strip().split(' as ')) for x in m[1].split(',') if x.strip()) + '};'
three, n = re.subn(r'export\s*\{([^}]*)\};?', exports, lis(sys.argv[1])); assert n == 1
h = h.replace('<link rel="stylesheet" href="style.css">', '<style>' + lis(d / 'style.css') + '</style>')
h, n = re.subn(r'<script type="module">import .*?</script>', lambda m: '<script>window.THREE = (() => {"use strict";' + three + '})();</script>', h); assert n == 1
h = re.sub(r'<script defer src="([^"]+)"></script>', lambda m: '<script>' + lis(d / m[1]) + '</script>', h)
(d / 'atelier-molecules.html').write_text(h)
