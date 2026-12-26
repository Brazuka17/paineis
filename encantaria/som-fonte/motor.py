# compositor: partituras em texto -> MIDI -> instrumentos gravados (FluidR3, licença MIT) -> laço perfeito em opus
import re,struct,subprocess,os,random,sys
import numpy as np
from scipy.io import wavfile
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2';SR=44100
MODOS=dict(maior=[0,2,4,5,7,9,11],menor=[0,2,3,5,7,8,10],dorico=[0,2,3,5,7,9,10],mixo=[0,2,4,5,7,9,10],frigio=[0,1,3,5,7,8,10],lidio=[0,2,4,6,7,9,11],nordeste=[0,2,4,6,7,9,10])
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
Q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'9':[0,4,7,10,14],'m9':[0,3,7,10,14],'M9':[0,4,7,11,14],'6':[0,4,7,9],'m6':[0,3,7,9],'dim':[0,3,6],'d7':[0,3,6,9],'sus':[0,5,7],'5':[0,7,12],'m7b5':[0,3,6,10],'+':[0,4,8]}
def nota(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)?',s);return N[m[1]]+{'#':1,'b':-1,'':0}[m[2]],int(m[3] or 4)
def acorde(s):
    s,_,bx=s.partition('/');m=re.match(r'([A-G][#b]?)(.*)',s);r=nota(m[1])[0];return r,Q[m[2]],(nota(bx)[0] if bx else r)
class Musica:
    def __init__(s,nome,bpm,tom,modo,passos=16,sw=0,semente=1,ppb=4):s.ppb=ppb;s._i(nome,bpm,tom,modo,passos,sw,semente)
    def _i(s,nome,bpm,tom,modo,passos,sw,semente):
        s.nome,s.bpm,s.modo,s.P,s.sw=nome,bpm,MODOS[modo],passos,sw;r,o=nota(tom);s.t=r+12*(o+1);s.ev={};s.pr={};s.vol={};s.pan={};s.b=0;s.R=random.Random(semente);s.stem={};s.mel=[]
    def inst(s,k,prog,vol=90,pan=64,stem=0,ch=None):s.pr[k]=prog;s.vol[k]=vol;s.pan[k]=pan;s.stem[k]=stem;s.ev[k]=[]
    def grau(s,g):
        m=re.match(r"([1-7])([#b]?)([',]*)$",g);assert m,g;d=int(m[1])-1;return s.t+s.modo[d]+{'#':1,'b':-1,'':0}[m[2]]+12*(m[3].count("'")-m[3].count(','))
    def poe(s,k,passo,n,dur,v):
        s.ev[k].append((passo,n,dur,v))
    # seção: acordes por compasso ("D Bm|G A"), e trilhas
    def secao(s,ac,**tr):
        bars=[b.split() for b in ac.split('|')];nb=len(bars);ini=s.b
        for k,p in tr.items():
            if p is None:continue
            base=k.split('_')[0];p=p if isinstance(p,(list,tuple)) else [p];v0=90;ou=0;txt=p[0]
            if len(p)>1:v0=p[1]
            if len(p)>2:ou=p[2]
            if isinstance(txt,dict):
                for d,pt in txt.items():
                    for b in range(nb):
                        q=pt.split('|');q=q[b%len(q)].replace(' ','')
                        assert len(q)==s.P,(s.nome,k,d,q,len(q))
                        for i,c in enumerate(q):
                            if c!='.':s.poe(base,(ini+b)*s.P+i,d,1,int(int(c)/9*v0))
                continue
            if txt.startswith('@'):  # acompanhamento: tokens sobre o acorde
                pts=txt[1:].split('|')
                for b in range(nb):
                    cs=bars[b];q=pts[b%len(pts)].split();st=s.P/len(q);i=0
                    while i<len(q):
                        c=q[i]
                        if c not in'.-':
                            L=1
                            while i+L<len(q) and q[i+L]=='-':L+=1
                            r,qs,bx=acorde(cs[min(len(cs)-1,int(i/len(q)*len(cs)))]);pos=(ini+b)*s.P+i*st;du=L*st
                            def alt(n,ce):  # aproxima do centro
                                n=n%12
                                while n<ce-6:n+=12
                                while n>=ce+6:n-=12
                                return n
                            if c[0]=='R':s.poe(base,pos,alt(bx,41)+ou+12*c.count("'"),du*.92,v0)
                            elif c[0]=='5':s.poe(base,pos,alt(bx,41)+(6 if qs==Q['dim'] or 6 in qs else 7)+ou,du*.92,v0*.9)
                            elif c[0]=='8':s.poe(base,pos,alt(bx,41)+12+ou,du*.9,v0*.9)
                            elif c[0]=='3':s.poe(base,pos,alt(bx,41)+(qs[1])+ou,du*.9,v0*.88)
                            elif c[0]=='a':s.poe(base,pos,alt(bx,41)-1+ou,du*.9,v0*.85)
                            elif c[0] in'xX':
                                ce=60+ou;ns=sorted({alt(r+z,ce) for z in qs});
                                for j,n in enumerate(ns):s.poe(base,pos+j*(.12 if c=='X' else .02),n,du*.85,v0*(1 if c in'xX' else 1))
                            elif c[0]=='y':
                                ce=60+ou
                                for n in sorted({alt(r+z,ce) for z in qs}):s.poe(base,pos,n,.6*st,v0*.7)
                            elif c[0]=='n':  # arpejo n0 n1 n2...
                                ce=60+ou;ns=sorted({alt(r+z,ce) for z in qs});j=int(c[1:]);s.poe(base,pos,ns[j%len(ns)]+12*(j//len(ns)),du*1.6,v0*(1.06 if i==0 else .9))
                            else:raise Exception(c)
                            i+=L
                        else:i+=1
                continue
            bb=txt.strip().strip('|').split('|');assert len(bb)==nb or nb%len(bb)==0,(s.nome,k,len(bb),nb);bb=(bb*(nb//len(bb)))
            lst=[]
            for b,t in enumerate(bb):
                q=t.split();st=s.P/len(q);assert st in(1,1.5,2,3,4,6,8,12,16) or s.P%len(q)==0,(s.nome,k,b,len(q),t)
                for i,c in enumerate(q):
                    sub=c.split('_');ss=st/len(sub)
                    for j,z in enumerate(sub):
                        pos=(ini+b)*s.P+i*st+j*ss
                        if z=='-':
                            if lst:lst[-1][2]+=ss
                        elif z!='.':
                            ac=z.endswith('!');z=z.rstrip('!');lst.append([pos,z,ss,ac])
                        elif lst and 0:pass
            for pos,z,du,ac in lst:
                forte=(pos%s.P)%(s.P//2)==0;v=v0*(1.12 if ac else 1.04 if forte else .94)
                for g in z.split('+'):s.poe(base,pos,s.grau(g)+ou,du*.95,v);s.mel.append((pos,s.grau(g)+ou,du,bars,ini))
        s.b+=nb
    def dur(s):return s.b*s.P*s.seg()
    def seg(s):return 60/s.bpm/s.ppb
    def midi(s,fn,stem,voltas):
        tk=480;us=int(s.seg()*4*1e6);ks=[k for k in s.ev if s.stem[k]==stem];trs=[b'\x00\xff\x51\x03'+us.to_bytes(3,'big')+b'\x00\xff\x2f\x00'];ch=0
        def vl(n):
            o=[n&127];n>>=7
            while n:o.append(n&127|128);n>>=7
            return bytes(o[::-1])
        T=s.b*s.P
        for k in ks:
            dr=isinstance(s.pr[k],str)
            if dr:c=9
            else:
                c=ch;ch+=1
                if ch==9:ch=10
            assert c<16
            e=[(0,0,bytes([0xc0|c,int(s.pr[k][1:]) if dr else s.pr[k]])),(0,0,bytes([0xb0|c,7,s.vol[k]])),(0,0,bytes([0xb0|c,10,s.pan[k]])),(0,0,bytes([0xb0|c,91,45]))]
            R=random.Random(k)
            for vz in range(voltas):
                R.seed(k)
                for(p,n,d,v)in s.ev[k]:
                    if s.sw and p%4 in(1,3) :p+=s.sw
                    j=R.uniform(-.035,.035) if not dr else R.uniform(-.02,.02);on=max(0,(p+j+vz*T)*tk/4);of=on+max(.25,d)*tk/4;v=int(max(8,min(127,v*R.uniform(.93,1.05))))
                    e+=[(on,2,bytes([0x90|c,int(n),v])),(of,1,bytes([0x80|c,int(n),0]))]
            e.sort(key=lambda q:(int(q[0]),q[1]));o=b'';u=0
            for t,_,b in e:t=int(t);o+=vl(t-u)+b;u=t
            trs.append(o+b'\x00\xff\x2f\x00')
        open(fn,'wb').write(b'MThd'+struct.pack('>IHHH',6,1,len(trs),tk)+b''.join(b'MTrk'+struct.pack('>I',len(t))+t for t in trs))
    def rende(s,stem):
        fn=f'/tmp/m-{s.nome}-{stem}-{os.getpid()}';L=int(round(s.dur()*SR));s.midi(fn+'.mid',stem,2)
        subprocess.run(['fluidsynth','-ni','-q','-g','0.5','-r',str(SR),'-R','1','-C','0','-o','synth.reverb.room-size=0.55','-o','synth.reverb.level=0.5','-o','synth.reverb.damp=0.35','-F',fn+'.wav',SF,fn+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        r,x=wavfile.read(fn+'.wav');x=x.astype(np.float32)/32768;x=np.vstack([x,np.zeros((max(0,2*L+SR-len(x)),2),np.float32)])
        return x[L:2*L]  # segunda volta: já traz a cauda da primeira
    # quanto da melodia cai em nota do acorde nos tempos fortes
    def confere(s):
        ok=tot=0
        for pos,n,du,bars,ini in s.mel:
            if pos%4 and du<4:continue
            b=int(pos//s.P)-ini;cs=bars[b];f=(pos%s.P)/s.P;r,q,_=acorde(cs[min(len(cs)-1,int(f*len(cs)))]);tot+=1;ok+=(n-r)%12 in[z%12 for z in q]
        return ok/max(1,tot)
def lufs(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode();return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',p)[-1])
def limita(x,teto=.89):
    e=np.abs(x).max(1);w=int(.004*SR);from_=np.lib.stride_tricks.sliding_window_view(np.pad(e,(w,w),mode='wrap'),2*w+1).max(1);g=np.minimum(1,teto/np.maximum(from_,1e-6));k=np.hanning(w)/np.hanning(w).sum();g=np.convolve(np.pad(g,(w,w),mode='wrap'),k,'same')[w:-w];return x*g[:,None]
def grava(x,fn,kb=64):
    # um pouco antes e depois do laço: o jogo repete por dentro, sem depender do atraso do formato
    p=int(.12*SR);y=np.vstack([x[-p:],x,x[:p]]);subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libopus','-b:a',f'{kb}k','-vbr','on',fn],input=y.astype(np.float32).tobytes(),check=True)
