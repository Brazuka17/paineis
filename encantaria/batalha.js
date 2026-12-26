// Regras da batalha. Não sabem nada de tela: tudo que aparece passa por "ui", então dá para simular sem navegador.
const rola=f=>1+Math.floor(Math.random()*f);
const rolaL=(n,f)=>Array.from({length:n},()=>rola(f)),somaL=l=>l.reduce((x,y)=>x+y,0);
const rolaN=(n,f)=>{let s=0;for(let i=0;i<n;i++)s+=rola(f);return s};
const prof=lv=>2+Math.floor(lv/4);
// chefe acompanha quem o desafia: acima do nível 13, atributos e vida crescem mais rápido
const folga=c=>BICHOS[c.id].chefe?Math.max(0,c.lv-13):0;
const at=c=>{const a=BICHOS[c.id].at,f=Math.floor(folga(c)/3);return f?a.map(v=>v+Math.min(2,f)):a},tipo=l=>BICHOS[l.c.id].t;
const vidaBase=c=>Math.round((10+at(c)[3]*2+c.lv*1.9+(c.vi||0)*5)*(BICHOS[c.id].chefe?2.5+Math.min(1,folga(c)*.16)+Math.max(0,folga(c)-18)*.018:1)*(BICHOS[c.id].vm||1)*(c.sb||1)),vidaMax=c=>c.mx||vidaBase(c);
const golpesDe=(id,lv)=>BICHOS[id].g.filter(g=>g[0]<=lv).map(g=>g[1]).slice(-4);
const novo=(id,lv)=>{const nt=Object.keys(NATUREZAS),c={id,lv,xp:0,g:golpesDe(id,lv),da:0,dd:0,vi:0,nt:nt[rola(nt.length)-1],u:rola(2e9)};
  if(BICHOS[id].chefe){c.da=3;c.dd=c.vi=1}else for(let n=6;n<=lv;n+=2){const o=['da','dd','vi'].filter(k=>c[k]<TREINOS[k].max);c[o[rola(o.length)-1]]++}
  if(BICHOS[id].desp)c.pd=2;c.hp=vidaMax(c);return c};
// lendário solto tem mais fôlego do que depois de capturado
const novoLendario=(id,lv)=>{const c=novo(id,lv);c.solto=c.vi;c.vi+=16;c.hp=vidaMax(c);return c};
const curaGarapa=c=>Math.ceil(vidaMax(c)*.8); // 80% da vida cheia
const dadoDef=c=>[0,4,6,8][c.dd||0];
const xpDe=(c,treinador)=>Math.round(c.lv*6*(BICHOS[c.id].chefe?3:treinador?1.5:1));
// Soma XP e devolve o que aconteceu: níveis, golpes aprendidos, treinos ganhos e evolução.
function ganhaXp(c,n){const ev=[];if(c.lv>=NIVEL_MAX)return ev;c.xp+=n;
  while(c.lv<NIVEL_MAX&&c.xp>=xpPara(c.lv)){c.xp-=xpPara(c.lv);const v=vidaMax(c);c.lv++;c.hp+=c.hp>0?vidaMax(c)-v:0;ev.push({t:'nivel',lv:c.lv});
    for(let e;(e=BICHOS[c.id].ev)&&c.lv>=e[1];){const v2=vidaMax(c),de=c.id;c.id=e[0];if(c.hp>0)c.hp+=vidaMax(c)-v2;ev.push({t:'evolui',de,para:c.id})}
    for(const[l,g]of[...BICHOS[c.id].g,...verdadeirosDe(c.id)])if(l<=c.lv&&l>c.lv-1&&!c.g.includes(g))ev.push({t:'golpe',g});
    if(c.lv%2===0)ev.push({t:'treino'})}
  if(c.lv>=NIVEL_MAX)c.xp=0;return ev}
const xpPara=lv=>14+lv*lv;
const MAX_INSP=3;

const lutador=(c,lado)=>({c,lado,cond:{},rec:{},cg:0});
// Despertar: precisa de pedra. dados grandes, sempre acerta e o elemento só ajuda
const temDesp=c=>(c.pd||0)>0&&(ehFinal(c.id)||!!BICHOS[c.id].desp);
const DESP_FUSAO=.65; // cada metade da fusão bate com 65%: juntas, 130% de um Despertar comum
const dadosDesp=l=>[6,8+2*(l.c.da||0)];
const bAtq=(l,g)=>at(l.c)[0]+prof(l.c.lv)+(g?.h||0);
const bEsq=l=>at(l.c)[2]+prof(l.c.lv)-2+(l.aj||0)+(l.cond.casca?4:0)-(l.cond.dominado?4:0)-(l.cond.furia?2:0);
const bBlo=l=>at(l.c)[1]+prof(l.c.lv)+(l.aj||0)+(l.cond.casca?4:0)-(l.cond.dominado?4:0)-(l.cond.furia?2:0);
// a força cresce mais depressa depois do nível 12, para a luta não ficar arrastada quando a vida aumenta
const garra=l=>Math.floor(Math.max(0,l.c.lv-12)*.8);
const danoFixo=l=>at(l.c)[0]+Math.floor(l.c.lv/2)+garra(l);
// chefes dos biomas finais batem mais forte na campanha
const forcaChefe=l=>BICHOS[l.c.id].chefe?(BICHOS[l.c.id].fc||1)+Math.min(.5,Math.max(0,l.c.lv-28)*.025):1;
const cdRes=l=>8+prof(l.c.lv)+at(l.c)[0];
const BLO_OK=1/3,BLO_FALHA=3/4; // parte do dano que passa no bloqueio
// vantagens e desvantagens se cancelam
const sAtq=(a,b,insp)=>Math.sign((insp?1:0)+(a.cond.focado?1:0)+(b.cond.exposto?1:0)-(a.cond.enredado?1:0));
const sEsq=(l,insp)=>Math.sign((insp?1:0)-(l.cond.enredado?1:0));
const roll20=s=>{const a=rola(20),b=rola(20);return{a,b,s,v:s>0?Math.max(a,b):s<0?Math.min(a,b):a}};
// chance de tirar pelo menos n no d20 (1 sempre falha, 20 sempre passa)
const pMin=(n,s=0)=>{const p=(21-Math.max(2,Math.min(20,n)))/20;return s>0?1-(1-p)**2:s<0?p*p:p};
// lendário: um dado a mais no ataque e 1d6 a mais na defesa
const lenda=l=>BICHOS[l.c.id].lenda?1:0;
const dados=(l,g)=>[g.d[0]+(l.cond.furia?1:0)+lenda(l),g.d[1]+2*(l.c.da||0)];
// golpes disponíveis agora: o feitiço da Cuca troca os do dono por outros
// com tudo recarregando, sobra a mordida
const golpesDaVez=l=>{const g=l.cond.enfeiticado&&l.gx?l.gx:l.c.g;return g.every(k=>l.rec[k])?[...g,'mordida']:g};
const BAGUNCA=['espirro','tropeco','mordida','susto','fagulha','jato','rajada','pedrada','cipoada','cantiga','casca','rodopio'];
const mDef=l=>(l.c.dd?(dadoDef(l.c)+1)/2:0)+lenda(l)*3.5;
const danoMedio=(a,b,g)=>{const[n,f]=dados(a,g);return(n*(f+1)/2+fixoDe(a,g))*(g.v?1:efic(g.t,tipo(b)))};
// golpe verdadeiro: só os dados e 1/3 do nível, sem contas de defesa
const fixoDe=(l,g)=>g.v?Math.floor(l.c.lv/3)+garra(l):danoFixo(l);
// chefe é duro na queda: segura parte até do dano verdadeiro
const DURO=.7,duroDe=l=>BICHOS[l.c.id].chefe?DURO:1;
const passa=(a,b,g)=>{if(g.v)return duroDe(b);const e=10.5+sAtq(a,b)*3.3+bAtq(a,g);
  const esq=1-pMin(Math.ceil(e-bEsq(b)-mDef(b)),sEsq(b)),blo=BLO_FALHA-(BLO_FALHA-BLO_OK)*pMin(Math.ceil(e-bBlo(b)-mDef(b)));return Math.min(esq,blo)};
// Captura com PIX: só com menos de 20% da vida (10% nos lendários); quanto menos vida, menor a dificuldade
const limPix=l=>lenda(l)?.1:.2,fracVida=l=>l.c.hp/vidaMax(l.c),daPix=l=>l.c.hp>0&&fracVida(l)<limPix(l)&&!BICHOS[l.c.id].chefe;
const cdPix=l=>Math.max(4,5+BICHOS[l.c.id].cd+Math.round(fracVida(l)/limPix(l)*8)-(l.pix||0)-(['queimando','enredado','exposto'].some(k=>l.cond[k])?2:0));
// melhor defesa para um ataque de total conhecido
const melhorDefesa=(b,tot,crit)=>{if(crit)return'blo';const e=1-pMin(Math.ceil(tot-bEsq(b)-mDef(b)),sEsq(b)),q=BLO_FALHA-(BLO_FALHA-BLO_OK)*pMin(Math.ceil(tot-bBlo(b)-mDef(b)));return e<=q?'esq':'blo'};

function valorGolpe(a,b,k){const g=GOLPES[k],f=a.c.hp/vidaMax(a.c);
  if(g.d){let v=passa(a,b,g)*danoMedio(a,b,g);if(v>=b.c.hp)v*=1.4;if(g.c&&!b.cond[g.c])v+=2.5;if(g.suga&&f<.7)v*=1.3;return v}
  if(g.s==='cura')return f<.5?10:0;
  return a.cond[g.s]||f<.35?0:5}
// Escolhe golpe e alvo juntos. A intenção é decidida no começo da rodada e fica visível.
function decide(a,alvos,esperto=1){
  const l=[];
  for(const k of golpesDaVez(a)){if(a.rec[k])continue;for(const b of GOLPES[k].d?alvos:[a])l.push({k,alvo:b,v:valorGolpe(a,b===a?alvos[0]:b,k)*(1-(1-esperto)*Math.random())*(.75+Math.random()*.5)})}
  if(!l.length)return{k:'mordida',alvo:alvos[0]};
  return l.sort((x,y)=>y.v-x.v)[0];
}

// Consultas sobre a batalha. Servem para quem roda as regras e para o celular que só acompanha (dupla online).
function consultas(B,op){
  B.vivos=s=>B.campo[s].filter(l=>l&&l.c.hp>0&&!l.pego);
  B.reserva=s=>B.times[s].filter(l=>l.c.hp>0&&!l.pego&&!l.dentro&&!B.campo[s].includes(l));
  B.par=l=>B.vivos(l.lado).find(p=>p!==l);
  // afinidade = elementos + natureza + laço (rivais treinam juntos: laço 2)
  B.afin=(a,b)=>{const e=comboDe(tipo(a),tipo(b)).af,n=afNatureza(a.c.nt,b.c.nt),l=a.lado?2:nivelLaco(op.laco?.(a.c,b.c)||0);return{e,n,l,t:e+n+l}};
  // ataque duplo: rodada sim, rodada não
  B.comboPronto=s=>B.rodada-B.ultCombo[s]>=2;
  B.podeCombo=l=>B.comboPronto(l.lado)&&!!B.par(l)&&!B.par(l).agiu&&!B.par(l).cond.dormindo;
  B.podeTrocar=l=>B.trocou!==B.rodada&&!l?.cond.apertado;
  B.podeDesp=l=>temDesp(l.c)&&(l.cg||0)>=CARGA&&B.vivos(1-l.lado).some(v=>!v.cond.submerso);
  // Fusão: uma vez por luta. No 2x2, com o parceiro de campo; no 1x1, com alguém da reserva
  B.parFusao=l=>{const p=B.par(l);return p?[p]:B.reserva(0)};
  B.podeFundir=l=>!!op.fusao&&!op.coop&&!B.fundiu&&!l.lado&&!l.fus&&!l.cond.apertado&&B.parFusao(l).length>0;
  B.nome=l=>BICHOS[l.c.id].n+(l.lado?op.selvagem?' selvagem':' rival':'');
  return B}

// op.coop: dupla online. O 1º do time é do anfitrião (dono 0), o 2º do convidado (dono 1); op.bolsas e op.lends têm a mochila e o item lendário de cada um.
// op.tam: 1 contra criaturas (duelo), 2 contra treinadores (duplas). O resto do time fica na reserva. Cada criatura tem a sua vez, na ordem da iniciativa.
// op: {time, foes, tam, laco(a,b), selvagem, mochila, esperto, ui}. Devolve {fim:'venceu'|'perdeu'|'fugiu', pegos:[criaturas]}
// nome da fusão: começo de um, fim do outro
const semL=n=>n.replace(/ \(.*/,'').split(/[ -]/).sort((a,b)=>b.length-a.length)[0];
function nomeFusao(a,b){const x=semL(a),y=semL(b),V=/[aeiouáéíóúâêôãõAEIOUÁÉÍÓÚ]/;let i=Math.max(2,Math.ceil(x.length*.5)),j=Math.floor(y.length*.45);while(i<x.length&&!V.test(x[i-1]))i++;while(j<y.length-2&&V.test(y[j]))j++;const n=x.slice(0,i)+y.slice(j).toLowerCase();return n[0].toUpperCase()+n.slice(1)}
// espécie criada na hora. Fica fora das listas (álbum, sorteios), mas funciona como qualquer outra
// tudo o que os dois sabem, do mais forte para o mais fraco
// valor médio de um golpe na mão da fusão: dano de verdade, já contando que o comum às vezes erra
const forcaGolpe=(k,c)=>{const g=GOLPES[k];if(!g.d)return-1;const l=lutador(c,0),[n,q]=dados(l,g);return(n*(q+1)/2+fixoDe(l,g))*(g.v?1:.75)*(g.suga?1.12:1)+(g.c?4:0)};
const baseFusao=(a,b)=>({id:criaFusao(a.id,b.id),lv:Math.max(a.lv,b.lv),xp:0,da:Math.max(a.da||0,b.da||0),dd:Math.max(a.dd||0,b.dd||0),vi:0,nt:a.nt,u:0,pd:Math.max(a.pd||0,b.pd||0,2),mx:vidaMax(a)+vidaMax(b),hp:a.hp+b.hp});
const golpesFusao=(a,b)=>[...new Set([...sabe(a),...a.g,...sabe(b),...b.g])].filter(k=>Object.hasOwn(GOLPES,k)).map(k=>[k,forcaGolpe(k,baseFusao(a,b))]).sort((x,y)=>y[1]-x[1]).map(q=>q[0]);
// pelo menos um ataque que não recarrega, para nunca ficar sem o que fazer
const serveFusao=(g,tds)=>Array.isArray(g)&&g.length>0&&g.length<=4&&new Set(g).size===g.length&&g.every(k=>tds.includes(k))&&g.some(k=>GOLPES[k].d&&!GOLPES[k].r);
const melhoresFusao=tds=>{const s=tds.find(k=>GOLPES[k].d&&!GOLPES[k].r),r=tds.filter(k=>k!==s).slice(0,s?3:4);return[...r,...(s?[s]:[])]};
// o corpo da fusão: soma as vidas e fica com o melhor de cada um
function corpoFusao(a,b,g){const tds=golpesFusao(a,b);return{...baseFusao(a,b),g:serveFusao(g,tds)?[...g]:melhoresFusao(tds)}}
function criaFusao(a,b){const id=`fus_${a}_${b}`;if(!BICHOS[id]){const A=BICHOS[a],Z=BICHOS[b];Object.defineProperty(BICHOS,id,{value:{n:nomeFusao(A.n,Z.n),t:A.t,at:A.at.map((v,i)=>Math.max(v,Z.at[i])+3),cd:99,fase:3,linha:[id],fus:[a,b],g:[],x:'Dois corações, um passo só.'},enumerable:false})}return id}
async function batalha(op){
  const{time,foes,ui}=op,meus=time.map(c=>lutador(c,0)),deles=foes.map(c=>lutador(c,1)),dif=op.dif||DIFICULDADES.dificil;
  for(const l of meus)l.aj=dif.def;for(const l of deles)l.pix=dif.pix;
  if(op.coop)meus.forEach((l,i)=>l.dono=i);
  const TAM=op.tam||1,B={op,juntos:new Map(),times:[meus,deles],campo:[meus.filter(l=>l.c.hp>0).slice(0,TAM),deles.slice(0,TAM)],insp:[op.insp||1,op.selvagem?0:1],leve:!!op.aula,pequi:[0,0],ultGolpe:[null,null],rodada:0,parts:new Set(),pegos:[],ordem:[]};
  for(const l of B.campo[0])B.parts.add(l.c);
  B.ultCombo=[-9,-9];consultas(B,op);const nome=B.nome;
  const junta=(a,b,n)=>{if(a.lado||op.coop)return;const k=[a.c.u,b.c.u].sort((x,y)=>x-y).join('-');B.juntos.set(k,(B.juntos.get(k)||0)+n)};
  const inspira=async(l,m)=>{if(l.lado&&op.selvagem)return;if(B.insp[l.lado]<MAX_INSP){B.insp[l.lado]++;await ui.insp(B,l.lado,m)}};
  const gasta=async(l,n)=>{B.insp[l.lado]-=n;await ui.insp(B,l.lado)};
  // com o golpe leve ligado, nada seu derruba a criatura selvagem: nem fogo, nem contra-ataque
  const fere=async(l,n,o)=>{if(op.selvagem&&l.lado&&B.leve)n=Math.min(n,l.c.hp-1);
    // Semente de Pequi: segura o primeiro golpe fatal da luta
    if(n>=l.c.hp&&temItem(l,'pequi')&&!B.pequi[l.dono||0]){B.pequi[l.dono||0]=1;n=l.c.hp-1;await ui.diz(`A Semente de Pequi segura ${nome(l)} de pé!`,B);if(n<=0)return}
    if(n<=0){await ui.semDano?.(B,l);return}l.c.hp=Math.max(0,l.c.hp-n);await ui.dano(B,l,n,o)};
  const cura=async(l,n)=>{if(l.cond.dominado)n=Math.ceil(n/2);n=Math.min(vidaMax(l.c)-l.c.hp,n);if(n>0&&l.c.hp>0){l.c.hp+=n;await ui.cura(B,l,n)}};
  const firme=l=>temItem(l,'poncho')||!!BICHOS[l.c.id].vigia; // Poncho e Quero-quero: nada de exposto, e a carga já vem pela metade
  // encantado: metade do dano volta como cura para quem encantou
  const devolve=async(a,b,n)=>{if(a.cond.encantado&&BICHOS[b.c.id].encanta&&b.c.hp>0){await ui.diz(`${nome(a)} está sob encanto!`,B);await cura(b,Math.ceil(n/2))}};
  const poe=async(l,c,n)=>{if(c==='exposto'&&firme(l))return;l.cond[c]=n;await ui.cond(B,l,c)};

  // item lendário equipado por quem controla a criatura
  // Palácio das Regras: nos dados de 20, quanto menor, melhor. v é o valor que conta, face é o que se vê
  const dado20=q=>{const r=roll20(q);return op.inverte?{...r,a:21-r.a,b:21-r.b,face:21-r.v}:r};
  const dmDe=l=>(l.lado?(op.forca||1)*dif.rec*(op.coop?1:forcaChefe(l))*(op.cordel?.rec||1):dif.dano*(op.cordel?.dano||1))*(l.cond.cambio?.7:1)*(l.cond.dobrado?1.4:1);
  const temItem=(l,k)=>!l.lado&&[].concat((op.coop?op.lends[l.dono]:op.lendario)||[]).includes(k);
  const iniDe=l=>rola(20)+at(l.c)[2]+(temItem(l,'berrante')?30:0);
  async function furia(b){
    if(b.c.hp>0&&BICHOS[b.c.id].chefe&&!b.cond.furia&&b.c.hp<vidaMax(b.c)/2){
      b.cond={};b.rec={};await poe(b,'furia',99);await ui.diz(`${nome(b)} entrou em fúria! Bate mais forte, mas abriu a guarda.`,B)}
  }
  // depois de emergir, o tremor também machuca quem está na reserva, sem derrubar ninguém
  async function tremeReserva(a){for(const l of B.reserva(1-a.lado)){const n=Math.min(l.c.hp-1,rola(8)+Math.floor(a.c.lv/5));if(n>0){l.c.hp-=n;await ui.diz(`O chão treme: ${BICHOS[l.c.id].n} perde ${n} de vida na reserva.`,B)}}}
  // Cachimbo da Paz: 1d4 a cada acerto
  async function cachimbo(a,b){if(a.lado||!temItem(a,'maraca')||b.c.hp<=0||b.cond.dormindo)return;
    const v=rola(4);await ui.rola(B,{papel:'lend',l:b,de:a,v,ok:v===4});await ui.limpa(B);
    if(v===4){await poe(b,'dormindo',1);b.plano=null;await ui.diz(`A fumaça do cachimbo envolve ${nome(b)}, que pega no sono!`,B)}}
  // Efeito do golpe: o alvo ainda pode resistir com d20
  async function aflige(a,b,c){if(!c||b.c.hp<=0||b.cond[c]||c==='dormindo'&&b.acordou>=B.rodada-1)return;
    const t=rola(20)+at(b.c)[4]+prof(b.c.lv),cd=cdRes(a)+(temItem(a,'caldeirao')?3:0);
    if(t<cd){await poe(b,c,(c==='exposto'?2:3)+(temItem(a,'caldeirao')?1:0));if(c==='dormindo')b.plano=null;await ui.diz(`${nome(b)} ficou ${COND[c].n.toLowerCase()}: ${COND[c].txt}.`,B)}}
  async function verdadeiro(a,b,g,leve){
    const[n,f]=dados(a,g),ds=rolaL(n,f),fx=fixoDe(a,g),dm=dmDe(a);let dn=Math.max(1,Math.floor((somaL(ds)+fx)*dm*duroDe(b)));
    if(leve)dn=Math.min(Math.max(1,Math.floor(dn/2)),b.c.hp-1);
    await ui.verdadeiro?.(B,a,b,g);
    await ui.rola(B,{papel:'dano',verd:1,l:b,ds,fx,faces:`${n}d${f}`,x:1,passou:1,duro:duroDe(b),leve:leve&&!a.lado,dm,tot:dn});await ui.limpa(B);
    await ui.efeito(B,a,b,g,true);await fere(b,dn,{x:1,g,verd:g.v,txt:`${n}d${f}+${fx}`});await devolve(a,b,dn);
    if(g.suga)await cura(a,Math.ceil(dn/2));
    await furia(b);await cachimbo(a,b);await aflige(a,b,g.c)}
  // Despertar: em quem estiver em campo. Sozinho contra um só, dobra. Nunca derruba os seus de uma vez
  // Fusão: são dois Despertares em seguida, o da cabeça e depois o do corpo, cada um com a cena e o elemento do seu monstro
  async function desperta(a){a.cg=0;const dupla=a.fus?a.fus.map(l=>l.c.id):null;
    for(const[i,id]of(dupla||[a.c.id]).entries()){if(a.c.hp<=0)return;const todos=B.vivos(1-a.lado),vs=todos.filter(v=>!v.cond.submerso);
      if(!vs.length){if(i)await ui.diz?.(`${BICHOS[id].n} despertou, mas não sobrou ninguém para ver!`,B);return}
      await umDespertar(a,id,vs,todos.length===1,dupla?DESP_FUSAO:1,dupla?i+1:0)}}
  async function umDespertar(a,id,vs,so,parte,ord){
    const t=BICHOS[id].desp||BICHOS[id].t,g={n:BICHOS[id].n,t,v:4},q=QUALI[a.c.pd]||QUALI[1],dm=dmDe(a);
    await ui.despertar?.(B,a,vs,id,ord);
    const[n,f]=dadosDesp(a),ds=rolaL(n,f),fx=danoFixo(a);let tot=0;
    for(const v of vs){const x=Math.max(1,efic(t,tipo(v))),du=duroDe(v);let dn=Math.max(1,Math.floor((somaL(ds)+fx)*x*q.x*(so?2:1)*dm*du*parte));if(a.lado)dn=Math.min(dn,Math.ceil(vidaMax(v.c)*.7));
      await ui.rola(B,{papel:'dano',desp:1,verd:1,t,l:v,ds,fx,faces:`${n}d${f}`,x,passou:1,duro:du,so,q:q.x,dm,parte,tot:dn});await ui.limpa(B);tot+=Math.min(dn,v.c.hp);
      await fere(v,dn,{x,g,verd:4,desp:1,txt:`${n}d${f}+${fx}${so?', em dobro':''}`});await devolve(a,v,dn);await furia(v);await aflige(a,v,EF_DESP[t])}
    if(t==='mata'&&a.c.hp>0)await cura(a,Math.ceil(tot*.25))}
  // Ataque: d20 + ataque. O defensor vê o total e escolhe esquivar (tudo ou nada) ou bloquear (sempre reduz).
  async function usa(a,b,k,{insp,par,leve}={}){
    // Macaquice: repete o último golpe do outro lado
    const pedido=k;if(k==='copia'){const u=B.ultGolpe[1-a.lado];k=u&&GOLPES[u].d&&!GOLPES[u].v?u:'cipoada'}else if(k&&!par)B.ultGolpe[a.lado]=k;
    const cb=par&&comboDe(tipo(a),tipo(par)),g=cb?{n:cb.n,t:tipo(a),d:[1,8],h:2}:GOLPES[k];
    let ql=2;
    if(cb){B.ultCombo[a.lado]=B.rodada;par.agiu=true;if(insp)await gasta(a,1);await ui.combo(B,a,par,cb);
      const af=B.afin(a,par),q=dado20(insp?1:0);ql=qualidade(q.v,af.t);
      await ui.rola(B,{papel:'syn',l:a,par,r:q,m:af.t,tot:q.v+af.t,ql,crit:ql===3});await ui.limpa(B);
      await ui.diz(`${QUALIDADE[ql].n.replace('!','')}: ${QUALIDADE[ql].txt}.`,B);
      junta(a,par,ql===3?2:ql===2?1:0);
      if(ql===0)await poe(par,'exposto',2);if(ql===3)await inspira(a,'Sintonia perfeita')}
    else await ui.diz(g.d?`${nome(a)} usa ${g.n} em ${nome(b)}!`:`${nome(a)} usa ${g.n}!`,B);
    if(insp&&!cb)await gasta(a,1);
    if(g.r)a.rec[pedido]=1;
    // Pacote Fiscal Furado: às vezes o dinheiro vaza antes de chegar
    if(g.furado&&Math.random()<g.furado){await ui.diz('O pacote furou no caminho! O dinheiro vazou todo em cima dele mesmo.',B);await fere(a,Math.ceil(vidaMax(a.c)*.04),{x:1,msg:'O próprio pacote tira # de vida de @.'});return furia(a)}
    if(g.d&&b.cond.submerso){await ui.diz(`${nome(b)} está debaixo da terra. O golpe passa no vazio!`,B);return}
    if(!g.d){
      await ui.efeito(B,a,a,g);
      if(g.s==='cura'){const n=rolaN(1,8)+a.c.lv;await cura(a,n);const p=B.par(a);if(p)await cura(p,Math.ceil(n/2))}
      else await poe(a,g.s,g.s==='focado'?3:2);
      return;
    }
    if(g.v)return verdadeiro(a,b,g,leve);
    const r=dado20(sAtq(a,b,insp&&!cb)),m=bAtq(a,g),tot=r.v+m,crit=r.v>=Math.min(g.cr||20,temItem(a,'chapeu')?19:20);
    await ui.rola(B,{papel:'atq',l:a,alvoL:b,r,m,tot,crit,falha:r.v===1});
    if(r.v===1){await ui.erra(B,a,b,g);await ui.diz(`1 natural! ${nome(a)} tropeçou e ficou exposto.`,B);await poe(a,'exposto',2);await inspira(a,'O azar inspira');return ui.limpa(B)}
    const soBloq=crit||!!cb;
    const df=b.lado?{m:melhorDefesa(b,tot,soBloq),insp:B.insp[1]===1&&Math.random()<.25}:await ui.defende(B,{a,b,g,tot,crit,soBloq,cb});
    if(df.insp)await gasta(b,1);
    const esq=df.m==='esq',q=dado20(esq?sEsq(b,df.insp):df.insp?1:0),dm=esq?bEsq(b):bBlo(b),ex=(b.c.dd?rola(dadoDef(b.c)):0)+(lenda(b)?rola(6):0),dt=q.v+dm+ex,ok=q.v===20||(q.v!==1&&dt>=tot);
    await ui.rola(B,{papel:'def',l:b,r:q,m:dm,ex,exd:dadoDef(b.c),tot:dt,alvo:tot,ok,crit:q.v===20,modo:df.m});
    let passou=1,cuida=false,brota=false,danca=false;
    if(ok){passou=esq?0:BLO_OK;await inspira(b,esq?'Boa esquiva':'Bom bloqueio');cuida=temItem(b,'muiraquita');brota=esq&&!!BICHOS[b.c.id].brota;danca=esq&&!!BICHOS[b.c.id].danca}else if(!esq)passou=BLO_FALHA;
    if(crit){await inspira(a,'Crítico');if(temItem(a,'chapeu')&&temDesp(a.c))a.cg=Math.min(CARGA,(a.cg||0)+1)}
    await ui.limpa(B);
    if(!passou)await ui.erra(B,a,b,g);
    else{
      const[n,f]=dados(a,g),qd=crit?n*2:n;
      let x=efic(g.t,tipo(b)),ds=rolaL(qd,f),fx=danoFixo(a),faces=`${qd}d${f}`,txt=`${qd}d${f}+${danoFixo(a)}`;
      if(cb&&ql){x=Math.max(x,efic(tipo(par),tipo(b)));const[p,q]=cb.d,v=[0,0,1,1][ql];const mais=[...rolaL(1,8+2*(par.c.da||0)),...rolaL(p*v,q)];ds=[...ds,...mais];fx+=danoFixo(par);faces=`${ds.length} dados`;txt=v?`dupla + ${p*v}d${q}`:'dupla'}
      const bruto=somaL(ds)+fx,cp=cb&&ql===3?2:1; // combo perfeito: dano em dobro
      let dn=Math.max(1,Math.floor(bruto*x*passou*cp*(dmDe(a))));
      if(leve)dn=Math.min(Math.max(1,Math.floor(dn/2)),b.c.hp-1); // golpe leve nunca derruba
      // terceira rolagem: quanto de vida o golpe tira
      await ui.rola(B,{papel:'dano',l:b,ds,fx,faces,x,passou,crit,cp,leve:leve&&!a.lado,dm:dmDe(a),tot:dn});await ui.limpa(B);
      if(crit)await ui.critico?.(B,a,b,g);
      await ui.efeito(B,a,b,g,crit||!!(cb&&ql),ql?par:null);
      await fere(b,dn,{x,crit,g,txt,bloq:!esq&&ok});await devolve(a,b,dn);
      if(g.suga||(cb?.suga&&ql>1))await cura(a,Math.ceil(dn/2));
      if(g.volta){await fere(a,Math.ceil(dn*g.volta),{x:1,msg:'A dívida estoura dos dois lados: # de dano em @.'});await furia(a)}
      await furia(b);
      await cachimbo(a,b);
    }
    if(cb){if(ql>1){
      if(b.c.hp>0)for(const c of cb.alvo||[])await poe(b,c,(c==='exposto'?2:3)+(temItem(a,'caldeirao')?1:0));
      if(cb.eu)for(const l of[a,par])await poe(l,cb.eu,cb.eu==='focado'?3:2);
      if(cb.cura)for(const l of[a,par])await cura(l,rolaN(...cb.cura)+l.c.lv);
    }}else if(passou&&!ok)await aflige(a,b,g.c);
    if(danca&&b.c.hp>0)await poe(b,'focado',2);
    if(brota&&b.c.hp>0)for(const l of[b,B.par(b)])if(l)await cura(l,rola(8)+Math.floor(b.c.lv/10));
    if(cuida&&b.c.hp>0)await cura(b,rola(6)+Math.floor(b.c.lv/4));
    // 20 natural na defesa: contra-ataque imediato
    if(q.v===20&&b.c.hp>0){await ui.diz(`20 natural na defesa! ${nome(b)} contra-ataca.`,B);
      await ui.efeito(B,b,a,{t:tipo(b)});await fere(a,Math.max(1,Math.round((rola(8)+danoFixo(b))*(dmDe(b)))),{x:1,g:{t:tipo(b)}});await furia(a)}
  }
  async function entra(s,i,l){const v=B.campo[s][i];if(v&&v.c.hp>0&&!v.pego)await ui.sai(B,v);B.campo[s][i]=l;l.cond={};l.agiu=true;l.ini=iniDe(l);if(!s)B.parts.add(l.c);await ui.entra(B,l,i)}
  // tira os caídos, chama reservas e diz se acabou
  async function quedas(){
    for(const s of[1,0])for(let i=0;i<2;i++){const l=B.campo[s][i];if(!l||(l.c.hp>0&&!l.pego))continue;
      if(!l.pego){await ui.cai(B,l);if(s)await ui.xp?.(B,l.c)}
      B.campo[s][i]=null;l.plano=null}
    for(const n of B.times[0])if(n.fus&&n.ft<90&&n.c.hp<=0&&n.fus[0].dentro)await separa(n);
    if(op.ate&&B.times[1][0].c.hp<=vidaMax(B.times[1][0].c)*op.ate)return'venceu';
    if(!B.vivos(1).length&&!B.reserva(1).length)return'venceu';
    if(!B.vivos(0).length&&!B.reserva(0).length)return'perdeu';
    for(const s of[1,0])for(let i=0;i<2;i++)if(!B.campo[s][i]&&i<B.tam[s]){const r=B.reserva(s);if(r.length)await entra(s,i,s?r[0]:r.length===1?r[0]:r[await ui.reserva(B,r)])}
    return null;
  }
  for(const l of[...meus,...deles])if(temDesp(l.c)&&firme(l))l.cg=CARGA/2;
  if(op.cordel?.carga)for(const l of meus)if(temDesp(l.c))l.cg=Math.min(CARGA,(l.cg||0)+op.cordel.carga);if(op.cordel?.insp)B.insp[0]=Math.min(MAX_INSP,B.insp[0]+op.cordel.insp);
  B.tam=[Math.min(TAM,meus.length),B.campo[1].length];
  await ui.comeca(B);
  for(const s of[0,1])for(const l of B.campo[s])l.ini=iniDe(l);
  if(B.campo[0].some(l=>temItem(l,'berrante')))B.insp[0]=Math.max(2,B.insp[0]);
  const ordena=()=>B.ordem=[...B.vivos(0),...B.vivos(1)].sort((x,y)=>y.ini-x.ini||x.lado-y.lado);
  ordena();await ui.inic(B);
  // Medalha do Aventureiro: 1d2 no começo da luta. 2 tira metade da vida de todos os rivais; 1 tira 10%
  if(op.medalha&&!op.coop&&!op.aula&&await ui.medalha?.(B)){const v=rola(2);await ui.medalhaRola?.(B,v);for(const l of B.times[1]){const n=Math.min(l.c.hp-1,Math.ceil(vidaMax(l.c)*(1-(op.ate||0))*(v===2?.5:.1)));if(n<=0)continue;if(B.campo[1].includes(l)){await fere(l,n,{x:1,msg:'A Medalha tira # de vida de @.'});await furia(l)}else l.c.hp-=n}}
  const planeja=()=>{for(const f of B.vivos(1)){const al=B.vivos(0);if(f.cond.dormindo){f.plano=null;continue}
    // Acordão: com menos de 80% da vida, alterna um ataque dele e um de aliado. Nos dele, reveza golpe enorme e golpe comum
    if(BICHOS[f.c.id].economia){const e=B.eco||={ali:0,seu:0,vez:0};if(f.c.hp<vidaMax(f.c)*.8&&e.vez){e.vez=0;f.plano={k:ALIADOS[ACORDAO.aliados[((op.eco||0)+e.ali++)%3]].g,alvo:al[0]};continue}
      e.vez=1;if(!B.podeDesp(f)&&e.seu++%2){f.plano={k:ACORDAO.grandes[((op.eco||0)+(e.seu>>1)-1)%4],alvo:al[0]};continue}}
    if(B.podeDesp(f)&&!f.cond.submerso){f.plano={k:'despertar',alvo:al[0]};continue}
    if(f.cond.submerso){f.plano={k:'erupcao',alvo:al[0]};continue}
    if(BICHOS[f.c.id].enfeitica&&B.rodada%4===2){f.plano={k:'feitico',alvo:f};continue}
    if(BICHOS[f.c.id].encanta&&B.rodada%4===2){f.plano={k:'encanto',alvo:al[Math.random()*al.length|0]};continue}
    if(BICHOS[f.c.id].mergulha&&B.rodada%4===3){f.plano={k:'mergulho',alvo:f};continue}
    f.plano=decide(f,al,Math.max(.1,(op.esperto??1)-dif.burro))}
    // dupla rival com inspiração prepara combo no primeiro a agir
    const f=B.ordem.find(l=>l.lado);if(f&&!f.cond.dormindo&&!B.par(f)?.cond.dormindo&&f.plano?.k!=='despertar'&&B.par(f)?.plano?.k!=='despertar'&&B.podeCombo(f)&&B.afin(f,B.par(f)).t>=2&&Math.random()<.75){const p=B.par(f);f.plano={combo:p,alvo:B.vivos(0).includes(f.plano.alvo)?f.plano.alvo:B.vivos(0)[0]};p.plano={junto:f,alvo:f.plano.alvo}}};
  // junta os dois num só: soma as vidas, fica com o melhor de cada um e já chega carregado
  // os golpes são os que o jogador escolheu entre todos os que os dois sabem; sem escolha, os mais fortes
  const funde=async(l,p,sempre,g)=>{B.fundiu=1;g=g||(sempre?await ui.golpesFusao?.(B,l,p):null);const c=corpoFusao(l.c,p.c,g);
    const n=lutador(c,0),i=B.campo[0].indexOf(l),j=B.campo[0].indexOf(p);n.fus=[l,p];n.ft=sempre?99:3;n.cg=CARGA;n.aj=dif.def;n.ini=l.ini;n.agiu=true;l.dentro=p.dentro=1;n.vaga=[i,j];B.tamA=B.tam[0];B.times[0].push(n);B.campo[0]=[n];B.tam[0]=1;
    for(const f of B.vivos(1))if(f.plano&&(f.plano.alvo===l||f.plano.alvo===p))f.plano.alvo=n;B.parts.add(l.c);B.parts.add(p.c);B.mira=B.vivos(1)[0];await ui.fundir?.(B,n,l,p);return n};
  // separa: cada um leva a sua parte da vida. Se a fusão caiu, os dois voltam por um fio
  const separa=async n=>{const[l,p]=n.fus,q=n.c.hp>0?Math.min(1,n.c.hp/n.c.mx):0;for(const z of[l,p]){z.c.hp=Math.max(1,Math.round(vidaMax(z.c)*(q||.12)));z.dentro=0;z.cond={};z.agiu=true;z.ini=n.ini;z.cg=0}
    B.times[0]=B.times[0].filter(z=>z!==n);B.tam[0]=B.tamA;const[i,j]=n.vaga;B.campo[0]=[];B.campo[0][Math.max(0,i)]=l;if(j>=0)B.campo[0][j]=p;for(const f of B.vivos(1))if(f.plano?.alvo===n)f.plano.alvo=l;ordena();await ui.separar?.(B,n,l,p,!q)};
  // Endividado: atacar custa vida, mas a conta nunca derruba
  const cobra=async l=>{const n=Math.min(l.c.hp-1,Math.ceil(vidaMax(l.c)*.07));if(l.cond.juros&&n>0)await fere(l,n,{x:1,msg:'Os juros cobram # de vida de @.'})};
  const acao=async l=>{
    const a=await ui.escolhe(B,l);if(['golpe','combo','despertar'].includes(a.t))l.pagou=1;
    if(a.t==='golpe')B.leve=!!a.leve;
    if(a.t==='golpe')await usa(l,a.alvo,a.k,{insp:a.insp,leve:a.leve&&op.selvagem});
    if(a.t==='despertar'&&B.podeDesp(l)){B.leve=!!a.leve;await desperta(l)}
    if(a.t==='fusao'&&B.podeFundir(l)&&B.parFusao(l).includes(a.p)){const n=await funde(l,a.p,false,a.g);await ui.vez(B,n);return acao(n)}
    if(a.t==='combo')await usa(l,a.alvo,null,{par:B.par(l),insp:a.insp});
    if(a.t==='troca'){const i=B.campo[0].indexOf(l),ini=l.ini;await entra(0,i,a.l);a.l.ini=ini;B.trocou=B.rodada;
      // troca rápida: uma por rodada, e quem entra já age
      for(const f of B.vivos(1))if(f.plano?.alvo===l)f.plano.alvo=a.l;
      await ui.vez(B,a.l);return acao(a.l)}
    if(a.t==='item'){(op.coop?op.bolsas[l.dono]:op.mochila)[a.k]--;
      if(a.k==='garapa')await cura(a.l,curaGarapa(a.l.c));
      if(a.k==='guarana'){for(const c of['queimando','enredado','exposto','apertado','encantado','cambio','inflacao','juros','dominado'])delete a.l.cond[c];await inspira(l,'Guaraná')}
      if(a.k==='rapadura'){a.l.c.hp=Math.ceil(vidaMax(a.l.c)/2);a.l.cond={};await ui.cura(B,a.l,a.l.c.hp)}}
    if(a.t==='pix'){
      op.mochila.pix--;
      if(a.insp)await gasta(l,1);
      const f=a.alvo;await ui.encanta(B,l,f);const r=dado20(a.insp?1:0),cd=cdPix(f),m=prof(l.c.lv),ok=!!op.aula||r.v===20||(r.v!==1&&r.v+m>=cd); // na aula o PIX sempre passa
      await ui.rola(B,{papel:'pix',l,r,m,tot:r.v+m,alvo:cd,ok,crit:r.v===20});await ui.limpa(B);
      if(ok){f.pego=true;B.pegos.push(f.c);await ui.encantou(B,f)}else{await ui.recusou?.(B,f);await ui.diz(`PIX recusado! ${nome(f)} escapou da moeda.`,B)}}
    if(a.t==='fuga'&&op.coop)return'fugiu';
    if(a.t==='fuga'){const r=dado20(0),m=at(l.c)[2],cd=9+Math.max(...B.vivos(1).map(f=>at(f.c)[2])),ok=r.v+m>=cd;
      await ui.rola(B,{papel:'fuga',l,r,m,tot:r.v+m,alvo:cd,ok});await ui.limpa(B);if(ok)return'fugiu';await ui.diz('Não deu para fugir!',B)}
    return null};
  const vs0=()=>B.vivos(0)[0];
  // Acordão: golpe enorme em todo mundo, com um prejuízo que dura 3 rodadas. Nunca derruba sozinho quem está inteiro
  const bateTodos=async(f,k,lim)=>{const g=GOLPES[k],[n,q]=g.gr,ds=rolaL(n+(f.cond.furia?1:0),q),fx=danoFixo(f),vs=B.vivos(0);
    for(const v of vs){const dn=Math.max(1,Math.min(Math.ceil(vidaMax(v.c)*lim),Math.floor((somaL(ds)+fx)*dmDe(f)*.8)));await ui.rola(B,{papel:'dano',verd:1,t:'nenhum',l:v,ds,fx,faces:`${ds.length}d${q}`,x:1,passou:1,duro:1,dm:1,tot:dn});await ui.limpa(B);await fere(v,dn,{x:1,g:{t:'nenhum',n:g.n},verd:2,txt:`${ds.length}d${q}+${fx}`})}return vs.filter(v=>v.c.hp>0)};
  const grande=async(f,k)=>{const g=GOLPES[k];await ui.diz(`${nome(f)}: ${g.diz}`,B);await ui.grande?.(B,f,k);const vs=await bateTodos(f,k,.5);for(const v of vs){v.infl=0;await poe(v,g.s,3);await ui.diz(`${nome(v)} ficou ${COND[g.s].n.toLowerCase()}: ${COND[g.s].txt}. Guaraná resolve.`,B)}};
  // o aliado entra na arena, dá um golpe só e vai embora
  const chamaAliado=async(f,id)=>{const A=ALIADOS[id];await ui.diz(`${nome(f)}: ${A.socorro}`,B);await ui.aliado?.(B,f,id);await ui.diz(`${A.n}: ${A.diz}`,B);await ui.aliadoBate?.(B,f,id);
    if(id==='imposto'){let t=0;for(const v of B.vivos(0)){const n=Math.min(v.c.hp-1,Math.ceil(vidaMax(v.c)*.18));if(n>0){t+=n;await fere(v,n,{x:1,msg:'Novos impostos: @ paga # de vida.'})}}await ui.aliadoSai?.(B,id);await cura(f,t)}
    else{await bateTodos(f,A.g,.38);await ui.aliadoSai?.(B,id);if(id==='toga'){for(const c of['queimando','enredado','exposto','apertado','dormindo'])delete f.cond[c];await poe(f,'casca',3);await ui.diz(`Nada pega em ${nome(f)}: ele ficou protegido e sem nenhuma condição.`,B)}else{await poe(f,'dobrado',3);await ui.diz(`${nome(f)} dobrou o próprio salário, e a força também!`,B)}}};
  const vezDele=async f=>{const p=f.plano;f.plano=null;if(!p||p.junto)return;
    if(p.k==='feitico'){await ui.diz(`${nome(f)} mexe o caldeirão: Troca-Feitiço!`,B);await ui.efeito(B,f,f,GOLPES.feitico);
      for(const v of B.vivos(0)){const q=[...BAGUNCA].sort(()=>Math.random()-.5).slice(0,4);if(!q.some(k=>GOLPES[k].d))q[0]='espirro';v.gx=q;await poe(v,'enfeiticado',3);await ui.diz(`Os golpes de ${nome(v)} viraram outra coisa!`,B)}return}
    if(p.k==='encanto'){const v=B.vivos(0).includes(p.alvo)?p.alvo:B.vivos(0)[0];await ui.diz(`${nome(f)} canta, e a pedra na testa brilha.`,B);await ui.efeito(B,f,v,GOLPES.encanto);await poe(v,'encantado',3);return ui.diz(`${nome(v)} ficou encantado! Metade do dano que ele causar vai curar ${nome(f)}. Troque, use Guaraná ou espere passar.`,B)}
    if(p.k==='despertar')return B.podeDesp(f)?desperta(f):usa(f,vs0(),decide(f,B.vivos(0),1).k);
    if(p.k==='mergulho')return usa(f,f,'mergulho');
    if(p.k==='erupcao'){delete f.cond.submerso;await ui.cond(B,f);await ui.diz(`${nome(f)} rompe o chão!`,B);for(const v of B.vivos(0))if(f.c.hp>0)await usa(f,v,'erupcao');return tremeReserva(f)}
    if(GOLPES[p.k]?.al)return chamaAliado(f,GOLPES[p.k].al);
    if(GOLPES[p.k]?.gr)return grande(f,p.k);
    let alvo=p.alvo;const vs=B.vivos(0);if(!vs.includes(alvo))alvo=vs[0];
    if(p.combo){if(B.par(f)===p.combo&&B.podeCombo(f)){p.combo.plano=null;return usa(f,alvo,null,{par:p.combo})}const d=decide(f,vs,1);return usa(f,GOLPES[d.k].d?d.alvo:f,d.k)}
    return usa(f,GOLPES[p.k].d?alvo:f,p.k,{insp:B.insp[1]===3&&!!GOLPES[p.k].d})};
  // terminou ainda em fusão: cada um fica com a sua parte da vida
  const fimDe=fim=>{for(const n of B.times[0])if(n.fus&&n.fus[0].dentro){const q=n.c.hp/n.c.mx;for(const z of n.fus){z.c.hp=n.c.hp>0?Math.max(1,Math.round(vidaMax(z.c)*q)):0;z.dentro=0}}return{fim,pegos:B.pegos,B}};
  if(op.fundido){const l=B.campo[0][0],p=B.campo[0][1]||B.reserva(0)[0];if(p)await funde(l,p,true)}
  for(;;){
    B.rodada++;if(B.rodada>200)return fimDe('perdeu');
    for(const s of[0,1])for(const l of B.vivos(s)){l.agiu=false;if(temDesp(l.c))l.cg=Math.min(CARGA,(l.cg||0)+1)}
    ordena();planeja();if(B.rodada===1&&B.vivos(0).length>1)junta(...B.vivos(0),1);
    for(const l of B.ordem){
      if(l.agiu||l.c.hp<=0||l.pego||!B.campo[l.lado].includes(l))continue;
      l.agiu=true;await ui.vez(B,l);
      if(l.cond.dormindo){delete l.cond.dormindo;l.acordou=B.rodada;l.plano=null;await ui.diz(`${nome(l)} dorme e perde a vez.`,B);await ui.cond(B,l);continue}
      if(l.lado)await vezDele(l);else{l.pagou=0;if(await acao(l))return fimDe('fugiu');for(const z of B.vivos(0))if(z.pagou||z===l&&l.pagou){z.pagou=0;await cobra(z)}}
      let fim=await quedas();if(fim)return fimDe(fim);
    }
    for(const l of[...B.vivos(0),...B.vivos(1)]){
      if(l.cond.apertado&&l.c.hp>0){await fere(l,rola(4)+Math.floor(l.c.lv/3),{x:1,aperto:1});await furia(l)}
      if(l.cond.inflacao&&l.c.hp>0){l.infl=(l.infl||0)+1;await fere(l,Math.ceil(vidaMax(l.c)*.035*l.infl),{x:1,msg:'A inflação come # de vida de @. E vai piorar.'});await furia(l)}
      if(l.cond.queimando&&l.c.hp>0){await fere(l,rola(4)+Math.floor(l.c.lv/3),{x:1,fogo:1});await furia(l)}
      for(const k in l.rec)if(rola(6)>=5){delete l.rec[k];if(!l.lado&&l.c.hp>0)await ui.diz(`${BICHOS[l.c.id].n}: ${GOLPES[k].n} recarregou!`,B)}
      for(const k in l.cond)if(k!=='dormindo'&&--l.cond[k]<=0)delete l.cond[k];
    }
    // o Barão mantém o campo em chamas: só quem é de Fogo não sente
    if(B.vivos(1).some(f=>BICHOS[f.c.id].campo))for(const l of B.vivos(0))if(tipo(l)!=='fogo')await fere(l,rola(4)+Math.floor(l.c.lv/9),{x:1,campo:1});
    for(const l of B.vivos(0))if(temItem(l,'semente')&&l.c.hp<vidaMax(l.c)){const n=Math.min(vidaMax(l.c)-l.c.hp,Math.ceil(vidaMax(l.c)*.05));l.c.hp+=n;await ui.brota?.(B,l,n)}
    const fim=await quedas();if(fim)return fimDe(fim);
    for(const n of B.vivos(0))if(n.fus&&n.ft<90&&--n.ft<=0)await separa(n);
    await ui.atualiza(B);
  }
}
