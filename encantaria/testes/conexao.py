# a ligação entre os dois celulares: código errado, perda de mensagens, quedas, celular em segundo plano, intruso, sumiço
from base import *
servidores()
def lig(g):g.wait_for_selector('.lig.on')
try:
  with sync_playwright() as p:
    b=chrome(p);A=pag(b,'Rafa',30,['boitara3'],4000);B=pag(b,'Vini',34,['redemunho3'],4000,360,640)
    B.click('#dupla');B.fill('#cd','ZZZZ9');B.click('#entra');B.wait_for_timeout(16500);ok('código sem sala avisa','não respondeu' in B.inner_text('.lig'));B.click('#sai');B.wait_for_timeout(800);B.evaluate("capa()")
    cod=conecta(A,B);ok('conecta com um servidor fora do ar',True,cod)
    for g in(A,B):g.evaluate("()=>{for(const f of SALA.R.fios){const e=f.envia;f.envia=(t,b)=>Math.random()<.45?true:e(t,b)}}")
    t=time.time();A.click('#ir');ok('luta com 45% das mensagens perdidas',joga(A,B),f'{time.time()-t:.0f} s')
    nq=[0,0]
    def q(t):
        if t-nq[1]>2:nq[1]=t;nq[0]+=1;random.choice([A,B]).evaluate(random.choice(["SALA?.C?.cai()","SALA?.R?.fios.forEach(f=>f.derruba())"]))
    for i in range(3):lig(A);nq[1]=0;A.click('#ir');ok(f'luta {i+1} com quedas forçadas',joga(A,B,on=q),f'{nq[0]} quedas')
    B.evaluate("SALA.R.fios.forEach(f=>f.derruba())");B.click('#sai');A.wait_for_function("folha.innerText.includes('parceiro saiu')");ok('anfitrião vê que o parceiro saiu',True)
    A.evaluate("SALA.R.fios.forEach(f=>f.congela())");B.evaluate("capa()");B.click('#dupla');B.fill('#cd',cod);B.click('#entra');B.wait_for_timeout(5000);A.evaluate("SALA.R.fios.forEach(f=>f.descongela())");A.evaluate("void document.dispatchEvent(new Event('visibilitychange'))");lig(B);ok('entra depois que o anfitrião volta do WhatsApp',True)
    C=pag(b,'Intruso',10,['murucuta']);C.click('#dupla');C.fill('#cd',cod);C.click('#entra');C.wait_for_function("folha.innerText.includes('dois jogadores')");ok('terceiro jogador barrado',True)
    B.click('#sai');A.wait_for_function("folha.innerText.includes('parceiro saiu')");C.click('#sai');C.wait_for_timeout(800);C.evaluate("capa()");C.click('#dupla');C.fill('#cd',cod);C.click('#entra');lig(C);ok('outro parceiro entra na mesma sala',True);A.click('#ir')
    for i in range(50):A.evaluate(BOT);C.evaluate(BOT);A.wait_for_timeout(20)
    C.close();t=time.time();f=False
    while time.time()-t<70 and not f:f=A.evaluate(BOT)=='sala';A.wait_for_timeout(15)
    ok('parceiro some no meio e a luta termina',f,f'{time.time()-t:.0f} s');b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:300])
fim()
