# Caatinga em diante: Cerco, Cerco Sem Fim, os três palácios, o final em três atos, a Fusão e os créditos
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
        n=f'{w}x{h}';g=pag(b,'Rafa',58,['boitara3','capibrejo3','tatumbo3','ararajo3','mandacarim3','bodim3'],w=w,h=h)
        g.evaluate("fo=>{for(const k in MAPAS)S.dicas[k]=1;for(const k of['verdade','pedras'])S.dicas[k]=1;for(const k of['clareira','amazonia','pantanal','cerrado','atlantica','pampa'])S.f[MAPAS[k].chefe]=1;for(const k in LENDARIOS)if(!LENDARIOS[k].smart&&k!=='semente'&&k!=='chapeu')S.len[k]=1;delete S.len.semente;delete S.len.chapeu;S.eq=['caneta'];S.vit=20;S.m='caatinga';S.x=8;S.y=12;salva();localStorage.setItem('encantaria-fofo',fo)}",fo)
        g.reload();g.wait_for_timeout(900);g.evaluate("GL.render=()=>{};0");g.click('#cont');g.wait_for_timeout(500);g.evaluate("VEL=.01;0")
        N=lambda i:f"GENTE.find(q=>q.id==='{i}')"
        # chefe não aceita antes do Cerco
        g.evaluate(f"void conversa({N('lampiao')})");g.wait_for_timeout(200);ok(f'{n}: sem o Cerco, o capitão não luta','Cerco' in g.evaluate("cx2.innerText"));vai(g)
        # perder o Cerco não dá nada
        g.evaluate(f"void conversa({N('cerco')})");t=time.time()
        while time.time()-t<30 and g.evaluate("!BAT"):g.evaluate(AUTO);g.wait_for_timeout(20)
        while time.time()-t<80 and not g.evaluate("modo==='mundo'&&!ocupado&&cx2.hidden&&folha.hidden"):g.evaluate("()=>{if(BAT)for(const l of BAT.times[0])if(l.c.hp>1)l.c.hp=1}");g.evaluate(AUTO);g.wait_for_timeout(14)
        ok(f'{n}: perder o Cerco volta ao começo, com o time curado',g.evaluate("!S.f.cerco&&S.time.every(c=>c.hp===vidaMax(c))"))
        g.evaluate("window.__cd=0;const e=escolheCordel;escolheCordel=async(...a)=>{__cd++;return e(...a)};0") if False else None
        din=g.evaluate("S.din");g.evaluate(f"S.x=8;S.y=12;void conversa({N('cerco')})");ok(f'{n}: Cerco até o fim',vai(g,150) and g.evaluate("!!S.f.cerco"),g.evaluate("S.f.cerco"));ok(f'{n}: prêmio do Cerco',g.evaluate("S.din")>=din+800 and g.evaluate("Object.keys(S.pd).some(k=>k.endsWith('3')&&S.pd[k])"))
        g.evaluate(f"void conversa({N('lampiao')})");ok(f'{n}: Lampião e Maria Bonita',vai(g) and g.evaluate("!!S.f.lampiao&&S.eq.includes('chapeu')&&!aVista(GENTE.find(q=>q.id==='maria1'))"))
        # Cerco Sem Fim: algumas ondas e cai
        g.evaluate(f"void conversa({N('cerco')})");t=time.time();mx=0
        while time.time()-t<150:
            g.evaluate("()=>{if(BAT&&modo==='luta'){const n=+((BAT.op.nome||'').match(/\\d+/)||[0])[0];if(n>=7){for(const l of BAT.times[0])if(l.c.hp>1)l.c.hp=1}else{for(const l of BAT.times[1])l.c.hp=Math.min(l.c.hp,2);for(const l of BAT.times[0])if(l.c.hp>0)l.c.hp=vidaMax(l.c)}}}")
            if g.evaluate(AUTO)=='livre' and g.evaluate("S.rec>0&&modo==='mundo'&&!ocupado"):break
            g.wait_for_timeout(14)
        ok(f'{n}: Cerco Sem Fim guarda o recorde',g.evaluate("S.rec>=6&&carrega().rec===S.rec"),g.evaluate("S.rec"))
        g.evaluate("S.x=8;S.y=1;ANDA.t=1;void tenta(0,-1)");g.wait_for_timeout(1300);vai(g);ok(f'{n}: chegou a Brasília',g.evaluate("S.m")=='brasilia');g.evaluate("S.x=8;S.y=12;0")
        g.evaluate(f"void conversa({N('viloes')})");g.wait_for_timeout(200);ok(f'{n}: fita fecha a passagem','fita' in g.evaluate("cx2.innerText"));vai(g);v=set()
        for i in('espelho','regra','carimbo'):
            r=[]
            for z in range(4): # o robô joga ao acaso: pode perder uma maratona, mas não pode travar
                g.evaluate(f"window.__lut=[];clearInterval(window.__iv);window.__iv=setInterval(()=>{{if(BAT){{const q=BAT.times[1][0].c.id+' '+BAT.times[0].filter(l=>l.c.hp>0).length;__lut.at(-1)!==q&&__lut.push(q)}}}},3);void conversa({N(i)})");livre=vai(g,170,visto=v);r.append(g.evaluate("__lut.slice(-3)"))
                if not livre or g.evaluate(f"!!S.f.{i}"):break
            ok(f'{n}: palácio {i}',livre and g.evaluate(f"!!S.f.{i}"),r if len(r)>1 else '')
        ok(f'{n}: dado ao contrário aparece na conta','INVERTE' in v)
        g.evaluate(f"void conversa({N('viloes')})");ok(f'{n}: ato 1, os dois vilões',vai(g) and g.evaluate("!!S.f.viloes&&S.eq.includes('semente')&&aVista(GENTE.find(q=>q.id==='acordao'))&&!aVista(GENTE.find(q=>q.id==='pisto1'))"))
        ok(f'{n}: Fusão ainda trancada',g.evaluate("!S.f.acordao"));v=set();g.evaluate(f"void conversa({N('acordao')})");fm=vai(g,200,visto=v);ok(f'{n}: atos 2 e 3 e os créditos',fm and g.evaluate("!!S.f.acordao") and len([x for x in v if 'Toque' in x])>=14 and any('O MUNDO' in x for x in v),len(v));ok(f'{n}: a Fusão aparece no ato 3',any(x.startswith('FUSAO') for x in v),[x for x in v if x.startswith('FUSAO')])
        ok(f'{n}: ninguém ficou preso na fusão',g.evaluate("S.time.length===6&&S.time.every(c=>!c.id.startsWith('fus_')&&c.hp>0)&&carrega().time.length===6"))
        ok(f'{n}: salvo e código guardam o final',g.evaluate("[carrega(),leCodigo(geraCodigo(S))].every(q=>q.f.acordao&&q.f.cerco&&q.f.espelho&&q.m==='brasilia')"));ok(f'{n}: Harpia aparece depois do final',g.evaluate("aVista(GENTE.find(q=>q.lenda))"))
        # Fusão numa luta comum: 1x1 escolhe da reserva, 2x2 junta a dupla
        for tam in(1,2):
            g.evaluate("t=>{for(const c of S.time)c.hp=vidaMax(c);const f=['tatumbo3','capibrejo3'].slice(0,t).map(i=>{const c=novo(i,58);c.g=['ginga'];return c});void lutar({foes:f,tam:t,bioma:'mata',nome:'Teste',selvagem:t===1})}",tam);t=time.time()
            while time.time()-t<30 and not g.evaluate("!!document.querySelector('.bfus')"):
                g.evaluate("()=>{pulaFala?.();document.querySelector('.dfs [data-m=blo]')?.click()}");g.wait_for_timeout(30)
            ok(f'{n} {tam}x{tam}: botão Fusão e painel cabem',g.evaluate("!!document.querySelector('.bfus')&&cmd.scrollHeight<=cmd.clientHeight+2"),g.evaluate("[cmd.scrollHeight,cmd.clientHeight]"));g.screenshot(path=f'/tmp/fus-{w}-{tam}.png');g.click('.bfus');g.wait_for_timeout(150)
            if tam==1:g.screenshot(path=f'/tmp/fus-{w}-esc.png');g.click('.op [data-v="0"]')
            g.wait_for_selector('#ok',timeout=20000);g.wait_for_timeout(150);g.screenshot(path=f'/tmp/fus-{w}-{tam}g.png')
            q=g.evaluate("(()=>{const l=BAT.campo[0].concat(BAT.times[0]);const b=[...folha.querySelectorAll('[data-i]')];return[b.length,folha.querySelectorAll('.gf.on').length,BAT.fundiu||0]})()");ok(f'{n} {tam}x{tam}: mostra todos os golpes dos dois, com 4 marcados',q[0]>=9 and q[1]==4 and not q[2],q)
            g.click('#cx');g.wait_for_timeout(150);ok(f'{n} {tam}x{tam}: voltar não gasta a fusão',g.evaluate("folha.hidden&&!BAT.fundiu&&!!document.querySelector('.bfus')"));g.click('.bfus');g.wait_for_timeout(100)
            if tam==1:g.click('.op [data-v="0"]')
            g.wait_for_selector('#ok',timeout=20000);g.evaluate("[...folha.querySelectorAll('.gf.on')].forEach((_,i)=>folha.querySelector('.gf.on').click())");ok(f'{n} {tam}x{tam}: sem golpe não deixa fundir',g.evaluate("$('#ok').disabled"))
            esc=g.evaluate("(()=>{const N=folha.querySelectorAll('[data-i]').length;for(let i=N-1;i>=0&&folha.querySelectorAll('.gf.on').length<4;i--)folha.querySelector(`[data-i=\"${i}\"]`).click();folha.querySelector('.gf:not(.on)').click();return[folha.querySelectorAll('.gf.on').length,folha.innerText.includes('Já são 4'),[...folha.querySelectorAll('.gf.on b')].map(b=>b.firstChild.textContent),$('#ok').disabled]})()")
            if esc[3]:g.evaluate("(()=>{folha.querySelector('.gf.on').click();const b=[...folha.querySelectorAll('.gf:not(.on)')].find(e=>/[0-9]d[0-9]/.test(e.innerText)&&!/ecarrega/.test(e.innerText));b.click()})()");esc[2]=g.evaluate("[...folha.querySelectorAll('.gf.on b')].map(b=>b.firstChild.textContent)")
            ok(f'{n} {tam}x{tam}: 4 no máximo',esc[0]==4 and esc[1],esc);g.click('#ok')
            t=time.time()
            while time.time()-t<30 and not g.evaluate("!!BAT?.campo[0][0]?.fus&&$('#cena').hidden&&!!document.querySelector('.gp')"):g.wait_for_timeout(40)
            ok(f'{n} {tam}x{tam}: fundiu',g.evaluate("!!BAT.campo[0][0].fus&&BAT.campo[0].length===1&&!document.querySelector('.bfus')&&!!document.querySelector('.bdsp.on')"));g.evaluate("GL.render=__r||GL.render") if False else None;g.screenshot(path=f'/tmp/fus-{w}-{tam}b.png')
            ok(f'{n} {tam}x{tam}: a fusão luta com os golpes escolhidos',g.evaluate("e=>{const q=BAT.campo[0][0].c;return q.g.length===4&&q.g.map(k=>GOLPES[k].n).sort().join()===[...e].sort().join()&&Object.values(carrega().fg).some(z=>z.join()===q.g.join())}",esc[2]),esc[2])
            t=time.time()
            while time.time()-t<40 and g.evaluate("!!BAT?.campo[0][0]?.fus"):g.evaluate("()=>{pulaFala?.();document.querySelector('.dfs [data-m=blo]')?.click();const b=[...document.querySelectorAll('.gp button:not(:disabled)')];b.length&&(b.find(x=>x.dataset.k==='ginga')||b[0]).click();if(BAT)for(const l of[...BAT.times[0],...BAT.times[1]])if(l.c.hp>0)l.c.hp=vidaMax(l.c)}");g.wait_for_timeout(25)
            ok(f'{n} {tam}x{tam}: separa depois de 3 turnos',g.evaluate("!!BAT&&BAT.campo[0].filter(Boolean).length===BAT.op.tam&&BAT.times[0].length===6"),g.evaluate("[BAT?.rodada,BAT?.campo[0].length]"));g.evaluate("BAT&&BAT.times[1].forEach(l=>l.c.hp=1);0");vai(g)
        g.context.close()
    b.close()
except Exception as e:
  import traceback;print(traceback.format_exc()[-900:]);ok('teste chegou ao fim',False,str(e)[:400]);import traceback;print(traceback.format_exc()[-500:])
fim()
