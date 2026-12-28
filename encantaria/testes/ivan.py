# pedidos do Ivan (v41): troca gasta a vez, verdadeiro só na 3ª rodada, ordem na tela, já tem/novo, revanche sem o lendário, álbum, rapadura
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((360,640,'0'),(390,664,'1')):
        n=f'{w}x{h}';g=pag(b,'Rafa',40,['boitara3','redemunho3','tatumbo3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras','ficha','golpes','insp','leve','pix','alvo','combo','defesa','lenda'])S.dicas[k]=1;for(const c of S.time){c.pd=3;c.g=sabe(c).slice(-4)}S.dif='facil';localStorage.setItem('encantaria-fofo',fo);salva();location.reload()}",fo)
        g.wait_for_timeout(1500);g.wait_for_function("typeof capa==='function'&&modo==='capa'&&!!$('#cont')");g.click('#cont');g.wait_for_timeout(900);g.evaluate("VEL=.15;0")
        def vez():
            t=time.time()
            while time.time()-t<45 and not g.evaluate("!!document.querySelector('[data-a=troca]')&&!cmd.hidden"):g.evaluate("document.querySelector('.dfs button:not(:disabled)')?.click()");g.wait_for_timeout(120)
            g.wait_for_timeout(500)
        # selvagem que já está no álbum e outro que não
        g.evaluate("S.tem.jacarumbo=1;S.tem.guaralume=0;delete S.tem.pipoca;0")
        for i,tx in(('jacarumbo','Já no Álbum'),('pipoca','Novo!')):
            g.evaluate("i=>{const f=novo(i,45);f.g=['mordida'];window.__f=f;lutar({foes:[f],selvagem:true,bioma:'mata'}).then(()=>window.__fim=1)}",i);vez();ok(f'{n}: {i}: {tx}',tx in g.evaluate("$('#hudF').innerText"),g.evaluate("$('#hudF').innerText"));g.screenshot(path=f'/tmp/iv-{i}-{w}.png')
            if i=='jacarumbo':
                ok(f'{n}: verdadeiros começam carregando',g.evaluate("[...document.querySelectorAll('button.gv')].length>0&&[...document.querySelectorAll('button.gv')].every(e=>e.disabled&&/3ª rodada/.test(e.innerText))"),g.evaluate("cmd.innerText"))
                ok(f'{n}: ordem da rodada nos dois cartões',g.evaluate("[...document.querySelectorAll('.od')].map(e=>e.textContent).sort().join()")=='1º,2º')
                ok(f'{n}: cartão não estoura',g.evaluate("[...document.querySelectorAll('.hud')].every(e=>e.scrollWidth<=e.clientWidth+2)"))
                r=g.evaluate("BAT.rodada");g.click('[data-a=troca]');g.wait_for_timeout(200);ok(f'{n}: avisa que gasta a vez',g.evaluate("/gasta a vez/.test(cmd.innerText)"));g.click('.op button');g.wait_for_timeout(200);vez()
                ok(f'{n}: troca gastou a rodada',g.evaluate("r=>BAT.rodada===r+1&&BAT.campo[0][0].c.id!=='boitara3'",r),g.evaluate("[BAT.rodada,BAT.campo[0][0].c.id]"))
                # rapadura em quem está de pé
                g.evaluate("(()=>{const l=BAT.campo[0][0];S.itens.rapadura=2;l.cg=1;const k=l.c.g.find(k=>!GOLPES[k].v)||l.c.g[0];l.rec[k]=1;window.__k=k})()")
                g.click('[data-a=item]');g.wait_for_timeout(200);g.evaluate("[...cmd.querySelectorAll('.op button')].find(e=>/Rapadura/.test(e.innerText)).click()");g.wait_for_timeout(200);ok(f'{n}: rapadura serve para quem está de pé',g.evaluate("cmd.querySelectorAll('.op button').length")==1,g.evaluate("cmd.innerText"));cg=g.evaluate("BAT.campo[0][0].cg");g.click('.op button');g.wait_for_timeout(1500)
                ok(f'{n}: recarregou, somou carga e gastou uma',g.evaluate("cg=>{const l=BAT.campo[0][0];return !l.rec[__k]&&l.cg>=cg+1&&S.itens.rapadura===1}",cg),g.evaluate("[BAT.campo[0][0].cg,S.itens.rapadura,JSON.stringify(BAT.campo[0][0].rec)]"));vez()
                ok(f'{n}: na 3ª rodada o verdadeiro libera',g.evaluate("BAT.rodada>=3&&[...document.querySelectorAll('button.gv')].some(e=>!e.disabled)"),g.evaluate("[BAT.rodada,cmd.innerText]"))
            g.evaluate("window.__fim=0;for(const l of BAT.times[1])l.c.hp=1;0");t=time.time()
            while time.time()-t<60 and not g.evaluate("window.__fim"):g.evaluate('('+AUTO+')()') if not AUTO.strip().startswith('(') else g.evaluate(AUTO);g.wait_for_timeout(40)
            ok(f'{n}: a luta termina',g.evaluate("!!window.__fim"))
        # captura mostra o progresso do álbum
        g.evaluate("S.med=0;window.__fim=0;premia({foes:[novo('jaguareu',9)],selvagem:true},{fim:'venceu',pegos:[novo('jaguareu',9)],B:{juntos:new Map(),parts:new Set()}},[]).then(()=>window.__fim=1);0");g.wait_for_timeout(500);ok(f'{n}: captura mostra o álbum',g.evaluate("/Álbum: \\d+ de \\d+ monstros/.test(folha.innerText)"),g.evaluate("folha.innerText.slice(0,200)"));g.screenshot(path=f'/tmp/iv-album-{w}.png');g.evaluate("folha.querySelector('[data-v=k]')?.click()");g.wait_for_timeout(300)
        # revanche: chefe de volta esconde o lendário do bioma, em todos os biomas
        ok(f'{n}: revanche esconde o lendário',g.evaluate("(()=>{const e=[];for(const g of TODOS)if(g.lenda){S.f[g.depois]=1;delete S.tem[g.bicho];delete S.f[g.id];delete S.bv[g.depois];const a=aVista(g);S.bv[g.depois]=1;const b=aVista(g);delete S.bv[g.depois];if(!a||b)e.push(g.id)}return e.join()})()")=='')
        g.context.close()
except Exception as e:ok('teste foi até o fim',False,str(e)[:600])
fim()
