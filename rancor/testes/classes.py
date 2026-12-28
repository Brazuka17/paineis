# equilíbrio: cada classe, no mesmo nível e com peças iguais, enfrenta o mesmo grupo. Mede tempo e vida perdida
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
with sync_playwright() as p:
    g=pag(p,640,360,1);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+"novo();$('#ir').click();0")
    J("""window.luta=(k,arma,sec,nv,povo)=>{novo();plano(18);relNasce=1e9;S.nv=nv;S.cl=k;S.eq={};S.inv.fill(null);const it=nv>12?14:7;temEq(arma,0,it);if(sec)temEq('escudo',0,it);for(const q of['elmo','peitoral','botas'])temEq(q,0,it);da(S,'flecha',300);S.hp=vidaMax(S);S.hora=.3;J.imune=0;
      const pr=POVOS[povo].p,l=['_soldado','_soldado','_atirador','_soldado','_especialista'];l.forEach((t,i)=>{const a=i/5*6.28;nasceBicho(pr+t,J.x+Math.sin(a)*9,41,J.z+Math.cos(a)*9,nv>12?6:4)});let t=0,perda=0,h=S.hp;const tiro=!!EQ[arma].tiro;
      for(;t<120&&!J.morto;t+=.1){const v=E.filter(e=>!e.fora&&e.b.povo);if(!v.length)break;const m=v.sort((a,b)=>distE(a,J)-distE(b,J))[0],d=distE(m,J);J.yaw=Math.atan2(J.x-m.x,J.z-m.z);J.pit=-.08;S.op.pessoa=1;const pt=d<4||d<12&&tiro;
        if(k&&pt){if(k==='curandeiro'||k==='necromante'){if(S.hp<vidaMax(S)*.7||k==='necromante')usaHab(k==='curandeiro'?0:1);usaHab(k==='curandeiro'?1:0)}else{usaHab(0);usaHab(1)}}
        K.fz=tiro&&!(J.urso>0)?(d<5?1:d>13?-1:0):(d>2?-1:0);K.acao=1;roda(.1);if(S.hp<h)perda+=h-S.hp;h=S.hp}K.fz=0;K.acao=0;return[+t.toFixed(1),Math.round(perda/vidaMax(S)*100),J.morto?1:0]};0""")
    POVOS=sys.argv[1:] or['verdanos','rochanos','orcs']
    for nv in(9,16):
        for k,a,s in[('','espada',1),('','cajado',0),('','arco',0),('guardiao','espada',1),('mago','cajado',0),('cacador','arco',0),('curandeiro','cajado',0),('ladino','adaga',0),('necromante','cajado',0),('druida','cajado',0)]:
            r=[J("([k,a,s,n,p])=>luta(k,a,s,n,p)",[k,a,s,nv,p2]) for p2 in POVOS for _ in range(2)]
            print(nv,(k or 'sem classe')+' '+a,'tempo',round(sum(x[0] for x in r)/len(r),1),'s · dano sofrido',round(sum(x[1] for x in r)/len(r)),'% · quedas',sum(x[2] for x in r),'de',len(r),flush=True)
    print(errs[:3])
