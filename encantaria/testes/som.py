# som: arquivos abrem, cada lugar toca a sua música, a luta esquenta e os volumes valem
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p);g=pag(b,'Rafa',30,['boitara3','capibrejo3','tatumbo3','ararajo3'])
    g.evaluate("for(const k in MAPAS){S.dicas[k]=1;S.f[MAPAS[k].chefe]=1}for(const k of['verdade','pedras'])S.dicas[k]=1;S.time[0].pd=2;S.len.caneta=1;salva()");g.reload();g.wait_for_timeout(500);g.evaluate("GL.render=()=>{};0")
    ok('capa pede a música do título',g.evaluate("faixa==='titulo'&&!AC"));g.click('#capa',position={'x':5,'y':5});g.wait_for_timeout(2500)
    ok('título toca depois do primeiro toque',g.evaluate("TOCA?.n==='titulo'&&AC.state==='running'"),g.evaluate("[TOCA?.n,AC?.state,simples]"))
    ok('efeitos e vozes abertos',g.evaluate("PRONTO.has('efeitos')&&PRONTO.has('vozes')"))
    r=g.evaluate("(()=>{const f=[];for(const[a,m]of[['efeitos',EFEITOS],['vozes',VOZES]])for(const k in m)if(m[k][0]+m[k][1]>PRONTO.get(a).duration+.05)f.push(k);for(const k in BICHOS)if(!VOZES[k]&&!VOZES[VOZ2[k.replace(/\\d$/,'')]?.[0]])f.push('sem voz '+k);return f})()");ok('todo monstro tem voz e todo som cabe no arquivo',not r,r)
    # medidor na saída
    g.evaluate("window.__an=AC.createAnalyser();__an.fftSize=8192;abafo.connect(__an);saiSom.connect(__an);window.__rms=()=>{const d=new Float32Array(8192);__an.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/8192)};0")
    g.click('#cont');g.wait_for_timeout(1500)
    for m in g.evaluate("Object.keys(MAPAS)"):
        g.evaluate("m=>{S.m=m;S.x=8;S.y=12;explora()}",m);g.wait_for_timeout(1600);x=g.evaluate("[TOCA?.n,Math.max(__rms(),__rms())]");ok('música do lugar: '+m,x[0]==m and x[1]>.004,x)
    bom=g.evaluate("(()=>{const s=new Set([...document.querySelectorAll('script')].map(x=>x.src));return s.size>5})()")
    g.evaluate("window.__s=[];const o=window.__o=[];0")
    for nome,op,tema in(('selvagem',"{foes:[novo('tuquim',20)],selvagem:true,bioma:'mata'}",'selvagem'),('treinador',"{foes:[novo('tuquim',20),novo('ipezim',20)],bioma:'mata',nome:'Teste'}",'treinador'),('chefe',"{foes:[novo('cuca',30)],bioma:'covil',nome:'Cuca'}",'chefe'),('lendário',"{foes:[novo('oncapintada',30)],selvagem:true,bioma:'amazonia'}",'lenda')):
        g.evaluate("op=>{VEL=1;window.__fim=0;S.time.forEach(c=>c.hp=vidaMax(c));0}","");g.evaluate("void lutar("+op+").then(()=>__fim=1);0");g.wait_for_timeout(4600)
        ok('tema de '+nome,g.evaluate("TOCA?.n")==tema and g.evaluate("TOCA.f.length===2&&TOCA.calor===0"),g.evaluate("[TOCA?.n,TOCA?.calor,TOCA?.f.length]"))
        g.evaluate("BAT.times[0][0].c.hp=3;fichas(BAT);0");g.wait_for_timeout(300);ok(nome+': esquenta quando falta vida',g.evaluate("TOCA.calor===1"));g.wait_for_timeout(900)
        x=g.evaluate("__rms()");ok(nome+': volume em dia',.01<x<.45,x);g.evaluate("BAT.times[0].forEach(l=>l.c.hp=vidaMax(l.c));BAT.times[1].forEach(l=>l.c.hp=1);VEL=.01;0");ok(nome+': termina',ate(g))
        g.wait_for_timeout(300);ok(nome+': volta a música do lugar',g.evaluate("faixa===S.m"),g.evaluate("faixa"))
    # volumes e jogo salvo antigo
    g.evaluate("void menu('ajustes')");g.wait_for_timeout(200);g.click('[data-v="vm:0"]');g.wait_for_timeout(500);ok('música desligada',g.evaluate("S.vm===0&&!TOCA"));g.screenshot(path='/tmp/som-ajustes.png');g.click('[data-v="vm:2"]');g.wait_for_timeout(1800);ok('música volta',g.evaluate("TOCA?.n===S.m"),g.evaluate("[TOCA?.n,faixa,S.vm]"));g.click('[data-v="vs:0"]');g.wait_for_timeout(200);ok('efeitos desligados',g.evaluate("mudo&&carrega().vs===0"))
    ok('jogo antigo mudo continua mudo',g.evaluate("(()=>{const o=JSON.parse(JSON.stringify(S));delete o.vm;delete o.vs;o.mudo=1;const z=limpa(o);o.mudo=0;o.semMus=1;const y=limpa(o);return z.vm===0&&z.vs===0&&y.vm===0&&y.vs===3})()"));g.click('[data-v=x]')
    ok('memória: no máximo 3 músicas abertas',g.evaluate("[...PRONTO.keys()].filter(k=>DUR[k]).length<=3"),g.evaluate("[...PRONTO.keys()]"))
    # sem os arquivos: cai no som simples, sem erro
    c=b.new_context();h=c.new_page();h.on('pageerror',lambda e:errs.append(str(e)));h.route('**/audio/*',lambda r:r.abort());h.goto(U);h.wait_for_timeout(500);h.click('#capa',position={'x':5,'y':5});h.wait_for_timeout(1200);ok('sem arquivos, usa a música simples',h.evaluate("simples==='titulo'&&(som('golpe_fogo'),som('nivel'),true)"))
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400]);import traceback;print(traceback.format_exc()[-400:])
fim()
