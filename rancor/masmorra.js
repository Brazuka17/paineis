// Masmorras: três covis de dragão. Usam o mundo próprio das Fendas, com quatro alas laterais sorteadas.
// Duas chaves, ganhas nas alas, abrem o portão do dragão. As outras duas alas são prêmio a mais.
// FN.alas: [{t tipo, e 0 parada, 1 em curso, 2 vencida, i, c centro, ...}], FN.chv chaves. Quem decide é o anfitrião.
const ehM=k=>Object.hasOwn(MAS,k||''),emM=()=>!!FN&&ehM(FN.povo),DEFF=k=>FEN[k]||MAS[k]||INFD[k]||HIS[k],TROPA=()=>POVOS[FN.povo.replace('i_','')]?.p||'drg',CHAVES=2;
const ALA_N={ninho:'Ninho',elite:'Guardião',fogo:'Corredor de Fogo',runas:'Runas',horda:'Emboscada'},ALA_T={ninho:'Quebre os ovos antes que nasçam',elite:'Derrube o guardião da ala',fogo:'Fuja das chamas até elas cessarem',runas:'Veja a ordem em que as runas acendem e toque na mesma ordem',horda:'Resista às três levas'};
const centroAla=i=>[FX+(i%2?25:-25),FZ-(i<2?29:62)],alaDe=p=>{const a=p.x-FX,l=FZ-p.z;return Math.abs(a)<16.6||Math.abs(a)>34?-1:Math.abs(l-29)<10?(a>0?1:0):Math.abs(l-62)<10?(a>0?3:2):-1};
function preparaM(sem){const r=k=>{let h=Math.imul(sem^k*0x9e3779b1,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return((h^h>>>16)>>>0)/4294967296},l=Object.keys(ALA_N);for(let i=l.length-1;i>0;i--){const k=Math.floor(r(i+3)*(i+1));[l[i],l[k]]=[l[k],l[i]]}FN.alas=l.slice(0,4).map((t,i)=>({t,e:0,i,c:centroAla(i)}));FN.chv=0}
// ---------- elites: dois poderes sorteados, avisados na chegada
const AFX={veloz:'Veloz',couraca:'Couraçado',trovao:'Trovejante',cura:'Vampiro',brasa:'Rastro de Fogo',explode:'Explosivo'};
function viraElite(e,n=2){const l=Object.keys(AFX).sort(()=>Math.random()-.5).slice(0,n);e.af=l;if(l.includes('veloz'))e.vf=1.45;if(l.includes('couraca')){e.max=Math.round(e.max*1.6);e.hp=e.max}e.barra.firstChild.textContent=`${e.b.n} ${l.map(k=>AFX[k]).join(', ')}`;e.barra.classList.add('cmd');return e}
function vigiaElite(dt){for(const e of E){if(!e.af||e.fora||tem(e,'congelado')||tem(e,'tonto'))continue;const d=distE(e,J);if(e.af.includes('trovao')&&(e.trT=(e.trT??2)-dt)<=0){e.trT=3.4;cadaJ(()=>{if(!J.morto&&distE(e,J)<22)aviso(J.x,J.z,2,1,q=>pega(q,e.d*.9,e,'raio'),'#7df3ff')})}
  if(e.af.includes('brasa')&&(e.brT=(e.brT||0)-dt)<=0&&d<20){e.brT=1.1;aviso(e.x,e.z,1.5,.9,q=>pega(q,e.d*.6,e,'fogo'),'#ff9a2e')}
  if(e.af.includes('cura')&&d<4&&e.hp<e.max){e.hp=Math.min(e.max,e.hp+e.max*.02*dt);if((e.cuT=(e.cuT||0)-dt)<=0){e.cuT=1;efeito('cura',e.x,e.y+1.5,e.z,1.8,{t:.6,sobe:.8})}}}}
function caiuM(e){if(e.fen)caiuHd(e);if(FN?.inf&&!souC())contaI(e);if(e.af?.includes('explode')&&FN&&!souC())aviso(e.x,e.z,4,1.3,q=>pega(q,e.d*1.6,null,'fogo'),'#ff5a2a')}
// ---------- salas e alas
const chamaA=(a,t,dx,dz,o={})=>{const e=chama('drg_'+t,a.c[0]+dx+.5,a.c[1]+dz+.5,{ala:a.i,...o});return e};
function salasM(dt){vigiaElite(dt);const vj=jogadores().filter(p=>!p.morto);if(!vj.length)return;const l=Math.max(...vj.filter(p=>alaDe(p)<0).map(p=>FZ-p.z),0),n=nJog()-1,sala=()=>E.some(e=>!e.fora&&e.fen&&e.ala===undefined);
  const manda=(l,z)=>l.forEach(([q,a,b])=>chama('drg_'+q,FX+a+.5,FZ-b+.5));
  if(FN.sala===0&&l>20){FN.sala=1;manda([['soldado',-5,33],['soldado',5,33],['soldado',0,30],['atirador',0,38],...Array(n).fill(0).map((_,i)=>['soldado',-3+i*3,35]),...maisF()]);avisa('Limpe a sala para romper o selo',1)}
  else if(FN.sala===1&&!sala()){FN.sala=2;selo(42,0);SOM.toca('selo');treme(.08,.4);avisa('O selo se rompeu. Há uma ala de cada lado',1)}
  else if(FN.sala===2&&l>53){FN.sala=3;manda([['soldado',-6,66],['soldado',6,66],['especialista',0,69],['atirador',-3,71],['atirador',3,71],...Array(n).fill(0).map((_,i)=>[i%2?'atirador':'especialista',-4+i*4,64]),...maisF(62)])}
  else if(FN.sala===3&&!sala()){if(FN.chv>=CHAVES){FN.sala=4;selo(75,0);SOM.toca('selo');treme(.1,.5);avisa('As chaves giraram: o covil está aberto',1)}else if(!FN.pediu){FN.pediu=1;cartaz('O portão do dragão',`Ele pede ${CHAVES} chaves. Você tem ${FN.chv}. Procure nas alas laterais das duas salas.`,'/s_'+DEFF(FN.povo).ret)}}
  else if(FN.sala===4&&l>87){FN.sala=5;juntaArena();selo(82,B.selo);const f=DEFF(FN.povo);FN.boss=chama(f.chefe,FX+.5,FZ-FARE-7,{cdS:3});SOM.toca('trompa');treme(.16,1.1);cartaz(BICHO[f.chefe].n,f.dica,'/s_'+f.ret)}
  if(FN.sala<5)for(const a of FN.alas){if(a.e===0&&vj.some(p=>alaDe(p)===a.i))comecaAla(a);else if(a.e===1)passaAla(a,dt,vj)}
  for(let i=mvT.length-1;i>=0;i--)if((mvT[i].t-=dt)<=0){poeG(mvT[i].l);mvT.splice(i,1)}}
const runaP=(a,k)=>[a.c[0]+[-4,4,4,-4][k],FCH+1,a.c[1]+[-4,-4,4,4][k]];
function comecaAla(a){a.e=1;a.k=0;const lv=FN.lv||1;SOM.toca('selo');avisa(`${ALA_N[a.t]}: ${ALA_T[a.t]}`,1);
  if(a.t==='ninho'){a.r=9;const no=4+Math.min(4,lv>>1);for(let k=0;k<no;k++){const g=k/no*6.283;chamaA(a,'ovo',Math.round(Math.sin(g)*5),Math.round(Math.cos(g)*5),{})}}
  if(a.t==='elite'){viraElite(chamaA(a,'elite',0,-4),lv>5?3:2);chamaA(a,'soldado',-3,-2);chamaA(a,'soldado',3,-2)}
  if(a.t==='fogo'){a.r=17;a.p=1;a.f=0}
  if(a.t==='runas'){a.o=Array.from({length:Math.min(6,3+(lv>>1))},()=>Math.random()*4|0);poeG([0,1,2,3].map(k=>[...runaP(a,k),B.runam]));sobeLivre();a.m=0;a.p=1.4;a.v=0}
  if(a.t==='horda'){a.p=0}}
const levaA=(a,n,o)=>{for(let i=0;i<n;i++){const g=i/n*6.28;chamaA(a,['soldado','soldado','atirador','especialista'][i%4],Math.sin(g)*5,Math.cos(g)*5,o)}};
function passaAla(a,dt,vj){const vivos=E.filter(e=>!e.fora&&e.ala===a.i);
  if(a.t==='ninho'){if((a.r-=dt)<=0){a.r=3;const o=vivos.find(e=>e.b.ovo);if(o){efeito('fogo',o.x,o.y+1,o.z,3,{t:.5});chamaA(a,'soldado',o.x-a.c[0]-.5,o.z-a.c[1]-.5);some(o);limpaE();return}}if(!vivos.length)venceAla(a)}
  else if(a.t==='elite'){if(!vivos.length)venceAla(a)}
  else if(a.t==='horda'){if(!vivos.length){if(a.k>=3)return venceAla(a);a.k++;levaA(a,3+a.k+Math.min(3,(FN.lv||1)>>1)+nJog()-1);geral(()=>avisa(`Leva ${a.k} de 3`,1))}}
  else if(a.t==='fogo'){if(!vj.some(p=>alaDe(p)===a.i&&Math.abs(p.x-FX)>18.5))return;if((a.r-=dt)<=0)return venceAla(a);if((a.p-=dt)<=0){a.f++;a.p=Math.max(1,1.55-.04*(FN.lv||1));const d=BICHO.drg_soldado.d*fInim(FN.nv).d*1.1,l=[],q=a.f%3;/* faixas em pé, faixas deitadas e xadrez, sempre com um vão */for(let x=-7;x<8;x+=3.5)for(let z=-7;z<8;z+=3.5){const i=Math.round((x+7)/3.5),k=Math.round((z+7)/3.5);if(q===0?i%2===(a.f>>1)%2:q===1?k%2===(a.f>>1)%2:(i+k)%2===(a.f>>1)%2)l.push([x,z])}for(const[x,z]of l)aviso(a.c[0]+x+.5,a.c[1]+z+.5,1.7,1.15,w=>pega(w,d,null,'fogo'),'#ff7a2a')}}
  else if(a.t==='runas'){if(a.m===0){if((a.p-=dt)<=0){a.p=.75;if(a.v>=a.o.length){a.m=1;a.k=0;geral(()=>avisa('Sua vez: toque nas runas na mesma ordem',1));return}acendeR(a,a.o[a.v++])}}}}
const acendeR=(a,k)=>geral(()=>{const[x,y,z]=runaP(a,k);efeito('luz',x+.5,y+1.6,z+.5,4.5,{t:.6});efeito('feixe',x+.5,y+3,z+.5,5,{t:.6,de:.8});SOM.toca('nivel',{x,z});solta(x+.5,y+1.4,z+.5,['#e08aff','#ffffff'],16,3,.5,.13)});
// toque numa runa. Só vale na vez do jogador, com a sequência já mostrada
function tocaRuna(q){if(!emM()&&!emI())return;if(souC())return paraH({rn:[q.x,q.y,q.z]});if(emI())return tocaAltar(q);const a=FN.alas.find(a=>a.t==='runas'&&a.e===1);if(!a)return;const k=[0,1,2,3].find(k=>{const p=runaP(a,k);return p[0]===q.x&&p[2]===q.z});if(k===undefined)return;if(a.m===0)return avisa('Espere a sequência terminar');acendeR(a,k);
  if(a.o[a.k]===k){if(++a.k>=a.o.length)venceAla(a);return}a.m=0;a.v=0;a.p=1.6;geral(()=>avisa('Ordem errada. Veja de novo',1));if(E.filter(e=>!e.fora&&e.ala===a.i).length<6)levaA(a,2,{xp:0,sc:1})}
function venceAla(a){a.e=2;FN.chv++;const lv=FN.lv||1;if(a.t==='runas')poeG([0,1,2,3].map(k=>[...runaP(a,k),0]));const m=[FN.chv,lv,FN.nv,a.i];/* cada um recebe o seu, com o seu próprio aviso */const g0=CO?.gr;if(CO){CO.gr=0;todos({ma:m})}try{premioAla(m)}finally{if(CO)CO.gr=g0}}
function premioAla(m){if(!Array.isArray(m)||!emM())return;const[ch,lv,nv,ia]=m.map(v=>num(v,0,999)|0),mais=ch>CHAVES;FN.chv=ch;/* a mesma ala só paga uma vez por dia */const q=S.mal[FN.povo]?.[0]===S.dia?S.mal[FN.povo]:(S.mal[FN.povo]=[S.dia,0]);if(q[1]>>(ia&3)&1){SOM.toca('raro');avisa(mais?'Ala vencida. O prêmio dela já foi seu hoje':`Chave do dragão ${ch} de ${CHAVES}. O prêmio desta ala já foi seu hoje`,1);return salvar()}q[1]|=1<<(ia&3);const ins=2+lv+(mais?4:0);let t=`${ins} insígnias`;da(S,'insignia',ins);daGm(FN.povo,1,mais?2:1);if(!FN.velho){da(S,'fragcj',mais?2:1);da(S,'escama',mais?2:1);const it=itemQualquer(nv+2,{mn:mais?3:2,sorte:.12*lv});da(S,it);achou(it);t+=`, ${mais?2:1} fragmento${mais?'s':''}, ${mais?2:1} escama${mais?'s':''} de dragão e uma peça`}if(!J.morto)cura(vidaMax(S)*.3,1);xp(20+6*lv);SOM.toca('raro');avisa(mais?`Ala vencida: ${t}`:`Chave do dragão ${ch} de ${CHAVES}: ${t}`,1);mudou();salvar()}
function premioM(a){const k=FN.povo,f=MAS[k],lv=FN.lv||1,um=S.fen[k].v===1,ins=16+3*(lv-1),es=f.mat[1]+(lv>>1),fr=4+(lv>>1),i=Object.keys(MAS).indexOf(k);da(S,'insignia',ins);da(S,'escama',es);da(S,'fragcj',fr);const nv=Math.max(FN.nv,S.nv),l=[];if(S.cl){const ks=[setsDe(S.cl)[i]];for(let n=0;n<(um||lv>=6?2:1);n++){const s=sorteiaCj(nv,ks);ganhaCj(s);l.push(nomeDe(s))}}else{const it=itemQualquer(nv,{mn:4});da(S,it);achou(it);l.push(nomeDe(it))}xp(BICHO[f.chefe].xp);S.c.dragoes=(S.c.dragoes||0)+1;daGm(k,3,2);SOM.toca('nivel');for(let q=0;q<5;q++)efeito('estrela',a.x+.5,a.y+.6+q*.7,a.z+.5,3,{t:1+q*.1});cartaz(l.join(' e '),`${ins} insígnias, ${fr} fragmentos de conjunto e ${es} escamas de dragão.`,'/vitoria');mudou();salvar()}
// ---------- dragões: três ataques no chão, e duas subidas em que chove o elemento deles
const DRG={sob_dossos:{fx:'alma',c:'#c9a3ff',sopro(e,q){pega(q,e.d,e,'vazio',()=>aplica(J,'veneno',3,'',e.d*.12))}},sob_dgelo:{fx:'gelo',c:'#7df3ff',sopro(e,q){pega(q,e.d,e,'gelo',()=>aplica(J,'preso',.9))}},sob_dbrasa:{fx:'fogo',c:'#ff7a2a',sopro(e,q){pega(q,e.d*1.1,e,'fogo');vaza(q.x,q.z,.9,7)}}};
const VOO_T=11;
function voaDrg(e,dt){const v=e.hp/e.max;if(e.voo>0){if((e.voo-=dt)<=0){e.voo=0;e.alto=0;e.prep=0;e.est.tonto={t:4.5};SOM.toca('bomba');treme(.18,.6);dizem(e,'CAIU','#ffd34d');geral(()=>avisa('O dragão pousou cansado: ataque agora!',1))}return}
  if((e.voou||0)<(v<.35?2:v<.68?1:0)){e.voou=(e.voou||0)+1;e.voo=VOO_T;e.alto=1;e.prep=0;SOM.toca('dem_vem');treme(.12,.6);geral(()=>avisa('O dragão levantou voo: saia dos círculos',1));if(e.t==='sob_dossos'||e.voou>1)for(const k of[-1,1])chama('drg_soldado',FX+.5+k*9,FZ-FARE+.5)}}
function golpeDrg(e,v){const q=DRG[e.t],d=distE(e,J)||1,dx=(J.x-e.x)/d,dz=(J.z-e.z)/d,r=Math.random();
  if(e.alto){e.cdS=1.25;e.prep=0;cadaJ(()=>{if(J.morto)return;const[x,z]=furaArena(J.x+J.vx*.5,J.z+J.vz*.5);aviso(x,z,2.3,1,w=>q.sopro(e,w),q.c)});for(let k=0;k<3;k++){const[x,z]=furaArena(FX+rnd(-15,15),FZ-FARE+rnd(-15,15));aviso(x,z,2.4,1.3,w=>q.sopro(e,w),q.c)}return}
  e.prep=1;
  if(r<.4){const n=v<.5?5:3;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.3,c=dx*Math.cos(a)-dz*Math.sin(a),s=dx*Math.sin(a)+dz*Math.cos(a);for(let k=1;k<7;k++){const x=e.x+c*(1.6+k*2.1),z=e.z+s*(1.6+k*2.1);if(zonaF(fl(x),fl(z))!==5)break;aviso(x,z,1.1+k*.12,.95+k*.07,w=>q.sopro(e,w),q.c)}}}
  else if(r<.7){aviso(e.x,e.z,5.4,1.25,w=>{pega(w,e.d*1.3,e,'poeira',()=>{const l=distE(J,e)||1;J.ex=(J.x-e.x)/l*13;J.ez=(J.z-e.z)/l*13})})}
  else if(r<.88){const x=J.x,z=J.z;for(let k=0;k<6;k++){const g=k*1.047,[a,b]=furaArena(x+Math.sin(g)*3.6,z+Math.cos(g)*3.6);aviso(a,b,1.6,1+k*.1,w=>q.sopro(e,w),q.c)}aviso(x,z,1.8,1.9,w=>q.sopro(e,w),q.c)}
  else{const l=[],n=e.t==='sob_dossos'?'soldado':'atirador';if(E.filter(o=>!o.fora&&o!==e).length<5)for(const k of[-1,1]){const[x,z]=furaArena(e.x+k*3.5,e.z);chama('drg_'+n,x,z)}}}
for(const k in DRG)GOLPES[k]=golpeDrg;
const hudM=()=>`${MAS[FN.povo].n}: ${FN.fim?'dragão vencido, abra o baú':FN.sala<2?'sala 1':FN.sala<4?`chaves ${Math.min(CHAVES,FN.chv||0)} de ${CHAVES}`:'siga até o covil'}`;
// aviso único quando a primeira Masmorra abre para o nível de quem joga
let avMT=0;function vigiaM(dt){if((avMT-=dt)>0||FN||C)return;avMT=5;for(const k in MAS)if(S.nv>=MAS[k].nv&&!S.c['av'+k]){S.c['av'+k]=1;const p=localF(k);if(!S.seg)S.seg=k;cartaz(MAS[k].n,`${MAS[k].ato} aberta para o seu nível, a ${Math.round(Math.hypot(p.x-J.x,p.z-J.z))} blocos a ${rumoDe(p.x-J.x,p.z-J.z)}. Lá vive um dragão, e dele cai o conjunto ${S.cl?SETS[setsDe(S.cl)[Object.keys(MAS).indexOf(k)]].n:'da sua classe'}. Veja no Mapa.`,'/s_'+MAS[k].ret);return}}
