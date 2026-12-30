// Co-op, parte 2: combos entre classes, levantar amigo caído, Cerco pelo número de jogadores e votação do pacto.
// Quem decide é sempre o anfitrião; os visitantes avisam o que fizeram e recebem o resultado.
const COMBOS={'guardiao+mago':['Avalanche','ex'],'guardiao+cacador':['Alvo Cercado','pe'],'guardiao+curandeiro':['Bastião de Luz','es'],'guardiao+ladino':['Brecha na Guarda','pe'],'guardiao+necromante':['Muralha de Ossos','es'],'guardiao+druida':['Tremor da Mata','at'],
  'mago+cacador':['Chuva de Granizo','ex'],'mago+curandeiro':['Aurora','cu'],'mago+ladino':['Lâmina de Gelo','pe'],'mago+necromante':['Inverno dos Mortos','pu'],'mago+druida':['Geada nas Raízes','at'],
  'cacador+curandeiro':['Flecha Solar','ex'],'cacador+ladino':['Emboscada','pe'],'cacador+necromante':['Flecha Amaldiçoada','ve'],'cacador+druida':['Caçada Selvagem','ve'],
  'curandeiro+ladino':['Sombra Abençoada','cu'],'curandeiro+necromante':['Vida e Morte','cu'],'curandeiro+druida':['Primavera','cu'],
  'ladino+necromante':['Dança Macabra','ve'],'ladino+druida':['Espinho Oculto','ve'],'necromante+druida':['Túmulo de Raízes','pu']};
const COMBOK=Object.keys(COMBOS),COMBOT={ex:'explosão em área',pe:'golpe muito forte num alvo só',es:'escudo no grupo: 40% menos dano por 6 segundos',at:'atordoa todos em volta',cu:'cura o grupo',ve:'veneno em área',pu:'puxa e prende todos em volta'};
const ORDC=Object.keys(CLASSES),PAPEIS={guardiao:'t',druida:'ts',curandeiro:'s',mago:'d',cacador:'d',ladino:'d',necromante:'d'},comboDe=(a,b)=>{const k=ORDC.indexOf(a)<ORDC.indexOf(b)?a+'+'+b:b+'+'+a;return COMBOK.indexOf(k)};
let HABN=0,CBX=0,SEMC=0; // SEMC: dano automático, que não fecha combo
const comHab=f=>{HABN++;try{return f()}finally{HABN--}},euN=()=>CO?.host?0:CO?.n??-1;
// ---------- marcas e combos
// habilidade marca o inimigo por 5 s; golpe de um amigo de outra classe fecha o combo
const marcaDe=e=>!CO?null:CO.host?e.mk&&e.mk.t>0?e.mk:null:e.mkS||null,marcaAmiga=e=>{const m=marcaDe(e);return m&&m.n!==euN()&&m.cl!==S.cl&&S.cl?m:null};
function tocaG(e){if(!CO||CBX||SEMC||!S.cl||J.remoto||e.fora||e.b.manso||e.b.totem)return;if(CO.host)hostToca(e,0,S.cl,HABN);else if(HABN){const t=performance.now();if(t-(e.mkT||-1e9)>300){e.mkT=t;paraH({mk:e.id})}}}
function hostToca(e,n,cl,hab){if(!cl||e.fora||e.b.manso||e.b.totem)return;const m=e.mk;if(m&&m.t>0&&m.n!==n&&m.cl!==cl){if(performance.now()-(CO.cbT||-1e9)<700)return;return combina(e,m,n,cl)}if(hab)e.mk={n,cl,t:5}}
const danoDe=n=>n?num(CO.g.find(g=>g.n===n)?.pf?.d,1,1e5)||5:dps(S);
function combina(e,m,n,cl){CO.cbT=performance.now();for(const q of E)if(q.mk?.n===m.n)q.mk=null;const k=comboDe(m.cl,cl),ef=COMBOS[COMBOK[k]][1],b=(danoDe(m.n)+danoDe(n))/2,o={x:e.x,y:e.y,z:e.z},r=ef==='ex'?4.8:5.5,l=E.filter(q=>!q.fora&&!q.b.manso&&!q.b.totem&&!amigo(q)&&distE(q,o)<r&&Math.abs(q.y-o.y)<4);const msg=[k,m.n,n,r2(o.x),r2(o.y),r2(o.z)];todos({cb:msg});mostraCombo(msg);
  CBX++;const g0=CO.gr;CO.gr=0;try{for(const q of l){const alvo=q===e;if(ef==='pu'&&!alvo)empurra(q,o,-7);if(ef==='pu'||ef==='at')aplica(q,ef==='pu'?'preso':'tonto',q.b.papel?1:2.6);if(ef==='ve')aplica(q,'veneno',5,'eu',b*.3);const d=ef==='pe'?alvo?4:0:ef==='ex'?alvo?2:1.4:alvo?1.2:.5;if(d)fere(q,b*d,{magico:1,cor:'gel'})}limpaE()}finally{CBX--;CO.gr=g0}
  const t=performance.now();CO.tri=(CO.tri||[]).filter(q=>t-q.t<20000);CO.tri.push({t,n:m.n,cl:m.cl},{t,n,cl});if(t-(CO.triT||-1e9)>30000){const u=CO.tri,ha=u.some(a=>PAPEIS[a.cl].includes('t')&&u.some(b=>b.n!==a.n&&PAPEIS[b.cl].includes('d')&&u.some(c=>c.n!==a.n&&c.n!==b.n&&PAPEIS[c.cl].includes('s'))));if(ha){CO.triT=t;CO.tri=[];todos({tr:1});triade()}}}
const EFC={ex:['nova','#7df3ff'],pe:['corte','#ffd34d'],es:['feixe','#fff0b0'],at:['rocha','#dfae43'],cu:['cura','#d9ff8a'],ve:['veneno','#8fe05a'],pu:['vazio','#c06bff']};
function mostraCombo(a){if(!Array.isArray(a)||!COMBOK[a[0]])return;const[k,n1,n2]=a,[x,y,z]=a.slice(3).map(v=>num(v)),[nome,ef]=COMBOS[COMBOK[k]],[f,c]=EFC[ef],d=distE({x,z},J);if(d<60){numero(x,y+4,z,nome.toUpperCase()+'!','combo');efeito(f,x,y+1.2,z,ef==='pe'?4:7,{t:.7,de:.3});anel(x,y,z,3,[c,'#ffffff'],30);SOM.toca('combo',{x,z})}
  const eu=euN();if(n1===eu||n2===eu){S.c.combosG=(S.c.combosG||0)+1;ganhaSu(CARGA.grupo);trava(60);vib(40);treme(.06,.25);if(!J.morto)xp(6)}if(d<16&&!J.morto){if(ef==='cu')cura(vidaMax(S)*.18,1);if(ef==='es')J.esc=6}}
function triade(){J.tri=12;if(!J.morto)cura(vidaMax(S)*.25,1);SOM.toca('nivel');efeito('feixe',J.x,J.y+2.6,J.z,7,{t:1.1,de:.8});numero(J.x,J.y+3,J.z,'TRÍADE!','combo');avisa('Tríade: tanque, dano e suporte juntos. +25% de dano por 12 segundos',1)}
// ---------- habilidades vistas e sentidas pelos amigos
const paraG=m=>{if(CO)CO.host?todos({gr:m}):paraH({gr:m})};
const VISH={guardiao:['anel','anel'],mago:['nova','raio'],cacador:['chuva','lascas'],curandeiro:['cura','feixe'],ladino:['poeira','poeira'],necromante:['alma','alma'],druida:['raizes','raizes']};
function usouHab(k,cl=S.cl){if(!CO||!S.cl)return;paraG({hb:[cl,k,r2(J.x),r2(J.y),r2(J.z)]});if(cl==='curandeiro')(!k||!temCj('aurora',6))&&paraG(k?{lz:[r2(J.x),fl(J.y+.1),r2(J.z),temCj('aurora',4)?12:8]}:{cu:[.25,r2(J.x),r2(J.z),9]})}
function evG(m){if(!m||typeof m!=='object')return;if(Array.isArray(m.hb)){const[cl,k]=m.hb,[x,y,z]=m.hb.slice(2).map(v=>num(v));if(Object.hasOwn(VISH,cl)&&distE({x,z},J)<60){SOM.toca(SOMH[cl][k?1:0],{x,z});efeito(VISH[cl][k?1:0],x,y+1.2,z,cl==='mago'&&!k||cl==='guardiao'?10:4,{t:.7,de:.2});anel(x,y,z,2.4,[CLASSES[cl].c,'#ffffff'],24)}}
  else if(Array.isArray(m.cu)){const[p,x,z,r]=m.cu.map(v=>num(v));if(!J.morto&&distE({x,z},J)<Math.min(12,r)){cura(vidaMax(S)*Math.min(.35,Math.max(0,p)),1);S.veneno=0;J.est.preso=0;efeito('cura',J.x,J.y+1.3,J.z,2.6,{t:.8,sobe:.8})}}
  else if(Array.isArray(m.su))supGrupo(m.su);
  else if(Array.isArray(m.ec)){const[x,z,q,v]=m.ec.map(v=>num(v));if(!J.morto&&distE({x,z},J)<Math.min(12,q)){J.esc=6;J.esp=Math.max(0,Math.min(v,dps(S)*4));efeito('feixe',J.x,J.y+2,J.z,4,{t:.7,de:.7})}}
  else if(Array.isArray(m.lz)){const[x,y,z,tz]=m.lz.map(v=>num(v));if(distE({x,z},J)<70&&ZONAS.length<14)zona({x,y,z,r:4.5,t:tz>8?12:8,cada:.5,tipo:'luz',c:'#d9ff8a',fn:q=>{if(!J.morto&&distE(J,q)<q.r&&Math.abs(J.y-q.y)<3)cura(vidaMax(S)*.022);solta(q.x+rnd(-3,3),q.y+.2,q.z+rnd(-3,3),['#d9ff8a','#ffffff'],3,1.2,.7,.11,-2)}})}}
// ---------- cair e levantar
const DEPE=25,temGenteDePe=()=>!!CO&&(CO.host?CO.g.some(g=>g.dentro&&g.P.C.vivo&&!(g.o.f&1)):CO.pronto&&CO.P.C.vivo&&[...CO.o.values()].some(o=>!(o.f&1)&&performance.now()-o.visto<5000));
const caidoPerto=()=>CO&&!J.morto?outros().filter(o=>o.f&1&&o.veio&&distE(o,J)<2.8&&Math.abs(o.y-J.y)<2.5).sort((a,b)=>distE(a,J)-distE(b,J))[0]:null;
function comecaLevanta(n){const o=outros().find(o=>o.id===+n||o.n===+n);if(!o||J.lev)return;const T=temCl('curandeiro')?1.2:3;J.lev={n:nDe(o),o,t:T}}
const nDe=o=>CO.host?CO.g.find(g=>g.o===o)?.n:o.id;
function levanta(n,p){if(CO.host){const g=CO.g.find(g=>g.n===n);if(n===0)levantado(p);else g?.ev.push({le:p})}else paraH({le:[n,p]})}
function levantado(p){if(!J.morto||!J.caido)return;J.morto=0;J.caido=0;J.est={};S.veneno=0;S.hp=vidaMax(S)*num(p,.2,.8);J.imune=2.5;cartT=0;$('#cartaz').hidden=true;SOM.toca('nivel');efeito('cura',J.x,J.y+1.3,J.z,2.8,{t:.8,sobe:.8});avisa('Você voltou à luta',1);salvar()}
function desiste(){if(FN)return;if(J.caido&&J.morto>.05)J.morto=.05}
// ---------- Cerco pelo número de jogadores
const nJog=()=>souH()?1+CO.g.filter(g=>g.dentro&&g.P.C.vivo).length:1;
function reforca(l){const n=nJog();if(n<2)return l;const q=l.filter(t=>/_(soldado|atirador|especialista)$/.test(t)),m=Math.round(q.length*.4*(n-1));for(let i=0;i<m;i++)l.push(q[i%q.length]);return l}
const vidaCerco=e=>{const n=nJog();if(n<2)return;e.max=Math.round(e.max*(1+(e.b.papel||e.cap||e.b.elite?.55:.15)*(n-1)));e.hp=e.max};
// ---------- votação
const VOTO_T=25,VOTOS={firma:d=>[`Pacto com os ${POVOS[d.povo].n}?`,PACTOS[d.povo].renuncia],adeus:()=>[`Encerrar o pacto com os ${nPac()}?`,`Despedida honrada: ${txtCusto(custoAdeus(S))}, da mochila do anfitrião.`],inf:d=>[`Abrir a Fenda de Rancor nível ${d.n}?`,d.s.length?`Selos: ${d.s.map(k=>SELOS[k][0]).join(', ')}.`:'Sem selos. São 5 minutos.'],fenda:d=>[`Entrar: ${DEFF(d.povo).n}?`,'O grupo inteiro vai junto. O tempo de fora para.'],hordas:()=>['Entrar na Arena das Hordas?','Ondas cada vez mais fortes, até todos caírem. Ninguém perde nada.'],sairf:()=>emHd()?['Sair da Arena?','O grupo inteiro sai, com tudo o que ganhou.']:['Desistir da Fenda?','O grupo inteiro sai, e ela recomeça do início.'],traicao:()=>[`Trair os ${nPac()}?`,'Sai de graça, mas eles atacam em dobro no próximo Cerco.']};
function propoe(n,nome,tipo,d={}){if(!CO?.host)return;if(CO.voto)return n?CO.g.find(g=>g.n===n)?.ev.push({av:['Já há uma votação aberta']}):avisa('Já há uma votação aberta');if(['adeus','traicao'].includes(tipo)&&!S.pac||(tipo==='sairf')!==!!FN)return;if(C)return n||avisa('Não dá durante o Cerco');const[a,b]=VOTOS[tipo](d),id=(CO.vid=(CO.vid||0)+1);CO.voto={id,tipo,d,v:new Map([[n,1]]),t:VOTO_T};const m=[id,`${nome} propõe`,a,b];for(const g of CO.g)if(g.dentro)g.ev.push({vt:[...m,g.n===n?1:0]});mostraVoto([...m,n===0?1:0]);contaVoto()}
function votou(n,id,s){const v=CO?.voto;if(!v||v.id!==id)return;v.v.set(n,s?1:0);contaVoto()}
function contaVoto(fim){const v=CO?.voto;if(!v)return;const l=[0,...CO.g.filter(g=>g.dentro&&g.P.C.vivo).map(g=>g.n)],q=l.filter(n=>v.v.has(n)),s=q.filter(n=>v.v.get(n)).length,nao=q.length-s;if(!fim&&q.length<l.length&&s<=l.length/2&&nao<=l.length/2){const m={vn:[s,nao,l.length]};todos(m);return placar(m.vn)}
  CO.voto=null;todos({vf:1});tiraVoto();const passa=s>nao||s===nao&&v.v.get(0)===1;geral(()=>avisa(`Votação: ${s} a favor, ${nao} contra. ${passa?'Aprovado':'Recusado'}`,1));if(passa)cumpre(v)}
function cumpre({tipo,d}){const sem=t=>geral(()=>avisa(t,1));if(C)return sem('O Cerco começou antes: a proposta caiu');if(tipo==='fenda')return entraG(d.povo);if(tipo==='inf')return entraInf(d);if(tipo==='hordas')return entraHd();if(tipo==='sairf')return FN&&voltaG('saiu');if(tipo==='firma'){const[x,y,z]=d.pos,m=negaPac(d.povo,x,z);if(m)return sem(m);const it=PACTOS[d.povo].bloco;W.garante(x>>4,z>>4);const era=W.le(x,y,z);if(era&&solido(x,y,z)||!S.inv.some(s=>s&&s.i===it)||!tira(S,it))return sem('O lugar do estandarte foi ocupado, ou o estandarte saiu da mochila');mudaBloco(x,y,z,B[it]);S.c['pos'+B[it]]=(S.c['pos'+B[it]]||0)+1;geral(()=>firmaPac(d.povo,[x,y,z]));return mudou()}
  if(!S.pac)return;if(tipo==='adeus'&&!paga(S,custoAdeus(S)))return sem(`Faltam materiais na mochila do anfitrião: ${txtCusto(custoAdeus(S))}`);geral(()=>saiPac(tipo));mudou()}
let votoA=null;function mostraVoto(a){if(!Array.isArray(a))return;votoA={id:a[0]|0,t:VOTO_T,ja:!!a[4]};const b=$('#voto');b.innerHTML=`<small>${esc(String(a[1]).slice(0,40))}</small><b>${esc(String(a[2]).slice(0,80))}</b><p>${esc(String(a[3]).slice(0,220))}</p><div class="bs"><button class="bt p" data-v="1">Sim</button><button class="bt" data-v="0">Não</button></div><i></i>`;b.hidden=false;b.classList.toggle('ja',votoA.ja);SOM.toca('sino')}
const tiraVoto=()=>{votoA=null;$('#voto').hidden=true},placar=v=>{if(votoA&&Array.isArray(v))$('#voto i').textContent=`${v[0]|0} a favor, ${v[1]|0} contra, de ${v[2]|0}`};
function vota(s){if(!votoA||votoA.ja)return;votoA.ja=true;$('#voto').classList.add('ja');SOM.toca('poe');CO?.host?votou(0,votoA.id,s):paraH({vo:[votoA.id,s?1:0]})}
$('#voto').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-v]');if(!b)return;e.preventDefault();e.stopPropagation();vota(+b.dataset.v)});
// ---------- a cada passo
function animaGrupo(dt){if(J.esc>0)J.esc-=dt;if(J.tri>0)J.tri-=dt;S.tri=J.tri>0?1:0;if(!CO){if(votoA)tiraVoto();if(J.caido&&J.morto>3.2)J.morto=3.2;J.lev=null;return}
  if(J.caido&&J.morto>3.2&&!FN&&!temGenteDePe())J.morto=3.2;if(J.caido&&emI()&&CO.host&&nJog()<2){J.caido=0;J.morto=Math.min(J.morto,3.2)}const l=J.lev;if(l){if(J.morto||!(l.o.f&1)||distE(l.o,J)>3.6||!outros().includes(l.o))J.lev=null;else{solta(l.o.x+rnd(-.5,.5),l.o.y+.4,l.o.z+rnd(-.5,.5),['#a5e08c','#ffffff'],1,1,.5,.1,-1);if((l.t-=dt)<=0){J.lev=null;levanta(l.n,temCl('curandeiro')?.7:.4);S.c.levantou=(S.c.levantou||0)+1;SOM.toca('nivel');avisa(`Você levantou ${l.o.nome}`,1);xp(10)}}}
  if(CO.host){for(const e of E)if(e.mk&&(e.mk.t-=dt)<=0)e.mk=null;if(CO.voto&&(CO.voto.t-=dt)<=0)contaVoto(1)}if(votoA&&(votoA.t-=dt)<-4)tiraVoto()}
const combosDaSala=()=>{const l=[...new Set([S.cl,...outros().map(o=>o.cl)].filter(Boolean))],r=[];for(let i=0;i<l.length;i++)for(let k=i+1;k<l.length;k++){const[n,ef]=COMBOS[COMBOK[comboDe(l[i],l[k])]];r.push(`<li><b>${n}</b> <small>${CLASSES[l[i]].n} e ${CLASSES[l[k]].n}</small><br>${COMBOT[ef]}</li>`)}return`<h3>Combos desta sala</h3><p style="font-size:14px">Uma habilidade marca o inimigo por 5 segundos. O golpe de um amigo de outra classe fecha o combo. Tanque, dano e suporte juntos em 20 segundos formam a Tríade: cura e +25% de dano.</p>${r.length?`<ul class="cbs">${r.join('')}</ul>`:'<p style="font-size:14px;color:var(--fraca)">Os combos aparecem quando houver duas classes diferentes na sala.</p>'}`};
// ---------- parte 3: Fendas em grupo
// O grupo inteiro entra e sai junto. O anfitrião controla salas, Soberano e chão; cada um abre o baú e ganha o próprio prêmio.
const DEPE_F=40,emGrupo=()=>souC()||nJog()>1,quemPode=k=>S.nv>=DEFF(k).nv&&!presoF(k)&&!faltaF(k);
function propoeF(k){if(C)return avisa('Não dá para sair durante o Cerco');if(!quemPode(k))return avisa(situF(k));if(souC())paraH({vp:'fenda',k});else propoe(0,meuNome(),'fenda',{povo:k})}
function saiGrupo(){if(FN.fim){if(souC())paraH({vp:'sairf'});else voltaG('fim');return}if(souC())paraH({vp:'sairf'});else propoe(0,meuNome(),'sairf')}
// troca o grupo de mundo. Os blocos que faltavam mandar vão antes, cada lote com a marca do mundo a que pertence
const mundoN=()=>FN?1:0,mandaBl=()=>{const l=CO.bl;CO.bl=[];for(let i=0;i<l.length;i+=1200){const m={bl:l.slice(i,i+1200),w:mundoN()};CO.host?todos(m):paraH(m)}};
function noMundo(w,f){w=w?1:0;if(w===mundoN())return f(0);if(w||!FN)return;const F=FN,W1=W;W=F.W0;FN=null;CO.ap=1;try{f(1)}finally{CO.ap=0;W=W1;FN=F}}
function entraG(k){if(FN||C||NS||J.morto||CO.g.some(g=>g.dentro&&g.J.morto))return geral(()=>avisa('Alguém está caído ou o Cerco começou: a entrada foi cancelada',1));mandaBl();const nv=nvF(k),lv=lvF(k),sem=(S.sem^S.dia*7919)|0;for(const g of CO.g){g.sabe.clear();g.J.x=FX+.5;g.J.y=FCH+1;g.J.z=FZ+.5}todos({fe:[k,sem,nv,lv]});abreFenda(k,sem,nv,lv)}
function voltaG(como){mandaBl();for(const g of CO.g)g.sabe.clear();todos({fv:como});fechaFenda(como)}
function fechaFenda(como){if(!FN)return;J.lev=null;if(J.morto||como==='queda'){J.morto=0;J.caido=0;cartT=0;$('#cartaz').hidden=true}if(como==='queda')return expulsa();if(S.hp<=0)S.hp=vidaMax(S)*.5;saiF1()}
const vidaFenda=e=>{const n=nJog();if(n<2)return;e.max=Math.round(e.max*(1+(e.b.papel?.8:e.b.totem?.4:.15)*(n-1)));e.hp=e.max};
const estF=()=>FN?{s:FN.sala,r:FN.raio||0,a:FN.areia||0,f:FN.fim?1:0,c:FN.chv||0}:null;
function copiaF(q){if(!FN||!q||typeof q!=='object')return;FN.sala=num(q.s,0,6)|0;FN.raio=num(q.r,0,20)||undefined;FN.areia=num(q.a,0,1);if(FN.alas)FN.chv=num(q.c,0,4)|0;if(q.f)FN.fim=1}
// quem ficou para trás quando a arena fecha aparece lá dentro
function juntaArena(){for(const g of CO?.host?CO.g:[])if(g.dentro&&FZ-g.J.z<85)g.ev.push({tp:[FX+.5,FCH+1,FZ-87.5]});if(FZ-J.z<85){J.x=FX+.5;J.y=FCH+1;J.z=FZ-87.5}}
let quedaT=0;function vigiaQueda(dt){if(!CO?.host||!FN||nJog()<2){quedaT=0;return}const todosF=J.morto&&CO.g.every(g=>!g.dentro||!g.P.C.vivo||g.J.morto);quedaT=todosF?quedaT+dt:0;if(quedaT>1.6){quedaT=0;if(emHd())return voltaG('hd');if(emI()){FN.inf.t-=30;todos({lvt:1});levantado(.5);geral(()=>avisa('Todos caíram: 30 segundos a menos',1));return}voltaG('queda')}}
// dias de descanso das Fendas: contam no mundo de cada um
const diasFen=(fen,de,para)=>Object.fromEntries(Object.entries(fen||{}).map(([k,f])=>[k,{v:f.v,d:para-Math.max(0,de-f.d)}]));
