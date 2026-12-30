// Runas de habilidade: três variações para cada uma das 14 habilidades. Uma por habilidade, troca livre fora de luta séria.
// S.ru[classe]=[a,b]: 0 é a habilidade como sempre foi; 1, 2 ou 3 é a runa posta. Quem lê é temR(k,n).
const RUN_NV=[[10,14,18],[12,16,20]];
const RUNAH={
  guardiao:[[['Espinhos de Ouro','Cada golpe que a Muralha segura fere quem bateu.'],['Investida','Ao erguer a Muralha, você avança 5 blocos e derruba quem estiver no caminho.'],['Bastião','Bloqueia de todos os lados, mas dura 1 segundo a menos.']],[['Medo','Quem ouviu o Grito bate 30% mais fraco em você por 6 segundos.'],['Sede de Guerra','Recupera 4% da vida por inimigo que ouviu, até 24%.'],['Terremoto','O Grito fere e atordoa quem está a até 6 blocos.']]],
  mago:[[['Chão de Gelo','O chão fica congelado por 5 segundos: fere e prende quem pisa.'],['Vórtice','Puxa os inimigos a até 10 blocos para perto, e só então congela.'],['Sopro Curto','Volta 40% mais rápido, mas congela por metade do tempo.']],[['Leque Arcano','Três raios em leque, cada um com 60% do dano.'],['Sobrecarga','O raio ganha 35% de dano a cada inimigo que atravessa.'],['Marca Arcana','Quem foi atingido explode depois de 1,5 segundo.']]],
  cacador:[[['Flechas em Chamas','As flechas põem fogo em quem está na área.'],['Tempestade de Flechas','Dura o dobro e cobre uma área maior, com flechas mais fracas.'],['Flechas de Âncora','Quem está na área fica preso enquanto as flechas caem.']],[['Nuvem de Veneno','Ao disparar, solta veneno em volta por 5 segundos.'],['Estilhaços','Ao disparar, fere todos em volta.'],['Isca','Atrai os inimigos a até 10 blocos por 8 segundos.']]],
  curandeiro:[[['Renovo','Cura metade na hora e o resto, com sobra, em 6 segundos.'],['Passo de Luz','Além de curar, você corre 30% mais por 5 segundos.'],['Última Esperança','Com menos de 35% da vida, cura o dobro e volta na metade do tempo.']],[['Solo Sagrado','Dentro do Círculo, você causa 25% mais dano.'],['Clarão','Ao abrir, o Círculo fere e joga longe quem está perto.'],['Fonte','Círculo 40% maior que cura 50% mais, e não fere.']]],
  ladino:[[['Passo Duplo','Dá para usar de novo em até 3 segundos, sem esperar.'],['Leque de Lâminas','Fere todos em volta de onde você aparece.'],['Fuga','Atordoa quem ficou para trás e recupera 10% da sua vida.']],[['Fumaça Tóxica','A fumaça fica por 5 segundos e envenena.'],['Véu Longo','Você some por 8 segundos, em vez de 5.'],['Emboscada','O primeiro golpe que tirar você do Véu causa um dano enorme.']]],
  necromante:[[['Guarda de Osso','Enquanto houver um servo de pé, você recebe 20% menos dano.'],['Sacrifício','Ao chamar de novo, os servos antigos explodem.'],['Horda','Vêm 2 servos a mais, mas duram metade do tempo.']],[['Ceifa','Cada inimigo drenado dá uma alma.'],['Maldição','Quem foi drenado fica envenenado por 6 segundos.'],['Laço','Puxa os drenados para perto e prende por 2 segundos.']]],
  druida:[[['Espinhos Vivos','As raízes também ferem forte na hora.'],['Seiva','Cada inimigo preso recupera 5% da sua vida, até 30%.'],['Semente','As raízes brotam de novo no mesmo lugar 3 segundos depois.']],[['Garra Antiga','O urso bate 30% mais forte, mas dura 9 segundos.'],['Couro de Pedra','O urso recebe 60% menos dano, em vez de 40%.'],['Rugido','Ao virar urso, atordoa e provoca quem está perto.']]]};
const novoRu=()=>({}),runaDe=(k,cl=S.cl)=>{const v=S.ru?.[cl]?.[k]|0;return v&&S.nv>=RUN_NV[k][v-1]?v:0},temR=(k,n,cl=S.cl)=>pasS(S,cl)>0&&!J?.remoto&&runaDe(k,cl)===n;
const limpaRu=o=>{const r={};for(const c in CLASSES)if(Array.isArray(o?.[c]))r[c]=[0,1].map(k=>[1,2,3].includes(o[c][k])?o[c][k]:0);return r};
const espRuna=(k,cl=S.cl)=>k===0&&cl==='mago'&&temR(0,3,cl)?.6:1;
// ---------- efeitos à parte do código da habilidade
let RUT=[];/* o que acontece depois: [tempo, função] */const depoisR=(t,f)=>RUT.push([t,f]);
const nuvemR=(p,r,t,c,fn)=>zona({x:p.x,y:p.y,z:p.z,r,t,cada:.5,tipo:'runa',c,fn}),pertoNo=(r,p,f)=>{for(const e of perto(r,p))f(e)};
// dano maior dentro do Círculo de Luz com Solo Sagrado
const multR=()=>typeof J!=='undefined'&&J&&temR(1,1,'curandeiro')&&ZONAS.some(z=>z.tipo==='luz'&&!z.fim&&distE(J,z)<z.r&&Math.abs(J.y-z.y)<3)?1.25:1;
// antes da habilidade. ini guarda de onde o jogador saiu
function antesRuna(k,cl=S.cl){const f=forcaH();FXS.ini={x:J.x,y:J.y,z:J.z};FXS.luzB=S.hp/vidaMax(S);
  if(cl==='mago'&&!k&&temR(0,2,cl)){efeito('vazio',J.x,J.y+1,J.z,9,{t:.5});pertoNo(10,J,e=>{const l=distE(e,J);if(l>4&&!e.b.sob){const q=(e.b.papel||e.cap?.4:1)*(l-3.8),x=e.x+(J.x-e.x)/l*q,z=e.z+(J.z-e.z)/l*q;for(const h of[0,1,2])if(!ocupa(x,e.y+h+.02,z,e.w,e.h)){if(e.remoto||souC())empurra(e,J,-14);else{e.x=x;e.z=z;e.y+=h}break}}})}
  if(cl==='necromante'&&!k&&temR(0,2,cl)){let n=0;for(const s of SERVOS)if(!s.tipo&&s.t>0){n++;efeito('alma',s.x,s.y+1,s.z,4,{t:.5});pertoNo(3.4,s,e=>fere(e,f*1.1,{magico:1}))}if(n)SOM.toca('bomba')}}
// depois da habilidade, dentro de comHab
function poderRuna(k,cl=S.cl){const n=runaDe(k,cl),f=forcaH(),i=FXS.ini||J;if(!n)return;const q=cl+k+n;
  if(q==='guardiao02'){let d=0;const x=-Math.sin(J.yaw),z=-Math.cos(J.yaw);const l=new Set();for(let t=.5;t<=5;t+=.5){if(ocupa(J.x+x*.5,J.y+.05,J.z+z*.5,J.w,J.h)){if(ocupa(J.x+x*.5,J.y+1.05,J.z+z*.5,J.w,J.h))break;J.y+=1.02}J.x+=x*.5;J.z+=z*.5;d=t;pertoNo(1.8,J,e=>l.add(e))}for(const e of l){aplica(e,'tonto',1.4);fere(e,f*.9);if(!e.fora)empurra(e,J,6)}if(d)efeito('poeira',J.x,J.y+1,J.z,3,{t:.4})}
  if(q==='guardiao11')pertoNo(12,J,e=>{e.itm=J.rel+6;solta(e.x,e.y+e.h,e.z,['#8a6bd0','#3d2a52'],8,1.4,.6,.12)});
  if(q==='guardiao12'){const m=perto(12).length;if(m)cura(vidaMax(S)*Math.min(.24,m*.04),1)}
  if(q==='guardiao13'){treme(.14,.5);SOM.toca('bomba');efeito('rocha',J.x,J.y+.6,J.z,9,{t:.5});pertoNo(6,J,e=>{aplica(e,'tonto',1.6);fere(e,f*1.4)})}
  if(q==='mago01')nuvemR(J,5,5,temCj('brasa',6)?'#ff7a2e':'#7df3ff',z=>{pertoNo(z.r,z,e=>{fere(e,f*.12,{magico:1,cor:'gel'});if(!e.fora&&(z.n=(z.n||0)+1)%3===0)aplica(e,'preso',.7)});solta(z.x+rnd(-4,4),z.y+.2,z.z+rnd(-4,4),['#7df3ff','#ffffff'],3,.8,.6,.12,-1)});
  if(q==='mago13')for(const e of new Set(J.raioL||[])){if(e.fora)continue;const h=e;depoisR(1.5,()=>{efeito('nova',h.x,h.y+1,h.z,6,{t:.4,de:.2});SOM.toca('raio',{x:h.x,z:h.z});pertoNo(3.2,h,o=>fere(o,f*1.1,{magico:1,cor:'gel'}))})}
  if(q==='curandeiro01'){J.rnv=6;J.rnvQ=vidaMax(S)*.05}
  if(q==='curandeiro02')J.sopro=5;
  if(q==='curandeiro03'&&FXS.luzB<.35){cura(vidaMax(S)*.35,1);FXS.metade=1}
  if(q==='curandeiro12'){efeito('nova',J.x,J.y+1,J.z,11,{t:.5,de:.2});pertoNo(6,J,e=>{fere(e,f*1.5,{magico:1});if(!e.fora)empurra(e,J,13)})}
  if(q==='ladino01'){if(FXS.pas2>0)FXS.pas2=0;else{FXS.pas2=3;FXS.volta0=1}}
  if(q==='ladino02'){SOM.toca('golpep');efeito('corte',J.x,J.y+1,J.z,6,{t:.3});pertoNo(3.4,J,e=>fere(e,f*1.5))}
  if(q==='ladino03'){pertoNo(4,i,e=>aplica(e,'tonto',1.8));cura(vidaMax(S)*.1,1)}
  if(q==='ladino11')nuvemR(i,4,5,'#7bd04a',z=>{pertoNo(z.r,z,e=>aplica(e,'veneno',4,'eu',f*.22));solta(z.x+rnd(-3,3),z.y+.6,z.z+rnd(-3,3),['#7bd04a','#5b6069'],4,.6,.9,.2,-1)});
  if(q==='ladino12')J.veu=8;
  if(q==='ladino13')FXS.emb=5.4;
  if(q==='druida02'){const m=E.filter(e=>!e.fora&&tem(e,'preso')&&distE(e,J)<24).length;if(m)cura(vidaMax(S)*Math.min(.3,m*.05),1)}
  if(q==='druida11'&&S.forma){S.forma.d*=1.3;J.urso=9}
  if(q==='druida13'){SOM.toca('urso');treme(.1,.4);pertoNo(7,J,e=>{aplica(e,'tonto',2);e.bravo=true;e.visto=6});J.desafio=Math.max(J.desafio||0,4)}
}
// a cada passo
function vigiaRu(dt){const F=FXS;if(RUT.length){const l=RUT;RUT=[];for(const q of l)if((q[0]-=dt)<=0)comHab(q[1]);else RUT.push(q);limpaE()}if(F.pas2>0)F.pas2-=dt;if(F.emb>0)F.emb-=dt;if(J.sopro>0)J.sopro-=dt;if(J.rnv>0&&!J.morto){J.rnv-=dt;cura(J.rnvQ*dt)}}
const limpaRunas=()=>{RUT=[];if(J){J.sopro=J.rnv=0;J.sup=null}};
// depois de gastar a espera
function espRunaFim(k,cl=S.cl){const h=hk(cl,0);if(!k&&FXS.volta0){FXS.volta0=0;J.rec[h]=.4}if(!k&&FXS.metade){FXS.metade=0;J.rec[h]*=.5}}
const golpeRuna=e=>{if(FXS.emb>0&&!e.fora){FXS.emb=0;SEMC++;fere(e,forcaH()*3.2,{crit:1});SEMC--;efeito('corte',e.x,e.y+1.2,e.z,4,{t:.3});numero(e.x,e.y+e.h+.6,e.z,'EMBOSCADA!','crit')}};
// ---------- tela
const GLIFO=['','M6 4v16M6 8l9-4M6 14l9-4','M7 4v16M17 4v16M7 9l10 6M17 9L7 15','M12 3v18M12 8L5 13M12 8l7 5M5 5h14'],svgR=(n,c)=>`<svg viewBox="0 0 24 24" style="stroke:${c}"><path d="${GLIFO[n]}"/></svg>`;
function linhaRunas(cl,k){const c=CLASSES[cl].c,at=S.ru?.[cl]?.[k]|0;return`<div class="runs">${RUNAH[cl][k].map(([n,t],i)=>{const nv=RUN_NV[k][i],tr=S.nv<nv,on=at===i+1&&!tr;return`<button class="runa${on?' on':''}${tr?' tr':''}" style="--c:${c}"${temCl(cl)?` data-a="runa" data-q="${cl===S.cl?'':cl+':'}${k}:${i+1}"`:' disabled'}>${svgR(i+1,tr?'#8a8378':c)}<span><b>${n}</b>${tr?`<small>nível ${nv}</small>`:on?'<small>em uso</small>':''}<em>${t}</em></span></button>`}).join('')}</div>`}
function poeRuna(q){const p=q.split(':'),cl=p.length>2?p.shift():S.cl,[k,n]=p.map(Number);if(!temCl(cl)||!RUNAH[cl][k]?.[n-1])return;if(S.nv<RUN_NV[k][n-1])return avisa(`Esta runa abre no nível ${RUN_NV[k][n-1]}`);if(C||FN)return avisa(C?'Não dá para trocar durante o Cerco':'Não dá para trocar dentro da Fenda');S.ru=S.ru||{};const r=S.ru[cl]=S.ru[cl]||[0,0];r[k]=r[k]===n?0:n;SOM.toca('equipa');mudou();salvar();desenhaPainel()}
// avisa ao subir de nível: a é o nível antigo, b o novo
function avisaRuna(a,b){if(!S.cl)return;if(a<SU_NV&&b>=SU_NV)cartaz(`Suprema: ${SUPREMA[S.cl][0]}`,`${SUPREMA[S.cl][2]} Carrega com combos: use uma habilidade, acerte 3 golpes e use a outra.`,S.cl);for(const k of[0,1])RUN_NV[k].forEach((nv,i)=>{if(nv>a&&nv<=b)cartaz(`Runa nova: ${RUNAH[S.cl][k][i][0]}`,`${CLASSES[S.cl].h[k][0]}: ${RUNAH[S.cl][k][i][1]} Ponha na aba Classe.`,S.cl)})}
