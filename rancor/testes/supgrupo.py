# Suprema (e runas) em grupo de 3. RTC=0 testa sem a ligação direta
from coop import *
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',20);A.evaluate("S.eq.sec=novoItem('escudo',12,{mn:1});refazEu();abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");cod=A.evaluate('CO.cod');G=[]
    for n,c,k in[('Beto','mago',20),('Caio','curandeiro',20)]:
        g=cel(p,b,n,c,k);G.append(g);ok(n+' entrou',entra(g,cod))
    B,D=G;T=[A,B,D]
    for g in T:g.evaluate(PL)
    A.evaluate("plano(12);window.X0=-26;window.Z0=fl(J.z);S.hora=.3;relNasce=1e9;E.forEach(some);limpaE()");z0=A.evaluate('Z0')
    for g in G:g.evaluate(f"window.X0=-26;window.Z0={z0}");ate(g,"W.le(X0+12,40,Z0+12)===B.pedra")
    for g,x in zip(T,(0,2,-2)):g.evaluate(f"jt(X0+({x}),Z0);J.yaw=0;S.nv=20;S.su=0;S.c.dicaSu=1;S.hp=vidaMax(S)")
    ate(A,"CO.g.every(g=>Math.abs(g.o.z-Z0-.5)<.3&&g.pf?.d>1)")
    def alvo():
        A.evaluate("E.forEach(some);limpaE();window.e1=poeE('roc_soldado',0,-4,30);e1.est.preso={t:99};e1.max=e1.hp=1e6;window.e2=poeE('roc_soldado',2,-5,30);e2.est.preso={t:99};e2.max=e2.hp=1e6;e1.cd=e2.cd=1e9")
        ids=A.evaluate("[e1.id,e2.id]")
        for g in G:0 if ate(g,f"(l=>l.length===2&&l.every(e=>{ids}.includes(e.id)))(E.filter(e=>!e.fora))") else ok('alvos não chegaram',False)
    alvo();print('# carga pelo combo de classes diferentes')
    A.evaluate("CO.cbT=-1e9;e1.mk={n:1,cl:'mago',t:5};fere(e1,5)");ok('carrega quem fecha',ate(A,"S.su===15"),A.evaluate('S.su'));ok('e quem marcou',ate(B,"S.su===15"),B.evaluate('S.su'));ok('quem não participou não ganha',D.evaluate("S.su===0"),D.evaluate('S.su'))
    print('# Mago visitante');alvo();n0=B.evaluate("S.c.combosG||0");B.evaluate("S.su=100;usaSu()");ok('fere no mundo do anfitrião',ate(A,"e1.hp<1e6&&e2.hp<1e6",6),A.evaluate("[e1.hp,e2.hp]"));ok('marca para o combo',ate(A,"e1.mk?.n===1||e2.mk?.n===1",3))
    A.wait_for_timeout(3000);ok('os golpes seguidos não fecham combo sozinhos',B.evaluate("S.c.combosG||0")<=n0+1,[n0,B.evaluate("S.c.combosG")]);ok('termina sozinha',ate(B,"!J.sup",25))
    print('# Guardião anfitrião');alvo();[g.evaluate("J.esc=0") for g in G];A.evaluate("S.su=100;usaSu()");ok('o grupo ganha escudo',all(ate(g,"J.esc>0",5) for g in G));ok('fim da Égide fere forte',ate(A,"!J.sup&&e1.hp<1e6",30))
    print('# Curandeiro visitante');A.evaluate("E.forEach(some);limpaE();S.hp=20");B.evaluate("J.imune=0;J.esc=0;S.hp=1;S.veneno=0;apanha(1e4,null,{semBloq:1})");ok('Beto caiu',B.evaluate("J.caido===1"));ok('os outros sabem',ate(D,"outros().some(o=>o.f&1)",6));D.evaluate("S.su=100;usaSu()");ok('levanta quem caiu',ate(B,"!J.morto&&S.hp>vidaMax(S)*.7",8),B.evaluate("[J.morto,S.hp]"));ok('e enche a vida do grupo',ate(A,"S.hp>=vidaMax(S)-1",5),A.evaluate("S.hp"))
    print('# Druida e Necromante visitantes');B.evaluate("S.cl='druida';limpaClasses();S.su=100;S.nv=20");A.evaluate("S.hp=20");alvo();B.evaluate("usaSu()");ok('mata prende e fere no anfitrião',ate(A,"tem(e1,'preso')&&tem(e1,'veneno')&&e1.hp<1e6",6));ok('e recupera a vida do grupo',ate(A,"S.hp>40",12),A.evaluate("S.hp"))
    B.evaluate("S.cl='necromante';limpaClasses();S.su=100");alvo();B.evaluate("usaSu()");ok('colosso fere no anfitrião',ate(A,"e1.hp<1e6||e2.hp<1e6",15))
    print('# runas em grupo');B.evaluate("SERVOS.forEach(s=>s.t=0)");n=0
    for cl in['mago','cacador','ladino','necromante','druida','curandeiro','guardiao']:
        for q in(1,2,3):
            alvo();B.evaluate(f"S.cl='{cl}';limpaClasses();S.ru={{{cl}:[{q},{q}]}};S.eq.arma=novoItem({{guardiao:'espada',cacador:'arco',ladino:'adaga'}}['{cl}']||'cajado',12);S.eq.sec='{cl}'==='guardiao'?novoItem('escudo',12):null;jt(X0+2,Z0);J.yaw=0;J.pit=-.05;J.rec={{h0:0,h1:0}};usaHab(0);usaHab(1)");B.wait_for_timeout(700)
            n+=not A.evaluate("E.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.x))&&Number.isFinite(S.hp)")or not B.evaluate("Number.isFinite(S.hp)&&!!CO")
    ok('as runas de todas as classes, sem número quebrado',n==0,n)
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
