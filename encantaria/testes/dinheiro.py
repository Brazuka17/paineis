# investimento, imposto e inflação: a cada viagem, depois do jokenpô entre países, e com outros limites dentro do Brasil
from base import *
DV="!folha.hidden&&!!folha.querySelector('.tres')"
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((360,640,'0'),(411,803,'1')):
        n=f'{w}x{h}';g=pag(b,'Rafa',69,['boitara3','capibrejo3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras','mundo','ferreiro','ficcao','aero','imigra'])S.dicas[k]=1;for(const q of TODOS)if(!q.lenda)S.f[q.id]=1;for(const k in NOTAS)S.dicas['nota'+k]=1;S.dicas.fim2=S.dicas.devolveu=S.dicas.quizbrasilia=1;S.ir=1;S.cert=1;S.len.caneta=1;S.din=9000;S.m='cerrado';S.x=8;S.y=1;localStorage.setItem('encantaria-fofo',fo);salva();location.reload()}",fo)
        g.wait_for_timeout(1500);g.wait_for_function("typeof capa==='function'&&modo==='capa'&&!!$('#cont')");g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(600)
        lim="[...folha.querySelectorAll('.tres i')].map(i=>i.innerText.match(/até .(\\d+)%/)[1]).join()"
        def espera(c,t=20):
            t0=time.time()
            while time.time()-t0<t and not g.evaluate(c):g.evaluate("cx2.hidden||cx2.click()");g.wait_for_timeout(40)
            return g.evaluate(c)
        # de bioma em bioma, na ida e na volta
        for rumo in('norte','sul','norte'):
            de=g.evaluate("S.m");g.evaluate("r=>{S.y=r==='norte'?0:MH-1;void viaja(MP[r])}",rumo)
            ok(f'{n}: de {de} para o {rumo}, os dados do Brasil',espera(DV) and g.evaluate("d=>S.m!==d",de) and g.evaluate(lim)=='50,50,25',g.evaluate("[S.m,folha.innerText.slice(0,200)]"))
            ok(f'{n}: cabe na tela',g.evaluate("folha.scrollWidth<=innerWidth&&[...folha.querySelectorAll('.tres div')].every(d=>d.scrollWidth<=d.clientWidth+1)"));g.screenshot(path=f'/tmp/din-br-{w}.png')
            g.click('[data-v="0"]');ok(f'{n}: não rolar não mexe em nada',espera("folha.hidden&&!ocupado") and g.evaluate("S.din===9000"))
        # rolar de verdade, muitas vezes: nunca passa dos limites
        r=g.evaluate("(()=>{const e=[];for(const br of[true,false]){const D=DADOS3(br);let mi=1e9,ma=0;for(let i=0;i<30000;i++){let n=10000;for(const[,f,s,,p]of D)n=contaDado(n,s,rola(f),p);mi=Math.min(mi,n);ma=Math.max(ma,n)}e.push(mi,ma)}return e})()")
        ok(f'{n}: extremos certos',r==[3937,13537,9405,19602],r)
        # entre países: jokenpô primeiro, dados depois; e no fim o dinheiro bate com o que foi mostrado
        g.evaluate("S.m='brasilia';S.x=8;S.y=1;explora()");g.wait_for_timeout(300)
        for para,quer in(('eua','100,10,5'),('cuba','100,10,5'),('brasil','50,50,25')):
            g.evaluate("S.inv=0;window.__o=[];window.__f0=window.__f0||setInterval(()=>{if(folha.hidden)return;const k=folha.querySelector('.jk')?'jokenpo':folha.querySelector('.tres')?'dados':'';if(k&&__o.at(-1)!==k)__o.push(k)},15);S.y=MP.fora?MH-1:0;void chegou()");t=time.time()
            while time.time()-t<40 and not g.evaluate(DV):g.evaluate(VOA.replace("if(f('.tres'))return f('[data-v=\"0\"]')?.click();","if(f('.tres'))return;"),para);g.wait_for_timeout(40)
            g.wait_for_timeout(120)
            ok(f'{n}: {para}: jokenpô e depois os dados certos',g.evaluate("__o.join()")=='jokenpo,dados' and g.evaluate(lim)==quer,[g.evaluate("__o"),g.evaluate("folha.innerText.slice(0,160)")]);g.screenshot(path=f'/tmp/din-{para}-{w}.png')
            a=g.evaluate("VEL=.01,S.din");g.click('[data-v="1"]');g.wait_for_timeout(100);d=g.evaluate("S.din");lo,hi=((.39,1.36) if para=='brasil' else (.93,1.97));ok(f'{n}: {para}: resultado dentro do limite e já salvo',lo*a<=d<=hi*a and g.evaluate("carrega().din")==d,[a,d]);g.wait_for_selector('.esc [data-v=k]',timeout=20000);g.click('.esc [data-v=k]');ok(f'{n}: {para}: segue o jogo',espera("folha.hidden&&!ocupado&&modo==='mundo'"))
        # trava: fora do Brasil só investe de novo depois de vencer uma luta. Não rolar não trava, e no Brasil não há trava
        def voa(para,c,t0=40):
            g.evaluate("window.__v=0;S.y=MP.fora?MH-1:0;void chegou()");t=time.time()
            while time.time()-t<t0 and not g.evaluate(c):
                if g.evaluate(DV):g.evaluate("window.__v=1");return True
                g.evaluate(VOA.replace("if(f('.tres'))return f('[data-v=\"0\"]')?.click();","if(f('.tres'))return;"),para);g.wait_for_timeout(40)
            return g.evaluate(DV)
        def fim_(k):return f"S.m==='{k}'&&!ocupado&&folha.hidden&&modo==='mundo'"
        g.evaluate("S.inv=0;delete S.dicas.trava;S.din=9000;S.m='eua';S.x=8;S.y=20;explora()");g.wait_for_timeout(300)
        ok(f'{n}: não rolar não trava',voa('cuba',fim_('cuba')) and not g.click('[data-v="0"]') and espera(fim_('cuba')) and g.evaluate("!S.inv"))
        ok(f'{n}: então aparece de novo',voa('eua',fim_('eua')));g.click('[data-v="2"]');g.wait_for_selector('.esc [data-v=k]',timeout=20000);g.click('.esc [data-v=k]');espera(fim_('eua'))
        d=g.evaluate("S.din");ok(f'{n}: rolou, travou e avisou',not voa('cuba',fim_('cuba')) and g.evaluate("S.m==='cuba'&&S.dicas.trava===1") and g.evaluate("S.din")==d)
        ok(f'{n}: a trava vai no jogo salvo e no código',g.evaluate("[carrega(),leCodigo(geraCodigo(S))].every(q=>q.inv===S.inv&&q.inv===q.vit+1)"))
        ok(f'{n}: fechar e abrir não destrava',not g.evaluate("(()=>{const a=S;S=carrega();const r=podeInvestir(false);S=a;return r})()"))
        g.evaluate("VEL=.01;for(const c of S.time)c.hp=vidaMax(c);window.__a=S.vit;const f=novo('copo',20);f.hp=1;void lutar({foes:[f],tam:1,selvagem:true,bioma:'eua'})");g.wait_for_timeout(300);ate(g,80);ok(f'{n}: uma vitória',g.evaluate("S.vit===__a+1"))
        g.evaluate("S.m='cuba';S.x=8;S.y=20;explora()");g.wait_for_timeout(200);ok(f'{n}: uma vitória destrava',voa('eua',fim_('eua')));g.click('[data-v="1"]');g.wait_for_selector('.esc [data-v=k]',timeout=20000);g.click('.esc [data-v=k]');espera(fim_('eua'))
        ok(f'{n}: no Brasil aparece mesmo travado fora',voa('brasil',"S.m==='brasilia'&&!ocupado&&folha.hidden"));g.click('[data-v="1"]');g.wait_for_selector('.esc [data-v=k]',timeout=20000);g.click('.esc [data-v=k]');espera("folha.hidden&&!ocupado")
        ok(f'{n}: passar pelo Brasil não destrava',g.evaluate("!podeInvestir(false)&&podeInvestir(true)"))
        # sem dinheiro nenhum, não pergunta
        g.evaluate("S.m='cerrado';S.y=1;explora();S.din=0;S.y=0;void viaja(MP.norte)");ok(f'{n}: sem dinheiro, passa direto',espera("S.m!=='cerrado'&&!ocupado") and g.evaluate("folha.hidden"));g.context.close()
except Exception as e:ok('teste foi até o fim',False,str(e)[:600])
fim()
