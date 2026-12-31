# PC: nenhum botão do jogo depende de clique. Cada um tem selo à vista e a tecla do selo funciona, também em notebook com tela de toque
from base import *
from celular import AJ
VE="""window.selT=b=>{const k=b.querySelector('kbd');if(k&&k.offsetWidth){const r=k.getBoundingClientRect(),t=document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2);return t.some(e=>e===k||e===b)?k.textContent:''}for(const w of['::before','::after']){const c=getComputedStyle(b,w),t=c.content.replace(/"/g,'');if(t&&t!=='none'&&t!=='normal'&&!t.startsWith('attr')&&c.display!=='none'&&+c.zIndex!==-1&&/^[A-Z0-9][a-z]*$/.test(t))return t}return b.matches('#barra button')?b.innerText.trim()[0]||'1':''}"""
if __name__=='__main__':
  with sync_playwright() as p:
    for nome,tq in(('PC',False),('notebook com toque',True)):
        g=pag(p,1366,650,1,tq);J=g.evaluate;k=g.keyboard
        J("RAIO=2;"+PARA+";"+VE+";"+AJ+"novo();$('#ir').click();$('#tuto').hidden=true;monta();S.mis=20;S.aviso=99;S.nv=60;S.cl='mago';S.c2='necromante';S.mo={t:['cavalo'],a:'cavalo'};S.c.tuto=S.c.dicaTal=S.c.dicaT=S.c.dicaC2=S.c.dicaGm=S.c.dicaMk=1;S.fome=20;S.sede=20;S.hp=30;da(S,'assada',2);da(S,'bandagem',2);J.imune=1e9;mudou();filaC.length=0;0")
        if tq:
            ok(nome+': começa como celular',J("toque===true"));J("0");k.press('v');ok('  a primeira tecla liga o modo PC',J("!toque&&document.body.classList.contains('pc')&&$('#hud').classList.contains('rato')"))
        J("filaC.length=0;cartT=0;$('#cartaz').hidden=true;S.su=100;J.usoT=0;roda(.5);filaC.length=0;cartT=0;$('#cartaz').hidden=true;quad();0")
        f=J("[...document.querySelectorAll('#hud button')].filter(b=>b.offsetWidth&&!b.closest('#barra')&&!b.closest('#efeitos')&&getComputedStyle(b).opacity>.05&&!selT(b)).map(b=>b.id||b.textContent)");ok(nome+': todo botão do HUD tem selo',not f,f)
        def fal():J("fecha();falaL.length=0;falaT=0;cartT=0;filaC.length=0;fala('torin','O que vai ser hoje?',1);animaFala(.1);0")
        fal();ok('  conversa: selos 1 e 2 à vista',J("[...document.querySelectorAll('#fala [data-h]')].map(selT).join()")=='1,2',J("[...document.querySelectorAll('#fala [data-h]')].map(selT).join()"));g.wait_for_timeout(300);g.screenshot(path=f'/tmp/tc_{int(tq)}.png')
        J("J.sel=4;0");k.press('2');ok('  2 fecha sem trocar o item',J("$('#fala').hidden&&J.sel===4&&$('#painel').hidden"));fal();k.press('1');ok('  1 abre a Forja',J("$('#fala').hidden&&!$('#painel').hidden&&P.aba==='forja'"),J("P.aba"))
        J("fecha();falaT=0;fala('lyra','Só um recado.');animaFala(.1);0");k.press('1');ok('  recado sem escolha: 1 ainda escolhe o item',J("J.sel===0&&!$('#fala').hidden"));k.press('Enter');ok('  Enter fecha',J("$('#fala').hidden"))
        J("mostraVoto([7,'Ana','Dormir','Passar a noite?',0]);0");ok('  voto tem Y e N',J("[...document.querySelectorAll('#voto [data-v]')].every(b=>getComputedStyle(b,'::after').content.length===3)"));J("tiraVoto();0")
        for a in ['menu','mochila','cria','forja','classe','mapa','missoes','merc','inf','sala']:
            J(f"fecha();try{{abre('{a}')}}catch(e){{}};0");g.wait_for_timeout(120)
            r=J("(()=>{const l=botoesP();return{n:l.length,mal:l.filter((b,i)=>b.dataset.n!=i+1||getComputedStyle(b,'::after').content!==`\"${i+1}\"`).length,pan:!$('#painel').hidden}})()");ok(f'  janela {a}: {r["n"]} botões com número',r['mal']==0,r);not tq and g.screenshot(path=f'/tmp/tj_{a}.png')
        J("fecha();abre('menu');window.CL=0;const b=botoesP()[1];b.addEventListener('click',e=>{e.stopImmediatePropagation();CL++},true);0");k.press('2');a=J("CL");g.wait_for_timeout(450);k.press('2');ok('  número aciona o botão, e não logo ao abrir',a==0 and J("CL")==1,[a,J("CL")])
        J("fecha();0");k.press('i');ok('  I explica os efeitos',J("$('#avisos').textContent.length>5"))
        if tq:g.touchscreen.tap(700,300);ok('  tocar na tela volta ao modo celular',J("toque===true&&!document.body.classList.contains('pc')"))
        ok('  sem erros',not errs,errs[:3]);g.context.browser.close()
    print('RESULTADO:',falhas or 'tudo certo')
