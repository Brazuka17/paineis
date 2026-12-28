from inst import *
M={'D2':38,'A1':33};AC={'Dm':(50,53,57),'C':(48,52,55),'G':(43,47,50),'F':(53,57,60),'Bb':(46,50,53),'Gm':(43,46,50),'A':(45,49,52),'Am':(45,48,52),'Eb':(51,55,58),'Ab':(44,48,51),'Edim':(52,55,58),'Asus':(45,50,52)}
def baixo(c):m=AC[c][0];return m-12 if m>47 else m-(0 if m<41 else 0)
AC['Fa']=(53,57,60);R5=[(0,.75),(.75,.25),(1,1),(2,1.5),(3.5,.5)]# ritmo do tema: curto, curtinho, passo, longo, saída
def mel(l,t0=0):# (altura ou None, tempos) em sequência
    o=[];t1=t0
    for m,d in l:
        if m:o.append((t1,m,d))
        t1+=d
    return o
# frases de oito compassos
D_A=[(69,.5),(72,.5),(77,1),(76,.5),(72,1.5),(74,.5),(72,.5),(69,1),(65,.5),(69,1.5),(70,.5),(72,.5),(74,1),(77,.5),(74,1.5),(72,1),(67,.5),(69,.5),(67,2),(69,.5),(72,.5),(77,1),(76,.5),(72,1.5),(74,.5),(76,.5),(77,1),(81,.5),(77,1.5),(79,.5),(77,.5),(74,1),(70,.5),(74,1.5),(72,1),(74,.5),(76,.5),(72,2)]
D_F=D_A[:24]+[(74,.5),(72,.5),(77,1),(74,.5),(70,1.5),(72,.5),(74,.5),(76,1),(79,.5),(76,1.5),(77,3),(None,1)]
D_B=[(74,3),(70,1),(76,3),(72,1),(76,1.5),(72,.5),(69,2),(74,2),(77,2),(77,1.5),(74,.5),(70,2),(79,1.5),(76,.5),(72,2),(81,2),(77,2),(79,3),(None,1)]
CD=['F','Dm','Bb','C','F','Dm','Gm','C','F','Dm','Bb','C','F','Bb','C','F','Bb','C','Am','Dm','Bb','C','F','C','F','Dm','Bb','C','F','Bb','C','F']
E_A=[(74,.75),(76,.25),(77,1),(81,1.5),(79,.5),(76,1.5),(72,.5),(76,2),(74,.75),(76,.25),(77,1),(74,1),(70,1),(72,3),(72,.5),(74,.5),(77,1),(76,.5),(74,.5),(69,2),(72,1),(74,.5),(77,.5),(72,2),(74,1),(70,1),(67,1),(70,1),(69,2),(73,2)]
E_F=E_A[:16]+[(74,.75),(76,.25),(77,1),(81,2),(82,1),(81,.5),(77,.5),(74,2),(76,1),(73,1),(69,1),(76,1),(74,3),(None,1)]
E_B=[(77,3),(74,1),(72,3),(69,1),(70,2),(74,2),(69,3),(None,1),(77,2),(82,2),(79,3),(76,1),(76,2),(73,2),(69,3),(None,1)]
CE=['Dm','C','Bb','C','Dm','F','Gm','A','Dm','C','Bb','C','Dm','Bb','A','Dm','Bb','F','Gm','Dm','Bb','C','A','A','Dm','C','Bb','C','Dm','Bb','A','Dm']
def soma8(l):assert abs(sum(d for _,d in l)-32)<1e-9,sum(d for _,d in l);return l
for q in(D_A,D_F,D_B,E_A,E_F,E_B):soma8(q)
def aberto(c):return[x+12 if x<55 else x for x in AC[c]]
def dia(qual=1):
    import inst;inst.R=np.random.default_rng(qual);r=np.random.default_rng(qual)
    if qual==1:# passeio: marimba saltando, contrabaixo dedilhado, flauta na frente
        f=Faixa(112,32)
        for b,c in enumerate(CD):
            B=b*4;bx=baixo(c);q=aberto(c);f.p(B,pizz(freq(bx),.7,.62),-.1);f.p(B+1.5,pizz(freq(bx+12 if b%2 else bx+7),.4,.36),-.1);f.p(B+2,pizz(freq(bx+7 if bx<41 else bx-5),.6,.5),-.1);b%4==3 and f.p(B+3.5,pizz(freq(bx+12),.35,.34),-.1)
            for i,k in((.5,1),(1,2),(1.5,0),(2.5,1),(3,2),(3.5,1)):f.p(B+i,marimba(freq(q[k]),.5,.24+(.07 if i in(.5,2.5)else 0)),-.45)
            for i in range(8):f.p(B+i*.5,choc(.08,.05 if i%2 else .028),.5)
            for i in(1,3):f.p(B+i,pau(900,.1,.09),.35)
            if 16<=b<24:
                for k in range(3):f.p(B,arco(freq(q[k]),f.b*3.9,.2,.13,.2,.4),(-.5,0,.5)[k])
        for fr,t0,ins,v,p in((D_A,0,flauta,.42,.15),(D_F,32,flauta,.42,.15),(D_B,64,oboe,.34,-.1),(D_F,96,flauta,.42,.15)):
            for em,m,d in mel(fr,t0):
                f.p(em,ins(freq(m),d*f.b*.92,v),p)
                if t0==32 and d>=1:f.p(em+.02,harpa(freq(m+12),1,.13),.55)
                if t0==96:f.p(em,sininho(freq(m+12),.9,.12),.5);f.p(em,clarineta(freq(m-(5 if m in(77,72)else 4 if m in(76,81)else 3)),d*f.b*.9,.15),-.35)
        return f.fim(1.5,.26,5200,.105,.17)
    f=Faixa(92,32)# estrada: harpa e clarineta, mais tranquila
    for b,c in enumerate(CE):
        B=b*4;bx=baixo(c);q=aberto(c);l=[bx+12 if bx<43 else bx,q[1],q[2],q[0]+12,q[2],q[1],q[2],q[1]]
        for i,k in enumerate(l):f.p(B+i*.5,harpa(freq(k),1.6,.3 if i%4==0 else .19),-.4)
        f.p(B,pizz(freq(bx),.9,.45),0);f.p(B+2.5,pizz(freq(bx),.5,.24),0)
        for k in range(3):f.p(B,arco(freq(q[k]),f.b*4.1,.15,.09 if b<16 else .13,.5,.6),(-.5,.1,.5)[k])
        if b>=8:f.p(B,pele(60,.6,.2));f.p(B+2.5,pele(90,.4,.1),.2);[f.p(B+i+.5,choc(.08,.035),.45)for i in range(4)]
    for fr,t0,ins,v,p in((E_A,0,clarineta,.36,.15),(E_F,32,flauta,.38,.15),(E_B,64,arco,.32,-.2),(E_F,96,oboe,.32,.1)):
        for em,m,d in mel(fr,t0):
            f.p(em,ins(freq(m),d*f.b*.94,v)if ins is not arco else arco(freq(m),d*f.b,.3,v,.06,.15),p)
            if t0==96:f.p(em,flauta(freq(m+12),d*f.b*.9,.13),.45)
    return f.fim(2,.32,4600,.1,.17)
def noite():
    import inst;inst.R=np.random.default_rng(21);r=np.random.default_rng(21);ch=['Dm','Dm','Bb','Bb','Gm','Gm','A','A','Dm','F','Bb','Gm','Gm','A','Dm','Dm'];f=Faixa(58,len(ch))
    for b,c in enumerate(ch):
        for k,x in enumerate(AC[c]):f.p(b*4,arco(freq(x-(0 if x<50 else 12)),f.b*4.6,.04,.17,1.4,1.5),(-.6,0,.6)[k])
        if b%2==0:f.p(b*4,coro(freq(AC[c][2]),f.b*7.5,.09,2,2.4,(400,800,2500)),.2)
        for i in sorted(r.choice(8,3,replace=False)):f.p(b*4+i*.5,harpa(freq(AC[c][r.integers(3)]+24),3,.13+r.random()*.06),r.uniform(-.7,.7))
        if b%4==0:f.p(b*4,pele(48,1.6,.35,.6,.1,3))
    for em,m,d in mel([(74,1.5),(76,.5),(77,2),(81,3),(79,1),(77,3),(74,1),(70,4)],0)+mel([(74,1.5),(76,.5),(77,2),(72,3),(69,1),(74,2),(70,2),(67,4)],32):f.p(em,sininho(freq(m),2,.2),.3);f.p(em+.01,harpa(freq(m-12),2.5,.14),-.2)
    for em,m,d in[(16,70,3),(19,69,1),(20,67,4),(24,69,3),(27,67,1),(28,64,4),(48,67,3),(51,70,1),(52,69,2),(54,64,2),(56,65,2),(58,64,2),(60,62,4)]:f.p(em,flauta(freq(m+12),d*f.b*.95,.17),-.25)
    return f.fim(3.6,.6,3000,.085)
TEMA=mel([(62,.75),(64,.25),(65,1),(69,1.5),(67,.5),(65,1.5),(62,.5),(65,2),(64,.75),(65,.25),(67,1),(72,1.5),(70,.5),(69,2.5),(67,.5),(65,.5),(64,.5),(62,.75),(64,.25),(65,1),(69,1.5),(74,.5),(74,1.5),(72,.5),(70,1),(67,1),(70,1),(69,1),(64,1),(61,1),(62,4)])
CT=['Dm','Bb','C','A','Dm','Bb','A','Dm']
def tema():
    import inst;inst.R=np.random.default_rng(5);ch=CT*2;f=Faixa(96,16)
    for b,c in enumerate(ch):
        alto=b>=8;B=b*4;bx=baixo(c);q=aberto(c)
        for k in range(3):f.p(B,arco(freq(q[k]),f.b*4.1,.3 if alto else .12,.2 if alto else .13,.15,.4),(-.55,0,.55)[k])
        for i,k in enumerate((0,1,2,1,0,1,2,1)):f.p(B+i*.5,harpa(freq(q[k]+12),1.1,.17 if alto else .26),-.45)
        f.p(B,pizz(freq(bx),.8,.5));f.p(B+2,pizz(freq(bx+7 if bx<41 else bx-5),.7,.4));alto and f.p(B,arco(freq(bx-(12 if bx>40 else 0)),f.b*4,.2,.3,.05,.3))
        if alto:f.p(B,pele(50,1,.75));f.p(B+2,pele(50,1,.5));[f.p(B+q1,caixa(v),.1)for q1,v in((1,.1),(1.75,.06),(3,.1),(3.5,.07),(3.75,.07))]
    for em,m,d in TEMA:
        f.p(em,flauta(freq(m+12),d*f.b*.96,.36),.12);f.p(em,clarineta(freq(m),d*f.b*.94,.13),-.3)
        f.p(em+32,trompa(freq(m),d*f.b*.96,.42,.8),.1);f.p(em+32,trompete(freq(m+12),d*f.b*.92,.2),-.15);f.p(em+32,sininho(freq(m+24),1,.09),.5)
    f.p(32,prato(2.2,.16),.2);return f.fim(2,.32,4600,.12,.15)
def ostin(f,ch,pad,v=.3,br=.6):
    for b,c in enumerate(ch):
        a=AC[c][0]-(12 if AC[c][0]>47 else 0)
        for i in range(8):f.p(b*4+i*.5,arco(freq(a+pad[i%len(pad)]),f.b*.42,br,v*(1.25 if i%4==0 else 1),.012,.07),(-.35 if i%2 else -.15))
def cerco():
    import inst;inst.R=np.random.default_rng(11);ch=['Dm','Dm','Bb','A','Dm','Dm','Gm','A']+CT;f=Faixa(126,16);ostin(f,ch,[0,0,12,0,7,0,12,7],.34,.65)
    for b,c in enumerate(ch):
        if b>=8:
            for k,x in enumerate(AC[c]):f.p(b*4,arco(freq(x+12),f.b*4,.5,.13,.05,.2),(-.6,0,.6)[k])
        if b%4==3:[f.p(b*4+q,trompa(freq(AC[c][0]+12),f.b*.8,.3,.9),.2)for q in(2,3)]
        f.p(b*4,arco(freq(baixo(c)-(12 if baixo(c)>40 else 0)),f.b*3.9,.35,.3,.03,.2))
    for em,m,d in TEMA:
        if em<32:f.p(em+32,trompa(freq(m),d*f.b*.95,.3,.9),.25);f.p(em+32,trompa(freq(m-12),d*f.b*.95,.24,.8),-.25)
    f.p(0,prato(2,.22));f.p(32,prato(2,.26));return f.fim(1.9,.3,4200,.12)
def ritmo(povo):# 8 compassos no mesmo andamento do Cerco
    import inst;inst.R=np.random.default_rng(33);r=np.random.default_rng(3);f=Faixa(126,8)
    for b in range(8):
        B=b*4
        if povo=='verdanos':
            for i in range(16):f.p(B+i*.25,choc(.07,.16 if i%4 else .3),.4);(i%4==2 or i in(7,13))and f.p(B+i*.25,pau((900,1180)[i%3==0],.12,.3),-.45)
            [f.p(B+q,pele(120,.35,.5,1,.3,11),-.1)for q in(0,.75,1.5,2.5,3.25)];b%4==0 and f.p(B,flauta(freq(81),f.b*3,.18),.5);b%4==2 and f.p(B+1,flauta(freq(77),f.b*2.5,.16),-.5)
        if povo=='rochanos':
            [f.p(B+q,pele(62,.8,.95,1.4,.5,6))for q in(0,1.5,2)];[f.p(B+q,ferro(880,.7,.24,7),.4)for q in(1,3)];f.p(B+3.5,ferro(1240,.5,.16,9),-.4);[f.p(B+q,pele(92,.4,.4),-.2)for q in(.5,2.75,3.25)]
        if povo=='orcs':
            [f.p(B+q,pele(54,.7,v,1.9,.6,6.5),p)for q,v,p in((0,1,0),(.5,.55,.2),(1,.8,0),(1.75,.5,-.2),(2,1,0),(2.5,.55,.2),(3,.8,0),(3.5,.7,-.2),(3.75,.6,.2))];[f.p(B+i*.5+.25,pele(140,.2,.26,1,.4,18),.45)for i in range(8)]
            if b%2:q=t(.5);f.p(B+3,bp(osc(tab([1/k for k in range(1,40)]),82*(1+.2*np.exp(-q*6)),.5)*(1+.6*np.sin(T2*31*q)),250,1100)*env(.5,.03,.25)*.8,0)
        if povo=='golens':
            f.p(B,pele(36,1.8,1.25,1.6,.7,3));f.p(B+2,pele(44,1.2,.85,1.5,.6,4));f.p(B+3.5,pele(58,.6,.45,1.4,.6,7));q=t(1.4);b%2==0 and f.p(B+1,bp(ru(1.4),90,520)*(np.abs(np.sin(T2*9*q))**3)*env(1.4,.2,.6)*1.6,.3)
        if povo=='demonios':
            [f.p(B+i*.5,np.tanh(pele(48,.35,1.1,2.2,.3,10)*3)*.5)for i in(0,1,3,4,6)];[f.p(B+q,hp(ferro(311,1.1,.2,4),500),p)for q,p in((1,.5),(2.75,-.5))];b%2==0 and[f.p(B,coro(freq(m),f.b*7.6,.16,.6,1.2,(350,700,2400)),p)for m,p in((62,-.6),(63,.6),(56,0))]
    return f.fim(1.4,.22,4500,.105)
def chefe():
    import inst;inst.R=np.random.default_rng(13);ch=['Dm','Dm','Eb','Dm','Dm','Bb','Ab','A']*2;f=Faixa(144,16);ostin(f,ch,[0,12,0,3,0,12,7,3],.34,.8)
    for b,c in enumerate(ch):
        B=b*4;[f.p(B+q,pele(50,.8,v,1.7,.5,6))for q,v in((0,1),(1.5,.6),(2,.85),(3.25,.5))];[f.p(B+q,pele(150,.25,.45,1,.7,16),.2)for q in(1,3)];[f.p(B+i*.5,choc(.06,.1),.4)for i in range(8)]
        for k,x in enumerate(AC[c]):f.p(B,coro(freq(x+12),f.b*3.9,.2 if b>=8 else .1,.06,.3),(-.6,0,.6)[k])
        pass
        if b>=8:f.p(B,arco(freq((74,74,75,77,81,82,80,76)[b-8]),f.b*3.6,.5,.3,.05,.2),.2);f.p(B,arco(freq((65,65,67,69,74,74,75,73)[b-8]),f.b*3.6,.5,.22,.05,.2),-.2)
        r=AC[c][0];r=r+12 if r<50 else r;g3=AC[c][1]-AC[c][0]
        for em,s,d in((0,0,.5),(.5,0,.5),(1,g3,.5),(1.5,0,.5),(2,7,1),(3,5,.5),(3.5,g3,.5))if b%2==0 else((0,7,1.5),(1.5,g3,.5),(2,0,1.5)):f.p(B+em,trompa(freq(r+s),d*f.b*.85,.4,.95),-.15);b>=8 and f.p(B+em,trompete(freq(r+s+12),d*f.b*.8,.2),.25)
    f.p(0,prato(2,.25));f.p(32,prato(2,.3));return f.fim(1.8,.3,4300,.13)
def fenda():
    import inst;inst.R=np.random.default_rng(17);r=np.random.default_rng(9);f=Faixa(64,12)
    for b in range(12):
        for m,p,v in((26,0,.4),(38,-.3,.22),(38+(1 if b%4==3 else 7),.3,.14)):f.p(b*4,arco(freq(m),f.b*4.7,.06,v,1.2,1.4),p)
        f.p(b*4,pele(40,1.9,.5,.7,.15,2.8));f.p(b*4+.75,pele(40,1.6,.3,.7,.1,3))
        for i in r.choice(16,3,replace=False):f.p(b*4+i*.25,lp(harpa(freq(74+int(r.choice([0,1,3,7,8]))),3,.11),2200),r.uniform(-.8,.8))
        if b%3==1:f.p(b*4,coro(freq((62,61,56,58)[b//3]),f.b*6,.14,1.8,2.2,(330,680,2300)),r.uniform(-.4,.4))
        if b%4==2:y=arco(freq(74),f.b*3,.5,.08,1.5,.6);f.p(b*4+1,y,-.7)
    return f.fim(4.2,.65,2600,.09)
