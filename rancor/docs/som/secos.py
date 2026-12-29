# v42: nenhum som de ação tem nota. Magia é ar, faísca, gelo e fogo; luta é impacto; menu é couro, madeira e papel.
from efeitos import *
import efeitos as Ef
def varre(d,a,b,q=1.1,ata=.05,forma=2):# sopro que varre de uma altura a outra: ruído filtrado em pedaços, sem tom definido
    N=n(d);x=inst.R.standard_normal(N+2000);o=np.zeros(N);M=512;w=np.hanning(M);
    for i in range(0,N-M,M//4):
        c=a*(b/a)**(i/N);X=np.fft.rfft(x[i:i+M]*w);f=np.fft.rfftfreq(M,1/SR)+1;o[i:i+M]+=np.fft.irfft(X*np.exp(-(np.log2(f/c)/q)**2))*w
    e=np.minimum(1,np.arange(N)/max(1,n(ata)))*np.linspace(1,0,N)**forma;o*=e;return o/(np.abs(o).max()+1e-9)
def faisca(d,q,a=2500,b=9000,cai=2):# estalos curtos e secos, cada um num ponto do agudo
    o=np.zeros(n(d)+400)
    for _ in range(q):
        i=int(inst.R.random()**cai*n(d));L=inst.R.integers(40,190);y=hp(inst.R.standard_normal(400),a+(b-a)*inst.R.random()*.6)[:L]*np.exp(-np.arange(L)/(L*.22));o[i:i+L]+=y*rr(.2,1)*(1-i/len(o))
    return o/(np.abs(o).max()+1e-9)
def baque(d=.22,f=120,v=1):# empurrão grave que escorrega para baixo: sente-se, não se canta
    t=np.arange(n(d))/SR;return np.sin(2*np.pi*np.cumsum(f*np.exp(-t*14)+38)/SR)*np.exp(-t*16)*v
def pack():
    E=Ef.pack();s=seco
    for k in[k for k in E if k.startswith('col_')or k in('b_metal0','b_metal1','b_metal2','bloq0','bloq1','bloq2','magia')]:del E[k]
    def V(nm,l):
        for i,x in enumerate(l):E[f'{nm}{i}'if len(l)>1 else nm]=x
    P=lambda i,r=1,v=1:g(f'i:impactPunch_medium_00{i%5}',r,v=v)
    # magia do cajado: lança com um sopro, acerta com um estouro de ar e faíscas
    V('magia',[s(soma((0,varre(.34,700*r,3600*r,1.2,.05,1.6)),(.02,faisca(.26,26)*.45),(0,baque(.16,110,.5))),.42)for r in(.9,1,1.12)])
    V('magiah',[s(soma((0,varre(.26,4200*r,500*r,1.5,.003,2.4)),(0,P(i,.8,.75)),(0,baque(.2,130,.8)),(.01,faisca(.34,40)*.5)),.6)for i,r in enumerate((.9,1,1.12,.96))])
    V('geloh',[s(soma((0,P(i,.95,.55)),(0,g('o:ice-'+str(i+2),1.25,.34,v=.8,agudo=500)),(0,varre(.2,5200,1500,1.4,.003,2.4)*.6),(.02,faisca(.3,46,4500)*.55),(0,baque(.16,120,.6))),.6)for i in range(3)])
    V('fogoh',[s(soma((0,g(f's:explosionCrunch_00{i}',1.5,.4,v=.7,grave=3200)),(0,varre(.4,1800,260,1.6,.01,2)),(.05,faisca(.4,34,1800,5000)*.4),(0,baque(.22,110,.9))),.62)for i in(0,1)])
    V('seivah',[s(soma((0,g(f'o:squish-{i+2}',.85,.24,v=.8)),(0,g('o:leaves-3',1.3,.3,v=.6)),(0,P(i,.85,.6)),(.03,g('o:twig_snap-1',1.2,.14,v=.4))),.55)for i in(0,1)])
    # habilidades
    E['luz']=s(eco(soma((0,varre(.95,900,5200,1.5,.5,1.1)),(.3,faisca(1,90,5000,11000,1)*.38),(.42,varre(.8,5200,1800,1.4,.02,2)*.8),(.42,baque(.4,85,.7))),1.2,.3,6000),.48)
    E['almas']=s(eco(soma((0,g('o:breath-3',.7,1.8,v=.9,sol=.7)),(0,varre(1.3,300,1400,1.6,.5,1.2)*.7),(.35,g('o:hiss-3',.6,1.1,v=.4,ata=.2,sol=.5)),(.1,baque(.6,70,.8))),1.8,.38,2600),.55)
    E['gelo']=s(eco(soma((0,g('o:ice-2',1.1,1.2,agudo=250)),(0,g('o:ice-4',.9,.9,v=.7,agudo=250)),(0,varre(.6,5000,900,1.6,.02,1.6)*.7),(.04,faisca(.8,110,4500,11000)*.5),(0,baque(.3,95,.9))),1.1,.22,6000),.62)
    E['raio']=s(eco(soma((0,faisca(.4,130,1500,9000,1.5)),(0,varre(.3,7000,900,2,.002,2.2)),(0,g('s:explosionCrunch_002',1.4,.6,v=.7)),(.03,g('o:thunder-1',1.3,1.2,v=.9)),(0,baque(.35,110,1))),1.2,.2),.75)
    E['grito']=s(eco(soma((0,g('o:roar-4',1.05)),(.02,g('o:roar-5',.9,v=.7)),(0,g('i:impactPlate_heavy_002',.8,.2,v=.6,grave=2200)),(0,baque(.5,90,1))),1.1,.2),.68)
    E['escudo']=s(eco(soma((0,g('i:impactPlate_heavy_000',.85,.24,grave=2600)),(0,g('i:impactPunch_heavy_001')),(0,g('i:impactWood_heavy_002',.8)),(.02,varre(.4,1600,400,1.6,.01,2)*.5),(0,baque(.35,95,1))),1.1,.2),.68)
    # combo: chega, bate e espalha. Pronto: lâmina saindo da bainha
    E['combo']=s(eco(soma((0,varre(.16,600,4800,1.3,.14,.4)*.7),(.13,g('i:impactPunch_heavy_003')),(.13,g('s:explosionCrunch_000',1.2,.5,v=.8,grave=4200)),(.13,baque(.5,125,1.2)),(.15,g('i:impactMining_003',1,.3,v=.6)),(.16,faisca(.5,60,2500,9000)*.45),(.13,varre(.6,3600,350,1.7,.004,2)*.7)),1,.2,4200),.74)
    E['pronto']=s(soma((0,g('r:drawKnife1',.95,.45,agudo=900)),(0,varre(.4,900,4200,1.2,.25,1)*.8),(.3,g('r:beltHandle1',1,v=.35)),(.28,baque(.2,110,.7))),.5)
    E['suprema']=s(eco(soma((0,varre(.42,250,5000,1.5,.4,.25)),(.38,g('s:explosionCrunch_003',.8)),(.38,g('s:lowFrequency_explosion_000')),(.38,baque(.8,140,1.5)),(.4,g('o:thunder-1',.8,2,v=.8,sol=.8)),(.4,faisca(.9,120,2000,9000)*.4)),1.6,.26,3200),.9)
    carne=lambda i:soma((0,P(i,1.05)),(0,g('o:squish-'+str(i%5+1),1,.16,v=.4)),(0,g('r:chop',1.1,v=.45)))
    V('acerta',[s(soma((0,carne(i)),(0,baque(.12,120,.5))),.68)for i in range(4)])
    V('acertam',[s(soma((0,carne(i)),(0,g(f'i:impactPlate_medium_00{i}',.8,.09,v=.7,grave=3500)),(0,g('o:chain-'+str(i+1),1.2,.14,v=.4))),.66)for i in range(3)])
    E['crit']=s(soma((0,carne(2)),(0,g('i:impactPunch_heavy_002')),(0,g('o:whip-1',1,.3,v=.6)),(0,varre(.18,5000,700,1.6,.002,2.4)*.7),(0,baque(.3,140,1.2))),.82)
    V('bloq',[s(soma((0,g(f'i:impactPlate_medium_00{i}',.7,.1,grave=3000)),(0,g(f'i:impactWood_heavy_00{i}',.9)),(0,g('o:chain-'+str(i+1),1,.16,v=.45)),(0,baque(.14,130,.7))),.66)for i in range(3)])
    # metal batido: seco, cortado antes de cantar
    V('b_metal',[s(soma((0,g(f'i:impactPlate_light_00{i}',.8,.06,grave=4200)),(0,g(f'i:impactMining_00{i}',1.5,.12,v=.7)),(0,g('r:metalLatch',.9+.1*i,.1,v=.5))),.5)for i in range(3)])
    V('q_cristal',[s(soma((0,g(f'i:impactGlass_heavy_00{i+1}',.9,.3,agudo=600)),(.02,faisca(.5,70,3500,11000)*.6),(0,g(f'i:impactMining_00{i}',1.2,.2,v=.6))),.6)for i in(0,1)])
    E['estilhaco']=s(eco(soma((0,g('i:impactGlass_heavy_000',.95,.35,agudo=500)),(0,g('o:ice-3',1,.8,v=.8,agudo=300)),(.01,faisca(.9,150,3500,11500)*.7),(0,g('i:impactPunch_heavy_001',v=.7)),(0,baque(.4,130,1.2))),1.1,.22,7000),.78)
    V('p_agua',[s(soma((0,g(f'o:splash-{k}',1.3,.22,v=.6,agudo=300)),(0,g('i:footstep_snow_001',.8,v=.3))),.42)for k in(2,3,4)])
    # mãos e telas: couro, papel e madeira
    V('pega',[s(soma((0,g(a,1.1,.17)),(0,g('i:impactSoft_medium_000',1.6,v=.6)),(.03,g('r:cloth1',1.5,.1,v=.25))),.4)for a in('r:handleSmallLeather','r:handleSmallLeather2','r:cloth2')])
    E['moeda']=s(soma((0,g('r:handleCoins2',1,.4)),(0,g('i:impactSoft_medium_000',1.5,v=.4))),.4)
    E['clique']=s(soma((0,g('i:impactWood_light_001',1.15,.06)),(0,g('i:impactSoft_medium_002',1.7,v=.5))),.28)
    E['abre']=s(soma((0,g('r:bookOpen',1)),(.03,g('r:clothBelt',1.2,.25,v=.35))),.38);E['fecha']=s(soma((0,g('r:bookClose',1)),(.02,g('i:impactSoft_medium_001',1.2,v=.4))),.36)
    # quem chega com chifre ou tambor continua: é aviso de guerra
    return E
