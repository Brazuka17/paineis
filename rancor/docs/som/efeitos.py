# efeitos: cada função devolve uma onda; as repetidas têm variações, para não soar igual
from inst import *
import inst
class Onda(np.ndarray):# ondas de tamanhos diferentes se somam: a curta ganha silêncio no fim
    def __add__(a,b):
        if isinstance(b,np.ndarray)and b.ndim==1 and a.ndim==1 and len(a)!=len(b):L=max(len(a),len(b));o=np.zeros(L).view(Onda);o[:len(a)]=a;o[:len(b)]=np.asarray(o[:len(b)])+np.asarray(b);return o
        return np.ndarray.__add__(a,b)
    def __radd__(a,b):return a+b
_o=lambda f:lambda*a,**k:np.asarray(f(*a,**k)).view(Onda)
pele,ferro,pau,choc,prato,corda,arco,coro,flauta,trompa,harpa,ru,lp,hp,bp=map(_o,(pele,ferro,pau,choc,prato,corda,arco,coro,flauta,trompa,harpa,ru,lp,hp,bp))
@_o
def seco(x,g=.7):x=np.asarray(x);return x/(np.abs(x).max()+1e-9)*g
@_o
def soma(*l):L=max(int(a*SR)+len(y)for a,y in l);o=np.zeros(L);[o.__setitem__(slice(int(a*SR),int(a*SR)+len(y)),o[int(a*SR):int(a*SR)+len(y)]+y)for a,y in l];return o
@_o
def eco(x,seg=1,mix=.25,cor=3500):return sala(x,seg,mix,cor).mean(0)
def rr(a,b):return inst.R.uniform(a,b)
@_o
def graos(d,k,f1,f2,v=1):# estalos soltos: folha, cascalho, brasa
    y=np.zeros(n(d))
    for _ in range(k):a=rr(0,.8)**1.4*d;l=rr(.004,.02);g=bp(ru(l+.01),f1,f2)*np.exp(-np.arange(n(l+.01))/SR/l*3)*rr(.3,1);i=int(a*SR);g=g[:len(y)-i];y[i:i+len(g)]+=g
    return y*v
@_o
def passo(m):
    d=.16
    if m=='grama':return seco(graos(d,16,1200,6500)+lp(ru(d),420)*dec(d,45)*1.6,.42)
    if m=='pedra':return seco(bp(ru(d),700,3800)*dec(d,85)*1.4+pele(rr(130,160),d,.6,.6,.2,40)+graos(d,5,2500,8000,.5),.5)
    if m=='madeira':return seco(pau(rr(190,240),d,.9)+pele(rr(95,115),d,.9,.5,.2,30)+graos(d,2,900,2500,.4),.5)
    if m=='areia':return seco(bp(ru(d),900,5200)*env(d,.03,.1)*.8+graos(d,22,2000,7500,.5),.36)
    if m=='neve':return seco(graos(.2,34,700,3200)*env(.2,.04,.1)+lp(ru(.2),600)*env(.2,.03,.12)*.5,.45)
    if m=='agua':q=t(.32);return seco(bp(ru(.32),400,2600)*env(.32,.02,.25)+sum(np.sin(T2*np.cumsum(rr(380,900)*(1+q*rr(1,3)))/SR)*np.exp(-((q-rr(.05,.22))/.022)**2)*.4 for _ in range(4)),.45)
@_o
def bate(m):
    if m=='pedra':return seco(pele(rr(165,200),.2,.7,.5,.3,30)+ferro(rr(1500,1900),.16,.35,38)+graos(.2,7,2000,8000,.7),.6)
    if m=='madeira':return seco(pau(rr(260,320),.16,1.2)+pele(rr(120,150),.2,1,.4,.3,26),.65)
    if m=='terra':return seco(lp(ru(.17),900)*dec(.17,32)*2+pele(rr(85,105),.17,.7,.6,.3,28)+graos(.17,10,800,3500,.6),.55)
    if m=='folha':return seco(graos(.2,30,1800,8500)+bp(ru(.2),1500,6000)*env(.2,.02,.15)*.4,.45)
    if m=='metal':return seco(ferro(rr(1050,1300),.5,.8,9)+pele(180,.15,.5,.5,.3,35),.6)
@_o
def quebra(m):
    if m=='pedra':return seco(soma((0,pele(105,.4,1.1,1,.7,13)),(0,bp(ru(.3),300,3500)*dec(.3,17)*2),(.03,graos(.42,34,900,7000,1.3))),.85)
    if m=='madeira':return seco(soma((0,pau(210,.2,1.4)),(.02,pau(rr(300,380),.2,1)),(0,pele(110,.3,1,.7,.5,17)),(.02,graos(.3,14,700,4000,1.6))),.8)
    if m=='terra':return seco(lp(ru(.3),1300)*dec(.3,17)*2+graos(.3,28,600,3800,1)+pele(80,.3,.8,.6,.3,18),.75)
    if m=='folha':return seco(graos(.36,60,1500,9000)+bp(ru(.36),1200,5500)*env(.36,.02,.3)*.5,.6)
    if m=='cristal':return seco(soma(*[(rr(0,.12),ferro(rr(1800,4200),.6,rr(.3,.8),9))for _ in range(8)],(0,graos(.4,26,3500,12000,1))),.7)
def zum(d,f1,f2,v=1,q=1.6):x=ru(d);T=t(d);c=f1+(f2-f1)*np.sin(np.pi*np.minimum(1,T/d))**1.3;y=np.zeros_like(x);b=256;z=None
@_o
def assobio(d,f1,f2,larg=.5):# lâmina cortando o ar: ruído com filtro que sobe e desce
    x=ru(d);T=t(d);o=np.zeros(len(x));B=n(d/14);w=np.hanning(2*B)
    for i in range(0,len(x),B):
        s=x[max(0,i-B):i+B];c=f1+(f2-f1)*np.sin(np.pi*min(1,i/len(x)))**1.4;y=bp(s,c*(1-larg),c*(1+larg));k=w[-len(s):]if i<B else w[:len(s)];o[max(0,i-B):max(0,i-B)+len(s)]+=y*k
    return o*np.sin(np.pi*T/d)**.8
@_o
def carne():return seco(pele(rr(100,130),.2,1.2,.8,.5,20)+lp(ru(.2),1500)*dec(.2,38)*2.4+graos(.2,6,900,3000,.7),.8)
@_o
def voz(f0,d,fs,rug=.4,cont=None,sopro=.15,rugf=34):# garganta: pulso com formantes, rugosidade e contorno
    q=t(d)/d;f=f0*(cont(q)if cont else 1-.35*q)*(1+.03*lp(inst.R.standard_normal(n(d)),14)*6);p=np.cumsum(f)/SR%1;x=np.where(p<.32,np.sin(np.pi*p/.32),-.12)+ru(d)*sopro*2;x=x*(1-rug+rug*(.5+.5*np.sign(np.sin(T2*np.cumsum(rugf*(1+.3*lp(inst.R.standard_normal(n(d)),9)*5))/SR))));y=sum(res(x,a,b)*g for a,b,g in fs);return y*env(d,.02,d*.45)
VZ={'ver':(250,((720,7,1),(1700,9,.7),(3100,9,.35)),.12,.3,46),'roc':(118,((430,5,1),(980,7,.7),(2300,8,.2)),.5,.12,38),'orc':(78,((380,4,1),(760,6,.8),(1900,7,.22)),.75,.16,27),'gol':(42,((130,3,1),(290,4,.8),(900,5,.25)),.8,.9,13),'dem':(150,((540,5,1),(1500,6,.8),(2800,7,.5)),.7,.35,61),'fera':(135,((520,4,1),(1100,5,.7),(2500,6,.3)),.7,.4,41)}
@_o
def fala(p,tipo):
    f,fs,rug,so,rf=VZ[p];f*=rr(.92,1.08)
    if tipo=='ataque':y=voz(f*1.15,rr(.3,.38),fs,rug,lambda q:.85+.5*np.sin(np.pi*q**.7),so,rf)
    if tipo=='dor':y=voz(f*1.35,rr(.17,.24),fs,rug*.8,lambda q:1.25-.6*q,so,rf)
    if tipo=='morte':y=voz(f*1.1,rr(.65,.8),fs,rug,lambda q:1.15-.65*q**.8,so,rf)
    if p=='dem':y=y+.4*y*np.sin(T2*97*np.arange(len(y))/SR)
    if p=='gol':y=y+graos(len(y)/SR,40,200,1600,.25)[:len(y)]*np.abs(y).max()
    return seco(y,.62 if tipo!='morte'else .72)
def uivo(d=2.2,f=330):q=t(d)/d;c=1+.55*np.sin(np.pi*np.minimum(1,q*1.25))**.6-.12*q;T=t(d);y=osc(tab([1,.5,.22,.1,.05]),f*c*(1+.006*np.sin(T2*5.3*T)),d);return eco(seco(y*env(d,.25,.8)+bp(ru(d),600,2500)*env(d,.3,.8)*.05,.6),2.4,.5,2600)
def trompas(ns,d=.9,v=1):return soma(*[(a,trompa(freq(m),dd,v,.95,.05))for a,m,dd in ns])
def vem(p):
    r=np.random.default_rng(4)
    if p=='ver':return seco(soma((0,uivo(2.2,310)*.8),(.9,uivo(2.1,390)*.6),(1.2,trompa(freq(62),1.3,.5,.5,.2)),(1.25,trompa(freq(69),1.2,.35,.5,.2))),.75)
    if p=='roc':return seco(eco(soma(*[(a,pele(58,1,1.1,1.5,.5,5))for a in(0,.5,1,1.25,1.8)],*[(a,ferro(760,1.2,.5,4))for a in(1,1.8)]),2,.35),.85)
    if p=='orc':return seco(eco(soma(*[(a,pele(52,.9,1.1,2,.6,5.5))for a in(0,.32,.64,.8,1.28,1.6,1.92,2.08)],(.7,voz(70,1.1,VZ['orc'][1],.7,lambda q:.9+.5*np.sin(np.pi*q))*3),(1.75,voz(84,1.1,VZ['orc'][1],.7,lambda q:.9+.5*np.sin(np.pi*q))*3)),1.6,.25),.85)
    if p=='gol':return seco(eco(soma(*[(a,pele(32,1.6,1.3,1.4,.8,3))for a in(0,.85,1.7,2.55)],*[(a+.05,graos(.5,30,120,1500,.8))for a in(0,.85,1.7,2.55)]),2.6,.35,1800),.9)
    if p=='dem':
        g=lambda f,d:voz(f,d,((900,5,1),(2100,6,.9),(3600,7,.6)),.5,lambda q:1.6-1*q,.5,70);T=t(2.8);return seco(eco(soma((0,g(300,1.3)*3),(.8,g(360,1.5)*3),(0,np.tanh(3*osc(tab([1/k for k in range(1,30)]),38,2.8))*env(2.8,.6,1.2)*.35),(0,bp(ru(2.8),150,700)*env(2.8,1,1.2)*.5)),2.8,.5,2800),.85)
def fanf(ns,inst_=None,d=.6):return soma(*[(a,(inst_ or harpa)(freq(m),d,v))for a,m,v in ns])
def pack():
    E={};g=lambda nm,k,fn:[E.__setitem__(f'{nm}{i}'if k>1 else nm,fn())for i in range(k)]
    for m in('grama','pedra','madeira','areia','neve','agua'):g('p_'+m,4,lambda:passo(m))
    for m in('pedra','madeira','terra','folha','metal'):g('b_'+m,3,lambda:bate(m))
    for m in('pedra','madeira','terra','folha','cristal'):g('q_'+m,2,lambda:quebra(m))
    g('poe',3,lambda:seco(pele(rr(120,150),.16,1,.6,.4,26)+pau(rr(240,320),.12,.5),.55))
    g('golpe',3,lambda:seco(assobio(rr(.19,.24),500,rr(2300,3000)),.5));g('golpel',2,lambda:seco(assobio(rr(.12,.15),1200,rr(4200,5200)),.4));g('golpep',2,lambda:seco(assobio(rr(.32,.38),220,rr(1100,1400)),.65))
    g('acerta',4,carne);g('acertam',3,lambda:seco(ferro(rr(620,780),.45,.6,11)+carne(),.75));g('acertap',2,lambda:seco(bate('pedra')+carne()*.5,.75));g('bloq',3,lambda:seco(ferro(rr(430,560),.7,1,7)+pele(160,.2,.7,.6,.4,25)+pau(300,.1,.4),.75))
    E['crit']=seco(soma((0,carne()*1.2),(0,assobio(.12,1500,5000)*.8),(.01,ferro(1450,.6,.5,8)),(0,pele(62,.5,1,1.6,.4,9))),.92)
    E['estilhaco']=seco(eco(soma((0,pele(55,.6,1.1,1.8,.5,7)),*[(rr(0,.05)+rr(0,.35)**1.5,ferro(rr(1700,5200),1.1,rr(.2,.7),5))for _ in range(26)],(0,graos(.9,120,3000,13000,1.4)),(.02,ferro(1240,1.6,.8,3))),1.6,.32,6500),.95)
    g('dor',3,lambda:seco(voz(rr(135,155),.24,((620,6,1),(1150,8,.6),(2500,8,.25)),.15,lambda q:1.25-.45*q,.18)*2.5+carne()*.45,.6));E['morre']=seco(soma((0,voz(135,1,((560,6,1),(1000,8,.6),(2400,8,.2)),.2,lambda q:1.15-.5*q,.25)*3),(.75,pele(62,.5,1,.8,.5,11)),(.2,arco(freq(38),2.2,.2,.5,.3,1.2)),(.2,arco(freq(41),2.2,.2,.35,.3,1.2))),.8)
    E['cora']=seco(soma((0,pele(46,.3,1,.7,.05,15)),(.2,pele(40,.34,.75,.6,.05,14))),.8)
    g('pega',3,lambda:seco(soma((0,pau(rr(820,950),.08,.4)),(.03,harpa(freq(79+inst.R.integers(0,3)*2),.3,.5))),.4));E['clique']=seco(pau(520,.07,.7)+pau(900,.05,.3),.32);E['abre']=seco(soma((0,bate('folha')*.8),(.05,pau(220,.12,.8))),.42);E['fecha']=seco(soma((0,pau(180,.13,1)),(.02,bate('folha')*.5)),.38)
    E['bau']=seco(soma((0,voz(95,.35,((700,14,1),(1500,16,.6)),.8,lambda q:1+.6*q,.05,55)*.8),(.3,bate('madeira')*.7)),.55);E['portao']=seco(soma((0,voz(62,.6,((520,12,1),(1250,14,.6)),.85,lambda q:1+.5*np.sin(5*q),.05,38)),(.5,quebra('madeira')*.6)),.65)
    E['equipa']=seco(soma((0,ferro(1500,.35,.5,13)),(.06,graos(.2,12,1500,6000,.8)),(.1,ferro(900,.3,.3,14))),.5);E['cria']=seco(soma((0,bate('madeira')),(.14,bate('madeira')*.8),(.3,harpa(freq(81),.5,.4))),.55)
    E['forja']=seco(eco(soma((0,ferro(980,1,1,5)),(.26,ferro(980,1,.8,5)),(.52,ferro(1010,1.4,1,4)),*[(a,graos(.25,20,4000,13000,.5))for a in(0,.26,.52)],(.8,harpa(freq(86),.9,.5))),1.2,.22),.75)
    E['come']=seco(soma(*[(a,graos(.12,14,500,3800,1)+lp(ru(.12),700)*env(.12,.01,.08)*.5)for a in(0,.17,.35)]),.5);q=t(.18);E['bebe']=seco(soma(*[(a,np.sin(T2*np.cumsum(np.linspace(f,f*1.9,n(.12)))/SR)*env(.12,.02,.06)+bp(ru(.12),400,1500)*env(.12,.02,.06)*.4)for a,f in((0,210),(.2,240),(.41,200))]),.5)
    E['tiro']=seco(soma((0,corda(150,.25,.6,.9)),(.01,assobio(.22,2500,6000)*.7),(0,pau(420,.08,.5))),.6);E['flechab']=seco(pau(480,.12,1)+pele(170,.12,.6,.5,.3,35)+osc(tab([1,.4,.2]),92,.12)*dec(.12,22)*.4,.55);E['pedrada']=seco(assobio(.3,300,1500),.5)
    q=t(.5);E['magia']=seco(np.sin(T2*np.cumsum(520+900*np.exp(-q*7))/SR+2.2*np.exp(-q*6)*np.sin(T2*690*q))*env(.5,.01,.3)*.6+graos(.5,40,3500,11000,.5)+assobio(.5,900,3500)*.5,.55);q=t(.6)
    E['raio']=seco(eco(soma((0,(np.sign(np.sin(T2*np.cumsum(90+60*lp(inst.R.standard_normal(n(.6)),60)*9)/SR))*bp(ru(.6),700,8000))*dec(.6,7)*1.5),(0,pele(70,.5,1,2,.6,9)),(0,graos(.5,60,2500,12000,1))),1.4,.3),.85)
    E['fogo']=seco(lp(ru(.8),1400)*env(.8,.03,.6)*1.4+graos(.8,40,900,6000,1)+assobio(.8,200,900)*.6,.7);E['gelo']=seco(eco(soma(*[(i*.035,ferro(rr(2200,4800),.9,.4,6))for i in range(9)],(0,assobio(.45,1500,6500)*.8)),1.5,.35,7000),.6);E['luz']=seco(eco(soma(*[(i*.07,harpa(freq(m),1.4,.5))for i,m in enumerate((74,78,81,86,90))],(0,coro(freq(74),1.3,.3,.15,.8))),1.8,.4,5500),.6)
    E['sombra']=seco(eco(assobio(.5,2600,300)+lp(ru(.5),500)*env(.5,.02,.4),1.2,.4,2200),.55);E['almas']=seco(eco(soma((0,coro(freq(50),1.4,.6,.2,.9,(340,700,2300))),(.05,coro(freq(51),1.4,.5,.3,.9,(340,700,2300))),(0,assobio(1.1,300,1400)*.5)),2.2,.5,2600),.65)
    E['raizes']=seco(soma((0,quebra('madeira')),(.12,quebra('terra')*.8),(.2,voz(55,.6,((420,10,1),(1100,12,.6)),.8,lambda q:1+.4*q,.05,30))),.75);E['escudo']=seco(eco(soma((0,ferro(320,1.4,1,3.5)),(0,ferro(480,1.2,.6,4)),(0,pele(75,.5,1,1,.4,10))),1.4,.3),.8);E['grito']=seco(eco(soma((0,voz(120,.95,((680,5,1),(1200,6,.8),(2600,7,.35)),.3,lambda q:.9+.45*np.sin(np.pi*q**.6),.2)*3),(0,trompas(((0,50,.9),(.02,57,.9)))*.5)),1.4,.3),.85);E['urso']=seco(eco(voz(66,1.2,((460,4,1),(900,5,.8),(2100,6,.3)),.7,lambda q:.8+.6*np.sin(np.pi*q**.7),.4,24),1.3,.25),.85)
    E['bomba']=seco(eco(soma((0,pele(38,1.3,1.6,2.6,.9,3.6)),(0,lp(ru(1.1),1700)*dec(1.1,5.5)*3),(.08,graos(.9,60,300,4500,1.6))),1.8,.3,2200),.97);E['queda']=seco(pele(70,.3,1,.7,.5,16)+quebra('terra')[:n(.3)]*.4,.65);E['pulo']=seco(assobio(.16,400,1200),.25);E['esquiva']=seco(assobio(.28,350,1900)+bate('folha')[:n(.1)].sum()*0,.45)
    E['trompa']=seco(eco(trompas(((0,45,.8),(0,52,.8),(.85,50,1.7),(.85,57,1.7),(.87,38,1.7))),2.4,.4),.85);E['sino']=seco(eco(soma(*[(a,sum(np.sin(T2*220*m*t(3.4)+k)*np.exp(-t(3.4)*(.9+k*.55))/(1+k*.5)for k,m in enumerate((.5,1,1.2,1.5,2,2.7,4.1)))*v)for a,v in((0,1),(1.3,.8))]),2.4,.3),.8)
    E['nivel']=seco(eco(soma(*[(i*.1,harpa(freq(m),1.3,.6))for i,m in enumerate((62,66,69,74,78))],(.42,trompa(freq(62),1.1,.5,.8)),(.42,trompa(freq(69),1.1,.4,.8)),(.42,coro(freq(74),1.3,.4,.06,.7))),1.8,.35,5000),.75);E['raro']=seco(eco(soma(*[(a,harpa(freq(m),1.8,.6))for a,m in((0,69),(.11,74),(.22,78),(.33,81),(.44,86),(.55,90))],(.5,coro(freq(74),1.8,.5,.1,1)),(.5,coro(freq(78),1.8,.4,.1,1))),2.2,.4,6000),.8);E['missao']=seco(eco(soma(*[(i*.13,harpa(freq(m),1,.6))for i,m in enumerate((69,74,81))]),1.4,.3,5000),.5)
    E['vitoria']=seco(eco(soma(*[(a,trompa(freq(m+k),d,.5,.95))for a,m,d in((0,62,.28),(.3,62,.28),(.6,65,.28),(.9,69,1),(2,67,.28),(2.3,69,.28),(2.6,74,2.2))for k in(0,-12)],*[(a,pele(58,.9,1,1.2,.4,6))for a in(0,.6,.9,2,2.6)],(2.6,prato(2.4,.5)),*[(2.6,coro(freq(m),2.4,.4,.06,1))for m in(62,66,69,74)]),2.4,.35,5000),.9)
    E['derrota']=seco(eco(soma(*[(a,arco(freq(m),d,.3,.7,.08,.5))for a,m,d in((0,62,.8),(.8,60,.8),(1.6,58,.8),(2.4,57,2.4),(2.4,50,2.4),(2.4,53,2.4))],*[(a,pele(46,1.4,1,1,.3,4))for a in(0,1.6,2.4)]),2.8,.4,3000),.85);E['traicao']=seco(eco(soma((0,ferro(277,2.6,1,1.8)),(0,ferro(293,2.6,.9,1.8)),(0,pele(42,1.4,1.2,1.6,.5,4)),(.3,coro(freq(50),2,.6,.3,1)),(.3,coro(freq(56),2,.5,.3,1))),2.4,.35),.9)
    E['selo']=seco(eco(soma((0,pele(40,1.2,1.2,2,.8,4)),(.05,quebra('pedra')),(.2,quebra('pedra')*.8),(.15,graos(1,90,300,3500,1.4))),2.2,.35,2600),.9);E['portal']=seco(eco(soma((0,assobio(1.4,200,1700)),(.1,coro(freq(50),1.6,.5,.5,.8,(340,800,2400))),(.1,coro(freq(57),1.6,.4,.5,.8,(340,800,2400))),(.9,pele(45,1,1,1.6,.4,5))),2.4,.45,3000),.8);E['combo']=seco(eco(soma((0,pele(56,.6,1,1.8,.4,8)),(0,ferro(740,1,.6,6)),(.06,harpa(freq(74),1,.7)),(.12,harpa(freq(81),1,.7)),(.18,harpa(freq(86),1.2,.7))),1.4,.3,5500),.85)
    for p in VZ:
        for tp,k in(('ataque',2),('dor',3),('morte',2)):g(f'{p}_{tp}',k,lambda:fala(p,tp))
    for p in('ver','roc','orc','gol','dem'):E[p+'_vem']=vem(p)
    E['uivo']=uivo()
    return E
# ---------- ambientes, em laço
def laco(x,emenda=1.2):k=n(emenda);w=np.sqrt(np.linspace(0,1,k));y=x[:len(x)-k].copy();y[:k]=y[:k]*w+x[-k:]*w[::-1];return y
def vento(d,f=420,v=1):x=rosa(d);m=lp(inst.R.standard_normal(n(d)),.35);m=.6+.4*m/np.abs(m).max();return(bp(x,f*.35,f*1.7)*m+bp(x,f*2,f*3.4)*np.clip(m-.55,0,1)*1.1)*v*2
def passaro(k):
    y=np.zeros(0)
    for _ in range(k):d=rr(.05,.12);q=t(d)/d;f=rr(2600,4600);c=f*(1+rr(-.25,.3)*q+.08*np.sin(np.pi*q*rr(1,4)));y=np.concatenate([y,np.sin(T2*np.cumsum(c)/SR)*np.sin(np.pi*q)**.7*rr(.4,1),np.zeros(n(rr(.02,.09)))])
    return y
def poevs(b,l,mx=1):
    for y,v in l:i=int(rr(0,1)*(len(b)-len(y)-1));b[i:i+len(y)]+=y*v
    return b
def grilo(d,f=4300):q=t(d);return np.sin(T2*f*q)*(np.sin(T2*31*q)>.1)*((q%1.15)<.62)*np.minimum(1,(q%1.15)/.05)
def amb():
    A={};D=17.2;v=lambda x,g:laco(x/(np.sqrt((x**2).mean())+1e-9)*g)
    A['a_dia']=v(poevs(vento(D,380,.5),[(eco(passaro(inst.R.integers(2,7)),1.4,.45,5500),rr(.05,.2))for _ in range(13)]),.05);A['a_noite']=v(poevs(vento(D,260,.45)+grilo(D)*.035+grilo(D,4900)*.02,[(eco(seco(osc(tab([1,.2]),freq(57)*np.concatenate([np.ones(n(.25)),np.full(n(.55),.94)]),.8)*env(.8,.05,.35)),2,.5,1800),.12)for _ in range(3)]),.045)
    A['a_vento']=v(vento(D,560,1)+vento(D,1300,.25),.05);A['a_agua']=v(bp(rosa(D),250,1800)*(1+.3*np.sin(T2*.23*t(D)))+sum(poevs(np.zeros(n(D)),[(passo('agua'),.35)for _ in range(16)])for _ in(0,)),.05)
    b=lp(rosa(D),160)*1.2+vento(D,170,.4);A['a_caverna']=v(poevs(b,[(eco(np.sin(T2*np.cumsum(np.linspace(f,f*1.35,n(.07)))/SR)*env(.07,.002,.05),2.6,.7,5000),.3)for f in inst.R.uniform(700,1500,9)]),.045)
    A['a_fogueira']=v(lp(rosa(12),500)*.8+graos(12,170,1200,8000,1.3)*1+bp(rosa(12),400,1500)*.25,.06);A['a_fenda']=v(poevs(lp(rosa(D),120)*1.3+osc(tab([1,.5,.3]),36.7,D)*.14+vento(D,220,.4),[(eco(seco(coro(freq(m),2.5,1,.9,1.2,(330,680,2300)),.5),2.8,.6,2200),.16)for m in(50,51,56)]),.055)
    A['a_areia']=v(vento(D,900,1.1)+bp(rosa(D),2500,7000)*.35*(1+.6*np.sin(T2*.31*t(D))),.06);return A
