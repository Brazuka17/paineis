# instala, abre sem internet, atualiza sem perder o jogo e não toca nos caches dos outros apps
from base import *
import re,subprocess
impr=lambda:subprocess.run([sys.executable,os.path.join(JOGO,'ferramentas','impressoes.py'),JOGO],check=True,stdout=-3)
sw=os.path.join(JOGO,'sw.js');orig=open(sw).read();jg=os.path.join(JOGO,'jogo.js');jo=open(jg).read()
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':360,'height':780});g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));L=U.replace('127.0.0.1','localhost')
        g.goto(L);g.evaluate("caches.open('paineis-v1').then(()=>caches.open('encantaria-v40'))");g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(1500);g.evaluate("window.FIXO=1;$('#ir').click();da(S,'cristal',9);salvar()")
        c.set_offline(True);g.reload();g.wait_for_function('typeof S!=="undefined"&&S');ok('abre sem internet com o progresso',g.evaluate("conta(S,'cristal')")==9);c.set_offline(False)
        open(jg,'w').write(jo+'\nwindow.NOVA=1;');open(sw,'w').write(__import__('re').sub(r"V='rancor-v\d+'","V='rancor-v999'",orig));impr();g.evaluate("$('#ir').click();rodando=true;navigator.serviceWorker.getRegistration().then(r=>r.update())");g.wait_for_timeout(5000);ok('com o jogo aberto, avisa da versão nova',g.evaluate("novaV===1&&/Versão nova do jogo/.test(painelRec())"));g.evaluate("$('#tuto').hidden=true;abre('mochila');desenhaPainel();0");ok('  e mostra o botão',g.evaluate("!!$('[data-a=atualiza]')"));g.screenshot(path='/tmp/nova.png');g.evaluate("fecha();atualiza()");g.wait_for_timeout(4500);ok('versão nova entra sozinha',g.evaluate("window.NOVA===1"));ok('progresso continua',g.evaluate("conta(S,'cristal')")==9);k=g.evaluate("caches.keys()");ok('não mexe nos outros apps','paineis-v1' in k and 'encantaria-v40' in k and k.count('rancor-v999')==1 and len([q for q in k if q!='rancor-som-3'])==3,k)
        g.evaluate("localStorage.setItem('teste1-v1',localStorage.getItem('rancor-v1'));PARADO=1;rodando=false;localStorage.removeItem('rancor-v1')");g.reload();g.wait_for_function('typeof S!=="undefined"&&S');ok('progresso da prévia é aproveitado',g.evaluate("conta(S,'cristal')")==9);ok('sem erros',not errs,errs[:3])
finally:open(sw,'w').write(orig);open(jg,'w').write(jo)
print('RESULTADO:',falhas or 'tudo certo')
