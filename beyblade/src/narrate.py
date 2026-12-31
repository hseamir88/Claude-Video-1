"""Natural narration with Kokoro-82M (Apache-2.0) -> beyblade/voice/NN.wav, which voice.py then uses.
Usage: narrate.py <dir with kokoro.onnx, <voice>.bin, tok.json> [voice=am_michael] [speed=1.08]
Files: huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX (onnx/model.onnx, voices/, tokenizer.json). pip: kokoro-onnx"""
import json, os, sys, wave
import numpy as np, onnxruntime as ort
from kokoro_onnx.tokenizer import Tokenizer
D=sys.argv[1]; V=sys.argv[2] if len(sys.argv)>2 else 'am_michael'; SP=float(sys.argv[3]) if len(sys.argv)>3 else 1.08
H=os.path.dirname(os.path.abspath(__file__)); O=H+'/../voice'; os.makedirs(O,exist_ok=True)
vocab=json.load(open(D+'/tok.json'))['model']['vocab']; st=np.fromfile(f'{D}/{V}.bin',np.float32).reshape(-1,1,256)
s=ort.InferenceSession(D+'/kokoro.onnx'); tk=Tokenizer()
lines=[l['say'] for c in json.load(open(H+'/script.json')) for l in c['lines']]
for k,x in enumerate(lines):
    x=x.replace('Bay blade','Bayblade'); ph=tk.phonemize(x,'en-us'); ids=[vocab[c] for c in ph if c in vocab]
    a=s.run(None,{'input_ids':np.array([[0]+ids+[0]],np.int64),'style':st[len(ids)],'speed':np.array([SP],np.float32)})[0].squeeze()
    w=wave.open(f'{O}/{k:02d}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())
    print(k,round(len(a)/24000,2),ph)
