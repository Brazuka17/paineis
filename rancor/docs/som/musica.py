from inst import *
M={'D2':38,'A1':33};AC={'Dm':(50,53,57),'C':(48,52,55),'G':(43,47,50),'F':(53,57,60),'Bb':(46,50,53),'Gm':(43,46,50),'A':(45,49,52),'Am':(45,48,52),'Eb':(51,55,58),'Ab':(44,48,51),'Edim':(52,55,58),'Asus':(45,50,52)}
def baixo(c):m=AC[c][0];return m-12 if m>47 else m-(0 if m<41 else 0)
def dia(ch,mel,bpm,seed):
    global R;import inst;inst.R=np.random.default_rng(seed);r=np.random.default_rng(seed);f=Faixa(bpm,len(ch));pads=[[0,1,2,1,3,1,2,1],[0,2,1,2,3,2,1,2],[0,1,2,3,2,1,2,1]]
    for b,c in enumerate(ch):
        a=[AC[c][0],AC[c][1],AC[c][2],AC[c][0]+12];a=[x+12 if x<48 else x for x in a];pt=pads[(b//4)%3]
        for i,k in enumerate(pt):
            if b%8==7 and i>5:continue
            f.p(b*4+i*.5+r.normal(0,.012),corda(freq(a[k]),1.9,.35+.2*r.random(),.34+(.14 if i%4==0 else 0)+r.random()*.07),-.35)
        f.p(b*4,corda(freq(baixo(c)),2.6,.2,.6),-.1)
        for k,x in enumerate(AC[c]):f.p(b*4,arco(freq(x+(12 if x<50 else 0)),f.b*4.25,.12,.1,.7,.8),(-.5,.1,.5)[k])
        if b%2==1:f.p(b*4+2,pau(620,.1,.1),.4)
        if b>=8:
            f.p(b*4,pele(74,.6,.28),0);f.p(b*4+2.5,pele(98,.4,.14),.15)
            for i in range(4):f.p(b*4+i+.5,choc(.08,.05),.35)
    for em,m,d in mel:f.p(em+r.normal(0,.01),flauta(freq(m),d*f.b*.98,.34),.25)
    return f.fim(2.4,.4,4200,.105)
MEL1=[(32,69,1.5),(33.5,72,.5),(34,74,2),(36,72,1),(37,71,1),(38,67,2),(40,69,3),(44,65,1),(45,67,1),(46,69,2),(48,72,1.5),(49.5,74,.5),(50,77,2),(52,74,1),(53,76,1),(54,72,2),(56,71,3.5),(64,74,2),(66,77,1),(67,76,1),(68,72,2),(70,74,1),(71,72,1),(72,72,2),(74,76,2),(76,67,3),(80,72,1),(81,74,1),(82,72,1),(83,69,1),(84,67,2),(86,71,2),(88,69,1.5),(89.5,67,.5),(90,65,1),(91,64,1),(92,62,3.5)]
CH1=['Dm','C','G','Dm','F','C','G','Dm']+['Dm','C','F','Dm','F','C','G','Am']+['Dm','F','C','G','Dm','G','Dm','Dm']
CH2=['F','C','Dm','Bb','F','C','Bb','C']+['Dm','Bb','F','C','Gm','Dm','Bb','A']+['F','C','Dm','Am','Bb','F','Gm','C']
MEL2=[(33,77,1),(34,74,1),(35,72,1),(36,74,3),(40,72,1),(41,69,1),(42,72,2),(44,67,3),(48,70,1),(49,69,1),(50,67,1),(51,65,1),(52,69,3),(56,70,2),(58,74,2),(60,73,3),(64,72,1.5),(65.5,74,.5),(66,77,2),(68,76,1.5),(69.5,74,.5),(70,72,2),(72,74,3),(76,72,2),(78,69,2),(80,70,1.5),(81.5,72,.5),(82,74,2),(84,72,3),(88,70,1),(89,69,1),(90,67,2),(92,67,3)]
def noite():
    import inst;inst.R=np.random.default_rng(21);r=np.random.default_rng(21);ch=['Dm','Dm','Bb','Bb','Gm','Gm','A','A','Dm','F','Bb','Gm','Edim','A','Dm','Dm'];f=Faixa(58,len(ch))
    for b,c in enumerate(ch):
        for k,x in enumerate(AC[c]):f.p(b*4,arco(freq(x-(0 if x<50 else 12)),f.b*4.6,.04,.17,1.4,1.5),(-.6,0,.6)[k])
        if b%2==0:f.p(b*4,coro(freq(AC[c][2]),f.b*7.5,.09,2,2.4,(400,800,2500)),.2)
        for i in sorted(r.choice(8,3,replace=False)):f.p(b*4+i*.5,harpa(freq(AC[c][r.integers(3)]+24),3,.13+r.random()*.06),r.uniform(-.7,.7))
        if b%4==0:f.p(b*4,pele(48,1.6,.35,.6,.1,3))
    for em,m,d in[(16,69,3),(20,70,2),(22,67,2),(24,69,4),(32,74,3),(36,72,3),(40,70,2),(42,69,2),(44,67,4),(52,64,2),(54,61,2),(56,62,5)]:f.p(em,flauta(freq(m),d*f.b,.12),-.3)
    return f.fim(3.6,.6,3000,.085)
TEMA=[(0,62,1.5),(1.5,65,.5),(2,64,1),(3,57,1),(4,62,1.5),(5.5,65,.5),(6,67,1),(7,69,1),(8,70,2),(10,69,1),(11,67,1),(12,69,4),(16,74,1.5),(17.5,72,.5),(18,70,1),(19,69,1),(20,67,1.5),(21.5,69,.5),(22,70,2),(24,69,1),(25,65,1),(26,64,1),(27,61,1),(28,62,4)]
def tema():
    import inst;inst.R=np.random.default_rng(5);ch=['Dm','F','Bb','A','Dm','Gm','A','Dm']*2;f=Faixa(76,16)
    for b,c in enumerate(ch):
        alto=b>=8
        for k,x in enumerate(AC[c]):f.p(b*4,arco(freq(x),f.b*4.2,.3 if alto else .12,.2,.3,.5),(-.55,0,.55)[k]);alto and f.p(b*4,coro(freq(x+12),f.b*4.2,.16,.4,.6),(.5,0,-.5)[k])
        f.p(b*4,arco(freq(baixo(c)-(12 if baixo(c)>40 else 0)),f.b*4.1,.2,.34,.1,.4),0)
        for i in range(8):f.p(b*4+i*.5,corda(freq(AC[c][(0,1,2,1)[i%4]]+12),1.4,.4,.16),-.4)
        f.p(b*4,pele(52,1.1,.75 if alto else .4,1.2,.3,4.5));alto and[f.p(b*4+q,pele(70,.6,v))for q,v in((1.5,.3),(2,.55),(3,.35),(3.5,.4))]
    for em,m,d in TEMA:
        f.p(em,trompa(freq(m),d*f.b*.97,.24,.35),.15)
        for dd,vv,pn in((0,.34,.2),(-12,.26,-.2)):f.p(em+32,trompa(freq(m+dd),d*f.b*.97,vv,.75),pn)
        f.p(em+32,arco(freq(m+12),d*f.b,.55,.2,.06,.15),-.3)
    f.p(32,prato(2.4,.3),.2);return f.fim(2.8,.42,4200,.13)
def ostin(f,ch,pad,v=.3,br=.6):
    for b,c in enumerate(ch):
        a=AC[c][0]-(12 if AC[c][0]>47 else 0)
        for i in range(8):f.p(b*4+i*.5,arco(freq(a+pad[i%len(pad)]),f.b*.42,br,v*(1.25 if i%4==0 else 1),.012,.07),(-.35 if i%2 else -.15))
def cerco():
    import inst;inst.R=np.random.default_rng(11);ch=['Dm','Dm','Bb','A','Dm','Dm','Gm','A','Dm','F','Bb','A','Dm','Gm','A','Dm'];f=Faixa(126,16);ostin(f,ch,[0,0,12,0,7,0,12,7],.34,.65)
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
        if b%4==0:[f.p(B+q,trompa(freq(50),f.b*.9,.4,1),0)for q in(0,1)]
        if b>=8:f.p(B,trompa(freq((74,72,75,74,77,74,72,73)[b-8]),f.b*3.4,.3,.9),.2);f.p(B,trompa(freq((62,60,63,62,65,62,60,61)[b-8]),f.b*3.4,.26,.9),-.2)
    f.p(0,prato(2,.25));f.p(32,prato(2,.3));return f.fim(1.8,.3,4300,.13)
def fenda():
    import inst;inst.R=np.random.default_rng(17);r=np.random.default_rng(9);f=Faixa(64,12)
    for b in range(12):
        for m,p,v in((26,0,.4),(38,-.3,.22),(38+(1 if b%4==3 else 7),.3,.14)):f.p(b*4,arco(freq(m),f.b*4.7,.06,v,1.2,1.4),p)
        f.p(b*4,pele(40,1.9,.5,.7,.15,2.8));f.p(b*4+.75,pele(40,1.6,.3,.7,.1,3))
        for i in r.choice(16,3,replace=False):f.p(b*4+i*.25,ferro(freq(62+int(r.choice([0,1,3,6,8]))),2.2,.05,2.2),r.uniform(-.8,.8))
        if b%3==1:f.p(b*4,coro(freq((62,61,56,58)[b//3]),f.b*6,.14,1.8,2.2,(330,680,2300)),r.uniform(-.4,.4))
        if b%4==2:y=arco(freq(74),f.b*3,.5,.08,1.5,.6);f.p(b*4+1,y,-.7)
    return f.fim(4.2,.65,2600,.09)
