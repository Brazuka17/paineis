# Arena das Hordas com dois jogadores
import coop
from coop import *
from incursao import AJ
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',70);B=cel(p,b,'Beto','mago',70)
    for g in(A,B):g.evaluate(AJ);g.evaluate("S.nv=70;S.dia=5;S.c.dicaC2=S.c.dicaT=S.c.dicaTal=1;S.hp=vidaMax(S);0")
    A.evaluate("S.hora=.2;S.px=99;abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");ok('entrou',entra(B,A.evaluate('CO.cod')))
    B.evaluate("S.inv[0]={i:'pvida',n:3};pedeHd()");ok('visitante propõe',ate(A,"CO.voto?.tipo==='hordas'",8));A.evaluate("vota(1)")
    ok('os dois entram na arena',ate(A,"emHd()",12)and ate(B,"emHd()",12));[g.evaluate("J.imune=1e9") for g in(A,B)]
    ok('cada um escolhe a sua bênção',A.evaluate("HDO.length===3&&pegaB(0)")and B.evaluate("HDO.length===3&&pegaB(1)"))
    ok('inimigos para os dois, com o placar certo',ate(A,"FN.inf.hd.w===1&&vivosHd().length>=6",14)and ate(B,"(hud(.016),FN.inf.hd.w===1)&&E.filter(e=>!e.fora&&e.b.povo).length>=5&&/Onda 1/.test($('#bcerco').textContent)",10),B.evaluate("[FN.inf.hd,E.length,$('#bcerco').textContent,$('#bcerco').hidden,getComputedStyle($('#bcerco')).display,document.body.className,!!$('#cartaz').hidden]"))
    M="FN.inf.hd.t=30;for(const e of[...E])if(e.fen&&!e.fora)morreE(e);limpaE();0"
    [g.evaluate("window.d0=S.din||0;0") for g in(A,B)]
    for _ in range(6):
        A.evaluate(M);time.sleep(.4)
        if A.evaluate("FN.inf.hd.f>=1"):break
    ok('os dois recebem a onda',ate(A,"S.hd.b>=1&&S.din>d0",6)and ate(B,"S.hd.b>=1&&S.din>d0",8),[A.evaluate("[S.hd,S.din]"),B.evaluate("[S.hd,S.din]")])
    B.evaluate("J.imune=0;S.hp=5;consome(0);S.hp=1;S.tal={};HDB={};S.xp=900;apanha(1e7,null,{semBloq:1})");ok('um cai e espera ajuda, sem perder experiência',ate(B,"J.caido===1&&S.xp>=900&&emHd()",6))
    A.evaluate("J.imune=0;S.hp=1;S.tal={};HDB={};S.xp=900;apanha(1e7,null,{semBloq:1})")
    ok('todos caem: acaba para os dois, com resumo',ate(A,"!FN&&!J.morto&&!$('#painel').hidden&&S.xp>=900",14)and ate(B,"!FN&&!J.morto&&!$('#painel').hidden&&S.xp>=900",14),[A.evaluate("[!!FN,J.morto,S.xp]"),B.evaluate("[!!FN,J.morto,S.xp]")])
    ok('o que o visitante gastou voltou',B.evaluate("conta(S,'pvida')===3"));ok('a sala continua',ate(A,"CO.g.length===1&&CO.g[0].dentro",6))
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
