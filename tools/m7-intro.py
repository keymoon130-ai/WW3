"""The emergency broadcast before 「남쪽으로」: colour bars, a title, one line of text crawling by, a two-tone alert.
Everything is drawn and synthesised here (look: docs/mission-refs/intro-final.png). python -X utf8 tools/m7-intro.py -> src/media/m7-broadcast.mp4"""
import os, subprocess, tempfile, wave
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import numpy as np
rng = np.random.default_rng(3); W, H, FPS, LEN = 1920, 1080, 30, 32.0; OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'media', 'm7-broadcast.mp4')
CRAWL = '종로구 주민 여러분, 가능한 빨리 가까운 지하철역으로 이동하십시오. 대피소 반입 가능 물품은 1인당 10kg로 제한됩니다. 신분증과 얼굴이 나온 사진을 지참하십시오.  //  비상 대피 진행중  //  독립문, 광화문 옆 버스 정류소에서 20분마다 대피 셔틀이 운행됩니다.  //  비상 대피 진행중  //  총격에 놀라지 마시고 침착하십시오.'
def text(T, sc, sx=1.0):
    f = ImageFont.truetype('C:/Windows/Fonts/gulim.ttc', 16, index=3); im = Image.new('L', (int(f.getlength(T)) + 8, 24), 0); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((2, 3), T, font=f, fill=255)
    im = ImageChops.lighter(im, ImageChops.offset(im, 1, 0)); im = im.crop(im.getbbox()); return im.resize((int(im.width * sc * sx), im.height * sc), Image.NEAREST)
def soft(t, pad=4):
    a = Image.new('L', (t.width + pad * 2, t.height + pad * 2), 0); a.paste(t, (pad, pad)); return np.asarray(a.filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
def ink(g, a, x, y):  # a mask laid on the picture, its red and blue a pixel apart
    h, w = a.shape
    for ch, o in ((0, 1), (1, 0), (2, -1)):
        x0, x1 = max(0, x + o), min(W, x + o + w)
        if x1 <= x0: continue
        m = a[:, x0 - x - o:x1 - x - o]; s = g[y:y + h, x0:x1, ch]; s *= 1 - m; s += [228, 226, 214][ch] * m
bars = [(128,128,128),(122,113,0),(0,108,122),(0,100,0),(128,18,124),(130,14,0),(0,0,122)]; low = [(0,0,122),(14,14,14),(128,18,124),(14,14,14),(0,108,122),(14,14,14),(128,128,128)]
im = Image.new('RGB', (W, H), (6, 6, 6)); d = ImageDraw.Draw(im)
for k in range(7): d.rectangle([k*W//7, 0, (k+1)*W//7, 690], fill=bars[k]); d.rectangle([k*W//7, 690, (k+1)*W//7, 770], fill=low[k])
d.rectangle([0, 770, W, H], fill=(6, 6, 6))
for k in range(8): d.rectangle([k*140, 900, (k+1)*140, 1000], fill=(18 + k*17,) * 3)
d.rectangle([0, 772, W, 780], fill=(140, 140, 128)); d.rectangle([0, 781, W, 880], fill=(8, 8, 8)); d.rectangle([0, 881, W, 889], fill=(140, 140, 128))
t = text('긴급 재난 방송', 8, 1.25); x = (W - t.width) // 2; d.rectangle([x - 60, 300, x + t.width + 60, 370 + t.height], fill=(8, 8, 8))
base = np.asarray(im).astype(np.float32).copy(); ink(base, soft(t), x - 4, 331)
line = soft(text(CRAWL, 4)); ly = 831 - line.shape[0] // 2; N = int(LEN * FPS); step = round((line.shape[1] + W) / (N - 12)); print('crawl', line.shape[1], 'px,', step * FPS, 'px/s')
vig = ((.12 + .88 * np.clip(np.minimum(np.arange(H) / 170, (H - np.arange(H)) / 110), 0, 1)) * np.where(np.arange(H) % 4 == 0, .92, 1)).astype(np.float32)[:, None, None]
grain = [rng.normal(0, 2, (H + 64, W, 1)).astype(np.float32) for _ in range(4)]
last = (line.shape[1] - line.shape[1] * .115 + W * .4) / step / FPS  # when the last sentence comes on
slips = {7.4: (.1, 14, 210, 340), 16.9: (.1, -22, 420, 610), 23.2: (.1, 9, 90, 180)}; print('last sentence', round(last, 1))
# --- the sound: two notes swapped as fast as data, long x3, short x3, then nothing for four seconds
SR = 48000; n = int((LEN + .6) * SR); tt = np.arange(n) / SR; s = np.zeros(n)
# same wave as the American broadcast alert (user, 2026-12-30): pure sines, 1562.5 / 2083.3 Hz, 520.83 bits a second, the phase never broken; each burst
# opens with sixteen bytes of 0xAB, then letters, low bit first. The letters are picked at random, so it is no real message and no receiver answers to it
BIT = 520.8333
def burst(at, nb):
    by = [0xAB] * 16 + [int(rng.integers(0x30, 0x5B)) for _ in range(nb)]; bits = np.array([b >> k & 1 for b in by for k in range(8)]); m = int(len(bits) / BIT * SR)
    f = np.where(bits[np.minimum((np.arange(m) / SR * BIT).astype(int), len(bits) - 1)], 2083.3333, 1562.5); a = int(at * SR); s[a:a + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * .5
for g0 in (.25, .25 + 15.91):
    for k in range(3): burst(g0 + k * 2.78, 100)
    for k in range(3): burst(g0 + 8.69 + k * 1.34, 7)
hiss = rng.normal(0, 1, n); hiss = np.convolve(hiss, np.ones(5) / 5, 'same'); s = s + hiss * .004
s = s * .3; cut = int((LEN - .12) * SR); s[cut:] = 0
wav = os.path.join(tempfile.mkdtemp(), 'a.wav')
with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(s, -1, 1) * 32767).astype('<i2').tobytes())
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-shortest', OUT], stdin=subprocess.PIPE)
stripb = base[781:881].copy()
for i in range(N):
    g = base.copy(); ink(g, line, W - i * step, ly); tm = i / FPS
    for t0, (dur, dx, y0, y1) in slips.items():
        if t0 <= tm < t0 + dur: g[y0:y1] = np.roll(g[y0:y1], dx, 1); g[y1:y1 + 5] *= 1.5
    g *= vig * (1 + .012 * np.sin(tm * 2.1) + .008 * np.sin(tm * 17)); g += grain[i % 4][(i * 13) % 64:][:H]
    if tm > LEN - .12: g *= 0
    ff.stdin.write(g.clip(0, 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print(os.path.getsize(OUT) // 1024, 'KB')
