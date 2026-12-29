"""Earlier builds kept whole beside the game, for the exhibition (src/game/11c-versions.js).
   python tools/keep-old.py      writes them all into dist/ again
Each keeps its records under its own name, shares media/ with the game, starts the mission named in its address (#m=m2) and leads back.
To add one: a line in BUILDS, and !dist/<name>.html in .gitignore."""
import os, subprocess
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# file in dist/, where it comes from (a commit, or a file in tools/old/), prefix of its records, what it is called
BUILDS = [
    ('old-demo', 'ww3-2026-11-03.html', 'old0_', '데모 · 11월 3일'),
    ('old-1223', 'b31aa0e', 'old2_', '이전 버전 · 12월 23일'),
    ('before-remake', 'cffcea8', 'old1_', '이전 버전 · 12월 28일'),
]
HEAD = """<script>window.OLDLS = { getItem(k) { const v = localStorage.getItem('%s' + k); return v == null && k === 'tumen_set' ? localStorage.getItem(k) : v; }, setItem(k, v) { localStorage.setItem('%s' + k, v); } };</script>
<style>#oldBar{position:fixed;right:24px;top:20px;z-index:9000;color:#f0b43c;background:rgba(8,10,9,.72);font:700 15px sans-serif;text-decoration:none;border:1px solid rgba(240,180,60,.55);padding:10px 16px}#oldBar:hover{background:#3a2c10}#oldBar[hidden],#oldGo[hidden]{display:none}
#oldGo{position:fixed;inset:0;z-index:9001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#070908;color:#f1eee4;font-family:'Noto Sans KR',sans-serif}#oldGo b{font-size:44px;font-weight:500}#oldGo span{color:#f0b43c;font-weight:700}#oldGo button{margin-top:14px;font:700 19px 'Noto Sans KR',sans-serif;background:#f0b43c;color:#14110a;border:0;padding:15px 38px;cursor:pointer}</style>
"""
TAIL = """<a id="oldBar" href="index.html">%s · 지금 게임으로 돌아가기</a><div id="oldGo" hidden><span>%s</span><b></b><button>시작</button></div>
<script>(() => { const id = (/^#m=(\\w+)/.exec(location.hash) || [])[1], bar = document.getElementById('oldBar'), go = document.getElementById('oldGo'); go.hidden = !id;
  bar.onclick = () => { try { sessionStorage.setItem('ww3_ver', id || '-'); } catch (e) {} };
  const T = setInterval(() => { const t = window.__T; if (!t) return; clearInterval(T); try { if (sessionStorage.getItem('ww3_adm')) t.ev("G.admin = true; if (typeof buildCampaignList === 'function') buildCampaignList(); 0"); } catch (e) {}
    setInterval(() => { bar.hidden = t.G.mode !== 'menu' && !t.G.paused && t.G.mode !== 'done'; }, 250); if (!id) return;
    const i = t.MISSIONS.findIndex((m) => m.id === id); if (i < 0) { go.hidden = true; return; } go.querySelector('b').textContent = t.MISSIONS[i].title; go.querySelector('button').onclick = () => { go.hidden = true; t.startMission(i, 0); }; }, 100); })();</script>
"""
for name, src, pre, label in BUILDS:
    if src.endswith('.html'): s = open(os.path.join(root, 'tools', 'old', src), encoding='utf-8').read()
    else: s = subprocess.run(['git', 'show', src + ':dist/WW3.html'], cwd=root, capture_output=True, check=True).stdout.decode('utf-8')
    s = s.replace('\r\n', '\n'); n = s.count('localStorage.getItem(') + s.count('localStorage.setItem('); assert n == 4 and s.count('<title>WW3</title>') == 1, (name, n)
    s = s.replace('localStorage.getItem(', 'OLDLS.getItem(').replace('localStorage.setItem(', 'OLDLS.setItem(')
    s = s.replace('<title>WW3</title>', '<title>WW3 · ' + label + '</title>\n' + HEAD % (pre, pre))
    k = s.rfind('</body>'); t = TAIL % (label, label); s = s[:k] + t + s[k:] if k >= 0 else s + t
    open(os.path.join(root, 'dist', name + '.html'), 'w', encoding='utf-8', newline='\n').write(s); print(name, len(s.encode()))
