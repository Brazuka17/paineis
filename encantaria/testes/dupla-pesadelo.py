# Pesadelo na dupla online: a carga maior do Despertar vale e aparece igual nos dois celulares
from base import *
servidores()
try:
  with sync_playwright() as p:
    b=chrome(p);A=pag(b,'Rafa',40,['boitara3','jaguareu3']);B=pag(b,'Vini',40,['redemunho3'],45000,360,640);conecta(A,B);A.click('#anda');B.click('#anda');pronto(A,B)
    for g in(A,B):g.evaluate("()=>{S.dif='pesadelo';for(const c of S.time)if(ehFinal(c.id))c.pd=2;SALA?.mandaEu?.();salva();window.__c=new Set();window.__t=new Set();window.__m=0}")
    A.wait_for_timeout(1200);pronto(A,B);id=A.evaluate("MP.gente.find(g=>g.time&&!g.bicho).id")
    def olha(t):
        for g in(A,B):g.evaluate("()=>{if(typeof BAT==='undefined'||!BAT||modo!=='luta')return;for(const l of BAT.vivos(0))if(temDesp(l.c)){__c.add(cheio(l));__m=Math.max(__m,l.cg||0)}for(const l of BAT.vivos(1))__t.add(cheio(l));for(const e of document.querySelectorAll('.hud .dsp'))window.__p=Math.max(window.__p||0,e.querySelectorAll('i').length)}")
    A.evaluate("id=>{const g=GENTE.find(q=>q.id===id);g.time=[['jaguareu3',55],['tatumbo3',55]]}",id);B.evaluate("id=>{const g=GENTE.find(q=>q.id===id);g.time=[['jaguareu3',55],['tatumbo3',55]]}",id)
    chama(A,id);A.click('[data-v=s]',timeout=9000);ok('a luta termina',roda([A,B],150,.1,on=olha))
    for n,g in(('anfitrião',A),('convidado',B)):
        z=g.evaluate("[[...__c],[...__t],__m,window.__p]");ok(f'{n}: 5 pontos no time e 4 no rival',z[0]==[5] and z[1]==[4] and z[3]==5,z)
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400])
fim()
