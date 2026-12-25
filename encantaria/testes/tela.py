
import subprocess,time,sys,os
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
errs={};LIM=float(sys.argv[1])
CHECA="""()=>{ // confere a tela contra o estado da luta
 const B=BAT,E=[];if(!B||modo!=='luta')return E;const t=!!document.querySelector('.gp');if(!t)return E;
 const campo=[...B.campo[0],...B.campo[1]].filter(Boolean),ks=new Set(campo.map(chv));
 for(const k of LU.atores.keys())if(!ks.has(k))E.push('modelo sobrando em campo: '+LU.atores.get(k).id);
 for(const l of campo){const a=LU.atores.get(chv(l));if(!a){E.push('modelo faltando: '+l.c.id);continue}if(a.id!==l.c.id)E.push('modelo trocado');if(a.esc<.98)E.push('modelo encolhido '+a.esc);if(Math.abs(a.dx)+Math.abs(a.dy)+Math.abs(a.dz)>.02)E.push('modelo fora do lugar');if(a.flash)E.push('piscando')}
 for(const s of[0,1])for(const l of B.times[s]){const h=l.c.hp;if(!(h>=0&&h<=vidaMax(l.c))||!Number.isInteger(h))E.push('vida invalida '+h+'/'+vidaMax(l.c)+' '+l.c.id);for(const k in l.cond)if(!COND[k])E.push('cond '+k)}
 if(document.querySelector('.dd'))E.push('dado esquecido na tela');window.__fo=LU.foco?(window.__fo||0)+1:0;if(__fo>4)E.push('camera presa k='+LU.foco.k);if(LU.treme)E.push('tremendo');
 if(!$('#faixa').hidden||!$('#corte').hidden)E.push('faixa presa');
 if($('#hudF').querySelectorAll('button').length!==B.campo[1].filter(Boolean).length)E.push('fichas do rival');if($('#hudM').querySelectorAll('.hud[data-f]').length!==B.campo[0].filter(Boolean).length)E.push('suas fichas');
 if(cmd.scrollHeight>cmd.clientHeight+2)E.push('painel estourou '+cmd.scrollHeight+'/'+cmd.clientHeight);
 if(B.insp.some(n=>n<0||n>3))E.push('inspiracao '+B.insp);for(const k in S.itens)if(!(S.itens[k]>=0))E.push('item negativo '+k);
 if(/NaN|undefined|null|\\[object/.test($('#app').innerText))E.push('texto quebrado: '+$('#app').innerText.match(/.{0,30}(NaN|undefined|null|\\[object).{0,20}/)[0]);
 return[...new Set(E)]}"""
BOT="""()=>{const v=e=>e&&!e.disabled&&e.offsetParent!==null,q=s=>[...document.querySelectorAll(s)].filter(v),r=a=>a[Math.random()*a.length|0];
 if(!$('#dica').hidden){$('#dica .bt').click();return 1}
 if(!folha.hidden){const b=q('#folha [data-v]').filter(e=>!['x','d','n'].includes(e.dataset.v));r(b)?.click();return 1}
 if(!cx2.hidden){cx2.click();return 1} if(modo!=='luta')return ocupado?1:0;
 const d=q('.dfs button[data-m]');if(d.length){if(Math.random()<.3)$('#iv')?.click();r(q('.dfs button[data-m]')).click();return 1}
 if(q('.gp').length){const u=Math.random();window.__n=(window.__n||0)+1;
  if(u<.22&&q('[data-a=troca]').length){q('[data-a=troca]')[0].click();window.__t=(window.__t||0)+1;Math.random()<.85?r(q('.op button')).click():$('#vt').click();return 1}
  if(u<.34){q('[data-a=item]')[0].click();const o=q('.op button');if(!o.length||Math.random()<.2){$('#vt').click();return 1}r(o).click();const z=q('.op button');z.length?r(z).click():$('#vt').click();return 1}
  if(u<.5&&q('[data-a=combo]').length){if(Math.random()<.4)$('#iv').click();q('[data-a=combo]')[0]?.click();return 1}
  if(u<.62&&q('[data-a=enc]').length){q('[data-a=enc]')[0].click();const o=q('.op button');o.length?o[0].click():$('#vt').click();return 1}
  if(u<.66&&q('.rb').length){window.__t=(window.__t||0)+1;r(q('.rb')).click();return 1}if(u<.67&&q('[data-a=fuga]').length){q('[data-a=fuga]')[0].click();return 1}
  if(u<.72&&$('#lev'))$('#lev').click();if(u<.8)$('#iv').click();if(Math.random()<.4)r(q('#hudF [data-f]'))?.click();r(q('.gp button'))?.click();return 1}
 const o=q('.op button');if(o.length){r(o).click();return 1}pulaFala?.();return 1}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    t0=time.time();lutas=0;tot=[0,0]
    for w,h in((411,803),(360,640),(393,760)):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True).new_page();g.set_default_timeout(20000)
        g.on('pageerror',lambda e:errs.__setitem__('JS '+str(e)[:200],errs.get('JS '+str(e)[:200],0)+1))
        g.goto('http://localhost:8765/');g.wait_for_timeout(500);g.evaluate("GL.render=()=>{};S=zero();S.dicas.aula=1;S.len.maraca=1;S.eq='maraca';opcoes();VEL=.004;window.R=n=>Array.from({length:n},()=>{const lv=2+Math.random()*24|0;return novo(formaNoNivel(sorteia(BASES),lv),lv)})")
        fim=t0+LIM*((411,360,393).index(w)+1)/3
        while time.time()<fim:
            g.evaluate("""()=>{const k=Math.random();S.time=R(1+Math.random()*4|0);S.ref=[];if(Math.random()<.3)S.time.forEach((c,i)=>{if(i&&Math.random()<.5)c.hp=0});if(Math.random()<.2&&S.time.length>1)S.time[0].hp=0;S.itens={pix:4,garapa:3,guarana:2,rapadura:2};S.dif=sorteia(Object.keys(DIFICULDADES));
              ocupado=true;const o=k<.4?{foes:R(1),selvagem:true,bioma:'mata',esperto:.6}:k<.9?{tam:2,foes:R(1+Math.random()*4|0),nome:'Teste',g:{id:'jurema',n:'T',pr:5,fim:'ok'},bioma:'mata',esperto:1}:{foes:[novo('mapingor',14)],g:GENTE.at(-1),bioma:'noite',esperto:1};
              if(o.selvagem&&Math.random()<.4)o.foes[0].hp=Math.max(1,o.foes[0].hp*.15|0);lutar(o).finally(()=>{ocupado=false;window.__f=(window.__f||0)+1})}""")
            k=time.time()
            while g.evaluate("ocupado"):
                for e in g.evaluate(CHECA):
                    if e not in errs:g.screenshot(path=f'/tmp/bug{len(errs)}.png')
                    errs[e]=errs.get(e,0)+1
                if g.evaluate('!(LU.foco&&document.querySelector(".gp"))'):g.evaluate(BOT)
                g.wait_for_timeout(8)
                if time.time()-k>40:
                    errs['TRAVOU: '+g.evaluate("cmd.innerText.slice(0,80)+'|'+folha.innerText.slice(0,80)")]=1;g.screenshot(path='/tmp/trava.png');break
            else:
                lutas+=1
                if g.evaluate("S.time.some(c=>!(c.hp>=0&&c.hp<=vidaMax(c))||!Number.isInteger(c.hp))"):errs['vida invalida depois da luta']=errs.get('vida invalida depois da luta',0)+1
                continue
            break
        x=g.evaluate("[__n||0,window.__t||0]");tot=[tot[0]+x[0],tot[1]+x[1]]
    b.close()
finally: srv.kill()
print('lutas',lutas,'jogadas',tot[0],'trocas',tot[1])
for k,v in sorted(errs.items(),key=lambda q:-q[1]):print(v,'x',k)
print('RESULTADO:',f'{len(errs)} problemas' if errs else 'tudo certo');sys.exit(bool(errs))
