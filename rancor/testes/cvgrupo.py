# Caravanas em grupo de 2. RTC=0 testa sem a ligação direta
from coop import *
from incursao import AJ
from guerra import AG
from caravana import AC
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',20);B=cel(p,b,'Beto','mago',20)
    for g in(A,B):g.evaluate(AJ+';'+AG+AC)
    A.evaluate("S.hora=.3;S.px=99;S.nc=3;S.dia=20;(()=>{const x=fl(J.x)+3,z=fl(J.z),y=W.altura(x,z)+1;mudaBloco(x,y,z,B.estandarte);S.est=[x,y,z]})();S.gu=null;comecaG();S.gu.d=S.dia;S.cr={id:0,d:S.dia,n:0,l:[],rd:S.dia};window.k=terrasG().filter(k=>k!==S.gu.b&&valeG(k)).sort((a,b)=>distCv(a)-distCv(b))[0];S.gu.o[k]='h';S.gu.a[k]=forteK(k).pn;S.ft[k]=[64,S.dia,0,0,0];abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");ok('entrou',entra(B,A.evaluate('CO.cod')));k=A.evaluate('k');ate(B,"S.gu&&S.est&&S.cr")
    B.evaluate(f"window.k='{k}';window.u=pedeCv(k)[1];da(S,u[0],u[1]*4);da(S,'insignia',10);vai({{x:fl(S.est[0])+1,y:0,z:fl(S.est[2])}})")
    ok('pedido igual nos dois',A.evaluate("JSON.stringify(pedeCv(k))")==B.evaluate("JSON.stringify(pedeCv(k))"));B.evaluate("P.esc=0;mandaCv(k,1);mandaCv(k,1)");ok('visitante manda, uma vez só',ate(A,"S.cr.l.length===1",6)and B.evaluate("conta(S,u[0])")==0);ok('  e vê no mapa',ate(B,"S.cr.l.length===1&&!!rumoCv('cv'+S.cr.l[0].id)",6))
    A.evaluate("window.c=S.cr.l[0];c.a=.4;c.r='orcs';{const d=c.f-c.i;c.i=agoraG()-d*.38;c.f=c.i+d}const p=posCv(c);vai({x:fl(p.x),y:0,z:fl(p.z)+7})");x,z=A.evaluate("[J.x,J.z]");B.evaluate(f"vai({{x:fl({x})+2,y:0,z:fl({z})}})")
    ok('os dois veem a carroça',ate(A,"!!carroCv(c)",8)and ate(B,"E.some(e=>e.t==='carroca')",8));A.evaluate("c.i-=.02");ok('assalto nos dois',ate(A,"E.filter(e=>e.ac==='r'+c.id).length>=4",12)and ate(B,"E.filter(e=>/^r\\d/.test(e.ac||'')).length>=4",8));ok('carroça do visitante anda com a do anfitrião',B.evaluate("(()=>{const e=E.find(e=>e.t==='carroca');return!!e.vis})()"))
    for i in range(12):
        if A.evaluate("c.s===2"):break
        A.evaluate("for(const e of [...E])if(e.ac==='r'+c.id)morreE(e);limpaE()");A.wait_for_timeout(700)
    ia,ib=[g.evaluate("conta(S,'insignia')") for g in(A,B)];A.evaluate("{const d=c.f-c.i;c.i=agoraG()-d*1.01;c.f=c.i+d}");ok('os dois recebem a parte',ate(A,f"conta(S,'insignia')>{ia}",6)and ate(B,f"conta(S,'insignia')>{ib}",6),[A.evaluate("conta(S,'insignia')"),ia,B.evaluate("conta(S,'insignia')"),ib])
    B.evaluate("CO.ev.push({cv:[]},{cv:['x',9,9,9]},{cv:[null,'a',{},[]]},{cv:['0,0',0,1e9,-5]})");A.wait_for_timeout(800);ok('pedido estranho não quebra',A.evaluate("S.cr.l.every(c=>c.v<200)"))
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
