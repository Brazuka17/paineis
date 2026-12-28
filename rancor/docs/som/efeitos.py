# efeitos do Rancor feitos de gravações reais (CC0): Kenney, OpenGameArt e Freesound pelo pacote game-sound-effects, e VSCO 2 CE.
from inst import *
import inst
G='/home/claude/livre/npm/game-sound-effects-0.2.6/package/public/sounds/'
AB={'i':'impact-sounds/','r':'rpg-audio/','o':'opengameart/','f':'freesound/','s':'sci-fi-sounds/','u':'interface-sounds/'}
def g(nome,r=1,d=None,de=0,v=1,grave=None,agudo=None,ata=0,sol=None):# gravação: velocidade, duração, começo, volume, filtros
    x=muda(ler(G+AB[nome[0]]+nome[2:]+'.mp3'),r)[int(de*SR):]
    if d:x=x[:n(d)].copy();k=min(len(x),n(sol or min(.12,d*.4)));x[-k:]*=np.linspace(1,0,k)**1.5
    else:x=x.copy()
    if ata:k=min(len(x),n(ata));x[:k]*=np.linspace(0,1,k)
    if grave:x=lp(x,grave)
    if agudo:x=hp(x,agudo)
    return x/np.abs(x).max()*v
def soma(*l):
    L=max(int(a*SR)+len(y)for a,y in l);o=np.zeros(L)
    for a,y in l:i=int(a*SR);o[i:i+len(y)]+=y
    return o
def seco(x,p=.7,rms=None):# mesmo volume ouvido para todos: limita o pico e nivela pela energia
    x=np.asarray(x,float);w=1600;e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same').max())if len(x)>w else np.sqrt((x**2).sum()/w);x=x/(e+1e-9)*(rms or p*.3);k=np.abs(x).max();return x if k<.95 else np.tanh(x/.95*1.0)*.95
def eco(x,seg=1,mix=.25,cor=3500):return sala(np.asarray(x),seg,mix,cor).mean(0)
def rr(a,b):return inst.R.uniform(a,b)
def H(ns,v=.6,d=1.6):return soma(*[(a,harpa(freq(m),d,v))for a,m in ns])
def T(ns,v=.6,br=.7):return soma(*[(a,trompa(freq(m),d,v,br))for a,m,d in ns])
def raspa(x,k=3):return np.tanh(x*k)/np.tanh(k)
VOZ={# quem fala: gravação, velocidade. Dor é curta, morte é longa
 'orc':{'ataque':[('o:roar-4',.95,.6),('o:zombie-5',.72,.6)],'dor':[('o:zombie-3',.8,.32),('o:zombie-5',.85,.3),('o:roar-5',1.1,.3)],'morte':[('o:zombie-1',.78,1.2),('o:zombie-2',.8,1.2)]},
 'roc':{'ataque':[('o:zombie-5',.98,.5),('o:zombie-3',1.05,.5)],'dor':[('o:zombie-3',1.12,.25),('o:zombie-5',1.15,.26),('o:zombie-4',1.2,.28)],'morte':[('o:zombie-4',1.02,.8),('o:zombie-3',.92,.8)]},
 'ver':{'ataque':[('o:breath-1',1.12,.35),('o:breath-2',1.2,.3)],'dor':[('f:gasp-1',1.2,.28),('f:gasp-2',1.35,.28),('o:breath-1',1.3,.25)],'morte':[('f:gasp-1',.95,.6),('f:gasp-2',1.02,.6)]},
 'dem':{'ataque':[('o:roar-5',1.25,.5),('o:hiss-1',.8,.5)],'dor':[('o:hiss-2',.9,.3),('o:roar-5',1.5,.28),('o:hiss-4',.8,.3)],'morte':[('o:roar-1',1.15,1.3),('o:roar-3',1.4,1.2)]},
 'fera':{'ataque':[('o:dog-3',.72,.4),('o:dog-1',.7,.4)],'dor':[('o:dog-4',.95,.25),('o:dog-5',.9,.22),('o:dog-2',.9,.3)],'morte':[('o:roar-4',1.2,.7),('o:roar-5',1,.7)]}}
def fala(p,t,i):
    if p=='gol':return{'ataque':lambda:seco(soma((0,g('i:impactMining_00'+str(i),.7,.5)),(.02,g('o:ground_slam-1',.7,.5,v=.8))),.6),'dor':lambda:seco(soma((0,g('i:impactMining_00'+str(i+1),1,.3)),(0,g('o:hammer-1',.7,.25,v=.7))),.55),'morte':lambda:seco(soma((0,g('o:ground_slam-'+str(3+i),.7)),(.08,g('i:impactMining_000',.8)),(.25,g('i:impactMining_003',.7)),(.42,g('i:impactMining_002',.9,v=.8)),(.1,g('o:dig-1',.7,v=.4))),.8)}[t]()
    a,r,d=VOZ[p][t][i];y=g(a,r*rr(.98,1.02),d,.32 if a=='o:zombie-1'else 0)
    if p=='dem':y=soma((0,y),(.01,g('o:hiss-3',1.1,d*.8,v=.25)))
    return seco(y,.55 if t!='morte'else .62)
def uivo(i=2,r=1,d=3.6):return eco(seco(g('f:wolf_howl-'+str(i),r,d,sol=.8,agudo=180),.5),1.6,.3,2600)
def vem(p):
    if p=='ver':return seco(eco(soma((0,uivo(2,1.05,2.6)),(1.1,T(((0,62,1.4),(.02,69,1.4)),.5,.4)),(.2,g('o:leaves-2',1,1.5,v=.3))),2,.25),.7)
    if p=='roc':return seco(eco(soma(*[(a,pele(50,1.2,1))for a in(0,.5,1,1.25,1.8)],*[(a,g('o:clang-1',.9,1,v=.7))for a in(1,1.8)],(1.8,T(((0,38,1.2),(0,45,1.2)),.5,.9))),1.8,.28),.8)
    if p=='orc':return seco(eco(soma(*[(a,pele(48,1,1))for a in(0,.32,.64,.8,1.28,1.6,1.92,2.08)],(.6,g('o:roar-3',.95,1.6,v=.9)),(1.7,g('o:roar-1',.85,1.6,v=.8))),1.5,.22),.8)
    if p=='gol':return seco(eco(soma(*[(a,g('o:ground_slam-'+str(k),.55))for a,k in((0,1),(.85,4),(1.7,1),(2.5,3))],*[(a+.08,g('i:impactMining_00'+str(k),.6,v=.8))for k,a in enumerate((0,.85,1.7,2.5))],*[(a,pele(40,1.6,.8))for a in(0,.85,1.7,2.5)]),2.2,.3,1800),.85)
    return seco(eco(soma((0,g('o:roar-2',.8,2.6,sol=.8)),(.5,g('o:roar-3',.7,2.4,v=.9,sol=.8)),(0,g('o:thunder-1',.8,3,v=.8)),(0,T(((0,38,2.6),(0,39,2.6)),.35,.9))),2.4,.35,2600),.85)
def pack():
    E={}
    def V(nm,l):# variações
        for i,x in enumerate(l):E[f'{nm}{i}'if len(l)>1 else nm]=x
    s=lambda x,p:seco(x,p)
    # assinatura do Rancor: ré mi fá lá sol. A cadência si bemol, dó, ré maior fecha as fanfarras
    A5=((0,74),(.12,76),(.2,77),(.36,81));cad=lambda t0,v,L:[(t0,m,.2)for m in(58,65,70,74)]+[(t0+.22,m,.2)for m in(60,67,72,76)]+[(t0+.44,m,L)for m in(62,69,74,78)]
    M=lambda ns,v=.5,d=.5:soma(*[(a,marimba(freq(m),d,v))for a,m in ns]);S=lambda ns,v=.4,d=1:soma(*[(a,sininho(freq(m),d,v))for a,m in ns])
    # passos
    V('p_grama',[s(g(f'i:footstep_grass_00{i}',1,agudo=90),.42)for i in(1,2,3,4)]);V('p_pedra',[s(g(f'r:footstep0{i}',1.05,.16),.45)for i in(0,1,3,6)]);V('p_madeira',[s(g(f'i:footstep_wood_00{i}',1,agudo=60)if 0 else soma((0,g(f'i:footstep_wood_00{i}')),(0,g(f'i:impactWood_light_00{i}',.8,v=.35))),.45)for i in range(4)])
    V('p_areia',[s(g(f'i:footstep_carpet_00{i}',1)*.6+0 if 0 else soma((0,g(f'i:footstep_carpet_00{i}')),(0,g('o:leaves-1',1.2,.13,.1+i*.12,.3,ata=.02))),.38)for i in range(4)]);V('p_neve',[s(g(f'i:footstep_snow_00{i}'),.42)for i in range(4)]);V('p_agua',[s(g(f'o:splash-{i}',1.1,.36,sol=.2),.4)for i in(2,4,5,1)])
    # bater num bloco (repete enquanto quebra) e quebrar
    V('b_pedra',[s(soma((0,g(f'i:impactMining_00{i}',1.35,.22)),(0,g(f'o:hammer-{3+i}',.9,.12,v=.45))),.55)for i in range(3)]);V('b_madeira',[s(soma((0,g(f'i:impactWood_medium_00{i}')),(0,g('o:wood_chop-'+'245'[i],1,.18,v=.6))),.6)for i in range(3)])
    V('b_terra',[s(soma((0,g(f'i:impactSoft_medium_00{i}',1.1)),(0,g(f'i:footstep_grass_00{i+1}',.8,v=.8))),.5)for i in range(3)]);V('b_folha',[s(g('o:leaves-1',1.1,.2,de),.4)for de in(.02,.2,.38)]);V('b_metal',[s(g(f'i:impactMetal_medium_00{i}',.85),.5)for i in range(3)])
    V('q_pedra',[s(soma((0,g(f'i:impactMining_00{i}',.9)),(.02,g('o:ground_slam-'+'25'[i-2],1.1,.35,v=.6)),(.05,g('o:dig-1',.9,.4,v=.4))),.75)for i in(2,3)]);V('q_madeira',[s(soma((0,g(f'i:impactPlank_medium_00{i}')),(0,g('o:wood_chop-'+'45'[i],.9,v=.8)),(.02,g('o:twig_snap-1',.7,.25,v=.35)),(.06,g(f'i:impactWood_light_00{i}',.9,v=.5))),.7)for i in(0,1)])
    V('q_terra',[s(soma((0,g(f'i:impactSoft_heavy_00{i}')),(0,g('o:dig-1',.8+.1*i,.4,v=.5)),(.03,g(f'i:footstep_grass_00{i+2}',.7))),.6)for i in(0,1)]);V('q_folha',[s(g(f'o:leaves-{i}',1.15,.45),.5)for i in(1,3)]);V('q_cristal',[s(soma((0,g(f'i:impactGlass_heavy_00{i}')),(.02,g(f'i:impactGlass_light_00{i}',1.1,v=.7)),(.07,g(f'i:impactGlass_light_00{i+1}',1.25,v=.5)),(.12,g(f'i:impactGlass_medium_00{i}',1.3,v=.35))),.6)for i in(0,1)])
    V('poe',[s(soma((0,g(f'i:impactWood_heavy_00{i}')),(0,g(f'r:bookPlace{i+1}',1,v=.6))),.55)for i in range(3)])
    # luta
    V('golpe',[s(g('r:knifeSlice',r,.22,.02,agudo=350,ata=.02),.4)for r in(.92,1,1.08)]);V('golpel',[s(g('r:knifeSlice2',r,.17,.05,ata=.02),.34)for r in(1.1,1.2)]);V('golpep',[s(soma((0,g('r:knifeSlice',.62,.4,ata=.03)),(.02,g('o:whoosh-5',.8,v=.6))),.52)for _ in(0,1)][:2])
    carne=lambda i:soma((0,g(f'i:impactPunch_medium_00{i%5}',1.05)),(0,g('o:squish-'+str(i%5+1),1,.16,v=.4)),(0,g('r:chop',1.1,v=.45)));V('acerta',[s(carne(i),.68)for i in range(4)])
    V('acertam',[s(soma((0,carne(i)),(0,g(f'i:impactMetal_light_00{i}',.8,v=.45)),(0,g(f'i:impactPlate_light_00{i}',v=.5))),.66)for i in range(3)]);V('acertap',[s(soma((0,g(f'i:impactMining_00{i}',1.2,.25)),(0,g('o:hammer-5',.8,.15,v=.5))),.66)for i in(0,1)])
    V('bloq',[s(soma((0,g(f'i:impactPlate_heavy_00{i}')),(0,g(f'i:impactMetal_medium_00{i}',.7,v=.8)),(0,g('o:clang-4',.8,v=.25))),.68)for i in range(3)])
    E['crit']=s(soma((0,carne(2)),(0,g('i:impactPunch_heavy_002')),(0,g('o:clang-4',.7,v=.35)),(0,g('o:whip-1',1,.3,v=.4))),.82);E['estilhaco']=s(eco(soma((0,g('i:impactGlass_heavy_000')),*[(rr(.02,.3),g(f'i:impactGlass_{k}_00{i}',rr(.9,1.4),v=rr(.3,.7)))for i in range(5)for k in('light','medium')],(0,g('o:ice-4',1.1,v=.6))),1,.18,6000),.8)
    V('dor',[s(soma((0,g(a,r,.3)),(0,g(f'i:impactPunch_medium_00{i}',v=.7))),.55)for i,(a,r)in enumerate((('f:gasp-2',1),('f:gasp-1',.92),('o:breath-1',.85)))]);E['morre']=s(eco(soma((0,g('f:gasp-2',.8,.7)),(.55,g('i:impactPunch_heavy_000',.8)),(.62,g('r:dropLeather',.8)),(.5,arco(freq(38),1.9,.2,.35,.3,1)),(.5,arco(freq(45),1.9,.2,.25,.3,1))),1.5,.25),.7)
    E['cora']=s(g('o:heartbeat-1',1,.5,grave=400),.6);E['queda']=s(soma((0,g('i:impactSoft_heavy_001')),(0,g('r:footstep04',.8,v=.6))),.6);E['pulo']=s(g('r:cloth4',1.3,.16,agudo=200),.22);E['esquiva']=s(g('r:cloth2',1.1),.35)
    # mãos, bolsa, telas
    V('pega',[s(soma((0,g(a,1.1,.17)),(0,g('i:impactSoft_medium_000',1.5,v=.35))),.4)for a in('r:handleSmallLeather','r:handleSmallLeather2','r:cloth2')]);E['clique']=s(soma((0,g('i:impactWood_light_001',1.1,v=.5)),(0,xilo(freq(81),.1,.06))),.28);E['abre']=s(soma((0,g('r:bookOpen',1)),(.02,M(((0,69),(.07,74)),.28,.3))),.38);E['fecha']=s(soma((0,g('r:bookClose',1)),(.02,M(((0,74),(.07,69)),.24,.3))),.36)
    E['bau']=s(soma((0,g('r:creak1',.9,.4,v=.6)),(.3,g('r:doorOpen_1',1,.4))),.5);E['portao']=s(soma((0,g('f:gate-2',1,1.1,sol=.3)),(.7,g('r:doorClose_4',.8))),.6);E['equipa']=s(soma((0,g('r:clothBelt2',1.1,.35)),(.12,g('r:beltHandle1',.8,v=.35)),(.2,g('i:impactPlate_light_000',1,v=.5))),.48)
    # criar: serra, duas marteladas na madeira. Nenhuma nota
    E['cria']=s(soma((0,g('o:sawing-1',1.15,.34,.05,.6,ata=.03)),(.36,g('o:hammer-2',1)),(.36,g('i:impactWood_medium_001',1,v=.5)),(.56,g('o:hammer-1',1.05,v=.9)),(.56,g('i:impactWood_medium_002',1,v=.5))),.52)
    # forja: três marteladas na bigorna e o ferro na água
    mar=lambda i:soma((0,g(f'o:hammer-{3+i}',.75)),(0,g(f'i:impactMetal_heavy_00{i}',.8,v=.8)),(0,g('o:clang-4',.6,v=.4)),(0,g('i:impactPlate_medium_000',v=.5)));E['forja']=s(eco(soma((0,mar(0)),(.3,mar(1)*.85),(.6,mar(2)),(.95,g('o:hiss-3',.8,.8,v=.28,ata=.03))),.8,.14),.62)
    E['come']=s(g('o:eat-4',1,.6),.46);E['bebe']=s(soma((0,g('o:drink-4')),(.36,g('o:drink-5'))),.45);E['tiro']=s(soma((0,g('o:whip-1',1.5,.12,v=.4)),(0,g('r:knifeSlice',1.35,.2,.04,v=.6)),(0,g('i:impactWood_light_003',.9,v=.6))),.5);E['flechab']=s(soma((0,g('o:wood_chop-5')),(0,g('i:impactWood_light_002',1.2,v=.6))),.5);E['pedrada']=s(soma((0,g('o:whoosh-5',.9)),(0,g('r:knifeSlice',.7,.3,v=.5))),.45)
    # magia e habilidades
    E['magia']=s(g('o:magic-3',1.15,.8,sol=.4),.46);E['raio']=s(eco(soma((0,g('o:electric-1',1,.5,.3,sol=.2)),(0,g('s:explosionCrunch_002',1.4,.6,v=.7)),(.03,g('o:thunder-1',1.3,1.2,v=.8))),1.2,.2),.75);E['fogo']=s(soma((0,g('s:explosionCrunch_001',.9,.9,grave=2500)),(0,g('o:whoosh-4',.7,.8,v=.5)),(.1,g('o:campfire-2',1.2,.8,v=.4))),.62)
    E['gelo']=s(eco(soma((0,g('o:ice-2',1.1,1.2)),(.02,g('i:impactGlass_light_000',.9,v=.5)),(.1,g('i:impactGlass_light_003',1,v=.4)),(0,g('o:whoosh-4',1.1,.6,v=.35))),1.1,.22,6000),.6);E['luz']=s(eco(soma((0,H([(i*.055,m)for i,m in enumerate((74,77,81,84,86,89))],.55,1.2)),(.1,S(((0,86),(.11,93)),.25,1.2)),(0,arco(freq(74),1.2,.2,.18,.3,.6)),(0,arco(freq(81),1.2,.2,.15,.3,.6))),1.4,.28,5500),.5)
    E['sombra']=s(eco(soma((0,g('o:whoosh-1',1.3,.7,.1,grave=3000)),(0,g('r:cloth3',.8,v=.6))),1,.3,2400),.5);E['almas']=s(eco(soma((0,g('o:portal-4',.7)),(0,g('o:breath-3',.75,1.8,v=.7,sol=.7)),(.1,arco(freq(50),1.6,.2,.3,.4,.8)),(.1,arco(freq(51),1.6,.2,.22,.4,.8))),1.8,.35,2600),.55)
    E['raizes']=s(soma((0,g('o:twig_snap-2',.6,.7,v=.7)),(0,g('i:impactPlank_medium_002',.8)),(.1,g('r:creak1',.65,.7,v=.6)),(.12,g('o:dig-1',.7,.6,v=.7)),(.18,g('i:impactWood_heavy_003',.8))),.66);E['escudo']=s(eco(soma((0,g('i:impactPlate_heavy_000')),(0,g('o:clang-1',.85,1.1,v=.8)),(0,g('i:impactPunch_heavy_001',v=.8))),1.1,.2),.68)
    E['grito']=s(eco(soma((0,g('o:roar-4',1.05)),(.02,g('o:roar-5',.9,v=.7)),(0,T(((0,50,.9),(.02,57,.9)),.4,.9))),1.1,.2),.68);E['urso']=s(eco(g('o:roar-3',.95,1.8,sol=.6),1.1,.18),.68)
    E['bomba']=s(eco(soma((0,g('s:explosionCrunch_003',.85)),(0,g('s:lowFrequency_explosion_000')),(0,g('i:impactMining_002',.6,v=.7)),(.12,g('o:car_crash-1',.7,.8,v=.25,grave=2500))),1.3,.2,2400),.9)
    E['selo']=s(eco(soma((0,g('o:ground_slam-1',.6)),(0,g('i:impactMining_000',.6)),(.3,g('i:impactMining_003',.7)),(.1,g('o:thunder-1',.9,1.8,v=.7)),(.55,g('o:ground_slam-4',.7,v=.7))),1.8,.28,2600),.8);E['portal']=s(eco(soma((0,g('o:portal-2',.7)),(.1,g('o:whoosh-1',.7,1.6,v=.6,sol=.6)),(.7,g('s:lowFrequency_explosion_001',.8,v=.8))),2,.35,3200),.62)
    # avisos: instrumentos afinados, em ré
    for i,m in enumerate((74,77,79,81,84,86,89)):E['col_'+'abcdefg'[i]]=s(soma((0,marimba(freq(m),.35,.6)),(0,sininho(freq(m),.35,.16))),.3)
    sino=lambda v:muda(g('o:ding-3',1),.4706)*v;E['sino']=s(eco(soma((0,sino(1)),(0,g('i:impactBell_heavy_001',.614,v=.7)),(1.3,sino(.8)),(1.3,g('i:impactBell_heavy_001',.614,v=.55))),2,.28),.62);E['trompa']=s(eco(T(((0,50,.7),(0,57,.7),(.8,50,1.9),(.8,57,1.9),(.8,62,1.9)),.6,.9),2.2,.32),.68)
    E['combo']=s(eco(soma((0,g('i:impactPunch_heavy_003')),(0,pele(50,.6,.7)),(0,g('o:clang-4',.7,v=.2)),(.04,soma(*[(a,trompete(freq(m),d,.4))for a,m,d in((0,74,.09),(.09,77,.09),(.18,81,.38))])),(.04,H(((0,74),(.09,77),(.18,81)),.4,.8))),.9,.18,5500),.66)
    E['nivel']=s(eco(soma((0,H(((0,69),(.08,74),(.16,78),(.24,81)),.5,.8)),(.34,T(cad(0,.5,.9),.34,.95)),(.34,soma(*[(a,trompete(freq(m+12),d,.22))for a,m,d in((0,62,.2),(.22,64,.2),(.44,66,.9))])),(.78,S(((0,86),(.09,90),(.18,93)),.35)),(.78,pele(50,.8,.45))),1.3,.24,5200),.62);E['raro']=s(eco(soma((0,soma(*[(i*.075,harpa(freq(m),.9,.4))for i,m in enumerate((62,65,69,74,77,81,86))])),(.55,soma(*[(a,flauta(freq(m+12),d,.34))for a,m,d in((0,62,.17),(.18,64,.1),(.28,65,.2),(.5,69,.4))])),(1.05,T(cad(0,.5,1.5),.36,.95)),(1.05,soma(*[(a,trompete(freq(m+12),d,.24))for a,m,d in((0,65,.2),(.22,67,.2),(.44,69,1.5))])),(1.49,S(((0,86),(.1,90),(.2,93),(.3,98)),.35,1.4)),(1.49,pele(50,1,.55)),(1.49,prato(1.6,.14))),1.7,.28,5600),.62);E['missao']=s(eco(soma((0,M(A5,.5)),(0,S([(a,m+12)for a,m in A5],.2,.8)),(0,soma(*[(a,flauta(freq(m),d,.3))for(a,m),d in zip(A5,(.11,.08,.15,.5))]))),1,.2,5200),.46)
    E['vitoria']=s(eco(soma((0,T([(a,m+k,d*.92)for a,m,d in((0,62,.4),(.4,64,.14),(.54,65,.36),(.9,69,.75),(1.65,67,.25),(1.9,70,.3),(2.2,72,.3),(2.5,74,2.4))for k in(0,-12)],.42,.95)),(0,soma(*[(a,trompete(freq(m+12),d*.9,.28))for a,m,d in((0,62,.4),(.4,64,.14),(.54,65,.36),(.9,69,.75),(1.65,67,.25),(1.9,70,.3),(2.2,72,.3),(2.5,78,2.4))])),*[(a,pele(50,1,.7))for a in(0,.9,1.9,2.2,2.5)],*[(a,caixa(.18))for a in(.4,.54,1.25,1.4,1.55,1.65,2.05,2.35)],(2.5,prato(2.2,.3)),*[(2.5,arco(freq(m),2.5,.5,.3,.05,.8))for m in(50,57,62,66,69)],(2.5,S(((0,86),(.12,90),(.24,93),(.36,98)),.3,1.4))),1.9,.28,5200),.74)
    E['derrota']=s(eco(soma(*[(a,arco(freq(m),d,.3,.6,.08,.5))for a,m,d in((0,62,.8),(.8,60,.8),(1.6,58,.8),(2.4,57,2.4),(2.4,50,2.4),(2.4,53,2.4))],*[(a,pele(46,1.4,.7))for a in(0,1.6,2.4)]),2.4,.35,3200),.66);E['traicao']=s(eco(soma((0,g('o:sting-2',.9)),(0,pele(46,1.4,.8)),(.1,T(((0,50,1.8),(0,51,1.8),(0,56,1.8)),.4,.95))),2,.28),.75)
    for p in('ver','roc','orc','gol','dem','fera'):
        for tp,k in(('ataque',2),('dor',3),('morte',2)):V(f'{p}_{tp}',[fala(p,tp,i)for i in range(k)])
    for p in('ver','roc','orc','gol','dem'):E[p+'_vem']=vem(p)
    E['uivo']=uivo();return E
# ---------- ambientes gravados, em laço
def laco(x,emenda=1.2):k=n(emenda);w=np.sqrt(np.linspace(0,1,k));y=x[:len(x)-k].copy();y[:k]=y[:k]*w+x[-k:]*w[::-1];return y
def dura(nome,D,r=1,**k):# repete a gravação com emendas longas até dar o tempo
    x=g(nome,r,**k);m=min(n(1.2),len(x)//3);w=np.sqrt(np.linspace(0,1,m));y=x.copy()
    while len(y)<n(D):z=x.copy();y[-m:]=y[-m:]*w[::-1]+z[:m]*w;y=np.concatenate([y,z[m:]])
    return y[:n(D)]
def poevs(b,l):
    for y,v in l:i=int(rr(0,1)*(len(b)-len(y)-1));b[i:i+len(y)]+=y*v
    return b
def amb():
    A={};D=17.2;v=lambda x,q:laco(x/(np.sqrt((x**2).mean())+1e-9)*q);e=lambda x,m=.4:eco(x,1.6,m,4000)
    A['a_dia']=v(poevs(dura('o:forest-1',D,agudo=250)+dura('o:wind-4',D,.8,v=.25,grave=1200),[(e(g('o:bird-1',1,3,agudo=900,sol=.6)),.3),(e(g('o:bird-5',1,2.4,agudo=900,sol=.6)),.25)]),.045)
    A['a_noite']=v(poevs(dura('o:crickets-2',D,agudo=900)*.6+dura('o:wind-4',D,.6,v=.35,grave=900),[(e(g('f:owl-2',1,2.6,sol=.7,agudo=150),.5),.35),(e(g('f:owl-2',.94,2.6,sol=.7,agudo=150),.6),.2)]),.038)
    A['a_vento']=v(dura('o:wind-4',D,1)+dura('o:wind-4',D,.7,v=.5),.05);A['a_areia']=v(dura('o:wind-4',D,1.25,agudo=250)+dura('o:rain-1',D,1.3,v=.08,agudo=3000),.045);A['a_agua']=v(dura('o:water_flow-3',D),.045)
    A['a_caverna']=v(poevs(dura('o:wind-4',D,.45,grave=500),[(eco(g('f:drip-'+str(k),r,.25,sol=.15),2.2,.6,5000),.5)for k,r in((1,1),(3,1),(4,1),(1,1.2),(3,.9),(4,.85),(1,.8))]),.042)
    A['a_fogueira']=v(dura('o:campfire-1',12,agudo=60)+dura('o:campfire-2',12,v=.5,agudo=200),.055);A['a_fenda']=v(poevs(dura('o:wind-4',D,.35,grave=420)+segura(CTB.nota(freq(26)),D)*.5,[(eco(g('o:breath-3',.55,2.6,sol=1,ata=.5),2.6,.6,1800),.3),(eco(g('o:thunder-1',.6,3.5,sol=1.2),2.6,.5,900),.6)]),.05)
    return A
