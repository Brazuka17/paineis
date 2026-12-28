# instrumentos sintetizados para o Rancor. Tudo em 32 kHz
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
SR=32000;R=np.random.default_rng(7);T2=2*np.pi
def n(d):return max(1,int(d*SR))
def t(d):return np.arange(n(d))/SR
def lp(x,f,o=2):return sosfilt(butter(o,min(f,SR*.48),'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,min(b,SR*.48)],'band',fs=SR,output='sos'),x)
def res(x,f,q):# ressonador: pico em f
    w=T2*f/SR;a=np.sin(w)/(2*q);return lfilter([a,0,-a],[1+a,-2*np.cos(w),1-a],x)
def ru(d):return R.standard_normal(n(d))*.35
def rosa(d):
    X=np.fft.rfft(R.standard_normal(n(d)));f=np.arange(len(X));f[0]=1;x=np.fft.irfft(X/np.sqrt(f),n(d));return x/np.abs(x).max()
def env(d,a=.005,r=.1,k=0):
    q=t(d);e=np.minimum(1,q/max(a,1e-4))*np.minimum(1,np.maximum(0,(d-q)/max(r,1e-4)));return e*np.exp(-k*q)
def dec(d,k,a=.002):q=t(d);return np.minimum(1,q/a)*np.exp(-k*q)*np.minimum(1,(d-q)/.01)
def freq(m):return 440*2**((m-69)/12)
def tab(sp,N=4096):# um ciclo de onda a partir do peso de cada harmônico
    X=np.zeros(N//2+1,complex)
    for k,a in enumerate(sp,1):X[k]=a*np.exp(1j*(k*k*.7))
    x=np.fft.irfft(X,N);return x/np.abs(x).max()
def osc(tb,f,d,fase=0):# f pode variar no tempo
    f=np.broadcast_to(f,n(d));p=(np.cumsum(f)/SR+fase)%1*len(tb);i=p.astype(int);u=p-i;return tb[i%len(tb)]*(1-u)+tb[(i+1)%len(tb)]*u
def harm(f,fn,mx=60):return[fn(k*f) /1 if k*f<SR*.45 else 0 for k in range(1,mx)]
def corda(f,d,br=.5,v=1):# alaúde dedilhado (Karplus-Strong em blocos)
    N=int(SR/f);L=n(d);y=np.zeros(L+N+2);x=lp(R.standard_normal(N+1),1200+5200*br);x-=x.mean();x/=np.abs(x).max()+1e-9;p=max(1,int(N*.18));x=x-np.roll(x,p)*.7;y[:N+1]=x[:N+1];g=.5**(1/(f*(.55+.9*(1-min(1,f/900)))))
    i=N+1
    while i<L:
        m=min(N-1,L-i);y[i:i+m]=g*(.62*y[i-N:i-N+m]+.38*y[i-N-1:i-N-1+m]);i+=m
    q=np.arange(L)*(f*(N+.38)/SR);k=q.astype(int).clip(0,L-1);u=q-k;y=y[k]*(1-u)+y[(k+1).clip(0,L-1)]*u
    y=y+.35*res(y,210,3)+.2*res(y,420,4);y*=np.minimum(1,(d-t(d))/.05);return y/np.abs(y).max()*v
def arco(f,d,br=.5,v=1,a=.12,r=.25):# naipe de cordas: seis vozes desafinadas
    tb=tab(harm(f,lambda h:(f/h)**1.05/(1+(h/(900+2600*br))**2)));y=0;q=t(d);vi=np.minimum(1,q/.5)
    for k in range(6):y=y+osc(tb,f*2**((R.normal(0,7)+4.5*vi*np.sin(T2*(4.6+R.random())*q+R.random()*6))/1200),d,R.random())
    return y/4*env(d,a,r)*v
def coro(f,d,v=1,a=.35,r=.5,vog=(700,1150,2700)):
    w=lambda h:(f/h)**.6*(sum(g*np.exp(-((h-c)/b)**2)for c,g,b in zip(vog,(1,.6,.22),(160,190,320)))+.03);tb=tab(harm(f,w));y=0;q=t(d)
    for k in range(7):y=y+osc(tb,f*2**((R.normal(0,9)+11*np.sin(T2*(4.7+R.random())*q+R.random()*6))/1200),d,R.random())
    return(y/4.5+bp(ru(d),1500,5000)*.03)*env(d,a,r)*v
def flauta(f,d,v=1):
    q=t(d);vi=np.clip((q-.25)/.4,0,1);f1=f*2**((14*vi*np.sin(T2*5.1*q)-25*np.exp(-q*28))/1200);tb=tab([1,.28,.16,.05,.03]);am=1+.12*vi*np.sin(T2*5.1*q+.6)
    return(osc(tb,f1,d)*am+bp(ru(d),f*1.5,min(9000,f*8))*(.09+.35*np.exp(-q*30)))*env(d,.045,min(.14,d*.3))*v
def trompa(f,d,v=1,br=.6,a=.06):
    esc=tab(harm(f,lambda h:(f/h)**1.7));cl=tab(harm(f,lambda h:(f/h)**.75/(1+(h/(1500+1800*br))**3)));q=t(d);e=env(d,a,.16);fo=np.clip(e**1.6*(.6+.4*np.exp(-q*2.5))*br*1.3,0,1);y=0
    for k in range(3):y=y+osc(esc,f*2**((R.normal(0,5)-40*np.exp(-q*35))/1200),d,.3*k)*(1-fo)+osc(cl,f*2**(R.normal(0,5)/1200),d,.3*k)*fo
    return y/2.4*e*v
def harpa(f,d,v=1):q=t(d);return(np.sin(T2*f*q+1.3*np.exp(-q*7)*np.sin(T2*f*3.01*q))*np.exp(-q*2.2)+.25*np.sin(T2*f*2*q)*np.exp(-q*4))*env(d,.002,.08)*v
def pele(f,d=.7,v=1,q0=1.7,ba=.35,k=7):# tambor de pele
    q=t(d);fr=f*(1+q0*np.exp(-q*38));ph=T2*np.cumsum(fr)/SR;y=np.sin(ph)*np.exp(-q*k)
    for m,g,c in((1.59,.45,1.8),(2.14,.3,2.4),(2.65,.18,3),(3.16,.1,3.6)):y+=g*np.sin(ph*m)*np.exp(-q*k*c)
    y+=lp(ru(d),2600)*np.exp(-q*90)*ba*4+bp(ru(d),200,900)*np.exp(-q*24)*ba;return np.tanh(y*1.3)*env(d,.0008,.03)*v
def ferro(f,d=.9,v=1,k=5,am=(1,2.76,5.4,8.93,3.87,6.7)):
    q=t(d);y=0
    for i,m in enumerate(am):
        if f*m<SR*.46:y=y+np.sin(T2*f*m*q*(1+R.normal(0,.0012))+R.random()*6)*np.exp(-q*k*(1+i*.55))/(1+i*.45)
    return(y*.5+hp(ru(d),3000)*np.exp(-q*160)*1.2)*env(d,.0006,.04)*v
def pau(f,d=.12,v=1):q=t(d);return(np.sin(T2*f*q)*np.exp(-q*55)+.5*np.sin(T2*f*2.7*q)*np.exp(-q*80)+hp(ru(d),1500)*np.exp(-q*240))*v
def choc(d=.09,v=1):q=t(d);return hp(ru(d),4500)*np.minimum(1,q/.02)*np.exp(-q*45)*2*v
def prato(d=1.6,v=1):q=t(d);return hp(ru(d),3500)*np.exp(-q*3.2)*np.minimum(1,q/.004)*v
_ir={}
def sala(x,seg=1.8,mix=.25,cor=3800,ciclo=None):# reverberação; com ciclo, a cauda volta ao começo e o laço não tem emenda
    if x.ndim==1:x=np.stack([x,x])
    if(seg,cor)not in _ir:
        q=t(seg);_ir[seg,cor]=[(lambda h:h/np.sqrt((h**2).sum()))(lp(R.standard_normal(n(seg))*np.exp(-q*6.2/seg)*np.minimum(1,q/.012),cor,1))for _ in(0,1)]
    y=np.stack([fftconvolve(x[c],_ir[seg,cor][c])for c in(0,1)])
    if ciclo:
        o=np.zeros((2,ciclo))
        for i in range(0,y.shape[1],ciclo):p=y[:,i:i+ciclo];o[:,:p.shape[1]]+=p
        return x[:,:ciclo]*(1-mix*.3)+o*mix
    z=np.zeros_like(y);z[:,:x.shape[1]]=x;return z*(1-mix*.3)+y*mix
class Faixa:# grade de compassos, em laço
    def __init__(s,bpm,comp,tempos=4):s.b=60/bpm;s.N=n(comp*tempos*s.b);s.x=np.zeros((2,s.N));s.tp=tempos;s.seco=np.zeros((2,s.N))
    def p(s,em,y,pan=0,v=1,seco=False):# em = tempo (batida)
        i=int(em*s.b*SR)%s.N;L=np.cos((pan+1)*np.pi/4)*v*1.2;D=np.sin((pan+1)*np.pi/4)*v*1.2;k=0;d=s.seco if seco else s.x
        while k<len(y):m=min(s.N-i,len(y)-k);d[0,i:i+m]+=y[k:k+m]*L;d[1,i:i+m]+=y[k:k+m]*D;k+=m;i=0
    def fim(s,seg=2.2,mix=.35,cor=3800,alvo=.16):
        y=sala(s.x,seg,mix,cor,s.N)+s.seco;y=np.stack([np.fft.irfft(np.fft.rfft(c)*(1/(1+(28/np.maximum(np.fft.rfftfreq(s.N,1/SR),.01))**4)),s.N)for c in y]);rms=np.sqrt((y**2).mean());y*=alvo/rms;return np.tanh(y*1.05)/1.05
