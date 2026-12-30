# Mistura de classes, Tormento e acontecimentos com dois jogadores
import coop
from coop import *
from incursao import AJ
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',70);B=cel(p,b,'Beto','mago',70)
    for g in(A,B):g.evaluate(AJ);g.evaluate("S.nv=70;S.dia=5;S.c.dicaC2=S.c.dicaT=1;0")
    B.evaluate("S.c2='curandeiro';S.pod={eco:1};S.sx='curandeiro';0");A.evaluate("S.hora=.2;S.px=99;S.tor=0;abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");ok('entrou',entra(B,A.evaluate('CO.cod')))
    ok('visitante mantém a mistura e o livro',B.evaluate("S.c2==='curandeiro'&&S.pod.eco===1&&temC2()"));ok('anfitrião sabe a segunda classe',ate(A,"outros()[0]?.c2==='curandeiro'||CO.g[0]?.o.c2==='curandeiro'",10))
    B.evaluate("S.su=100;J.sup=null;usaSu()");ok('suprema da segunda classe passa pelo anfitrião',ate(A,"CO.g[0].suT>0",8),A.evaluate("CO.g[0].suT"))
    ok('visitante não muda o Tormento',B.evaluate("(()=>{mudaTor(2);return!S.tor})()"));A.evaluate("mudaTor(2)");ok('mas recebe o do anfitrião',ate(B,"S.tor===2",12),B.evaluate("S.tor"))
    B.evaluate("S.seg='';0");A.evaluate("S.ev=null;evEu();for(let i=0;i<9&&!S.ev.a;i++)abreEv('ataque')");ok('acontecimento aberto',A.evaluate("!!S.ev.a"));ok('visitante recebe o aviso e o rumo',ate(B,"S.ev?.a?.k==='ataque'&&S.seg==='ev'&&!!rumoEv()",8),B.evaluate("[S.ev?.a?.k,S.seg]"))
    P="(()=>{const a=S.ev.a;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)W.garante((a.x>>4)+i,(a.z>>4)+j);J.x=a.x+7.5;J.z=a.z+DZ;J.y=chaoCv(J.x,J.z);J.vy=0;J.imune=1e9})()"
    A.evaluate(P.replace('DZ','.5'));B.evaluate(P.replace('DZ','3.5'));ok('inimigos em cena para os dois',ate(A,"E.filter(e=>e.ev&&!e.ali&&!e.fora).length>=6",10)and ate(B,"E.filter(e=>!e.fora&&e.b.povo&&!e.ali).length>=3",12),[A.evaluate("E.filter(e=>e.ev).length"),B.evaluate("E.length")])
    ok('viajantes de pé e lutando',ate(A,"E.filter(e=>e.ev&&e.hum&&!e.fora&&!e.sai).length===2",3));time.sleep(1.5)
    B.evaluate("window.d0=S.din||0;window.e0=S.c.evs||0;0");A.evaluate("window.d0=S.din||0;J.imune=1e9;for(const e of[...E])if(e.ev&&!e.ali&&!e.fora)morreE(e);limpaE()");ok('os dois recebem o prêmio',ate(A,"!S.ev.a&&S.din>d0",6)and ate(B,"S.din>d0&&S.c.evs===e0+1",10),[A.evaluate("S.din-d0"),B.evaluate("S.din-d0")])
    A.evaluate("for(let i=0;i<9&&!S.ev.a;i++)abreEv('mercador')");ok('mercador chega no visitante',ate(B,"S.ev?.a?.k==='mercador'",8));B.evaluate(P.replace('DZ','.5')+";0");B.evaluate("J.x=S.ev.a.x+2.5;0");ok('visitante compra dele',ate(B,"pertoRaro()",8)and B.evaluate("(()=>{S.din=200;const n=estoqueR().length;clicaRR('rrcompra','0:0');return n===3&&S.din===110&&S.evl.l.length===2})()"))
    B.evaluate("deixaSala(null)");ok('sair mantém o que é seu',ate(B,"!CO&&S.c2==='curandeiro'&&S.pod.eco===1",8))
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
