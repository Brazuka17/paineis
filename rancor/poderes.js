// Poderes lendários: cada Lendário solto traz um poder (s.pw). Desfazer a peça guarda o poder para sempre no livro (S.pod); gravar põe em qualquer peça vestida.
// LPOD[id] = {n, t, cl: classe dona ou '', k: habilidade, du: segunda classe exigida}. Dois iguais não somam.
const LPOD={
  ricochete:{n:'Ricochete Gelado',cl:'mago',k:1,t:'O Raio Arcano salta de quem estava congelado para até 3 inimigos por perto.'},
  novadupla:{n:'Eco do Inverno',cl:'mago',k:0,t:'A Nova de Gelo explode de novo, no mesmo lugar, 1,5 segundo depois.'},
  raiogelo:{n:'Raio Glacial',cl:'mago',k:1,t:'O Raio Arcano congela por 2,5 segundos quem ainda não estava congelado.'},
  muralhavida:{n:'Muralha Viva',cl:'guardiao',k:0,t:'Erguer a Muralha de Ouro recupera 20% da vida em 3 segundos.'},
  gritofuria:{n:'Grito de Fúria',cl:'guardiao',k:1,t:'O Grito de Desafio dá 40% mais dano por 6 segundos.'},
  gritoferro:{n:'Voz de Ferro',cl:'guardiao',k:1,t:'O Grito de Desafio fere forte todos em volta.'},
  chuvadupla:{n:'Segunda Chuva',cl:'cacador',k:0,t:'Uma segunda Chuva de Flechas cai um segundo depois, onde você mirar.'},
  armgelo:{n:'Dentes de Gelo',cl:'cacador',k:1,t:'A Armadilha de Ferro congela todos em volta quando dispara.'},
  flechabomba:{n:'Ponta Explosiva',cl:'cacador',k:-1,t:'A cada 4 flechas que acertam, uma explode.'},
  toquefogo:{n:'Toque Ardente',cl:'curandeiro',k:0,t:'O Toque de Luz também queima os inimigos em volta.'},
  luzforte:{n:'Solo de Guerra',cl:'curandeiro',k:1,t:'Dentro do seu Círculo de Luz, você causa 30% mais dano.'},
  luzpronta:{n:'Mãos Prontas',cl:'curandeiro',k:0,t:'O Toque de Luz tira 4 segundos da espera das outras habilidades.'},
  passolivre:{n:'Passo sem Fim',cl:'ladino',k:0,t:'Derrubar alguém logo depois do Passo de Sombra zera a espera dele.'},
  passobomba:{n:'Presente de Despedida',cl:'ladino',k:0,t:'O Passo de Sombra deixa uma explosão no lugar de onde você saiu.'},
  veuvida:{n:'Fumaça que Cura',cl:'ladino',k:1,t:'O Véu de Fumaça recupera 30% da vida enquanto você está sumido.'},
  maisservos:{n:'Cova Rasa',cl:'necromante',k:0,t:'Os Servos de Osso vêm com 2 a mais.'},
  drenoservo:{n:'Fome dos Mortos',cl:'necromante',k:1,t:'Cada inimigo drenado tira 2 segundos da espera dos Servos de Osso.'},
  drenobomba:{n:'Corpo que Explode',cl:'necromante',k:1,t:'Quem cai até 5 segundos depois de drenado explode.'},
  raizcorre:{n:'Raiz Faminta',cl:'druida',k:0,t:'Quem cai preso passa as raízes para até 3 inimigos por perto.'},
  ursosalto:{n:'Queda do Urso',cl:'druida',k:1,t:'Virar urso fere e atordoa todos em volta.'},
  ursolongo:{n:'Inverno na Toca',cl:'druida',k:1,t:'A Forma de Urso dura 6 segundos a mais.'},
  passogelo:{n:'Sombra Gelada',cl:'mago',du:'ladino',k:-1,t:'O Passo de Sombra congela todos em volta de onde você aparece.'},
  ossogelo:{n:'Ossos Gelados',cl:'mago',du:'necromante',k:-1,t:'Os golpes dos Servos de Osso podem congelar.'},
  ursogelo:{n:'Garra Glacial',cl:'mago',du:'druida',k:-1,t:'Na Forma de Urso, 1 em cada 4 golpes congela.'},
  golpeduplo:{n:'Mão Ligeira',cl:'',t:'15% de chance de o golpe da arma bater de novo, com 60% da força.'},
  executor:{n:'Sem Piedade',cl:'',t:'60% mais dano em quem tem menos de 30% da vida.'},
  gigante:{n:'Mata-Gigantes',cl:'',t:'30% mais dano em comandantes, capitães, elites e Soberanos.'},
  suspiro:{n:'Último Fôlego',cl:'',t:'Com menos de 35% da vida, você causa 50% mais dano.'},
  vento:{n:'Pés de Vento',cl:'',t:'Depois de cada habilidade, você corre 30% mais por 2,5 segundos.'},
  eco:{n:'Eco do Vazio',cl:'',t:'15% de chance de a habilidade não gastar a espera.'},
  combovida:{n:'Banquete',cl:'',t:'Fechar um combo recupera 20% da vida.'},
  comboraio:{n:'Trovoada',cl:'',t:'Fechar um combo solta raios em até 5 inimigos por perto.'},
  supfacil:{n:'Coração Acelerado',cl:'',t:'A suprema carrega 30% mais rápido.'},
  ceifa:{n:'Embalo',cl:'',t:'Cada inimigo que cai tira meio segundo de todas as esperas.'},
  espinhos:{n:'Pele de Espinhos',cl:'',t:'Quem bate em você recebe de volta 60% do seu dano por segundo.'}};
const POD_INS=15,temP=id=>{const p=LPOD[id];if(!p||p.cl&&!temCl(p.cl)||p.du&&!temCl(p.du))return false;for(const e in S.eq)if(S.eq[e]?.pw===id)return true;return false};
const serveP=id=>{const p=LPOD[id];return!p.cl||temCl(p.cl)&&(!p.du||temCl(p.du))};
// sorteio: quase sempre algo que serve para quem joga
function sorteiaP(){const l=Object.keys(LPOD);if(typeof S==='undefined'||!S?.cl)return l[Math.random()*l.length|0];const q=l.filter(serveP),nv=q.filter(i=>!S.pod?.[i]),f=Math.random();const x=f<.55&&nv.length?nv:f<.92&&q.length?q:l;return x[Math.random()*x.length|0]}
// peça antiga sem poder ganha sempre o mesmo, tirado dos próprios números
const podFixo=s=>{const l=Object.keys(LPOD);let h=s.nv*31+s.i.length*7;for(const[a,v]of s.at||[])h=(h*33+a.length*13+Math.round(v*10))>>>0;return l[h%l.length]};
const limpaPod=o=>{const r={};if(o&&typeof o==='object')for(const k in LPOD)if(o[k])r[k]=1;return r};
function aprendeP(s){if(s?.r!==4||s.cj||!LPOD[s.pw])return;const novo=!S.pod[s.pw];S.pod[s.pw]=1;if(novo){S.c.podN=(S.c.podN||0)+1;cartaz(`Poder guardado: ${LPOD[s.pw].n}`,`${LPOD[s.pw].t} Grave em outra peça na Forja, em Poderes.`,'/vitoria')}else avisa(`${LPOD[s.pw].n}: você já tinha este poder no livro`)}
const custoP=()=>({insignia:Math.max(1,Math.round(POD_INS*dcT())),alma:1});
const negaP2=e=>FN?'Não dá para gravar dentro da Fenda':C?'Espere o Cerco acabar':!S.eq[e]?'Vista uma peça neste lugar primeiro':'';
function gravaP(e,id){if(!S.pod[id]||!LPOD[id])return avisa('Você ainda não guardou este poder');const n=negaP2(e);if(n)return avisa(n);if(S.eq[e].pw===id)return avisa('Esta peça já tem este poder');const c=custoP();if(!paga(S,c)){const f=Object.keys(c).filter(i=>conta(S,i)<c[i]).map(i=>`${c[i]-conta(S,i)} ${IT[i].n.toLowerCase()}`);return avisa(`Falta: ${f.join(', ')}`)}S.eq[e].pw=id;S.c.grava=(S.c.grava||0)+1;SOM.toca('forja');avisa(`${LPOD[id].n} gravado em ${nomeDe(S.eq[e])}`,1);mudou();salvar();return true}
// ---------- efeitos
// antes da habilidade: quem estava congelado, e de onde saiu
function antesP(k,cl){FXS.cong=cl==='mago'&&k===1&&temP('ricochete')?new Set(E.filter(e=>!e.fora&&tem(e,'congelado'))):null;FXS.congT=cl==='mago'&&k===1&&temP('raiogelo')?new Set(E.filter(e=>!e.fora&&tem(e,'congelado'))):null}
// logo depois dela, dentro de comHab
function poderP(k,cl){const f=forcaH(),i=FXS.ini||J,q=cl+k;
  if(q==='mago1'){if(FXS.cong)for(const e of new Set(J.raioL||[])){if(!FXS.cong.has(e))continue;const p={x:e.x,y:e.y,z:e.z,h:e.h,w:e.w};for(const o of perto(9,p).filter(o=>o!==e).sort((a,b)=>distE(a,p)-distE(b,p)).slice(0,3))raioCj(p,o,f*1.3)}if(FXS.congT)for(const e of new Set(J.raioL||[]))if(!e.fora&&!FXS.congT.has(e))aplica(e,'congelado',2.5)}
  if(q==='mago0'&&temP('novadupla')){const p={x:J.x,y:J.y,z:J.z};depoisR(1.5,()=>{SOM.toca('raio',{x:p.x,z:p.z});efeito('nova',p.x,p.y+1,p.z,11,{t:.6,de:.15});for(const e of perto(6.5,p)){fere(e,f*.9,{magico:1,cor:'gel'});if(!e.fora)aplica(e,'congelado',2.6)}})}
  if(q==='guardiao0'&&temP('muralhavida')){J.rnv=3;J.rnvQ=vidaMax(S)*.067}
  if(q==='guardiao1'){if(temP('gritofuria'))FXS.furP=6;if(temP('gritoferro')){efeito('rocha',J.x,J.y+1,J.z,9,{t:.5});for(const e of perto(8))fere(e,f*1.8)}}
  if(q==='cacador0'&&temP('chuvadupla'))depoisR(1,()=>{if(!J.morto)HAB.cacador[0]()});
  if(cl==='curandeiro'&&!k){if(temP('toquefogo')){efeito('luz',J.x,J.y+1.2,J.z,9,{t:.5});for(const e of perto(7)){fere(e,f*1.6,{magico:1});if(!e.fora)queima(e,f*.25)}}if(temP('luzpronta'))for(const h of HKS)if(h!==hk(cl,0)&&J.rec[h]>0)J.rec[h]-=4}
  if(q==='ladino0'){if(temP('passobomba')){const p={x:i.x,y:i.y,z:i.z};SOM.toca('bomba',{x:p.x,z:p.z});efeito('fogo',p.x,p.y+1,p.z,8,{t:.5});for(const e of perto(4.5,p))fere(e,f*2,{magico:1})}if(temP('passogelo')){efeito('nova',J.x,J.y+1,J.z,8,{t:.5});for(const e of perto(5))aplica(e,'congelado',2.6)}FXS.pasT=3}
  if(q==='ladino1'&&temP('veuvida')){J.rnv=5;J.rnvQ=vidaMax(S)*.06}
  if(q==='necromante1'){const l=perto(temCj('peste',4)?10:7);if(temP('drenoservo')&&J.rec[hk(cl,0)]>0)J.rec[hk(cl,0)]-=2*l.length;if(temP('drenobomba'))for(const e of l)e.dreT=J.rel+5}
  if(q==='druida1'&&S.forma){if(temP('ursolongo'))J.urso+=6;if(temP('ursosalto')){treme(.14,.4);SOM.toca('bomba');efeito('rocha',J.x,J.y+.8,J.z,10,{t:.5});for(const e of perto(6)){fere(e,f*2.2);if(!e.fora)aplica(e,'tonto',1.8)}}}
  if(temP('vento'))J.sopro=Math.max(J.sopro||0,2.5)}
// depois de gastar a espera
const espP=ky=>{if(temP('eco')&&Math.random()<.15){J.rec[ky]=.5;numero(J.x,J.y+2.6,J.z,'ECO!','combo')}};
const multP=e=>(temP('executor')&&e.hp<e.max*.3?1.6:1)*(temP('gigante')&&(e.b.papel||e.cap||e.b.elite||e.b.sob||e.af)?1.3:1);
const danoP=S=>(FXS.furP>0?1.4:1)*(temP('suspiro')&&S.hp<vidaMax(S)*.35?1.5:1)*(temP('luzforte')&&typeof J!=='undefined'&&J&&ZONAS.some(z=>z.tipo==='luz'&&!z.fim&&distE(J,z)<z.r)?1.3:1);
// golpe de arma que acertou
function golpeP(e,d,tiro){if(SEMC||e.fora)return;if(tiro==='flecha'&&temP('flechabomba')&&(FXS.fbN=(FXS.fbN||0)+1)%4===0){SOM.toca('bomba',{x:e.x,z:e.z});efeito('fogo',e.x,e.y+1,e.z,6,{t:.4});SEMC++;for(const o of perto(3.6,e))fere(o,d*1.2,{magico:1});SEMC--}
  if(!e.fora&&temP('golpeduplo')&&Math.random()<.15){SEMC++;fere(e,d*.6);SEMC--}if(!e.fora&&J.urso>0&&temP('ursogelo')&&Math.random()<.25)aplica(e,'congelado',2.2)}
function caiuP(e){if(e.b.manso)return;if(temP('ceifa'))for(const h of HKS)if(J.rec[h]>0)J.rec[h]-=.5;if(FXS.pasT>0&&e.meu&&temP('passolivre')){J.rec[hk('ladino',0)]=0;FXS.pasT=0}
  if(e.dreT>J.rel&&temP('drenobomba')){SOM.toca('bomba',{x:e.x,z:e.z});efeito('alma',e.x,e.y+1,e.z,6,{t:.5});SEMC++;for(const o of perto(4,e))if(o!==e){fere(o,forcaH()*1.2,{magico:1})}SEMC--}
  if(tem(e,'preso')&&temP('raizcorre'))for(const o of perto(7,e).filter(o=>o!==e&&!tem(o,'preso')).slice(0,3)){aplica(o,'preso',3);aplica(o,'veneno',4,'eu',forcaH()*.22);efeito('raizes',o.x,o.y+.9,o.z,2.4,{t:1,de:.6})}}
function comboP(){if(temP('combovida'))cura(vidaMax(S)*.2,1);if(temP('comboraio')){SOM.toca('raio');for(const e of perto(12).slice(0,5))raioCj(J,e,forcaH()*1.2)}}
function apanhaP(de){if(de?.b&&!de.fora&&temP('espinhos')){SEMC++;fere(de,dps(S)*.6,{magico:1});SEMC--;limpaE()}}
const vigiaP=dt=>{if(FXS.furP>0)FXS.furP-=dt;if(FXS.pasT>0)FXS.pasT-=dt};
// ---------- tela: Forja > Poderes
const pwH=s=>s.pw&&LPOD[s.pw]?`<li class="pod pwl"><b>${LPOD[s.pw].n}:</b> ${LPOD[s.pw].t}${LPOD[s.pw].cl?` <i>(${[LPOD[s.pw].cl,LPOD[s.pw].du].filter(Boolean).map(c=>CLASSES[c].n).join(' e ')})</i>`:''}${s.r===4&&!s.cj?S.pod[s.pw]?' <i>Já está no seu livro.</i>':' <i>Desfaça para guardar no livro.</i>':''}</li>`:'';
function painelPod(){const todos1=Object.keys(LPOD),fil=P.pf||'eu',gr=fil==='eu'?todos1.filter(serveP):fil==='ja'?todos1.filter(i=>S.pod[i]):todos1,l=[...gr].sort((a,b)=>(S.pod[b]||0)-(S.pod[a]||0)),id=l.includes(P.pd)?P.pd:l[0],p=LPOD[id],tenho=!!S.pod[id],es=P.pe&&S.eq[P.pe]?P.pe:ESPACOS.find(([e])=>S.eq[e])?.[0],c=custoP(),n=es?negaP2(es):'Vista uma peça primeiro',ja=es&&S.eq[es].pw===id,_=(P.pd=id,P.pe=es),falta=Object.keys(c).some(i=>conta(S,i)<c[i]);
  return`<p class="ofp">Todo Lendário solto traz um poder. Desfaça a peça e o poder fica no livro para sempre: grave quantas vezes quiser. Guardados: <b>${Object.keys(S.pod).length} de ${todos1.length}</b>.</p><div class="fil">${[['eu','Servem em mim'],['ja','Guardados'],['tudo','Todos']].map(([k,t])=>`<button data-a="pwfil" data-q="${k}" class="${fil===k?'on':''}">${t}</button>`).join('')}</div>${!l.length?'<p>Nenhum poder guardado ainda.</p>':`<div class="lado"><div class="pwg">${l.map(i=>`<button data-a="pwsel" data-q="${i}" class="${i===id?'on':''}${S.pod[i]?'':' tr'}" style="--c:${LPOD[i].cl?CLASSES[LPOD[i].cl].c:'#ffcf4a'}">${icoP(i)}<span>${LPOD[i].n}</span></button>`).join('')}</div>
  <div class="det" style="margin-top:0"><h4 style="color:${p.cl?CLASSES[p.cl].c:'#ffcf4a'}">${p.n}</h4><p>${p.t}</p><p style="font-size:13px;color:var(--fraca)">${p.cl?`Só funciona com ${[p.cl,p.du].filter(Boolean).map(c=>CLASSES[c].n).join(' e ')}.`:'Serve para qualquer classe.'}</p>${tenho?`<p><b>Gravar em qual peça?</b></p><div class="pwe">${ESPACOS.filter(([e])=>S.eq[e]).map(([e,nm])=>`<button data-a="pwesp" data-q="${e}" class="${e===es?'on':''}">${slot(S.eq[e])}<span><b>${nm}</b>${S.eq[e].pw?LPOD[S.eq[e].pw].n:'Vazia'}</span></button>`).join('')}</div>${es&&S.eq[es].pw&&!ja?`<p class="fal">Troca o poder atual da peça: ${LPOD[S.eq[es].pw].n}.${S.pod[S.eq[es].pw]?'':' Ele não está no seu livro e será perdido.'}</p>`:''}<p>${Object.entries(c).map(([i,v])=>`${custoC(i,v)}`).join(' ')}</p>${n?`<p class="fal">${n}.</p>`:''}<div class="bs"><button class="bt p${n||ja||falta?' nao':''}" data-a="pwok">${ja?'Já gravado nesta peça':'Gravar'}</button></div>`:`<p class="fal">Você ainda não tem este poder. Desfaça um Lendário que venha com ele, ou procure no Mercador Raro.</p>`}</div></div>`}`}
const ICO_P={golpeduplo:'i_adaga2',executor:'derrota',gigante:'p_golens',suspiro:'bvida',vento:'mi_cavalo',eco:'essencia',combovida:'gm_rubi3',comboraio:'gm_raio3',supfacil:'gm_ametista3',ceifa:'sl_pressa',espinhos:'sl_implac'},icoP=i=>{const p=LPOD[i];return`<img src="arte-ui/${p.cl?p.k>=0?p.cl+p.k:'r_'+p.cl:ICO_P[i]}.webp" alt="">`};
function clicaP(a,q){if(a==='pwaba')P.of='pod';else if(a==='pwfil')P.pf=q;else if(a==='pwsel')P.pd=q;else if(a==='pwesp')P.pe=q;else if(a==='pwok'){if(!P.pe)return avisa('Vista uma peça primeiro');gravaP(P.pe,P.pd)}desenhaPainel()}
