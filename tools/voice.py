# Narrator: Kokoro 82M (Apache 2.0), voice bm_george, with a little stone-hall reverb.
import json,os,re,sys,numpy as np,sherpa_onnx as so,soundfile as sf
from scipy.signal import fftconvolve,resample_poly,butter,sosfilt
D='/home/claude/dl/kokoro-en-v0_19/'; S=json.load(open('/home/claude/make/scenes.json')); O='/home/claude/make/vo/'; os.makedirs(O,exist_ok=True)
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data'),num_threads=2)))
SAY=[('Veyrhal','Vayrahl'),('Brannoch','Brannock'),('Ysgrim','Izgrim'),('Aun ','Awn '),('Gorrum','Gorrum'),('Ixil','Ixill'),('Dreg ','Dregg '),('Sevrin','Sevrinn'),('Orm ','Orm '),('the Wend','the Wend'),('Tall Boi','Tall Boy'),('Aluminium','Alluminium')]
r=np.random.default_rng(3); sr=24000; t=np.arange(int(sr*1.6))/sr
ir=r.normal(size=t.size)*np.exp(-t*4.2); ir=sosfilt(butter(2,[250,3800],'band',fs=sr,output='sos'),ir); ir[:int(.022*sr)]=0; ir/=np.sqrt((ir**2).sum())
asr=so.OfflineRecognizer.from_whisper(encoder='/home/claude/dl/sherpa-onnx-whisper-base.en/base.en-encoder.int8.onnx',decoder='/home/claude/dl/sherpa-onnx-whisper-base.en/base.en-decoder.int8.onnx',tokens='/home/claude/dl/sherpa-onnx-whisper-base.en/base.en-tokens.txt',num_threads=2)
only=sys.argv[1:]; tot=0; meta={}
for k,ls in S.items():
  for i,l in enumerate(ls):
    if l['who']!='n' or (only and k not in only): continue
    x=l['text']
    for a,b in SAY: x=x.replace(a,b)
    a=tts.generate(x,sid=9,speed=.86); y=np.array(a.samples,np.float32); y=y/np.abs(y).max()*.8
    st=asr.create_stream(); st.accept_waveform(sr,y); asr.decode_stream(st); h=st.result.text.strip()
    y=np.concatenate([np.zeros(int(.12*sr)),y,np.zeros(int(1.0*sr))]); w=y*.86+fftconvolve(y,ir)[:y.size]*.2
    rms=np.sqrt(np.mean(w[np.abs(w)>.02]**2)); w=np.tanh(w*.17/rms*1.1)*.92
    sf.write(f'{O}{k}{i}.wav',w,sr); tot+=y.size/sr
    n=lambda s:re.sub(r'[^a-z ]','',s.lower()).split(); A,B=n(l['text']),n(h); miss=[q for q in A if q not in B]
    print(f'{k}{i} {y.size/sr:.1f}s',('MISSED '+' '.join(miss)+'  HEARD: '+h) if miss else 'ok',flush=True)
print('total',round(tot))
