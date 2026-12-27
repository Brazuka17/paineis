# versão nova chega com o jogo aberto: troca sozinho no mapa parado, espera na batalha e no menu, e volta para o mesmo lugar
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p);g=pag(b,'Rafa',30,['brasito'])
    # quem ainda não tem jogo salvo não vê Continuar, então o de pag já serve
    g.evaluate("GL.render=()=>{};for(const k in MAPAS)S.dicas[k]=1;salva();0")
    ok('a capa mostra a versão',g.evaluate("document.querySelector('.ver')?.textContent===`versão ${VERSAO}`"))
    if g.evaluate("modo")=='capa':g.click('#cont');g.wait_for_timeout(900)
    g.evaluate("window.__a=1;folha.hidden=false;chegouVersao()");g.wait_for_timeout(2500);ok('com menu aberto, espera',g.evaluate("window.__a")==1)
    g.evaluate("folha.hidden=true;modo='luta';0");g.wait_for_timeout(2500);ok('no meio da luta, espera',g.evaluate("window.__a")==1)
    g.evaluate("SALA={};modo='mundo';0");g.wait_for_timeout(2500);ok('na dupla, espera',g.evaluate("window.__a")==1)
    pos=g.evaluate("SALA=null,[S.m,S.x,S.y]");g.wait_for_timeout(3000);g.wait_for_function("typeof modo!=='undefined'&&modo==='mundo'&&!window.__a");g.wait_for_timeout(500)
    ok('parado no mapa, troca e volta sozinho para o mesmo lugar',g.evaluate("[window.__a||0,modo,folha.hidden,S.m,S.x,S.y]")==[0,'mundo',True]+pos,g.evaluate("[window.__a||0,modo,folha.hidden,S.m,S.x,S.y]"))
    g.wait_for_timeout(3000);ok('troca uma vez só',g.evaluate("modo")=='mundo' and not g.evaluate("sessionStorage.getItem('encantaria-volta')"))
    antes=g.evaluate("JSON.stringify(S.time)");g.evaluate("window.__a=1;void forcaVersao()");g.wait_for_timeout(1500);g.wait_for_function("typeof carrega==='function'&&!window.__a&&modo==='capa'")
    ok('atualizar pelo botão não perde nada',g.evaluate("window.__a||0")==0 and g.evaluate("JSON.stringify(carrega().time)")==antes)
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400])
fim()
