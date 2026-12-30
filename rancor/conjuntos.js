// Conjuntos de equipamento: 21 sets, três por classe. 2 peças dão atributo, 4 mudam uma habilidade, 6 mudam o jeito de jogar.
// Aqui ficam os dados, as contas, os efeitos em luta, o combo da própria classe e a tela da coleção.
// a: atributos com 2 peças. vida, defesa e regen crescem com o nível de quem usa
const SETS={
  muralha:{cl:'guardiao',n:'Muralha Eterna',de:'da',est:'Defesa',c:'#f0c24a',a:{vida:26,defesa:9},t4:'A Muralha de Ouro dura 5 segundos, em vez de 3.',t6:'A onda da Muralha fere o dobro, atordoa, e você e o grupo recebem 40% menos dano por 6 segundos.'},
  juramento:{cl:'guardiao',n:'Juramento de Sangue',de:'do',est:'Dano',c:'#c8342e',a:{dano:12,roubo:2},t4:'Quanto menos vida você tem, mais dano causa: até +60%.',t6:'Cada inimigo que cai cura 8% da vida e dá +7% de dano por 8 segundos, até 5 vezes.'},
  trovao:{cl:'guardiao',n:'Trovão de Oren',de:'do',est:'Área',c:'#5aa8ff',a:{dano:10,crit:6},t4:'O Grito de Desafio solta um raio em cada inimigo que provoca.',t6:'Enquanto o Grito dura, seus golpes soltam raios em até 3 inimigos perto do alvo.'},
  inverno:{cl:'mago',n:'Inverno Sem Fim',de:'do',est:'Controle',c:'#9fe8ff',a:{vida:18,dano:10},t4:'A Nova de Gelo congela até 9 blocos de distância, e por 5 segundos.',t6:'Cada Estilhaço congela quem estiver em volta: um puxa o outro.'},
  tempestade:{cl:'mago',n:'Tempestade Arcana',de:'da',est:'Área',c:'#a77bff',a:{dano:12,crit:5},t4:'O Raio Arcano volta 40% mais rápido.',t6:'O Raio salta para até 4 inimigos próximos, e cada um atingido adianta as duas habilidades em 1 segundo.'},
  brasa:{cl:'mago',n:'Coração de Brasa',de:'do',est:'Risco',c:'#ff7a2e',a:{dano:14,vel:6},t4:'A magia do cajado põe fogo no alvo.',t6:'A Nova de Gelo vira uma explosão de fogo. +35% de dano, mas sua vida cai 30%.'},
  falcao:{cl:'cacador',n:'Olho do Falcão',de:'do',est:'Um alvo',c:'#e9b04a',a:{crit:7,dano:10},t4:'Flecha que acerta a mais de 12 blocos adianta as duas habilidades em 1,5 segundo.',t6:'Quanto mais longe o alvo, maior o dano da flecha: até +110%.'},
  armadilhas:{cl:'cacador',n:'Mestre das Armadilhas',de:'do',est:'Tático',c:'#b8c2cc',a:{vida:18,vel:7},t4:'Até 6 armadilhas no chão, e elas voltam na metade do tempo.',t6:'A armadilha explode em volta e dispara as outras por perto, em cadeia.'},
  matilha:{cl:'cacador',n:'Matilha',de:'da',est:'Companheiro',c:'#8c96a4',a:{vida:20,regen:1},t4:'Um lobo luta ao seu lado o tempo todo.',t6:'São dois lobos. Eles caçam o alvo que você acertar e abrem cortes que sangram.'},
  aurora:{cl:'curandeiro',n:'Aurora',de:'da',est:'Suporte',c:'#d8f59a',a:{vida:22,regen:1},t4:'O Círculo de Luz dura 12 segundos, em vez de 8.',t6:'O Círculo anda com você, cura e fere o dobro, e levanta sozinho os amigos caídos dentro dele.'},
  sol:{cl:'curandeiro',n:'Sol Justiceiro',de:'do',est:'Dano',c:'#ffd84a',a:{dano:12,crit:5},t4:'A Luz Excedente vira raio com metade da cura, e fere 60% mais.',t6:'O raio explode em volta do alvo, e o Toque de Luz também fere quem está perto de você.'},
  espinhos:{cl:'curandeiro',n:'Voto de Espinhos',de:'do',est:'Escudo',c:'#7fbf5a',a:{defesa:10,vida:16},t4:'O Toque de Luz protege você e o grupo: 40% menos dano por 6 segundos.',t6:'Quem ataca um protegido seu recebe dano de volta.'},
  cortes:{cl:'ladino',n:'Mil Cortes',de:'dos',est:'Velocidade',c:'#dfe6ee',a:{vel:8,crit:5},t4:'Cada golpe seguido acelera o próximo em 5%, até 50%.',t6:'Com a velocidade no máximo, cada golpe acerta duas vezes.'},
  sombra:{cl:'ladino',n:'Sombra Dupla',de:'da',est:'Crítico',c:'#7a6aa8',a:{crit:7,dano:10},t4:'Derrubar um inimigo zera a espera do Passo de Sombra.',t6:'O Passo de Sombra deixa um clone que luta por 8 segundos.'},
  vibora:{cl:'ladino',n:'Víbora',de:'da',est:'Veneno',c:'#7bd04a',a:{dano:10,roubo:2},t4:'Os golpes envenenam, e o veneno soma até 5 vezes.',t6:'+30% de dano em quem está envenenado. Quando ele cai, o veneno passa para quem está perto.'},
  legiao:{cl:'necromante',n:'Legião',de:'da',est:'Exército',c:'#e4dcc6',a:{vida:20,dano:10},t4:'Os Servos de Osso duram 5 minutos, e vêm 2 a mais.',t6:'Até 10 servos. Quando um se desfaz, explode.'},
  ossos:{cl:'necromante',n:'Rei dos Ossos',de:'do',est:'Um servo',c:'#b79bff',a:{vida:20,defesa:8},t4:'Os servos batem 60% mais forte.',t6:'Todos os servos viram um gigante só, que acerta em área e atrai os inimigos.'},
  peste:{cl:'necromante',n:'Peste Carmesim',de:'da',est:'Dreno',c:'#d0324f',a:{roubo:3,vida:16},t4:'O Dreno de Vida alcança 10 blocos e cura 60% mais.',t6:'O Dreno fica ligado por 8 segundos e anda com você.'},
  urso:{cl:'druida',n:'Urso Ancestral',de:'do',est:'Tanque',c:'#a87b4c',a:{vida:26,defesa:8},t4:'O urso bate 35% mais forte.',t6:'Cada golpe acertado segura a forma de urso por mais tempo.'},
  coracao:{cl:'druida',n:'Coração da Mata',de:'do',est:'Controle',c:'#58b04a',a:{dano:11,vida:16},t4:'As Raízes Vivas prendem por 5 segundos e envenenam o dobro.',t6:'As Raízes se espalham de um inimigo para outro.'},
  lua:{cl:'druida',n:'Lua Selvagem',de:'da',est:'Híbrido',c:'#8fa8e8',a:{crit:6,vel:6},t4:'Virar urso e voltar soltam uma onda que fere em volta.',t6:'Trocar de forma zera a espera das Raízes e dá +40% de dano por 5 segundos. O urso volta mais cedo.'}};
const RAR_CJ={n:'Conjunto',c:'#3fe08f'},rarDe=s=>s.cj?RAR_CJ:RAR[s.r];
const setsDe=cl=>Object.keys(SETS).filter(k=>SETS[k].cl===cl),nCj=(S,k)=>{let n=0;for(const e in S.eq)if(S.eq[e]?.cj===k)n++;return n},temCj=(k,n,s=S)=>!!s&&pasS(s,SETS[k].cl)>0&&nCj(s,k)>=n;
const CJ_NV={vida:1,defesa:1,regen:1},atSet=(S,k,a)=>{const v=SETS[k].a[a]||0;return CJ_NV[a]?v*(1+.1*(nivE(S)-1))*(a==='regen'?.6:1):v};
// somado em soma(): só conta para a classe dona do set
const setSoma=(S,a)=>{let t=0,v;for(const e in S.eq){const k=S.eq[e]?.cj;if(!k||(v||(v={}))[k])continue;v[k]=1;if(temCj(k,2,S))t+=atSet(S,k,a)}return t};
// essência das Fendas Infinitas: melhorias pequenas e sem fim. A compra fica em infinita.js
const ESS={dano:['Fúria','+1% de dano',999],vida:['Vigor','+1% de vida',999],pele:['Pele de Pedra','1% menos dano recebido',999],crit:['Precisão','+0,5% de crítico',30],vel:['Ímpeto','+0,5% de velocidade',20],sorte:['Fortuna','+2% de chance de achar itens',30]};
const essN=(S,k)=>S.fi?.e?.[k]||0,custoEss=n=>1+Math.floor(n/4),essSoma=(S,a)=>(a==='crit'||a==='vel'?essN(S,a)*.5:a==='sorte'?essN(S,a)*2:0)+talSoma(a);
// estado curto de luta, que não vai para o save
const FX0=()=>({ct:0,ctT:0,jur:0,jurT:0,lua:0,alvo:null,alvoT:0,seqK:-1,seqN:0,seqT:0,lvA:{}});let FXS=FX0();
// toda peça de conjunto da própria classe soma um pouco, mesmo misturada
const pecasCj=S=>{let n=0;for(const e in S.eq){const k=S.eq[e]?.cj;if(k&&pasS(S,SETS[k].cl))n++}return n};
const luaM=S=>FXS.lua>0&&temCj('lua',6,S)?1.4:1,setDano=S=>{const e0=(1+.01*essN(S,'dano'))*talDano()*(typeof FN!=='undefined'&&FN?.inf&&podeI('furia')?1.6:1);if(!S.cl)return e0;let m=e0*(1+.06*pecasCj(S));if(temCj('juramento',4,S))m*=1+.6*Math.max(0,1-S.hp/vidaMax(S));if(FXS.jur&&temCj('juramento',6,S))m*=1+.07*FXS.jur;if(temCj('brasa',6,S))m*=1.35;m*=luaM(S)*danoP(S);return m*(pasS(S,'curandeiro')?multR():1)};
const setVida=S=>(1+.01*essN(S,'vida'))*talVida()*(temCj('brasa',6,S)?.7:1),setEsp=(k,cl=S.cl)=>k===1&&cl==='mago'&&temCj('tempestade',4)?.6:k===1&&cl==='cacador'&&temCj('armadilhas',4)?.5:1,setPressa=()=>FXS.ct&&temCj('cortes',4)?1+.05*FXS.ct:1;
// ---------- peças
const tipoCj=(cl,e)=>e==='arma'?armasDe(cl):Object.keys(EQ).filter(i=>EQ[i].eq===e&&!EQ[i].povo&&serveCl(cl,i));
function pecaCj(k,e,nv){const l=tipoCj(SETS[k].cl,e),s=novoItem(l[Math.random()*l.length|0],nv,{mn:4});delete s.l;delete s.pw;s.cj=k;return s}
// sorteia, com preferência pelo que falta na coleção
function sorteiaCj(nv,ks){if(!S.cl)return null;const l=(ks||setsDe(temC2()&&Math.random()<.3?S.c2:S.cl)).flatMap(k=>ESPACOS.map(([e])=>[k,e])),f=l.filter(([k,e])=>!S.cs[k+':'+e]),q=f.length&&Math.random()<.75?f:l,[k,e]=q[Math.random()*q.length|0];return pecaCj(k,e,nv)}
function ganhaCj(s){if(!s)return;S.cs[s.cj+':'+EQ[s.i].eq]=1;da(S,s);achou(s)}
// de onde vem cada set: 0, 1 e 2 são a ordem dos três sets da classe
const CJ_FEN={verdanos:[0],rochanos:[1],orcs:[2],golens:[0,1,2],demonios:[0,1,2]},ondeCj=k=>{const i=setsDe(SETS[k].cl).indexOf(k);return`${MAS[Object.keys(MAS)[i]].n}, ${FEN[['verdanos','rochanos','orcs'][i]].n}, Fenda dos Golens e Grande Fenda`};
const CJ_FORJA=12,CJ_SOBE=4,CJ_DESF=4;
function premioCj(povo,nv,lv){const q=2+(lv>>1);da(S,'fragcj',q);if(!S.cl)return`${q} fragmentos`;const l=CJ_FEN[povo].map(i=>setsDe(S.cl)[i]),n=povo==='demonios'?2:1;const r=[];for(let i=0;i<n;i++){const s=sorteiaCj(nv,l);ganhaCj(s);r.push(nomeDe(s))}return`${r.join(' e ')}, e ${q} fragmentos de conjunto`}
function forjaCj(k,e){if(!SETS[k]||!temCl(SETS[k].cl)||!tira(S,'fragcj',CJ_FORJA))return avisa('Faltam fragmentos');const s=pecaCj(k,e,S.nv);SOM.toca('forja');ganhaCj(s);mudou();salvar()}
function sobeCj(e){const s=S.eq[e];if(!s?.cj||s.nv>=S.nv||!tira(S,'fragcj',CJ_SOBE))return;const f=1+.1*(S.nv-1),g=1+.1*(s.nv-1);s.at=s.at.map(([a,v])=>ATR[a][3]?[a,Math.round(v*f/g*10)/10]:[a,v]);s.nv=S.nv;SOM.toca('forja');avisa(`${nomeDe(s)}: agora no nível ${s.nv}`,1);mudou();salvar()}
// ---------- efeitos
const raioCj=(de,e,d)=>{linha(de,e,['#9fd8ff','#ffffff']);efeito('raio',e.x,e.y+1.4,e.z,3,{t:.3,de:.8});SEMC++;try{fere(e,d,{magico:1,cor:'gel'})}finally{SEMC--}};
const ondaCj=(r,d,c,fx)=>{efeito(fx||'anel',J.x,J.y+1,J.z,r*1.8,{t:.5,de:.2});anel(J.x,J.y,J.z,r*.7,c,36);for(const e of perto(r))fere(e,d,{magico:1})};
const protege=(vt)=>{J.esc=6;J.esp=vt||0;efeito('feixe',J.x,J.y+2,J.z,5,{t:.8,de:.7});paraG({ec:[r2(J.x),r2(J.z),10,r2(vt||0)]})};
// logo depois de usar a habilidade k (0 ou 1), dentro de comHab
const temCjG=temCj;
function poderHab(k,cl=S.cl,temCj=(q,n)=>SETS[q].cl===cl&&temCjG(q,n)){const f=forcaH();
  if(k===1&&temCj('trovao',4)){SOM.toca('raio');for(const e of perto(12))raioCj(J,e,f)}
  if(k===0&&temCj('inverno',4)&&!temCj('brasa',6))for(const e of perto(9))aplica(e,'congelado',5);
  if(k===1&&temCj('tempestade',6)&&J.raioL?.length){let n=0,u=J.raioL[J.raioL.length-1];const v=new Set(J.raioL);for(;n<4;n++){const e=perto(8,u).filter(e=>!v.has(e)).sort((a,b)=>distE(a,u)-distE(b,u))[0];if(!e)break;v.add(e);raioCj(u,e,f*1.9);u=e}FXS.menos=Math.min(6,v.size)}
  if(k===0&&temCj('sol',6))ondaCj(6,f*2,['#ffd84a','#ffffff'],'nova');
  if(k===0&&temCj('espinhos',4))protege(temCj('espinhos',6)?f*.8:0);
  if(k===0&&temCj('sombra',6))chamaClone();
  if(k===1&&temCj('urso',4)&&S.forma)S.forma.d*=1.35;
  if(k===0&&temCj('coracao',4))for(const e of E)if(!e.fora&&tem(e,'preso')&&distE(e,J)<26){aplica(e,'preso',5);aplica(e,'veneno',5,'eu',f*.44)}
  if(k===0&&temCj('coracao',6))for(const e of E)if(!e.fora&&tem(e,'preso')&&distE(e,J)<26)e.rz={t:1,n:3};
  if(k===1&&cl==='druida')viraLua()}
function viraLua(){const f=forcaH();if(temCj('lua',4))comHab(()=>ondaCj(6,(S.forma?f:dps(S))*1.6,['#8fa8e8','#ffffff'],'nova'));if(temCj('lua',6)){J.rec[hk('druida',0)]=0;FXS.lua=5}}
// golpe de arma que acertou. d é o dano-base do golpe
function golpeu(e,d,tiro,tok){if(!S.cl||J.remoto)return;FXS.alvo=e;FXS.alvoT=6;if(tok!==FXS.tok){FXS.tok=tok;if(!e.b.manso&&!e.b.totem)seqGolpe()}golpeRuna(e);golpeP(e,d,tiro);talGolpe(e,d,tiro);if(e.fora)return;
  if(!tiro){if(temCj('cortes',4)){FXS.ct=Math.min(10,FXS.ct+1);FXS.ctT=3;if(FXS.ct>9&&temCj('cortes',6)){SEMC++;fere(e,d*.6,{cor:'gel'});SEMC--;solta(e.x,e.y+1.2,e.z,['#ffffff','#dfe6ee'],5,3,.3,.08)}}
    if(J.desafio>0&&temCj('trovao',6))for(const o of perto(6,e).filter(o=>o!==e).slice(0,3))raioCj(e,o,d*.5);
    if(J.urso>0&&temCj('urso',6))J.urso=Math.min(12,J.urso+1.2)}
  if(!e.fora&&temCj('vibora',4)){e.vb=Math.min(5,(tem(e,'veneno')?e.vb||0:0)+1);aplica(e,'veneno',5,'eu',forcaH()*.1*e.vb)}
  if(tiro==='magia'&&temCj('brasa',4)&&!e.fora)queima(e,forcaH()*.25);
  if(tiro==='flecha'&&temCj('falcao',4)&&distE(e,J)>12){for(const h of HKS)if(J.rec[h]>0)J.rec[h]-=1.5}}
const multCj=(e,tiro)=>(tiro==='flecha'&&temCj('falcao',6)?1+Math.min(1.1,Math.max(0,distE(e,J)-5)*.06):1)*(tem(e,'veneno')&&temCj('vibora',6)?1.3:1)*multP(e);
// alguém caiu perto
function caiuCj(e){if(!S.cl||e.b.manso||distE(e,J)>26)return;caiuSu(e);caiuP(e);if(temCj('juramento',6)&&!J.morto){cura(vidaMax(S)*.08);FXS.jur=Math.min(5,FXS.jur+1);FXS.jurT=8}if(e.meu&&temCj('sombra',4))J.rec[hk('ladino',0)]=0;
  if(temCj('vibora',6)&&tem(e,'veneno'))for(const o of perto(5.5,e))if(o!==e){o.vb=e.vb||1;aplica(o,'veneno',5,'eu',e.est.veneno.f||forcaH()*.1)}}
// ---------- armadilhas em cadeia
function cadeiaCj(z){const fila=[z],v=new Set(fila);while(fila.length){const q=fila.shift();SOM.toca('bomba');efeito('fogo',q.x,q.y+1,q.z,6,{t:.5,de:.4});solta(q.x,q.y+.5,q.z,['#ff9a2e','#cfd3da','#ffd34d'],22,6,.6,.15);comHab(()=>{for(const e of perto(4,q)){aplica(e,'preso',2.5);fere(e,forcaH()*2.2,{magico:1})}});for(const o of ZONAS)if(o.tipo==='arm'&&!o.fim&&!v.has(o)&&distE(o,q)<8){v.add(o);fila.push(o)}if(!q.fim)tiraZona(q)}treme(.1,.4)}
// ---------- companheiros: lobos e clone usam a lista dos servos
function chamaComp(tipo,t,vis,f,cd,w,h){const g=rnd(0,6.28),s={x:J.x+Math.sin(g)*1.3,y:J.y+.2,z:J.z+Math.cos(g)*1.3,vx:0,vy:0,vz:0,w,h,t,cd:.3,yaw:J.yaw,passo:0,oc:1e9,tipo,f,cdM:cd};if(ocupa(s.x,s.y,s.z,w,h)){s.x=J.x;s.y=J.y;s.z=J.z}s.vis=vis;cena.add(vis.g);SERVOS.push(s);efeito('poeira',s.x,s.y+.6,s.z,2,{t:.5});return s}
const chamaClone=()=>{SERVOS.filter(s=>s.tipo==='clone').forEach(s=>s.t=0);const v=fazBoneco(S.eq,S.cl);v.mat.color.setRGB(.35,.3,.55);chamaComp('clone',8,v,.38,.55,.5,1.7).som=1};
function vigiaCj(dt){const F=FXS;F.inv6=temCj('inverno',6);if(F.ctT>0&&(F.ctT-=dt)<=0)F.ct=0;if(F.jurT>0&&(F.jurT-=dt)<=0)F.jur=0;if(F.lua>0)F.lua-=dt;if(F.alvoT>0&&((F.alvoT-=dt)<=0||F.alvo?.fora))F.alvo=null;if(F.seqT>0&&(F.seqT-=dt)<=0){F.seqK=-1;F.seqN=0}if(!(J.esc>0))J.esp=0;
  if((F.lbT=(F.lbT||0)-dt)<=0){F.lbT=1;const l=SERVOS.filter(s=>s.tipo==='lobo'&&s.t>0),n=J.morto?0:temCj('matilha',6)?2:temCj('matilha',4)?1:0;l.slice(n).forEach(s=>s.t=0);for(let i=l.length;i<n;i++)chamaComp('lobo',1e9,boneco(VIS.lobo(),'lobo',null,null,1),n>1?.3:.24,.8,.6,.9)}
  for(const e of E)if(e.rz&&(e.rz.t-=dt)<=0){const n=e.rz.n-1;e.rz=null;if(n>0&&!e.fora)comHab(()=>{for(const o of perto(5.5,e).filter(o=>o!==e&&!tem(o,'preso')).slice(0,2)){aplica(o,'preso',3.5);aplica(o,'veneno',5,'eu',forcaH()*.44);efeito('raizes',o.x,o.y+.9,o.z,2.6,{t:1.2,de:.6});o.rz={t:1,n}}})}}
// ---------- combo da própria classe: habilidade, 3 golpes que acertam, e a outra habilidade fecha
const FINAL={guardiao:['Julgamento','at','Atordoa todos em volta e fere forte.'],mago:['Zero Absoluto','ex','Uma explosão que congela todos em volta.'],cacador:['Caçada Mortal','pe','Um golpe enorme no alvo mais forte por perto.'],curandeiro:['Bênção do Alvorecer','cu','Cura 35% da vida, protege por 6 segundos e fere em volta.'],ladino:['Execução','pe','Um golpe enorme, e em dobro se o alvo tem menos de 40% da vida.'],necromante:['Colheita Final','pu','Puxa todos para perto, fere e enche as suas almas.'],druida:['Fúria da Mata','ve','Prende e envenena todos em volta.']};
const SEQ_N=3,prontoSeq=k=>FXS.seqT>0&&FXS.seqN>=SEQ_N&&FXS.seqK>=0&&FXS.seqK!==k;
function seqGolpe(){if(FXS.seqK<0||!habAberta(1))return;if(FXS.seqN<SEQ_N&&++FXS.seqN===SEQ_N){FXS.seqT=6;SOM.toca('pronto');numero(J.x,J.y+2.5,J.z,'COMBO PRONTO','combo')}}
// o combo fechado por habilidades das duas classes, do nível 100 em diante, solta o golpe final da dupla: os dois finais juntos
function fechaSeq(k){const cl=slotH(k)?.[0]||S.cl;if(!prontoSeq(k)){FXS.seqK=k;FXS.seqC=cl;FXS.seqN=0;FXS.seqT=9;return}const dup=S.nv>=C2_FIM&&temC2()&&FXS.seqC!==cl;FXS.seqK=-1;FXS.seqN=0;FXS.seqT=0;S.c.combosS=(S.c.combosS||0)+1;if(FN?.inf?.prova)FN.inf.cb=1;ganhaSu(CARGA.solo);comboP();
  if(!dup)return golpeFinal(S.cl,FINAL[S.cl][0],1);const n=duplaDe()[1];S.c.duplas=(S.c.duplas||0)+1;golpeFinal(S.cl,n,.8);golpeFinal(S.c2,'',.8);treme(.2,.6);if(CO)paraG({hb:[S.c2,1,r2(J.x),r2(J.y),r2(J.z)]})}
function golpeFinal(cl,nome,mul){const ef=FINAL[cl][1],f=(S.forma?S.forma.d*2:forcaH())*(S.c.prova?1.5:1)*mul,l=perto(ef==='pe'?16:8).sort((a,b)=>b.max-a.max),[fx,c]=EFC[ef],o=ef==='pe'&&l[0]||J;if(nome)numero(o.x,o.y+3.4,o.z,nome.toUpperCase()+'!','combo');efeito(fx,o.x,o.y+1.2,o.z,ef==='pe'?5:10,{t:.7,de:.3});anel(o.x,o.y,o.z,3,[c,'#ffffff'],36);SOM.toca('combo');treme(.12,.4);vib(50);trava(70);
  if(ef==='cu'){cura(vidaMax(S)*.35*mul,1);J.esc=6}if(ef==='pu')J.almas=4;for(const e of ef==='pe'?l.slice(0,1):l){if(e.fora)continue;if(ef==='pu')empurra(e,J,-8);if(ef==='at')aplica(e,'tonto',2.6);if(ef==='ve'){aplica(e,'preso',3.5);aplica(e,'veneno',6,'eu',f*.4)}const d=ef==='pe'?5*(cl==='ladino'&&e.hp<e.max*.4?2:1):ef==='ex'?2.6:2;fere(e,f*d,{magico:1,crit:ef==='pe'});if(ef==='ex'&&!e.fora)aplica(e,'congelado',3.5)}}
// aliado do pacto que bate em quem você marcou com habilidade
function golpeAli(m){const rel=(CO?.J||J).rel,meu=m.msT>rel,mk=CO?.host&&m.mk?.t>0?m.mk:null;if(!meu&&!mk||(FXS.gaT||0)>rel||m.fora)return;FXS.gaT=rel+2.5;m.msT=0;S.c.combosA=(S.c.combosA||0)+1;if(meu||!mk.n)ganhaSu(CARGA.aliado);else CO.g.find(g=>g.n===mk.n)?.ev.push({sg:1});numero(m.x,m.y+3.2,m.z,'GOLPE ALIADO!','combo');efeito('luz',m.x,m.y+1.2,m.z,4,{t:.4});SOM.toca('combo',{x:m.x,z:m.z});SEMC++;fere(m,(meu?dps(S):danoDe(mk.n))*1.8,{magico:1,crit:1});SEMC--}
// ---------- tela
const nomeAt=(k,a)=>{const v=atSet(S,k,a);return`+${(v<3?Math.round(v*10)/10:Math.round(v)).toString().replace('.',',')}${ATR[a][4]} ${ATR[a][0]}`};
const linhasCj=(k,n)=>[[2,Object.keys(SETS[k].a).map(a=>nomeAt(k,a)).join(' e ')+'.'],[4,SETS[k].t4],[6,SETS[k].t6]].map(([q,t])=>`<li class="${n>=q?'on':''}"><b>${q} peças</b> ${t}</li>`).join('');
const detCj=s=>{const k=s.cj,n=nCj(S,k);return`<li class="pod" style="color:${RAR_CJ.c}">Conjunto ${SETS[k].n}: ${n} de 6 vestidas${!temCl(SETS[k].cl)?` (só para ${CLASSES[SETS[k].cl].n})`:''}</li></ul><ul class="cjl">${linhasCj(k,n)}`};
function painelCj(){const cl=temCl(P.cjc)?P.cjc:S.cl,fr=conta(S,'fragcj');if(!cl)return'<p>Escolha uma classe primeiro: cada uma tem três conjuntos.</p>';const ks=setsDe(cl);if(!ks.includes(P.cj))P.cj=ks.find(k=>nCj(S,k))||ks[0];const k=P.cj,q=SETS[k],n=nCj(S,k),melhor=(l,e)=>l.filter(s=>s&&s.cj===k&&EQ[s.i].eq===e).sort((a,b)=>b.nv-a.nv||b.f-a.f)[0],tenho=e=>S.eq[e]?.cj===k?S.eq[e]:melhor(S.inv,e)||melhor(S.sobra,e);
  return`${temC2()?`<div class="fil">${[S.cl,S.c2].map(c=>`<button data-a="cjde" data-q="${c}" class="${c===cl?'on':''}">${CLASSES[c].n}</button>`).join('')}</div>`:''}<div class="lado"><div>${ks.map(i=>{const m=ESPACOS.filter(([e])=>S.cs[i+':'+e]).length;return`<button class="rec${i===k?' on':''}" data-cj="${i}"><span class="cjp" style="--c:${SETS[i].c}">${nCj(S,i)}</span><div><div style="color:${RAR_CJ.c}">${SETS[i].n}</div><p>${SETS[i].est} · ${m} de 6 na coleção</p></div></button>`}).join('')}<p class="cjf"><img src="${icone('fragcj')}" alt=""><b>${fr}</b> fragmentos de conjunto</p><p style="font-size:13px;color:var(--fraca)">Vêm das Masmorras, das Fendas, dos Cercos, das fortalezas e de desfazer peças repetidas.</p></div>
  <div class="det" style="margin-top:0"><h4 style="color:${RAR_CJ.c}">${q.n} <small style="color:var(--fraca)">${q.est}</small></h4><ul class="cjl">${linhasCj(k,n)}</ul><p style="font-size:13px">Cada peça de conjunto vestida: +6% de dano e 3% menos dano recebido. Você tem ${pecasCj(S)}.</p><p style="font-size:13px">Cai em: ${ondeCj(k)}. Dá para juntar 4 peças de um conjunto com 2 de outro.</p></div></div><div class="cjp6">${ESPACOS.map(([e,nm])=>{const s=tenho(e),v=S.eq[e]?.cj===k,ex=s||{i:tipoCj(cl,e)[0],n:1,nv:1,r:4,f:0,at:[],cj:k};return`<div class="${s?'':'falta'}">${slot(ex)}<small>${nm}</small>${v?S.eq[e].nv<S.nv?`<button class="bt${fr<CJ_SOBE?' nao':''}" data-a="cjsobe" data-q="${e}">Nível ${S.nv}: ${CJ_SOBE}</button>`:'<span class="ok">Vestida</span>':s&&!S.inv.includes(s)?'<small>Esperando espaço na mochila</small>':s?`<button class="bt p" data-a="cjveste" data-q="${k}:${e}">Vestir</button>`:`<button class="bt${fr<CJ_FORJA?' nao':''}" data-a="cjforja" data-q="${k}:${e}">Criar: ${CJ_FORJA}</button>`}</div>`}).join('')}</div>`}
function vesteCj(k,e){let i=-1;S.inv.forEach((s,q)=>{if(s&&s.cj===k&&EQ[s.i].eq===e&&(i<0||s.nv>S.inv[i].nv||s.nv===S.inv[i].nv&&s.f>S.inv[i].f))i=q});if(i<0||!veste(S,i))return;SOM.toca('poe');refazEu();mudou();salvar()}
