# efeitos, vinhetas e vozes: tudo sintetizado aqui, num arquivo só com índice
from musicas import *
import json,math
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
rg=np.random.default_rng(7)
def T(d):return np.arange(int(d*SR))/SR
def ruido(d):return rg.standard_normal(int(d*SR))*.35
def filt(x,lo=None,hi=None,o=2):
    if lo and hi:s=butter(o,[lo,hi],'bandpass',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'highpass',fs=SR,output='sos')
    else:s=butter(o,hi,'lowpass',fs=SR,output='sos')
    return sosfilt(s,x)
def varre(x,f0,f1,q=1.5,n=48): # filtro de banda que anda
    L=len(x);o=np.zeros(L);w=L//n+1
    fs=np.geomspace(f0,f1,n);h=np.hanning(2*w)
    for i in range(n+1):
        a=max(0,(i-1)*w);b=min(L,(i+1)*w)
        if a>=L:break
        f=fs[min(i,n-1)];y=filt(x[a:b],max(30,f/q),min(SR*.45,f*q));o[a:b]+=y*h[(0 if i else w):][:b-a]
    return o
def env(d,a=.004,k=5,s=0):
    t=T(d);e=np.exp(-k*t/d)
    if s:e=np.where(t<s,1,np.exp(-k*(t-s)/(d-s)))
    return e*np.minimum(1,t/a)*np.minimum(1,(d-t)/.008)
def tom(f0,f1,d,forma='sin',k=5,a=.004,vib=0,vf=6,curva=1):
    t=T(d);f=f0*(f1/f0)**((t/d)**curva)*(1+vib*np.sin(2*np.pi*vf*t));p=2*np.pi*np.cumsum(f)/SR
    x={'sin':np.sin(p),'tri':2/np.pi*np.arcsin(np.sin(p)),'saw':sum(np.sin(p*n)/n*(f*n<9000) for n in range(1,14))*.6,'sq':sum(np.sin(p*n)/n*(f*n<9000) for n in range(1,14,2))*.8}[forma]
    return x*env(d,a,k)
def mix(*ps):
    L=max(int(t*SR)+len(x) for t,x,*_ in ps);o=np.zeros((L,2))
    for t,x,*r in ps:
        g=r[0] if r else 1;pan=r[1] if len(r)>1 else 0;i=int(t*SR);x=np.asarray(x)
        if x.ndim==1:x=np.stack([x*math.cos((pan+1)*math.pi/4)*1.414,x*math.sin((pan+1)*math.pi/4)*1.414],1)
        o[i:i+len(x)]+=x*g
    return o
def eco(x,d=.7,g=.25,brilho=6000):
    if x.ndim==1:x=np.stack([x,x],1)
    n=int(d*SR);r=np.stack([filt(rg.standard_normal(n),200,brilho)*np.exp(-6*np.arange(n)/n) for _ in(0,1)],1);r/=np.sqrt((r**2).sum(0));o=np.zeros((len(x)+n,2));o[:len(x)]+=x
    for c in(0,1):o[:len(x)+n-1,c]+=fftconvolve(x[:,c],r[:,c])*g
    return o
def sat(x,g=2):return np.tanh(x*g)/np.tanh(g)
# blocos de impacto: estalo + corpo + peso
def pancada(p=1,brilho=3000):
    return mix((0,filt(ruido(.03),brilho)*env(.03,.0005,6),1.4),(0,sat(tom(190/p,48/p,.22*p,'sin',5,.001),2.2),.9),(0,filt(ruido(.16*p),180,1500)*env(.16*p,.001,6),1.2))
def boom(d=1,f=70):return mix((0,sat(tom(f*2,f*.45,d,'sin',4,.002),2.5),1),(0,filt(ruido(d),40,420)*env(d,.002,5),1.5))
def estala(n,d,lo=1500,hi=7000,forca=1):
    return mix(*[(rg.random()**1.5*d,filt(ruido(.02),lo*(1+rg.random()),hi)*env(.02,.0005,7),forca*(.5+rg.random()),rg.uniform(-.8,.8)) for _ in range(n)])
def sino(f,d=.8,k=6,g=1):return sum(np.sin(2*np.pi*f*h*T(d))*np.exp(-k*T(d)*(1+h*.4)/d)*a for h,a in((1,1),(2.01,.5),(3.02,.28),(5.4,.14)))*env(d,.002,1)*g
E={}
# --- interface ---
E['toque']=mix((0,sino(880,.09,7),.35),(0,filt(ruido(.012),2500)*env(.012,.0005,5),.5))
E['volta']=mix((0,tom(620,420,.08,'tri'),.45))
E['dado']=mix((0,filt(ruido(.022),1800,6500)*env(.022,.0004,7),1.7),(0,tom(1500,900,.02,'tri',5,.0005),.4))
E['cai']=mix((0,filt(ruido(.05),700,3800)*env(.05,.0005,6),1.8),(0,tom(260,120,.09,'sin',5,.001),.9),(.055,filt(ruido(.03),900,5000)*env(.03,.0005,6),.9),(.09,filt(ruido(.02),1200,5000)*env(.02,.0005,6),.45))
E['bom']=mix((0,sino(784,.3),.4),(.075,sino(1175,.45),.45))
E['ruim']=mix((0,tom(233,196,.18,'tri',3),.5),(.13,tom(185,139,.34,'tri',4),.6))
E['moeda']=mix((0,sino(1568,.12),.38),(.065,sino(2093,.5,7),.42))
E['passo']=mix((0,filt(ruido(.05),300,1500)*env(.05,.004,5),.35))
E['gole']=mix(*[(d,tom(230,420,.07,'sin',3),.6) for d in(0,.17,.33)])
E['flauta']=eco(mix(*[(i*.12,(np.sin(2*np.pi*f*T(.24)+.4*np.sin(2*np.pi*5.5*T(.24)))+.25*np.sin(4*np.pi*f*T(.24)))*env(.24,.02,3)+filt(ruido(.24),f,f*3)*env(.24,.01,5)*.25,.4) for i,f in enumerate((587,740,880,740,988))]),.8,.3)
# --- luta ---
E['golpe']=pancada(1)*.95
E['forte']=mix((0,pancada(1.6,2200),1.05),(.0,boom(.45,62),.55),(.02,estala(8,.18),.5))
E['erra']=mix((0,varre(ruido(.26),700,4200,1.6)*np.sin(np.pi*T(.26)/.26)**2,2))
E['esquiva']=mix((0,varre(ruido(.2),900,5200,1.5)*np.sin(np.pi*T(.2)/.2)**2,1.8,-.5),(.09,varre(ruido(.2),5000,1200,1.5)*np.sin(np.pi*T(.2)/.2)**2,1.3,.5),(.1,sino(1320,.25),.2))
E['bloqueio']=eco(mix((0,sum(np.sin(2*np.pi*f*T(.35))*a for f,a in((523,.5),(1241,.6),(2130,.45),(3380,.3)))*env(.35,.001,7),.45),(0,pancada(.8,3000),.6)),.4,.2)
E['bloqueou']=eco(mix((0,sum(np.sin(2*np.pi*f*T(.7))*a for f,a in((659,.6),(1560,.6),(2680,.5),(4200,.3)))*env(.7,.001,6),.5),(0,pancada(.9,3500),.7),(.05,sino(1319,.5),.25)),.6,.25)
E['cura']=eco(mix(*[(i*.07,sino(f,.5,5),.3,(-1)**i*.4) for i,f in enumerate((523,659,784,1047,1319))]),.8,.3)
E['melhora']=eco(mix(*[(i*.05,tom(f,f*1.03,.22,'tri',4),.32) for i,f in enumerate((392,494,587,784))]),.5,.25)
E['piora']=eco(mix(*[(i*.08,tom(f,f*.9,.26,'saw',4),.22) for i,f in enumerate((370,311,262,208))]),.5,.25)
E['cai2']=eco(mix((0,tom(420,50,.75,'tri',2.5,.004,.03,9),.7),(.62,pancada(1.5,1500),.8),(.62,boom(.5,55),.4)),.5,.2)
E['entra']=mix((0,varre(ruido(.3),400,3000,1.8)*np.sin(np.pi*T(.3)/.3)**2,1.4),(.24,pancada(1.1,2000),.55),(.24,sino(988,.3),.15))
E['carga']=mix((0,varre(ruido(.85),200,5200,1.7)*(T(.85)/.85)**2,2.4),(0,tom(70,520,.85,'saw',0,.05)*(T(.85)/.85)**1.5,.3),(0,tom(72,533,.85,'saw',0,.05)*(T(.85)/.85)**1.5,.3))
E['estouro']=eco(mix((0,pancada(2,2500),1.1),(0,boom(1,58),1),(.01,estala(26,.55),.7),(.02,varre(ruido(.8),3000,200,2)*env(.8,.002,4),1.3)),.9,.25)
# crítico: silêncio curtíssimo não cabe aqui; o corte é feito no jogo
E['critico']=eco(mix((0,varre(ruido(.4),6000,900,1.8)*env(.4,.002,4),1.2),(0,filt(ruido(.05),4000)*env(.05,.0005,5),1.4),*[(.03+i*.05,tom(f,f,.34,'saw',4),.2) for i,f in enumerate((587,740,880,1175))],(.03,boom(.6,65),.7),(.2,sino(2349,.7),.18)),.7,.28)
E['sorte20']=eco(mix(*[(i*.055,sino(f,.55),.32,(i-2)*.3) for i,f in enumerate((784,988,1175,1568,1976))]),.7,.3)
E['tropeca']=mix((0,tom(500,180,.25,'sq',3,.004,.05,14),.3),(.22,pancada(1,900),.5),(.34,pancada(.8,900),.3))
E['inspira']=eco(mix((0,sino(1047,.4),.25),(.08,sino(1568,.6),.3),(.16,sino(2093,.7),.2)),.7,.3)
E['cond']=mix((0,tom(300,240,.16,'tri',3),.35),(.05,sino(620,.25),.15))
E['sono']=eco(mix(*[(i*.2,tom(f,f*.86,.32,'sin',3,.03),.4) for i,f in enumerate((523,440,349))]),.7,.3)
E['pronto']=eco(mix(*[(i*.06,sino(f,.7,5),.26,(-1)**i*.5) for i,f in enumerate((659,988,1319,1976))],(0,varre(ruido(.4),800,6000,1.6)*(T(.4)/.4),.7)),.8,.32)
# por elemento: leve (golpe_x) e forte (forte_x). Projétil sai antes, impacto vem no fim
def fogo(p):d=.5+.35*p;return mix((0,varre(ruido(d),500,1700,2)*env(d,.03,3.5),1.7),(0,estala(int(14+24*p),d,1800,8000),.55),(.0,tom(120,70,d,'saw',4,.02),.12))
def agua(p):d=.45+.3*p;return mix((0,varre(ruido(d),2600,500,1.8)*env(d,.01,4),1.5),*[(rg.random()*d*.8,tom(f,f*1.9,.07,'sin',3),.35,rg.uniform(-.7,.7)) for f in rg.uniform(320,1100,int(8+10*p))])
def mata(p):return mix(*[(i*.045,filt(ruido(.07),900+i*260,5200)*env(.07,.002,6),1.4,rg.uniform(-.6,.6)) for i in range(int(6+5*p))],(.05,varre(ruido(.22),900,3800,1.5)*np.sin(np.pi*T(.22)/.22)**2,1.2),(.2,tom(240,90,.18,'tri',4,.001),.5))
def terra(p):d=.55+.4*p;return mix((0,filt(ruido(d),50,330)*env(d,.01,3.5),2.6),*[(rg.random()*d*.7,pancada(.9+rg.random()*.7,900),.4,rg.uniform(-.7,.7)) for _ in range(int(4+5*p))])
def vento(p):d=.55+.35*p;return mix((0,varre(ruido(d),500,3600,1.35)*np.sin(np.pi*T(d)/d)**1.5,2,-.5),(.1,varre(ruido(d),3200,700,1.35)*np.sin(np.pi*T(d)/d)**1.5,1.8,.5),(0,tom(700,1500,d,'sin',2,.1,.02,7),.07))
def assombro(p):d=.7+.4*p;return eco(mix((0,tom(330,180,d,'sin',2,.05,.04,7),.4,-.5),(0,tom(349,170,d,'sin',2,.05,.05,6),.4,.5),(0,varre(ruido(d),500,1300,1.25)*np.sin(np.pi*T(d)/d),.9),(d*.5,tom(740,370,.35,'tri',3,.02,.03,9),.18)),.8,.35)
EL=dict(fogo=fogo,agua=agua,mata=mata,terra=terra,vento=vento,assombro=assombro)
for k,f in EL.items():
    E['golpe_'+k]=mix((0,f(0),.85),(.0,pancada(1),.62))
    E['forte_'+k]=eco(mix((0,f(1),1),(0,pancada(1.7,2200),.85),(0,boom(.6,60),.6)),.6,.18)
E['golpe_fera']=mix((0,pancada(1.05,3500),1),(.03,filt(ruido(.06),1500,6000)*env(.06,.001,6),.8));E['forte_fera']=mix((0,pancada(1.7,3000),1.1),(.05,pancada(1.2),.6),(0,boom(.5,62),.5))
E['tiro_fogo']=mix((0,varre(ruido(.4),500,2400,1.7)*np.sin(np.pi*T(.4)/.4),1.4));E['tiro_agua']=mix((0,varre(ruido(.35),1500,600,1.6)*np.sin(np.pi*T(.35)/.35),1.2),*[(i*.04,tom(400+i*90,900+i*60,.06),.25) for i in range(6)])
E['tiro_mata']=mix(*[(i*.04,filt(ruido(.05),2000,7000)*env(.05,.004,5),.9,i*.2-.6) for i in range(7)]);E['tiro_terra']=mix((0,filt(ruido(.4),70,380)*np.sin(np.pi*T(.4)/.4),2.4))
E['tiro_vento']=mix((0,varre(ruido(.4),900,4200,1.35)*np.sin(np.pi*T(.4)/.4)**2,1.9));E['tiro_assombro']=mix((0,tom(260,620,.42,'sin',1,.05,.05,11),.35),(0,tom(273,590,.42,'sin',1,.05,.05,9),.35))
# --- captura ($ do PIX) ---
E['pix']=mix((0,sino(988,.16),.35),(.08,sino(1319,.2),.38),(.16,sino(1976,.5),.34))
E['pixgira']=mix((0,tom(330,392,.13,'tri',3),.4),(.02,filt(ruido(.03),1500,5000)*env(.03,.001,6),.7))
# --- combo: junta, e o acerto muda conforme a qualidade ---
E['combo']=eco(mix(*[(i*.04,tom(f,f*1.01,.3,'saw',4),.15,(-1)**i*.6) for i,f in enumerate((262,330,392,523,659,784,1047))],(.0,varre(ruido(.45),400,6000,1.7)*(T(.45)/.45),1.3),(.42,pancada(1.5,2500),.7)),.6,.25)
# --- cenas do Despertar: 3,4 s, no tempo da animação ---
def riser(d):return mix((0,varre(ruido(d),180,6500,1.8)*(T(d)/d)**2,2.4),(0,tom(55,440,d,'saw',0,.1)*(T(d)/d)**1.4,.22,-.5),(0,tom(55.6,447,d,'saw',0,.1)*(T(d)/d)**1.4,.22,.5))
E['desperta']=eco(mix((0,boom(1.2,48),.9),(0,sino(110,1.6,3),.5),(.15,riser(1.75),1),*[(.35+i*.17,sino(f,.8),.17,(-1)**i*.6) for i,f in enumerate((294,370,440,587,740,880,1175,1480))],(1.9,filt(ruido(.05),3000)*env(.05,.0005,5),1.2)),1,.3)
E['cena_fogo']=eco(mix((0,varre(ruido(3.2),260,1400,2.2)*np.minimum(1,T(3.2)/1.2)*env(3.2,.1,1.5),2),(0,estala(90,3,1500,8000),.6),*[(d,mix((0,boom(.8,52),1),(0,fogo(1),.8)),.9) for d in(.6,1.3,2.0,2.5)]),1,.22)
E['cena_agua']=eco(mix((0,varre(ruido(1.8),300,900,2)*(T(1.8)/1.8)**1.5,2),(1.5,varre(ruido(1.8),3500,250,2.2)*env(1.8,.03,3),2.6),(1.5,boom(1.4,45),1),*[(1.7+rg.random()*1.5,tom(f,f*2,.09,'sin',3),.3,rg.uniform(-.8,.8)) for f in rg.uniform(250,1000,34)]),1,.25)
E['cena_mata']=eco(mix(*[(i*.13,filt(ruido(.12),700+i*120,5500)*env(.12,.003,5),1.3,rg.uniform(-.8,.8)) for i in range(18)],*[(.5+i*.32,mix((0,tom(150,60,.3,'tri',4,.001),1),(0,pancada(1.2,1300),.6)),.7,(-1)**i*.4) for i in range(6)],(2.4,boom(.9,55),1),(2.4,mata(1),1),*[(2.5+i*.08,sino(f,.7),.2) for i,f in enumerate((587,740,880,1175))]),1,.25)
E['cena_terra']=eco(mix((0,filt(ruido(3.2),35,190)*np.minimum(1,T(3.2)/1.5),3.4),*[(.4+i*.27,pancada(1.4+rg.random(),900),.55+.05*i,rg.uniform(-.7,.7)) for i in range(8)],(2.45,boom(1.3,40),1.5),(2.45,terra(1),1.1)),1,.25)
E['cena_vento']=eco(mix(*[(i*.42,vento(1),.75+.06*i,(-1)**i*.5) for i in range(6)],(0,tom(420,1250,2.4,'sin',.5,.2,.03,6),.1),(2.5,boom(.9,60),1),(2.5,filt(ruido(.5),1500)*env(.5,.001,5),1.6)),1,.3)
E['cena_assombro']=eco(mix((0,tom(110,98,3.2,'saw',.8,.4,.02,5),.2,-.5),(0,tom(116.5,104,3.2,'saw',.8,.4,.02,4),.2,.5),*[(.4+i*.55,assombro(1),.55,(-1)**i*.6) for i in range(4)],(1.6,varre(ruido(.9),6000,200,1.8)[::-1]*(T(.9)/.9)**2,1.6),(2.5,boom(1.2,42),1.3)),1.4,.4)
E['fusao_luz']=eco(mix((0,riser(1.4),1),(1.4,boom(1,50),1)),1,.3)
# --- vinhetas tocadas pelos instrumentos ---
def vinheta(nome,bpm,tom_,modo,comp,insts,trs,cauda=1.4,passos=16):
    m=Musica('v-'+nome,bpm,tom_,modo,passos)
    for k,(p,v,pan) in insts.items():
        m.inst(k,p,v,pan)
    m.secao(comp,**trs);fn=f'/tmp/v-{nome}';m.midi(fn+'.mid',0,1);subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-r',str(SR),'-R','1','-C','0','-F',fn+'.wav',SF,fn+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    r,x=wavfile.read(fn+'.wav');x=x/32768;n=int((m.dur()+cauda)*SR);x=x[:n];x=np.vstack([x,np.zeros((n-len(x),2))]);x[-SR//2:]*=np.linspace(1,0,SR//2)[:,None];return x*10**((-15-lufs(x))/20)
OR=dict(tr=(61,100,64),fl=(73,96,50),co=(48,84,70),bx=(58,96,60),bat=('K0',100,64),ma=(12,90,84),tm=(47,96,60))
V={}
V['vitoria']=vinheta('vitoria',132,'D4','maior',"D|G A|D",OR,dict(tr=["5,_5, 5, 1 2 3 5 3 5|6_6 6 4 6 7_7 7 5 7|1' - - - . . . .",100],fl=["5,_5, 5, 1 2 3 5 3 5|6_6 6 4 6 7_7 7 5 7|1' - - - . . . .",96,12],co=['@x - - - x - - -|x - - - x - - -|x - - - - - - -',80],bx=['@R - R - R - R -|R - R - R - R -|R - - - . . . .',96],ma=["1' 5 3 5 1' 5 3 5|1' 6 4 6 7 5 2 5|1' 5 3 5 1' - . .",80],bat=[{36:'9...6...9...6...|9...6...9...6...|9...............',38:'5.557.555.557.55|5.557.5555778899|9...............',49:'8...............|................|9...............'},96]))
V['vitoria2']=vinheta('vitoria2',120,'D4','maior',"D|Bm|G|A|D",OR,dict(tr=["5, 1 2 3 5 - - 3|6 - 5 3 5 - - -|6 - 4 6 1' - 7 6|7_7 7 5 7 2' - - -|1' - - - - - . .",104],fl=["5, 1 2 3 5 - - 3|6 - 5 3 5 - - -|6 - 4 6 1' - 7 6|7_7 7 5 7 2' - - -|1' - - - - - . .",98,12],co=['@x - - - - - - -',92],bx=['@R - R - R - R -',98],ma=["1' 5 3 5 1' 5 3 5|1' 6 3 6 1' 6 3 6|1' 6 4 6 1' 6 4 6|7 5 2 5 7 5 2 5|1' 5 3 5 1' - . .",80],tm=['@R - . . R - . .|R - . . R - . .|R - . . R - . .|R R R R R R R R|R - . . . . . .',96],bat=[{36:'9...6...9...6...',38:'5.557.555.557.55|5.557.555.557.55|5.557.555.557.55|5.557.5577889999|9...............',49:'8...............|................|................|................|9...............'},100]),1.8)
V['derrota']=vinheta('derrota',80,'D4','menor',"Dm|Gm A7|Dm",OR,dict(fl=["5 - 4 3 2 - 1 -|1' - 6 4 7#, - 2 -|1 - - - . . . .",90],co=['@x - - - - - - -|x - - - x - - -|x - - - - - - -',72],ma=['@n0 n1 n2 n1 n0 n1 n2 n1',50]))
V['nivel']=vinheta('nivel',140,'D4','maior',"D|D",OR,dict(ma=["5_1' 3'_5' . . . . . .|. . . . . . . .",96],tr=["1_1 1 3 5 1' - - -|- . . . . . . .",92],co=['@x x . x . x - -|- . . . . . . .',76],bat=[{36:'9...9...........|................',49:'........7.......|................'},86]),.6)
V['evolui']=vinheta('evolui',126,'D4','maior',"D|C|Bb|A|D|D",OR,dict(tr=["1 - 3 - 5 - 1' -|2' - 7b - 5 - 7b -|1' - 6b - 4 - 6b -|5 - 7 - 2' - 5' -|3' - - - 5' - - -|5' - - - . . . .".replace("5' - -","1' - -"),98],fl=["5_1' 3'_5' 5_1' 3'_5' 5_1' 3'_5' 5_1' 3'_5'|5_7b 2'_5' 5_7b 2'_5' 5_7b 2'_5' 5_7b 2'_5'|4_6b 1'_4' 4_6b 1'_4' 4_6b 1'_4' 4_6b 1'_4'|5_7 2'_5' 5_7 2'_5' 5_7 2'_5' 5_7 2'_5'|1' - - - 3' - - -|1' - - - . . . .",70,12],co=['@x - - - - - - -',94],bx=['@R - R - R - R -',96],tm=['@R . R . R . R .|R . R . R . R .|R . R . R . R .|R R R R R R R R|R . . . . . . .|R . . . . . . .',98],bat=[{49:'7...............|................|................|................|9...............|................',38:'................|................|................|5555666677788899|8...............|................'},100]),1.6)
V['item']=vinheta('item',112,'D4','maior',"G|A|D",OR,dict(tr=["4 6 1' 2' 4' - - -|5 7 2' 4' 5' - - -|1' - - - - - . .",96],fl=["4 6 1' 2' 4' - - -|5 7 2' 4' 5' - - -|3' - - - - - . .",92,12],co=['@x - - - - - - -',90],ma=["4_6 1'_4' 6'_4' 1'_6 4_6 1'_4' 6' .|5_7 2'_5' 7'_5' 2'_7 5_7 2'_5' 7' .|1'_3' 5'_1' 3' - - - . .",74],bx=['@R - - - R - R -',92],tm=['@R . . . . . R R|R . R . R R R R|R . . . . . . .',96],bat=[{49:'7...............|................|9...............'},96]),1.6)
V['captura']=vinheta('captura',138,'D4','maior',"D|A D",OR,dict(ma=["1_3 5_1' 3'_5' 1' . 5 1' .|. . . . . . . .",92],tr=["5 5 5 1' - 5 7 -|2' - - 1' - - . .",94],co=['@x . x x . x x .|x - - x - - . .',80],bx=['@R - R - R - R -|R - - R - - . .',92],bat=[{36:'9...6...9...6...|9.....9.........',39:'....7.......7...|......8.........',49:'................|......7.........'},90]),1)
V['perigo']=mix((0,boom(.5,60),.8),(.0,tom(98,92,.7,'saw',2,.02),.3),(.35,boom(.5,60),.8))
V['chefao']=vinheta('chefao',116,'E3','frigio',"Em|F",OR|dict(tb=(57,110,50),vz=(52,96,64)),dict(tb=["1 . 1_1 1 2 - - -|2 - 1 - - - . .",112],tr=["1 . 1_1 1 2 - - -|2 - 1 - - - . .",100,12],vz=['@x - - - - - - -',92],co=['@x - - - - - - -',90],tm=['@R . R R R R R R|R R R R R R R R',108],bat=[{41:'9..9..9.9..9..99|9...............',49:'9...............|9...............'},110]),1.4)
V['duelo']=vinheta('duelo',148,'A3','menor',"E7|Am",OR,dict(tr=["5_5 5 7#_7# 7# 2' 2' 4' -|3' - 1' - . . . .",104,0],bx=['@R - R - R - R -|R - R - . . . .',98],bat=[{38:'5566778855667789|9...9...........',49:'................|9...9...........',36:'9...9...9...9...|9...9...........'},104]),.8)
V['encontro']=vinheta('encontro',152,'E4','dorico',"Em|B7",dict(sf=(21,104,64),bx=(33,100,60),bat=('K0',100,64),st=(44,80,64)),dict(sf=["1'_7 1' 7_5 7 5_4 5 4_3 4|2_4 5_7# 2' - 2' - . .",104],st=['@x - - - - - - -',90],bx=['@R . R . R . R .|R . R . R . . .',98],bat=[{41:'9..9..9..9..9.9.|9.9.9...9.......',49:'7...............|........9.......'},102]),.8)
E.update(V)
# --- vozes ---
def form(x,fs):return sum(filt(x,f*.82,f*1.2)*a for f,a in fs)
def rosna(f0,f1,d,asp=30,fs=((420,1),(950,.7),(2300,.35)),v=.02):
    t=T(d);x=tom(f0,f1,d,'saw',1.2,.03,v,7)*(1+.7*np.sin(2*np.pi*asp*t+np.sin(2*np.pi*3*t)))+ruido(d)*.5*env(d,.03,1.5);return sat(form(x,fs)*1.3,2.4)*env(d,.03,2)
def pio(f0,f1,d,v=.0,vf=30):return tom(f0,f1,d,'sin',2,.006,v,vf)+.25*tom(f0*2,f1*2,d,'sin',2,.006,v,vf)
def voz(tp,p,s): # p: tom (1 = normal), s: estágio 1..3 (4 = chefe)
    D=[0,.38,.52,.72,1.3][s];q=p*[0,1.28,1,.76,.5][s]
    if tp=='felino':x=mix((0,rosna(210*q,120*q,D*1.1,28),1),(D*.15,rosna(330*q,160*q,D*.7,41),.6))
    elif tp=='fera':x=mix((0,rosna(170*q,105*q,D*1.1,34,((330,1),(800,.8),(1900,.4))),1))
    elif tp=='boi':x=mix((0,rosna(120*q,98*q,D*1.4,18,((260,1),(620,.6),(1500,.2)),.03),1.1))
    elif tp=='cavalo':x=mix((0,sat(form(tom(900*q,380*q,D*1.3,'saw',1.4,.02,.09,15),((900,1),(1800,.8),(3000,.4)))*1.6,2),.9))
    elif tp=='roedor':x=mix(*[(i*D*.3,pio(1300*q,1900*q,D*.24,.02,40),.5) for i in range(2)],(D*.6,pio(1900*q,1100*q,D*.36,.03,30),.5))
    elif tp=='capi':x=mix(*[(i*D*.33,form(tom(520*q,680*q,D*.28,'saw',2,.02),((700,1),(1500,.6)))*1.3,1) for i in range(3)])
    elif tp=='ave':x=mix((0,pio(1500*q,2300*q,D*.3,.02,35),.5),(D*.32,pio(2400*q,1300*q,D*.5,.05,24),.5))
    elif tp=='arara':x=mix(*[(i*D*.42,sat(form(tom(760*q,620*q,D*.36,'saw',1.5,.01,.04,60),((1400,1),(2600,.9),(3800,.5)))*1.6,2.5),.75) for i in range(2)])
    elif tp=='coruja':x=mix((0,tom(420*q,400*q,D*.3,'sin',2,.04,.01,8),.8),(D*.45,tom(440*q,330*q,D*.7,'sin',2,.05,.03,9),.8))
    elif tp=='canto':x=mix(*[(i*D*.14,pio(1700*q*(1-.05*i),1200*q*(1-.05*i),D*.13),.5) for i in range(7)])
    elif tp=='quero':x=mix(*[(i*D*.27,pio(1500*q,2700*q,D*.1),.55) if i%2==0 else (i*D*.27-.02*D,pio(2700*q,1500*q,D*.2),.55) for i in range(4)])
    elif tp=='beija':x=mix((0,filt(ruido(D),300,1800)*(.5+.5*np.sin(2*np.pi*62*T(D)))*env(D,.05,1.5),.8),(D*.2,pio(3200*q,4000*q,D*.15),.3),(D*.45,pio(4000*q,2900*q,D*.25,.03,40),.3))
    elif tp=='sapo':x=mix(*[(i*D*.4,form(np.sign(np.sin(2*np.pi*48*q*T(D*.36)))*tom(230*q,280*q,D*.36,'saw',1.5,.02),((480,1),(1100,.8)))*1.3,1) for i in range(2)])
    elif tp=='macaco':x=mix(*[(i*D*.26,form(tom(360*q,620*q,D*.22,'saw',2,.02),((700,1),(1300,.8)))*1.5,.9) for i in range(2)],(D*.52,form(tom(700*q,460*q,D*.5,'saw',1.6,.02,.05,11),((800,1),(1500,.8)))*1.5,.9))
    elif tp=='bugio':x=mix((0,rosna(150*q,190*q,D*.5,22,((420,1),(820,.9)),.03),1),(D*.45,rosna(200*q,110*q,D*1,22,((420,1),(820,.9)),.03),1.1))
    elif tp=='mico':x=mix(*[(i*D*.17,pio(2600*q,3300*q,D*.13,.03,50),.45) for i in range(5)])
    elif tp=='cobra':x=mix((0,filt(ruido(D*1.2),3200,9000)*env(D*1.2,.08,1.8),1.3),(0,filt(ruido(D*1.2),1200,3000)*(.5+.5*np.sign(np.sin(2*np.pi*27*T(D*1.2))))*env(D*1.2,.05,2),.9),(D*.2,rosna(140*q,90*q,D*.9,30),.45))
    elif tp=='jacare':x=mix((0,rosna(75*q,58*q,D*1.4,17,((180,1),(460,.8),(1100,.3)),.01),1.4),(D*1.1,pancada(.8,2500),.5))
    elif tp=='peixe':x=mix(*[(i*D*.13,tom(280*q*(1+.2*i),700*q*(1+.15*i),D*.14,'sin',3),.6) for i in range(5)],(D*.6,rosna(260*q,170*q,D*.5,45),.5))
    elif tp=='boto':x=mix((0,pio(1200*q,2700*q,D*.4,.02,12),.5),(D*.38,pio(2700*q,1700*q,D*.3),.5),*[(D*.7+i*.022,filt(ruido(.012),2500,8000)*env(.012,.0004,6),1) for i in range(9)])
    elif tp=='lontra':x=mix(*[(i*D*.3,form(tom(900*q,1400*q,D*.26,'saw',1.5,.01,.06,38),((1300,1),(2500,.7)))*1.4,.8) for i in range(3)])
    elif tp=='caranguejo':x=mix(*[(t_,mix((0,filt(ruido(.025),1500,5000)*env(.025,.0005,6),1.6),(0,tom(700*q,420*q,.05,'tri',4,.001),.6)),1) for t_ in(0,.07,.2,.27,.4)[:2+s]])
    elif tp=='inseto':x=mix((0,filt(tom(190*q,240*q,D*1.1,'saw',.8,.05,.03,24),400,5000)*(.6+.4*np.sin(2*np.pi*33*T(D*1.1))),.9))
    elif tp=='planta':x=mix(*[(i*D*.2,sino(f*q,.4,6),.35) for i,f in enumerate((392,587,494,784))],(0,form(tom(300*q,420*q,D*.9,'tri',1.5,.05,.04,6),((600,1),(1200,.5)))*1.6,.6))
    elif tp=='preguica':x=mix((0,form(tom(420*q,300*q,D*1.7,'saw',1,.12,.02,4),((500,1),(1000,.6)))*1.3,.9))
    elif tp=='tatu':x=mix(*[(i*D*.2,filt(ruido(.05),400,2200)*env(.05,.002,5),1.3) for i in range(3)],(D*.55,rosna(260*q,190*q,D*.5,36),.8))
    elif tp=='tamandua':x=mix((0,filt(ruido(D),900,3500)*np.sin(np.pi*T(D)/D),1),(D*.4,rosna(230*q,150*q,D*.8,24),.8))
    elif tp=='curupira':x=mix((0,form(tom(500*q,800*q,D*.3,'saw',2,.02),((800,1),(1700,.7)))*1.5,.8),*[(D*.35+i*D*.14,form(tom(820*q,640*q,D*.12,'saw',2,.01),((900,1),(1900,.7)))*1.5,.8) for i in range(4)])
    elif tp=='redemunho':x=mix((0,varre(ruido(D*1.2),600,3000,1.4)*np.sin(np.pi*T(D*1.2)/(D*1.2)),1.9),(D*.2,pio(1000*q,1900*q,D*.8,.08,14),.35))
    elif tp=='cervo':x=mix((0,form(tom(330*q,560*q,D*1.1,'saw',1.2,.05,.02,7),((600,1),(1300,.6),(2400,.3)))*1.5,.9),(D*.5,sino(1175*q,.6),.18))
    elif tp=='ema':x=mix((0,tom(150*q,120*q,D*.5,'sin',2,.02),1),(D*.5,tom(160*q,110*q,D*.8,'sin',2,.02,.02,12),1),(D*.3,sino(1480,.7),.2))
    elif tp=='cacho':x=mix((0,rosna(420*q,620*q,D*.3,50),.9),(D*.34,form(tom(520*q,760*q,D*.4,'saw',1.2,.02,.02,7),((800,1),(1600,.7)))*1.4,.8),(D*.72,form(tom(760*q,430*q,D*.6,'saw',1.4,.02,.02,7),((800,1),(1600,.7)))*1.4,.8))
    elif tp=='cuca':x=mix(*[(i*.13,form(tom(700*(1-.05*i),520*(1-.05*i),.12,'saw',2,.01,.04,30),((1100,1),(2300,.9)))*1.7,.9) for i in range(6)],(.8,rosna(110,70,.9,20),1))
    elif tp=='verme':x=mix((0,rosna(62,44,1.8,14,((140,1),(380,.9),(1200,.3))),1.6),(.2,filt(ruido(1.4),60,300)*np.sin(np.pi*T(1.4)/1.4),2))
    elif tp=='serra':x=mix((0,sat(tom(90,240,.6,'saw',.3,.05,.02,40),4),.5),(.55,sat(tom(240,210,.8,'saw',1,.02,.05,52),4),.5),(.3,rosna(130,80,1.1,24),.8))
    elif tp=='boiuna':x=mix((0,rosna(58,40,1.9,13,((130,1),(340,1),(900,.4))),1.6),(.1,filt(ruido(1.7),2500,8000)*np.sin(np.pi*T(1.7)/1.7),.8))
    elif tp=='monstro':x=mix((0,rosna(95*q*2,55*q*2,1.4,21,((240,1),(620,.9),(1700,.4))),1.6),(.1,rosna(140*q*2,80*q*2,1.1,33),.8))
    elif tp=='teini':x=mix((0,rosna(300,170,.9,28),.8),*[(i*.09,sino(f,.9),.2) for i,f in enumerate((880,1319,1760,2637))],(.3,filt(ruido(.9),3000,8000)*np.sin(np.pi*T(.9)/.9),.7))
    elif tp=='bode':x=mix((0,form(tom(420*q,380*q,D*1.2,'saw',1,.02,.16,13),((700,1),(1500,.8),(2600,.4)))*1.6,.95))
    elif tp=='gente':x=mix(*[(i*.16,form(tom(260*p*(1-.06*i),200*p*(1-.05*i),.15,'saw',2,.01,.02,6),((750,1),(1250,.8),(2600,.35)))*1.6,.9) for i in range(5)],(.0,assombro(1),.35))
    elif tp=='polvo':x=mix((0,rosna(80,52,1.6,11,((200,1),(520,.9),(1300,.3))),1.4),*[(i*.12,tom(180+60*i,420+90*i,.12,'sin',3),.35) for i in range(8)],(.2,filt(ruido(1.2),200,900)*np.sin(np.pi*T(1.2)/1.2),1.4))
    elif tp=='peixao':x=mix((0,rosna(240,120,1.1,38,((500,1),(1200,.9),(2600,.6))),1.1),(.05,sum(np.sin(2*np.pi*f*T(.8))*a for f,a in((1480,.5),(2890,.4),(4100,.3)))*env(.8,.002,5),.4))
    elif tp=='acordo':x=mix((0,rosna(66,42,1.9,13,((170,1),(430,1),(1100,.5))),1.6),(.1,rosna(210,110,1.4,37),.8),*[(.3+i*.1,filt(ruido(.08),1500,7000)*env(.08,.002,5),.7,rg.uniform(-.7,.7)) for i in range(10)])
    else:raise Exception(tp)
    if s==4 or tp in('coruja',):x=eco(x,1,.3)
    else:x=eco(x,.25,.12)
    return x
FAM=dict(brasito='cobra',boitara='cobra',botinho='boto',botarel='boto',curupinho='curupira',currupai='curupira',tatuira='tatu',tatumbo='tatu',redemunho='redemunho',guaralume='cacho',capibrejo='capi',jaguareu='felino',ararajo='arara',jacarumbo='jacare',tamanduque='tamandua',ipezim='planta',murucuta='coruja',mulabrasa='cavalo',tuiuvento='ave',piranhim='peixe',preguim='preguica',saporim='sapo',ariranim='lontra',garrotim='boi',quatim='roedor',guaiamim='caranguejo',bugim='bugio',beijim='beija',seriemim='canto',cupinzim='inseto',pequinho='planta',chimarrim='planta',tuquim='roedor',crioulim='cavalo',mandacarim='planta',calanguim='cobra',bodim='bode')
TOM=dict(mandacarim=.7,calanguim=1.35,chimarrim=.8,tuquim=.75,pequinho=1.2,quatim=1.1,crioulim=.9,boitara=.95,ararajo=1,seriemim=1)
SOLO=dict(micodourado=('mico',1,2),cuca=('cuca',1,4),emaceleste=('ema',1,3),barao=('serra',1,4),cervopan=('cervo',1,3),minhocao=('verme',1,4),fullnayz=('monstro',.8,3),mapingor=('monstro',.55,4),queroquero=('quero',1,2),teiniagua=('teini',1,4),oncapintada=('felino',.72,3),boiuna=('boiuna',1,4),ararinha=('arara',1.35,2),harpia=('ave',.62,3),lampiao=('gente',.8,4),mariabonita=('gente',1.5,4),calamar=('polvo',1,4),espadarte=('peixao',1,4),acordao=('acordo',1,4))
if __name__=='__main__':
    ids=json.load(open('ids.json'));VZ={}
    dois={'brasito':1,'boitara':2,'boitara3':3,'botinho':1,'botarel':2,'botarel3':3,'curupinho':1,'currupai':2,'currupai3':3,'tatuira':1,'tatumbo':2,'tatumbo3':3}
    for i in ids:
        if i in SOLO:VZ[i]=voz(*SOLO[i]);continue
        b=i.rstrip('23');s=dois.get(i) or (int(i[-1]) if i[-1] in'23' else 1);VZ[i]=voz(FAM[b],TOM.get(b,1),s)
    def arquivo(D,fn,alvo,kb):
        mp={};ps=[np.zeros((int(.05*SR),2))];t=.05
        for k,x in D.items():
            x=np.asarray(x,float)
            if x.ndim==1:x=np.stack([x,x],1)
            # volume por sensação: média do trecho mais forte de 100 ms
            w=int(.1*SR);e=np.convolve((x**2).mean(1),np.ones(w)/w)[:len(x)].max()**.5;g=10**((alvo.get(k,alvo['*']))/20)/max(e,1e-6);x=x*g;pk=np.abs(x).max()
            if pk>.9:x=np.tanh(x/pk*1.3)/np.tanh(1.3)*.9 if pk>1.4 else x*.9/pk
            m=np.abs(x).max(1);z=np.nonzero(m>.0015)[0];x=x[:min(len(x),z[-1]+int(.02*SR))];x[-300:]*=np.linspace(1,0,300)[:,None]
            mp[k]=[round(t,3),round(len(x)/SR,3)];ps+=[x,np.zeros((int(.06*SR),2))];t+=len(x)/SR+.06
        y=np.vstack(ps);t2=len(y)/SR;subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ac','1','-c:a','libopus','-b:a',f'{kb}k',fn],input=y.astype(np.float32).tobytes(),check=True);print(fn,len(D),'sons',round(t2,1),'s',os.path.getsize(fn)//1024,'KB');return mp
    al={'*':-13,'toque':-26,'volta':-26,'passo':-34,'dado':-24,'cai':-20,'bom':-20,'ruim':-20,'moeda':-20,'gole':-22,'flauta':-21,'erra':-19,'esquiva':-18,'cura':-18,'melhora':-19,'piora':-19,'cond':-22,'inspira':-20,'sono':-19,'pix':-18,'pixgira':-19,'pronto':-18,'entra':-18,'golpe':-14,'estouro':-9,'critico':-11,'sorte20':-16,'carga':-15,'desperta':-11,'tropeca':-17,'perigo':-16,'vitoria':-14,'vitoria2':-13,'derrota':-16,'nivel':-16,'evolui':-13,'item':-13,'captura':-14,'chefao':-11,'duelo':-14,'encontro':-14}
    for k in E:
        if k.startswith('forte'):al[k]=-11
        if k.startswith('golpe_'):al[k]=-14
        if k.startswith('tiro_'):al[k]=-18
        if k.startswith('cena_'):al[k]=-9
    a=arquivo(E,'out/efeitos.ogg',al,56);b=arquivo(VZ,'out/vozes.ogg',{'*':-16}|{k:-12 for k in VZ if k in SOLO},40)
    open('out/indice.js','w').write('// gerado por som/efeitos.py: onde cada som começa e quanto dura (segundos)\nconst EFEITOS='+json.dumps(a,separators=(',',':'))+',VOZES='+json.dumps(b,separators=(',',':'))+';\n')
