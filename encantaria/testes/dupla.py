# a história em dupla: andar juntos, chamar, recusar, cancelar, chamar ao mesmo tempo, sair no meio
from base import *
servidores()
def sim(g):g.click('[data-v=s]')
def aviso(g):g.wait_for_selector('[data-v=k]');t=g.inner_text('#folha .corpo p');g.click('[data-v=k]');return t
def mapa(g,m):g.evaluate("m=>{S.m=m;S.x=5;S.y=19;ANDA.t=1;brilhos=[];explora()}",m)
try:
  with sync_playwright() as p:
    b=chrome(p);A=pag(b,'Rafa',30,['boitara3','jaguareu3']);B=pag(b,'Vini',34,['redemunho3','capibrejo3'],45000,360,640);cod=conecta(A,B)
    A.click('#anda');B.wait_for_function("document.querySelector('#anda').innerText.includes('já está no mapa')");ok('sala avisa que o parceiro já está no mapa',True)
    chama(A,'jurema');ok('chamar quem está na sala explica o motivo','está na sala' in aviso(A))
    B.click('#anda');pronto(A,B);A.evaluate("tenta(0,1)||tenta(1,0)||tenta(0,-1)||tenta(-1,0)");A.wait_for_timeout(900);a=st(A);ok('posição aparece no outro celular',[a['x'],a['y']]==st(B)['P'][2:4])
    B.evaluate("void(window.__nega=1)");chama(A,'jurema');sim(A);t=time.time()
    while time.time()-t<20 and 'preferiu' not in A.inner_text('#folha'):B.evaluate(B2);A.wait_for_timeout(40)
    ok('recusa avisa quem chamou','preferiu' in aviso(A));B.evaluate("void(window.__nega=0)");ok('livres depois da recusa',roda([A,B],10))
    chama(A,'jurema');sim(A);B.wait_for_function("/chamou/.test(folha.innerText)");A.click('[data-v=n]');B.wait_for_function("folha.hidden");ok('cancelar fecha o convite do outro',roda([A,B],10))
    def vence(w,id,n=15):
        for i in range(n):
            pronto(A,B);chama(w,id);sim(w)
            if not roda([A,B]):return False
            f=[g.evaluate("id=>!!S.f[id]",id) for g in(A,B)]
            if f[0]!=f[1]:return False
            if f[0]:return True
        return False
    ok('anfitrião chama e a vitória vale para os dois',vence(A,'jurema'));ok('convidado chama e a vitória vale para os dois',vence(B,'bento'))
    pronto(A,B);chama(A,'caio');chama(B,'caio')
    for g in(A,B):g.evaluate("void document.querySelector('[data-v=s]').click()")
    ok('os dois chamam ao mesmo tempo',roda([A,B]) and A.evaluate("!!S.f.caio")==B.evaluate("!!S.f.caio"))
    pronto(A,B);n=B.evaluate("window.__at||0");B.evaluate("brilhos.length||povoa();void selvagem(brilhos[0])");B.wait_for_function("modo==='luta'");chama(A,'caio');sim(A);ok('convite espera a luta solo do parceiro acabar',roda([A,B]) and B.evaluate("window.__at||0")==n+1)
    # item equipado no meio da caminhada vale na luta seguinte, para os dois, e o d4 aparece nas duas telas
    for g in(A,B):g.evaluate("()=>{window.__lend=0;const r=TELA.rolaExtra;TELA.rolaExtra=function(b,o){if(o.papel==='lend')window.__lend++;return r.call(this,b,o)}}")
    pronto(A,B);B.evaluate("S.len.maraca=1;S.eq='maraca';0");B.evaluate("SALA.mandaEu()");boa=True
    for i in range(5):
        pronto(A,B);chama(A,'caio');sim(A);boa=boa and roda([A,B])
        if A.evaluate('__lend'):break
    ok('Cachimbo do convidado rola na luta em dupla',boa and A.evaluate('__lend')>0 and A.evaluate('__lend')==B.evaluate('__lend'),A.evaluate('__lend'));B.evaluate("()=>{S.eq=null;S.len={};salva()}")
    ok('chefe em dupla',vence(B,'chefe'));ok('item lendário para os dois',st(A)['len']==st(B)['len']=='maraca')
    for g in(A,B):g.evaluate("S.x=8;S.y=1;ANDA.t=1;void tenta(0,-1)")
    A.wait_for_timeout(1500);ok('a passagem abre para os dois',roda([A,B],30) and st(A)['m']==st(B)['m']=='amazonia')
    mapa(B,'clareira');A.wait_for_function("SALA.P.m==='clareira'");chama(A,'caua');ok('mapas diferentes: diz onde o parceiro está','Aldeia' in aviso(A) and 'Aldeia' in A.inner_text('#parc'));mapa(B,'amazonia');pronto(A,B)
    # a ligação cai com o convite na tela
    A.wait_for_function("SALA.P.m==='amazonia'");chama(A,'caua');sim(A);B.wait_for_function("/chamou/.test(folha.innerText)")
    for g in(A,B):g.evaluate("SALA.R.fios.forEach(f=>f.derruba())")
    ok('queda com o convite aberto',roda([A,B],150))
    # voltar à sala, trocar de monstro e fazer uma batalha avulsa
    pronto(A,B);A.click('#parc');A.wait_for_function("folha.innerText.includes('está no mapa')");ok('batalha avulsa travada com o parceiro no mapa',A.is_disabled('#ir'))
    B.click('#parc');A.wait_for_function("!document.querySelector('#ir').disabled");A.click('#ir');ok('batalha avulsa pela sala',joga(A,B));A.wait_for_selector('.lig.on');A.click('#anda');B.wait_for_selector('#anda');B.click('#anda');pronto(A,B)
    # anfitrião começa a avulsa no mesmo instante em que o convidado sai andando
    A.click('#parc');B.click('#parc');A.wait_for_function("!document.querySelector('#ir').disabled");A.evaluate("void $('#ir').click()");B.evaluate("void $('#anda')?.click()")
    t=time.time();f=0
    while time.time()-t<150 and f<6:
        x=[g.evaluate(B2) for g in(A,B)];f=f+1 if x[0]=='sala' and x[1] in('livre','sala') else 0;A.wait_for_timeout(12)
    ok('avulsa começa enquanto o convidado sai andando',f>=6,x)
    if A.query_selector('#anda'):A.click('#anda')
    if B.evaluate("!!document.querySelector('#anda')"):B.click('#anda')
    pronto(A,B)
    # convidado sai da dupla pela capa; anfitrião continua a história
    A.evaluate("brilhos.length||povoa();void selvagem(brilhos[0])");A.wait_for_function("modo==='luta'");B.click('#parc');B.click('#sai');ok('parceiro sai e o outro segue a luta sozinho',roda([A],60) and A.inner_text('#parc')=='Esperando parceiro');ok('quem saiu volta ao jogo',B.evaluate("modo==='mundo'&&!ocupado&&!SALA&&!$('#parc')"))
    B.evaluate("capa()");B.click('#dupla');B.fill('#cd',cod);B.click('#entra');B.wait_for_selector('.lig.on');B.click('#anda');pronto(A,B);ok('volta para a mesma sala com o anfitrião andando',True)
    # anfitrião some de vez no meio da luta em dupla
    chama(B,'caua');sim(B);t=time.time()
    while time.time()-t<20 and B.evaluate("modo")!='luta':A.evaluate(B2);B.evaluate(B2);A.wait_for_timeout(20)
    A.close();t=time.time();f=0
    while time.time()-t<170 and f<8:f=f+1 if B.evaluate(B2)=='livre' and B.evaluate("!SALA") else 0;B.wait_for_timeout(100)
    ok('anfitrião some e o convidado volta ao jogo',f>=8,f'{time.time()-t:.0f} s');b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400])
fim()
