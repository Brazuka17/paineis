# Caneta do Prefeito: a Dalva entrega na Mata Atlântica, e o time passa a ter 6 lugares
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',42,['fullnay','emaceleste','oncapintada','cervopantanal'] if False else ['boitara3','capibrejo','tatumbo3','ararajo2'],w=w,h=h)
        def carga():
            g.reload();g.wait_for_timeout(500);g.evaluate("window.__r=GL.render.bind(GL);window.__a=null;GL.render=(...a)=>{__a=a};0");g.click('#cont');g.wait_for_timeout(500)
        def foto1(path):g.evaluate("()=>{const r=GL.render;GL.render=__r;__a&&__r(...__a);GL.render=r}");g.screenshot(path=path)
        def entrega(foto=None):
            ult='';ls=[]
            for i in range(400):
                g.evaluate("!folha.hidden&&folha.querySelector('.tres')?folha.querySelector('[data-v=\"0\"]').click():0")
                g.wait_for_timeout(60);t=g.evaluate("!cx2.hidden?cx2.innerText:''")
                if t and t!=ult:
                    ult=t;ls.append(t)
                    if foto and 'Ei, Curumim' in t:g.wait_for_timeout(300);foto1(foto+'-1.png')
                if t:g.evaluate('cx2.click()')
                if g.evaluate("!!folha.querySelector('.ganhou')&&!folha.hidden"):
                    if foto:g.wait_for_timeout(300);foto1(foto+'-2.png')
                    g.click('[data-v=k]')
                if i>5 and g.evaluate("!!S.len.caneta&&!ocupado"):return ' '.join(ls)
            return 'TRAVOU '+' '.join(ls)
        g.evaluate("fo=>{for(const k of['historia','clareira','amazonia','pantanal','cerrado','verdade','pedras'])S.dicas[k]=1;S.m='cerrado';S.x=8;S.y=1;S.eq=['berrante'];S.len={berrante:1};S.ref=['botinho','guaralume3','ipezim'].map((i,k)=>novo(i,30));salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        carga()
        ok(f'{n}: sem caneta fora da mata',g.evaluate("!esperaCaneta()&&cabeTime(S)===4"))
        g.evaluate("S.y=0;MP.l[0].split('').forEach((c,i)=>{if(c==='G')S.x=i});void viaja('atlantica')");t=entrega(f'/tmp/can-{w}')
        ok(f'{n}: Dalva entrega ao entrar',all(x in t for x in('colarinho branco','sem querer','Caneta do Prefeito')) and 'TRAVOU' not in t,t[:300])
        ok(f'{n}: equipada junto com os outros',g.evaluate("S.m==='atlantica'&&S.eq.join()==='berrante,caneta'&&cabeTime(S)===6&&carrega().eq.join()===S.eq.join()"))
        g.wait_for_timeout(500);ok(f'{n}: Dalva vai embora e dá para andar',g.evaluate("(()=>{const c=[S.x,S.y].join();for(const[a,b]of DIRS)if(tenta(a,b))break;return[S.x,S.y].join()!==c&&!MU.c.children.some(q=>q.dono)})()"))
        g.evaluate("S.eq.includes('caneta')&&0");g.wait_for_timeout(600)
        # só uma vez
        g.evaluate("S.x=S.x;chegou()");g.wait_for_timeout(300);ok(f'{n}: só entrega uma vez',g.evaluate("cx2.hidden||!cx2.innerText.includes('correndo')"))
        t=time.time()
        while time.time()-t<20 and g.evaluate("!cx2.hidden||ocupado"):g.evaluate("cx2.hidden||cx2.click();!folha.hidden&&folha.querySelector('.tres')&&folha.querySelector('[data-v=\"0\"]').click()");g.wait_for_timeout(80)
        # monta time de 6
        g.evaluate("brilhos=[];void menu('time')");g.wait_for_timeout(200);g.click('[data-v=dupla]');g.wait_for_timeout(250);ok(f'{n}: seis lugares',g.evaluate("folha.querySelectorAll('.vagas>div').length===6&&folha.innerText.toLowerCase().includes('4 de 6')"));foto1(f'/tmp/can-{w}-3.png')
        for q in('Guarassol','Ipezim'):
            g.evaluate("n=>[...folha.querySelectorAll('.refu .mc')].find(b=>b.innerText.includes(n)).click()",q);g.wait_for_timeout(120);g.click('[data-v=muda]');g.wait_for_timeout(120)
        ok(f'{n}: time com 6',g.evaluate("S.time.length===6&&carrega().time.length===6&&leCodigo(geraCodigo(S)).time.length===6"));ok(f'{n}: nada estoura para o lado',g.evaluate("[...folha.querySelectorAll('*')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)"));foto1(f'/tmp/can-{w}-4.png');g.click('[data-v=x]');g.wait_for_timeout(200)
        # guardar a caneta manda o que sobra ao refúgio e mantém alguém de pé
        tot=g.evaluate("[...S.time,...S.ref].map(c=>c.u).sort().join()");g.evaluate("S.time.forEach((c,i)=>c.hp=i===5?vidaMax(c):0);0");vivo=g.evaluate("S.time[5].u");g.click('[data-v="@mochila"]');g.wait_for_timeout(200);g.click('[data-v="len:caneta"]');g.wait_for_timeout(900)
        ok(f'{n}: guardar avisa',g.evaluate("folha.innerText.includes('para o refúgio')"));foto1(f'/tmp/can-{w}-5.png');g.click('[data-v=k]');g.wait_for_timeout(200)
        ok(f'{n}: volta a 4, com alguém de pé e sem perder ninguém',g.evaluate("([t,v])=>S.time.length===4&&S.time.some(c=>c.u===v&&c.hp>0)&&[...S.time,...S.ref].map(c=>c.u).sort().join()===t",[tot,vivo]))
        ok(f'{n}: salvo com 6 e sem caneta volta a 4',g.evaluate("(()=>{const o=JSON.parse(JSON.stringify(S));o.time=[...S.time,...S.ref].slice(0,6);const z=limpa(o);return z.time.length===4&&z.time.length+z.ref.length===o.time.length+o.ref.length})()"))
        g.evaluate("[...S.time,...S.ref].forEach(c=>c.hp=vidaMax(c));0");g.click('[data-v="len:caneta"]');g.wait_for_timeout(900);g.evaluate("while(S.time.length<6)S.time.push(S.ref.shift());salva()");g.click('[data-v=x]');g.wait_for_timeout(300)
        # luta 1x1 com 5 na reserva: todos os botões trocam
        g.evaluate("window.__f=0;lutar({foes:[novo('tuquim',9)],selvagem:true,bioma:'mata'}).then(()=>__f=1);0");g.wait_for_timeout(3500);ok(f'{n}: 5 reservas na tela da luta',g.evaluate("document.querySelectorAll('#hudM .rb').length===5"));foto1(f'/tmp/can-{w}-6.png')
        ok(f'{n}: botões cabem e não se cobrem',g.evaluate("(()=>{const r=[...document.querySelectorAll('#hudM .rb')].map(e=>e.getBoundingClientRect());return r.every((q,i)=>q.width>=28&&q.left>=0&&q.right<=innerWidth&&(!i||q.left>=r[i-1].right-1))})()"),g.evaluate("[...document.querySelectorAll('#hudM .rb')].map(e=>e.getBoundingClientRect().width|0)"))
        g.evaluate("[...document.querySelectorAll('#hudM .rb')].at(-1).click()");g.wait_for_timeout(500);foto1(f'/tmp/can-{w}-7.png')
        g.evaluate("VEL=.01;0");ok(f'{n}: luta até o fim',ate(g));g.evaluate("VEL=1;0")
        # captura com time de 4 e caneta entra no time
        # quem já passou da entrada
        g.evaluate("delete S.len.caneta;S.eq=['berrante'];S.time=S.time.slice(0,4);S.m='pampa';for(const k in MAPAS)S.f[MAPAS[k].chefe]=1;S.dicas.atlantica=S.dicas.pampa=1;S.x=8;S.y=20;salva()");carga();g.evaluate("brilhos=[];for(const[a,b]of DIRS)if(tenta(a,b))break;0");t=entrega()
        ok(f'{n}: quem já está no Pampa também recebe',g.evaluate("!!S.len.caneta") and 'colarinho' in t and 'TRAVOU' not in t,t[:200])
        g.context.close()
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400]);import traceback;print(traceback.format_exc()[-400:])
fim()
