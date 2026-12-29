# Obras pagas: consertar o que o Cerco quebrou e reforçar a base
import sys,os
from base import *
AJ=open(os.path.join(JOGO,'testes','alianca.py')).read().split('AJ="""')[1].split('"""')[0]
AJ2="""window.ini=(p,n)=>{base(p,n);S.hi.on=0;S.din=500;filaC.length=0;cartT=0;S.tj=0;const[X,Y,Z]=S.est;window.X=X;window.Y=Y;window.Z=Z};window.anda=(s=60)=>{let t=0;while(S.pdr&&t<s){vigiaPdr(.25);t+=.25}return t};window.quebra=(x,y,z)=>{while(!quebraPov(x,y,z,60,null)&&W.le(x,y,z));};0"""
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,1280,720,1,False);J=g.evaluate;J("RAIO=3;"+PARA+";0");J("$('#ir')?.click();0");J(AJ+";0");J(AJ2)
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:500]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    c('anota o que o inimigo quebra, uma vez cada',"ini();for(const h of[0,1])quebra(X+3,Y+h,Z);W.poe(X+3,Y,Z,B.tabua);quebra(X+3,Y,Z);return[S.qb.length===8&&S.qb[3]===B.tabua,S.qb]")
    c('o que o jogador tira não conta',"mudaBloco(X-3,Y,Z,0);return S.qb.length===8")
    c('consertar cobra e refaz igual',"const d=S.din,k=custoQb();const a=consertaB();const t=anda();return[a&&S.din===d-k&&k>=1&&W.le(X+3,Y,Z)===B.tabua&&W.le(X+3,Y+1,Z)===B.tabua&&W.le(X-3,Y,Z)===0&&!S.qb.length&&!S.pdr,k,t]")
    c('o que você já refez sai da conta',"quebra(X+3,Y,Z);quebra(X+3,Y+1,Z);mudaBloco(X+3,Y,Z,B.tijolo);const q=quebrados();return[q.length===1&&q[0][1]===Y+1,q]")
    c('rachados também',"ini();quebraPov(X+3,Y,Z,3,null);const r=rachados().length,q=consertaB();return[r===1&&q&&!danoBl.size&&!S.pdr,r]")
    c('sem dinheiro não faz nem cobra',"ini();S.din=0;quebra(X+3,Y,Z);return[!consertaB()&&S.din===0&&!S.pdr&&quebrados().length===1,S.din]")
    c('estandarte não entra; baú volta vazio, e os itens ficam com você',"ini();W.poe(X+2,Y,Z+2,B.bau);S.baus[chB(X+2,Y,Z+2)]=Array(24).fill(null);S.baus[chB(X+2,Y,Z+2)][0]={i:'ferro',n:7};const f=conta(S,'ferro');quebra(X+2,Y,Z+2);anotaQb(X,Y,Z,B.estandarte);const n=quebrados().length;consertaB();anda();return[n===1&&W.le(X+2,Y,Z+2)===B.bau&&S.baus[chB(X+2,Y,Z+2)].length===24&&S.inv.some(s=>s?.i==='ferro'&&s.n>=7),n]")
    c('a balista volta a funcionar',"ini();W.poe(X+2,Y,Z+2,B.balista);S.bal=[[X+2,Y,Z+2]];quebra(X+2,Y,Z+2);const a=S.bal.length;consertaB();anda();return[a===0&&S.bal.length===1&&W.le(X+2,Y,Z+2)===B.balista,a,S.bal]")
    c('jogador no lugar: espera ele sair',"ini();quebra(X+3,Y,Z);J.x=X+3.5;J.z=Z+.5;J.y=Y;consertaB();for(let i=0;i<20;i++)vigiaPdr(.25);const a=!W.le(X+3,Y,Z)&&!!S.pdr;J.x=X+1.5;J.z=Z+1.5;anda();return[a&&W.le(X+3,Y,Z)===B.tabua,a]")
    c('reforço por fora é menor que o da casa toda',"ini();const a=listaRef('mad',1).length,b=listaRef('mad',0).length;return[a>0&&b>a&&listaRef('tij',0).length===0,a,b]")
    c('reforçar troca madeira por tijolo e cobra o combinado',"const l=listaRef('mad',1),o=contaRef('mad',l.length,0),d=S.din;reforcaB('mad',1,0);anda();return[l.every(q=>W.le(q[0],q[1],q[2])===B.tijolo)&&S.din===d-o.c&&!listaRef('mad',1).length&&S.est&&W.le(X,Y,Z)===B.estandarte,o,l.length]")
    c('com material seu, a mão de obra é mais barata',"const n=listaRef('tij',0).length;da(S,'ferro',10);const f=conta(S,'ferro'),a=contaRef('tij',n,0),b=contaRef('tij',n,1);const d=S.din;reforcaB('tij',0,1);anda();return[b.n===Math.min(n,f)&&conta(S,'ferro')===f-b.n&&S.din===d-b.c&&b.c/b.n<a.c/a.n,a,b,f]")
    c('dinheiro curto: faz o que dá, sem passar',"ini();S.din=3;const n=listaRef('mad',0).length,a=contaRef('mad',n,0);reforcaB('mad',0,0);anda();return[a.n>0&&a.n<n&&S.din===3-a.c&&S.din>=0&&listaRef('mad',0).length===n-a.n,a,n]")
    c('muro dos aliados fica de fora, e árvore também',"ini('rochanos',1);pedeOb();obra();W.poe(X+5,Y,Z,B.tronco);W.poe(X+5,Y+1,Z,B.tronco);W.poe(X+5,Y+2,Z,B.folhas);const l=listaRef('mad',0);const k=[...obK.keys()][5].split(',').map(Number);quebraPov(...k,9999,null);return[!l.some(q=>q[0]===X+5&&q[2]===Z)&&!l.some(q=>daObra(q[0],q[1],q[2]))&&!S.qb.length,l.length,S.qb]")
    c('para no Cerco e continua depois',"ini();reforcaB('mad',0,0);vigiaPdr(.25);const i=S.pdr.i;C={povo:'orcs',onda:1,t:9,pausa:0,lado:0};for(let k=0;k<9;k++)vigiaPdr(.25);const a=S.pdr.i===i;C=null;anda();return[a&&!S.pdr,i]")
    c('conserto sozinho depois do Cerco',"ini();S.op.pdr=1;C={povo:'orcs',onda:1,t:9,pausa:0,lado:0};vigiaPdr(.1);quebra(X+3,Y,Z);C=null;vigiaPdr(.1);anda();return[W.le(X+3,Y,Z)===B.tabua&&S.din===499&&!S.qb.length,S.din]")
    c('desligado: só avisa o preço',"ini();C={povo:'orcs',onda:1,t:9,pausa:0,lado:0};vigiaPdr(.1);quebra(X+3,Y,Z);C=null;$('#avisos').innerHTML='';vigiaPdr(.1);const t=$('#avisos').innerText;return[!S.pdr&&/Mercado, Obras/.test(t),t]")
    c('perder o estandarte não perde a lista',"ini();C={povo:'orcs',onda:1,t:9,pausa:0,lado:0};vigiaPdr(.1);S.est=null;S.qbE=[X,Y,Z];quebra(X+3,Y,Z);C=null;vigiaPdr(.1);const a=S.qb.length===4;S.est=[X,Y,Z];return[a&&custoQb()>0,S.qb]")
    c('longe, no Cerco ou como visitante, recusa',"ini();quebra(X+3,Y,Z);J.x=X+200;const a=!!negaP();J.x=X+1.5;C={};const b=!!negaP();C=null;return a&&b&&!negaP()")
    c('save no meio da obra, e lixo não passa',"ini();quebra(X+3,Y,Z);reforcaB('mad',0,0);vigiaPdr(.25);const q=limpaS(JSON.parse(pacote0()));return[q.pdr.l.length===S.pdr.l.length-S.pdr.i&&q.qb.length===4&&limpaPd({l:[1,2]})===null&&limpaPd({l:[1,5,1,99999,0]})===null&&!limpaQb([1,2,3,B.estandarte,'a',1,1,1]).length&&limpaS({...JSON.parse(pacote0()),qb:undefined,pdr:undefined}).pdr===null,q.pdr.l.length]")
    J("ini();for(let i=-4;i<5;i++)for(let h=0;h<3;h++){W.poe(X+i,Y+h,Z-5,B.tronco);W.poe(X+i,Y+h,Z+6,B.tijolo)}for(let i=-2;i<2;i++)quebra(X+i,Y+1,Z-5);quebra(X+3,Y,Z);J.nada=0;abre('merc');P.mk='pdr';desenhaPainel()");g.wait_for_timeout(500);J("$('#avisos').innerHTML=''");g.screenshot(path='/tmp/pd_pc.png')
    for w,h,n in((800,360,'de'),(390,780,'pe')):
        g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(300);J("desenhaPainel()");g.screenshot(path=f'/tmp/pd_{n}.png');ok(f'{n}: cabe na largura',J("$('#painel .cor').scrollWidth<=$('#painel .cor').clientWidth+1"))
    g.set_viewport_size({'width':1280,'height':720});g.wait_for_timeout(700);g.click('[data-a=pdcons]');g.wait_for_timeout(200);ok('clique contrata',J("!!S.pdr"));J("fecha();S.pdr=null;reforcaB('mad',1,0);for(let i=-9;i<10;i++)for(let k=-9;k<14;k++)for(let h=0;h<14;h++)if(ehFolha(W.le(X+i,Y+h,Z+k))||W.le(X+i,Y+h,Z+k)===B.tronco&&k>6)W.poe(X+i,Y+h,Z+k,0);J.x=X+5.5;J.z=Z+9.5;J.y=Y+2;J.yaw=.5;J.pit=-.3;roda(5);J.yaw=.5;J.pit=-.3;filaC.length=0;cartT=0;$('#cartaz').hidden=true;$('#avisos').innerHTML='';enche?.();monta();quad()");g.screenshot(path='/tmp/pd_obra.png');ok('dois pedreiros em cena',J("pdV.length")==2)
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
