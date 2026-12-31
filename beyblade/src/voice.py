"""Narration -> per-line wavs + src/timeline.js. Usage: voice.py <workdir>  (needs pico2wave, ffmpeg)
To use a human voice, put your recordings in beyblade/voice/00.wav, 01.wav ... (one per line, script order)."""
import json, os, subprocess, sys, wave
W = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__))
os.makedirs(W, exist_ok=True)
S = json.load(open(H + '/script.json')); own = H + '/../voice'
t, k, scenes = 0.0, 0, []
for s in S:
    sc = {'id': s['id'], 'start': round(t, 3), 'lines': []}
    t += 0.25 if s['id'] == 'hook' else 0.5
    for l in s['lines']:
        raw, out = f'{W}/raw.wav', f'{W}/{k:02d}.wav'
        mine = f'{own}/{k:02d}.wav'
        if os.path.exists(mine): raw = mine; fx = ''
        else:
            subprocess.run(['pico2wave', '-l', 'en-US', '-w', raw, f'<speed level="118"><pitch level="88">{l["say"]}</pitch></speed>'], check=True)
            fx = 'equalizer=f=180:t=q:w=1:g=3,equalizer=f=3200:t=q:w=1:g=3,'
        trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', trim + fx + 'acompressor=threshold=-20dB:ratio=3:makeup=2', '-ar', '44100', '-ac', '1', out], check=True)
        w = wave.open(out); d = w.getnframes() / w.getframerate()
        sc['lines'].append({'t': round(t, 3), 'd': round(d, 3), 'cap': l['cap']})
        t += d + 0.38; k += 1
    t += 3.2 if s['id'] == 'outro' else 0.3
    sc['end'] = round(t, 3); scenes.append(sc)
open(H + '/timeline.js', 'w').write('window.TL=' + json.dumps({'total': round(t, 3), 'scenes': scenes}, indent=1) + ';\n')
print('total', t)
