# Espaço fixo da arma na barra
from incursao import *
with sync_playwright() as p:
    for toque in(1,0):
        g=pag(p,800,360,toque);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ);J("novo();$('#ir')?.click()");print('# toque' if toque else '# computador')
        def c(n,q):
            try:r=J("(()=>{"+q+"})()")
            except Exception as e:r=str(e)[:300]
            ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
        J("fecha();$('#tuto').hidden=true;window.H=()=>{mudou();hud(.1);const e=$('#barra .arm');return e}")
        c('mãos vazias mostra o punho',"S.eq.arma=null;const e=H();return[$('#barra').lastElementChild===e&&e.querySelector('img').alt==='Punho'&&e.querySelector('img').src===ICOG.mao,e.innerHTML.slice(0,80)]")
        c('com espada, mostra a espada',"S.eq.arma=novoItem('espada',9);const e=H();return[e.querySelector('img').alt===nomeDe(S.eq.arma)&&e.innerText.includes('9'),e.innerText]")
        c('trocar a arma troca o espaço',"S.eq.arma=novoItem('martelo',11);return H().querySelector('img').alt===nomeDe(S.eq.arma)")
        J("S.inv[0]={i:'tabua',n:20};J.sel=0;H()")
        if toque:J("document.querySelector('#barra .arm').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))")
        else:J("rodando=true");g.keyboard.press('Digit9')
        c('escolher deixa a arma na mão',"H();roda(2);naMao();return[J.sel===-1&&EU.vv?.i==='martelo'&&$('#barra .arm').classList.contains('on'),J.sel,EU.vv]")
        c('botão de usar não põe bloco nem mexe na mochila',"const a=JSON.stringify(S.inv);J.pit=-.9;roda(.1);usar();return JSON.stringify(S.inv)===a&&S.eq.arma.i==='martelo'")
        c('largar não tira a arma',"const a=S.eq.arma;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyQ'}));return S.eq.arma===a")
        c('a roda passa por ele e volta',"J.sel=7;const w=d=>dispatchEvent(new WheelEvent('wheel',{deltaY:d}));w(1);const a=J.sel;w(1);const b=J.sel;w(-1);const d=J.sel;w(-1);return[a===-1&&b===0&&d===-1&&J.sel===7,a,b,d,J.sel]")
        c('mundo carregado com arma começa com ela na mão',"const o=limpaS(JSON.parse(pacote0()));comeca(o);return J.sel===-1")
        for w,h in((800,360),(640,360),(390,780),(1280,720),(915,412)):
            g.set_viewport_size({'width':w,'height':h});J("$('#tuto').hidden=true;$('#cartaz').hidden=true;$('#ir')?.click();S.nv=20;J.sel=-1;H();$('#busar').hidden=false;monta();quad()");g.wait_for_timeout(150)
            r=J("""(()=>{const R=q=>$(q).getBoundingClientRect(),a=R('#barra .arm'),m=R('#bmoch'),b=R('#barra');const fora=b.left<0||m.right>innerWidth;const bate=[...document.querySelectorAll('#bts button,#vara')].filter(e=>!e.hidden&&e.offsetWidth).filter(e=>{const r=e.getBoundingClientRect();return[b,m].some(q=>q.left<r.right-3&&q.right>r.left+3&&q.top<r.bottom-3&&q.bottom>r.top+3)}).map(e=>e.id);return[!fora&&m.left>=a.right-1&&m.left-a.right<16&&!bate.length,fora,m.left-a.right,bate]})()""")
            ok(f'{w}x{h}: ao lado da mochila, sem cobrir nada',r[0],r);g.screenshot(path=f'/tmp/ar_{w}_{toque}.png')
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
