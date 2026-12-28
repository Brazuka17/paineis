// Armadilhas do jogador, Totem de Gelo e poções.
const ARMAD=new Set(['fossofogo','grelha','mandibula'].map(k=>B[k])),MAND=new Map();
const queima=(e,d,t=3)=>{if(e.b.igneo)return;if(!tem(e,'queima'))efeito('fogo',e.x,e.y+e.h*.6,e.z,1.8,{t:.5});aplica(e,'queima',t,'eu',d)};
// devolve true quando a vítima morreu na armadilha
function pisaArm(e,id,dt){const f=(4+S.nv*1.2)*(1+.04*S.nv);if(id===B.mandibula){const k=chB(fl(e.x),fl(e.y+.1),fl(e.z)),t=MAND.get(k)||0;if(t>J.rel)return false;MAND.set(k,J.rel+8);aplica(e,'preso',3);SOM.toca('forja');fere(e,f*4,{magico:1});return e.fora}
  if((e.arm=(e.arm||0)-dt)>0)return false;e.arm=.5;const g=id===B.grelha;if(e.b.igneo)return false;queima(e,f*(g?1.3:.7));fere(e,f*(g?2:1),{magico:1,cor:'mal'});return e.fora}
let obT=0,moT=0;
function vigiaMon(dt){if((moT-=dt)>0)return;moT=2;const z=S.mon.orcs;S.mz=!FN&&z&&Math.hypot(z[0]-J.x,z[2]-J.z)<12?1:0;const s=S.mon.verdanos;if(s&&danoBl.size&&!FN){for(const[k,v]of danoBl){const[x,y,w]=k.split(',').map(Number);if(Math.hypot(x-s[0],w-s[2])>16||Math.abs(y-s[1])>12)continue;const b=BL[W.le(x,y,w)];if(b.f!=='machado')continue;v-3>0?danoBl.set(k,v-3):danoBl.delete(k);if(Math.random()<.3)efeito('cura',x+.5,y+.6,w+.5,1,{t:.6,sobe:.5})}}}
function vigiaObras(dt){vigiaMon(dt);J.rel=(J.rel||0)+dt;if(S.antif>0)S.antif=Math.max(0,S.antif-dt);if((obT-=dt)>0||!S.tg.length)return;obT=6;S.tg=S.tg.filter(([x,y,z])=>!W.P.has(W.ch(x>>4,z>>4))||W.le(x,y,z)===B.totemgelo);
  for(const[x,y,z]of S.tg){const o={x:x+.5,y,z:z+.5};let m=null,md=6;for(const e of E){const d=distE(e,o);if(!e.fora&&e.bravo&&!e.b.manso&&!e.b.totem&&!amigo(e)&&!tem(e,'congelado')&&d<md&&Math.abs(e.y-y)<4){m=e;md=d}}if(!m)continue;aplica(m,'congelado',2.6);efeito('gelo',o.x,y+1.9,o.z,2,{t:.6});solta(m.x,m.y+1,m.z,['#bff2ff','#ffffff'],12,3,.5,.1);SOM.toca('magia')}}
function bebe(k){const s=S.inv[k],p=IT[s.i].poc;if(p==='mana'){if(!S.cl||!(J.rec.h0>0||J.rec.h1>0))return avisa('Suas habilidades já estão prontas');J.rec.h0=J.rec.h1=0;efeito('luz',J.x,J.y+1.2,J.z,2.4,{t:.5})}
  if(p==='fogo'){S.antif=180;avisa('Fogo e lava não ferem você por 3 minutos',1)}
  if(p==='gelo'){let n=0;for(const e of E)if(!e.fora&&!e.b.manso&&!amigo(e)&&distE(e,J)<6){aplica(e,'congelado',3.5);n++}if(!n)return avisa('Nenhum inimigo por perto');efeito('nova',J.x,J.y+.8,J.z,9,{t:.6});solta(J.x,J.y+1,J.z,['#bff2ff','#7fd8f0','#ffffff'],50,8,.9,.16)}
  if(--s.n<1)S.inv[k]=null;SOM.toca('come');mudou()}
