# Como conseguir: todo item tem fonte escrita, e o botão abre em todas as telas
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,1280,720,1,False);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+"novo();$('#ir').click();S.nv=60;S.cl='mago';S.inv[8]=novoItem('cajado',20,{mn:4});S.inv[9]={i:'alma',n:1};S.inv[10]={i:'ferro',n:3};0")
    r=J("Object.keys(IT).filter(i=>i!=='mao'&&!fontesDe(i).length)");ok('todo item tem ao menos uma fonte',not r,r)
    r=J("Object.keys(IT).filter(i=>/undefined|null|NaN|object/.test(JSON.stringify(fontesDe(i).map(f=>f.slice(0,2)))))");ok('nenhum texto quebrado',not r,r)
    print('   ',J("['alma','ferro','estelar','gm_rubi3','blindado','monsyl','obsviva','couro'].map(i=>i+': '+fontesDe(i).map(f=>f[0]+' '+f[1]).join(' | '))"))
    J("abre('forja');P.of='cria';P.tq=3;desenhaPainel()");g.wait_for_timeout(950);g.click('.det .cmo[data-q=alma]');ok('Torin: tocar na Brasa abre',J("/Desfaça um Lendário/.test($('#como')?.innerText||'')"));g.wait_for_timeout(200);g.screenshot(path='/tmp/fx1.png');g.click('[data-a=comox]');ok('  fecha',J("!$('#como')"))
    J("abre('criar');P.fil='base';desenhaPainel()");g.wait_for_timeout(950);n=J("S.inv.filter(s=>s?.i==='bancada').length");g.click('.rec .cmo');ok('receita: abre sem criar nada',J("!!$('#como')")and J("S.inv.filter(s=>s?.i==='bancada').length")==n);g.click('#como .cmo') if J("!!$('#como .cmo')") else None;ok('  material de material também',J("!!$('#como')"));g.mouse.click(300,30);g.wait_for_timeout(100);ok('  tocar fora fecha',J("!$('#como')"),J("$('#como')?.innerText"))
    J("abre('mochila');P.sel={k:9};desenhaPainel()");g.wait_for_timeout(950);g.click('.det [data-a=como]');ok('Mochila: detalhe tem o botão',J("!!$('#como')"));J("P.sel={k:8};fechaComo();desenhaPainel()");g.click('.det [data-a=como]');ok('  peça também',J("/Torin/.test($('#como').innerText)"));g.keyboard.press('Escape');g.wait_for_timeout(100);ok('  Esc não deixa sobra',J("!$('#como')"))
    J("S.nv=120;S.dep={};da(S,'pedra',500);juntaDep();abre('mochila');P.sel={d:'pedra'};desenhaPainel()");g.wait_for_timeout(950);g.click('.det [data-a=como]');ok('Depósito também',J("!!$('#como')"))
    g.set_viewport_size({'width':800,'height':360});J("abreComo('gm_rubi2')");g.wait_for_timeout(200);g.screenshot(path='/tmp/fx2.png');ok('cabe no celular',J("(()=>{const r=$('.cmx').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()"))
    J("fecha();S.dep=null;abre('criar');P.fil='base';desenhaPainel()");g.wait_for_timeout(300);g.screenshot(path='/tmp/fx3.png');ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
