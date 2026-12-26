# o que todos os testes usam: servidor local, celulares simulados e robôs que jogam sozinhos
import atexit,subprocess,time,sys,os,re,random,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));JOGO=os.path.dirname(AQUI);PORTA=int(os.environ.get('PORTA','8765'))
# porta ocupada por um teste antigo serviria a versão errada: procura uma livre
import socket
while True:
    with socket.socket() as z:
        if z.connect_ex(('127.0.0.1',PORTA)):break
    PORTA+=1
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORTA),'--bind','127.0.0.1','-d',JOGO],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);ps=None;atexit.register(srv.kill);U=f'http://127.0.0.1:{PORTA}/';time.sleep(.6)
def servidores():
    global ps;ps=subprocess.Popen(['node',os.path.join(AQUI,'servidores.js')],stdout=subprocess.PIPE,stderr=subprocess.STDOUT);ps.stdout.readline()
falhas=[];errs=[]
def ok(nome,v,extra=''):
    print(('  ok    ' if v else '  FALHA ')+nome,extra,flush=True)
    if not v:falhas.append(nome)
def fim():
    srv.kill();ps and ps.kill();ok('nenhum erro de programa',not errs,errs[:3]);print('RESULTADO:',f'{len(falhas)} falhas: {falhas}' if falhas else 'tudo certo');sys.exit(1 if falhas else 0)
INI="window.REDE_TESTE={lista:[{n:'a',u:'ws://127.0.0.1:9001'},{n:'b',u:'ws://127.0.0.1:9002'},{n:'morto',u:'ws://127.0.0.1:9009'}],queda:%d};"
BOT="""()=>{const v=e=>e&&!e.disabled&&e.offsetParent!==null,q=s=>[...document.querySelectorAll(s)].filter(v),r=a=>a[Math.random()*a.length|0];
 if($('#historia3')){$('#historia3').click();return 'cena'}
 if(!$('#dica').hidden){$('#dica .bt')?.click();return 'dica'}
 if(!folha.hidden){if(q('.lig').length)return 'sala';const b=q('#folha [data-v]').filter(e=>!['x','n'].includes(e.dataset.v));r(b)?.click();return 'folha'}
 if(modo!=='luta')return modo;
 const a=q('.op [data-v=s]');if(a.length){(window.__ac=(window.__ac||0)+1);r(q('.op [data-v]')).click();return 'aceita'}
 const cb0=q('[data-gj],[data-u]');if(cb0.length){r(cb0).click();return 'chefe do mundo'}
 const d=q('.dfs [data-m]');if(d.length){window.__d=(window.__d||0)+1;r(d).click();return 'def'}
 const mb=q('.bmec');if(mb.length&&Math.random()<.6){mb[0].click();return 'mecha'}
 if(q('.gp').length){window.__g=(window.__g||0)+1;const dp=q('.bdsp.on');if(dp.length&&Math.random()<.8){dp[0].click();window.__dsp=(window.__dsp||0)+1;return 'despertar'}const c=q('[data-a=combo]');if(c.length&&Math.random()<.5){c[0].click();return 'combo'}
  if(Math.random()<.1){q('[data-a=item]')[0].click();const o=q('.op button');if(!o.length){$('#vt').click();return 'it'}r(o).click();const z=q('.op button');z.length?r(z).click():$('#vt').click();return 'item'}
  r(q('.gp button'))?.click();return 'golpe'}
 pulaFala?.();return 'espera'}"""
# robô da campanha sozinho: joga, captura e usa itens
AUTO="""()=>{ // robô: um toque por chamada, sempre em botão visível
 const v=e=>e&&!e.disabled&&e.offsetParent!==null;const q=s=>[...document.querySelectorAll(s)].filter(v);const r=a=>a[Math.random()*a.length|0];
 if($('#historia3')){$('#historia3').click();return 'cena'}
 if(!$('#dica').hidden){const t=$('#dica h3').textContent;(window.__d=window.__d||[]).push(t);$('#dica .bt').click();return 'dica'}
 if(!folha.hidden){const b=q('#folha [data-v]').filter(e=>e.dataset.v!=='x'&&e.dataset.v!=='n'&&e.dataset.v[0]!=='@'&&e.dataset.v!=='d'&&e.dataset.v!=='salvar');if(b.length){r(b).click();return 'folha'}return 'folha?'}
 if(!cx2.hidden){cx2.click();return 'fala'}
 if(modo==='luta'){const d=q('.dfs button');if(d.length){r(d).click();return 'def'}
  const dp=q('.bdsp.on');if(dp.length&&Math.random()<.9&&!window.__cap){dp[0].click();window.__dsp=(window.__dsp||0)+1;return 'despertar'}
  const cb=q('[data-a=combo]');const en=q('[data-a=enc]');
  if(q('.gp').length){if(cb.length&&Math.random()<.6){cb[0].click();return 'combo'}
   if(en.length&&window.__cap&&Math.random()<.9&&daPix(BAT.mira||BAT.vivos(1)[0])){en[0].click();const z=q('.op button');if(z.length)z[0].click();else $('#vt').click();return 'enc'}
   if(Math.random()<.08){const t=q('[data-a=troca]');if(t.length){t[0].click();r(q('.op button'))?.click();return 'troca'}}
   if(Math.random()<.06){q('[data-a=item]')[0].click();const o=q('.op button');if(o.length){r(o).click();const z=q('.op button');if(z.length)r(z).click();else $('#vt').click()}else $('#vt').click();return 'item'}
   if($('#lev')&&window.__cap&&!BAT.leve)$('#lev').click();if(Math.random()<.3)$('#iv').click();if(Math.random()<.4){const f=q('#hudF [data-f]');if(f.length)r(f).click()}r(q('.gp button'))?.click();return 'golpe'}
  const o=q('.op button');if(o.length){r(o).click();return 'escolha'} pulaFala?.();return 'luta'}
 return ocupado?'ocupado':'livre'}"""
def pag(b,nome,lv,ids,queda=45000,w=411,h=803):
    c=b.new_context(viewport={'width':w,'height':h},bypass_csp=True);c.add_init_script(INI%queda);g=c.new_page();g.set_default_timeout(30000)
    g.on('pageerror',lambda e:(errs.append(nome+': '+str(e)[:200]),print('ERRO',nome,str(e)[:300])))
    g.goto(U);g.wait_for_timeout(500)
    g.evaluate("([ids,lv,nome])=>{window.__r=GL.render.bind(GL);GL.render=()=>{};S=zero();for(const k of['fusao','mecha','video','aula','historia','ficha','golpes','insp','leve','pix','alvo','combo','defesa'])S.dicas[k]=1;S.time=ids.map(i=>novo(i,lv));S.dif='normal';salva();localStorage.setItem('encantaria-nome',nome);capa()}",[ids,lv,nome]);return g
def conecta(A,B):
    A.click('#dupla');A.wait_for_selector('#cria');A.click('#cria');A.wait_for_selector('.cods');A.wait_for_function("document.querySelector('.lig').innerText.includes('Esperando')");cod=A.inner_text('.cods')
    B.click('#dupla');B.fill('#cd',cod.lower());B.click('#entra')
    for g in(A,B):g.wait_for_selector('.lig.on')
    return cod
def joga(A,B,lim=150,vel=.01,on=None):
    for g in(A,B):g.evaluate("v=>{VEL=v}",vel)
    t=time.time();k=0
    while time.time()-t<lim:
        a=A.evaluate(BOT);b=B.evaluate(BOT);k=k+1 if a==b=='sala' else 0
        if k>4:return True
        if on:on(time.time()-t)
        A.wait_for_timeout(10)
    return False
def ate(g,lim=90):
    t=time.time();k=0
    while time.time()-t<lim:
        s=g.evaluate(AUTO);k=k+1 if s=='livre' else 0
        if k>3:return True
        g.wait_for_timeout(12)
    print('TRAVOU',s,g.evaluate("cmd.innerText+'|'+folha.innerText.slice(0,200)"));return False
def chrome(p):return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-features=WebRtcHideLocalIpsWithMdns','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
B2="""()=>{const v=e=>e&&!e.disabled&&e.offsetParent!==null,q=s=>[...document.querySelectorAll(s)].filter(v),r=a=>a[Math.random()*a.length|0];
 if($('#historia3')){$('#historia3').click();return 'cena'}
 if(!$('#dica').hidden){$('#dica .bt')?.click();return 'dica'}
 if(!cx2.hidden){cx2.click();return 'fala'}
 if(!folha.hidden){if(q('.lig').length)return 'sala';const t=folha.querySelector('h2')?.textContent||'';if(/^Chamando/.test(t))return 'chamando';if(/chamou você/.test(t)){if(window.__nega){q('[data-v=n]')[0].click();return 'nega'}window.__at=(window.__at||0)+1;q('[data-v=s]')[0].click();return 'atende'}
  const b=q('#folha [data-v]').filter(e=>!['x','n','m','d','j'].includes(e.dataset.v));r(b)?.click();return 'folha'}
 if(modo==='luta')return ("""+BOT+""")();
 return modo==='mundo'&&!ocupado?'livre':'ocupado'}"""
def roda(gs,lim=100,vel=.01,ate='livre',on=None):
    for g in gs:g.evaluate("v=>{VEL=v}",vel)
    t=time.time();k=0
    while time.time()-t<lim:
        r=[g.evaluate(B2) for g in gs];k=k+1 if all(x==ate for x in r) else 0
        if k>5:return True
        if on:on(time.time()-t)
        gs[0].wait_for_timeout(12)
    print('TRAVOU',r,[g.evaluate("[modo,ocupado,cmd.innerText.slice(-160),folha.innerText.slice(0,120),SALA&&[SALA.luta,SALA.anda,!!SALA.espera]]") for g in gs]);return False
def st(g):return g.evaluate("({m:S.m,x:S.x,y:S.y,f:Object.keys(S.f).join(),din:S.din,lv:S.time[0].lv,len:Object.keys(S.len).join(),P:SALA?.P&&[SALA.P.a,SALA.P.m,SALA.P.x,SALA.P.y,SALA.P.oc],chip:$('#parc')?.innerText})")
def chama(g,id):
    g.evaluate("id=>{const g=GENTE.find(q=>q.id===id);if(g.bicho){S.x=g.x;S.y=g.y+1}else{const d=DIRS.map(([a,b])=>[g.x+a,g.y+b]).find(([x,y])=>livre(x,y));S.x=d[0];S.y=d[1]}ANDA.t=1;void conversa(g)}",id)
    t=time.time()
    while time.time()-t<15:
        g.evaluate("cx2.hidden||cx2.click()")
        if g.query_selector('[data-v=j]'):g.click('[data-v=j]');break
        g.wait_for_timeout(30)
def pronto(a,b):a.wait_for_function(f"SALA?.P?.a&&!SALA.P.oc");b.wait_for_function("SALA?.P?.a&&!SALA.P.oc")
# jokenpô da imigração: joga para vencer (ou para perder), porque a ordem do agente é sempre a mesma
JK="""(()=>{const j=folha.querySelector('.jk');if(!j||folha.hidden)return false;const k=j.querySelector('[data-v=k]');if(k){k.click();return true}const n=j.querySelectorAll('.jkh u').length;j.querySelector(`[data-v=${['a','t','p'][n%3]}]`)?.click();return true})()"""
# aeroporto: escolhe o destino no mapa, embarca e passa pela imigração. Um toque por chamada
VOA="""(k=>{if(!cx2.hidden){cx2.click();return}if(folha.hidden)return;const f=q=>folha.querySelector(q);if(f('.jk')){"""+"""const j=f('.jk'),c=j.querySelector('[data-v=k]');if(c)return c.click();const n=j.querySelectorAll('.jkh u').length;return j.querySelector(`[data-v=${['a','t','p'][n%3]}]`)?.click()}
 if(f('.dest')){if(f('.dest .sel'))return f('[data-v=vai]').click();return f(`.dest [data-v="ir:${k}"]`)?.click()}
 if(f('.tres'))return f('[data-v="0"]')?.click();(f('[data-v=s]')||f('[data-v=k]')||f('[data-v=r0]'))?.click()})"""
