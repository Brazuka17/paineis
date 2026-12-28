# Masmorra em grupo: entrada por voto, alas, chaves, runa tocada pelo visitante, dragão e prêmio de cada um
from coop import *
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
K="window.ir=(l,x=0)=>{J.x=FX+.5+x;J.z=FZ-l;J.y=FCH+1;J.vx=J.vy=J.vz=0};window.ala=i=>{const[x,z]=centroAla(i);J.x=x+.5;J.z=z+6.5;J.y=FCH+1};window.mata=()=>{for(const e of[...E])morreE(e);limpaE()};0"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',12);A.evaluate("abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");cod=A.evaluate('CO.cod');B=cel(p,b,'Beto','mago',14);ok('Beto entrou',entra(B,cod));T=[A,B]
    for g in T:g.evaluate(K)
    A.evaluate("entraF('masc')");ok('voto chega ao visitante',ate(B,"!!votoA",8),B.evaluate("$('#voto').innerText"));B.evaluate("vota(1)");ok('os dois entram na Cripta',all(ate(g,"!!FN&&FN.povo==='masc'&&FN.alas.length===4",12) for g in T));ok('mesmas alas e mesmo mundo',A.evaluate("JSON.stringify(FN.alas.map(a=>a.t))")==B.evaluate("JSON.stringify(FN.alas.map(a=>a.t))")and len({g.evaluate("(()=>{let h=0;for(let x=-34;x<35;x+=2)for(let l=0;l<124;l+=2)for(let y=22;y<32;y++){W.garante((FX+x)>>4,(FZ-l)>>4);h=(h*31+W.le(FX+x,y,FZ-l))|0}return h})()") for g in T})==1)
    [g.evaluate("J.imune=1e9;S.eq.sec=S.eq.sec;window.i0=conta(S,'insignia')") for g in T];B.evaluate("ir(22)");ok('visitante abre a sala 1',ate(A,"FN.sala===1",8)and ate(B,"E.length>=4",8));A.evaluate("mata()");ate(A,"FN.sala===2",5)
    A.evaluate("FN.alas[0].t='runas';FN.alas[1].t='horda'");B.evaluate("ala(0)");ok('visitante sozinho começa a ala',ate(A,"FN.alas[0].e===1",6));ok('runas aparecem para ele',ate(B,"W.le(...runaP(FN.alas[0],0))===B.runam",6));ok('vez do jogador',ate(A,"FN.alas[0].m===1",20))
    for i in range(A.evaluate("FN.alas[0].o.length")):
        k=A.evaluate(f"FN.alas[0].o[{i}]");B.evaluate(f"(()=>{{const[x,y,z]=runaP(FN.alas[0],{k});usaBloco({{x,y,z,id:B.runam}})}})()");B.wait_for_timeout(350)
    ok('visitante resolve as runas',ate(A,"FN.alas[0].e===2",6),A.evaluate("[FN.alas[0].k,FN.alas[0].m]"));ok('chave e prêmio para os dois',ate(B,"FN.chv===1&&conta(S,'insignia')>i0",6)and A.evaluate("FN.chv===1&&conta(S,'insignia')>i0"));ok('  um aviso de chave só',B.evaluate("[...$('#avisos').children].filter(d=>d.textContent.includes('Chave do dragão')).length")<=1)
    A.evaluate("ala(1)");ate(A,"FN.alas[1].e===1",5)
    for _ in range(14):
        A.evaluate("mata()");A.wait_for_timeout(300)
        if A.evaluate("FN.alas[1].e")==2:break
    ok('emboscada vencida: 2 chaves',ate(B,"FN.chv===2",6));B.evaluate("ir(55)");ate(A,"FN.sala===3",6);A.evaluate("mata()");ok('covil abre para os dois',ate(A,"FN.sala===4",6)and ate(B,"!W.le(FX,FCH+2,FZ-75)",6))
    A.evaluate("ir(90)");ok('dragão aparece para os dois',ate(A,"!!FN.boss",6)and ate(B,"!!FN?.boss&&FN.boss.t==='sob_dossos'",8));A.evaluate("FN.boss.hp=FN.boss.max*.6");ok('voo visto pelo visitante',ate(B,"FN.boss.y>FCH+3",8),B.evaluate("FN.boss.y-FCH"));ok('  círculos chegam a ele',ate(B,"AV.length>0",6))
    B.evaluate("0");A.evaluate("FN.boss.hp=5");B.wait_for_timeout(500);B.evaluate("fere(FN.boss,900,{magico:1})");ok('os dois vencem',ate(A,"FN.fim===1&&S.fen.masc.v===1",6)and ate(B,"FN.fim===1&&S.fen.masc.v===1",6));ate(B,"W.le(FX,FCH+1,FZ-FARE)===B.bauo",6);[g.evaluate("abreBauo({x:FX,y:FCH+1,z:FZ-FARE})") for g in T]
    ok('cada um ganha o conjunto da sua classe',A.evaluate("S.inv.concat(S.sobra).filter(s=>s&&s.cj==='muralha').length===2")and B.evaluate("S.inv.concat(S.sobra).filter(s=>s&&s.cj==='inverno').length===2"));B.evaluate("saiF()");ok('saem juntos',all(ate(g,"!FN",10) for g in T))
    print('# conjuntos em grupo');A.evaluate("S.inv.fill(null);0");B.evaluate("S.cl='curandeiro';for(const[e]of ESPACOS)S.eq[e]=pecaCj('espinhos',e,14);0");A.evaluate(f"J.x=J.x");B.evaluate("0");x=A.evaluate("[J.x,J.y,J.z]");B.evaluate(f"J.x={x[0]}+1.5;J.y={x[1]};J.z={x[2]};J.rec.h0=0;usaHab(0)");ok('Voto de Espinhos protege o amigo',ate(A,"J.esc>3&&J.esp>0",6),A.evaluate("[J.esc,J.esp]"));ok('  e o set do amigo não vale para o anfitrião',A.evaluate("pecasCj(S)===0"))
    print(errs[:4]);ok('sem erros',not errs);print('RESULTADO:',falhas or 'tudo certo')
