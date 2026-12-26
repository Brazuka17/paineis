# doleiro, chefes que voltam, Imposto de Renda, secretários e a porta para o segundo jogo
from base import *
FORCA="""()=>{if(BAT&&modo==='luta'){for(const l of BAT.times[1])if(BAT.rodada>=2)l.c.hp=Math.min(l.c.hp,Math.ceil(vidaMax(l.c)*(BAT.op.ate?.52:.02)));for(const l of BAT.times[0])if(l.c.hp>0)l.c.hp=vidaMax(l.c)}}"""
def vai(g,lim=120,forca=True,visto=None):
    t=time.time();k=0
    while time.time()-t<lim:
        if g.evaluate("document.body.innerText.includes('${')"):ok('texto sem código à mostra',False,g.evaluate("folha.innerText.slice(0,300)"));return False
        if g.evaluate("!!$('#historia3')"):
            k=0
            if visto is not None:visto.add(g.evaluate("$('#historia3 p').innerText"))
            g.wait_for_timeout(380);g.evaluate("$('#historia3')?.click()");continue
        if visto is not None and g.evaluate("!!BAT?.op.inverte&&!!document.querySelector('.dd .ct')?.innerText.includes('21 − dado')"):visto.add('INVERTE')
        if visto is not None and (fz:=g.evaluate("BAT?.campo[0][0]?.fus?BICHOS[BAT.campo[0][0].c.id].n:''")):visto.add('FUSAO '+fz)
        if forca:g.evaluate(FORCA)
        s=g.evaluate(AUTO);k=k+1 if s=='livre' else 0
        if k>14:return True
        g.wait_for_timeout(14)
    print('TRAVOU',g.evaluate("cmd.innerText+'|'+folha.innerText.slice(0,200)+'|'+cx2.innerText"));return False
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',62,['boitara3','capibrejo3','tatumbo3','ararajo3','mandacarim3','bodim3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras','quizbrasilia','ficcao'])S.dicas[k]=1;for(const q of TODOS)if(!q.lenda)S.f[q.id]=1;for(const k in LENDARIOS)S.len[k]=1;S.eq=Object.keys(LENDARIOS);S.vit=20;S.m='brasilia';S.x=8;S.y=12;salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(900);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(500);g.evaluate("VEL=.01;0")
        r=g.evaluate("Object.keys(MAPAS).filter(k=>{const q=MAPAS[k].gente.filter(z=>z.doleiro);return q.length!==1})");ok(f'{n}: um doleiro em cada bioma',not r,r);ok(f'{n}: quem cuida do dado ao contrário está à esquerda do palácio',g.evaluate("GENTE.find(q=>q.id==='regra').x")==11)
        # doleiro: câmbio com taxa, chefe de volta, prêmio e código
        g.evaluate("S.m='clareira';S.x=5;S.y=19;S.din=699;S.usd=0;S.dicas.doleiro=1;explora();void conversa(GENTE.find(q=>q.doleiro))");g.wait_for_timeout(200);ok(f'{n}: doleiro, sem dinheiro não faz nada',g.evaluate("[...folha.querySelectorAll('[data-v]')].filter(b=>b.dataset.v!=='x').every(b=>b.disabled)"));g.click('[data-v=x]');g.wait_for_timeout(100)
        g.evaluate("S.din=1500;void conversa(GENTE.find(q=>q.doleiro))");g.wait_for_timeout(200);g.click('[data-v=t100]');g.wait_for_timeout(200);ok(f'{n}: 100 dólares custam 700 reais',g.evaluate("S.din===800&&S.usd===100"));g.click('[data-v=cchefe]');g.wait_for_timeout(200);vai(g);ok(f'{n}: o chefe volta para o lugar dele, e o caminho continua aberto',g.evaluate("(()=>{const c=GENTE.find(q=>q.id==='chefe'),z=[carrega(),leCodigo(geraCodigo(S))];return S.usd===0&&S.din===800&&aVista(c)&&S.f.chefe&&aberta(MP,0)&&z.every(q=>q.bv.chefe&&q.usd===0)})()"))
        px=g.evaluate("JSON.stringify([S.itens,S.pd])");g.evaluate("void conversa(GENTE.find(q=>q.id==='chefe'))");vai(g);ok(f'{n}: vencer de novo dá presente, e ele vai embora',g.evaluate("px=>!S.bv.chefe&&!aVista(GENTE.find(q=>q.id==='chefe'))&&JSON.stringify([S.itens,S.pd])!==px",px))
        g.evaluate("S.din=700;S.usd=0;void conversa(GENTE.find(q=>q.doleiro))");g.wait_for_timeout(200);g.click('[data-v=cchefe]');g.wait_for_timeout(200);vai(g);ok(f'{n}: troca na hora e traz o chefe com 700 reais',g.evaluate("S.din===0&&S.usd===0&&!!S.bv.chefe"));g.evaluate("S.bv={};0")
        # saída para o segundo jogo: Imposto de Renda de 30%, uma vez só
        g.evaluate("for(const k of PAISES)delete S.f[MAPAS[k].chefe];S.m='brasilia';S.x=8;S.y=1;S.din=1000;S.usd=10;ANDA.t=1;ANDA.dir=1;explora();S.y=0;void chegou()");t=time.time()
        while time.time()-t<20 and not g.evaluate("!!folha.querySelector('[data-v=n]')"):g.evaluate("cx2.hidden?!folha.hidden&&folha.querySelector('[data-v=k],[data-v=r0]')?.click():cx2.click()");g.wait_for_timeout(30)
        ok(f'{n}: guichê do Imposto de Renda','BRL 300 e USD 3' in g.evaluate("folha.innerText"));g.screenshot(path=f'/tmp/ir-{w}.png');g.click('[data-v=n]');g.wait_for_timeout(100);vai(g);ok(f'{n}: sem pagar não sai',g.evaluate("!S.ir&&S.din===1000&&S.y===1&&modo==='mundo'"))
        g.evaluate("S.y=0;void chegou()");g.wait_for_selector('[data-v=s]');g.click('[data-v=s]');t=time.time()
        while time.time()-t<20 and not g.evaluate("!!folha.querySelector('[data-v=mapa]')"):g.evaluate("cx2.hidden?!folha.hidden&&folha.querySelector('[data-v=k],[data-v=r0]')?.click():cx2.click()");g.wait_for_timeout(30)
        ok(f'{n}: pagou 30% e a porta abriu',g.evaluate("S.ir===1&&S.din===700&&S.usd===7&&[carrega(),leCodigo(geraCodigo(S))].every(q=>q.ir===1&&q.usd===7)"));ok(f'{n}: sete países e o centro do mundo',g.evaluate("folha.querySelectorAll('.dest>*').length")==9);g.click('[data-v=mapa]');v=set();t=time.time()
        while time.time()-t<20 and not g.evaluate("!!folha.querySelector('[data-v=mapa]')&&!folha.hidden"):g.wait_for_timeout(400);g.evaluate("$('#historia3')?.click()")
        g.click('[data-v=x]');g.wait_for_timeout(200)
        def ate_botao(q):
            t=time.time()
            while time.time()-t<20 and not g.evaluate("q=>!folha.hidden&&!!folha.querySelector(q)",q):g.evaluate("cx2.hidden?!folha.hidden&&folha.querySelector('[data-v=k],[data-v=r0]')?.click():cx2.click()");g.wait_for_timeout(30)
        def embarca():ate_botao('.dest');g.click('.dest [data-v="ir:eua"]');g.click('[data-v=vai]');ate_botao('[data-v=s]')
        g.evaluate("S.din=60;S.y=0;void chegou()");embarca();ok(f'{n}: a secretária cobra primeiro','Dona Soluço' in g.evaluate("folha.innerText"));g.screenshot(path=f'/tmp/sec-{w}.png');g.click('[data-v=s]');ate_botao('[data-v=s]');ok(f'{n}: pagou um, e falta dinheiro para o outro',g.evaluate("S.din===10&&folha.innerText.includes('Berrinho')&&folha.querySelector('[data-v=s]').disabled"));g.screenshot(path=f'/tmp/sec2-{w}.png');g.click('[data-v=n]');g.wait_for_timeout(100);vai(g);ok(f'{n}: sem pagar, fica em Brasília',g.evaluate("S.m==='brasilia'&&S.y===1&&!ocupado"))
        g.evaluate("S.din=700;S.y=0;void chegou()");ate_botao('.dest');g.click('[data-v=fim]');ok(f'{n}: rever o final, sem cobrar de novo',vai(g) and g.evaluate("S.y===1&&!ocupado&&S.din===700"))
        g.context.close()
    b.close()
except Exception as e:
  import traceback;print(traceback.format_exc()[-900:]);ok('teste chegou ao fim',False,str(e)[:400])
fim()
