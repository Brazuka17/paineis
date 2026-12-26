# pedras e Despertar: queda, juntar, encaixar, salvar, botão, carga, cena de cada criatura, 1x1 e 2x2, dois tamanhos de tela
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p)
    for w,h in((411,803),(360,640)):
        n=f'{w}x{h}';g=pag(b,'Rafa',30,['boitara3','oncapintada','capibrejo','tatumbo3'],w=w,h=h)
        g.evaluate("()=>{for(const k in MAPAS)S.dicas[k]=1;S.dicas.verdade=S.dicas.pedras=1;S.itens.pix=9;salva()}");g.click('#cont');g.wait_for_timeout(400)
        # achar pedra: sorte zero nunca passa do limite
        r=g.evaluate("()=>{const q=Math.random;Math.random=()=>.99;const l=[];for(let i=0;i<PEDRA_CERTA;i++)l.push(achaPedra({id:'brasito'}));Math.random=q;return[l.slice(0,-1).every(x=>!x),l.at(-1)]}");ok(f'{n}: pedra certa no limite',r==[True,'fogo1'] and g.evaluate('PEDRA_CERTA')==3,r)
        g.evaluate("()=>{S.pd={fogo1:7,assombro2:1,agua1:1};salva()}")
        g.evaluate("void menu('mochila')");g.wait_for_timeout(200);g.click('[data-v="pdr:fogo1"]');g.wait_for_timeout(200);ok(f'{n}: 3 brutas viram 1 polida',g.evaluate("S.pd.fogo1===4&&S.pd.fogo2===1"));ok(f'{n}: não junta sem 3',g.is_disabled('[data-v="pdr:assombro2"]'));g.click('[data-v="@time"]');g.wait_for_timeout(150)
        g.click('[data-v=t0]');g.wait_for_timeout(200);ok(f'{n}: ficha oferece as pedras do elemento',g.evaluate("[...folha.querySelectorAll('.pdb')].map(b=>b.dataset.v).join()")=='pd:2,pd:1');g.click('[data-v="pd:1"]');g.wait_for_timeout(200);g.click('[data-v="pd:2"]');g.wait_for_timeout(200);ok(f'{n}: trocar devolve a anterior',g.evaluate("S.time[0].pd===2&&S.pd.fogo1===4&&S.pd.fogo2===0"))
        g.click('[data-v=cena]');g.wait_for_timeout(500);ok(f'{n}: ver a cena',g.evaluate("!$('#cena').hidden"));g.click('#cena');g.wait_for_timeout(500);g.wait_for_function("$('#cena').hidden&&!folha.hidden");g.click('[data-v=x]');g.wait_for_timeout(200)
        g.click('[data-v=t2]');g.wait_for_timeout(200);ok(f'{n}: forma que não é final não recebe pedra',g.evaluate("!folha.querySelector('.pdb')&&(encaixa(S.time[2],1),!S.time[2].pd)"));g.click('[data-v=x]');g.wait_for_timeout(150);g.click('[data-v=x]')
        g.evaluate("encaixa(S.time[1],2)")
        ok(f'{n}: pedras no código e na recarga',g.evaluate("(()=>{const a=leCodigo(geraCodigo(S)),b=carrega();return[a,b].every(q=>q.time[0].pd===2&&q.time[1].pd===2&&q.pd.fogo1===4&&!q.time[2].pd)})()"))
        ok(f'{n}: código antigo ainda abre',g.evaluate("(()=>{const t=geraCodigo(S).split('.');const a=JSON.parse(atob(t[1]));a.length=15;for(const c of[...a[2],...a[3]])c.length=9;const q=btoa(JSON.stringify(a)).replace(/=+$/,'');const s=leCodigo('ENC1.'+q+'.'+soma(q));return !!s&&s.time.length===S.time.length&&!Object.keys(s.pd).length})()"))
        # luta: carga, botão, painel sem estourar, dano
        for tam,foes in((1,"[novo('tatumbo3',30)]"),(2,"[novo('tatumbo3',30),novo('capibrejo3',30)]")):
            g.evaluate("([tam,sel])=>{achaPedra=()=>null;VEL=.02;window.__c=[];const cd=TELA._cd||(TELA._cd=TELA.despertar);TELA.despertar=function(B,a,vs){window.__c.push([a.lado,vs.length,B.rodada]);return cd.call(this,B,a,vs)};const f=eval(sel);for(const c of f){c.vi=70;c.hp=vidaMax(c);c.g=['ginga']}for(const c of S.time){c.vi=60;c.hp=vidaMax(c)}window.__v0=f.map(c=>c.hp);window.__f=f;void lutar({foes:f,selvagem:tam===1,tam,bioma:'mata',nome:tam===2?'Teste':null})}",[tam,foes]);t=time.time();est=0;viu=None;turno=0
            while time.time()-t<90:
                q=g.evaluate("""()=>{const d=document.querySelector('.dfs [data-m=blo]');if(d){d.click();return null}const b=document.querySelector('.bdsp');if(!document.querySelector('.gp')){pulaFala?.();if(!$('#cena').hidden)$('#cena').click();return null}
                 if(cmd.scrollHeight>cmd.clientHeight+2)return['estourou',cmd.scrollHeight,cmd.clientHeight];if(!b){const s=BAT.vez;return['sem',!!temDesp(s.c)]}return[b.disabled?'espera':'pronto',b.innerText,BAT.rodada,BAT.vez.cg]}""")
                if q and q[0]=='estourou':est=q;break
                if q and q[0]=='pronto':viu=q;g.screenshot(path=f'/tmp/dsp-{w}-{tam}.png');g.evaluate("document.querySelector('.bdsp').click()");break
                if q:g.evaluate("()=>{const s=[...document.querySelectorAll('.gp button:not(:disabled)')];(s.find(b=>b.dataset.k==='ginga')||s[0]).click()}")
                g.wait_for_timeout(25)
            ok(f'{n} {tam}x{tam}: painel cabe na tela',not est,est);ok(f'{n} {tam}x{tam}: pronto no 4º turno',bool(viu) and viu[2]==4 and viu[3]==4,viu)
            t=time.time()
            while time.time()-t<40 and not g.evaluate("window.__c.some(c=>!c[0])&&$('#cena').hidden&&!!document.querySelector('.gp,.dfs')"):g.evaluate("()=>{pulaFala?.();if(!$('#cena').hidden)$('#cena').click()}");g.wait_for_timeout(40)
            r=g.evaluate("[__c.filter(c=>!c[0]),__f.map((c,i)=>c.hp<__v0[i]),BAT?.campo[0][0]?.cg]");ok(f'{n} {tam}x{tam}: atinge {tam}',r[0] and r[0][0][1]==tam and all(r[1]),r)
            g.evaluate("()=>{for(const c of __f)c.hp=1;0}");t=time.time();ate(g)
        g.context.close()
    # todas as cenas: quadro a quadro, sem erro e nunca vazias
    g=pag(b,'Rafa',30,['brasito'])
    r=g.evaluate("""async()=>{const F=[],E=await Promise.all(['tatuira','brasito'].map(retratoDe)),t=document.createElement('canvas');t.width=216;t.height=240;const fin=Object.keys(BICHOS).filter(i=>temDesp({id:i,pd:1})),usadas=new Set();for(const id of fin){if(!DESPERTAR[id]||!CENAS.F[id]){F.push('sem cena '+id);continue}usadas.add(CENAS.F[id]);const m=await retratoDe(id);for(const n of[1,2])for(const p of['abre','golpe'])for(let k=0;k<=1.0001;k+=.02){try{CENAS.quadro(t,p,Math.min(1,k),{id,n:DESPERTAR[id].n,f:DESPERTAR[id].f,t:BICHOS[id].desp||BICHOS[id].t,lado:n-1,pd:n,pedra:1,m,e:E.slice(0,n),t0:k*3000})}catch(e){F.push(id+' '+p+' '+k.toFixed(2)+' '+e.message);break}
      const d=t.getContext('2d').getImageData(108,120,1,1).data;if(d[3]!==255){F.push(id+' transparente '+p+k.toFixed(2));break}}}return[F,fin.length,usadas.size]}""")
    ok('cena própria para cada criatura, sem erros',not r[0] and r[1]==r[2]>=32,r);print('nomes repetidos:',g.evaluate("(()=>{const n=Object.values(DESPERTAR).map(d=>d.n);return n.length-new Set(n).size})()"));b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400])
fim()
