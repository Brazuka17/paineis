import json,os,subprocess,sys,numpy as np
from scipy.io import wavfile
import inst,musica as m,efeitos as e
S='/home/claude/teste1/som1/';os.makedirs(S,exist_ok=True);T='/tmp/som/';os.makedirs(T,exist_ok=True)
def mp3(nm,y,kb):
    y=np.clip(y,-1,1);wavfile.write(T+nm+'.wav',32000,(y.T*32000).astype(np.int16));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+nm+'.wav','-c:a','libmp3lame','-b:a',f'{kb}k',S+nm+'.mp3'],check=True);print(nm,round(y.shape[-1]/32000,1),'s',os.path.getsize(S+nm+'.mp3')//1024,'KB pico',round(float(np.abs(y).max()),2),flush=True)
def volta(y,a=.12,b=.25):p=int(a*32000);q=int(b*32000);return np.concatenate([y[...,-p:],y,y[...,:q]],-1)# sobra dos dois lados: o laço fecha com qualquer atraso do codificador
quais=sys.argv[1:];I=json.load(open(S+'indice.json'))if os.path.exists(S+'indice.json')else{'sfx':{},'mus':{}}
MU={'tema':m.tema,'dia':lambda:m.dia(m.CH1,m.MEL1,84,1),'dia2':lambda:m.dia(m.CH2,m.MEL2,76,2),'noite':m.noite,'cerco':m.cerco,'chefe':m.chefe,'fenda':m.fenda,**{'r_'+p:(lambda p=p:m.ritmo(p))for p in('verdanos','rochanos','orcs','golens','demonios')}}
for k,f in MU.items():
    if quais and k not in quais:continue
    y=f();I['mus'][k]=round(y.shape[1]/32000,5);mp3(k,volta(y if not k.startswith('r_')else y.mean(0)*1.1),72 if not k.startswith('r_')else 56)
if not quais or'amb'in quais:
    inst.R=np.random.default_rng(77)
    for k,y in e.amb().items():I['mus'][k]=round(len(y)/32000,5);mp3(k,volta(y),40)
if not quais or'sfx'in quais:
    inst.R=np.random.default_rng(42);P=e.pack();marca=np.zeros(3200);marca[1600]=.95;marca[1601]=-.95;l=[marca];p=3200;I['sfx']={}
    for k,y in P.items():y=np.asarray(y,float);a=np.nonzero(np.abs(y)>.004)[0];y=y[:a[-1]+200].copy();z=min(600,len(y));y[-z:]*=np.linspace(1,0,z);I['sfx'][k]=[round((p-1600)/32000,4),round(len(y)/32000,4)];l+=[y,np.zeros(2600)];p+=len(y)+2600
    mp3('efeitos',np.concatenate(l),64);print(len(P),'efeitos')
json.dump(I,open(S+'indice.json','w'),separators=(',',':'))
