# v42: animação ao refinar e trocar (salva antes, pula com toque, não trava com movimento reduzido) e modo Pesadelo nos Ajustes
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((360,640,'0'),(390,664,'1')):
        n=f'{w}x{h}';g=pag(b,'Rafa',40,['boitara3','redemunho3','tatumbo3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras','ficha','golpes','insp','leve','pix','alvo','combo','defesa','lenda','ferreiro','start'])S.dicas[k]=1;for(const c of S.time)c.pd=3;S.f.gorjetao1=1;localStorage.setItem('encantaria-fofo',fo);salva();location.reload()}",fo)
        g.wait_for_timeout(1500);g.wait_for_function("typeof capa==='function'&&modo==='capa'&&!!$('#cont')");g.click('#cont');g.wait_for_timeout(900);g.evaluate("VEL=1;0")
        disco="JSON.parse(localStorage.getItem('encantaria-v1')).pd"
        for k,nv,nome in(('fogo1','fogo2','pedra'),('mata5','mata6','ia')):
            g.evaluate("k=>{S.pd={[k]:3};salva();void menu('mochila')}",k);g.wait_for_timeout(250);g.click(f'[data-v="pdr:{k}"]');g.wait_for_timeout(120)
            ok(f'{n}: {nome}: já salvou antes da animação',g.evaluate(f"(d=>d['{nv}']===1&&!d['{k}'])({disco})"));ok(f'{n}: {nome}: 3 pedras girando',g.evaluate("document.querySelectorAll('.refi .rfo img').length")==3)
            for i in range(9):g.screenshot(path=f'/tmp/rf-{nome}-{w}-{i}.png');g.wait_for_timeout(130)
            g.wait_for_timeout(200);ok(f'{n}: {nome}: mostra o nome novo',g.evaluate("k=>{const e=$('.refi.fim p');return !!e&&e.innerText.includes(nomePedra(...partesP(k)))}",nv));g.screenshot(path=f'/tmp/rf-{nome}-{w}-9.png')
            ok(f'{n}: {nome}: cabe na tela',g.evaluate("(()=>{const r=$('.refi p').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"))
            g.wait_for_timeout(3200);ok(f'{n}: {nome}: some sozinha e volta para a mochila',g.evaluate("!$('.refi')&&!folha.hidden"));g.evaluate("$('[data-v=x]')?.click()");g.wait_for_timeout(250)
        # toque pula, e dois toques no botão não refinam duas vezes
        g.evaluate("S.pd={agua1:6};salva();void menu('mochila')");g.wait_for_timeout(250);g.evaluate("(()=>{const e=folha.querySelector('[data-v=\"pdr:agua1\"]');e.click();e.click()})()");g.wait_for_timeout(200)
        ok(f'{n}: toque duplo refina uma vez só',g.evaluate("S.pd.agua1===3&&S.pd.agua2===1"),g.evaluate("JSON.stringify(S.pd)"));g.mouse.click(w/2,h/2);g.wait_for_timeout(250);ok(f'{n}: toque pula',g.evaluate("!$('.refi')"));g.evaluate("$('[data-v=x]')?.click()");g.wait_for_timeout(200)
        # troca no Joe Bigorna
        g.evaluate("S.pd={fogo2:3};salva();void ferreiro()");g.wait_for_timeout(300);g.click('[data-v="fogo:2"]');g.wait_for_timeout(150);ok(f'{n}: Bigorna anima a troca',g.evaluate("!!$('.refi')"),g.evaluate("folha.innerText.slice(0,300)"));g.wait_for_timeout(1700);g.screenshot(path=f'/tmp/rf-troca-{w}.png');g.mouse.click(w/2,h/2);g.wait_for_timeout(250);ok(f'{n}: volta para a Bigorna',g.evaluate("!$('.refi')&&/Joe Bigorna/.test(folha.innerText)"));g.evaluate("$('[data-v=x]')?.click()");g.wait_for_timeout(200)
        # Pesadelo
        g.evaluate("void menu('ajustes')");g.wait_for_timeout(250);ok(f'{n}: dificuldade é a primeira dos Ajustes',g.evaluate("folha.querySelector('h3').innerText")=='Dificuldade');g.screenshot(path=f'/tmp/rf-aj-{w}.png');g.click('[data-v="dif:pesadelo"]');g.wait_for_timeout(250);ok(f'{n}: Pesadelo escolhido',g.evaluate("S.dif==='pesadelo'&&/Pesadelo \\(atual\\)/.test(folha.innerText)"));g.evaluate("$('[data-v=x]')?.click()");g.wait_for_timeout(200)
        ok(f'{n}: Pesadelo sobrevive ao código de salvar',g.evaluate("(async()=>{salva();const c=await geraCodigo(S),r=typeof leCodigo==='function'?await leCodigo(c):null;return r?r.dif:'sem leitor'})()") in('pesadelo','sem leitor'))
        ok(f'{n}: Pesadelo sobrevive a recarregar',g.evaluate("limpa(JSON.parse(localStorage.getItem('encantaria-v1'))).dif")=='pesadelo')
        g.evaluate("(()=>{S.time[0].hp=vidaMax(S.time[0]);const f=novo('jaguareu',40);f.g=['mordida'];void lutar({foes:[f],selvagem:true,bioma:'mata'})})()");t=time.time()
        while time.time()-t<40 and not g.evaluate("!!document.querySelector('.bdsp')&&!cmd.hidden"):g.evaluate("document.querySelector('.dfs button:not(:disabled)')?.click()");g.wait_for_timeout(150)
        ok(f'{n}: barra do Despertar com 5 pontos',g.evaluate("document.querySelectorAll('#hudA .dsp i, .hud .dsp i').length>=5&&/de 5/.test(document.querySelector('.bdsp').innerText)"),g.evaluate("document.querySelector('.bdsp')?.innerText"));ok(f'{n}: cartão não estoura',g.evaluate("[...document.querySelectorAll('.hud')].every(e=>e.scrollWidth<=e.clientWidth+2)"));g.screenshot(path=f'/tmp/rf-luta-{w}.png')
        g.context.close()
    # movimento reduzido: sem giro, só o resultado
    c=b.new_context(viewport={'width':360,'height':640},reduced_motion='reduce');g=c.new_page();g.goto(U);g.wait_for_timeout(1500);g.evaluate("VEL=1;void animaRefino('fogo',1,3,2,1)");g.wait_for_timeout(150);ok('movimento reduzido mostra direto',g.evaluate("!!$('.refi.fim.calma')"));g.wait_for_timeout(3000);ok('movimento reduzido fecha',g.evaluate("!$('.refi')"))
except Exception as e:ok('teste foi até o fim',False,str(e)[:600])
fim()
