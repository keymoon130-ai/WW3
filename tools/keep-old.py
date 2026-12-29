"""Keep one earlier build beside the game, whole, so old missions can be played as they were.
   python tools/keep-old.py [commit]      -> dist/before-remake.html (opened from the mission list in admin mode)
Media are shared with the current game. Its records are kept under their own names, so neither game touches the other's."""
import os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rev = sys.argv[1] if len(sys.argv) > 1 else 'cffcea8'  # the last build before the new 「0시」
s = subprocess.run(['git', 'show', rev + ':dist/WW3.html'], cwd=root, capture_output=True, check=True).stdout.decode('utf-8').replace('\r\n', '\n')

def once(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a)
    s = s.replace(a, b)

once('<title>WW3</title>', '<title>WW3 · 리메이크 전</title>')
n = s.count('localStorage.getItem(') + s.count('localStorage.setItem(')
assert n == 4, n
s = s.replace('localStorage.getItem(', 'OLDLS.getItem(').replace('localStorage.setItem(', 'OLDLS.setItem(')
# settings and the workshop's values are read from the current game until they are changed here; progress is not
shim = """<script>window.OLDLS = { getItem(k) { const v = localStorage.getItem('old1_' + k); return v == null && (k === 'tumen_set' || k === 'ww3_art') ? localStorage.getItem(k) : v; }, setItem(k, v) { localStorage.setItem('old1_' + k, v); } };</script>
<style>.old-back{position:absolute;right:6rem;top:3rem;z-index:5;color:#f0b43c;font-size:1.2rem;font-weight:700;text-decoration:none;border:1px solid rgba(240,180,60,.5);padding:.7rem 1.2rem}.old-back:hover{background:rgba(240,180,60,.16)}</style>
"""
once('<title>WW3 · 리메이크 전</title>', '<title>WW3 · 리메이크 전</title>\n' + shim)
for k in ('<section id="menu" class="screen">', '<section id="campaign" class="screen page" hidden>'):
    once(k, k + '\n  <a class="old-back" href="index.html">리메이크 전 버전 · 지금 게임으로 돌아가기</a>')
once('window.__T.tickFn = tick;', 'G.admin = true; buildCampaignList(); window.__T.tickFn = tick;')
open(os.path.join(root, 'dist', 'before-remake.html'), 'w', encoding='utf-8', newline='\n').write(s)
print('dist/before-remake.html', rev, len(s.encode('utf-8')))
