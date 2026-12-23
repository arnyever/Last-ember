# Audio goes into small scripts as base64: an Android WebView may load scripts from the app's own files, but not fetch() them.
import json,os,base64,subprocess,glob,shutil
A='/home/claude/repo/app/src/main/assets/'; shutil.rmtree(A+'audio',ignore_errors=True); os.makedirs(A+'audio'); shutil.rmtree(A+'art',ignore_errors=True); shutil.copytree('art',A+'art')
inf=json.load(open('music/info.json')); S=json.load(open('scenes.json')); tot=0
def enc(p,br,app='audio'): return base64.b64encode(subprocess.run(['ffmpeg','-v','error','-i',p,'-c:a','libopus','-b:a',br,'-application',app,'-f','ogg','-'],capture_output=True,check=True).stdout).decode()
def put(name,parts):
    global tot
    with open(A+f'audio/{name}.js','w') as f: f.write(f'AUDIO({json.dumps(name)},{json.dumps(parts)});\n'); tot+=f.tell()
for k,v in inf.items():
    if k.endswith('L') or k in('prologue','epilogue','cans'): put('m_'+k,{'dur':v['dur'],'a':enc(f'music/{k}.wav','48k')})
    else: put('m_'+k,{'dur':v['dur'],'a':enc(f'music/{k}.wav','64k'),'b':enc(f'music/{k}2.wav','48k')})
for k,ls in S.items(): put('v_'+k,{str(i):enc(f'vo/{k}{i}.wav','30k','voip') for i,l in enumerate(ls) if l['who']=='n'})
print('audio',round(tot/1e6,1),'MB, art',round(sum(os.path.getsize(f) for f in glob.glob(A+'art/*'))/1e6,1),'MB')
