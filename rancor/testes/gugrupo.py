# A Guerra em grupo de 2. RTC=0 testa sem a ligação direta
from coop import *
from incursao import AJ
from guerra import AG
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',20);B=cel(p,b,'Beto','mago',20)
    for g in(A,B):g.evaluate(AJ+';'+AG)
    A.evaluate("S.hora=.3;S.px=99;S.nc=3;S.dia=20;(()=>{const x=fl(J.x)+3,z=fl(J.z),y=W.altura(x,z)+1;mudaBloco(x,y,z,B.estandarte);S.est=[x,y,z]})();S.gu=null;comecaG();S.gu.d=S.dia;abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");cod=A.evaluate('CO.cod');ok('entrou',entra(B,cod))
    ok('visitante vê a Guerra',ate(B,"!!S.gu&&contaG().h===1&&donoG(S.gu.b)==='h'"),B.evaluate("JSON.stringify(S.gu)"))
    print('# exército');A.evaluate("window.k=terra(k=>vizG(k).some(v=>!minhaG(v)));S.gu.o[k]='h';S.gu.a[k]=forteK(k).pn;window.a=exe(k,{t:.14});window.p=posG(a);vai({x:fl(p.x),y:0,z:fl(p.z)+18})");px,pz=A.evaluate("[J.x,J.z]")
    ok('marca aparece no visitante',ate(B,"S.gu.m.length===1&&!!rumoG('gm'+S.gu.m[0].id)"));B.evaluate(f"vai({{x:fl({px})+2,y:0,z:fl({pz})}})");ok('os dois veem os guerreiros',ate(A,"vivosG(a).length>=6",12)and ate(B,"E.filter(e=>typeof e.ac==='string'&&e.ac[0]==='g').length>=6",12),[A.evaluate("vivosG(a).length"),B.evaluate("E.map(e=>e.t+e.ac)")]);ok('e cresce com o grupo',A.evaluate("a.t>=10"),A.evaluate("a.t"));ok('faixa no visitante',ate(B,"(hud(.1),$('#bcerco').innerText.includes('Exército'))",5))
    e0=B.evaluate("S.c.exerc||0")
    for i in range(14):
        if A.evaluate("!S.gu.m.length"):break
        A.evaluate("for(const e of vivosG(a))morreE(e);limpaE()");A.wait_for_timeout(700)
    ok('os dois ganham o prêmio',ate(A,"S.c.exerc===1")and ate(B,f"S.c.exerc==={e0+1}",6),[A.evaluate("S.c.exerc"),B.evaluate("S.c.exerc")])
    print('# pedidos do visitante');B.evaluate(f"da(S,'insignia',40);pedeG('g','{A.evaluate('k')}')");ok('reforça a guarda e paga do bolso',ate(A,"S.gu.g[k]===1",6)and B.evaluate("conta(S,'insignia')")>=34);ok('  e volta para ele',ate(B,f"S.gu.g['{A.evaluate('k')}']===1",6))
    B.evaluate("CO.ev.push({ga:['g','9999,1']},{ga:['n','0,0']},{ga:['e',null]},{ga:['g',{}]})");A.wait_for_timeout(800);ok('pedido estranho não quebra',A.evaluate("S.gu.n===1&&contaG().h===2"))
    print('# conquista pelo visitante');A.evaluate("window.k9=terra(k=>!minhaG(k)&&forteK(k).p<3);window.q=forteK(k9);vai(q,0,q.r+16)");kk=A.evaluate("k9");B.evaluate(f"window.q=forteK('{kk}');vai(q,2,q.r+16)");ok('guarnição para os dois',ate(A,"vivosFt(k9).length>3",12)and ate(B,f"vivosFt('{kk}').length>3",12));A.evaluate("mata()");ok('terra do grupo nos dois',ate(A,"minhaG(k9)",4)and ate(B,f"minhaG('{kk}')",6))
    B.evaluate("vai(q,0,3,q.y)");A.evaluate("vai(q,0,2,q.y);GH={}");ok('soldados humanos nos dois',ate(A,"E.some(e=>e.hum)",8)and ate(B,"E.some(e=>e.t==='hum_soldado')",8))
    print('# viagem do visitante');B.evaluate("LIM();for(const e of E)if(!e.ali)e.bravo=false;viajaG(S.gu.b)");ok('visitante viaja para a base',B.evaluate("Math.hypot(J.x-S.est[0],J.z-S.est[2])<8"),B.evaluate("[negaVia(S.gu.b),J.x,J.z,S.est]"));B.wait_for_timeout(1500);ok('  e continua lá',B.evaluate("Math.hypot(J.x-S.est[0],J.z-S.est[2])<14&&J.y>5"),B.evaluate("[J.x,J.y,J.z]"))
    print('# vitória');w=B.evaluate("S.c.guerras||0");A.evaluate("{const m=contaG().meta;for(const k of terrasG())if(valeG(k)&&!minhaG(k)&&contaG().h<m-1){S.gu.o[k]='h';S.gu.a[k]=forteK(k).pn}trocaDono(terra(k=>!minhaG(k)),'h')}");ok('os dois vencem',ate(A,"S.c.guerras===1",4)and ate(B,f"S.c.guerras==={w+1}",6))
    B.evaluate("S.dia=S.dia");A.evaluate("S.gu.d=0;S.px=S.dia");i0=B.evaluate("conta(S,'insignia')+S.sobra.filter(s=>s.i==='insignia').reduce((a,s)=>a+s.n,0)");A.evaluate("S.hora=.3;diaG()");ok('tributo para o visitante',ate(B,f"conta(S,'insignia')+S.sobra.filter(s=>s.i==='insignia').reduce((a,s)=>a+s.n,0)>{i0}",6))
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
