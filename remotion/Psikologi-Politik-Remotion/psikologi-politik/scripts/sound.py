"""Musik latar sintetis (tanpa hak cipta) mengikuti cue di public/cues.json.
Hasil: public/audio/bed.mp3 (stereo, -16 LUFS). Jalankan: npm run audio
Butuh: python3, numpy, ffmpeg.
"""
import json, subprocess, wave
import numpy as np

SR = 44100
TOTAL = 150.0
n = int(SR * TOTAL)
t = np.arange(n) / SR
cues = json.load(open('public/cues.json'))
act = {a['id']: a for a in cues}

def env(a, b, fi=0.5, fo=0.5):
    e = np.zeros(n)
    i0, i1 = int(a * SR), int(b * SR)
    seg = np.ones(i1 - i0)
    fi_n, fo_n = int(fi * SR), int(fo * SR)
    if fi_n: seg[:fi_n] = np.linspace(0, 1, fi_n)
    if fo_n: seg[-fo_n:] = np.minimum(seg[-fo_n:], np.linspace(1, 0, fo_n))
    e[i0:i1] = seg
    return e

def tone(f, detune=0.0, harm=(1, .5, .25)):
    s = np.zeros(n)
    for k, g in enumerate(harm, 1):
        s += g * np.sin(2 * np.pi * f * k * (1 + detune) * t)
    return s

def note_hz(m): return 440.0 * 2 ** ((m - 69) / 12)

# --- pad akor minor A: Am, F, C, G, Dm bergantian tiap 8 detik ---
CH = [(57, 60, 64), (53, 57, 60), (48, 55, 64), (55, 59, 62), (50, 57, 62)]
pad = np.zeros(n)
seg_len = 8.0
for i in range(int(np.ceil(TOTAL / seg_len))):
    a, b = i * seg_len, min(TOTAL, (i + 1) * seg_len + 1.0)
    e = env(a, b, 1.5, 1.5)
    ch = CH[i % len(CH)]
    s = sum(tone(note_hz(m), 0.002, (1, .3)) + tone(note_hz(m), -0.002, (1, .3)) for m in ch)
    pad += s * e
pad *= 0.045 * (0.85 + 0.15 * np.sin(2 * np.pi * t / 9))
drone = tone(note_hz(33), 0, (1, .4, .2)) * 0.09

# gain makro per act (ketegangan naik, turun di akhir)
gain = np.interp(t, [0, 22, 54, 88, 88.0, 118, 125, 147, 150], [0.55, 0.7, 0.85, 1.0, 1.0, 0.9, 0.5, 0.35, 0.0])

# --- act 4: musik turun hampir senyap sebelum "Padahal", kembali pelan setelah impact ---
a4 = act['act04']
c4, c5 = a4['cues'][4], a4['cues'][5]
duck_s = c4['gStart'] + (c4['gEnd'] - c4['gStart']) * 0.55
duck_e = c5['gStart']
imp = c5['gEnd']
g_duck = np.ones(n)
g_duck *= np.interp(t, [duck_s - 0.3, duck_s + 0.5, duck_e, imp, imp + 3.5], [1, 0.05, 0.05, 1.0, 0.55])
g_duck = np.where(t < duck_s - 0.3, 1.0, g_duck)
g_duck = np.where(t > imp + 3.5, np.interp(t, [imp + 3.5, imp + 8], [0.55, 1.0]), g_duck)

bed = (pad + drone) * gain * g_duck

# --- bass / impact ---
def impact(at, f0=60, dur=1.8, amp=0.8):
    i = int(at * SR)
    L = int(dur * SR)
    if i + L > n: L = n - i
    tt = np.arange(L) / SR
    f = f0 * np.exp(-tt * 1.6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.2)
    s += 0.25 * np.random.default_rng(7).standard_normal(L) * np.exp(-tt * 9)
    out = np.zeros(n); out[i:i + L] = s * amp
    return out

fx = np.zeros(n)
a1 = act['act01']
fx += impact(a1['cues'][2]['gEnd'] - 0.25, 55, 1.6, 0.55)   # "ancaman"
fx += impact(imp, 48, 2.6, 0.95)                             # "pembenaran"

# whoosh saat kelompok terpisah (act 2)
def whoosh(at, dur=2.2, amp=0.25):
    i, L = int(at * SR), int(dur * SR)
    rng = np.random.default_rng(3)
    x = rng.standard_normal(L)
    k = np.ones(40) / 40
    x = np.convolve(x, k, 'same') - np.convolve(x, np.ones(400) / 400, 'same')
    e = np.sin(np.linspace(0, np.pi, L)) ** 2
    out = np.zeros(n); out[i:i + L] = x * e * amp * 6
    return out
fx += whoosh(act['act02']['cues'][3]['gStart'])

# whip pan Act3 -> Act4
fx += whoosh(act['act04']['start'] - 0.9, 1.2, 0.2)

# detak jantung halus (act 3), tempo 60 -> 82 bpm
def thump(at, amp):
    i = int(at * SR); L = int(0.25 * SR)
    if i + L > n: return np.zeros(n)
    tt = np.arange(L) / SR
    s = np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 22) * amp
    out = np.zeros(n); out[i:i + L] = s
    return out
a3 = act['act03']
tt_ = a3['start'] + 0.5
while tt_ < a3['end'] - 1:
    prog = (tt_ - a3['start']) / (a3['end'] - a3['start'])
    bpm = 60 + 22 * prog
    fx += thump(tt_, 0.22) + thump(tt_ + 0.22, 0.14)
    tt_ += 60.0 / bpm

# piano pluck sederhana (act 5): pola Am - F - C - G, bass dikurangi
def pluck(at, m, amp=0.12, dur=3.0):
    i = int(at * SR); L = min(int(dur * SR), n - i)
    if L <= 0: return np.zeros(n)
    tt = np.arange(L) / SR
    f = note_hz(m)
    s = (np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * 2 * f * tt) + .15 * np.sin(2 * np.pi * 3 * f * tt)) * np.exp(-tt * 1.4)
    out = np.zeros(n); out[i:i + L] = s * amp
    return out
a5 = act['act05']
pat = [[69, 72, 76], [65, 69, 72], [60, 64, 67], [67, 71, 74]]
tpos = a5['start'] + 1.0
k = 0
while tpos < a5['end'] - 2:
    for j, m in enumerate(pat[k % 4]):
        fx += pluck(tpos + j * 0.5, m + 0, 0.11)
    tpos += 4.0; k += 1

# fade-out lembut di akhir narasi
tail = np.interp(t, [0, a5['end'] - 4, a5['end'] + 0.5, 150], [1, 1, 0.15, 0.0])
mix = (bed + fx) * tail
mix /= max(1e-9, np.abs(mix).max()) * 1.05

# stereo sederhana (lebar tipis)
L = mix + 0.15 * np.roll(mix, 700)
R = mix + 0.15 * np.roll(mix, -700)
st = np.stack([L, R], 1)
st /= np.abs(st).max() * 1.05
pcm = (st * 32767).astype(np.int16)
with wave.open('/tmp/bed.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bed.wav', '-af', 'loudnorm=I=-16:TP=-1.5',
                '-c:a', 'libmp3lame', '-b:a', '160k', 'public/audio/bed.mp3'], check=True)
print('public/audio/bed.mp3')
