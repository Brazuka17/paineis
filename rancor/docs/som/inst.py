# instrumentos de verdade: amostras da VSCO 2 Community Edition (CC0). Cada nota tem a altura medida e corrigida.
from base_inst import *
import base_inst,glob,re,os,subprocess
from scipy.signal import resample_poly
V='/home/claude/livre/vsco/';_c={};_s={}
def ler(f,sr=SR):
    if f not in _c:
        r=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout;x=np.frombuffer(r,np.float32).astype(float);x=x-x.mean();a=np.abs(x);k=np.nonzero(a>a.max()*.02)[0];_c[f]=x[max(0,k[0]-32):k[-1]+1]
    return _c[f]
def muda(x,r):# toca r vezes mais rápido
    if abs(r-1)<1e-4:return x
    if r>1.15:x=lp(x,SR*.47/r,4)
    i=np.arange(int((len(x)-2)/r))*r;k=i.astype(int);u=i-k;p=np.concatenate([[0],x,[0,0]]);a,b,c,d=p[k],p[k+1],p[k+2],p[k+3];return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
NO={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def altura(x,alvo):# f0 perto do alvo (±1,2 semitom), pela autocorrelação
    a=int(.12*SR);s=x[a:a+int(.5*SR)]
    if len(s)<3000:s=x[:int(.5*SR)]
    s=s*np.hanning(len(s));N=1<<(2*len(s)-1).bit_length();S=np.fft.rfft(s,N);c=np.fft.irfft(np.abs(S)**2,N);w=np.hanning(len(s));cw=np.fft.irfft(np.abs(np.fft.rfft(w,N))**2,N);L=int(SR/alvo*1.09)+2;c=c[:L+3]/np.maximum(cw[:L+3],1e-9);l0=max(2,int(SR/alvo/1.09));k=l0+int(np.argmax(c[l0:L]));A,B,C=c[k-1],c[k],c[k+1];k=k+.5*(A-C)/(A-2*B+C+1e-12);return SR/k,B/c[0]
class Banco:
    def __init__(s,pasta,filtro='*',oit=0):
        s.n={}
        for f in sorted(glob.glob(V+glob.escape(pasta)+'/'+filtro+'.wav')):
            m=re.search(r'_([A-G])(#?)(\d)(?:_|\.)',os.path.basename(f))
            if m:s.n.setdefault(NO[m[1]]+(m[2]=='#')+12*(int(m[3])+1+oit),[]).append(f)
        s.f={};s.nome=pasta
    def nota(s,f):
        m=69+12*np.log2(f/440);k=min(s.n,key=lambda q:(abs(q-m),q));l=s.n[k];g=l[base_inst.R.integers(len(l))]
        if g not in s.f:h,q=altura(ler(g),440*2**((k-69)/12));s.f[g]=h if q>.5 else 440*2**((k-69)/12)
        x=ler(g)
        if not s.nome.endswith('Harp'):# começa onde a nota já soa: arco e sopro demoram a encher
            if g not in _s:e=np.sqrt(np.convolve(x[:SR]**2,np.ones(320)/320,'same'));_s[g]=max(0,int(np.argmax(e>e.max()*(.45 if 'us'in s.nome else .3)))-160)
            x=x[_s[g]:];k=min(len(x),160);x=x.copy();x[:k]*=np.linspace(0,1,k)
        return muda(x,f/s.f[g])
def segura(x,d):# estica a parte sustentada, com emenda suave
    L=n(d);
    while len(x)<L+n(.1):
        a,b=int(len(x)*.4),int(len(x)*.72);k=int((b-a)*.45);w=np.linspace(0,1,k);j=x[b-k:b]*np.cos(w*np.pi/2)+x[a-k if a>k else 0:][:k]*np.sin(w*np.pi/2);x=np.concatenate([x[:b-k],j,x[a:]])
    return x[:L].copy()
def niv(x,v):p=np.sqrt(np.convolve(x**2,np.ones(1600)/1600,'same').max())if len(x)>1600 else np.sqrt((x**2).mean())*1.4;return x/(p+1e-9)*.32*v
HAR=Banco('Strings/Harp',oit=0);TRP=Banco('Brass/F Horn/sus','*_v[23]_*',1);TRS=Banco('Brass/F Horn/sus','*_v1_*',1);TBN=Banco('Brass/Tenor Trombone/sus','*_v[23]_*',1)
VLN=Banco('Strings/Violin Section/susVib','*',1);VLA=Banco('Strings/Viola Section/susvib','*',1);VCL=Banco('Strings/Cello Section/susvib','*',1);CTB=Banco('Strings/Solo Contrabass/SusVib','*',1)
VLs=Banco('Strings/Violin Section/Spic','*',1);VCs=Banco('Strings/Cello Section/spic','*',1);CBs=Banco('Strings/Solo Contrabass/Spic','*',1);FLA=Banco('Woodwinds/Flute/susvib','*',1)
def corda(f,d,br=.5,v=1):x=HAR.nota(f);x=x[:n(d)].copy();return niv(x,v*1.25)[:n(d)]*np.minimum(1,(len(x)-np.arange(len(x)))/(SR*.12))
harpa=lambda f,d,v=1:corda(f,d,.5,v*.85)
def arco(f,d,br=.5,v=1,a=.12,r=.25):
    curto=d<.45;m=69+12*np.log2(f/440)
    if curto:b=CBs if m<33 else VCs if m<57 else VLs;x=b.nota(f)[:n(max(d,.3)*1.2)].copy();return niv(x,v*1.1)*np.minimum(1,(len(x)-np.arange(len(x)))/(SR*.06))
    b=CTB if m<36 else VCL if m<55 else VLA if m<66 else VLN;y=niv(segura(b.nota(f),d),v)
    if m<30:y=lp(y,900)
    return y*env(d,a*.6,r)
def coro(f,d,v=1,a=.35,r=.5,vog=None):# não há coro gravado: violas e violinos em surdina no lugar
    m=69+12*np.log2(f/440);b=VLA if m<67 else VLN;y=niv(segura(b.nota(f),d),v*.85);return lp(y,2600)*env(d,a,r)
def flauta(f,d,v=1):return niv(segura(FLA.nota(f),d),v)*env(d,.02,min(.14,d*.3))
def trompa(f,d,v=1,br=.6,a=.06):m=69+12*np.log2(f/440);b=TBN if m<44 else TRP if br>.5 else TRS;return niv(segura(b.nota(f),d),v*1.05)*env(d,.012,.14)
P=V+'VSCO 1 Percussion/';_p=lambda *g:[f for q in g for f in sorted(glob.glob(P+q+'.wav'))]
BOM=_p('drums/bass/bdrum_f_*','drums/bass/bdrum_ff_*');GIG=_p('drums/other/ethnic/giant/mallet/*_f*');MAO=_p('drums/other/ethnic/giant/hand/*_f*');TEN=_p('drums/tenor/tenor_lower/tenor_[mf]*');CON=_p('drums/other/ethnic/congo/open/*_f_*');SEC=_p('drums/other/ethnic/congo/muted/*_[fm]*')
FER=_p('varMetal/various/brake_*');CHA=_p('varWood/shake[1-8]',"varWood/Camo's Shaker/*");PRA=_p('varMetal/Cymbals/susp/susp_hit_hardmall*');CLA=_p('varWood/claves_m*');LEN=_p('varWood/log_drum/slitdrum*_mp*');GON=[f for f in _p('varMetal/Gong/*','varMetal/Gong/gong/*')if'hit'in f or'gong'in f.lower()]
um=lambda l:l[base_inst.R.integers(len(l))]
def bat(l,d,v,r=1):x=muda(ler(um(l)),r*base_inst.R.uniform(.985,1.015));x=x[:n(d)].copy();x=x/np.abs(x).max()*v;return x*np.minimum(1,(len(x)-np.arange(len(x)))/(SR*.05))
def pele(f,d=.7,v=1,*_):l,b=(GIG+BOM,46)if f<56 else(MAO,64)if f<80 else(TEN,100)if f<115 else(CON,150);return bat(l,max(d,.5)*1.3,v*.8,np.clip(f/b,.75,1.3))
def ferro(f,d=.9,v=1,*_,**k):return bat(FER,max(.5,d),v*.55,np.clip(f/1000,.8,1.3))
def pau(f,d=.12,v=1):return bat(LEN if f<800 else CLA,.5,v*.6,1)
def choc(d=.09,v=1):return bat(CHA,.22,v*1.3)
def prato(d=1.6,v=1):return bat(PRA,d*1.6,v)
MAR=Banco('Percussion/Marimba','*',1);GLO=Banco('Percussion/Glock','*',1);XIL=Banco('Percussion/Xylo','*',1);VPZ=Banco('Strings/Violin Section/Pizz','*',1);CPZ=Banco('Strings/Cello Section/pizzT','*',1);BPZ=Banco('Strings/Solo Contrabass/Pizz','*',1)
CLR=Banco('Woodwinds/Clarinet/susLong','*_v2_*',1);OBO=Banco('Woodwinds/Oboe/Vib','*',1);TPT=Banco('Brass/Trumpet/sus','*',1)

def dedo(b,f,d,v):x=b.nota(f)[:n(d)].copy();return niv(x,v)*np.minimum(1,(len(x)-np.arange(len(x)))/(SR*.05))
marimba=lambda f,d=.6,v=1:dedo(MAR,f,d,v);sininho=lambda f,d=1,v=1:dedo(GLO,f,d,v*.7);xilo=lambda f,d=.4,v=1:dedo(XIL,f,d,v*.7)
def pizz(f,d=.6,v=1):m=69+12*np.log2(f/440);return dedo(BPZ if m<43 else CPZ if m<62 else VPZ,f,d,v)
def sopro(b,f,d,v):return niv(segura(b.nota(f),d),v)*env(d,.012,min(.1,d*.25))
clarineta=lambda f,d,v=1:sopro(CLR,f,d,v);oboe=lambda f,d,v=1:sopro(OBO,f,d,v);trompete=lambda f,d,v=1:sopro(TPT,f,d,v)
CAI=_p('drums/snare/drum3_marching/snare3_[fm]*');caixa=lambda v=1:bat(CAI,.25,v)
# eco curto em colcheia pontuada, cruzando os lados: a marca dos consoles de 16 bits
_fim=Faixa.fim
def fim(s,seg=2.2,mix=.35,cor=3800,alvo=.16,ecoa=.2):
    if ecoa:
        k=int(.75*s.b*SR);x=s.x;y=x.copy();g=ecoa
        for i in(1,2,3):x=np.roll(x[::-1],k,1);x=np.stack([lp(c,3600)for c in x]);y=y+x*g;g*=.45
        s.x=y
    return _fim(s,seg,mix*.8,cor,alvo)
Faixa.fim=fim
