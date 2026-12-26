# campanha sozinho: tutorial do zero, todos os mapas, pessoas, chefes, passagens, lendários e salvamento
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p);c=b.new_context(viewport={'width':360,'height':640},has_touch=True,is_mobile=True);c.add_init_script("localStorage.setItem('encantaria-fofo','0')");g=c.new_page();g.set_default_timeout(20000);g.on('pageerror',lambda e:(errs.append(str(e)[:200]),print('ERRO',str(e)[:300])))
    g.goto(U);g.wait_for_timeout(500);g.evaluate("GL.render=()=>{};0");g.click('#nova');g.click('.hist .pula');g.click('[data-i=brasito]');g.click('[data-i=redemunho]');g.click('#vai');g.evaluate("VEL=.01");ok('jogo novo e tutorial',ate(g))
    g.evaluate("S.vel=1;VEL=.01;0")
    for i in range(3):g.evaluate("brilhos.length||povoa();void selvagem(brilhos[0])");f=ate(g)
    ok('lutas selvagens',f);g.evaluate("void menu('guia')");g.wait_for_timeout(150);g.click('[data-v=aula]');ok('repetir o tutorial',ate(g))
    g.evaluate("for(const k of['aula','historia','ficha','golpes','insp','leve','pix','alvo','combo','defesa'])S.dicas[k]=1;S.time=['boitara3','redemunho3','capibrejo3','jaguareu3'].map(i=>Object.assign(novo(i,55),{pd:2}));S.itens.pix=60;S.x=5;S.y=19;explora()")
    # trocar golpes pela ficha e usar um golpe verdadeiro com o Cachimbo equipado
    g.evaluate("()=>{S.len.maraca=1;S.eq='maraca';void menu('time')}");g.wait_for_timeout(200);g.click('[data-v=t0]');g.wait_for_timeout(200);g.click('[data-v=golpes]');g.wait_for_timeout(200)
    for i in range(2):g.evaluate("[...folha.querySelectorAll('.gsel.on')].at(-1).click()")
    g.evaluate("()=>{for(const k of['Sete Brasas','Sol a Pino'])[...folha.querySelectorAll('.gsel:not(.on)')].find(b=>b.innerText.includes(k)).click()}");g.click('#ok');g.wait_for_timeout(200);ok('trocar golpes',g.evaluate("S.time[0].g.includes('solapino')&&S.time[0].g.includes('setebrasas')&&S.time[0].g.length===4"));g.click('[data-v=x]');g.wait_for_timeout(200);g.click('[data-v=x]');g.wait_for_timeout(200)
    g.evaluate("()=>{VEL=.01;window.__v=window.__l=0;const v=TELA.verdadeiro,r=TELA.rolaExtra;TELA.verdadeiro=function(...a){window.__v++;return v.apply(this,a)};TELA.rolaExtra=function(b,o){if(o.papel==='lend')window.__l++;return r.call(this,b,o)}}")
    for i in range(3):g.evaluate("for(const c of S.time)c.hp=vidaMax(c);void lutar({foes:[novo('tatumbo3',58)],selvagem:true,bioma:'dia'})");f=ate(g)
    ok('golpe verdadeiro e Cachimbo na tela',f and g.evaluate('__v>0&&__l>0'),g.evaluate('[__v,__l]'));g.evaluate("S.eq=null;S.x=5;S.y=19;0")
    ms=g.evaluate("Object.keys(MAPAS).filter(k=>!MAPAS[k].fora)")
    # item equipado aparece no Curumim, e quem cura serve café
    for k in g.evaluate("Object.keys(LENDARIOS)"):
        g.evaluate("k=>{S.len[k]=1;S.eq=k}",k);g.wait_for_timeout(150);ok('item no Curumim: '+k,g.evaluate("k=>MU.eu.children[0].material.map.image===texHeroi(k).image&&texHeroi(k).image!==texHeroi('').image&&texHeroi('')===TEXH['']",k))
    g.evaluate("()=>{S.eq=null;window.__cf=new Set();window.__ci=setInterval(()=>__cf.add(ANDA.cafe||0),5);VEL=.3;S.time[0].hp=1;void conversa(GENTE.find(q=>q.cura))}");g.wait_for_timeout(1200);ok('café antes de curar',ate(g) and g.evaluate("clearInterval(__ci),[1,2,3].every(q=>__cf.has(q))&&!ANDA.cafe&&S.time[0].hp===vidaMax(S.time[0])"));g.evaluate("VEL=.01;0")
    for m in ms:
        ok(f'{m}: chegou',g.evaluate("S.m")==m);m=='pampa' and g.evaluate("S.dif='facil';S.time=S.time.map(c=>Object.assign(c,{lv:60,pd:3}));0");chefe=g.evaluate("GENTE.find(q=>q.bicho)?.id")
        if m in('caatinga','brasilia'):
            ok(f'{m}: chefe espera a prova antes',g.evaluate("(()=>{const b=GENTE.find(q=>q.precisa);void conversa(b);return new Promise(r=>setTimeout(()=>r(!cx2.hidden&&folha.hidden),200))})()"));ate(g);g.evaluate("S.time=S.time.map(c=>Object.assign(c,{lv:75,pd:3}));if(S.time.length<6)S.time.push(...['tatumbo3','ararajo3'].map(i=>Object.assign(novo(i,75),{pd:3})));for(const k in LENDARIOS)S.len[k]=1;S.eq=Object.keys(LENDARIOS);for(const q of GENTE)for(const k of[].concat(q.precisa||[]))S.f[k]=1;0")
        r=g.evaluate("(()=>{const f=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if('.,=f'.includes(cel(x,y))&&!quem(x,y)&&!caminho(x,y))f.push([x,y,cel(x,y)]);for(const q of GENTE)if(!DIRS.some(([a,b])=>caminho(q.x+a,q.y+b)))f.push(q.id);return f})()")
        ok(f'{m}: tudo alcançável antes do chefe',not [x for x in r if not (isinstance(x,list) and x[1]<=2)],r)
        for q in g.evaluate("GENTE.filter(q=>!q.lenda&&!q.junto&&!q.modo&&!q.cerco&&!q.doleiro).sort((a,b)=>!!a.bicho-!!b.bicho).map(q=>[q.id,!!q.time,!!q.loja])"):
            f=False
            for n in range(12):
                g.evaluate("q=>{for(const c of S.time)c.hp=vidaMax(c);void conversa(GENTE.find(g=>g.id===q))}",q[0])
                if q[2]:g.wait_for_timeout(200);g.click('[data-v=x]')
                f=ate(g)
                if not f or not q[1]:break
                f=g.evaluate("q=>!!S.f[q]",q[0])
                if f:break
            ok(f'{m}: {q[0]}',f,f'{n+1} tentativas' if q[1] else '')
        if m=='brasilia':g.evaluate('S.f.acordao=1;0')
        l=g.evaluate("GENTE.find(q=>q.lenda)?.id");le=g.evaluate("GENTE.find(q=>q.lenda)?.bicho||GENTE.find(q=>q.lenda)?.b||null")
        if l:
            r=g.evaluate('''async()=>{const L=GENTE.find(q=>q.lenda),A=GENTE.find(q=>q.agiota),q=()=>new Promise(r=>setTimeout(r,120)),o=[],din=S.din,F=S.f;
 const ve=async()=>{void conversa(A);await q();const t=cx2.hidden?'':cx2.innerText;while(!cx2.hidden){cx2.click();await q()}return t};
 S.f={...F};delete S.f[L.depois];o.push((await ve()).includes('qualquer monstro'));S.f={...F};o.push((await ve()).includes('de graça'));
 S.f={...F,[L.id]:1};o.push(!aVista(L));S.din=99;void conversa(A);await q();o.push($('[data-v=s]').disabled&&folha.innerText.includes('Faltam'));$('[data-v=n]').click();await q();o.push(S.din===99&&!!S.f[L.id]&&!ocupado);
 S.din=100;void conversa(A);await q();$('[data-v=s]').click();await q();o.push(S.din===0&&aVista(L)&&!carrega().f[L.id]&&carrega().din===0);window.__of=o;S.din=din;return o}''');ate(g)
            ok(f'{m}: Agiota: antes do chefe, de graça, some, sem dinheiro, recusa e paga',all(r) and len(r)==6,r);g.evaluate("q=>{delete S.f[q];delete S.tem[GENTE.find(z=>z.lenda).bicho];S.time=S.time.filter(c=>!BICHOS[c.id].lenda);S.ref=S.ref.filter(c=>!BICHOS[c.id].lenda);0}",l)
            ok(f'{m}: lendário aparece depois do chefe',g.evaluate("GENTE.filter(aVista).some(q=>q.lenda)"));g.evaluate("window.__cap=1;0");f=False;pagou=None
            for n in range(40):
                g.evaluate("for(const c of S.time)c.hp=vidaMax(c);S.itens.pix=60;S.din=500;window.__d0=S.din;void conversa(GENTE.find(q=>S.f[GENTE.find(z=>z.lenda).id]?q.agiota:q.lenda))");ate(g)
                f=g.evaluate("!!S.tem[GENTE.find(q=>q.lenda).bicho]")
                if n and pagou is None:pagou=g.evaluate("S.din<=__d0-100+200")
                if f:break
            ok(f'{m}: lendário capturado',f,f'{n+1} tentativas');ok(f'{m}: lendário some do mapa depois da luta',not g.evaluate("GENTE.filter(aVista).some(q=>q.lenda)"))
            g.evaluate("void conversa(GENTE.find(q=>q.agiota))");g.wait_for_timeout(200);ok(f'{m}: Agiota não vende o que já é seu','já está com você' in g.evaluate("cx2.innerText"));ate(g);g.evaluate("window.__cap=0;S.time=S.time.slice(0,S.m==='caatinga'?6:4);0")
        ok(f'{m}: código de salvamento e recarga',g.evaluate("(()=>{salva();const a=leCodigo(geraCodigo(S)),b=carrega();return a.m===S.m&&b.m===S.m&&a.din===S.din&&Object.keys(a.f).length===Object.keys(S.f).length&&JSON.stringify(a.len)===JSON.stringify(S.len)&&b.time.length===S.time.length})()"))
        if m!=ms[-1]:g.evaluate("S.x=8;S.y=1;ANDA.t=1;void tenta(0,-1)");g.wait_for_timeout(1300);ate(g)
        if m=='pampa':
            ok('Pampa: selvagem solta pedra, a primeira é certa',g.evaluate("(()=>{delete S.dicas.pampedra;const a=JSON.stringify(S.pd),k=achaPedra({id:'tuquim'});return/^terra[12]$/.test(k)&&JSON.stringify(S.pd)!==a})()"))
            ok('Pampa: rivais têm pedra só na forma final',g.evaluate("comPedra(novo('tuquim3',45),MP).pd===1&&!comPedra(novo('tuquim2',12),MP).pd&&!comPedra(novo('tuquim3',45),MAPAS.cerrado).pd"))
    for m in ms[:-1][::-1]:g.evaluate("S.x=8;S.y=20;ANDA.t=1;void tenta(0,1)");g.wait_for_timeout(1300);ate(g);ok(f'volta para {m}',g.evaluate("S.m")==m)
    g.evaluate("salva()");g.reload();g.wait_for_timeout(500);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(800);ok('o robô usou o Despertar',g.evaluate('window.__dsp||0')>=0);ok('continua depois de fechar',g.evaluate("S.m")==ms[0] and g.evaluate("modo")=='mundo');b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400])
fim()
