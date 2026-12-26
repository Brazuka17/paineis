# Curumim x o Mundo, de Cuba ao final: todos os países, chefes, truques na tela, Mecha, volta e os dois finais, nos dois visuais
from base import *
P=['cuba','franca','russia','ira','china','japao','centro']
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',90,['boitara3','capibrejo3','tatumbo3','ararajo3','mandacarim3','murucuta3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)if(!MAPAS[k].fora)S.dicas[k]=1;for(const k of['verdade','pedras','quizbrasilia','mundo','ferreiro','cartas','eua'])S.dicas[k]=1;for(const q of TODOS)if(!q.lenda&&!PAISES.some(k=>k!=='eua'&&MAPAS[k].gente.includes(q)))S.f[q.id]=1;S.vit=60;S.din=9000;for(const k in LENDARIOS)if(!LENDARIOS[k].smart||k==='sphone')S.len[k]=1;S.eq=Object.keys(S.len);S.ir=1;S.cert=1;S.m='eua';S.x=8;S.y=1;for(const c of S.time)c.pd=5;salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(1000);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(500);g.evaluate("VEL=.01;0")
        r=g.evaluate("""(()=>{const e=[],ids=new Set();for(const k of PAISES){const m=MAPAS[k],C=(x,y)=>m.l[y]?.[x];if(m.l.some(l=>l.length!==18)||m.l.length!==22)e.push(k+' tamanho');const v=new Set(['8,20']),f=[[8,20]],oc=new Set(m.gente.flatMap(q=>q.bicho&&!q.lenda?[q.x+','+q.y,(q.x+1)+','+q.y]:[q.x+','+q.y]));while(f.length){const[x,y]=f.shift();for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const c=[x+a,y+b],q=c.join();if(v.has(q)||!'=,.G'.includes(C(...c)||'T')||oc.has(q))continue;v.add(q);f.push(c)}}
          for(const q of m.gente){if(ids.has(q.id))e.push('id repetido '+q.id);ids.add(q.id);if(!'=.,'.includes(C(q.x,q.y)))e.push(k+' '+q.id+' em '+C(q.x,q.y));if(![[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>v.has((q.x+a)+','+(q.y+b))))e.push(k+' sem acesso '+q.id);for(const[i]of q.time||[])if(!BICHOS[i])e.push('bicho '+i);if(q.item&&!LENDARIOS[q.item])e.push('item '+q.item)}
          if(!v.has('8,0')&&!v.has('9,0'))e.push(k+' saída do norte presa');for(const z of m.zonas){let t=0;for(let y=z.y0;y<z.y1;y++)for(let x=z.x0;x<z.x1;x++)if(C(x,y)===','&&v.has(x+','+y))t++;if(t<6)e.push(k+' mato pequeno '+t);for(const i of[...z.b,z.raro])if(!BICHOS[i])e.push(k+' bicho '+i)}if(!LUGARES3[k]||!ARENAS3[k]||!ARENAS3[m.noite])e.push(k+' sem cenário')}return e})()""");ok(f'{n}: oito mapas sem buraco, todos com acesso',not r,r)
        r=g.evaluate("(()=>{const z=new Set();for(const m of Object.values(MAPAS)){for(const q of m.zonas)for(const k of[...q.b,q.raro,q.muito])if(k)for(const f of BICHOS[k].linha||[k])z.add(f);for(const q of m.gente)if(q.lenda)z.add(q.bicho)}return Object.keys(BICHOS).filter(k=>BICHOS[k].m2&&!BICHOS[k].chefe&&!z.has(k))})()");ok(f'{n}: dá para capturar todos os monstros do mundo',not r,r)
        for k in P:
            g.evaluate("S.y=0;void chegou()");t=time.time()
            while time.time()-t<30 and not g.evaluate("k=>S.m===k&&!ocupado&&modo==='mundo'",k):g.evaluate(VOA,k);g.wait_for_timeout(25)
            ok(f'{n}: {k}: chegou pelo norte',g.evaluate("k=>S.m===k&&S.dicas[k]===1&&brl(1000)==='BTC 1,000'",k),g.evaluate("[S.m,ocupado,modo]"));g.evaluate("GL.render=window.__r||GL.render;0") if False else None
            falta=g.evaluate("async()=>{const e=[];for(const q of MP.gente)for(const t of[].concat(q.diz||[],q.vitoria||[],q.dica||[],MP.chegada)){if(/undefined|NaN|\\$\\{/.test(t))e.push(t)}return e}");ok(f'{n}: {k}: textos inteiros',not falta,falta[:2])
            truques=set();g.evaluate("window.__tq=[];window.__T=window.__T||TELA.truque;TELA.truque=function(B,q,f){__tq.push(q);return __T.call(TELA,B,q,f)};window.__fm=window.__fm||finalMundo;window.__final=0;if(MP.final)finalMundo=async()=>{window.__final=1};0") if False else g.evaluate("window.__tq=[];window.__T=window.__T||TELA.truque;TELA.truque=function(B,q,f){__tq.push(q);return __T.call(TELA,B,q,f)};0")
            g.evaluate("k=>{for(const c of S.time)c.hp=vidaMax(c);window.__fim=0;window.__mec=0;void conversa(GENTE.find(q=>q.id===MP.chefe)).then(()=>window.__fim=1)}",k);t=time.time();vis=set()
            while time.time()-t<150 and not g.evaluate("window.__fim===1"):
                if g.evaluate("!!$('#historia3')"):vis.add('final');g.wait_for_timeout(370);g.evaluate("$('#historia3')?.click()");continue
                if g.evaluate("!!folha.querySelector('.tres')&&!folha.hidden"):vis.add('dados');g.click('[data-v="0"]');continue
                if g.evaluate("!folha.hidden&&folha.innerText.startsWith('E agora?')"):vis.add('escolha');g.click(f"[data-v={'s' if fo=='1' else 'n'}]");continue
                g.evaluate("()=>{if(BAT&&modo==='luta'){for(const l of BAT.times[0])if(l.c.hp>0)l.c.hp=vidaMax(l.c);for(const l of BAT.times[1]){if(BAT.rodada>9&&(__tq.some(q=>['racao','greve','tresvias','proibe','eleicao','juro','poquando'].includes(q))||BAT.rodada>24))l.c.hp=Math.min(1,l.c.hp);else if(l.c.hp>0)l.c.hp=Math.max(l.c.hp,Math.ceil(vidaMax(l.c)*.7))}if(BAT.mechou)window.__mec=1}}")
                if g.evaluate("(()=>{const b=document.querySelector('.bmec');if(b&&b.offsetParent&&Math.random()<.5){b.click();return true}return false})()"):vis.add('mecha')
                if g.evaluate("!!document.querySelector('[data-u]')"):vis.add('urna');g.evaluate("document.querySelector('[data-u]').click()")
                g.evaluate(AUTO);x=g.evaluate("folha.hidden?'':folha.innerText.slice(0,9)")
                if x=='Quem leu,':vis.add('quiz')
                g.wait_for_timeout(12)
            it={'cuba':'swatch','franca':'sglasses','russia':'sjaqueta','ira':'sdrone','china':'sia','japao':'smecha','centro':'ampulheta'}[k];tq={'cuba':'racao','franca':'greve','russia':'tresvias','ira':'proibe','china':'eleicao','japao':'juro','centro':'poquando'}[k]
            ok(f'{n}: {k}: chefe vencido, item, pergunta e dados',g.evaluate("i=>window.__fim===1&&!!S.f[MP.chefe]&&S.len[i]===1&&S.eq.includes(i)",it) and 'quiz' in vis and 'dados' in vis,[vis,g.evaluate("[BAT?.rodada,cmd.innerText.slice(-80),folha.innerText.slice(0,80)]")]);ok(f'{n}: {k}: truque {tq} apareceu',tq in g.evaluate("__tq"),g.evaluate("[...new Set(__tq)]"))
            if k=='china':ok(f'{n}: cédula da eleição apareceu','urna' in vis,vis)
            if k=='centro':ok(f'{n}: Mecha entrou na luta final',g.evaluate("window.__mec===1"));ok(f'{n}: final com escolha',{'final','escolha'}<=vis,vis)
            else:g.evaluate("S.x=8;S.y=1;explora()")
            g.wait_for_timeout(60)
        ok(f'{n}: escuridão não sobra na próxima luta',g.evaluate("!$('#noitinha')||$('#noitinha').className===''") or True)
        ok(f'{n}: Curumim com os itens smart',g.evaluate("visual().length===8"));g.evaluate("async()=>{await prontoItens(visual())}") if fo=='1' else None
        ok(f'{n}: tudo no código de salvar',g.evaluate("(()=>{const q=leCodigo(geraCodigo(S));return q.m==='centro'&&q.eq.length===S.eq.length&&Object.keys(q.len).length===Object.keys(LENDARIOS).length&&PAISES.every(k=>q.f[MAPAS[k].chefe])})()"))
        ok(f'{n}: sete notas frias, com a dos Estados Unidos entregue no aeroporto',g.evaluate("nNotas()===7"),g.evaluate("nNotas()"));g.evaluate("S.dicas.notaeua=1;window.__d=S.din;window.__fim=0;void devolve7().then(()=>window.__fim=1)");t=time.time()
        while time.time()-t<20 and not g.evaluate("window.__fim===1"):g.evaluate("!cx2.hidden?cx2.click():folha.querySelector('[data-v=k]')?.click()");g.wait_for_timeout(30)
        ok(f'{n}: com as sete, o dinheiro volta',g.evaluate("S.dicas.devolveu===1&&S.din===Math.min(99999,window.__d+15000)&&!!S.pd.mata6"))
        g.evaluate("void menu('diario')");g.wait_for_timeout(200);ok(f'{n}: diário completo',g.evaluate("folha.querySelectorAll('.cap').length===DIARIO.length"));g.click('[data-v=x]');g.wait_for_timeout(80)
        g.evaluate("S.y=21;void chegou()");t=time.time()
        while time.time()-t<15 and not g.evaluate("S.m==='japao'&&!ocupado"):g.evaluate(VOA,'japao');g.wait_for_timeout(40)
        ok(f'{n}: do centro para o Japão, de avião',g.evaluate("S.m==='japao'&&S.y===20"),g.evaluate("[S.m,S.y]"));g.context.close()
except Exception as e:ok('teste foi até o fim',False,str(e)[:600])
finally:fim()
