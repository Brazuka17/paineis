// Talentos: um ponto a cada 4 níveis, a partir do 20. Três caminhos, e uma única chave ligada por vez. Redistribuir é sempre de graça.
// S.tal={id: pontos, k: chave ligada} é de cada jogador
const TAL_NV=20,TAL_C=4,TAL_X=5,TAL_CH=12;
const TAL={furia:{n:'Fúria',c:'#ff6a4a',ic:'/traicao',t:{
    mao:['Mão Pesada',n=>`+${2*n}% de dano`],olho:['Olho Vivo',n=>`+${n}% de chance de crítico`],folego:['Mente Rápida',n=>`As habilidades voltam ${2*n}% mais cedo`],embalo:['Sede de Luta',n=>`Depois de derrubar alguém: +${4*n}% de dano por 5 segundos`]},
   k:{tudo:['Tudo ou Nada','Você causa 30% mais dano, e recebe 20% mais.'],onda:['Onda de Choque','A cada 6 golpes da arma que acertam, um estouro fere todos em volta do alvo.']}},
  vigor:{n:'Vigor',c:'#7bd06a',ic:'/vitoria',t:{
    casca:['Casca Grossa',n=>`+${3*n}% de vida`],pe:['Pé Firme',n=>`${2*n}% menos dano recebido`],descanso:['Segundo Fôlego',n=>`5 segundos sem apanhar: recupera ${n}% da vida por segundo`],sangue:['Sangue Bom',n=>`Tudo que cura você cura ${6*n}% mais`]},
   k:{naohoje:['Hoje Não','Um golpe que derrubaria você deixa 30% da vida. Volta em 90 segundos.'],escudo:['Primeiro Golpe','A cada 12 segundos, o próximo golpe que acertar você não fere.']}},
  astucia:{n:'Astúcia',c:'#6ab8ff',ic:'/h3',t:{
    passo:['Passo Leve',n=>`+${n}% de velocidade`],faro:['Faro',n=>`+${3*n}% de chance de achar peças`],memoria:['Boa Memória',n=>`+${4*n}% de experiência`],pechincha:['Pechincha',n=>`Tudo no Mercado custa ${2*n}% menos`]},
   k:{comando:['Comandante','Seus servos e os aliados ao seu lado batem 40% mais forte.'],aventura:['Pé na Estrada','Os acontecimentos do horizonte surgem na metade do tempo e dão 50% mais insígnias.']}}};
const TAL_R={};for(const r in TAL){for(const i in TAL[r].t)TAL_R[i]=r;for(const i in TAL[r].k)TAL_R[i]=r}
const talP=(nv=S.nv)=>nv<TAL_NV?0:Math.min(60,1+Math.floor((nv-TAL_NV)/TAL_C)),talN=i=>S?.tal?.[i]||0,talK=i=>S?.tal?.k===i,talRamo=r=>Object.keys(TAL[r].t).reduce((a,i)=>a+talN(i),0),talG=()=>Object.keys(TAL).reduce((a,r)=>a+talRamo(r),0),talL=()=>Math.max(0,talP()-talG());
const negaTal=()=>!S.cl?'Escolha uma classe primeiro':S.nv<TAL_NV?`Os talentos abrem no nível ${TAL_NV}`:FN?.inf&&!FN.fim?'Mude antes de entrar na Fenda':'';
// ---------- contas, lidas onde cada número nasce
const talSoma=a=>typeof S==='undefined'||!S?0:hdSoma(a)+talSoma0(a),talSoma0=a=>a==='crit'?talN('olho'):a==='vel'?talN('passo'):a==='sorte'?3*talN('faro'):0;
const talDano=()=>(1+.02*talN('mao'))*(talK('tudo')?1.3:1)*(FXS.embT>0?1+.04*talN('embalo'):1)*hdDano(),talVida=()=>(1+.03*talN('casca'))*hdVida(),talEsp=()=>(1-.02*talN('folego'))*hdEsp(),talXP=()=>1+.04*talN('memoria'),talPreco=()=>1-.02*talN('pechincha'),talCura=()=>1+.06*talN('sangue'),talServo=()=>(talK('comando')?1.4:1)*hdServo();
let talT={na:0,es:0};
// 0 quando o Primeiro Golpe apara
function talApanha(d,de){if(talK('escudo')&&de&&d>0&&!(talT.es>0)){talT.es=12;efeito('anel',J.x,J.y+1.1,J.z,2.6,{t:.35});SOM.toca('bloq');numero(J.x,J.y+2.2,J.z,'aparado','bom');return 0}return d*hdPele()*(1-.02*talN('pe'))*(talK('tudo')?1.2:1)}
function talSalva(){if(!talK('naohoje')||talT.na>0)return false;talT.na=90;S.hp=vidaMax(S)*.3;J.imune=2;efeito('luz',J.x,J.y+1.2,J.z,4,{t:.6});SOM.toca('nivel');avisa('Hoje Não: você ficou de pé',1);return true}
function talGolpe(e,d,tiro){if(SEMC||!talK('onda')||e.fora||e.b.manso)return;if((FXS.ondN=(FXS.ondN||0)+1)%6)return;SOM.toca('bomba',{x:e.x,z:e.z,v:.6});efeito('rocha',e.x,e.y+.7,e.z,6,{t:.4});SEMC++;try{for(const o of perto(3.6,e))fere(o,forcaH()*.8,{magico:1})}finally{SEMC--}}
function talCaiu(e){if(talN('embalo')&&!e.b.manso&&distE(e,J)<40)FXS.embT=5}
function vigiaTal(dt){talT.na-=dt;talT.es-=dt;if(FXS.embT>0)FXS.embT-=dt;const n=talN('descanso');if(n&&J.semDano>5&&!J.morto&&S.hp<vidaMax(S))S.hp=Math.min(vidaMax(S),S.hp+vidaMax(S)*.01*n*dt);if(rodando&&S.cl&&S.nv>=TAL_NV&&!S.c.dicaTal&&S.mis>8&&!C&&!FN){S.c.dicaTal=1;cartaz('Talentos',`Você tem ${talL()} ponto${talL()>1?'s':''} para gastar em Classe, Talentos. Mude de ideia quando quiser, sem custo.`,'/vitoria')}}
// ---------- tela
function mudaTal(a,q){const m=negaTal();if(m)return avisa(m);S.tal=S.tal||{};if(a==='talmais'){if(!TAL_R[q]||TAL[TAL_R[q]].k[q]||talN(q)>=TAL_X)return;if(talL()<1)return avisa(`Sem pontos livres. O próximo vem no nível ${TAL_NV+TAL_C*talP()}`);S.tal[q]=talN(q)+1;SOM.toca('poe')}
  else if(a==='talmenos'){if(!talN(q)||TAL[TAL_R[q]]?.k[q])return;if(!--S.tal[q])delete S.tal[q];const k=S.tal.k;if(k&&talRamo(TAL_R[k])<TAL_CH){delete S.tal.k;avisa(`${TAL[TAL_R[k]].k[k][0]} desligou: faltam pontos no caminho`)}}
  else if(a==='talzera'){S.tal={};SOM.toca('fecha');avisa('Todos os pontos voltaram para você')}
  else if(a==='talk'){if(!TAL[TAL_R[q]]?.k[q])return;if(talRamo(TAL_R[q])<TAL_CH)return avisa(`Ponha ${TAL_CH} pontos em ${TAL[TAL_R[q]].n} para usar esta chave`);if(S.tal.k===q)delete S.tal.k;else{S.tal.k=q;SOM.toca('nivel')}}
  S.hp=Math.min(S.hp,vidaMax(S));mudou();salvar();desenhaPainel()}
function painelTal(){const m=negaTal(),l=talL();if(!S.cl)return'<p>Escolha uma classe primeiro.</p>';return`<div class="mtop"><b>${l} ${l===1?'ponto livre':'pontos livres'}</b><span>${m?m+'.':`Um ponto a cada ${TAL_C} níveis${talP()<60?`: o próximo no nível ${S.nv<TAL_NV?TAL_NV:TAL_NV+TAL_C*talP()}`:''}. Uma chave ligada por vez.`}</span>${talG()?'<button class="bt" data-a="talzera">Redistribuir de graça</button>':''}</div><div class="talg">${Object.entries(TAL).map(([r,q])=>{const n=talRamo(r),ab=n>=TAL_CH;return`<div class="pdo" style="border-color:${q.c}66"><h3 style="color:${q.c}">${q.n} <small>${n}</small></h3>${Object.entries(q.t).map(([i,[nm,t]])=>{const v=talN(i);return`<div class="talo"><div><b>${nm}</b><span class="talb">${'●'.repeat(v)}${'○'.repeat(TAL_X-v)}</span><p>${t(v||1)}${v&&v<TAL_X?` <em>→ ${t(v+1).match(/\d+%?/)[0]}</em>`:''}</p></div><button class="bt${v?'':' nao'}" data-a="talmenos" data-q="${i}" aria-label="Tirar um ponto">−</button><button class="bt p${l<1||v>=TAL_X?' nao':''}" data-a="talmais" data-q="${i}" aria-label="Pôr um ponto">+</button></div>`}).join('')}<div class="talc"><small>${ab?'Chaves: escolha uma':`Chaves: faltam ${TAL_CH-n} ponto${TAL_CH-n>1?'s':''} aqui`}</small>${Object.entries(q.k).map(([i,[nm,t]])=>`<button class="talk${S.tal?.k===i?' on':''}${ab?'':' nov'}" data-a="talk" data-q="${i}" style="--c:${q.c}"><b>${nm}</b>${t}</button>`).join('')}</div></div>`}).join('')}</div>`}
function clicaTal(a,q){if(a==='talaba'){P.cjt=3;return desenhaPainel()}mudaTal(a,q)}
// save: nunca mais pontos do que o nível dá
const limpaTal=(o,nv)=>{const r={};if(!o||typeof o!=='object')return r;let g=talP(nv);for(const b in TAL)for(const i in TAL[b].t){const v=Math.max(0,Math.min(TAL_X,g,Number.isInteger(o[i])?o[i]:0));if(v){r[i]=v;g-=v}}if(typeof o.k==='string'&&TAL_R[o.k]&&TAL[TAL_R[o.k]].k[o.k]&&Object.keys(TAL[TAL_R[o.k]].t).reduce((a,i)=>a+(r[i]||0),0)>=TAL_CH)r.k=o.k;return r};
