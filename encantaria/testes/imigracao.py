# Imigração: jokenpô melhor de 3 ao trocar de país; o agente repete pedra, papel, tesoura; perder custa 5 BTC
from base import *
def anda(g,cond,joga=None,lim=25,para=None):
    t=time.time();vis=[]
    while time.time()-t<lim and not g.evaluate(cond):
        g.evaluate("!folha.hidden&&folha.querySelector('.tres')?folha.querySelector('[data-v=\"0\"]').click():0")
        x=g.evaluate("cx2.hidden?'':cx2.innerText")
        if x and (not vis or vis[-1]!=x):vis.append(x)
        g.evaluate("!cx2.hidden&&cx2.click()")
        if para:g.evaluate("k=>{if(folha.hidden||!folha.querySelector('.dest'))return;(folha.querySelector('.dest .sel')?folha.querySelector('[data-v=vai]'):folha.querySelector(`.dest [data-v='ir:${k}']`))?.click()}",para)
        if joga:
            n=g.evaluate("folha.hidden||!folha.querySelector('.jkb')?-1:folha.querySelectorAll('.jkh u').length")
            if n>=0:g.click(f"[data-v={joga[n%len(joga)]}]")
        g.evaluate("!folha.hidden&&folha.querySelector('.jk [data-v=k]')&&!window.__para?folha.querySelector('.jk [data-v=k]').click():0");g.wait_for_timeout(20)
    return ' '.join(vis)
CH="S.m==='%s'&&!ocupado&&modo==='mundo'"
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h,fo in((411,803,'1'),(360,640,'0')):
        n=f'{w}x{h}';g=pag(b,'Rafa',90,['boitara3','capibrejo3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras','mundo','ferreiro','cartas','ficcao','devolveu'])S.dicas[k]=1;for(const k in MAPAS)S.dicas['quiz'+k]=1;for(const q of TODOS)if(!q.lenda)S.f[q.id]=1;for(const k in NOTAS)S.dicas['nota'+k]=1;S.dicas.fim2=1;S.vit=60;S.din=9000;S.len.caneta=1;S.eq=['caneta'];S.ir=1;S.cert=1;S.m='eua';S.x=8;S.y=1;salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(1000);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(500);g.evaluate("VEL=.01;0")
        ok(f'{n}: regra das mãos',g.evaluate("[[0,0],[1,1],[2,2]].every(q=>jokenpo(...q)===0)&&[[1,0],[2,1],[0,2]].every(q=>jokenpo(...q)===1)&&[[0,1],[1,2],[2,0]].every(q=>jokenpo(...q)===2)"))
        # vencer: papel, tesoura
        g.evaluate("S.y=0;void chegou()");x=anda(g,"!folha.hidden&&!!folha.querySelector('.jkb')",para='cuba');ok(f'{n}: o agente se apresenta','Agente Carimbal' in x and 'imprevis' in x,x[-90:])
        g.evaluate("Promise.all([...folha.querySelectorAll('img')].map(i=>i.decode()))");g.wait_for_timeout(200)
        r=g.evaluate("(()=>{const c=folha.getBoundingClientRect(),b=[...folha.querySelectorAll('.jkb button')].map(e=>e.getBoundingClientRect());return[b.length===3&&b.every(q=>q.bottom<=innerHeight&&q.right<=innerWidth&&q.height>=44),folha.scrollWidth<=folha.clientWidth+1,b.map(q=>q.bottom|0),[...folha.querySelectorAll('img')].every(i=>i.naturalWidth>0)]})()");ok(f'{n}: três mãos cabem na tela, com desenho',r[0] and r[1] and r[3],r);g.screenshot(path=f'/tmp/jk1-{w}.png')
        g.click('[data-v=a]');g.wait_for_timeout(150);r=g.evaluate("[...folha.querySelectorAll('.jkh u img')].map(i=>i.alt).join()");ok(f'{n}: primeira mão dele é pedra',r=='Papel,Pedra',r);g.screenshot(path=f'/tmp/jk2-{w}.png');g.evaluate("window.__para=1");g.click('[data-v=t]');g.wait_for_timeout(200);ok(f'{n}: 2 a 0 vence',g.evaluate("folha.innerText.includes('Você venceu')"));g.screenshot(path=f'/tmp/jk3-{w}.png');g.evaluate("window.__para=0");g.click('[data-v=k]')
        anda(g,CH%'cuba');ok(f'{n}: passou sem pagar',g.evaluate("S.din===9000&&S.m==='cuba'"))
        # empatar com pedra, papel, tesoura e depois perder; a ordem dele recomeça e se repete
        g.evaluate("window.__para=1;S.y=0;void chegou()");anda(g,"!folha.hidden&&!!folha.querySelector('.jkb')",para='franca');g.evaluate("window.__hist=[];0")
        for i,m in enumerate(['p','a','t','p','t','a']):   # empate x3, empate, perde? (papel x tesoura) ...
            if g.evaluate("!folha.querySelector('.jkb')"):break
            g.click(f'[data-v={m}]');g.wait_for_timeout(120)
        r=g.evaluate("[...folha.querySelectorAll('.jkh u')].map(u=>u.lastElementChild.alt)");ok(f'{n}: ordem sempre igual, com empates',r==['Pedra','Papel','Tesoura','Pedra','Papel','Tesoura'][:len(r)] and len(r)==6,r)
        g.evaluate("window.__para=0");x=anda(g,CH%'franca',['a','t','p']);d=g.evaluate("S.din");ok(f'{n}: um a um, decide no fim',d in(9000,4000),d)
        g.evaluate("S.din=9000;window.__para=1;S.y=0;void chegou()");anda(g,"folha.innerText.includes('Multa da')",['t','p','a'],para='russia');ok(f'{n}: perdeu, multa de 5 BTC',g.evaluate("/5,000/.test(folha.innerText)&&folha.innerText.includes('Excesso de bagagem')&&folha.innerText.includes('sonegado')"));g.screenshot(path=f'/tmp/jk4-{w}.png');g.evaluate("window.__para=0");x=anda(g,CH%'russia');ok(f'{n}: dica da fila e segue viagem','mesma ordem' in x and g.evaluate("carrega().din===4000"),x[-80:])
        g.evaluate("S.din=1200;S.y=0;void chegou()");anda(g,CH%'ira',['t','p','a'],para='ira');ok(f'{n}: sem 5 BTC, paga o que tem e não trava',g.evaluate("S.din===0&&S.m==='ira'"))
        # volta ao Brasil: também é outro país
        g.evaluate("S.m='china';S.din=9000;S.x=14;S.y=19;explora();void conversa(GENTE.find(q=>q.aero))");g.wait_for_timeout(200);t=time.time();v=False
        r=g.evaluate("(()=>{const p=[...folha.querySelectorAll('.pino')].map(e=>e.getBoundingClientRect()),d=[...folha.querySelectorAll('.dest button')].map(e=>e.getBoundingClientRect());let m=99;for(let i=0;i<p.length;i++)for(let j=0;j<i;j++)m=Math.min(m,Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y));return[p.length,d.length,m,Math.max(...d.map(q=>q.bottom)),innerHeight,folha.scrollWidth<=folha.clientWidth+1]})()");ok(f'{n}: mapa com 9 destinos, sem pino em cima de pino',r[0]==9 and r[1]==9 and r[2]>=32 and r[3]<=r[4] and r[5],r);g.click('.pino[data-v="ir:brasil"]');g.wait_for_timeout(100);g.screenshot(path=f'/tmp/aero-{w}.png')
        while time.time()-t<25 and not g.evaluate(CH%'brasilia'):
            v=v or g.evaluate("!folha.hidden&&!!folha.querySelector('.jkb')&&folha.innerText.includes('Brasil')");g.evaluate(VOA,'brasil');g.wait_for_timeout(25)
        ok(f'{n}: agente também na volta ao Brasil',v and g.evaluate("S.din===8900&&S.m==='brasilia'&&S.y===1"),g.evaluate("[S.din,S.m,S.y]"))
        g.evaluate("S.y=0;void chegou()");t=time.time()
        while time.time()-t<25 and not g.evaluate(CH%'japao'):g.evaluate(VOA,'japao');g.wait_for_timeout(25)
        ok(f'{n}: do Brasil direto ao Japão',g.evaluate("S.m==='japao'&&S.din===8800&&S.y===20"),g.evaluate("[S.m,S.din,S.y]"))
        # país fechado não aceita voo; desistir não cobra nem move
        r=g.evaluate("async()=>{const f=S.f;S.f={...f};delete S.f[MAPAS.cuba.chefe];void aeroporto();await new Promise(r=>setTimeout(r,150));const b=folha.querySelector('.dest [data-v=\"ir:franca\"]').disabled,c=folha.querySelector('.dest [data-v=\"ir:cuba\"]').disabled,d=folha.querySelector('.dest [data-v=\"ir:brasil\"]').disabled;folha.querySelector('[data-v=x]').click();await new Promise(r=>setTimeout(r,150));S.f=f;salva();return[b,c,d,S.m,S.din,ocupado]}");ok(f'{n}: destino fechado fica fechado, Brasil sempre aberto, desistir é de graça',r==[True,False,False,'japao',8800,False],r)
        # achados da revisão: nada se perde ao fechar e abrir o jogo
        r=g.evaluate("(()=>{const c=S.time[0];c.lv=100;c.vi=44;c.hp=vidaMax(c);Object.assign(S.dicas,{quizatlantica:1,fim2:1,devolveu:1});salva();return[carrega(),leCodigo(geraCodigo(S))].map(q=>[q.time[0].vi,vidaMax(q.time[0])===vidaMax(c),q.dicas.quizatlantica,q.dicas.fim2,Object.keys(q.dicas).length===Object.keys(S.dicas).length])})()");ok(f'{n}: treino de vida, perguntas e finais sobrevivem ao fechar o jogo',all(x==[44,True,1,1,True] for x in r),r)
        r=g.evaluate("(()=>{S.rec=17;S.fg={'boitara3+capibrejo3':['fagulha']};S.time[0].tp=2;const q=[carrega,()=>leCodigo(geraCodigo(S))].map((f,i)=>{if(!i)salva();const z=f();return[z.rec,z.fg['boitara3+capibrejo3']?.[0],z.time[0].tp]});return q})()");ok(f'{n}: recorde, golpes de fusão e treinos pendentes vão no save e no código',r==[[17,'fagulha',2]]*2,r)
        g.evaluate("window.__t=0;window.__v=S.time[0].vi;void treinosPendentes().then(()=>window.__t=1)")
        for i in range(2):g.wait_for_timeout(120);g.click('[data-v=vi]')
        g.wait_for_timeout(120);ok(f'{n}: os dois treinos perdidos voltam',g.evaluate("__t===1&&!S.time[0].tp&&S.time[0].vi===__v+2&&!ocupado&&folha.hidden"))
        r=g.evaluate("async()=>{delete S.dicas.notacuba;void aeroporto();await new Promise(r=>setTimeout(r,120));const a=folha.innerText.includes('Jaleco');folha.querySelector('[data-v=k]').click();await new Promise(r=>setTimeout(r,120));const b=!!folha.querySelector('.dest');folha.querySelector('[data-v=x]').click();await new Promise(r=>setTimeout(r,120));return[a,b,S.dicas.notacuba===1]}");ok(f'{n}: nota fria esquecida aparece no aeroporto',all(r),r)
        g.evaluate("S.din=5000;S.itens.pix=99;void loja('Teste')");g.wait_for_timeout(150);ok(f'{n}: loja não vende o 100º',g.evaluate("folha.querySelector('[data-v=pix]').disabled"));g.click('[data-v=x]');g.wait_for_timeout(80)
        g.evaluate("S.pd={};S.dicas.ferreiro=1;void ferreiro()");g.wait_for_timeout(150);g.click('[data-v="cm:agua"]');g.wait_for_timeout(100);g.click('[data-v="cm:agua"]');g.wait_for_timeout(100);ok(f'{n}: metal à venda por 2 BTC',g.evaluate("S.pd.agua4===2&&S.din===1000&&folha.querySelector('[data-v=\"cm:agua\"]').disabled"));g.click('[data-v=x]');g.wait_for_timeout(80)
        # álbum do mundo
        r=g.evaluate("""async()=>{const v={...S.tem};S.pd={};for(const k of ALBUM2)S.tem[k]=1;const p=albumMundo();await new Promise(r=>setTimeout(r,120));const t=folha.innerText;folha.querySelector('[data-v=k]').click();await p;const m=Object.keys(METAIS).every(t=>S.pd[t+6]===1),c=carrega().dicas.passaporte===1,d=S.din;const q=imigracao('cuba');await new Promise(r=>setTimeout(r,80));const dir=folha.hidden&&cx2.innerText.includes('DOURADO');cx2.click();cx2.click();await q;delete S.dicas.passaporte;S.tem=v;S.pd={};return[t.includes('Passaporte Dourado'),m,c,dir,S.din===d]}""");ok(f'{n}: álbum do mundo dá o passaporte, e o agente deixa passar',all(r),r)
        # refino de metais, na mochila e na bigorna
        r=g.evaluate("(()=>{S.pd={mata4:3,agua5:3,fogo1:3};const a=menu&&1;juntaPedra('mata4');juntaPedra('agua5');juntaPedra('fogo1');return JSON.stringify(S.pd)})()");ok(f'{n}: três brutos, um lapidado; três lapidados, uma IA','"mata5":1' in r and '"agua6":1' in r and '"fogo2":1' in r,r)
        g.evaluate("S.pd={mata4:4,agua5:2,fogo1:3};void menu('mochila')");g.wait_for_timeout(200);r=g.evaluate("[...folha.querySelectorAll('[data-v^=\"pdr:\"]')].map(b=>b.dataset.v+(b.disabled?'-':'+'))");ok(f'{n}: mochila mostra o refino dos dois',sorted(r)==['pdr:agua5-','pdr:fogo1+','pdr:mata4+'] and 'Metais preciosos' in g.evaluate("folha.innerText"),r);g.evaluate("[...folha.querySelectorAll('h3')].find(h=>/Metais/.test(h.textContent)).scrollIntoView()");g.screenshot(path=f'/tmp/ref-{w}.png');g.click('[data-v=x]');g.wait_for_timeout(100)
        g.evaluate("S.dicas.ferreiro=1;void ferreiro()");g.wait_for_timeout(200);g.click('[data-v="pdr:mata4"]');g.wait_for_timeout(200);ok(f'{n}: refina na bigorna do Joe',g.evaluate("S.pd.mata4===1&&S.pd.mata5===1&&!folha.hidden"));g.click('[data-v=x]');g.wait_for_timeout(100);g.evaluate("S.m='brasilia';explora()")
        g.evaluate("S.y=21;S.x=8;window.__jk=0;const f=imigracao;imigracao=async p=>{window.__jk++;return f(p)};void viaja(MP.sul)");anda(g,"S.m!=='brasilia'&&!ocupado");ok(f'{n}: dentro do Brasil não tem imigração',g.evaluate("window.__jk===0&&!MP.fora"));g.context.close()
    b.close()
except Exception as e:
  import traceback;print(traceback.format_exc()[-700:]);ok('teste chegou ao fim',False,str(e)[:400])
fim()
