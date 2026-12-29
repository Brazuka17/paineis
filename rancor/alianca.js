// Base e aliança: o povo do pacto reforça a base do jogador, cada um do seu jeito, e conserta toda manhã. E as investidas noturnas, que ficam mais perigosas com o tempo.
// S.ob={p:povo, n:nível erguido, h:altura extra, r:meio lado do anel, c:[x,y,z] do estandarte, l:[dx,dy,dz,id,...], i:próxima peça, d:dia do último conserto, on:1 se eles cuidam}
const OBID=new Set(['raizm','basalto','tocha','balista','palicada','espinho','totem','mandibula','obsviva','grelha','fossofogo','cipo','esmer','magmac','violeta','lanterna','portao'].map(k=>B[k])),SENT={verdanos:'esmer',golens:'magmac',demonios:'violeta'};
const REFORCO={verdanos:['Muralha de raízes vivas, que se refaz até durante o Cerco','Cipós diante dos portões e espinhos por fora','Duas sentinelas de cristal que atiram seiva'],rochanos:['Muralha de basalto','Torres nos quatro cantos, com luz','Duas balistas no alto das torres'],orcs:['Paliçada dupla, que fere quem bate','Totens nos portões: +15% de crítico, e duas fileiras de estacas','Mandíbulas de ferro diante dos portões'],golens:['Muralha de obsidiana e grelhas de magma','Muralha mais alta e grelhas em toda a volta','Dois monólitos que atiram magma'],demonios:['Anel de fogo em volta da base','Segundo anel de fogo','Dois olhos do abismo que atiram fogo']};
const custoOb=()=>S.ob?.p==='demonios'?2*S.ob.n:0;
let obK=new Map(),obA=0,obE=[],stA=0,obVer='';
const refazK=()=>{obK=new Map();const o=S.ob;if(o)for(let i=0;i<o.l.length;i+=4)obK.set(chB(o.c[0]+o.l[i],o.c[1]+o.l[i+1],o.c[2]+o.l[i+2]),o.l[i+3])};
const limpaOb=()=>{obA=0;obE=[];stA=0;obVer='';refazK()},igualOb=(a,b)=>a===b||PORT(a)&&PORT(b),daObra=(x,y,z)=>{const q=obK.get(chB(x,y,z));return q!==undefined&&igualOb(W.le(x,y,z),q)};
// armadilha da obra fere menos que a do jogador e se gasta: a que quebra volta na manhã seguinte
const forcaArm=(x,y,z)=>{if(!daObra(x,y,z))return 1;if(!souC()&&Math.random()<.14)poeOb(x,y,z,0);return.35};
// tronco com copa é árvore; sem copa é parede do jogador
const ehArv=(x,y,z)=>{let t=y;while(W.le(x,t+1,z)===B.tronco)t++;for(let i=-1;i<2;i++)for(let k=-1;k<2;k++)for(let h=0;h<2;h++)if(ehFolha(W.le(x+i,t+h,z+k)))return true;return false};let obD=0,obJ=0;

// ---------- o desenho: um muro em volta da casa inteira, na altura do piso dela, com portões
const OB_L=26,OB_MAX=1500;
function chaoOb(x,z,y0){obD=obJ=0;/* paredão mais alto que isso já é muralha */{const id=W.le(x,y0+13,z);if(BL[id].s&&id!==B.tronco&&!ehFolha(id))return null}for(let y=y0+12;y>y0-24&&y>0;y--){const id=W.le(x,y,z);if(!id||ehMato(id)||ehFolha(id)||daObra(x,y,z)||id===B.tronco&&ehArv(x,y,z)||BL[id].x&&!OBRA.has(id))continue;if(id===B.agua&&obD<14){obD++;continue}/* passarela, píer ou piso do jogador: o muro passa por cima */if(OBRA.has(id)&&BL[id].s&&!BL[id].usa&&!PORT(id)){obJ=1;return y+1}return OBRA.has(id)||BL[id].usa||id===B.agua||id===B.lava||!BL[id].s?null:y+1}return null}
// o que é da casa: tudo o que o jogador ergueu perto do estandarte, e o que está ligado a isso
function casaOb(c){for(let i=(c[0]-OB_L-4)>>4;i<=(c[0]+OB_L+4)>>4;i++)for(let j=(c[2]-OB_L-4)>>4;j<=(c[2]+OB_L+4)>>4;j++)W.garante(i,j);
  const N=OB_L-3,tem1=new Set(),ch=(i,k)=>i*100+k;for(let i=-N;i<=N;i++)for(let k=-N;k<=N;k++)for(let h=-6;h<12;h++){const x=c[0]+i,y=c[1]+h,z=c[2]+k,id=W.le(x,y,z);if(id&&(OBRA.has(id)||BL[id].usa)&&!daObra(x,y,z)&&!(id===B.tronco&&ehArv(x,y,z))&&!(PORT(id)&&portaoSolto(x,y,z))){tem1.add(ch(i,k));break}}
  const f=[],v=new Set();for(let i=-9;i<10;i++)for(let k=-9;k<10;k++)if(tem1.has(ch(i,k))){v.add(ch(i,k));f.push([i,k])}for(let q=0;q<f.length;q++)for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const i=f[q][0]+a,k=f[q][1]+b;if(tem1.has(ch(i,k))&&!v.has(ch(i,k))){v.add(ch(i,k));f.push([i,k])}}
  const b=[-4,-4,4,4];for(const[i,k]of f){b[0]=Math.min(b[0],i);b[1]=Math.min(b[1],k);b[2]=Math.max(b[2],i);b[3]=Math.max(b[3],k)}return[Math.max(-OB_L,b[0]-3),Math.max(-OB_L,b[1]-3),Math.min(OB_L,b[2]+3),Math.min(OB_L,b[3]+3)]}
// portão que o jogador encaixou numa passagem do muro deles
const portaoSolto=(x,y,z)=>pecasP(x,y,z).some(p=>VIZ6.some(([a,b,d])=>daObra(p[0]+a,p[1]+b,p[2]+d)));
function planoOb(p,n,alto,q0,c){const l=[],[x0,z0,x1,z1]=q0,F=c[1],mem=new Map(),poe=(x,y,z,k)=>l.push([x-c[0],y-c[1],z-c[2],B[k]]);
  const chao=(i,k)=>{const h=i*100+k;if(!mem.has(h)){const y=chaoOb(c[0]+i,c[2]+k,F);mem.set(h,y===null?null:[y,obD,obJ])}return mem.get(h)};
  // o contorno, com o lado, a posição ao longo dele e o canto
  const volta=q=>{const o=[],a=x0-q,b=z0-q,d=x1+q,e=z1+q;for(let i=a;i<=d;i++){o.push([i,b,0,i,i===a||i===d]);o.push([i,e,1,i,i===a||i===d])}for(let k=b+1;k<e;k++){o.push([a,k,2,k,false]);o.push([d,k,3,k,false])}return o};
  const muro={verdanos:'raizm',rochanos:'basalto',orcs:'palicada',golens:'obsviva'}[p],hm=p==='golens'?(n>1?3:2)+alto:p==='orcs'?2:2+alto;
  // um portão por lado, no trecho mais plano perto do meio. O chão tem de ser igual nos três blocos, e livre dos dois lados
  const vao=[null,null,null,null];for(let s=0;s<4;s++){const ho=s<2,m=Math.round(ho?(x0+x1)/2:(z0+z1)/2),a=(ho?x0:z0)+3,b=(ho?x1:z1)-3,fx=s===0?z0:s===1?z1:s===2?x0:x1,fo=s%2?1:-1,em=(t,d)=>ho?chao(t,fx+fo*d):chao(fx+fo*d,t);
    for(const folga of[0,1]){for(let u=0;u<=b-a&&!vao[s];u++){const t=m+(u%2?-1:1)*((u+1)>>1);if(t<a||t>b)continue;const g=[-1,0,1].map(d=>em(t+d,0));if(g.some(v=>!v||v[1]||v[2]))continue;const y=Math.max(...g.map(v=>v[0]));if(y-Math.min(...g.map(v=>v[0]))>folga)continue;if([1,2,-1].some(d=>{const v=em(t,d);return!v||v[1]||v[2]||Math.abs(v[0]-y)>1}))continue;vao[s]={t,y}}if(vao[s])break}}
  const noV=(s,t,d=1)=>vao[s]&&Math.abs(t-vao[s].t)<=d,A0=volta(0);
  // topo do muro: a altura do piso da casa, sem passar de 6 além do normal, sempre acima do barranco de fora, e sem degraus que deixem passar
  const tp=new Map(),kt=(i,k)=>i*100+k;for(const[i,k,s,t]of A0){const g=chao(i,k);if(!g)continue;let e=g[2]?Math.min(g[0],F):g[0];for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){if(i+a>=x0&&i+a<=x1&&k+b>=z0&&k+b<=z1)continue;const v=chao(i+a,k+b);if(v&&!v[1]&&!v[2]&&v[0]<=F+13)e=Math.max(e,v[0]-(Math.max(Math.abs(a),Math.abs(b))-1))}const y=noV(s,t)?vao[s].y:g[0];tp.set(kt(i,k),Math.max(e+hm,Math.min(F+hm,y+hm+6),noV(s,t)?y+3:0))}
  for(let u=0;u<12;u++)for(const[i,k]of A0){const a=tp.get(kt(i,k));if(a===undefined)continue;for(const[b,d]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=tp.get(kt(i+b,k+d));if(v!==undefined&&v>a+1)tp.set(kt(i,k),Math.max(tp.get(kt(i,k)),v-1))}}
  if(muro)for(const[i,k,s,t,canto]of A0){const g=chao(i,k);if(!g)continue;const x=c[0]+i,z=c[2]+k,y0=g[0],to=tp.get(kt(i,k))+(p==='rochanos'&&!noV(s,t)&&(t&1)?1:0)+(p==='rochanos'&&canto&&n>1?2:0);
    if(noV(s,t)&&!canto){const v=vao[s];for(let y=y0;y<v.y;y++)poe(x,y,z,muro);const T=tp.get(kt(i,k)),ap=Math.min(3,Math.max(2,T-v.y-1));for(let u=0;u<ap;u++)poe(x,v.y+u,z,'portao');for(let y=v.y+ap;y<T;y++)poe(x,y,z,muro);continue}
    for(let y=y0;y<to;y++)poe(x,y,z,muro);
    if(p==='rochanos'&&canto&&n>1)poe(x,to,z,n>2&&(i===x0)===(k===z0)?'balista':'tocha');
    if(p==='rochanos'&&!canto&&vao[s]&&Math.abs(t-vao[s].t)===2)poe(x,to,z,'tocha');
    if(p==='orcs'&&n>1&&vao[s]&&t-vao[s].t===2)poe(x,to,z,'totem');
    if(n>2&&canto&&(i===x0)===(k===z0)&&(p==='verdanos'||p==='golens')){const m2=p==='golens'?'basalto':muro;poe(x,to,z,m2);poe(x,to+1,z,m2);poe(x,to+2,z,SENT[p])}}
  const fora=(q,f)=>{for(const[i,k,s,t,canto]of volta(q)){const g=chao(i,k);if(g&&!g[1]&&!g[2])f(c[0]+i,g[0],c[2]+k,noV(s,t,1),canto,t,s,i,k)}};
  if(p==='verdanos'&&n>1)fora(1,(x,y,z,v,ca,t)=>v?poe(x,y,z,'cipo'):t%2===0&&poe(x,y,z,'espinho'));
  if(p==='orcs'){fora(1,(x,y,z,v,ca,t)=>v?n>2&&poe(x,y,z,'mandibula'):(alto||t%2===0)&&poe(x,y,z,'espinho'));if(n>1)fora(2,(x,y,z,v,ca,t)=>!v&&t%2!==0&&poe(x,y,z,'espinho'))}
  if(p==='golens')fora(1,(x,y,z,v,ca,t)=>(n>1||t%2===0)&&!v&&poe(x,y,z,'grelha'));
  if(p==='demonios'){const pas=(s,t)=>Math.abs(t-Math.round(s<2?(x0+x1)/2:(z0+z1)/2))<2;for(let q=0;q<Math.min(2,n);q++)fora(q,(x,y,z,v,ca,t,s)=>!pas(s,t)&&poe(x,y,z,'fossofogo'));if(n>2)fora(2,(x,y,z,v,ca,t,s,i,k)=>{if(ca&&(i<0)===(k<0)){for(let u=0;u<4;u++)poe(x,y+u,z,'obsviva');poe(x,y+4,z,'violeta')}})}
  /* de baixo para cima, dando a volta: parece obra, e nada fica no ar */l.sort((a,b)=>Math.floor(Math.atan2(a[0],a[2])*3)-Math.floor(Math.atan2(b[0],b[2])*3)||a[1]-b[1]);return l.slice(0,OB_MAX).flat()}
// o que o jogador tirou não volta, nem quando a obra melhora
const planoX=o=>{const x=new Set();for(let i=0;i<o.x.length;i+=3)x.add(o.x.slice(i,i+3).join());const l=planoOb(o.p,o.n,o.h,o.b,o.c),s=[];for(let i=0;i<l.length;i+=4)if(!x.has(l.slice(i,i+3).join()))s.push(...l.slice(i,i+4));return s};

// ---------- pedir, melhorar e desfazer
// a obra que cresce tira antes o que mudou de lugar, como a tocha que estava em cima do muro
function trocaPlano(o){const v=o.l,n=planoX(o),m=new Map();for(let i=0;i<n.length;i+=4)m.set(n.slice(i,i+3).join(),n[i+3]);for(let i=0;i<v.length;i+=4){W.garante((o.c[0]+v[i])>>4,(o.c[2]+v[i+2])>>4);const x=o.c[0]+v[i],y=o.c[1]+v[i+1],z=o.c[2]+v[i+2];if(m.get(v.slice(i,i+3).join())!==v[i+3]&&igualOb(W.le(x,y,z),v[i+3])){W.garante(x>>4,z>>4);poeOb(x,y,z,0)}}o.l=n;refazK()}
// a casa cresceu, ou a obra é do desenho antigo: refaz o contorno. Os portões que o jogador tinha encaixado no muro voltam para ele
function refazOb(o,b){const f=new Map();for(let i=0;i<o.l.length;i+=4){const x=o.c[0]+o.l[i],y=o.c[1]+o.l[i+1],z=o.c[2]+o.l[i+2];for(const[a,h,d]of VIZ6)if(PORT(W.le(x+a,y+h,z+d))&&!daObra(x+a,y+h,z+d))for(const p of pecasP(x+a,y+h,z+d))if(!daObra(...p))f.set(chB(...p),p)}for(const p of f.values())mudaBloco(...p,0);if(f.size){da(S,'portao',f.size);avisa(`Seus ${f.size} portões voltaram para a mochila: agora eles põem os deles`,1)}o.b=b;o.r=Math.max(-b[0],-b[1],b[2],b[3]);o.x=[];o.h=altoOb();o.n=Math.max(o.n,nivelPac(S));trocaPlano(o);o.i=0;o.fe=41;o.d=S.dia;geral(()=>cartaz('Muralha refeita',`Os ${POVOS[o.p].n} vão cercar a casa inteira, na altura do piso, com um portão em cada lado que der passagem.`,POVOS[o.p].em));salvar()}
const altoOb=()=>kCerco(S.dia)>=5?1:0;
function pedeOb(){if(FN)return;if(!S.pac||C)return avisa(C?'Agora não: o Cerco já começou':'Firme um pacto primeiro');if(!S.est)return avisa('Finque o estandarte da base primeiro',1);if(S.ob)desmontaOb();const n=nivelPac(S),c=[...S.est];refazK();const b=casaOb(c),r=Math.max(-b[0],-b[1],b[2],b[3]);S.ob={p:S.pac.povo,n,h:altoOb(),r,b,c,l:[],i:0,d:S.dia,on:1,x:[],v:2};S.ob.l=planoOb(S.pac.povo,n,altoOb(),b,c);refazK();if(!S.ob.l.length){S.ob=null;return avisa('Não há terreno livre em volta da base para a obra',1)}geral(()=>{SOM.toca(POVOS[S.pac.povo].p+'_vem');cartaz(`Os ${nPac()} vão reforçar a base`,`${REFORCO[S.pac.povo][n-1]}. Eles consertam tudo toda manhã, e a obra cresce com a confiança.`,POVOS[S.pac.povo].em)});salvar()}
function poeOb(x,y,z,id){const v=W.le(x,y,z);if(v===id)return false;semBal(x,y,z);danoBl.delete(chB(x,y,z));if(!id&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,k])=>W.le(x+i,y,z+k)===B.agua))id=B.agua;if(!W.poe(x,y,z,id))return false;const cx=x>>4,cz=z>>4;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=W.ch(cx+i,cz+j);if(malhas.has(k))sujos.add(k)}if(id===B.balista&&S.bal.length<8&&!S.bal.some(q=>q[0]===x&&q[1]===y&&q[2]===z))S.bal.push([x,y,z]);return true}
function desmontaOb(){const o=S.ob;if(!o)return;for(let i=0;i<o.l.length;i+=4){const x=o.c[0]+o.l[i],y=o.c[1]+o.l[i+1],z=o.c[2]+o.l[i+2];W.garante(x>>4,z>>4);if(igualOb(W.le(x,y,z),o.l[i+3]))poeOb(x,y,z,0)}S.ob=null;refazK();for(const e of obE)if(!e.fora)some(e);obE=[]}
// o jogador tirou uma peça: ela não volta, e não rende material
function tiraOb(x,y,z){const o=S.ob;if(!o)return;for(let i=0;i<o.l.length;i+=4)if(o.c[0]+o.l[i]===x&&o.c[1]+o.l[i+1]===y&&o.c[2]+o.l[i+2]===z){if(o.x&&o.x.length<900)o.x.push(o.l[i],o.l[i+1],o.l[i+2]);o.l.splice(i,4);if(o.i>i)o.i-=4;break}obK.delete(chB(x,y,z))}
// fim do pacto: na traição eles derrubam o que fizeram; na despedida a obra fica, sem conserto
function fimOb(como){if(!S.ob)return;if(como==='traicao'){desmontaOb();avisa('Eles derrubaram tudo o que tinham erguido na sua base',1)}else S.ob.on=0}

// ---------- a obra anda sozinha
const cabeOb=(x,y,z)=>{const id=W.le(x,y,z);return(id===0||id===B.agua||ehMato(id)||ehFolha(id)||id===B.tronco&&ehArv(x,y,z))&&!jogadores().some(o=>x+1>o.x-.4&&x<o.x+.4&&z+1>o.z-.4&&z<o.z+.4&&y+1>o.y&&y<o.y+1.9)};
const faltaOb=o=>{for(let i=0;i<o.l.length;i+=4){const x=o.c[0]+o.l[i],y=o.c[1]+o.l[i+1],z=o.c[2]+o.l[i+2];if(!igualOb(W.le(x,y,z),o.l[i+3])){const id=W.le(x,y,z);if(id===0||id===B.agua||ehMato(id)||ehFolha(id))return true}}return false};
function passoOb(o){while(o.i<o.l.length){const i=o.i,x=o.c[0]+o.l[i],y=o.c[1]+o.l[i+1],z=o.c[2]+o.l[i+2];o.i+=4;W.garante(x>>4,z>>4);if(igualOb(W.le(x,y,z),o.l[i+3])||!cabeOb(x,y,z)||!BL[W.le(x,y-1,z)].s&&!PORT(W.le(x,y-1,z)))continue;poeOb(x,y,z,o.l[i+3]);return[x,y,z,o.l[i+3]]}return null}
function chamaObreiro(o){if(obE.filter(e=>!e.fora).length>1||!S.pac)return;const e=poeAli('soldado');if(e){e.obr=1;obE=[...obE.filter(e=>!e.fora),e]}}
function vigiaOb(dt){const o=S.ob;if(FN||souC()||!o)return;if(o.p&&(C||NS)){for(const e of obE)e.sai=e.sai||.3;obE=[];return regenera(o,dt)}if(!S.est||S.est[0]!==o.c[0]||S.est[2]!==o.c[2]||!o.on||S.pac?.povo!==o.p)return;
  // obra de antes desta conta: refaz o desenho sem mexer no que o jogador tirou
  if(o.b&&o.v!==2&&S.hora<.6){o.v=2;trocaPlano(o);o.i=0;o.rp=0;o.fe=0}
  if(!o.b){if(jogadores().some(j=>Math.hypot(j.x-o.c[0],j.z-o.c[2])<70))refazOb(o,casaOb(o.c));return}
  if(o.i>=o.l.length){if(o.d===S.dia&&nivelPac(S)<=o.n&&altoOb()<=o.h)return;if(S.hora<.02||S.hora>.55)return;
    // manhã: confere o tributo, melhora com a confiança e recomeça a volta
    if(nivelPac(S)>o.n||altoOb()>o.h){const sobe=nivelPac(S)>o.n;o.n=nivelPac(S);o.h=altoOb();trocaPlano(o);geral(()=>cartaz('O reforço da base cresceu',`${sobe?REFORCO[o.p][o.n-1]:'As muralhas vão ficar mais altas'}.`,POVOS[o.p].em))}
    const cu=custoOb();if(cu&&o.d&&o.d!==S.dia){if(!paga(S,{insignia:cu})){o.d=S.dia;return geral(()=>avisa(`Os Demônios cobram ${cu} insígnias por dia. Sem elas, o fogo não volta`,1))}mudou()}o.d=S.dia;o.i=0;o.fe=0;{const b=casaOb(o.c);if(b.some((v,i)=>Math.abs(v-o.b[i])>1))refazOb(o,b)}return}
  const perto=jogadores().some(j=>Math.hypot(j.x-o.c[0],j.z-o.c[2])<60);if((obA-=dt)>0)return;
  if(!perto){obA=.5;for(let k=0;k<30&&passoOb(o);k++);}
  else{obA=.3;const q=passoOb(o);if(q){o.fe=(o.fe||0)+1;const[x,y,z,id]=q;solta(x+.5,y+.5,z+.5,coresBloco(id),5,1.8,.4,.1);SOM.toca('poe',{x,z});chamaObreiro(o);const e=obE.filter(e=>!e.fora).sort((a,b)=>distE(a,{x,z})-distE(b,{x,z}))[0];if(e){e.lug2={x:x+.5,y,z:z+.5};e.atq=.3}for(const e of obE)for(let k=0;k<4&&!e.fora&&ocupa(e.x,e.y+.02,e.z,e.w,e.h);k++){const d=distE(e,{x:o.c[0]+.5,z:o.c[2]+.5})||1;e.x+=(o.c[0]+.5-e.x)/d*.7;e.z+=(o.c[2]+.5-e.z)/d*.7;e.y=Math.max(e.y,y)}}}
  // alguém estava no lugar de uma peça: dá outra volta, até três, em vez de deixar o vão para amanhã
  if(o.i>=o.l.length&&(o.rp|0)<3&&faltaOb(o)){o.rp=(o.rp|0)+1;o.i=0;return}
  if(o.i>=o.l.length){o.rp=0;for(const e of obE)e.sai=e.sai||rnd(2,4);obE=[];if(o.fe&&perto)geral(()=>avisa(o.fe>40?`Os ${POVOS[o.p].n} terminaram a obra`:`Os ${POVOS[o.p].n} consertaram a sua base`,1));o.fe=0;salvar()}}
// raízes vivas: uma peça volta a cada 7 segundos, mesmo no Cerco, longe de quem está lutando
let rgT=0;function regenera(o,dt){if(o.p!=='verdanos'||!o.on||(rgT-=dt)>0)return;rgT=7;const f=[];for(let i=0;i<o.l.length;i+=4){if(o.l[i+3]!==B.raizm)continue;const x=o.c[0]+o.l[i],y=o.c[1]+o.l[i+1],z=o.c[2]+o.l[i+2];if(W.le(x,y,z)!==0||!cabeOb(x,y,z)||!solido(x,y-1,z)||E.some(e=>!e.fora&&Math.hypot(e.x-x-.5,e.z-z-.5)<2.2))continue;f.push([x,y,z])}if(!f.length)return;const[x,y,z]=f[Math.random()*f.length|0];poeOb(x,y,z,B.raizm);efeito('raizes',x+.5,y+.6,z+.5,2,{t:.7})}
// sentinelas: cristal, monólito e olho atiram sozinhos em quem ataca
const TIRO_S={verdanos:{tipo:'magia',sp:'seiva'},golens:{tipo:'magia',sp:'magma'},demonios:{tipo:'magia',sp:'fogo'}};
function animaSent(dt){const o=S.ob;if(!o||!o.on||o.n<3||!SENT[o.p]||(stA-=dt)>0)return;stA=2.1;const id=B[SENT[o.p]];for(let i=0;i<o.l.length;i+=4){if(o.l[i+3]!==id)continue;const x=o.c[0]+o.l[i],y=o.c[1]+o.l[i+1],z=o.c[2]+o.l[i+2];if(W.le(x,y,z)!==id||!jogadores().some(j=>Math.hypot(x-j.x,z-j.z)<60))continue;const p={x:x+.5,y,z:z+.5};let m=null,md=17;for(const e of E){const d=distE(e,p);if(!e.fora&&e.bravo&&!amigo(e)&&!e.b.manso&&d<md&&d>1&&vista({...p,y:y+.2},e,1.2,e.h*.6)){m=e;md=d}}if(!m)continue;const v=20,t=md/v,Y=y+1.3;SEMC=1;try{atira({x:p.x,y:Y,z:p.z,vx:(m.x-p.x)/t,vy:(m.y+m.h*.6-Y)/t,vz:(m.z-p.z)/t,g:0,d:3*(1+.2*(S.nv-1)),de:'eu',bal:1,t:2,...TIRO_S[o.p]})}finally{SEMC=0}SOM.toca('magia',{x,z,v:.6})}}

// ---------- investidas: noites entre um Cerco e outro. Só com base e com alguém por perto
const INV_N=['','Batedores','Saqueadores','Assalto','Horda dupla'],faseInv=()=>{const k=kCerco(S.dia);return k<2?1:k<4?2:k<6?3:4};
const rivais=()=>Object.keys(POVOS).filter(k=>k!==S.pac?.povo&&!(POVOS[k].min>kCerco(S.dia)));
// decidido pela semente e pelo dia: recarregar não muda. Nunca na véspera nem no dia do Cerco
const temInv=()=>!!S.est&&!FN&&S.dia>=6&&S.dia<S.px-1&&S.inv1!==S.dia&&W.h2(S.dia,7,500)<Math.min(.75,.35+.07*kCerco(S.dia));
const povoInv=()=>{const l=rivais();return l.sort((a,b)=>(S.c[b]||0)-(S.c[a]||0))[W.h2(S.dia,9,501)<.6?0:Math.floor(W.h2(S.dia,11,502)*l.length)]||'verdanos'};
const maqDe={verdanos:'ver_alfa',rochanos:'roc_ariete',orcs:'orc_javali',golens:'gol_colosso',demonios:'dem_arauto'};
function ondasInv(f,p,p2){const q=(k,s)=>POVOS[k].p+'_'+s,a=s=>q(p,s),b=s=>q(p2,s);return[[],[[a('soldado'),a('soldado'),a('atirador')]],[['soldado','soldado','soldado','atirador','especialista'].map(a)],[['soldado','soldado','soldado','atirador','atirador'].map(a),[...['soldado','soldado','especialista'].map(a),maqDe[p]]],[[...['soldado','soldado','atirador'].map(a),...['soldado','soldado','atirador'].map(b)],[...['soldado','soldado','especialista'].map(a),b('especialista'),b('soldado'),maqDe[p],maqDe[p2]]]][f]}
const segundoPovo=(p)=>{const l=rivais().filter(k=>k!==p);return l.length?l[Math.floor(W.h2(S.dia,13,503)*l.length)]:p};
function vigiaInv(){if(C||BT||!temInv())return;const f=faseInv(),p=povoInv();if(S.hora>.44&&S.hora<.6&&S.avI!==S.dia){S.avI=S.dia;geral(()=>cartaz('Investida hoje à noite',`${INV_N[f]} dos ${POVOS[p].n}${f>3?` e dos ${POVOS[segundoPovo(p)].n}`:''} rondam a sua base. ${S.ob?.on?'O reforço vai ajudar.':'Fique por perto.'}`,POVOS[p].em))}
  if(S.hora>.62&&S.hora<.8&&jogadores().some(j=>!j.morto&&Math.hypot(j.x-S.est[0],j.z-S.est[2])<70)){S.inv1=S.dia;C={onda:0,t:3,pausa:0,lado:rnd(0,6.28),povo:p,inv:f,p2:segundoPovo(p),d:S.dia};geral(()=>{SOM.toca(POVOS[p].p+'_vem');avisa(`${INV_N[f]} dos ${POVOS[p].n}: defenda o estandarte`,1)})}}
function fimInv(venceu){const f=C.inv,p=C.povo;C=null;S.cv=null;for(const e of E)if(e.cerco)e.foge=true;else if(e.b.totem&&!e.ac)some(e);if(souH()){CO.gr=0;todos({iv:[!!venceu,f]})}premioInv(venceu,f);if(venceu)S.c[p]=Math.max(0,(S.c[p]||0)-1);aprende(p,venceu?.2:.5);salvar()}
function premioInv(venceu,f){if(!venceu)return cartaz('A investida passou','Eles recuaram antes do amanhecer. Desta vez, sem prêmio.','/derrota');S.c.invest=(S.c.invest||0)+1;const n=2+2*f;da(S,'insignia',n);if(kCerco(S.dia)>2)da(S,'obsid',f);xp(30*f+10*kCerco(S.dia));let t='';if(Math.random()<.25+.2*f){const it=itemQualquer(S.nv+1,{mn:f>2?2:1});da(S,it);achou(it);t=` e ${nomeDe(it)} (${rarDe(it).n})`}SOM.toca('nivel');cartaz('Investida repelida',`${n} insígnias${t}.`,'/vitoria');mudou()}

// Cerco a duas mãos: do quinto em diante, um sim e um não, outro povo entra na última onda
function maisUm(l,d){const k=kCerco(d);if(!S.pac||k<5||k%2===0||C.onda<nOndas())return l;const p=segundoPovo(C.povo);if(p===C.povo)return l;avisa(`Os ${POVOS[p].n} vieram junto`,1);return[...l,...Array(2+(k>>2)).fill(POVOS[p].p+'_soldado'),POVOS[p].p+'_atirador']}

// ---------- tela
const painelOb=()=>{const p=S.pac.povo,n=nivelPac(S),o=S.ob,meu=o?.on&&o.p===p,on=meu&&S.est&&S.est[0]===o.c[0]&&S.est[2]===o.c[2],cu=p==='demonios'?2*n:0,tot=on?o.l.length/4:0,fal=on&&o.i<o.l.length?Math.round(o.i/o.l.length*100):100;return`<h3>Reforço da base</h3><p style="font-size:14px">${meu&&!on?'<b style="color:#ffb65c">O estandarte da base mudou de lugar.</b> Peça de novo, e eles refazem a obra em volta dele.':on?`Em pé: <b>${tot} peças</b>${fal<100?`, obra em ${fal}%`:''}. Eles consertam toda manhã.`:'Eles cercam a sua casa inteira, com portões que abrem para você, e consertam toda manhã.'}${cu?` <b style="color:#ffb65c">Preço: ${cu} insígnias por dia.</b>`:''}</p><ul style="font-size:14px;margin:6px 0;padding:0;list-style:none">${REFORCO[p].map((t,i)=>`<li style="margin-top:4px;opacity:${i<n?1:.55}"><b>${i+1}</b> ${t}${i===n?' (vença mais um Cerco)':''}</li>`).join('')}</ul><div class="bs"${on&&souC()?' hidden':''}><button class="bt${on?'':' p'}" data-a="${on?'obtira':'obpede'}">${on?P.certeza?'Tem certeza? Eles tiram tudo':'Desfazer o reforço':'Pedir reforço'}</button></div>`};
function trocaOb(k){if(k==='pede')pedeOb();else if(S.ob&&!C&&!FN){desmontaOb();geral(()=>avisa('O reforço foi desfeito',1));salvar()}}
// visitantes precisam saber quais blocos são da obra, para não ganharem material deles
function mandaOb(){if(!souH())return;const v=S.ob?S.ob.c.join()+S.ob.l.length+S.ob.n:'';for(const g of CO.g)if(g.dentro&&g.obVer!==v){g.obVer=v;g.ev.push({obl:S.ob?[S.ob.p,S.ob.n,S.ob.on,S.ob.i,S.ob.c,S.ob.l]:null})}}
function recebeOb(m){S.ob=limpaObra(m&&{p:m[0],n:m[1],on:m[2],i:m[3],c:m[4],l:m[5],h:0,r:8,d:0,x:[]});refazK()}
function limpaObra(o){if(!o||!Object.hasOwn(REFORCO,o.p||'')||!Array.isArray(o.c)||o.c.length!==3||!o.c.every(v=>Number.isInteger(v)&&Math.abs(v)<5e5)||!Array.isArray(o.l)||o.l.length%4||o.l.length>OB_MAX*4)return null;for(let i=0;i<o.l.length;i+=4)if(![o.l[i],o.l[i+1],o.l[i+2]].every(v=>Number.isInteger(v)&&Math.abs(v)<32)||!OBID.has(o.l[i+3]))return null;const q=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v|0)):a;return{p:o.p,n:q(o.n,1,3),h:q(o.h,0,1),r:q(o.r,7,OB_L),b:Array.isArray(o.b)&&o.b.length===4&&o.b.every(v=>Number.isInteger(v)&&Math.abs(v)<=OB_L)?o.b:null,c:o.c,l:o.l,i:q(o.i,0,o.l.length)&~3,d:q(o.d,0,99999),on:o.on?1:0,v:o.v===2?2:0,x:Array.isArray(o.x)&&o.x.length<=900&&o.x.length%3===0&&o.x.every(v=>Number.isInteger(v)&&Math.abs(v)<32)?o.x:[]}}
