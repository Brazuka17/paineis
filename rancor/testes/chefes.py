# equilíbrio dos Soberanos: um robô mediano enfrenta cada chefe no nível mínimo e um pouco acima
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
with sync_playwright() as p:
    g=pag(p,640,360,1);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+"novo();$('#ir').click();0")
    J("""window.chefe=(k,nv,it,cl,arma,sec,esperto)=>{novo(5);S.nv=nv;S.cl=cl;S.eq={};S.inv.fill(null);S.px=99;temEq(arma,1,it);if(sec)temEq('escudo',1,it);for(const q of['elmo','peitoral','botas'])temEq(q,1,it);da(S,'flecha',400);da(S,'bandagem',8);S.hp=vidaMax(S);for(const q in FEN)if(q!==k)S.fen[q]={v:1,d:-9};entraF(k);J.x=FX+.5;J.z=FZ-89;J.y=FCH+1;FN.sala=4;monta();roda(.1);const tiro=!!EQ[arma].tiro;let t=0,cu=0;S.op.pessoa=1;
      for(;t<300&&FN&&!FN.fim&&!J.morto;t+=.1){const b=FN.boss,al=(TOT().length?TOT():[b]).concat(vivosF().filter(e=>!e.b.totem&&!e.b.sob&&distE(e,J)<6)).filter(e=>e&&!e.fora).sort((a,b)=>distE(a,J)-distE(b,J))[0];if(!al)break;const d=distE(al,J);J.yaw=Math.atan2(J.x-al.x,J.z-al.z);J.pit=al.y>FCH+2&&d<5?.35:-.03;
        const av=AV.find(q=>Math.hypot(q.x-J.x,q.z-J.z)<q.r+.5&&q.t<.75);K.fx=0;if(av&&Math.random()<esperto){const g=Math.atan2(J.x-av.x,J.z-av.z)-J.yaw;K.fz=Math.cos(g);K.fx=Math.sin(g);if(av.t<.35&&J.cdE<=0)esquiva()}else K.fz=tiro?(d<6?1:d>14?-1:0):(d>2.2+al.w/2?-1:0);
        if(cl){usaHab(0);usaHab(1)}if(S.hp<vidaMax(S)*.4&&conta(S,'bandagem')){ACOES.item('bandagem');cu++}K.acao=1;if(J.bateu&&K.fz<0)pular();roda(.1)}K.fz=K.fx=K.acao=0;const r=[FN?.fim?1:0,Math.round(t),Math.round(S.hp/vidaMax(S)*100),FN?.boss?Math.round(FN.boss.hp/FN.boss.max*100):0,cu];if(FN)voltaF();return r};0""")
    for k,nv,it in[q for q in[('verdanos',5,3),('verdanos',8,7),('rochanos',11,14),('rochanos',14,14),('orcs',16,14),('orcs',19,24),('golens',21,24),('demonios',26,34)]if len(sys.argv)<2 or q[0]in sys.argv]:
        for cl,a,s in[('guardiao','espada',1),('mago','cajado',0),('ladino','adaga',0)]:
            print(k,nv,cl,'venceu, segundos, vida%, chefe%, bandagens:',[J("a=>chefe(...a)",[k,nv,it,cl,a,s,.7]) for _ in range(2)],flush=True)
    print(errs[:3])
