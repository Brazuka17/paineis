# computador: teclado, mouse preso, telas grandes
from base import *
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1366,'height':650});g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.goto(U);g.wait_for_function('typeof S!=="undefined"&&S&&W');J=g.evaluate;k=g.keyboard
    J("RAIO=3;window.tenho=i=>conta(S,i);0");g.click('#ir');g.wait_for_timeout(1600);ok('controles do computador na primeira vez',J("!$('#tuto').hidden&&$('#tuto').innerText.includes('Botão esquerdo')"));g.screenshot(path='/tmp/p0.png');k.press('Enter');g.wait_for_timeout(500);ok('Enter fecha e o jogo segue',J("$('#tuto').hidden"));pl=J("!!document.pointerLockElement");print('   mouse preso:',pl)
    J(PARA+";monta();S.aviso=99;J.imune=1e9;relNasce=1e9;E.forEach(some);limpaE();const y0=40;for(let i=-9;i<10;i++)for(let q=-9;q<10;q++){W.garante((fl(J.x)+i)>>4,(fl(J.z)+q)>>4);W.poe(fl(J.x)+i,40,fl(J.z)+q,B.pedra);for(let j=41;j<50;j++)W.poe(fl(J.x)+i,j,fl(J.z)+q,0)}J.y=41;J.yaw=0;roda(.2)")
    J("window.z0=window.Z9=J.z");k.down('w');J("roda(1)");a=J("z0-J.z");k.down('Shift');J("window.z0=J.z;roda(1)");c=J("z0-J.z");k.up('w');k.up('Shift');J("J.z=z0;J.x=fl(J.x)+.5;J.z=Z9;J.y=41;J.vy=0;roda(.3)");ok('W anda e Shift corre',a>2 and c>a*1.15,[a,c])
    k.down(' ');J("roda(.25)");ok('espaço pula',J("J.y")>41.6);k.up(' ');J("roda(1)");y=J("J.yaw")
    if pl:g.mouse.move(700,300);g.mouse.move(760,300);ok('mouse gira a câmera',abs(J("J.yaw")-y)>.03)
    J("fecha();W.poe(fl(J.x),41,fl(J.z)-2,B.terra);J.pit=-.55;S.op.pessoa=1;J.yaw=0;roda(.1)");g.mouse.move(683,325);J("J.yaw=0;J.pit=-.55");g.mouse.down();J("roda(1.8)");g.mouse.up();ok('botão esquerdo quebra',J("tenho('terra')")>=1)
    J("S.inv.fill(null);da(S,'tabua',5);J.sel=0;J.pit=-.6;roda(.1)");g.mouse.click(683,325,button='right');ok('botão direito põe',J("tenho('tabua')")==4,J("tenho('tabua')"))
    k.press('3');ok('número escolhe',J("J.sel")==2);g.mouse.wheel(0,100);g.wait_for_timeout(200);ok('roda escolhe',J("J.sel")==3)
    k.press('e');ok('E abre a mochila',J("!$('#painel').hidden&&P.aba==='mochila'"));k.press('e');ok('E fecha',J("$('#painel').hidden"));k.press('m');ok('M abre o mapa',J("P.aba==='mapa'&&!$('#painel').hidden"));k.press('m');k.press('Escape');J("$('#painel').hidden&&abre('menu')");ok('Esc abre o menu',J("P.aba==='menu'&&!$('#painel').hidden"));k.press('Escape');J("fecha()");k.press('x');k.press('x');ok('X abre a missão',J("!$('#painel').hidden"));J("fecha()")
    J("abre('sala')");g.wait_for_timeout(400);g.screenshot(path='/tmp/sala.png');print(J("JSON.stringify([$('#onome').getBoundingClientRect(),getComputedStyle($('#onome')).pointerEvents,getComputedStyle($('.lado')).cssText.slice(0,0)])"));g.click('#onome',timeout=4000);k.type('Vemcaexm');ok('digitar o nome não aciona teclas',J("$('#onome')?.value==='Vemcaexm'&&!$('#painel').hidden"),J("$('#onome')?.value"));k.press('Escape');ok('  e Esc fecha',J("$('#painel').hidden"));J("fecha()")
    J("mudaBloco(fl(J.x)+1,41,fl(J.z),B.bau);S.baus[chB(fl(J.x)+1,41,fl(J.z))]=Array(24).fill(null);J.pit=0;J.usoT=0;roda(.3)");k.press('f');ok('F usa o que está perto',J("!!P.bau&&!$('#painel').hidden"),J("JSON.stringify([P.aba,$('#painel').hidden,$('#bper').hidden,!!J.per,!!alvoE,K.preso,$('#tuto').hidden,E.filter(e=>e.bravo).length])"));J("fecha()")
    J("S.fome=20;S.sede=90;S.inv.fill(null);da(S,'assada',2);J.usoT=0;roda(.3)");ok('ação rápida mostra a tecla',J("getComputedStyle($('#bps button'),'::before').content")=='"G"');k.press('g');ok('G come',J("S.fome>20"),J("S.fome"))
    ok('textos falam de mouse',J("!pcT('Mire numa árvore e segure o botão grande até ela cair').includes('grande')&&pcT('Toque de Luz')==='Toque de Luz'"))
    J("S.nv=9;S.cl='mago';refazEu();ajustaBts();S.op.pessoa=3;S.mis=0;S.fome=20;J.usoT=0;da(S,'bandagem',2);S.hp=20;roda(.6)")
    for i,(w,h) in enumerate([(1366,650),(1920,1080),(2560,1300)]):
        g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(300);J("roda(.3);quad()");g.screenshot(path=f'/tmp/q{i}.png');J("abre('mochila')");g.wait_for_timeout(300);g.screenshot(path=f'/tmp/r{i}.png');ok(f'{w}x{h}: painel cabe',J("(()=>{const r=$('.jan').getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.height>innerHeight*.6})()"));J("fecha()")
    ok('sem erros',not errs,errs[:4])
print('RESULTADO:',falhas or 'tudo certo')
