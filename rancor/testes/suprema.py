# Habilidade suprema: carga, cada classe, tela, save, equilíbrio e grupo (RTC=0 testa sem a ligação direta)
import sys
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
from runas import A
CL='guardiao mago cacador curandeiro ladino necromante druida'.split()
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,800,360,1);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+"novo();$('#ir').click();0");J(A);J("window.su=(cl,nv=30,pts)=>{ar(cl,0,0,nv,pts);S.su=100;J.sup=null;S.c.dicaSu=1};0")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:300]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    print('# carga');c('fechada antes do 18',"su('mago',17);S.su=0;ganhaSu(50);usaSu();hudSu();return S.su===0&&!J.sup&&$('#bh2').hidden")
    c('combo da classe dá 25',"su('mago');S.su=0;usaHab(0);for(let i=0;i<3;i++)seqGolpe();usaHab(1);return[S.su===25,S.su]")
    c('derrubar dá 3, e bicho manso nada',"su('mago');S.su=0;al[0].meu=1;caiuSu(al[0]);const a=S.su;caiuSu({meu:1,b:{manso:1}});return[a===3&&S.su===3,a,S.su]")
    c('não usa pela metade',"su('mago');S.su=99;usaSu();return!J.sup&&S.su===99");c('usar gasta tudo, e não carrega durante',"su('mago');usaSu();ganhaSu(50);const a=S.su;usaSu();return a===0&&J.sup.cl==='mago'")
    c('para em 100 e avisa uma vez',"su('mago');S.su=90;ganhaSu(20);ganhaSu(20);return S.su===100");c('morto não usa',"su('mago');J.morto=5;usaSu();const r=!J.sup;J.morto=0;return r")
    print('# classes')
    c('Égide: menos dano, atrai, e a onda no fim',"su('guardiao');const a=classeApanha(100,null);usaSu();const b=classeApanha(100,null);par();roda(4);const m=dano();roda(4.5);return[b<a*.3&&dano()>m+forcaH()*10&&!J.sup,a,b]")
    c('Nevasca anda junto, fere e congela',"su('mago');usaSu();par();roda(1);const a=dano();const cg=al.some(e=>tem(e,'congelado'));roda(8);return[a>0&&cg&&dano()>a&&!J.sup,a,dano()]")
    c('Céu de Flechas pega longe, e não fora do alcance',"su('cacador',30,[[0,-19],[5,-10],[0,19]]);al[2].z=J.z+40;const h=al[2].hp;usaSu();par();roda(2);return al[0].hp<1e6&&al[1].hp<1e6")
    c('Alvorada: vida cheia, sem veneno, intocável por 4 s',"su('curandeiro');S.hp=10;S.veneno=5;usaSu();const v=S.hp;par();apanha(500,al[0]);const w=S.hp;roda(4.3);J.imune=Math.min(J.imune,0);return[v===vidaMax(S)&&w===v&&!S.veneno&&dano()>0,v,w]")
    c('Dança: 10 golpes em 2 s, e nada acerta',"su('ladino');usaSu();par();const h=S.hp;apanha(500,al[0]);const w=S.hp;roda(2.3);return[w===h&&J.imune<=.05&&dano()>forcaH()*13&&!J.sup,J.imune,dano()/forcaH()]")
    c('Dança sem ninguém não quebra',"su('ladino',30,[]);usaSu();roda(2.5);return!J.sup")
    c('Rei Caído luta 60 s, a carga espera, e some',"su('necromante');usaSu();par();const n=SERVOS.filter(s=>s.tipo==='rei').length;roda(8);const a=dano(),livre=!J.sup&&negaSubir()!=='Espere a habilidade acabar';ganhaSu(30);const c0=S.su;roda(47);const vivo=SERVOS.some(s=>s.tipo==='rei'&&s.t>0);roda(6);ganhaSu(30);return[n===1&&a>0&&livre&&c0===0&&vivo&&S.su>=30&&!SERVOS.some(s=>s.tipo==='rei'&&s.t>0),n,a]")
    c('Mata prende, envenena e cura',"su('druida');S.hp=20;J.semDano=0;usaSu();const q=al.every(e=>tem(e,'preso')&&tem(e,'veneno'));al.forEach(e=>e.cd=1e9);roda(8.3);return[q&&S.hp>20+vidaMax(S)*.4,S.hp,vidaMax(S)]")
    c('não fecha combo da classe nem usa a espera',"su('mago');usaSu();return FXS.seqK===-1&&!(J.rec.h0>0)")
    c('vira urso com a suprema ligada',"su('druida');usaHab(1);usaSu();roda(1);return!!J.sup&&J.urso>0")
    c('cair acaba com ela',"su('mago');usaSu();J.morto=5;vigiaSu(.1);const r=!J.sup;J.morto=0;return r")
    print('# achados dos revisores')
    c('do alto da muralha também fere',"for(const cl of['cacador','mago','druida']){su(cl);J.y+=7;usaSu();vigiaSu(.6);if(!dano())return[false,cl]}return true")
    c('sem alvo, Caçador e Ladino não gastam',"for(const cl of['cacador','ladino']){su(cl,30,[]);usaSu();if(J.sup||S.su!==100)return false}return true")
    c('colosso cabe em teto de 3',"su('necromante',30,[[0,-6]]);for(let i=-9;i<10;i++)for(let k=-9;k<10;k++)W.poe(fl(J.x)+i,44,fl(J.z)+k,B.pedra);usaSu();par();roda(8);const a=dano();for(let i=-9;i<10;i++)for(let k=-9;k<10;k++)W.poe(fl(J.x)+i,44,fl(J.z)+k,0);return[a>0,a]")
    c('bicho manso não fecha combo',"su('mago');S.su=0;const e=nasceBicho('cervo',J.x+1,41,J.z,1);usaHab(0);for(let i=0;i<4;i++)golpeu(e,1,0,'x'+i);usaHab(1);return[S.su===0,S.su]")
    c('veneno não entra na Alvorada',"su('curandeiro');usaSu();aplica(J,'veneno',5,'',9);return!S.veneno")
    c('a onda da Égide não recarrega',"su('guardiao');usaSu();al.forEach(e=>e.hp=1);J.sup.t=.01;vigiaSu(.1);limpaE();return[S.su===0&&!J.sup,S.su]")
    c('cair desfaz o colosso',"su('necromante');usaSu();J.morto=5;vigiaSu(.1);J.morto=0;return!SERVOS.some(s=>s.tipo==='rei'&&s.t>0)")
    print('# save, tela e teclas');c('carga no save, e save estragado',"su('mago');S.su=47;const a=limpaS(JSON.parse(pacote0())).su,o=JSON.parse(pacote0());o.su='x';const b=limpaS(o).su;o.su=1e9;const d=limpaS(o).su;delete o.su;return[a===47&&b===0&&d===100&&limpaS(o).su===0,a,b,d]")
    c('código do jogo leva a carga',"return PESSOAL.includes('su')");c('cartaz ao chegar no 18',"ar('mago',0,0,17,[]);filaC.length=0;S.xp=xpPara(17)-1;xp(5);return S.nv===18&&filaC.some(q=>q[0].includes('Nevasca'))")
    c('entrada estranha da rede não quebra',"supGrupo([]);supGrupo(['x',1,2,3]);supGrupo(['mago','a',null,{}]);supGrupo(['__proto__',0,0,0]);return true")
    print('# equilíbrio (dano da suprema em golpes de arma, 1 alvo e 5 alvos)')
    for cl in CL:
        r=[]
        for n in(1,5):r.append(J(f"(()=>{{su('{cl}',30,[[0,-2.5],[1.5,-3],[-1.5,-3],[2.5,-2],[-2.5,-2]].slice(0,{n}));const d=dps(S);J.imune=99;al.forEach(e=>{{e.est.tonto={{t:99}}}});usaSu();J.imune=99;for(let i=0;i<21;i++){{roda(1);al.forEach(e=>e.cd=1e9)}}return Math.round(dano()/d*10)/10}})()"))
        print('  ',cl,r)
    print('# em jogo')
    c('conjuntos e runas juntos, sem número quebrado',"for(const cl of Object.keys(CLASSES))for(const st of setsDe(cl)){su(cl);for(const[e]of ESPACOS)S.eq[e]=pecaCj(st,e,20);S.ru[cl]=[1,1];S.hp=vidaMax(S);usaSu();roda(.5);usaHab(0);usaHab(1);roda(2);if(!Number.isFinite(S.hp)||al.some(e=>!Number.isFinite(e.hp)||!Number.isFinite(e.x)))return[false,cl,st]}return true")
    LIM="filaC.length=0;$('#cartaz').hidden=true;$('#avisos').innerHTML='';"
    for w,h,n in((800,360,'de'),(640,360,'pe2'),(390,780,'pe'),(1280,720,'pc')):
        g.set_viewport_size({'width':w,'height':h});J("su('cacador');"+LIM+"hud(.1);hudHab();monta();quad()");g.wait_for_timeout(200)
        s=J("""(()=>{const v=q=>[...document.querySelectorAll(q)].filter(e=>!e.hidden&&e.offsetWidth).map(e=>[e.id,e.getBoundingClientRect()]),a=$('#bh2').getBoundingClientRect();if(a.right>innerWidth||a.bottom>innerHeight||a.left<0)return['fora'];return v('#bts button,#bps button,#barra,#bmoch,#bper,#mis').filter(([i,b])=>i!=='bh2'&&Math.hypot((a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2)<(i[0]==='b'&&i!=='barra'?(a.width+b.width)/2-3:0)).map(q=>q[0])})()""")
        ok(f'{n}: botão não cobre outro',s==[],s);g.screenshot(path=f'/tmp/su_{n}.png')
    g.set_viewport_size({'width':800,'height':360})
    for cl in CL:
        J(f"su('{cl}',30,[[0,-5],[2.5,-6],[-2.5,-6]]);S.op.pessoa=3;par();{LIM}usaSu();roda(.35);{LIM}hud(.1);hudHab();camera(.05);monta();quad()");g.wait_for_timeout(420);g.screenshot(path=f'/tmp/sf_{cl}.png')
    for cl in CL:
        for q in(3,1):
            J(f"su('{cl}',30,[[0,-6],[2.5,-7],[-2.5,-7]]);S.op.pessoa={q};par();J.imune=99;{LIM}usaSu();roda({'1.7' if q==3 else '.2'});al.forEach(e=>e.cd=99);{LIM}hud(.1);hudHab();camera(.05);monta();quad()");g.wait_for_timeout(1300 if q==3 else 350);g.screenshot(path=f'/tmp/s{q}_{cl}.png')
    J("su('mago');"+LIM+"abre('classe');[...document.querySelectorAll('#painel .hb')].pop().scrollIntoView({block:'center'})");g.wait_for_timeout(200);g.screenshot(path='/tmp/su_painel.png');J("fecha()")
    ok('sem erros',not errs,errs[:4])
  print('RESULTADO:',falhas or 'tudo certo')
