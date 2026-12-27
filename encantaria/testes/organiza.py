# time e refúgio, e vários itens lendários ao mesmo tempo, em dois tamanhos de tela e nos dois visuais
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',30,['boitara3','capibrejo','tatumbo3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;S.dicas.verdade=S.dicas.pedras=1;S.ref=['oncapintada','botinho','ararajo2','guaralume3','ipezim','pequinho3','tatuira','micodourado'].map((i,k)=>novo(i,12+k*3));S.time[0].pd=2;for(const k in LENDARIOS)S.len[k]=1;S.eq=['berrante'];salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(600);g.click('#cont');g.wait_for_timeout(600)
        ids=lambda:g.evaluate("[S.time.map(c=>c.id),S.ref.map(c=>c.id),carrega().time.map(c=>c.id)]")
        tot=g.evaluate("[...S.time,...S.ref].map(c=>c.u).sort().join()")
        def toca(nome,vaga=False):
            g.evaluate("n=>{const b=[...folha.querySelectorAll('.mc')].find(b=>n?b.querySelector('b')?.innerText===n:b.dataset.v==='vaga'&&!b.disabled);b.click()}",None if vaga else nome);g.wait_for_timeout(120)
        g.evaluate("void menu('time')");g.wait_for_timeout(200);g.screenshot(path=f'/tmp/org-{w}-0.png');g.click('[data-v=dupla]');g.wait_for_timeout(250);g.screenshot(path=f'/tmp/org-{w}-1.png')
        ok(f'{n}: nada estoura para o lado',g.evaluate("[...folha.querySelectorAll('*')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)"))
        toca('Capibrejo');g.screenshot(path=f'/tmp/org-{w}-2.png');toca('Boitatarã');t=ids();ok(f'{n}: troca a ordem do time',t[0]==['capibrejo','boitara3','tatumbo3'] and t[0]==t[2],t[0])
        toca('Onça-pintada');toca('Capibrejo');t=ids();ok(f'{n}: refúgio entra no lugar',t[0][0]=='oncapintada' and 'capibrejo' in t[1],t)
        toca('Guarassol');toca('',True);t=ids();ok(f'{n}: ocupa a vaga',len(t[0])==4 and t[0][3]=='guaralume3',t[0])
        toca('Ipezim');ok(f'{n}: time cheio avisa',g.is_disabled('[data-v=muda]'));toca('Ipezim')
        toca('Tatutorre');g.click('[data-v=muda]');g.wait_for_timeout(120);t=ids();ok(f'{n}: manda ao refúgio',len(t[0])==3 and 'tatumbo3' in t[1],t)
        g.click('[data-v="f:mata"]');g.wait_for_timeout(120);ok(f'{n}: filtro por elemento',g.evaluate("[...folha.querySelectorAll('.refu .tg')].every(e=>e.innerText==='Mata')&&folha.querySelectorAll('.refu .mc').length===3"));g.click('[data-v="f:"]');g.wait_for_timeout(120)
        g.click('[data-v="o:nome"]');g.wait_for_timeout(120);ok(f'{n}: ordem por nome',g.evaluate("(l=>l.join()===[...l].sort((a,b)=>a.localeCompare(b)).join())([...folha.querySelectorAll('.refu .mc b')].map(e=>e.innerText))"))
        toca('Boitatarã');g.click('[data-v=ficha]');g.wait_for_timeout(200);ok(f'{n}: ver a ficha e voltar',g.evaluate("!!folha.querySelector('.ats')&&!folha.querySelector('[data-v=mover]')"));g.click('[data-v=x]');g.wait_for_timeout(200);ok(f'{n}: volta para a mesma tela',g.evaluate("!!folha.querySelector('.vagas')"));toca('Boitatarã')
        # ninguém fica sem monstro de pé
        g.evaluate("S.time.forEach((c,i)=>c.hp=i?0:9);S.ref[0].hp=0;0");nm=g.evaluate("[BICHOS[S.time[0].id].n,BICHOS[S.ref[0].id].n].map(x=>x.replace(' (Lendário)',''))");toca(nm[0]);toca(nm[1]);ok(f'{n}: não deixa o time sem ninguém de pé',g.evaluate("S.time[0].hp===9&&folha.innerText.includes('pelo menos um')"))
        g.evaluate("for(const c of [...S.time,...S.ref])c.hp=vidaMax(c);0");ok(f'{n}: ninguém sumiu nem dobrou',g.evaluate("[...S.time,...S.ref].map(c=>c.u).sort().join()")==tot);g.click('[data-v=x]');g.wait_for_timeout(200)
        g.click('[data-v=t1]');g.wait_for_timeout(200);g.click('[data-v=mover]');g.wait_for_timeout(200);ok(f'{n}: mudar de lugar pela ficha já vem escolhido',g.evaluate("folha.querySelectorAll('.mc.on').length===1"));g.click('[data-v=x]');g.wait_for_timeout(200)
        # itens juntos
        g.click('[data-v="@mochila"]');g.wait_for_timeout(200);g.click('[data-v="len:maraca"]');g.wait_for_timeout(700);ok(f'{n}: dois itens juntos',g.evaluate("S.eq.join()==='maraca,berrante'&&folha.querySelectorAll('.len.on').length===2"))
        g.click('[data-v="len:*"]');g.wait_for_timeout(900);ok(f'{n}: equipar todos',g.evaluate("S.eq.length===Object.keys(LENDARIOS).length"));g.evaluate("folha.querySelector('.ret').scrollIntoView()");g.wait_for_timeout(100);g.screenshot(path=f'/tmp/org-{w}-3.png')
        ok(f'{n}: itens no código e na recarga',g.evaluate("[leCodigo(geraCodigo(S)),carrega()].every(q=>q.eq.join()===S.eq.join())"))
        ok(f'{n}: jogo salvo antigo continua valendo',g.evaluate("(()=>{const o=JSON.parse(JSON.stringify(S));o.eq='pequi';const a=limpa(o);o.eq=null;const c=limpa(o);o.eq=['x',3,'cuca'];return a.eq.join()==='pequi'&&!c.eq.length&&!limpa(o).eq.length})()"))
        g.click('[data-v=x]');g.wait_for_timeout(1500);g.evaluate("()=>{GL.render=window.__r||GL.render}");g.screenshot(path=f'/tmp/org-{w}-4.png')
        g.evaluate("void lutar({foes:[novo('tuquim',20)],selvagem:true,bioma:'mata'})");g.wait_for_function("$('#hudM').innerText.includes('itens')",timeout=20000);ok(f'{n}: ficha da luta mostra quantos itens',g.evaluate("$('#hudM').innerText.includes(Object.keys(LENDARIOS).length+' itens')"));g.screenshot(path=f'/tmp/org-{w}-5.png')
        g.click('body',position={'x':5,'y':5}) if False else None;g.context.close()
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400]);import traceback;print(traceback.format_exc()[-400:])
fim()
