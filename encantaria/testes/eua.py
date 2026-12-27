# Curumim x o Mundo, começo: ida, Estados Unidos inteiro (moradores, chefe, dados, volta), metais, BTC, cartas e Smart Phone
from base import *
def segue(g,cond,lim=40):
    t=time.time()
    while time.time()-t<lim and not g.evaluate(cond):
        g.evaluate("!cx2.hidden?cx2.click():0");g.wait_for_timeout(25)
    return g.evaluate(cond)
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',69,['boitara3','capibrejo3','tatumbo3','ararajo3','mandacarim3','bodim3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)if(!MAPAS[k].fora)S.dicas[k]=1;for(const k of['verdade','pedras','quizbrasilia','mundo','ferreiro','ficcao'])S.dicas[k]=1;for(const q of TODOS)if(!q.lenda&&!Object.values(MAPAS).some(m=>m.fora&&m.gente.includes(q)))S.f[q.id]=1;S.vit=40;S.din=5000;for(const k in LENDARIOS)if(!LENDARIOS[k].smart)S.len[k]=1;S.eq=Object.keys(S.len);S.ir=1;S.cert=1;S.m='brasilia';S.x=8;S.y=1;S.pd={fogo1:3,fogo3:1,agua2:1,terra5:3};salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(1000);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(500);g.evaluate("VEL=.01;0")
        r=g.evaluate("""(()=>{const e=[];for(const k in MAPAS){const m=MAPAS[k];if(!m.fora)continue;const C=(x,y)=>m.l[y]?.[x];if(m.l.some(l=>l.length!==18)||m.l.length!==22)e.push('tamanho');const ini=[8,20],v=new Set([ini.join()]),f=[ini],oc=new Set(m.gente.map(q=>q.x+','+q.y));while(f.length){const[x,y]=f.shift();for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const c=[x+a,y+b],q=c.join();if(v.has(q)||!'=,.f'.includes(C(...c)||'T')||C(...c)==='f'||oc.has(q))continue;v.add(q);f.push(c)}}for(const q of m.gente){if(!'=.,'.includes(C(q.x,q.y)))e.push(q.id+' em '+C(q.x,q.y));if(![[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>v.has((q.x+a)+','+(q.y+b))))e.push('sem acesso '+q.id)}for(const z of m.zonas){let t=0;for(let y=z.y0;y<z.y1;y++)for(let x=z.x0;x<z.x1;x++)if(C(x,y)===','&&v.has(x+','+y))t++;if(t<6)e.push('mato pequeno '+t)}}return e})()""");ok(f'{n}: mapa sem buraco, todos com acesso',not r,r)
        ok(f'{n}: em reais no Brasil',g.evaluate("brl(5000)==='BRL 5.000'"));g.evaluate("S.y=0;void chegou()")
        ok(f'{n}: aeroporto com os Estados Unidos aberto',segue(g,"!!folha.querySelector('.dest')&&!folha.hidden") and g.evaluate("[...folha.querySelectorAll('.dest button:not(:disabled)')].map(b=>b.dataset.v).join()==='ir:eua'"));g.screenshot(path=f'/tmp/aero1-{w}.png')
        def voa(k,cond):
            t=time.time()
            while time.time()-t<25 and not g.evaluate(cond):g.evaluate(VOA,k);g.wait_for_timeout(25)
            return g.evaluate(cond)
        ok(f'{n}: chegou nos Estados Unidos, em BTC',voa('eua',"S.m==='eua'&&!ocupado&&S.dicas.eua===1&&S.y===20") and g.evaluate("brl(S.din)==='BTC 4,900'"),g.evaluate("[S.m,S.x,S.y,S.din,ocupado]"))
        # ferreiro e metais
        g.evaluate("void ferreiro()");g.wait_for_timeout(80);g.click('[data-v="fogo:1"]');g.wait_for_timeout(60);g.click('[data-v="fogo:3"]');g.wait_for_timeout(60);g.click('[data-v="agua:2"]');g.wait_for_timeout(60);ok(f'{n}: ferreiro troca pedra por metal',g.evaluate("!S.pd.fogo1&&S.pd.fogo4===1&&S.pd.fogo5===1&&!S.pd.fogo3&&S.pd.agua4===1"),g.evaluate("S.pd"));g.click('[data-v="agua:4"]');g.wait_for_timeout(60);ok(f'{n}: e metal por pedra',g.evaluate("S.pd.agua2>=1&&!S.pd.agua4"),g.evaluate("S.pd"));g.click('[data-v=x]')
        ok(f'{n}: IA só depois do chefe',g.evaluate("(()=>{juntaPedra('terra5');return S.pd.terra5===3&&!S.pd.terra6})()"));ok(f'{n}: metais no código de salvar',g.evaluate("(()=>{const q=leCodigo(geraCodigo(S));return q.pd.fogo5===1&&q.pd.terra5===3&&q.m==='eua'&&carrega().pd.fogo4===1})()"))
        g.evaluate("S.pd.fogo2=1;encaixa(S.time[0],2);encaixa(S.time[0],5)");ok(f'{n}: pedra e metal juntos no mesmo monstro, e no código de salvar',g.evaluate("(()=>{const c=S.time[0],q=[carrega(),leCodigo(geraCodigo(S))];return c.pd===2&&c.mt===5&&q.every(z=>z.time[0].pd===2&&z.time[0].mt===5)})()"))
        ok(f'{n}: tirar um não tira o outro',g.evaluate("(()=>{const c=S.time[0],n=S.pd.fogo5||0;encaixa(c,-1);const a=!c.mt&&c.pd===2&&S.pd.fogo5===n+1;encaixa(c,5);encaixa(c,0);const b=!c.pd&&c.mt===5;encaixa(c,2);return a&&b})()"))
        ok(f'{n}: metal de jogo antigo vira pedra e metal',g.evaluate("(()=>{const q=limpaBicho({...S.time[0],pd:6,mt:0});return q.pd===3&&q.mt===6})()"))
        g.evaluate("S.pd.fogo4=1;void ficha(S.time,0)");g.wait_for_timeout(250);ok(f'{n}: ficha mostra o Despertar e a Defesa de metal',g.evaluate("/Despertar/.test(folha.innerText)&&/Defesa de metal/.test(folha.innerText)&&!!folha.querySelector('[data-v=\"pd:-1\"]')&&!!folha.querySelector('[data-v=\"pd:4\"]')"));g.evaluate("[...folha.querySelectorAll('h3')].find(h=>/^Despertar/.test(h.textContent)).scrollIntoView()");g.screenshot(path=f'/tmp/metal-{w if "w" in globals() else 0}.png');g.click('[data-v=x]');g.wait_for_timeout(80);g.evaluate("fecha();delete S.pd.fogo4;S.pd.fogo4=1;0")
        # moradores, chefe, pista, pergunta, dados
        def luta(i,lim=150):
            g.evaluate("i=>{S.m='eua';for(const c of S.time)c.hp=vidaMax(c);window.__fim=0;void conversa(GENTE.find(q=>q.id===i)).then(()=>window.__fim=1)}",i);t=time.time();gj=0
            while time.time()-t<lim and not g.evaluate("window.__fim===1"):
                if g.evaluate("!!document.querySelector('[data-gj]')"):gj+=1;g.evaluate("i=>document.querySelectorAll('[data-gj]')[i].click()",gj%4)
                elif g.evaluate("!!folha.querySelector('.tres')&&!folha.hidden"):visto.add('dados');g.click('[data-v="1"]')
                else:
                    g.evaluate("()=>{if(BAT&&modo==='luta'){for(const l of BAT.times[0])if(l.c.hp>0)l.c.hp=vidaMax(l.c);if(BAT.rodada>(BICHOS[BAT.times[1][0].c.id].chefe?6:3))for(const l of BAT.times[1])l.c.hp=Math.min(1,l.c.hp)}}");g.evaluate(AUTO)
                    x=g.evaluate("[!!document.querySelector('.fone'),folha.innerText.slice(0,60),BAT?.op.forca||0]")
                    if x[0]:visto.add('fone')
                    if x[1].startswith('Quem leu'):visto.add('quiz')
                    if x[2]:visto.add('forca')
                g.wait_for_timeout(12)
            visto.add(f'gj{min(gj,2)}');return g.evaluate("window.__fim===1")
        for i in('hank','donna','billy'):visto=set();ok(f'{n}: {i}, luta até o fim',luta(i) and g.evaluate("i=>!!S.f[i]",i));ok(f'{n}: {i} com força do mundo','forca' in visto)
        visto=set();ok(f'{n}: Donão, luta até o fim',luta('gorjetao1',240) and g.evaluate("!!S.f.gorjetao1&&S.len.sphone===1&&S.eq.includes('sphone')"),g.evaluate("cmd.innerText.slice(0,80)+'|'+folha.innerText.slice(0,80)"));ok(f'{n}: pediu tarifa, fez a pergunta, e os dados ficam para a viagem',('gj1' in visto or 'gj2' in visto) and 'quiz' in visto and 'dados' not in visto,visto)
        ok(f'{n}: item smart aparece, os do Brasil não',g.evaluate("visual().join()==='sphone'"));g.evaluate("juntaPedra('terra5')");ok(f'{n}: três lapidados viram IA',g.evaluate("S.pd.terra6===1&&nomePedra('terra',6)==='IA TIJOLO'"))
        ok(f'{n}: Pássaro-Trovão aparece',g.evaluate("aVista(GENTE.find(q=>q.id==='trovao1'))"))
        # cartas: baralho, regra de uma lendária, código, melhor baralho
        r=g.evaluate("(()=>{const c=S.time[0],t=BICHOS[c.id].t;S.ct={[t+'1']:9,[t+'2']:2,[t+'3']:3,agua1:1};delete c.ct;enche(c);const a=c.ct.join(),b=poeCarta(c,t+'1');tiraC(c,0);const d=poeCarta(c,'agua1'),e=JSON.stringify(leCodigo(geraCodigo(S)).time[0].ct)===JSON.stringify(c.ct);salva();return[a===[t+'3',t+'2',t+'2',t+'1',t+'1'].join(),b,d===(t==='agua'),e,JSON.stringify(carrega().ct)===JSON.stringify(S.ct),S.ct[t+'3']]})()");ok(f'{n}: baralho de 5, uma lendária só, e vai no código',r==[True,False,True,True,True,3],r)
        g.evaluate("S.sc=9;void mostraCarta(achaCarta(novo('copo3',66)))");g.wait_for_timeout(150);ok(f'{n}: carta nova aparece','Carta nova' in g.evaluate("folha.innerText"));g.screenshot(path=f'/tmp/eu-carta-{w}.png');g.click('[data-v=k]');g.wait_for_timeout(60);g.evaluate("void ficha(S.time,0)");g.wait_for_timeout(150);ok(f'{n}: baralho na ficha',g.evaluate("folha.querySelectorAll('.baralho>*').length===5"));g.evaluate("folha.querySelector('.baralho').scrollIntoView()");g.screenshot(path=f'/tmp/eu-baralho-{w}.png');g.click('[data-v=x]');g.evaluate("fecha()")
        # Smart Phone na luta
        g.evaluate("S.vit=40;void lutar({foes:[reforca(novo('copo3',66),3)],tam:1,selvagem:1,bioma:'eua'})");t=time.time()
        while time.time()-t<40 and not g.evaluate("!!document.querySelector('.bvid')"):g.evaluate("document.querySelector('.dfs button')?.click()");g.wait_for_timeout(30)
        ok(f'{n}: botão do Smart Phone',g.evaluate("!!document.querySelector('.bvid')"));ok(f'{n}: botões da luta cabem',g.evaluate("[...cmd.querySelectorAll('button')].every(b=>b.getBoundingClientRect().bottom<=innerHeight+1)"),g.evaluate("[innerHeight,Math.max(...[...cmd.querySelectorAll('button')].map(b=>b.getBoundingClientRect().bottom))]"));g.screenshot(path=f'/tmp/eu-luta-{w}.png');v=g.evaluate("BAT.times[1][0].c.hp");g.evaluate("$('.bvid').click()");g.wait_for_timeout(60);g.evaluate("cmd.querySelector('.op button').click()");t=time.time()
        while time.time()-t<20 and not g.evaluate("BAT?.video&&!!document.querySelector('.gp')&&!document.querySelector('.fone')"):g.wait_for_timeout(30)
        ok(f'{n}: atacou por vídeo e a vez continua',g.evaluate("v=>BAT.times[1][0].c.hp<v&&!document.querySelector('.bvid')&&BAT.campo[0].length===1",v));g.evaluate("for(const l of BAT.times[1])l.c.hp=1;0");ate(g,60)
        # dados: conta certa, salva antes da animação, nunca negativo
        r=g.evaluate("""(()=>{const e=[];for(const br of[false,true])for(let i=0;i<4000;i++){let n=Math.random()*99999|0;for(const[,f,s,,p]of DADOS3(br)){const q=rola(f),d=contaDado(n,s,q,p);if(d<0||d>99999||!Number.isInteger(d))e.push([n,q,d]);if(s>0?d<n:d>n)e.push(['sinal',n,q,d]);n=d}}return[e.length,contaDado(1000,1,7,10),contaDado(1700,-1,10,1),contaDado(1000,-1,5,1),contaDado(1000,1,10,5),contaDado(1000,-1,10,5),contaDado(1000,-1,5,5),...[false,true].map(b=>DADOS3(b).map(d=>d[1]*d[4]).join())]})()""");ok(f'{n}: conta dos três dados',r==[0,1700,1530,950,1500,500,750,'100,10,5','50,50,25'],r)
        g.evaluate("S.din=3000;VEL=1;void tresDados()");g.wait_for_timeout(120);g.click('[data-v="2"]');g.wait_for_timeout(150);d=g.evaluate("S.din");ok(f'{n}: metade fica guardada e já está salvo',d>=1500 and g.evaluate("carrega().din")==d,d);ok(f'{n}: saldo cabe na tela',g.evaluate("folha.querySelector('.sal').scrollWidth<=innerWidth-20"));g.wait_for_selector('.esc [data-v=k]',timeout=40000);ok(f'{n}: saldo final certo',g.evaluate("folha.querySelector('.sal').textContent===brl(S.din)"));g.screenshot(path=f'/tmp/eu-dados-{w}.png');g.click('[data-v=k]');g.evaluate("fecha();VEL=.01;0")
        # volta
        g.evaluate("S.din=2000;S.y=21;void chegou()");segue(g,"!!folha.querySelector('.dest')");g.click('[data-v=x]');g.wait_for_timeout(100);ok(f'{n}: pode desistir de voltar',g.evaluate("S.m==='eua'&&S.y===20&&!ocupado&&S.din===2000"));g.evaluate("S.y=21;void chegou()");t=time.time()
        while time.time()-t<25 and not g.evaluate("!folha.hidden&&!!folha.querySelector('.tres')"):g.evaluate(VOA,'brasil');g.wait_for_timeout(25)
        ok(f'{n}: na chegada ao Brasil, os dados do Brasil',g.evaluate("S.m==='brasilia'&&/50%[^]*−50%[^]*−25%/.test(folha.querySelector('.tres').innerText)"),g.evaluate("folha.innerText"));ok(f'{n}: voltou a Brasília, em reais',voa('brasil',"S.m==='brasilia'&&S.y===1&&!ocupado&&S.din===1900&&brl(S.din)==='BRL 1.900'"),g.evaluate("[S.m,S.x,S.y,S.din]"))
        g.evaluate("void menu('album')");g.wait_for_timeout(200);ok(f'{n}: álbum do Brasil continua com 107',g.evaluate("ALBUM.length===107&&folha.innerText.includes('Curumim x o Mundo')"));g.click('[data-v=x]');g.context.close()
except Exception as e:ok('teste foi até o fim',False,str(e)[:600])
finally:fim()
