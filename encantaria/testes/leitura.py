# conversas com retrato e tempo de leitura, Diário, perguntas, álbum completo, Medalha e Certificado
from base import *
def passa(g,cond,lim=25):
    t=time.time()
    while time.time()-t<lim and not g.evaluate(cond):g.evaluate("!cx2.hidden&&cx2.click()");g.wait_for_timeout(25)
    return g.evaluate(cond)
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',62,['boitara3','capibrejo3','tatumbo3','ararajo3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras','ficcao'])S.dicas[k]=1;for(const q of TODOS)if(!q.lenda&&!PAISES.some(k=>MAPAS[k].gente.includes(q)))S.f[q.id]=1;S.vit=20;S.din=1000;S.m='brasilia';S.x=8;S.y=12;for(const k in LENDARIOS)if(!LENDARIOS[k].smart)S.len[k]=1;S.eq=['maraca'];salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(1200);g.click('#cont');g.wait_for_timeout(700)
        # a conversa: retrato, nome, espera na primeira vez, rápida na segunda
        T='Doleiro: Segunda pista! Quem mandou fechar a mata mora em Brasília, e eu só troco o dinheiro.'
        g.evaluate("T=>{window.__p=0;void fala(T).then(()=>window.__p=1)}",T);g.wait_for_timeout(350);ok(f'{n}: letra por letra',g.evaluate("cx2.classList.contains('lendo')&&!!cx2.querySelector('.tx s')&&cx2.querySelector('.nm').textContent==='Doleiro'"))
        g.evaluate("cx2.click()");g.evaluate("cx2.click()");g.evaluate("$('#bA').click()");g.wait_for_timeout(120);ok(f'{n}: toque rápido completa o texto e não pula',g.evaluate("!window.__p&&!cx2.hidden&&cx2.querySelector('.tx').textContent.endsWith('dinheiro.')&&cx2.querySelectorAll('mark').length>=2"));g.wait_for_timeout(500)
        ok(f'{n}: retrato apareceu',g.evaluate("(()=>{const i=cx2.querySelector('.ft img');return !!i&&i.naturalWidth>10})()"));g.screenshot(path=f'/tmp/fala-{w}.png');g.wait_for_timeout(2600);g.evaluate("cx2.click()");g.wait_for_timeout(60);ok(f'{n}: depois do tempo, passa',g.evaluate("window.__p===1&&cx2.hidden"))
        g.evaluate("T=>{window.__p=0;void fala(T).then(()=>window.__p=1)}",T);g.wait_for_timeout(50);g.evaluate("cx2.click()");g.wait_for_timeout(50);ok(f'{n}: quem já leu passa direto',g.evaluate("window.__p===1"))
        r=g.evaluate("""async()=>{const f=[];for(const m of Object.values(MAPAS))for(const q of m.gente)for(const t of[].concat(q.diz||[],q.vitoria||[])){if(typeof t!=='string')continue;const z=quemFala(t);if(z&&!z.g&&!z.bicho&&!z.id&&!['Curumim','Os dois'].includes(z.n))f.push(z.n);if(z){try{if(!await rostoDe(z))f.push('sem rosto '+z.n)}catch(e){f.push(z.n+' '+e.message)}}}return[...new Set(f)]}""");print('  sem retrato:',r)
        if fo=='1':ok(f'{n}: todo mundo que fala tem retrato',not r,r)
        g.evaluate("GL.render=()=>{};VEL=.01;0")
        # Diário e pergunta
        g.evaluate("S.dicas={...S.dicas};for(const k of DIARIO)delete S.dicas['quiz'+k[0]];window.__m=0;void menu('diario');0") if g.evaluate("typeof menu==='function'") else g.click('#bM')
        g.wait_for_timeout(250)
        if not g.evaluate("!!folha.querySelector('.cap')"):g.click('[data-v="@diario"]');g.wait_for_timeout(150)
        ok(f'{n}: diário com os oito capítulos',g.evaluate("folha.querySelectorAll('.cap').length===8"));ok(f'{n}: abas cabem na tela',g.evaluate("document.documentElement.scrollWidth<=innerWidth"));g.screenshot(path=f'/tmp/diario-{w}.png')
        d=g.evaluate("[S.din,S.itens.guarana]");g.click('[data-v="quiz:clareira"]');g.wait_for_timeout(120);g.screenshot(path=f'/tmp/quiz-{w}.png');g.click('[data-v=r1]');g.wait_for_timeout(120);ok(f'{n}: errar mostra a pista de novo',"olhada" in g.evaluate("folha.innerText"));g.click('[data-v=r0]');g.wait_for_timeout(120);g.click('[data-v=k]');g.wait_for_timeout(120);ok(f'{n}: segunda tentativa vale metade',g.evaluate("[S.din,S.itens.guarana]")==[d[0]+50,d[1]])
        g.click('[data-v="quiz:amazonia"]');g.wait_for_timeout(120);g.click('[data-v=r0]');g.wait_for_timeout(120);g.click('[data-v=k]');g.wait_for_timeout(120);ok(f'{n}: de primeira vale o prêmio cheio',g.evaluate("[S.din,S.itens.guarana]")==[d[0]+200,d[1]+1]);ok(f'{n}: pergunta respondida não volta',g.evaluate("!folha.querySelector('[data-v=\"quiz:amazonia\"]')"))
        # Medalha
        g.click('[data-v="@album"]');g.wait_for_timeout(120);ok(f'{n}: álbum diz quanto falta','Faltam' in g.evaluate("folha.innerText"));g.screenshot(path=f'/tmp/album-{w}.png');g.click('[data-v=x]');g.wait_for_timeout(150)
        ok(f'{n}: ter a última forma conta as outras',g.evaluate("(()=>{S.tem={};marcaTem('boitara3');return Object.keys(S.tem).length===3})()"))
        r=g.evaluate("(()=>{const z=new Set();for(const m of Object.values(MAPAS))for(const q of m.zonas)for(const k of[...q.b,q.raro,q.muito])if(k)for(const f of BICHOS[k].linha||[k])z.add(f);for(const m of Object.values(MAPAS))for(const q of m.gente)if(q.lenda)z.add(q.bicho);return ALBUM.filter(k=>!z.has(k))})()");ok(f'{n}: dá para completar o álbum',not r,r)
        g.evaluate("for(const k of ALBUM)S.tem[k]=S.visto[k]=1;window.__f=0;void conferirAlbum().then(()=>window.__f=1)");g.wait_for_timeout(200);g.screenshot(path=f'/tmp/med-{w}.png');g.click('[data-v=k]');g.wait_for_timeout(100);ok(f'{n}: ganhou a Medalha, e ela vai no código',g.evaluate("S.med===1&&carrega().med===1&&leCodigo(geraCodigo(S)).med===1"))
        for v,q in((2,.5),(1,.1)):
            g.evaluate("""v=>{S.med=1;S.vit=20;VEL=1;const mr=window.__mr=window.__mr||Math.random;const M=window.__M=window.__M||TELA.medalha;TELA.medalha=async B=>{const x=await M.call(TELA,B);Math.random=()=>v===2?.9:.1;return x};const MR=window.__MR=window.__MR||TELA.medalhaRola;TELA.medalhaRola=async(B,x)=>{Math.random=mr;return MR.call(TELA,B,x)};void lutar({foes:[novo('capibrejo3',50),novo('tatumbo3',50)],tam:1,selvagem:1})}""",v);g.wait_for_selector('[data-m2="1"]')
            if v==2:g.screenshot(path=f'/tmp/medp-{w}.png')
            g.click('[data-m2="1"]');g.wait_for_timeout(1900)
            if v==2:g.screenshot(path=f'/tmp/medr-{w}.png')
            g.evaluate("VEL=.01;0");g.wait_for_function("!$('.med2')&&!!$('.gp,.dfs')",timeout=25000);ok(f'{n}: 1d2 deu {v}, todos os rivais perdem {int(q*100)}%',g.evaluate("q=>BAT.times[1].every(l=>l.c.hp===vidaMax(l.c)-Math.ceil(vidaMax(l.c)*q))",q),g.evaluate("BAT.times[1].map(l=>[l.c.hp,vidaMax(l.c)])"))
            g.evaluate("for(const l of BAT.times[1])l.c.hp=1;0");ate(g,40)
            g.reload();g.wait_for_timeout(900);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(500);g.evaluate("VEL=.01;0")
        # Certificado na saída do Brasil
        g.evaluate("S.din=1000;S.ir=0;S.cert=0;S.m='brasilia';S.x=8;S.y=1;ANDA.t=1;ANDA.dir=1;explora();S.y=0;void chegou()");passa(g,"!!folha.querySelector('[data-v=n]')");g.click('[data-v=s]');ok(f'{n}: Deputado Vaivém entrega o Certificado',passa(g,"folha.innerText.includes('Certificado de Associação')&&!!folha.querySelector('[data-v=k]')"));g.screenshot(path=f'/tmp/cert-{w}.png');g.click('[data-v=k]');passa(g,"!!folha.querySelector('[data-v=r0],[data-v=mapa]')")
        if g.evaluate("!!folha.querySelector('[data-v=r0]')"):g.click('[data-v=r0]');g.wait_for_timeout(100);g.click('[data-v=k]')
        ok(f'{n}: segue até a porta do mundo',passa(g,"!!folha.querySelector('[data-v=mapa]')"));ok(f'{n}: todos os itens valem e Curumim fica limpo',g.evaluate("S.cert===1&&S.eq.length===Object.values(LENDARIOS).filter(l=>!l.smart).length&&visual().length===0&&carrega().cert===1&&leCodigo(geraCodigo(S)).cert===1&&leCodigo(geraCodigo(S)).eq.length===S.eq.length"))
        g.click('[data-v=x]');g.wait_for_timeout(300);g.click('#bM');g.wait_for_timeout(200);g.click('[data-v="@mochila"]');g.wait_for_timeout(200);ok(f'{n}: na mochila só o ícone, sem os itens',g.evaluate("!!folha.querySelector('.certb')&&!folha.querySelector('[data-v^=\"len:\"]')&&!folha.innerText.includes(LENDARIOS.maraca.txt)"));g.screenshot(path=f'/tmp/moch-{w}.png');g.click('.certb');g.wait_for_timeout(150);ok(f'{n}: o toque mostra os efeitos',g.evaluate("Object.values(LENDARIOS).filter(l=>!l.smart).every(l=>folha.innerText.includes(l.n))"));g.screenshot(path=f'/tmp/certd-{w}.png')
except Exception as e:ok('teste foi até o fim',False,str(e)[:600])
finally:fim()
