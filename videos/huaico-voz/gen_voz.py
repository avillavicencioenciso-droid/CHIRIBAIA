"""Reemplaza la narración de los videos del huaico por la voz de Raymi (ElevenLabs, Eric).
Uso:  python3 gen_voz.py <video1.mp4> <video2.mp4>
La clave la añade el proxy del entorno (secreto de red); si se define ELEVENLABS_API_KEY, se usa esa.
La voz original venía mezclada con lluvia: la lluvia se reconstruye desde el piso de ruido del audio original."""
import os, sys, json, base64, hashlib, subprocess, urllib.request, wave
import numpy as np
VIDEOS = [os.path.abspath(p) for p in sys.argv[1:3]]
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('cache', exist_ok=True); os.makedirs('salida', exist_ok=True)
SR = 44100; VOICE = 'cjVigY5qzO86Huf0OWal'; G = json.load(open('guion.json'))

def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def tts(text, prev, nxt, speed):
    body = {'text': text, 'model_id': 'eleven_multilingual_v2', 'previous_text': prev, 'next_text': nxt,
            'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'style': 0.15, 'use_speaker_boost': True, 'speed': speed}}
    body = {k: v for k, v in body.items() if v is not None}
    p = 'cache/' + hashlib.sha1(json.dumps(body).encode()).hexdigest()[:16] + '.mp3'
    if not os.path.exists(p):
        h = {'content-type': 'application/json'}
        if os.environ.get('ELEVENLABS_API_KEY'): h['xi-api-key'] = os.environ['ELEVENLABS_API_KEY']
        rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128', json.dumps(body).encode(), h)
        open(p, 'wb').write(urllib.request.urlopen(rq, timeout=120).read())
    return decode(p)

def trim(x):
    i = np.flatnonzero(np.abs(x) > 0.01); return x[max(0, i[0] - 400):i[-1] + 2000]

def rain(x, N=2048, hop=512):
    """Ruido de fondo del original (mínimos por frecuencia en ±1,2 s), resintetizado con fase aleatoria."""
    win = np.hanning(N); pad = np.pad(x, (N, N))
    P = np.array([np.abs(np.fft.rfft(pad[s:s + N] * win)) ** 2 for s in range(0, len(pad) - N, hop)])
    R = int(1.2 * SR / hop)
    floor = np.array([np.percentile(P[max(0, i - R):i + R], 8, axis=0) for i in range(len(P))]) / 0.083
    floor = np.minimum(floor, P)  # no inventar ruido donde había silencio
    k = np.ones(9) / 9
    floor = np.apply_along_axis(lambda c: np.convolve(c, k, 'same'), 0, floor)
    rng = np.random.default_rng(3); out = np.zeros(len(pad))
    for i, s in enumerate(range(0, len(pad) - N, hop)):
        out[s:s + N] += np.fft.irfft(np.sqrt(floor[i]) * np.exp(2j * np.pi * rng.random(floor.shape[1])), N) * win
    return (out / np.sqrt(np.sum(win ** 2) / hop))[N:N + len(x)]

for v, path in enumerate(VIDEOS, 1):
    old = decode(path); lines = G[f'video{v}']; mix = np.zeros(len(old)); voz = np.zeros(len(old)); end_prev = 0
    for i, (t, text) in enumerate(lines):
        slot = (lines[i + 1][0] - 0.25 if i + 1 < len(lines) else len(old) / SR - 0.3) - t
        prev = lines[i - 1][1] if i else None; nxt = lines[i + 1][1] if i + 1 < len(lines) else None
        speed = 1.1; a = trim(tts(text, prev, nxt, speed))
        if len(a) / SR > slot: speed = 1.2; a = trim(tts(text, prev, nxt, speed))
        d = len(a) / SR
        print(f'video{v} frase {i + 1:2d}: {d:5.2f}s de {slot:5.2f}s  vel {speed}' + ('  NO CABE' if d > slot else ''))
        j = int(t * SR); e = min(len(voz), j + len(a)); voz[j:e] += a[:e - j]
    # mismo volumen que la narración original
    rms = lambda s: np.sqrt(np.mean(s[np.abs(s) > np.percentile(np.abs(s), 70)] ** 2))
    bg = rain(old); voz *= min(rms(old) / rms(voz), 0.97 / np.abs(voz).max())
    mix = np.clip(voz + bg, -1, 1)
    w = f'cache/mix{v}.wav'
    with wave.open(w, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype('<i2').tobytes())
    out = f'salida/video{v}-voz-raymi.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', str(SR), '-ac', '2', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], check=True)
    print('->', out)
