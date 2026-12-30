// Co-op: até 4 no mesmo mundo. Quem abre a sala é a fonte da verdade do mundo, dos inimigos e do Cerco.
// Cada um simula o próprio personagem e guarda o próprio progresso. Visitante: E tem cópias dos inimigos, movidas pelo que chega.
var CO=null;const COV=[25,BL.length,Object.keys(BICHO).length,Object.keys(IT).length].join('.'),LETRAS='23456789ABCDEFGHJKMNPQRSTUVWXYZ',MAXJ=4;
const souC=()=>!!CO&&!CO.host,souH=()=>!!CO&&CO.host,num=(v,a=-1e6,b=1e6)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):0,r2=v=>Math.round(v*100)/100;
const limpaNome=t=>typeof t==='string'?t.replace(/[<>&"]/g,'').trim().slice(0,12):'';
const meuNome=()=>S.op.nome||(S.cl?CLASSES[S.cl].n:'Viajante');
// ---------- quem está no mundo ----------
// roda f uma vez para cada jogador, com J apontando para ele. O J dos outros é um substituto com .remoto
const jogadores=()=>souH()?[CO.J||J,...CO.g.filter(g=>g.dentro).map(g=>g.J)]:[J];
function comJ(p,f){const J0=J;p.rel=(CO?.J||J0).rel;J=p;try{return f()}finally{J=J0}}
const cadaJ=f=>{for(const p of jogadores())comJ(p,f)};
// tudo que f avisar ou tocar vai para a sala inteira
function geral(f){if(!souH())return f();CO.gr++;try{return f()}finally{CO.gr=Math.max(0,CO.gr-1)}}
// devolve true quando o aviso era só para outro jogador
function desvia(k,a){if(!souH())return false;if(CO.gr>0){if(k==='ef'){const t=performance.now();if(t-CO.efT>1000){CO.efT=t;CO.efN=0}if(CO.efN++>18)return false}todos({[k]:a});return false}if(J.remoto){J.g.ev.push({[k]:a});return true}return false}
// tira da fila um pacote que cabe numa mensagem dos servidores públicos
const lote=q=>{const l=[];let t=0;while(q.length&&l.length<60){t+=JSON.stringify(q[0]).length;if(l.length&&t>14000)break;l.push(q.shift())}return l};
const todos=(m,menos)=>{for(const g of CO.g)if(g.dentro&&g!==menos)g.ev.push(m)},paraH=m=>{CO.ev.push(m)};
const tocaO=SOM.toca;SOM.toca=(...a)=>{if(CO&&/^(trompa|sino|bomba|quebra|selo|\w+_vem)$/.test(a[0]))if(desvia('so',[a[0]]))return;return tocaO.apply(SOM,a)};

// ---------- inimigos ----------
const ESTN=['congelado','preso','tonto','veneno','sangra','queima'];
const vive=(e,dt)=>{SOM.em=e;try{!CO?pensa(e,dt):CO.host?pensaCo(e,dt):moveC(e,dt)}finally{SOM.em=null}if(!e.fora)somE(e)};
function pensaCo(e,dt){let m=null,md=1e9,p1=jogadores();for(const p of p1){const d=distE(e,p)+(p.morto?400:0)+(p.veu>0?60:0)-(p.desafio>0&&distE(e,p)<14?200:0);if(d<md){md=d;m=p}}CBX++;try{comJ(m,()=>geral(()=>pensa(e,dt)))}finally{CBX--}}
// visitante: pede ao dono do mundo para criar
function pedeBicho(t,x,y,z){paraH({nb:[t,r2(x),r2(y),r2(z)]});return{est:{},b:BICHO[t]}}
function bateC(e,x,est){paraH({b:[e.id,r2(x),(est?1:0)|(SEMC?2:0)]})}
function estC(e,k,t,f){e.loc=performance.now();paraH({es:[e.id,k,r2(t),r2(f||0)]})}
function morreE(e){if(!CO)return morreE1(e);const g=CO.gr,J0=J;CO.gr=0;if(CO.host&&CO.J)J=CO.J;try{if(CO.host)todos({mo:[e.id,r2(e.x),r2(e.y),r2(e.z)]});morreE1(e)}finally{CO.gr=g;J=J0}}
function moveC(e,dt){for(const k in e.est){const q=e.est[k];q.t-=dt;if(q.t<=0)delete e.est[k]}e.pisca-=dt;e.visto-=dt;e.atq-=dt;const px=e.x,pz=e.z;if(e.tx!==undefined){const l=Math.hypot(e.tx-e.x,e.tz-e.z),k=l>6?1:Math.min(1,dt*(CO.direta?12:7));e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;e.z+=(e.tz-e.z)*k;let r=e.tyaw-e.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));e.yaw+=r*Math.min(1,dt*10)}
  if(e.ex||e.ez){paraH({ex:[e.id,r2(e.ex||0),r2(e.ez||0)]});e.ex=e.ez=0}const andou=Math.hypot(e.x-px,e.z-pz),b=e.b,g=e.vis.g;e.passo+=andou*3.2;g.position.set(e.x,e.y,e.z);g.rotation.y=e.yaw;const s=Math.sin(e.passo)*Math.min(.8,andou/dt*.25);e.vis.p.forEach((q,i)=>q.rotation.x=i%2?-s:s);if(e.vis.b.length){e.vis.b[0].rotation.x=b.escudo?ANG_ESC:-s*.8;e.vis.b[1].rotation.x=e.atq>0?2.4-Math.abs(e.atq-.15)*9:s*.8+.1}
  corLuz(W,e.x,e.y+1,e.z,e.vis.mat.color);const c=e.vis.mat.color;if(e.pisca>0)c.setRGB(1.6,.7,.6);else if(tem(e,'congelado'))c.setRGB(.55,1.05,1.45);const esc=b.some&&distE(e,J)>8&&e.visto<=0;e.vis.mat.transparent=!!esc;e.vis.mat.opacity=esc?.3:1}
// tiro do inimigo contra qualquer jogador
function atingeJ(p){for(const q of jogadores())if(comJ(q,()=>{if(J.morto||Math.abs(p.x-J.x)>=.45||Math.abs(p.z-J.z)>=.45||p.y<=J.y||p.y>=J.y+1.9)return false;if(p.tipo==='bombaT'){explode(p);return true}apanha(p.d*(p.tipo==='fogoT'&&!J.remoto&&S.antif>0?.25:1),p.dono,{magico:p.tipo==='raizT'||p.tipo==='fogoT'});if(p.veneno)aplica(J,'veneno',p.veneno,'',p.d*.2);if(p.prende){aplica(J,'preso',p.prende);avisa('Raízes prenderam você')}return true}))return true;return false}
function tiroCo(o){const m={ti:[o.tipo,o.sp||'',r2(o.x),r2(o.y),r2(o.z),r2(o.vx),r2(o.vy),r2(o.vz),r2(o.g),r2(o.t)]};CO.host?todos(m):paraH(m)}
const TIPOS_T=new Set(Object.keys(gT).concat('fogoT'));
function tiroVis(a){if(!Array.isArray(a)||!TIPOS_T.has(a[0])||TIROS.length>90)return;const n=a.slice(2).map(v=>num(v));atira({tipo:a[0],sp:Object.hasOwn(TIR,a[1])?a[1]:undefined,x:n[0],y:n[1],z:n[2],vx:n[3],vy:n[4],vz:n[5],g:n[6],t:Math.min(5,n[7]),d:0,de:'vis',vis:1})}
// golpe num jogador que está em outro celular
const apanhaR=(d,de,o={})=>{J.g.ev.push({da:[r2(d),de?.id||0,o.magico?1:0,o.semBloq?1:0]})};

// ---------- blocos e baús ----------
const PROIB=['estandarte','pacver','pacroc','pacorc','pacgol','pacdem','monsyl','monbra','monzar','monvul','monmal','sino','trossos','trgelo','trbrasa','trrival','trcerco','trtor','trinf','trpoder','trferas'],proibC=b=>PROIB.some(k=>B[k]===b);
// o que o visitante não pode quebrar: o centro da base e os baús
const proibQ=(id,a)=>souC()&&(proibC(id)||id===B.bau||W.le(a.x,a.y+1,a.z)===B.estandarte);
function blocoRede(l){if(!Array.isArray(l))return;CO.ap=1;try{const sj=new Set();for(let i=0;i+3<l.length&&i<8000;i+=4){const[x,y,z,id]=l.slice(i,i+4).map(v=>v|0);if(y<1||y>=ALT-2||Math.abs(x)>5e5||Math.abs(z)>5e5||id&&!BL[id])continue;if(W.P.has(W.ch(x>>4,z>>4))){const era=W.le(x,y,z);if(era===id)continue;if(l.length<17)SOM.toca(id?'poe':'q_'+matS(era),{x,z,v:.8});W.poe(x,y,z,id);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a?a<0?(x&15)<2:(x&15)>13:1)&&(b?b<0?(z&15)<2:(z&15)>13:1))sj.add(W.ch((x>>4)+a,(z>>4)+b))}else{W.anota(x,y,z,id);if(OPER.w)OPER.muda.push(x,y,z,id)}}for(const k of sj)if(malhas.has(k))sujos.add(k)}finally{CO.ap=0}}
const ligaEco=()=>{W.eco2=(x,y,z,id)=>{if(CO&&!CO.ap&&!(souC()&&!CO.pronto))CO.bl.push(x,y,z,id)}};
// dono do mundo: um bloco posto ou tirado por um visitante
function blocoDe(g,l,fora){if(!Array.isArray(l))return;const ok=[],volta=[];for(let i=0;i+3<l.length&&i<8000;i+=4){const[x,y,z,id]=l.slice(i,i+4).map(v=>v|0),k=chB(x,y,z),era=W.le(x,y,z);if(id&&!BL[id])continue;if(FN?id?!cabeF(id):era!==B.raizv&&!FN.posto.has(k):proibC(id)||proibC(era)||era===B.bau||!id&&S.est&&S.est[0]===x&&S.est[1]===y+1&&S.est[2]===z){volta.push(x,y,z,era);continue}if(FN){if(id)FN.posto.add(k);ok.push(x,y,z,id);continue}semBal(x,y,z);danoBl.delete(k);if(id===B.bau&&!S.baus[k])S.baus[k]=Array(24).fill(null);if(id===B.balista&&S.bal.length<6)S.bal.push([x,y,z]);if(id===B.totemgelo&&S.tg.length<4)S.tg.push([x,y,z]);ok.push(x,y,z,id)}blocoRede(ok);if(fora)CO.ap=1;if(ok.length)fora?todos({bl:ok,w:0}):CO.bl.push(...ok);if(volta.length)g.ev.push({bl:volta,w:mundoN()})}
const limpaItens=l=>limpaS({v:1,sem:1,inv:Array.isArray(l)?l.slice(0,24):[]}).inv.slice(0,24);
function abreBau(k){if(souH()&&CO.trava[k])return avisa(`${CO.trava[k].nome} está usando este baú`);if(souC()){CO.pedeB=k;return paraH({bp:k})}abre('bau',{bau:k})}
function vigiaBau(){if(!souC()||!P.bau)return;const j=JSON.stringify(S.baus[P.bau]);if(j!==CO.bauJ){CO.bauJ=j;paraH({bs:[P.bau,S.baus[P.bau]]})}}
function fechaBau(k){if(!souC())return;const p=P.bau;P.bau=k;vigiaBau();P.bau=p;paraH({bf:k});delete S.baus[k]}
// carga da base perto de cada visitante, para os inimigos terem chão
const CO_guarda=c=>souH()&&CO.g.some(g=>g.dentro&&Math.max(Math.abs(c.cx-(g.J.x>>4)),Math.abs(c.cz-(g.J.z>>4)))<4);

// ---------- boneco dos outros ----------
function novoOutro(id){return{id,nome:'Viajante',cl:'',eq:{},mao:null,x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:0,tyaw:0,pit:0,hp:100,nv:1,f:0,passo:0,golpe:0,vis:null,visto:performance.now()}}
function perfilDe(o,p){if(!p||typeof p!=='object')return;const q=limpaS({v:1,sem:1,inv:[p.mao||null],eq:p.eq||{},nv:99,cl:p.cl});o.nome=limpaNome(p.nome)||'Viajante';o.cl=q.cl;o.c2=Object.hasOwn(CLASSES,p.c2)?p.c2:'';o.eq=q.eq;o.mao=q.inv[0];const sg=JSON.stringify([o.cl,o.eq.elmo,o.eq.peito,o.eq.botas,o.eq.sec]);if(sg!==o.sg){o.sg=sg;tiraVis(o)}}
const tiraVis=o=>{visMo(o,'');if(o.vis){cena.remove(o.vis.g);o.vis.mat.dispose();o.vis=null}if(o.div){o.div.remove();o.div=null}};
function animaOutro(o,dt){const morto=o.f&1,veu=o.f&2;if(!o.vis){o.vis=fazBoneco({...o.eq,arma:null},o.cl);cena.add(o.vis.g);o.div=document.createElement('div');o.div.className='vidaE amg';o.div.innerHTML='<b></b><i><u></u></i>';$('#flut').append(o.div)}
  const l=Math.hypot(o.tx-o.x,o.tz-o.z),k=l>8?1:Math.min(1,dt*11),px=o.x,pz=o.z;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*(l>8?1:Math.min(1,dt*14));o.z+=(o.tz-o.z)*k;let r=o.tyaw-o.yaw;r=Math.atan2(Math.sin(r),Math.cos(r));o.yaw+=r*Math.min(1,dt*12);const and=Math.hypot(o.x-px,o.z-pz);o.passo+=and*2.9;o.golpe-=dt;if(o.f&16&&o.golpe<=0)o.golpe=.28;
  const v=o.vis,g=v.g;g.visible=true;g.position.set(o.x,o.y+(morto?.25:0),o.z);g.rotation.y=o.yaw;g.rotation.x=morto?1.45:0;g.scale.setScalar(o.f&4?1.25:1);const s=Math.sin(o.passo)*Math.min(.85,and/dt*.18),gp=o.golpe>0?Math.sin((1-o.golpe/.28)*Math.PI):0;v.p[0].rotation.x=s;v.p[1].rotation.x=-s;v.b[0].rotation.x=o.eq.sec?(o.f&32?ANG_ESC:-s*.5):-s*.8;if(v.sec)poseEsc(v.sec,o.f&32?1:0);v.b[1].rotation.x=s*.8+.1+gp*1.9;v.segura(o.mao?{...o.mao,hd:1,cl:o.cl}:null);corLuz(W,o.x,o.y+1,o.z,v.mat.color);if(o.f&4)v.mat.color.g*=.8;v.mat.transparent=!!veu;v.mat.opacity=veu?.35:1;outroMo(o,and,dt);
  const t=naTela(o.x,o.y+(morto?1.2:2.25),o.z),d=o.div;d.hidden=!t;if(t){d.style.transform=`translate(${(t[0]-65)|0}px,${(t[1]-20)|0}px)`;d.style.setProperty('--v',o.hp/100);d.classList.toggle('caiu',!!morto);const n=morto?`${o.nome} caiu`:`${o.nome} · ${o.nv}`;if(d.firstChild.textContent!==n)d.firstChild.textContent=n}}
const outros=()=>!CO?[]:CO.host?CO.g.filter(g=>g.dentro).map(g=>g.o):[...CO.o.values()];
function animaCo(dt){if(!CO)return;for(const o of outros())animaOutro(o,dt)}

// ---------- o que cada um manda ----------
const bandeiras=()=>(J.morto?1:0)|(J.veu>0?2:0)|(J.urso>0?4:0)|(J.desafio>0?8:0)|(J.golpe>.15?16:0)|(J.bloq>0||J.mur?32:0);
const meuEst=()=>[r2(J.x),r2(J.y),r2(J.z),r2(J.yaw),r2(J.pit),bandeiras(),Math.max(0,Math.round(S.hp/vidaMax(S)*100)),S.nv,J.mo?MOK.indexOf(J.mo)+1:0];
const meuPerfil=()=>{const m=EU?.vv||null,l=s=>s&&{i:s.i,n:1,nv:s.nv,r:s.r,f:0,l:s.l,cj:s.cj,at:[]};return{nome:meuNome(),cl:S.cl,c2:temC2()?S.c2:'',d:Math.round(dps(S)),eq:Object.fromEntries(Object.entries(S.eq).filter(([k])=>k!=='amuleto'&&k!=='arma').map(([k,s])=>[k,l(s)])),mao:m&&{...l(m),n:1}}};
const recebeEst=(o,a)=>{if(!Array.isArray(a))return;const n=a.map(v=>num(v));o.tx=n[0];o.ty=num(n[1],-10,90);o.tz=n[2];o.tyaw=n[3];o.pit=n[4];o.f=n[5]|0;o.hp=num(n[6],0,100);o.nv=num(n[7],1,999)|0;o.mo=num(n[8],0,MOK.length)|0;if(!o.veio){o.veio=1;o.x=o.tx;o.y=o.ty;o.z=o.tz;o.yaw=o.tyaw}o.visto=performance.now()};
// estado do mundo que o visitante copia
const CMUNDO=['dia','px','est','pac','cf','trai','traiF','pov','povD','aviso','sino','cerco','mon','bal','tg','pf','ac','ft','cap','inv1','gp','nc','nf','hi','trv','gu','cr','tor','ev','rvs','trf'],PESSOAL=['nv','xp','hp','fome','sede','bol','inv','eq','sobra','cl','forca','veneno','antif','mis','op','fen','rel','foco','mk','tj','cs','fi','bp','mal','ru','su','mo','din','dep','c2','sl','sx','pod','evl','hd','tal','bes','cq'],ehCM=k=>Object.hasOwn(POVOS,k)||k.startsWith('rep_');
const estMundo=()=>({ds:DIA_SEG/60,fn:estF(),...Object.fromEntries(CMUNDO.map(k=>[k,S[k]])),c:Object.fromEntries(Object.entries(S.c).filter(([k])=>ehCM(k))),cv:C?{povo:C.povo,onda:C.onda,d:C.d,inv:C.inv||0}:null,bt:BT?[BT.k,BT.onda]:null,db:[...danoBl].slice(0,250)});
function copiaMundo(m){if(!m||typeof m!=='object')return;const o0=S.bt?.[1]||0;const q=limpaS({...m,cv:null,v:1,sem:S.sem,gen:S.gen,inv:[]});ligaDia(m.ds);copiaF(m.fn);for(const k of CMUNDO)S[k]=q[k];{const o=S.hi.k.ob;NS=o?{vis:1,x:o[0],z:o[2]}:null}for(const k in S.c)if(ehCM(k))delete S.c[k];for(const k in q.c)if(ehCM(k))S.c[k]=q.c[k];danoBl.clear();for(const d of Array.isArray(m.db)?m.db:[])if(Array.isArray(d)&&/^-?\d+,\d+,-?\d+$/.test(d[0])&&d[1]>0)danoBl.set(d[0],num(d[1]));S.bt=Array.isArray(m.bt)?[String(m.bt[0]),num(m.bt[1],0,3)|0]:null;if(S.bt&&S.bt[1]>1&&S.bt[1]!==o0&&!J.morto&&ftL?.q.k===S.bt[0])cura(vidaMax(S)*.3,1);
  if(m.cv&&Object.hasOwn(POVOS,m.cv.povo)){C=C||{t:99,pausa:0,lado:0,nasceu:1,rede:1};C.povo=m.cv.povo;C.onda=num(m.cv.onda,0,6)|0;C.d=num(m.cv.d,0,1e6);C.inv=num(m.cv.inv,0,4)|0}else C=null;ultH=''}
const infoE=e=>[e.id,e.t,e.nv,e.cap||null,e.cerco?1:0,e.ac||'',r2(e.x),r2(e.y),r2(e.z),e.max,e.ali?1:0,e.rv?[e.rv.p,e.rv.k,e.rv.t,e.rv.ci,e.rv.li,e.rv.v]:e.rvg?1:0];
const estE=e=>[e.id,r2(e.x),r2(e.y),r2(e.z),r2(e.yaw),Math.max(1,Math.round(e.hp/e.max*1000)),(e.bravo?1:0)|(e.atq>0?2:0)|(e.foge?4:0)|(e.visto>0?8:0)|(e.mk?(ORDC.indexOf(e.mk.cl)+1)<<4|e.mk.n<<7:0)|(e.aberto>0?512:0)|(e.guarda?1024:0),ESTN.reduce((t,k,i)=>t|(tem(e,k)?1<<i:0),0)];
function bate(){if(!CO)return;const t=performance.now(),lento=!CO.host&&!CO.direta;
  if(CO.bl.length)mandaBl();
  if(t-CO.pfT>300){CO.pfT=t;const p=meuPerfil(),j=JSON.stringify(p);if(j!==CO.pfJ){CO.pfJ=j;CO.pfM=p;CO.host?todos({pe:[0,p]}):paraH({pe:p})}vigiaBau()}
  if(CO.host){
    if(t-CO.muT>500){CO.muT=t;mandaOb();const m=estMundo(),j=JSON.stringify(m);if(j!==CO.muJ){CO.muJ=j;todos({mu:m})}for(const g of CO.g)if(g.dentro){let q=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const x=(g.J.x>>4)+a,z=(g.J.z>>4)+b;if(q<5&&!W.P.has(W.ch(x,z))){W.garante(x,z);q++}}}}
    for(const g of[...CO.g]){if(g.P.C.vivo&&g.dentro&&t-g.sT>(g.P.direta?80:190)){g.sT=t;const e=[];for(const q of E)if(!q.fora&&distE(q,g.J)<76){if(!g.sabe.has(q.id)){g.sabe.add(q.id);g.ev.push({ni:infoE(q)})}e.push(estE(q))}else g.sabe.delete(q.id);g.P.ligeiro({q:++g.sq,h:Math.round(S.hora*1e5)/1e5,l:document.hidden?1:0,e,p:[[0,...meuEst()],...CO.g.filter(o=>o!==g&&o.dentro).map(o=>[o.n,o.o.tx,o.o.ty,o.o.tz,o.o.tyaw,o.o.pit,o.o.f,o.o.hp,o.o.nv,o.o.mo|0])]})}
      if(g.ev.length&&g.P.C.saida.length<300)g.P.manda({ev:lote(g.ev)});if(!g.P.C.vivo&&Date.now()-g.P.C.caiu>60000||g.ev.length>3000)saiu(g,'saiu da sala')}}
  else if(CO.pronto){if(t-CO.sT>(CO.direta?80:190)){CO.sT=t;CO.P.ligeiro({q:++CO.sq,m:meuEst()})}if(CO.ev.length&&CO.P.C.saida.length<300)CO.P.manda({ev:lote(CO.ev)});if(!CO.P.C.vivo&&Date.now()-CO.P.C.caiu>60000)deixaSala('A ligação com a sala caiu. Seu progresso está salvo.')}
  if(t-(CO.grT||0)>400){CO.grT=t;hudGrupo()}}

// ---------- abrir a sala ----------
const codNovo=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>LETRAS[b%LETRAS.length]).join('');
const limpaCod=t=>String(t||'').toUpperCase().replace(/^.*SALA=/,'').replace(/^\s*OREN/,'').replace(/[^A-Z0-9]/g,'').slice(0,5);
const novoCO=o=>({J,gr:0,efT:0,efN:0,bl:[],ev:[],ap:0,pfT:0,pfJ:'',muT:0,muJ:'',sT:0,sq:0,trava:{},g:[],o:new Map(),sono:{},...o,tique:setInterval(()=>{try{bate()}catch(e){console.error(e)}},45)});
async function acordada(){try{CO.lk=await navigator.wakeLock?.request('screen')}catch{}}
async function abreSala(){if(CO)return;if(FN)return avisa('Saia da Fenda antes de abrir a sala');CO=novoCO({host:true,cod:codNovo()});const c=CO;ligaEco();acordada();desenhaSe();const R=await rede({cod:c.cod,host:true,mudou:desenhaSe,ouve:m=>CO===c&&ouveH(m)});if(CO!==c)return R.fecha();c.R=R;desenhaSe()}
const desenhaSe=()=>{if(!$('#painel').hidden&&P.aba==='sala'&&document.activeElement?.tagName!=='INPUT')desenhaPainel()};
function ouveH(m){const id=typeof m.id==='string'?m.id.slice(0,24):'';if(!id)return;let g=CO.g.find(g=>g.id===id);
  if(m.k==='ola'){if(m.v!==COV)return CO.R.manda({k:'velha',id});if(!g){if(FN)return CO.R.manda({k:'fenda',id});if(CO.g.length>=MAXJ-1)return CO.R.manda({k:'cheia',id});const n=[1,2,3].find(n=>!CO.g.some(g=>g.n===n));g={id,n,nome:limpaNome(m.nome)||'Viajante',o:novoOutro(n),ev:[],sabe:new Set(),sT:0,sq:0,uq:0,dentro:false};g.J={remoto:id,g,x:J.x,y:J.y,z:J.z,vx:0,vy:0,vz:0,w:.6,h:1.78,est:{},rec:{},morto:0,veu:0,desafio:0,golpe:0,armaT:0,imune:0};CO.g.push(g);const q=g;
      g.P=par({R:CO.R,id,inicia:true,ouve:m=>CO&&CO.g.includes(q)&&trataH(q,m),ligeiro:m=>CO&&CO.g.includes(q)&&ligeiroH(q,m),estado:()=>desenhaSe()})}CO.R.manda({k:'sim',id});if(!g.P.C.vivo)g.P.liga();return}
  if(!g)return;if(m.k==='d')g.P.chega(m.m);else if(m.k==='s')ligeiroH(g,m.m)}
// o mundo vai pela ligação direta quando ela abre logo; senão, pelos servidores
async function mandaMundo(g){if(g.indo)return;g.indo=1;for(let i=0;i<25&&!g.P.direta;i++)await new Promise(r=>setTimeout(r,200));g.indo=0;if(!CO?.g.includes(g))return;g.ev=[];g.sabe.clear();g.obVer=null;g.dentro=true;CO.gr=0;const c=await codigo();if(!CO?.g.includes(g))return;const n=Math.ceil(c.length/9000);for(let i=0;i<n;i++)g.P.manda({w:[i,n,c.slice(i*9000,i*9000+9000)]});
  g.ev.push(...[...CHAO.values()].map(c=>({chp:[c.id,c.s,r2(c.x),r2(c.y),r2(c.z),c.q]})));g.ev.unshift({eu:g.n},{mu:estMundo()},{pe:[0,CO.pfM||meuPerfil()]},...CO.g.filter(o=>o!==g&&o.pf).map(o=>({pe:[o.n,o.pf]})));avisa(`${g.nome} está entrando`,1);desenhaSe()}
function saiu(g,t){if(!CO.g.includes(g))return;CO.g=CO.g.filter(q=>q!==g);for(const k in CO.trava)if(CO.trava[k]===g)delete CO.trava[k];delete CO.sono[g.n];for(const e of E)if(e.mk?.n===g.n)e.mk=null;if(CO.voto){CO.voto.v.delete(g.n);setTimeout(()=>contaVoto(),0)}tiraVis(g.o);todos({fo:g.n});g.P.fecha();avisa(`${g.nome} ${t}`,1);desenhaSe()}
function ligeiroH(g,m){if(!m||!Array.isArray(m.m)||!(m.q>g.uq))return;g.uq=m.q;recebeEst(g.o,m.m);const o=g.o,q=g.J;q.x=o.tx;q.y=o.ty;q.z=o.tz;q.yaw=o.tyaw;q.morto=o.f&1?1:0;q.veu=o.f&2?1:0;q.urso=o.f&4?1:0;q.desafio=o.f&8?1:0}
function trataH(g,m){if(!m||typeof m!=='object')return;if(m.quero)return mandaMundo(g);if(m.tchau)return saiu(g,'saiu da sala');if(Array.isArray(m.ev))for(const e of m.ev.slice(0,80)){if(!CO?.g.includes(g))return;try{evH(g,e)}catch(x){console.error(x)}}}
function evH(g,m){const E1=id=>E.find(e=>e.id===id&&!e.fora);
  if(m.bl)noMundo(m.w,fora=>blocoDe(g,m.bl,fora));
  else if(m.pe){g.pf=m.pe;perfilDe(g.o,m.pe);g.nome=g.o.nome;todos({pe:[g.n,m.pe]},g);desenhaSe()}
  else if(m.b){const e=E1(m.b[0]),x=num(m.b[1],0,1e6);if(!e||!x)return;if(!(m.b[2]&2))hostToca(e,g.n,g.o.cl,0);if(e.fora)return limpaE();e.meu=0;if(m.b[2]&1)delete e.est.congelado;e.hp-=x;e.bravo=true;e.pisca=.12;e.visto=4;if(e.hp<=0){morreE(e);limpaE()}}
  else if(m.es){const e=E1(m.es[0]);if(e&&ESTN.includes(m.es[1])){aplica(e,m.es[1],num(m.es[2],0,12),'eu',num(m.es[3],0,1e5));e.bravo=true}}
  else if(m.ex){const e=E1(m.ex[0]);if(e){e.ex=num(m.ex[1],-14,14);e.ez=num(m.ex[2],-14,14)}}
  else if(m.nb){const[t,x,y,z]=m.nb,b=Object.hasOwn(BICHO,t)&&BICHO[t];if(!b||b.papel||b.elite||b.totem||C||FN||E.length>45||Math.hypot(num(x)-g.J.x,num(z)-g.J.z)>45)return;const nv=b.manso?1:nivelInimigo(S,W.longe(num(x),num(z)));comJ(g.J,()=>nasceBicho(t,num(x),num(y,1,ALT),num(z),nv))}
  else if(m.ti){tiroVis(m.ti);todos({ti:m.ti},g)}
  else if(m.bp){const k=String(m.bp);if(!S.baus[k])return;if(CO.trava[k]&&CO.trava[k]!==g||P.bau===k&&!$('#painel').hidden)return g.ev.push({av:['Alguém já está usando este baú']});CO.trava[k]=g;g.ev.push({bo:[k,S.baus[k]]})}
  else if(m.bs){const k=String(m.bs[0]);if(CO.trava[k]===g&&S.baus[k])S.baus[k]=limpaItens(m.bs[1])}
  else if(m.bf){const k=String(m.bf);if(CO.trava[k]===g)delete CO.trava[k]}
  else if(m.sino)geral(()=>tocaSino());
  else if(m.saq){const k=String(m.saq);if(/^-?\d+,-?\d+$/.test(k)&&S.ac[k]===-1){S.ac[k]=S.dia;S.c.orcs=(S.c.orcs||0)+2}}
  else if(Array.isArray(m.cv)){const a=[String(m.cv[0]),num(m.cv[1]),num(m.cv[2]),num(m.cv[3])];if(!saiCv(...a))g.ev.push({cx:a})}
  else if(m.so)socorre(g.J,1);
  else if(Array.isArray(m.ga)){if(m.ga[0]==='g'||m.ga[0]==='e')fazG(m.ga[0],String(m.ga[1]))}
  else if(m.ft){comJ(g.J,()=>acaoFt(String(m.ft[0]),String(m.ft[1])))}
  else if(Array.isArray(m.ptl)){const[x,y,z]=m.ptl.map(v=>v|0);if(Math.hypot(x-g.J.x,z-g.J.z)<11)trancaP(x,y,z)}
  else if(Array.isArray(m.obx)){const[x,y,z]=m.obx.map(v=>v|0);if(Math.hypot(x-g.J.x,z-g.J.z)<11){if(daObra(x,y,z))poeOb(x,y,z,0);tiraOb(x,y,z)}}
  else if(m.obp){if(m.obp==='pede')comJ(g.J,()=>geral(()=>trocaOb('pede')))}
  else if(Array.isArray(m.lg)||m.pgc)chH(g,m)
  else if(m.con){const[x,y,z]=m.con.map(v=>v|0),k=chB(x,y,z);if(danoBl.has(k)){const v=C?danoBl.get(k)-40:0;v>0?danoBl.set(k,v):danoBl.delete(k);apaga(x,y,z)}}
  else if(m.fal){if(temPac(S,'verdanos'))faltaPac('Derrubou uma árvore viva')}
  else if(m.sono)querDormir(g.n,g.nome)
  else if(m.mk){const e=E1(m.mk);if(e){hostToca(e,g.n,g.o.cl,1);limpaE()}}
  else if(m.gr){if(m.gr.su){const t=performance.now();if(![g.o.cl,g.o.c2].includes(m.gr.su[0])||!(g.o.nv>=SU_NV)||t-(g.suT||-1e9)<6000)return;g.suT=t}evG(m.gr);todos({gr:m.gr},g)}
  else if(m.le){const n=m.le[0]|0,p=num(m.le[1],.2,.8);if(n!==g.n)levanta(n,p)}
  else if(m.vo)votou(g.n,m.vo[0]|0,!!m.vo[1])
  else if(m.vp){if(m.vp==='sairf'&&FN?.fim)voltaG('fim');else if(m.vp==='fenda'){if(DEFF(String(m.k)))propoe(g.n,g.nome,'fenda',{povo:m.k})}else if(m.vp==='inf'){const n=num(m.n,1,9999)|0;propoe(g.n,g.nome,'inf',{n,s:(Array.isArray(m.s)?m.s:[]).filter(k=>SELO_T.includes(k)).slice(0,3)})}else if(['adeus','traicao','sairf','hordas'].includes(m.vp))propoe(g.n,g.nome,m.vp)}
  else if(m.hm)marcaH(String(m.hm));
  else if(m.hl)soltaH(String(m.hl));
  else if(m.rn){if((emM()||emI())&&Array.isArray(m.rn))tocaRuna({x:m.rn[0]|0,y:m.rn[1]|0,z:m.rn[2]|0})}
  else if(m.trib){if(S.pac&&TRIB[S.pac.povo]&&!pagoPac()){S.pac.pago=S.px;geral(()=>avisa(`${g.nome} pagou o tributo dos ${nPac()}`,1))}}}
// dormir: só pula a noite quando todos pedirem
function dormeCo(){if(souC()){paraH({sono:1});return avisa('Esperando os outros dormirem',1)}querDormir(0,meuNome())}
function querDormir(n,nome){const t=performance.now(),l=[0,...CO.g.filter(g=>g.dentro&&g.P.C.vivo).map(g=>g.n)];CO.sono[n]=t;const q=l.filter(k=>t-(CO.sono[k]||-1e9)<45000).length;if(q<l.length)return geral(()=>avisa(`${nome} quer dormir: ${q} de ${l.length}. Todos precisam tocar em Dormir`,1));const m=negaSono();if(m)return geral(()=>avisa(m,1));CO.sono={};S.hora=1;for(const e of E)if(!e.b.manso)some(e);limpaE();todos({bd:1});acorda()}
function acorda(){S.c.dormiu=1;S.hp=Math.min(vidaMax(S),S.hp+vidaMax(S)*.5);cartaz('Bom dia','Vocês descansaram e recuperaram vida.');salvar()}
function premioC(venceu,alva){if(venceu){S.c.cercos++;if(!alva)S.c.comandante=(S.c.comandante||0)+1;const k=Math.max(1,numC()-1),ins=(alva?3:6)+k*(alva?1:2),it=itemQualquer(S.nv+2+k,{mn:alva?1:3});da(S,it);da(S,'insignia',ins);da(S,'fragcj',alva?1:3);xp(60+40*k);achou(it);cartaz(alva?'Vocês resistiram ao Cerco':'O Cerco acabou: vitória!',`Prêmio: ${nomeDe(it)} (${rarDe(it).n}), ${ins} insígnias e ${alva?'1 fragmento':'3 fragmentos'} de conjunto.`,'/vitoria')}else cartaz(alva?'Eles levaram a melhor':'Derrubaram o estandarte','Reforcem a base juntos para a próxima.','/derrota');mudou()}

// ---------- entrar na sala ----------
async function entraSala(cod){cod=limpaCod(cod);if(CO||cod.length<5)return avisa('O código tem 5 letras e números');if(FN)return avisa('Saia da Fenda antes de entrar na sala');if(C)return avisa('Termine o Cerco antes de entrar numa sala');salvar();
  CO=novoCO({host:false,cod,id:aoAcaso(6),meu:JSON.parse(pacote0()),pronto:false,partes:[],uq:0,fila:[],t0:Date.now(),et:'Procurando a sala'});const c=CO;desenhaSe();acordada();
  const R=await rede({cod,host:false,mudou:desenhaSe,ouve:m=>{if(CO!==c||m.id!==c.id)return;if(m.k==='sim'&&!c.sim){c.sim=1;c.et='Ligando';c.P.liga();desenhaSe()}else if(m.k==='cheia')deixaSala('A sala já tem 4 jogadores.');else if(m.k==='fenda')deixaSala('O grupo está dentro de uma Fenda. Tente de novo quando eles saírem.');else if(m.k==='velha')deixaSala('As versões do jogo são diferentes. Fechem e abram o Rancor nos dois celulares.');else if(m.k==='d')c.P.chega(m.m);else if(m.k==='s')ligeiroC(m.m)}});if(CO!==c)return R.fecha();c.R=R;
  c.P=par({R,id:c.id,inicia:false,ouve:m=>CO===c&&trataC(m),ligeiro:m=>CO===c&&ligeiroC(m),estado:on=>{if(CO!==c)return;c.direta=c.P?.direta;if(on&&!c.pediu){c.pediu=1;c.et='Recebendo o mundo';c.P.manda({quero:1})}if(!on&&c.pronto)avisa('Ligação perdida: tentando voltar',1);desenhaSe()}});
  const ola=()=>{if(CO!==c)return;if(!c.P.C.vivo){R.manda({k:'ola',id:c.id,v:COV,nome:meuNome()});if(c.sim&&!c.P.C.con)c.P.liga()}if(!c.pronto&&Date.now()-c.t0>45000)return deixaSala(c.sim?'A sala não respondeu a tempo. Tente de novo.':R.prontas()?'Não achei essa sala. Confira o código e se a sala ainda está aberta.':'Sem ligação com a internet.');setTimeout(ola,1500)};ola()}
function trataC(m){if(!m||typeof m!=='object')return;if(m.tchau)return deixaSala('A sala foi fechada. Seu progresso está salvo.');if(m.w){const[i,n,t]=m.w;if(!(n>0&&n<4000&&i>=0&&i<n)||typeof t!=='string')return;CO.partes[i]=t;CO.et=`Recebendo o mundo: ${Math.round(CO.partes.filter(Boolean).length/n*100)}%`;desenhaSe();if(CO.partes.filter(Boolean).length===n){const c=CO.partes.join('');CO.partes=[];chegaMundo(c)}return}
  if(Array.isArray(m.ev))CO.pronto?m.ev.forEach(evC1):CO.fila.push(...m.ev)}
const evC1=m=>{if(!CO)return;try{evC(m)}catch(x){console.error(x)}};
async function chegaMundo(t){const c=CO,h=await abreCodigo(t);if(CO!==c)return;if(!h)return deixaSala('O mundo chegou com defeito. Tente de novo.');
  const p=limpaS(c.meu);for(const k of PESSOAL)h[k]=p[k];const cm=h.c;h.c={...p.c};for(const k in h.c)if(ehCM(k))delete h.c[k];for(const k in cm)if(ehCM(k))h.c[k]=cm[k];h.fen=diasFen(p.fen,c.meu.dia,h.dia);h.rec=p.rec;h.baus={};h.cv=null;h.seg='';h.lar=h.lar||null;c.troca=1;comeca(h);c.troca=0;c.J=J;ligaEco();c.pronto=true;c.bl=[];J.imune=4;const f=c.fila;c.fila=[];f.forEach(evC1);if(CO===c){fecha();SOM.toca('nivel');cartaz('Você entrou na sala','O que você ganhar aqui vai com você. Construções e baús ficam no mundo do anfitrião.')}}
function ligeiroC(m){if(!CO?.pronto||!m||!(m.q>CO.uq))return;CO.uq=m.q;CO.snT=performance.now();const h=num(m.h,0,1);if(Math.abs(h-S.hora)>.002)S.hora=h;if(!!m.l!==!!CO.longe){CO.longe=m.l;if(m.l)avisa('O anfitrião saiu da tela: o mundo espera ele voltar',1)}
  const vi=new Set();for(const a of Array.isArray(m.e)?m.e.slice(0,140):[]){const e=E.find(e=>e.id===a[0]);vi.add(a[0]);if(!e)continue;e.falta=0;e.tx=num(a[1]);e.ty=num(a[2]);e.tz=num(a[3]);e.tyaw=num(a[4]);e.hp=Math.max(.4,e.max*num(a[5],0,1000)/1000);const f=a[6]|0;e.bravo=!!(f&1);if(f&2&&e.atq<=0)e.atq=.3;e.foge=!!(f&4);if(f&8)e.visto=2;e.aberto=f&512?.4:0;e.guarda=f&1024?1:0;e.mkS=f>>4&7?{cl:ORDC[(f>>4&7)-1],n:f>>7&3}:null;if(!(performance.now()-(e.loc||-1e9)<350))ESTN.forEach((k,i)=>{if(a[7]>>i&1){if(!e.est[k]||e.est[k].t<.5)e.est[k]={...(e.est[k]||{}),t:.7,quem:'eu',f:e.est[k]?.f||0,n:e.est[k]?.n||1}}else delete e.est[k]})}
  for(const e of E)if(!vi.has(e.id)&&(e.falta=(e.falta||0)+1)>3)some(e);limpaE();for(const a of Array.isArray(m.p)?m.p.slice(0,4):[]){const n=a[0]|0;let o=CO.o.get(n);if(!o)CO.o.set(n,o=novoOutro(n));recebeEst(o,a.slice(1))}}
function evC(m){const E1=id=>E.find(e=>e.id===id&&!e.fora);
  if(m.bl)noMundo(m.w,()=>blocoRede(m.bl));
  else if(m.mu)copiaMundo(m.mu);
  else if(m.ni){const[id,t,nv,cap,ce,ac,x,y,z,mx,ali,rv]=m.ni,rq=Array.isArray(rv)&&rv[2]===t?limpaRv1({p:rv[0],k:rv[1],t,ci:rv[3],li:rv[4],v:rv[5]}):null;if(!Object.hasOwn(BICHO,t)||E1(id)||E.length>140)return;const q=cap&&Object.hasOwn(POVOS,cap.povo||'')?{t,povo:cap.povo,k:Math.abs(cap.k|0)%8,bl:BL[cap.bl]?.s?cap.bl:B.tabua,v:num(cap.v,1,9)}:null;CO.cria=1;try{const e=nasceBicho(t,num(x),num(y),num(z),num(nv,1,999),{...(q?{cap:q}:{}),...(rq?{rv:rq}:rv===1?{rvg:1}:{}),...(ac?{ac:String(ac)}:{}),cerco:!!ce,...(ali&&BICHO[t].povo?{ali:1,bravo:false}:{})});e.id=id;e.max=num(mx,1,1e7);e.hp=e.max}finally{CO.cria=0}}
  else if(m.mo){const e=E1(m.mo[0]);if(!e)return;e.x=num(m.mo[1]);e.y=num(m.mo[2]);e.z=num(m.mo[3]);e.b.sob&&FN||distE(e,J)<64?morreE1(e):some(e);limpaE()}
  else if(m.da){const e=E1(m.da[1]);apanha(num(m.da[0],0,1e6),e,{magico:m.da[2],semBloq:m.da[3]})}
  else if(m.ap){if(['veneno','preso'].includes(m.ap[0]))aplica(J,m.ap[0],num(m.ap[1],0,12),'',num(m.ap[2],0,1e5))}
  else if(m.pe){const n=m.pe[0]|0;let o=CO.o.get(n);if(!o)CO.o.set(n,o=novoOutro(n));perfilDe(o,m.pe[1]);desenhaSe()}
  else if(m.fo){const o=CO.o.get(m.fo);if(o){avisa(`${o.nome} saiu da sala`,1);tiraVis(o);CO.o.delete(m.fo);desenhaSe()}}
  else if(m.ti)tiroVis(m.ti);
  else if(m.av)avisa(String(m.av[0]).slice(0,160),m.av[1]);
  else if(m.ca)cartaz(String(m.ca[0]).slice(0,80),String(m.ca[1]).slice(0,400),typeof m.ca[2]==='string'&&/^\/?[a-z_]{2,20}$/.test(m.ca[2])?m.ca[2]:undefined);
  else if(m.so)tocaO.call(SOM,String(m.so[0]));
  else if(m.ef){if(EFN.includes(m.ef[0])&&distE({x:num(m.ef[1]),z:num(m.ef[3])},J)<60){const o=m.ef[5]||{};efeito(m.ef[0],num(m.ef[1]),num(m.ef[2]),num(m.ef[3]),num(m.ef[4],0,14),{t:num(o.t??.5,.05,4),de:num(o.de??.45,0,2),sobe:num(o.sobe||0,-5,5),op:num(o.op??1,0,1),vx:num(o.vx||0,-9,9),vz:num(o.vz||0,-9,9)})}}
  else if(m.bo){const k=String(m.bo[0]);if(CO.pedeB!==k||!$('#painel').hidden)return paraH({bf:k});CO.pedeB='';S.baus[k]=limpaItens(m.bo[1]);CO.bauJ=JSON.stringify(S.baus[k]);abre('bau',{bau:k})}
  else if(m.bd)acorda();
  else if(m.eu)CO.n=m.eu|0;
  else if(m.fe){const[k,sem,nv,lv]=m.fe;if((Object.hasOwn(FEN,k)||ehM(k))&&!FN){if(J.morto){J.morto=0;J.caido=0;S.hp=vidaMax(S)*.5}abreFenda(k,num(sem,-2147483648,2147483647)|0,num(nv,1,999)|0,num(lv,1,99)|0);fecha()}}
  else if(m.fv)fechaFenda(m.fv);
  else if(m.ma)premioAla(m.ma);
  else if(m.hf){if(NPC[m.hf[0]])fala(m.hf[0],String(m.hf[1]).slice(0,240))}
  else if(m.hp)premioH(m.hp);
  else if('hn'in m)NS=Array.isArray(m.hn)?{vis:1,x:num(m.hn[0],-5e5,5e5),z:num(m.hn[1],-5e5,5e5)}:null;
  else if(m.inq){const[t,h,nv,n,s]=m.inq;if(!FN&&Object.hasOwn(INFD,String(t))){if(J.morto){J.morto=0;J.caido=0;S.hp=vidaMax(S)*.5}abreInf(t,num(h,-2147483648,2147483647)|0,num(nv,1,99999)|0,num(n,1,9999)|0,(Array.isArray(s)?s:[]).filter(k=>SELO_T.includes(k)).slice(0,3))}}
  else if(Array.isArray(m.hin)){const[t,h,nv]=m.hin;if(!FN&&Object.hasOwn(INFD,String(t))){if(J.morto){J.morto=0;J.caido=0;S.hp=vidaMax(S)*.5}abreHd(t,num(h,-2147483648,2147483647)|0,num(nv,1,99999)|0)}}
  else if(Array.isArray(m.hq)){const h=FN?.inf?.hd;if(h){h.w=num(m.hq[0],0,9999)|0;h.vi=num(m.hq[1],0,99)|0;h.n0=num(m.hq[2],0,99)|0;FN.nv=num(m.hq[3],1,99999)|0;h.gap=num(m.hq[4],0,60)}}
  else if(Array.isArray(m.hw)){const h=FN?.inf?.hd,w=num(m.hw[0],1,9999)|0;if(h&&w>(h.f||0))premioW(w,!!m.hw[1])}
  else if(m.iq){if(emI()){FN.inf.p=num(m.iq[0],0,100);FN.inf.t=num(m.iq[1],-1e4,INF_T)}}
  else if(m.inp)ligaPoder(String(m.inp));
  else if(m.lvt){if(FN&&J.morto)levantado(.5)}
  else if(m.aw){const[x,z,r,t]=m.aw.map(v=>num(v));if(FN&&AV.length<90)aviso(x,z,Math.min(9,r),Math.min(6,Math.max(.05,t)),()=>{},/^#[0-9a-f]{6}$/.test(m.aw[4])?m.aw[4]:undefined)}
  else if(m.pg){const[x,z,r]=m.pg.map(v=>num(v));if(FN)visPega({x,z,r:Math.min(9,r)},EFN.includes(m.pg[3])?m.pg[3]:'rocha')}
  else if(m.tp){const[x,y,z]=m.tp.map(v=>num(v));if(FN){J.x=x;J.y=y;J.z=z;J.vx=J.vy=J.vz=0;enche();avisa('A arena se fechou: você foi levado até o grupo',1)}}
  else if(m.cb)mostraCombo(m.cb);
  else if(m.tr)triade();
  else if(Array.isArray(m.cx))voltaCv(m.cx);
  else if(Array.isArray(m.evp))premioEv(String(m.evp[0]),m.evp[1],m.evp[2],m.evp[3]);
  else if(Array.isArray(m.awr))avisoR(num(m.awr[0]),num(m.awr[1],-10,120),num(m.awr[2]),num(m.awr[3],0,20),num(m.awr[4],.1,9));
  else if(m.evn){const e=limpaEv({id:0,px:0,a:m.evn});if(e.a){evEu().a=e.a;anunciaEv(e.a)}}
  else if(Array.isArray(m.cp))premioCv(String(m.cp[0]),m.cp[1]);
  else if(Array.isArray(m.gp))premioG(String(m.gp[0]),m.gp[1]);
  else if(m.sg)ganhaSu(CARGA.aliado);
  else if(m.gr)evG(m.gr);
  else if(m.le)levantado(m.le);
  else if(m.vt)mostraVoto(m.vt);
  else if(m.vn)placar(m.vn);
  else if(m.vf)tiraVoto();
  else if(m.fp){const[t,k,p,nv,x,z,lv]=m.fp;if(Object.hasOwn(POVOS,k)&&['c','t','caiu','b'].includes(t)&&Math.hypot(num(x)-J.x,num(z)-J.z)<70)premioFt(t,k,num(p,1,3)|0,num(nv,1,999)|0,num(lv,1,99)|0)}
  else if(m.chp||m.chx!==undefined||m.chg)chC(m);
  else if('obl'in m)recebeOb(Array.isArray(m.obl)?m.obl:null);
  else if(m.iv)premioInv(!!m.iv[0],num(m.iv[1],1,4)|0);
  else if(m.fi)premioC(m.fi[0],m.fi[1])}
// o que o visitante grava: o próprio mundo, com o personagem atualizado
function pacoteC(){const b={...CO.meu};if(CO.pronto){for(const k of PESSOAL)b[k]=S[k];if(J.morto){b.hp=vidaMax(S)*.7;b.veneno=0}b.fen=diasFen(S.fen,S.dia,CO.meu.dia);b.rec=J.rec;b.c={...CO.meu.c};for(const k in S.c)if(!ehCM(k))b.c[k]=S.c[k]}return JSON.stringify(b)}
// sai da sala. Com texto, volta ao próprio mundo e avisa
function deixaSala(t){const c=CO;if(!c||c.saindo)return;c.saindo=1;let meu=null;if(!c.host){meu=pacoteC();if(c.pronto)salvar()}try{/* o que ainda estava na fila vai antes do adeus */if(c.host)for(const g of c.g){if(g.ev.length)g.P.manda({ev:g.ev.splice(0)});g.P.manda({tchau:1});tiraVis(g.o)}else{if(c.ev?.length)c.P?.manda({ev:c.ev.splice(0)});c.P?.manda({tchau:1})}}catch{}clearInterval(c.tique);for(const o of c.o.values())tiraVis(o);try{c.lk?.release()}catch{}const fx=()=>{for(const g of c.g)g.P.fecha();c.P?.fecha();c.R?.fecha()};setTimeout(fx,500);CO=null;if(W)W.eco2=null;$('#grupo').hidden=true;tiraVoto();
  if(!c.host&&c.pronto&&t!==null){const s=limpaS(JSON.parse(meu));if(s)comeca(s)}if(t)cartaz('Sala encerrada',t);mudou();if(!$('#painel').hidden)desenhaPainel()}
addEventListener('pagehide',()=>{if(CO)try{CO.host?CO.g.forEach(g=>g.P.manda({tchau:1})):CO.P?.manda({tchau:1})}catch{}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&CO){CO.R?.acorda();acordada()}});

// ---------- tela ----------
function hudGrupo(){const b=$('#grupo'),l=outros();b.hidden=!l.length;const h=l.map(o=>`<div class="${o.f&1?'cd':''}"><img src="arte-ui/r_${o.cl||'guardiao'}.webp" alt=""><span><b>${esc(o.nome)}</b><i style="--v:${o.hp/100}"></i><small>${o.f&1?'caiu':Math.round(distE(o,J))+' blocos'}</small></span></div>`).join('');if(b.h!==h){b.h=h;b.innerHTML=h}}
const cartaoJ=(nome,cl,nv,sub)=>`<div class="cj"><img src="arte-ui/r_${cl||'guardiao'}.webp" alt="" style="${cl?'':'filter:grayscale(1)'}"><b>${esc(nome)}</b><span>${cl?CLASSES[cl].n:'Sem classe'}${nv?` · nível ${nv}`:''}</span><small>${sub}</small></div>`;
function painelSala(){if(!CO)return`<div class="lado"><div><h3 style="margin-top:0">Seu nome na sala</h3><input id="onome" maxlength="12" placeholder="${esc(S.cl?CLASSES[S.cl].n:'Viajante')}" value="${esc(S.op.nome||'')}" autocomplete="off"><h3>Abrir a sua sala</h3><p style="font-size:14px">Seus amigos entram no seu mundo. Até 4 pessoas.</p><div class="bs"><button class="bt p" data-a="sabre">Abrir sala</button></div></div><div><h3 style="margin-top:0">Entrar na sala de alguém</h3><input id="ocod" maxlength="12" placeholder="OREN-" value="${P.cod?'OREN-'+esc(P.cod):''}" autocapitalize="characters" autocomplete="off" spellcheck="false"><div class="bs"><button class="bt p" data-a="sentra">Entrar</button></div><p style="font-size:14px;color:var(--fraca)">Você leva seu personagem e traz de volta nível, itens e insígnias. O seu mundo fica guardado.</p></div></div>`;
  const no=CO.R?CO.R.prontas():0;if(!CO.host&&!CO.pronto)return`<h3 style="margin-top:0">Sala OREN-${CO.cod}</h3><p>${CO.et}…</p><p style="font-size:14px;color:var(--fraca)">Servidores no ar: ${no} de ${CO.R?.total||6}</p><div class="bs"><button class="bt" data-a="ssai">Cancelar</button></div>`;
  const q=[cartaoJ(meuNome(),S.cl,S.nv,CO.host?'Você, anfitrião':'Você'),...(CO.host?CO.g.map(g=>cartaoJ(g.nome,g.o.cl,g.o.nv,!g.P.C.vivo?'reconectando':g.dentro?g.P.direta?'ligação direta':'pelos servidores':'entrando')):[...CO.o.values()].map(o=>cartaoJ(o.nome,o.cl,o.nv,o.id?'na sala':'anfitrião')))];while(q.length<MAXJ)q.push('<div class="cj vz"><b>Vaga</b><small>mande o código</small></div>');
  return`<div class="scod"><span>Código da sala</span><b>OREN-${CO.cod}</b>${CO.host?'<button class="bt p" data-a="sconv">Convidar</button>':''}<button class="bt" data-a="ssai">${CO.host?'Fechar sala':'Sair da sala'}</button></div><div class="cjs">${q.join('')}</div><p style="font-size:14px;color:var(--fraca)">${CO.host?`Servidores no ar: ${no} de ${CO.R?.total||6}. Deixe o jogo aberto: sem você na tela, o mundo para.`:`Sua ligação: ${CO.P.direta?'direta':'pelos servidores'}. Baús e construções são do anfitrião; o pacto é decidido em votação.`}</p>${combosDaSala()}`}
async function convida(){const u=location.origin+location.pathname+'#sala='+CO.cod,t=`Vem jogar Rancor comigo! Sala OREN-${CO.cod}`;try{if(navigator.share)return await navigator.share({title:'Rancor',text:t,url:u})}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+u);avisa('Convite copiado: cole na conversa')}catch{avisa(`Código: OREN-${CO.cod}`)}}
