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
// golpe verdadeiro começa descarregado e só libera na 3ª rodada, para os dois lados. rec: 1 volta com 5 ou 6 no d6; 2 espera a rodada
const LIBERA=3,descarrega=l=>{for(const k of l.c.g)if(GOLPES[k]?.v)l.rec[k]=2;return l};
// Despertar: precisa de pedra. dados grandes, sempre acerta e o elemento só ajuda
// rapadura serve para quem caiu ou para quem, em campo, tem golpe recarregando ou carga do Despertar para ganhar
const querRapadura=(B,l)=>l.c.hp<=0||B.campo[l.lado].includes(l)&&(Object.values(l.rec).some(r=>r&&r!==2)||temDesp(l.c)&&(l.cg||0)<cheio(l));
// turnos para o Despertar deste monstro encher: a dificuldade pode aumentar (l.cm)
const cheio=l=>l.cm||CARGA;
const temDesp=c=>(c.pd||0)>0&&(ehFinal(c.id)||!!BICHOS[c.id].desp);
const DESP_FUSAO=.65; // cada metade da fusão bate com 65%: juntas, 130% de um Despertar comum
const dadosDesp=l=>[6,8+2*(l.c.da||0)];
const bAtq=(l,g)=>(l.ia||0)+at(l.c)[0]+prof(l.c.lv)+(g?.h||0);
const bEsq=l=>(l.ia||0)+(metalDe(l.c)?.df||0)+at(l.c)[2]+prof(l.c.lv)-2+(l.aj||0)+(l.cond.casca?4:0)-(l.cond.dominado?4:0)-(l.cond.furia?2:0);
const bBlo=l=>(l.ia||0)+(metalDe(l.c)?.df||0)+at(l.c)[1]+prof(l.c.lv)+(l.aj||0)+(l.cond.casca?4:0)-(l.cond.dominado?4:0)-(l.cond.furia?2:0);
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
const DURO=.7,duroDe=l=>(BICHOS[l.c.id].chefe?DURO:1)*(metalDe(l.c)?.vd||1);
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
  B.podeTrocar=l=>B.trocou!==B.rodada&&!l?.cond.apertado&&!l?.mecha;
  B.podeDesp=l=>temDesp(l.c)&&(l.cg||0)>=cheio(l)&&B.vivos(1-l.lado).some(v=>!v.cond.submerso);
  // Fusão: uma vez por luta. No 2x2, com o parceiro de campo; no 1x1, com alguém da reserva
  B.parFusao=l=>{const p=B.par(l);return p?[p]:B.reserva(0)};
  B.podeFundir=l=>!!op.fusao&&!op.coop&&!B.fundiu&&!l.lado&&!l.fus&&!l.cond.apertado&&!B.par(l)?.mecha&&B.parFusao(l).length>0;
  // Smart Phone: uma vez por luta, alguém da reserva ataca por vídeo
  B.podeVideo=l=>!l.lado&&!op.coop&&!B.video&&[].concat(op.lendario||[]).includes('sphone')&&B.reserva(0).length>0&&B.vivos(1).some(v=>!v.cond.submerso);
  B.podeMecha=l=>!l.lado&&!B.mechou&&!l.fus&&!l.cond.apertado&&B.rodada>=(op.mechaJa?1:5)&&[].concat((op.coop?op.lends?.[l.dono]:op.lendario)||[]).includes('smecha');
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
const baseFusao=(a,b)=>({id:criaFusao(a.id,b.id),lv:Math.max(a.lv,b.lv),xp:0,da:Math.max(a.da||0,b.da||0),dd:Math.max(a.dd||0,b.dd||0),vi:0,nt:a.nt,u:0,pd:Math.max(a.pd||0,b.pd||0,2),mt:Math.max(a.mt||0,b.mt||0),mx:vidaMax(a)+vidaMax(b),hp:a.hp+b.hp});
const golpesFusao=(a,b)=>[...new Set([...sabe(a),...a.g,...sabe(b),...b.g])].filter(k=>Object.hasOwn(GOLPES,k)).map(k=>[k,forcaGolpe(k,baseFusao(a,b))]).sort((x,y)=>y[1]-x[1]).map(q=>q[0]);
// pelo menos um ataque que não recarrega, para nunca ficar sem o que fazer
const serveFusao=(g,tds)=>Array.isArray(g)&&g.length>0&&g.length<=4&&new Set(g).size===g.length&&g.every(k=>tds.includes(k))&&g.some(k=>GOLPES[k].d&&!GOLPES[k].r);
const melhoresFusao=tds=>{const s=tds.find(k=>GOLPES[k].d&&!GOLPES[k].r),r=tds.filter(k=>k!==s).slice(0,s?3:4);return[...r,...(s?[s]:[])]};
// o corpo da fusão: soma as vidas e fica com o melhor de cada um
function corpoFusao(a,b,g){const tds=golpesFusao(a,b);return{...baseFusao(a,b),g:serveFusao(g,tds)?[...g]:melhoresFusao(tds)}}
function criaFusao(a,b){const id=`fus_${a}_${b}`;if(!BICHOS[id]){const A=BICHOS[a],Z=BICHOS[b];Object.defineProperty(BICHOS,id,{value:{n:nomeFusao(A.n,Z.n),t:A.t,at:A.at.map((v,i)=>Math.max(v,Z.at[i])+3),cd:99,fase:3,linha:[id],fus:[a,b],g:[],x:'Dois corações, um passo só.'},enumerable:false})}return id}
async function batalha(op){
  const{time,foes,ui}=op,meus=time.map(c=>lutador(c,0)),deles=foes.map(c=>lutador(c,1)),dif=op.dif||DIFICULDADES.dificil;
  for(const l of meus){l.aj=dif.def;if(dif.carga)l.cm=dif.carga}for(const l of deles)l.pix=dif.pix;
  if(op.coop)meus.forEach((l,i)=>l.dono=i);
  const TAM=op.tam||1,B={op,juntos:new Map(),times:[meus,deles],campo:[meus.filter(l=>l.c.hp>0).slice(0,TAM),deles.slice(0,TAM)],insp:[op.insp||1,op.selvagem?0:1],leve:!!op.aula,pequi:[0,0],ultGolpe:[null,null],rodada:0,parts:new Set(),pegos:[],ordem:[]};
  for(const l of B.campo[0])B.parts.add(l.c);
  B.ultCombo=[-9,-9];consultas(B,op);const nome=B.nome;
  const junta=(a,b,n)=>{if(a.lado||op.coop)return;const k=[a.c.u,b.c.u].sort((x,y)=>x-y).join('-');B.juntos.set(k,(B.juntos.get(k)||0)+n)};
  const inspira=async(l,m)=>{if(l.lado&&op.selvagem)return;if(B.insp[l.lado]<MAX_INSP){B.insp[l.lado]++;await ui.insp(B,l.lado,m)}};
  const gasta=async(l,n)=>{B.insp[l.lado]-=n;await ui.insp(B,l.lado)};
  // com o golpe leve ligado, nada seu derruba a criatura selvagem: nem fogo, nem contra-ataque
  const fere=async(l,n,o)=>{
    // chefes do mundo batem forte, mas um golpe só nunca tira mais de 80% da vida: sempre dá tempo de reagir
    if(!l.lado&&n>vidaMax(l.c)*.8&&B.times[1].some(f=>BICHOS[f.c.id].m2&&BICHOS[f.c.id].chefe))n=Math.floor(vidaMax(l.c)*.8);
    if(l.escudo&&n>0){n=Math.ceil(n*l.escudo);l.escudo=0;await ui.diz(`O Barranco segura metade do dano em ${nome(l)}.`,B)}
    // Simurgue: apanhar é falta de educação. Recusa os primeiros golpes
    if(l.gent>0&&n>0&&!o?.fogo){l.gent--;n=Math.ceil(n*.4);await ui.diz(l.gent?`${nome(l)}: "Imagina, não precisava se incomodar!" O golpe perde a força.`:`${nome(l)}: "Se você insiste..." Agora ela aceita apanhar.`,B)}
    if(op.selvagem&&l.lado&&B.leve)n=Math.min(n,l.c.hp-1);
    // Semente de Pequi: segura o primeiro golpe fatal da luta
    if(n>=l.c.hp&&temItem(l,'pequi')&&!B.pequi[l.dono||0]){B.pequi[l.dono||0]=1;n=l.c.hp-1;await ui.diz(`A Semente de Pequi segura ${nome(l)} de pé!`,B);if(n<=0)return}
    if(n<=0){await ui.semDano?.(B,l);return}l.c.hp=Math.max(0,l.c.hp-n);await ui.dano(B,l,n,o)};
  const cura=async(l,n)=>{if(!l.lado&&B.racao>=B.rodada)n=Math.ceil(n/2);if(l.cond.dominado)n=Math.ceil(n/2);n=Math.min(vidaMax(l.c)-l.c.hp,n);if(n>0&&l.c.hp>0){l.c.hp+=n;await ui.cura(B,l,n)}};
  const firme=l=>temItem(l,'poncho')||!!BICHOS[l.c.id].vigia; // Poncho e Quero-quero: nada de exposto, e a carga já vem pela metade
  // encantado: metade do dano volta como cura para quem encantou
  const devolve=async(a,b,n)=>{if(a.cond.encantado&&BICHOS[b.c.id].encanta&&b.c.hp>0){await ui.diz(`${nome(a)} está sob encanto!`,B);await cura(b,Math.ceil(n/2))}};
  const RUINS=['queimando','enredado','exposto','dormindo','apertado','encantado','cambio','inflacao','juros','dominado','enfeiticado'];
  const poe=async(l,c,n)=>{if(c==='exposto'&&firme(l))return;if(!l.jaq&&RUINS.includes(c)&&temItem(l,'sjaqueta')){l.jaq=1;return ui.diz(`A Smart Jaqueta rebate: ${nome(l)} não ficou ${COND[c].n.toLowerCase()}.`,B)}
    const mt=RUINS.includes(c)&&metalDe(l.c);if(mt&&Math.random()<mt.fir){await ui.metal?.(B,l);return ui.diz(`${METAIS[tipo(l)]?.n||'O metal'} protege: ${nome(l)} não ficou ${COND[c].n.toLowerCase()}.`,B)}
    l.cond[c]=n;await ui.cond(B,l,c)};

  // item lendário equipado por quem controla a criatura
  // Palácio das Regras: nos dados de 20, quanto menor, melhor. v é o valor que conta, face é o que se vê
  const dado20=q=>{const r=roll20(q);return op.inverte?{...r,a:21-r.a,b:21-r.b,face:21-r.v}:r};
  const dmDe=l=>(l.lado?(op.forca||1)*dif.rec*(op.coop?1:forcaChefe(l))*(op.cordel?.rec||1):dif.dano*(op.cordel?.dano||1))*(l.cond.cambio?.7:1)*(l.cond.dobrado?1.4:1)*(l.gorj||1)*(l.kd||1)*(l.meia||1);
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
    if(t<cd){await poe(b,c,(c==='exposto'?2:3)+(temItem(a,'caldeirao')?1:0));if(c==='dormindo')b.plano=null;await ui.diz(`${nome(b)}: ${COND[c].n}! Efeito: ${COND[c].txt}.`,B)}}
  async function verdadeiro(a,b,g,leve){
    const[n,f]=dados(a,g),ds=rolaL(n,f),fx=fixoDe(a,g),dm=dmDe(a);let dn=Math.max(1,Math.floor((somaL(ds)+fx)*dm*duroDe(b)));
    if(leve)dn=Math.min(Math.max(1,Math.floor(dn/2)),b.c.hp-1);
    await ui.verdadeiro?.(B,a,b,g);
    await ui.rola(B,{papel:'dano',verd:1,l:b,ds,fx,faces:`${n}d${f}`,x:1,passou:1,duro:duroDe(b),leve:leve&&!a.lado,dm,kl:a.kl,tot:dn});await ui.limpa(B);
    await ui.efeito(B,a,b,g,true);await fere(b,dn,{x:1,g,verd:g.v,txt:`${n}d${f}+${fx}`});await devolve(a,b,dn);
    if(g.suga)await cura(a,Math.ceil(dn/2));
    await furia(b);await cachimbo(a,b);await aflige(a,b,g.c)}
  // Despertar: em quem estiver em campo. Sozinho contra um só, dobra. Nunca derruba os seus de uma vez
  // Fusão: são dois Despertares, o da cabeça e o do corpo. Primeiro as duas cenas inteiras, uma logo depois da outra;
  // só então os dados de cada um. Assim o segundo sempre aparece, mesmo quando o primeiro já bastaria para derrubar
  async function desperta(a){a.cg=0;const dupla=a.fus&&!a.mecha?a.fus.map(l=>l.c.id):null,ids=dupla||[a.c.id],
      mira=()=>{const todos=B.vivos(1-a.lado);return[todos.filter(v=>!v.cond.submerso),todos.length===1]},[vs]=mira();
    if(!vs.length)return;
    for(const[i,id]of ids.entries())await ui.despertar?.(B,a,vs,id,dupla?i+1:0);
    for(const[i,id]of ids.entries()){if(a.c.hp<=0)return;const[al,so]=mira();
      if(!al.length){if(i)await ui.diz?.(`O Despertar de ${BICHOS[id].n} nem precisou acertar: não sobrou ninguém de pé!`,B);return}
      await umDespertar(a,id,al,so,dupla?DESP_FUSAO:1,dupla?i+1:0)}}
  async function umDespertar(a,id,vs,so,parte,ord){
    const t=BICHOS[id].desp||BICHOS[id].t,g={n:BICHOS[id].n,t,v:4},q=QUALI[a.c.pd]||QUALI[1],dm=dmDe(a);
    const[n,f]=dadosDesp(a),ds=rolaL(n,f),fx=danoFixo(a);let tot=0;
    for(const v of vs){const x=Math.max(1,efic(t,tipo(v))),du=duroDe(v);let dn=Math.max(1,Math.floor((somaL(ds)+fx)*x*q.x*(so?2:1)*dm*du*parte));if(a.lado)dn=Math.min(dn,Math.ceil(vidaMax(v.c)*.7));
      await ui.rola(B,{papel:'dano',desp:1,ord,verd:1,t,l:v,ds,fx,faces:`${n}d${f}`,x,passou:1,duro:du,so,q:q.x,dm,parte,tot:dn});await ui.limpa(B);tot+=Math.min(dn,v.c.hp);
      await fere(v,dn,{x,g,verd:4,desp:1,txt:`${n}d${f}+${fx}${so?', em dobro':''}`});await devolve(a,v,dn);await furia(v);await aflige(a,v,EF_DESP[t])}
    if(t==='mata'&&a.c.hp>0)await cura(a,Math.ceil(tot*.25))}
  // Ataque: d20 + ataque. O defensor vê o total e escolhe esquivar (tudo ou nada) ou bloquear (sempre reduz).
  // carta sorteada entre os 5 espaços do monstro. Vale só para este golpe (e_ r_ até o fim da rodada)
  async function tiraCarta(a,b){const m=a.mecha?null:a.fus?a.fus[rola(2)-1].c.ct:a.c.ct,id=(m||[])[rola(5)-1];if(!id||!CARTAS[id]){if(m?.some(k=>CARTAS[k]))await ui.carta?.(B,a,b,null);return null}const q=CARTAS[id];await ui.carta?.(B,a,b,id);
    if(q.d){a.kd=(a.kd||1)*q.d;a.kl.push([`carta ${q.n}`,q.d])}if(q.e)a.ia=(a.ia||0)+q.e;if(q.r)b.ia=(b.ia||0)+q.r;if(q.dois)a.kr=1;if(q.escudo)a.escudo=q.escudo;if(q.cura)await cura(a,Math.ceil(vidaMax(a.c)*q.cura));if(q.limpa){const c=RUINS.find(c=>a.cond[c]);if(c){delete a.cond[c];await ui.cond(B,a)}}
    return q}
  async function usa(a,b,k,o={}){const g=GOLPES[k],at=!a.lado&&b?.lado&&(o.par||g?.d)&&!b.cond.submerso,t=o.par?tipo(a):g?.t;let q=null;a.kd=1;a.kr=0;a.kl=[];
    if(at){q=await tiraCarta(a,b);
      if(B.senha&&BICHOS[b.c.id].fila){const s=t===B.senha;a.kd*=s?1.35:.65;a.kl.push(s?['senha certa',1.35]:['senha errada',.65]);await ui.diz(s?`Senha certa! ${TIPOS[t].n} foi chamado, e o golpe entra com tudo.`:`Não é a sua vez: chamaram ${TIPOS[B.senha].n}. O golpe entra fraco.`,B)}
      if(B.proibido===t&&B.proibT>=B.rodada){a.kd*=.6;a.kl.push(['elemento proibido',.6]);const n=Math.min(a.c.hp-1,Math.ceil(vidaMax(a.c)*.1));if(n>0)await fere(a,n,{x:1,msg:`Golpe proibido! Multa de # de vida para @.`})}
      if(B.escuro>=B.rodada&&t==='fogo'){B.escuro=0;for(const l of B.vivos(0))l.ia=(l.ia||0)+3;await ui.truque?.(B,'luz',b);await ui.diz('O fogo acende a arena! Dá para ver tudo de novo.',B)}}
    await usa0(a,b,k,o);const m=a.kd;a.kd=1;a.kr=0;a.kl=[];
    if(q&&b.c.hp>0){if(q.c)for(const v of q.todos?B.vivos(1):[b])await poe(v,q.c,q.c==='exposto'?2:3);
      if(q.dorme&&!b.cond.dormindo&&!(b.acordou>=B.rodada-1)){await poe(b,'dormindo',1);b.plano=null}
      if(q.bis||q.espelho){const z=q.bis?a:b,n=Math.max(1,Math.floor((rolaN(3,8)+danoFixo(z))*(q.bis?q.bis*dmDe(a)*efic(t||'fera',tipo(b)):.6)*duroDe(b)));await ui.diz(q.bis?`Furacão! ${nome(a)} ataca de novo.`:`Pesadelo! ${nome(b)} bate em si mesmo.`,B);await ui.efeito(B,a,b,{t:q.bis?'vento':'assombro'});await fere(b,n,{x:1,g:{t:q.bis?'vento':'assombro'}});await furia(b)}}}
  async function usa0(a,b,k,{insp,par,leve}={}){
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
    let r=dado20(sAtq(a,b,(insp||a.kr)&&!cb));if(r.v===1&&temItem(a,'sglasses')){await ui.diz('Os Smart Glasses avisam a tempo: o 1 é rolado de novo!',B);r=dado20(0)}const m=bAtq(a,g)+(temItem(a,'sglasses')?2:0),tot=r.v+m,crit=r.v>=Math.min(g.cr||20,temItem(a,'chapeu')?19:20);
    await ui.rola(B,{papel:'atq',l:a,alvoL:b,r,m,tot,crit,falha:r.v===1});
    if(r.v===1){await ui.erra(B,a,b,g);await ui.diz(`1 natural! ${nome(a)} tropeçou e ficou exposto.`,B);await poe(a,'exposto',2);await inspira(a,'O azar inspira');return ui.limpa(B)}
    const soBloq=crit||!!cb;
    const df=b.lado?{m:melhorDefesa(b,tot,soBloq),insp:B.insp[1]===1&&Math.random()<.25}:await ui.defende(B,{a,b,g,tot,crit,soBloq,cb});
    if(df.insp)await gasta(b,1);
    const esq=df.m==='esq',q=dado20(esq?sEsq(b,df.insp):df.insp?1:0),dm=esq?bEsq(b):bBlo(b),ex=(b.c.dd?rola(dadoDef(b.c)):0)+(lenda(b)?rola(6):0),dt=q.v+dm+ex,ok=q.v===20||(q.v!==1&&dt>=tot);
    await ui.rola(B,{papel:'def',l:b,r:q,m:dm,ex,exd:dadoDef(b.c),tot:dt,alvo:tot,ok,crit:q.v===20,modo:df.m});
    let passou=1,cuida=false,brota=false,danca=false;
    if(ok){passou=esq?0:cb&&b.lado?BLO_FALHA:BLO_OK;await inspira(b,esq?'Boa esquiva':'Bom bloqueio');cuida=temItem(b,'muiraquita');brota=esq&&!!BICHOS[b.c.id].brota;danca=esq&&!!BICHOS[b.c.id].danca}else if(!esq)passou=BLO_FALHA;
    if(crit){await inspira(a,'Crítico');if(temItem(a,'chapeu')&&temDesp(a.c))a.cg=Math.min(cheio(a),(a.cg||0)+1)}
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
      await ui.rola(B,{papel:'dano',l:b,ds,fx,faces,x,passou,crit,cp,leve:leve&&!a.lado,dm:dmDe(a),kl:a.kl,tot:dn});await ui.limpa(B);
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
  async function entra(s,i,l){const v=B.campo[s][i];if(v&&v.c.hp>0&&!v.pego)await ui.sai(B,v);B.campo[s][i]=l;l.cond={};l.lixo=0;l.ia=0;l.agiu=true;l.ini=iniDe(l);if(!s)B.parts.add(l.c);await ui.entra(B,l,i)}
  // tira os caídos, chama reservas e diz se acabou
  async function quedas(){
    for(const s of[1,0])for(let i=0;i<2;i++){const l=B.campo[s][i];if(!l||(l.c.hp>0&&!l.pego))continue;
      if(!l.pego){await ui.cai(B,l);if(s)await ui.xp?.(B,l.c)}
      B.campo[s][i]=null;l.plano=null}
    for(const n of B.times[0])if(n.fus&&n.ft<90&&n.c.hp<=0&&n.fus[0].dentro)await separa(n);
    if(op.ate&&B.times[1][0].c.hp<=vidaMax(B.times[1][0].c)*op.ate)return'venceu';
    if(!B.vivos(1).length&&!B.reserva(1).length)return'venceu';
    if(!B.vivos(0).length&&!B.reserva(0).length){if(!B.voltou&&B.snap&&temItem(B.times[0][0],'ampulheta')){B.voltou=1;await ui.truque?.(B,'ampulheta',null);for(const[l,h]of B.snap)if(!l.fus||l.fus[0].dentro)l.c.hp=Math.max(1,h);await ui.diz('A Ampulheta de Quando vira sozinha. A última rodada nunca aconteceu!',B)}else return'perdeu'}
    for(const s of[1,0])for(let i=0;i<2;i++)if(!B.campo[s][i]&&i<B.tam[s]){const r=B.reserva(s);if(r.length)await entra(s,i,s?r[0]:op.coop?r.find(l=>l.dono===i)||r[0]:r.length===1?r[0]:r[await ui.reserva(B,r)])}
    return null;
  }
  for(const l of[...meus,...deles])if(temDesp(l.c)&&firme(l))l.cg=CARGA/2;
  if(op.cordel?.carga)for(const l of meus)if(temDesp(l.c))l.cg=Math.min(cheio(l),(l.cg||0)+op.cordel.carga);if(op.cordel?.insp)B.insp[0]=Math.min(MAX_INSP,B.insp[0]+op.cordel.insp);
  B.tam=[Math.min(TAM,meus.length),B.campo[1].length];
  for(const s of B.times)s.forEach(descarrega);
  await ui.comeca(B);
  for(const s of[0,1])for(const l of B.campo[s])l.ini=iniDe(l);
  if(B.campo[0].some(l=>temItem(l,'berrante')))B.insp[0]=Math.max(2,B.insp[0]);
  const ordena=()=>B.ordem=[...B.vivos(0),...B.vivos(1)].sort((x,y)=>y.ini-x.ini||x.lado-y.lado);
  for(const l of deles)if(BICHOS[l.c.id].gentil)l.gent=3;
  ordena();await ui.inic(B);
  // Medalha do Aventureiro: 1d2 no começo da luta. 2 tira metade da vida de todos os rivais; 1 tira 10%
  if(op.medalha&&!op.coop&&!op.aula&&await ui.medalha?.(B)){const v=rola(2);await ui.medalhaRola?.(B,v);for(const l of B.times[1]){const n=Math.min(l.c.hp-1,Math.ceil(vidaMax(l.c)*(1-(op.ate||0))*(v===2?.5:.1)));if(n<=0)continue;if(B.campo[1].includes(l)){await fere(l,n,{x:1,msg:'A Medalha tira # de vida de @.'});await furia(l)}else l.c.hp-=n}}
  const planeja=()=>{for(const f of B.vivos(1)){const al=B.vivos(0);if(f.cond.dormindo){f.plano=null;continue}
    // Acordão: com menos de 80% da vida, alterna um ataque dele e um de aliado. Nos dele, reveza golpe enorme e golpe comum
    if(BICHOS[f.c.id].economia){const e=B.eco||={ali:0,seu:0,vez:0};if(f.c.hp<vidaMax(f.c)*.8&&e.vez){e.vez=0;f.plano={k:ALIADOS[ACORDAO.aliados[((op.eco||0)+e.ali++)%3]].g,alvo:al[0]};continue}
      e.vez=1;if(!B.podeDesp(f)&&e.seu++%2){f.plano={k:ACORDAO.grandes[((op.eco||0)+(e.seu>>1)-1)%4],alvo:al[0]};continue}}
    if(BICHOS[f.c.id].gorjeta&&B.rodada%3===0){f.plano={k:'gorjeta',alvo:al[0]};continue}
    if(BICHOS[f.c.id].truque&&B.rodada%(BICHOS[f.c.id].cada||3)===0){f.plano={k:BICHOS[f.c.id].truque,alvo:al[0]};continue}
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
    const n=lutador(c,0);if(B.rodada<LIBERA)descarrega(n);const i=B.campo[0].indexOf(l),j=B.campo[0].indexOf(p);n.fus=[l,p];n.ft=sempre?99:3;n.cg=CARGA;n.aj=dif.def;if(dif.carga)n.cm=n.cg=dif.carga;n.ini=l.ini;n.agiu=true;l.dentro=p.dentro=1;n.vaga=[i,j];B.tamA=B.tam[0];B.times[0].push(n);B.campo[0]=[n];B.tam[0]=1;
    for(const f of B.vivos(1))if(f.plano&&(f.plano.alvo===l||f.plano.alvo===p))f.plano.alvo=n;B.parts.add(l.c);B.parts.add(p.c);B.mira=B.vivos(1)[0];await ui.fundir?.(B,n,l,p);return n};
  // separa: cada um leva a sua parte da vida. Se a fusão caiu, os dois voltam por um fio
  const saiMecha=async n=>{const l=n.fus[0];l.dentro=0;l.agiu=true;l.ini=n.ini;B.times[0]=B.times[0].filter(z=>z!==n);B.campo[0][n.vaga]=l;for(const f of B.vivos(1))if(f.plano?.alvo===n)f.plano.alvo=l;ordena();await ui.saiMecha?.(B,n,l,n.c.hp<=0)};
  const separa=async n=>{if(n.mecha)return saiMecha(n);const[l,p]=n.fus,q=n.c.hp>0?Math.min(1,n.c.hp/n.c.mx):0;for(const z of[l,p]){z.c.hp=Math.max(1,Math.round(vidaMax(z.c)*(q||.12)));z.dentro=0;z.cond={};z.agiu=true;z.ini=n.ini;z.cg=0}
    B.times[0]=B.times[0].filter(z=>z!==n);B.tam[0]=B.tamA;const[i,j]=n.vaga;B.campo[0]=[];B.campo[0][Math.max(0,i)]=l;if(j>=0)B.campo[0][j]=p;for(const f of B.vivos(1))if(f.plano?.alvo===n)f.plano.alvo=l;ordena();await ui.separar?.(B,n,l,p,!q)};
  // Endividado: atacar custa vida, mas a conta nunca derruba
  const cobra=async l=>{const n=Math.min(l.c.hp-1,Math.ceil(vidaMax(l.c)*.07));if(l.cond.juros&&n>0)await fere(l,n,{x:1,msg:'Os juros cobram # de vida de @.'})};
  const acao=async l=>{
    const a=await ui.escolhe(B,l);if(['golpe','combo','despertar'].includes(a.t))l.pagou=1;
    if(a.t==='golpe')B.leve=!!a.leve;
    if(a.t==='golpe')await usa(l,a.alvo,a.k,{insp:a.insp,leve:a.leve&&op.selvagem});
    if(a.t==='despertar'&&B.podeDesp(l)){B.leve=!!a.leve;await desperta(l)}
    if(a.t==='fusao'&&B.podeFundir(l)&&B.parFusao(l).includes(a.p)){const n=await funde(l,a.p,false,a.g);await ui.vez(B,n);return acao(n)}
    if(a.t==='video'&&B.podeVideo(l)&&B.reserva(0).includes(a.l)){B.video=1;const z=a.l,vs=B.vivos(1).filter(v=>!v.cond.submerso),b=vs.includes(a.alvo)?a.alvo:vs[0],k=z.c.g.filter(k=>GOLPES[k]?.d&&!z.rec[k]).sort((x,y)=>forcaGolpe(y,z.c)-forcaGolpe(x,z.c))[0]||'mordida',g=GOLPES[k];
      await ui.diz(`${BICHOS[z.c.id].n} atende a chamada de vídeo e ataca de lá mesmo!`,B);await ui.video?.(B,z,b,g);
      const[n,f]=dados(z,g),ds=rolaL(n,f),fx=fixoDe(z,g),x=efic(g.t,tipo(b)),du=duroDe(b),dn=Math.max(1,Math.floor((somaL(ds)+fx)*x*dmDe(z)*du));B.parts.add(z.c);
      await ui.rola(B,{papel:'dano',verd:1,t:g.t,l:b,ds,fx,faces:`${n}d${f}`,x,passou:1,duro:du,dm:dmDe(z),tot:dn});await ui.limpa(B);await fere(b,dn,{x,g,verd:2,txt:`${n}d${f}+${fx}`});await furia(b);
      if(await quedas()||!B.vivos(1).length)return null;return acao(l)}
    // Smart Mecha: o Curumim entra no robô, no lugar do monstro da vez
    if(a.t==='mecha'&&B.podeMecha(l)){B.mechou=1;const mx=Math.ceil(B.times[0].filter(z=>!z.fus).reduce((s,z)=>s+vidaMax(z.c),0)*.4),c={id:'mecha',lv:l.c.lv,xp:0,da:3,dd:3,vi:0,nt:l.c.nt,u:0,mx,hp:mx,g:['laserolho','punhofog','barrigada','abracolata']},n=lutador(c,0),i=B.campo[0].indexOf(l);
      n.fus=[l];n.mecha=1;n.dono=l.dono;n.ft=3;n.aj=dif.def;if(dif.carga)n.cm=dif.carga;n.ini=l.ini;n.agiu=true;l.dentro=1;n.vaga=i;B.times[0].push(n);B.campo[0][i]=n;for(const f of B.vivos(1))if(f.plano?.alvo===l)f.plano.alvo=n;await ui.mecha?.(B,n,l);await ui.vez(B,n);return acao(n)}
    if(a.t==='combo')await usa(l,a.alvo,null,{par:B.par(l),insp:a.insp});
    if(a.t==='troca'){const i=B.campo[0].indexOf(l),ini=l.ini;await entra(0,i,a.l);a.l.ini=ini;B.trocou=B.rodada;
      // trocar gasta a vez: quem entra só age na próxima rodada. Quando alguém cai, a substituição é de graça (quedas)
      for(const f of B.vivos(1))if(f.plano?.alvo===l)f.plano.alvo=a.l;
      return null}
    if(a.t==='item'){(op.coop?op.bolsas[l.dono]:op.mochila)[a.k]--;
      if(a.k==='garapa')await cura(a.l,curaGarapa(a.l.c));
      if(a.k==='guarana'){for(const c of['queimando','enredado','exposto','apertado','encantado','cambio','inflacao','juros','dominado'])delete a.l.cond[c];a.l.lixo=0;await inspira(l,'Guaraná')}
      if(a.k==='rapadura'&&a.l.c.hp>0){const z=a.l,n=Object.keys(z.rec).filter(k=>z.rec[k]!==2);for(const k of n)delete z.rec[k];const cg=temDesp(z.c)&&(z.cg||0)<cheio(z);if(cg)z.cg=(z.cg||0)+1;await ui.ia?.(B,z);await ui.diz(`Rapadura! ${nome(z)} ficou elétrico: ${[n.length?'golpes recarregados':'',cg?'+1 de carga do Despertar':''].filter(Boolean).join(' e ')||'agitação pura'}.`,B)}
      else if(a.k==='rapadura'){a.l.c.hp=Math.ceil(vidaMax(a.l.c)/2);a.l.cond={};await ui.cura(B,a.l,a.l.c.hp)}}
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
  // Gorjetão: vira o tablet e pede gorjeta em vida. Não pagar sai mais caro na rodada seguinte
  const pedeGorjeta=async f=>{const v=B.vivos(0)[0];if(!v)return;await ui.diz(`${nome(f)} estica a prancheta: "Este gramado é meu. O ar também. Vai pagar quanto de tarifa?"`,B);
    const p=await(ui.gorjeta?.(B,f,v))??.18,n=Math.min(v.c.hp-1,Math.ceil(v.c.hp*p));if(p&&n>0)await fere(v,n,{x:1,msg:`Tarifa de ${Math.round(p*100)}%: @ paga # de vida.`});
    if(!p){f.gorj=1.5;f.gorjT=B.rodada+2;await poe(f,'casca',2);return ui.diz(`Zero?! SANÇÃO! ${nome(f)} bate 50% mais forte por 2 rodadas!`,B)}
    if(p<.2){f.gorj=1;return ui.diz(`${nome(f)}: "Dezoito? Vou anotar." Ele anota em caneta vermelha.`,B)}
    if(p<.25){f.gorj=.85;f.gorjT=B.rodada+2;return ui.diz(`${nome(f)} carimba ALIADO na sua testa e bate mais fraco por 2 rodadas.`,B)}
    f.gorj=.8;f.gorjT=B.rodada+2;await poe(f,'exposto',3);return ui.diz(`Vinte e cinco! ${nome(f)} posa para a foto, abaixa a guarda e bate mais fraco por 2 rodadas.`,B)};
  // cada chefe do mundo mexe numa regra diferente
  const TRUQUES={
    // ninguém sai e a comida é pela metade
    racao:async f=>{B.racao=B.rodada+1;await ui.truque?.(B,'racao',f);await ui.diz('"Ninguém sai da ilha! E a cota de hoje já acabou. Eu acabei com ela."',B);for(const v of B.vivos(0))await poe(v,'apertado',3);await cura(f,Math.ceil(vidaMax(f.c)*.05));await ui.diz('Por 2 rodadas você não pode trocar de monstro, e toda cura vale metade.',B)},
    proibe:async f=>{const ts=[...new Set(B.vivos(0).flatMap(l=>l.c.g.filter(k=>GOLPES[k]?.d).map(k=>GOLPES[k].t)))];if(!ts.length)return;B.proibido=ts[Math.random()*ts.length|0];B.proibT=B.rodada+2;await ui.truque?.(B,'proibe',f);await ui.diz(`"Está escrito: golpe de ${TIPOS[B.proibido].n} é PROIBIDO!" Onde está escrito? "Também é proibido perguntar."`,B)},
    // eleição com um candidato só; depois ele copia o seu melhor golpe
    eleicao:async f=>{const v=B.vivos(0)[0];if(!v)return;await ui.truque?.(B,'eleicao',f);await ui.eleicao?.(B,f);f.ia=(f.ia||0)+2;await ui.diz('Apuração relâmpago: Copião eleito com 101% dos votos. O 1% a mais é de quem ainda vai nascer.',B);const k=v.c.g.filter(k=>GOLPES[k]?.d&&!GOLPES[k].v).sort((x,y)=>forcaGolpe(y,v.c)-forcaGolpe(x,v.c))[0];if(k){await ui.diz(`Ele tira uma foto de ${nome(v)} e lança "${GOLPES[k].n} 2.0", criação 100% própria.`,B);f.kd=.85;await usa0(f,v,k);f.kd=1}},
    // começa negativo e sobe: no fim, todo mundo paga
    juro:async f=>{B.juro=Math.min(5,(B.juro??-1)+1);await ui.truque?.(B,'juro',f);await ui.diz(B.juro===0?'"Os juros eram negativos... eu pagava para você dever." Ele puxa a alavanca: zero. A festa acabou.':`A alavanca sobe um dentinho, bem devagar. Juros a ${B.juro*2}% por rodada, e o mundo inteiro escorrega.`,B)},
    apaga:async f=>{B.escuro=B.rodada+2;await ui.truque?.(B,'apaga',f);await ui.diz('Apagão! Você perde 3 nos dados enquanto estiver escuro. Um golpe de Fogo acende a luz.',B)},
    greve:async f=>{await ui.truque?.(B,'greve',f);await poe(f,'casca',2);await cura(f,Math.ceil(vidaMax(f.c)*.04));await ui.diz(`${nome(f)} entrou em greve! Não ataca, mas a papelada continua.`,B);for(const v of B.vivos(0))await poe(v,'enredado',2)},
    tresvias:async f=>{await ui.truque?.(B,'tresvias',f);const falas=['A primeira cabeça quer a certidão.','A segunda quer a certidão da certidão.','A terceira perdeu as duas.'];for(let i=0;i<3;i++){const vs=B.vivos(0);if(!vs.length)return;const v=vs[Math.random()*vs.length|0];await ui.diz(falas[i],B);await ui.efeito(B,f,v,{t:['fogo','agua','vento'][i]});await fere(v,Math.max(1,Math.floor((rola(10)+danoFixo(f))*dmDe(f)*.4)),{x:1,g:{t:['fogo','agua','vento'][i]}});if(v.c.hp>0&&Math.random()<.4)await poe(v,['queimando','enredado','exposto'][i],2)}},
    cha:async f=>{await ui.truque?.(B,'cha',f);f.gent=2;await cura(f,Math.ceil(vidaMax(f.c)*.05));await ui.diz(`${nome(f)} serve chá para todo mundo, inclusive para ela. Os próximos 2 golpes ela vai recusar por educação.`,B);for(const v of B.vivos(0))await cura(v,Math.ceil(vidaMax(v.c)*.05))},
    sacola:async f=>{await ui.truque?.(B,'sacola',f);for(const v of B.vivos(0)){v.lixo=Math.min(4,(v.lixo||0)+2);await ui.diz(`"Segura para mim? Não achei lixeira." ${nome(v)} carrega ${v.lixo} sacolas: −${v.lixo} nos dados. Trocar ou usar Guaraná larga tudo.`,B)}},
    poquando:async f=>{await ui.truque?.(B,'poquando',f);const h=B.hist?.get(f)??f.c.hp,n=Math.min(Math.ceil(vidaMax(f.c)*.1),Math.max(0,h-f.c.hp));await ui.diz('O Pó de Quando sobe do chão. Por um instante, foi ontem.',B);if(n)await cura(f,n);for(const v of B.vivos(0))for(const k of v.c.g)if(GOLPES[k]?.r&&Math.random()<.5)v.rec[k]=1}
  };
  const vezDele=async f=>{const p=f.plano;f.plano=null;if(!p||p.junto)return;
    if(p.k==='gorjeta')return pedeGorjeta(f);
    if(TRUQUES[p.k])return TRUQUES[p.k](f);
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
  const fimDe=fim=>{for(const n of B.times[0])if(n.mecha)n.fus[0].dentro=0;else if(n.fus&&n.fus[0].dentro){const q=n.c.hp/n.c.mx;for(const z of n.fus){z.c.hp=n.c.hp>0?Math.max(1,Math.round(vidaMax(z.c)*q)):0;z.dentro=0}}return{fim,pegos:B.pegos,B}};
  if(op.fundido){const l=B.campo[0][0],p=B.campo[0][1]||B.reserva(0)[0];if(p)await funde(l,p,true)}
  for(;;){
    B.rodada++;if(B.rodada>200)return fimDe('perdeu');
    for(const s of[0,1])for(const l of B.vivos(s)){l.agiu=false;if(temDesp(l.c))l.cg=Math.min(cheio(l),(l.cg||0)+1)}
    // IA de metal: a cada 2 rodadas ajuda o dono e atrapalha o outro lado, sozinha
    for(const l of[...B.vivos(0),...B.vivos(1)]){l.ia=0;if(l.gorjT&&B.rodada>l.gorjT){l.gorj=1;l.gorjT=0}}
    // fotografia da rodada, para a Ampulheta e para o Pó de Quando
    B.hist=B.snap;B.snap=new Map([...B.times[0],...B.times[1]].map(l=>[l,l.c.hp]));
    for(const l of B.vivos(0)){if(l.lixo)l.ia-=l.lixo;if(B.escuro>=B.rodada)l.ia-=3;if(temItem(l,'sia')&&l.c.mt!==6)l.ia+=1}
    if(B.escuro&&B.escuro<B.rodada){B.escuro=0;await ui.truque?.(B,'luz',null)}
    {const f=B.vivos(1).find(l=>BICHOS[l.c.id].fila);B.senha=null;if(f){const ts=[...new Set(B.vivos(0).flatMap(l=>l.c.g.filter(k=>GOLPES[k]?.d).map(k=>GOLPES[k].t)))];if(ts.length){B.senha=ts[Math.random()*ts.length|0];await ui.truque?.(B,'senha',f);await ui.diz(`"Próximo! Senha: ${TIPOS[B.senha].n.toUpperCase()}!" Golpes de ${TIPOS[B.senha].n} batem mais forte nesta rodada. Os outros, bem menos.`,B)}}}
    for(const s of[0,1])if(B.rodada%2===0||!s&&B.vivos(0).some(l=>temItem(l,'sia')))for(const l of B.vivos(s))if(l.c.mt===6&&METAIS[tipo(l)]){l.ia+=2;for(const v of B.vivos(1-s))v.ia-=2;await ui.ia?.(B,l);await ui.diz(`${METAIS[tipo(l)].ia}: ${METAIS[tipo(l)].diz[Math.random()*2|0]} (+2 nos dados, −2 para o rival)`,B)}
    ordena();planeja();if(B.rodada===1&&B.vivos(0).length>1)junta(...B.vivos(0),1);
    for(const l of B.ordem){
      if(l.agiu||l.c.hp<=0||l.pego||!B.campo[l.lado].includes(l))continue;
      l.agiu=true;await ui.vez(B,l);
      if(l.cond.dormindo){delete l.cond.dormindo;l.acordou=B.rodada;l.plano=null;await ui.diz(`${nome(l)} dorme e perde a vez.`,B);await ui.cond(B,l);continue}
      if(l.lado)await vezDele(l);else{l.pagou=0;if(await acao(l))return fimDe('fugiu');
        // Smart Watch: hora extra a cada 3 rodadas, com metade do dano
        if(B.rodada%3===0&&B.extra!==B.rodada&&l.c.hp>0&&B.campo[0].includes(l)&&!l.fus&&temItem(l,'swatch')&&B.vivos(1).length){B.extra=B.rodada;const f0=await quedas();if(f0)return fimDe(f0);if(l.c.hp<=0||!B.campo[0].includes(l))continue;l.meia=.5;await ui.diz(`O Smart Watch apita: hora extra para ${nome(l)}!`,B);await ui.vez(B,l);if(await acao(l))return fimDe('fugiu');l.meia=1}for(const z of B.vivos(0))if(z.pagou||z===l&&l.pagou){z.pagou=0;await cobra(z)}}
      let fim=await quedas();if(fim)return fimDe(fim);
    }
    if(B.rodada===LIBERA-1){let n=0;for(const s of B.times)for(const l of s)for(const k in l.rec)if(l.rec[k]===2){delete l.rec[k];if(!l.lado&&B.campo[0].includes(l)&&l.c.hp>0)n++}if(n)await ui.diz('Golpes verdadeiros liberados!',B)}
    for(const l of[...B.vivos(0),...B.vivos(1)]){
      if(l.cond.apertado&&l.c.hp>0){await fere(l,rola(4)+Math.floor(l.c.lv/3),{x:1,aperto:1});await furia(l)}
      if(l.cond.inflacao&&l.c.hp>0){l.infl=(l.infl||0)+1;await fere(l,Math.ceil(vidaMax(l.c)*.035*l.infl),{x:1,msg:'A inflação come # de vida de @. E vai piorar.'});await furia(l)}
      if(l.cond.queimando&&l.c.hp>0){await fere(l,rola(4)+Math.floor(l.c.lv/3),{x:1,fogo:1});await furia(l)}
      for(const k in l.rec)if(l.rec[k]!==2&&rola(6)>=5){delete l.rec[k];if(!l.lado&&l.c.hp>0)await ui.diz(`${BICHOS[l.c.id].n}: ${GOLPES[k].n} recarregou!`,B)}
      for(const k in l.cond)if(k!=='dormindo'&&--l.cond[k]<=0)delete l.cond[k];
    }
    // Kame: juros negativos dão um trocado; juros altos comem um pedaço de todos os seus, sem derrubar
    if(B.vivos(1).some(f=>BICHOS[f.c.id].truque==='juro')){const j=B.juro??-1;for(const l of B.vivos(0)){if(j<0)await cura(l,Math.ceil(vidaMax(l.c)*.02));else if(j){const n=Math.min(l.c.hp-1,Math.ceil(vidaMax(l.c)*.02*j));if(n>0)await fere(l,n,{x:1,msg:`Juros de ${j*2}%: @ paga # de vida.`})}}}
    // Smart Drone: beliscão no rival mais inteiro
    if(B.vivos(0).some(l=>temItem(l,'sdrone'))){const v=B.vivos(1).filter(l=>!l.cond.submerso).sort((x,y)=>y.c.hp-x.c.hp)[0];if(v&&!(B.leve&&op.selvagem&&v.c.hp<=vidaMax(v.c)*.04)){await ui.truque?.(B,'drone',v);await fere(v,Math.ceil(vidaMax(v.c)*(BICHOS[v.c.id].chefe?.02:.04)),{x:1,msg:'O Smart Drone tira # de vida de @.'});await furia(v)}}
    // o Barão mantém o campo em chamas: só quem é de Fogo não sente
    if(B.vivos(1).some(f=>BICHOS[f.c.id].campo))for(const l of B.vivos(0))if(tipo(l)!=='fogo')await fere(l,rola(4)+Math.floor(l.c.lv/9),{x:1,campo:1});
    for(const l of B.vivos(0))if(temItem(l,'semente')&&l.c.hp<vidaMax(l.c)){const n=Math.min(vidaMax(l.c)-l.c.hp,Math.ceil(vidaMax(l.c)*.05));l.c.hp+=n;await ui.brota?.(B,l,n)}
    const fim=await quedas();if(fim)return fimDe(fim);
    for(const n of B.vivos(0))if(n.fus&&n.ft<90&&--n.ft<=0)await separa(n);
    await ui.atualiza(B);
  }
}
