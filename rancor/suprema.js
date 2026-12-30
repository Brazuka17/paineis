// Suprema: a terceira habilidade, uma por classe, no nível 18. Não tem espera: carrega fechando combos.
// S.su = carga de 0 a 100 (pessoal, vai no save). J.sup = {cl,t,tk} enquanto dura. Força parte de forcaH(), como as outras.
const SU_NV=18,CARGA={solo:25,grupo:15,aliado:8,queda:3,grande:8};
const SUPREMA={
  guardiao:['Égide de Oren',8,'Por 8 segundos você recebe 75% menos dano e atrai todos em volta. O grupo recebe 40% menos. No fim, uma onda enorme.'],
  mago:['Nevasca Eterna',8,'Uma nevasca anda com você por 8 segundos: fere sem parar e congela quem fica perto.'],
  cacador:['Céu de Flechas',6,'Por 6 segundos, cada inimigo a até 22 blocos recebe uma flecha a cada meio segundo.'],
  curandeiro:['Alvorada',4,'Vida cheia para você e o grupo, levanta quem caiu, e ninguém fere você por 4 segundos. A luz queima em volta.'],
  ladino:['Dança das Sombras',2,'Some e golpeia até 10 vezes os inimigos por perto. Nada acerta você enquanto dura.'],
  necromante:['Rei Caído',60,'Ergue um colosso de ossos por 60 segundos. Ele bate em área e atrai os inimigos. A carga volta a subir quando ele se desfaz.'],
  druida:['Despertar da Mata',8,'A mata prende, fere e envenena todos em volta, e recupera a sua vida e a do grupo por 8 segundos.']};
// alcança de cima da muralha: a suprema vale até 14 blocos de altura
const pertoS=r=>E.filter(e=>!e.fora&&!amigo(e)&&!(e.b.manso&&!e.bravo)&&Math.abs(e.y-J.y)<14&&distE(e,J)<r+e.w/2);
const supAberta=()=>!!S.cl&&S.nv>=SU_NV,supPronta=()=>supAberta()&&S.su>=100;
const reiV=()=>SERVOS.find(s=>s.tipo==='rei'&&s.t>0);/* o colosso fica em campo sem travar montaria nem menus */
function ganhaSu(n){if(!supAberta()||J.remoto||J.morto||J.sup||reiV()||S.su>=100)return;S.su=Math.min(100,(S.su||0)+n*(temP('supfacil')?1.3:1));if(S.su>=100){SOM.toca('pronto');numero(J.x,J.y+2.9,J.z,'SUPREMA PRONTA','combo');vib(40);if(!S.c.dicaSu){S.c.dicaSu=1;avisa(`${SUPREMA[suCl()][0]} está pronta: ${toque?'toque no botão grande':'aperte Z'}`,1)}}}
const caiuSu=e=>{if(e.meu&&!e.b.manso&&!e.b.totem)ganhaSu(e.b.papel||e.cap||e.b.elite||e.af?CARGA.grande:CARGA.queda)};
// aparece por um instante, sem parar o jogo
function faixaSu(cl){const d=$('#fxs');d.innerHTML=`<img src="arte-ui/r_${cl}.webp" alt=""><b>${SUPREMA[cl][0]}</b>`;d.style.setProperty('--c',CLASSES[cl].c);d.hidden=false;d.classList.remove('vai');void d.offsetWidth;d.classList.add('vai');clearTimeout(d.tm);d.tm=setTimeout(()=>d.hidden=true,1100)}
const FXSU={guardiao:'anel',mago:'nova',cacador:'luz',curandeiro:'feixe',ladino:'corte',necromante:'vazio',druida:'raizes'};
function usaSu(){if(!rodando||J.morto||!supAberta()||J.sup)return;if(S.su>=100)desce();if(S.su<100)return avisa(`A suprema carrega com combos: ${Math.floor(S.su)}%`);if(FN?.fim)return avisa('A luta aqui já acabou');const cl=suCl(),f=forcaH(),p1=S.op.pessoa===1,ALC={cacador:22,ladino:13}[cl];if(ALC&&!pertoS(ALC).length)return avisa('Nenhum inimigo ao alcance da suprema');S.su=0;J.sup={cl,t:cl==='necromante'?2:SUPREMA[cl][1],tk:0,n:0,f};S.c.sup=(S.c.sup||0)+1;J.golpe=J.dur=.35;faixaSu(cl);SOM.toca('suprema');SOM.toca(SOMH[cl][1]);treme(.18,.6);vib(90);trava(90);efeito(FXSU[cl],J.x-(p1?Math.sin(J.yaw)*7:0),J.y+1.6,J.z-(p1?Math.cos(J.yaw)*7:0),p1?7:cl==='necromante'?11:12,{t:.8,de:.2,op:p1?.75:.9});rodaSu(cl);anel(J.x,J.y,J.z,4,[CLASSES[cl].c,'#ffffff'],44);anel(J.x,J.y,J.z,8,[CLASSES[cl].c,'#ffffff'],60);
  comHab(()=>{for(const e of pertoS(12))tocaG(e);
    if(cl==='guardiao'){J.desafio=8;for(const e of pertoS(14)){e.bravo=true;e.visto=8}}
    if(cl==='curandeiro'){J.imune=Math.max(J.imune,4);S.veneno=0;J.est.preso=0;cura(vidaMax(S),1);for(const e of pertoS(9)){fere(e,f*5,{magico:1});if(!e.fora)empurra(e,J,10)}for(const o of outros())if(o.f&1&&distE(o,J)<30)levanta(nDe(o),.8)}
    if(cl==='ladino'){J.imune=Math.max(J.imune,2.2);J.veu=Math.max(J.veu||0,2.2)}
    if(cl==='necromante')chamaColosso();
    if(cl==='druida'){for(const e of pertoS(11)){aplica(e,'preso',5);fere(e,f*4,{magico:1});if(e.fora)continue;aplica(e,'veneno',8,'eu',f*.5);efeito('raizes',e.x,e.y+.9,e.z,3,{t:1.6,de:.6})}J.rnv=8;J.rnvQ=vidaMax(S)*.06}
  });if(CO)paraG({su:[cl,r2(J.x),r2(J.y),r2(J.z)]});limpaE();mudou();salvar()}
// marca no chão, na cor da classe, que anda junto até acabar
const RAIO_SU={guardiao:9,mago:9,cacador:12,curandeiro:9,ladino:7,druida:11};
function rodaSu(cl){const r=RAIO_SU[cl];if(!r)return;const c=CLASSES[cl].c;for(const q of[r,r*.93])zona({x:J.x,y:J.y,z:J.z,r:q,t:SUPREMA[cl][1],cada:.25,tipo:'su',c,seg:1,fn:z=>{if(!J.sup){z.t=0;return}if(q!==r)return;for(let i=0;i<4;i++){const g=rnd(0,6.283);solta(z.x+Math.sin(g)*r,z.y+.2,z.z+Math.cos(g)*r,[c,'#ffffff'],1,.5,.9,.17,-3)}}})}
const vReiCaido=()=>{const v=servoVis(),o='#e4dcc6',e='#b3a88c',n='#2a1b3a',c=[...v.corpo];for(const k of[-1,1])c.push([.3,.22,.34,k*.32,1,0,o],[.2,.1,.26,k*.36,1.13,0,e],[.05,.24,.05,k*.38,1.26,0,o],[.05,.16,.05,k*.28,1.22,.08,o],[.09,.08,.04,k*.08,1.27,-.185,'#d06bff']);for(const[x,z,h]of[[-.15,-.13,.16],[0,-.15,.24],[.15,-.13,.16],[-.17,.05,.2],[.17,.05,.2],[0,.15,.18]])c.push([.06,h,.06,x,1.31+h/2,z,o]);c.push([.38,.05,.36,0,1.31,0,'#dfae43'],[.5,.34,.26,0,.88,.02,e],[.56,.7,.05,0,.72,.2,n],[.42,.12,.28,0,.6,0,n]);return{...v,corpo:c,braco:v.braco.map(p=>[p[0]*1.9,p[1],p[2]*1.9,...p.slice(3)]),perna:v.perna.map(p=>[p[0]*1.6,p[1],p[2]*1.6,...p.slice(3)]),om:[.36,1.02]}};
// não nasce do outro lado de uma parede
const linhaLivreSu=(x,z)=>{for(let i=1;i<=6;i++)if(ocupa(J.x+(x-J.x)*i/6,J.y+.2,J.z+(z-J.z)*i/6,.5,1.6))return false;return true};
function chamaColosso(){SERVOS.filter(s=>s.tipo==='rei').forEach(s=>s.t=0);const v=boneco(vReiCaido(),'reicaido',{i:'machadog',nv:1},null,1);v.g.scale.setScalar(2.3);const s=chamaComp('rei',SUPREMA.necromante[1],v,1,1.1,1,3.3);{const x=J.x-Math.sin(J.yaw)*3.5+Math.cos(J.yaw)*1.8,z=J.z-Math.cos(J.yaw)*3.5-Math.sin(J.yaw)*1.8;if(!ocupa(x,J.y+.2,z,1,3.3)&&linhaLivreSu(x,z)){s.x=x;s.z=z}}while(s.h>1.5&&ocupa(s.x,s.y,s.z,s.w,s.h))s.h-=.3;v.g.scale.setScalar(.6+s.h*.52);s.gig=1;s.mk=1;s.f=1;efeito('vazio',s.x,s.y+2,s.z,9,{t:.9,de:.2})}
// a cada passo, junto com as runas
function vigiaSu(dt){animaFl(dt);if(J.morto&&reiV())reiV().t=0;const s=J.sup;if(!s)return;if(J.morto){J.sup=null;return}s.t-=dt;s.tk-=dt;const f=s.f;
  if(s.tk<=0&&s.t>0){SEMC++;try{
    if(s.cl==='mago'){s.tk=.5;s.n++;for(const e of pertoS(9)){fere(e,f*.75,{magico:1,cor:'gel'});if(!e.fora&&s.n%4===1)aplica(e,'congelado',1.6)}for(let i=0;i<14;i++){const g=rnd(0,6.283),r=rnd(1,9);solta(J.x+Math.sin(g)*r,J.y+rnd(2,6),J.z+Math.cos(g)*r,['#7df3ff','#ffffff','#bff2ff'],1,1.6,.8,.16,9)}efeito('flocos',J.x+rnd(-5,5),J.y+rnd(1,3),J.z+rnd(-5,5),5,{t:.7});if(s.n%4===1)SOM.toca('gelo')}
    else if(s.cl==='cacador'){s.tk=.5;const l=pertoS(22).sort((a,b)=>distE(a,J)-distE(b,J)).slice(0,14);if(l.length)SOM.toca('tiro');for(const e of l){flechaSu(e);fere(e,f*.7*(l.length===1?1.6:1),{magico:1})}}
    else if(s.cl==='ladino'){s.tk=.18;const l=pertoS(13);if(s.n<10&&l.length){const e=l[s.n++%l.length];efeito('corte',e.x,e.y+1.1,e.z,4,{t:.22,gira:rnd(0,6)});linha(s.de||J,e,['#f2d14a','#3f5566']);s.de={x:e.x,y:e.y,z:e.z,h:e.h};SOM.toca('golpe');fere(e,f*1.8,{crit:s.n%3===0})}}
    else{s.tk=.7;if(s.cl==='guardiao')anel(J.x,J.y+.9,J.z,1.6,['#dfae43','#fff0b0'],22);if(s.cl==='curandeiro')efeito('luz',J.x+rnd(-5,5),J.y+rnd(.6,2.6),J.z+rnd(-5,5),2.4,{t:.7,sobe:1});if(s.cl==='druida')for(const e of pertoS(13))if(tem(e,'preso')||tem(e,'veneno'))efeito('raizes',e.x,e.y+.7,e.z,2,{t:.75,de:.8})}}finally{SEMC--}limpaE()}
  if(s.t<=0){if(s.cl==='guardiao'){SOM.toca('bomba');treme(.16,.5);efeito('anel',J.x,J.y+1,J.z,16,{t:.6,de:.2});anel(J.x,J.y,J.z,7,['#dfae43','#fff0b0'],60);comHab(()=>{for(const e of pertoS(9)){aplica(e,'tonto',2);fere(e,f*7,{magico:1});if(!e.fora)empurra(e,J,10)}});limpaE()}J.sup=null}}
// flechas que caem do céu
let geoFl=null,FLS=[];function flechaSu(e){geoFl||(geoFl=caixas([[.07,1.1,.07,0,0,0,'#a5713f'],[.16,.26,.16,0,-.62,0,'#f2f5f8'],[.26,.28,.04,0,.5,0,'#ffb53a'],[.04,.28,.26,0,.5,0,'#ffb53a']]));for(let i=0;i<3;i++){if(FLS.length>60)return;const m=new THREE.Mesh(geoFl,mT);m.position.set(e.x+rnd(-.5,.5),e.y+4+i*1.4,e.z+rnd(-.5,.5));m.scale.setScalar(1.3);cena.add(m);FLS.push({m,y:e.y+.6})}}
function animaFl(dt){if(!FLS.length)return;FLS=FLS.filter(q=>{q.m.position.y-=dt*17;if(q.m.position.y>q.y&&q.m.parent)return true;solta(q.m.position.x,q.y,q.m.position.z,['#ffd34d','#ffffff'],2,1.5,.25,.1);cena.remove(q.m);return false})}
const apanhaSu=()=>J.sup?.cl==='guardiao'?.25:1;
// o que os amigos veem e recebem
function supGrupo(m){if(m.length<4)return;const cl=m[0],[x,y,z]=m.slice(1).map(v=>num(v));if(!Object.hasOwn(SUPREMA,cl))return;const d=distE({x,z},J);if(d>60)return;SOM.toca('suprema',{x,z});efeito(FXSU[cl],x,y+1.4,z,14,{t:.9,de:.2});anel(x,y,z,6,[CLASSES[cl].c,'#ffffff'],50);numero(x,y+3.6,z,SUPREMA[cl][0].toUpperCase()+'!','combo');if(d>16||J.morto)return;if(cl==='guardiao')J.esc=Math.max(J.esc||0,8);if(cl==='curandeiro'){cura(vidaMax(S),1);S.veneno=0}if(cl==='druida'){J.rnv=8;J.rnvQ=vidaMax(S)*.06}}
// ---------- tela
let suQ='';function hudSu(){const b=$('#bh2'),on=supAberta(),fb=$('#fxb');if(fb.hidden===!!J.sup){fb.hidden=!J.sup;if(J.sup)fb.style.setProperty('--c',CLASSES[J.sup.cl].c)}if(b.hidden===on)b.hidden=!on;if(!on)return;const rv=reiV(),vs=rv?{t:rv.t,cl:'necromante'}:J.sup,c=vs?Math.max(0,vs.t/SUPREMA[vs.cl][1]*100):S.su||0,sg=vs?Math.ceil(Math.max(0,vs.t)):0,q=[suCl(),Math.floor(c),sg,!!vs].join();if(q===suQ)return;suQ=q;b.style.setProperty('--c',cls().c);b.style.setProperty('--r',1-c/100);b.style.setProperty('--ic',`url(arte-ui/${suCl()}2.webp)`);b.classList.toggle('cheia',c>=100&&!vs);b.classList.toggle('esp',c<100&&!vs);b.classList.toggle('liga',!!vs);b.innerHTML=vs?`<b>${sg}</b>`:c>=100?'':`<b>${Math.floor(c)}%</b>`;b.setAttribute('aria-label',SUPREMA[suCl()][0])}
const liSu=k=>`<li class="hb"${suCl()===k&&S.nv<SU_NV?' style="opacity:.6"':''}><img src="arte-ui/${k}2.webp" alt=""><b style="color:#ffd34d">Suprema: ${SUPREMA[k][0]}</b>${S.nv<SU_NV?` <small>nível ${SU_NV}</small>`:''}<br>${SUPREMA[k][2]} <span style="color:var(--fraca)">Carrega com combos: o da sua classe dá ${CARGA.solo}%, com um amigo ${CARGA.grupo}%, com um aliado ${CARGA.aliado}%. Cada inimigo derrubado dá ${CARGA.queda}%, e os grandes ${CARGA.grande}%.</span></li>`;
