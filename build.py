import os, re, json
d = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(d, 'src')
# src/manifest.txt lists every source file in load order (engine → entities → models → world → game → missions → boot)
order = [l.strip() for l in open(os.path.join(src, 'manifest.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
missing = [f for f in order if not os.path.exists(os.path.join(src, f))]
if missing: raise SystemExit('missing source files: ' + ', '.join(missing))
listed = set(order)
stray = [os.path.relpath(os.path.join(r, f), src).replace(os.sep, '/') for r, _, fs in os.walk(src) for f in fs if f.endswith('.js') and os.path.relpath(os.path.join(r, f), src).replace(os.sep, '/') not in listed]
if stray: print('warning: .js files not in manifest.txt (not built):', ', '.join(sorted(stray)))
js = '\n'.join(open(os.path.join(src, f), encoding='utf-8').read() for f in order)
# three.js addons (post-processing, rounded boxes) inlined: each file becomes an IIFE whose exports land in module scope
ADD = ['shaders/CopyShader.js', 'postprocessing/Pass.js', 'postprocessing/ShaderPass.js', 'postprocessing/MaskPass.js', 'postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js',
       'shaders/GTAOShader.js', 'shaders/PoissonDenoiseShader.js', 'math/SimplexNoise.js', 'postprocessing/GTAOPass.js', 'shaders/LuminosityHighPassShader.js', 'postprocessing/UnrealBloomPass.js',
       'shaders/OutputShader.js', 'postprocessing/OutputPass.js', 'shaders/FXAAShader.js', 'geometries/RoundedBoxGeometry.js']
jsm = os.path.join(d, 'node_modules', 'three', 'examples', 'jsm')
def addon(rel):
    t = open(os.path.join(jsm, rel), encoding='utf-8').read()
    names = []
    for m in re.finditer(r'^export\s*\{([^}]*)\};?\s*$', t, re.M): names += [n.strip() for n in m.group(1).split(',') if n.strip()]
    t = re.sub(r'^export\s*\{[^}]*\};?\s*$', '', t, flags=re.M)
    for m in re.finditer(r'^export\s+(?:const|class|function|let)\s+(\w+)', t, re.M): names.append(m.group(1))
    t = re.sub(r'^export\s+(?=(const|class|function|let)\s)', '', t, flags=re.M)
    def imp(m):
        what, frm = m.group(1), m.group(2)
        return ('const {' + what + '} = THREE;') if frm == 'three' else ''
    t = re.sub(r'^import\s*\{([^}]*)\}\s*from\s*[\'"]([^\'"]+)[\'"];?', imp, t, flags=re.M | re.S)
    return 'const { %s } = (() => {\n%s\nreturn { %s };\n})();\n' % (', '.join(names), t, ', '.join(names))
# model loaders (GLB + meshopt + KTX2): each file's exports go into __AD[path] and its relative imports read from there, so the
# helpers (BufferGeometryUtils, ktx-parse's one-letter names) never reach module scope; only the names in LOADER_OUT do
LOADERS = ['utils/BufferGeometryUtils.js', 'loaders/GLTFLoader.js', 'libs/meshopt_decoder.module.js', 'utils/WorkerPool.js', 'libs/ktx-parse.module.js', 'libs/zstddec.module.js', 'loaders/KTX2Loader.js']
LOADER_OUT = {'loaders/GLTFLoader.js': ['GLTFLoader'], 'libs/meshopt_decoder.module.js': ['MeshoptDecoder'], 'loaders/KTX2Loader.js': ['KTX2Loader']}
def loader(rel):
    t = open(os.path.join(jsm, rel), encoding='utf-8').read()
    pairs = []  # (exported name, local name)
    def ex(m):
        for n in m.group(1).split(','):
            n = n.strip()
            if not n: continue
            a, _, b = n.partition(' as '); pairs.append(((b or a).strip(), a.strip()))
        return ''
    t = re.sub(r'export\s*\{([^}]*)\};?', ex, t)
    for m in re.finditer(r'^export\s+(?:const|class|function|let)\s+(\w+)', t, re.M): pairs.append((m.group(1), m.group(1)))
    t = re.sub(r'^export\s+(?=(const|class|function|let)\s)', '', t, flags=re.M)
    def imp(m):
        what, frm = m.group(1), m.group(2)
        if frm == 'three': return 'const {' + what + '} = THREE;'
        return 'const {' + what + '} = __AD[%r];' % os.path.normpath(os.path.join(os.path.dirname(rel), frm)).replace(os.sep, '/')
    t = re.sub(r'^import\s*\{([^}]*)\}\s*from\s*[\'"]([^\'"]+)[\'"];?', imp, t, flags=re.M | re.S)
    out = '__AD[%r] = (() => {\n%s\nreturn { %s };\n})();\n' % (rel, t, ', '.join('%s: %s' % p for p in pairs))
    if rel in LOADER_OUT: out += 'const { %s } = __AD[%r];\n' % (', '.join(LOADER_OUT[rel]), rel)
    return out
addons = '\n'.join(addon(r) for r in ADD) + '\nconst __AD = {};\n' + '\n'.join(loader(r) for r in LOADERS)
nl = js.index('\n')
js = js[:nl + 1] + addons + js[nl + 1:]
# syntax check before writing anything: a stray comment or bracket would otherwise ship a game that never starts
import subprocess, tempfile, shutil
if shutil.which('node'):
    with tempfile.NamedTemporaryFile('w', suffix='.mjs', delete=False, encoding='utf-8') as tf: tf.write(js); tmp = tf.name
    r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True); os.unlink(tmp)
    if r.returncode != 0:
        err = r.stderr.replace(tmp, 'WW3.js'); m = re.search(r'WW3\.js:(\d+)', err)
        if m:  # map the joined line back to its source file
            ln = int(m.group(1)) - addons.count('\n') - 1; acc = 0
            for f in order:
                n = open(os.path.join(src, f), encoding='utf-8').read().count('\n') + 1
                if acc + n >= ln: err += '\n→ src/%s:%d' % (f, ln - acc); break
                acc += n
        raise SystemExit('syntax error, nothing written:\n' + err)
else: print('warning: node not found, syntax check skipped')
shell = open(os.path.join(src, 'shell.html'), encoding='utf-8').read()
i = shell.index('<canvas id="game">')
head, body = shell[:i], shell[i:]
script = '<script type="module">\n' + js + '\n</script>\n'
os.makedirs(os.path.join(d, 'dist'), exist_ok=True)
# media (videos): the hosted build loads them from dist/media/, the artifact carries them inline (it cannot fetch files)
import shutil, base64
mdir = os.path.join(src, 'media'); media = sorted(os.listdir(mdir)) if os.path.isdir(mdir) else []
os.makedirs(os.path.join(d, 'dist', 'media'), exist_ok=True)
for f in media: shutil.copyfile(os.path.join(mdir, f), os.path.join(d, 'dist', 'media', f))
# models (src/assets/*.glb, already compressed by tools/assets.mjs): served from dist/assets/ under a content-hash name, cached a year
# (dist/_headers); the hosted page gets the name → URL table in window.__ASSETS. The artifact gets none and keeps the code models.
import hashlib
adir, aout = os.path.join(src, 'assets'), os.path.join(d, 'dist', 'assets')
if os.path.isdir(aout): shutil.rmtree(aout)
os.makedirs(aout)
amap = {}
for f in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
    if not f.endswith(('.glb', '.ktx2')): continue
    b = open(os.path.join(adir, f), 'rb').read(); n, e = os.path.splitext(f)
    if len(b) > 25 * 1024 * 1024: raise SystemExit('asset over the 25 MiB Cloudflare file limit: ' + f)
    h = n + '.' + hashlib.sha1(b).hexdigest()[:10] + e; open(os.path.join(aout, h), 'wb').write(b); amap[n] = 'assets/' + h
TVER = json.load(open(os.path.join(d, 'node_modules', 'three', 'package.json'), encoding='utf-8'))['version']
basis = os.path.join(aout, 'basis-' + TVER)  # the KTX2 transcoder, per three version (its name changes with the version, so it may be cached for good too)
shutil.copytree(os.path.join(jsm, 'libs', 'basis'), basis, ignore=shutil.ignore_patterns('*.md'))
open(os.path.join(d, 'dist', '_headers'), 'w', encoding='utf-8').write('/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n')
assets_js = '<script>window.__ASSETS = %s; window.__BASIS = "assets/basis-%s/";</script>\n' % (json.dumps(amap), TVER)
# the artifact has a 16 MB ceiling: videos first, then music, as many as fit (a track left out plays the built-in score there instead)
budget, picked = 15_400_000 - len(shell) - len(script), []
for f in sorted(media, key=lambda f: (not f.endswith('.mp4'), f)):
    n = (os.path.getsize(os.path.join(mdir, f)) * 4 + 2) // 3 + 64
    if n <= budget: picked.append(f); budget -= n
    else: print('artifact: left out', f, '(over the 16 MB limit; the hosted site has it)')
inline = '<script>window.__MEDIA = {' + ','.join('"%s":"data:%s;base64,%s"' % (f, {'.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4'}.get(os.path.splitext(f)[1].lower(), 'video/mp4'), base64.b64encode(open(os.path.join(mdir, f), 'rb').read()).decode()) for f in picked) + '};</script>\n'
# artifact version (skeleton supplied by host)
open(os.path.join(d, 'dist', 'artifact.html'), 'w', encoding='utf-8').write(shell + '\n' + inline + script)
# standalone single file
full = ('<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        + head + '</head>\n<body>\n' + body + '\n' + assets_js + script + '</body>\n</html>\n')
open(os.path.join(d, 'dist', 'WW3.html'), 'w', encoding='utf-8').write(full)
open(os.path.join(d, 'dist', 'index.html'), 'w', encoding='utf-8').write(full)  # the site root (Cloudflare serves index.html)
print(len(full), 'bytes', js.count('\n'), 'js lines')

# the graphics sample: same game, boots into the 한강대로 1:1 chooser
smp = '<script>window.__SAMPLE = 1;</script>\n'
open(os.path.join(d, 'dist', 'sample_artifact.html'), 'w', encoding='utf-8').write('<title>WW3 한강대로 샘플</title>\n' + shell + '\n' + smp + script)
open(os.path.join(d, 'dist', 'sample.html'), 'w', encoding='utf-8').write(full.replace('<script type="module">', smp + '<script type="module">', 1))
