# prévia dos gráficos novos, itens no corpo e a moeda do PIX, nos dois visuais
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p)
    for novo in(0,1):
        n='novo' if novo else 'pixels';g=pag(b,'Rafa',20,['boitara3','capibrejo','brasito','tatumbo3']);g.evaluate("n=>{for(const k in LENDARIOS)S.len[k]=1;for(const g of TODOS)if(g.item)S.f[g.id]=1;for(const k in MAPAS)S.dicas[k]=1;S.dicas.verdade=1;S.itens.pix=90;salva();localStorage.setItem('encantaria-fofo',n)}",str(novo))
        g.reload();g.wait_for_timeout(500)
        if novo:ok('gráficos novos carregam',g.evaluate("FOFO_PRONTO"))
        else:ok('sem a prévia nada muda',g.evaluate("!window.FOFO_ON&&!window.FOFO_PRONTO"))
        g.click('#cont');g.wait_for_timeout(500)
        for m in g.evaluate("Object.keys(MAPAS)"):
            g.evaluate("m=>{S.m=m;S.x=5;S.y=19;ANDA.t=1;brilhos=[];explora()}",m);g.wait_for_timeout(700);ok(f'{n}: mapa {m}',g.evaluate("MU.gente.size===GENTE.length&&modo==='mundo'"))
        vis=lambda:g.evaluate("(()=>{const m=MU.eu.children.find(q=>q.visible&&q.material?.map);return m.geometry.uuid+(m.material.map.image.uid??=Math.random())})()")
        nada=None;vs=set()
        for k in [None]+g.evaluate("Object.keys(LENDARIOS)"):
            g.evaluate("async k=>{S.eq=k;await window.prontoItens?.(visual())}",k);g.wait_for_timeout(700);v=vis();nada=nada or v;vs.add(v)
        ok(f'{n}: cada item muda o Curumim',len(vs)==1+g.evaluate("Object.keys(LENDARIOS).length"));g.evaluate("S.eq=null;0");t=time.time()
        while time.time()-t<8 and vis()!=nada:g.wait_for_timeout(200)
        ok(f'{n}: guardar o item tira do Curumim',vis()==nada)
        g.evaluate("GL.render=()=>{};0")
        ok(f'{n}: toda criatura tem imagem e modelo',g.evaluate("Object.keys(BICHOS).every(i=>sprite(i).url.startsWith('data:image')&&sprite(i).durl&&bicho3d(i,true)&&bicho3d(i,false)&&miniBicho(i,true))"))
        if novo:r=g.evaluate('FOFO_TODAS()');ok('todas as criaturas desenhadas, de frente e de costas',not r,r)
        for t in['time','mochila','album','ajustes']:g.evaluate("t=>void menu(t)",t);g.wait_for_timeout(200);g.click('[data-v=x]');g.wait_for_timeout(100)
        for aceita in(1,0):
            g.evaluate("a=>{VEL=.05;achaPedra=()=>null;S.dicas.pedras=1;const c=novo('jaguareu',18);c.hp=1;BICHOS.jaguareu.cd=a?-99:99;window.__m=0;for(const k of['encanta','encantou','recusou']){const o=TELA['_'+k]||(TELA['_'+k]=TELA[k]);TELA[k]=function(...q){window.__m+={encanta:1,encantou:10,recusou:100}[k];return o.apply(this,q)}}void lutar({foes:[c],selvagem:true,bioma:'dia'})}",aceita);t=time.time()
            while time.time()-t<30 and not g.query_selector('.pixon'):g.evaluate('()=>{if(BAT)BAT.leve=true}');g.evaluate('()=>document.querySelector(".gp button")?0:('+BOT+')()');g.wait_for_timeout(40)
            f=False
            for i in range(6):
                g.wait_for_selector('.pixon',timeout=30000);g.click('[data-a=enc]');g.click('.op button');t=time.time()
                while time.time()-t<30:
                    m=g.evaluate("__m")
                    if m>=10:break
                    g.wait_for_timeout(40)
                f=(m//10%10 if aceita else m//100)>0
                if f:break
                # 20 natural captura até no "impossível": sai desta luta e começa outra igual
                if not aceita and m//10%10:ate(g);g.evaluate("()=>{const c=novo('jaguareu',18);c.hp=1;window.__m=0;void lutar({foes:[c],selvagem:true,bioma:'dia'})}")
                t=time.time()
                while time.time()-t<30 and not g.query_selector('.pixon'):g.evaluate('()=>{if(BAT)BAT.leve=true}');g.evaluate('()=>document.querySelector(".gp button")?0:('+BOT+')()');g.wait_for_timeout(40)
            g.wait_for_timeout(700);ok(f"{n}: PIX {'aceito' if aceita else 'recusado'}",f and g.evaluate("!cenaLuta(LU.b).c.children.some(o=>o.mats)&&LU.foco===null"),m)
            if not aceita:ok(f'{n}: criatura volta inteira',g.evaluate("[...LU.atores.values()].every(a=>Math.abs(a.esc-1)<.01&&Math.abs(a.dy)<.5)"))
            ate(g)
        ok(f'{n}: garapa cura 80%',g.evaluate("(()=>{const c=novo('boitara3',30);return curaGarapa(c)===Math.ceil(vidaMax(c)*.8)})()"));g.close()
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400]);import traceback;print(traceback.format_exc()[-500:]);print(g.evaluate("[modo,folha.innerText.slice(0,150),cmd.innerText.slice(0,300)]"))
fim()
