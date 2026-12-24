// Fluxo do jogo: progresso salvo, capa, exploração, menus e o que acontece antes e depois das batalhas.
const CHAVE='encantaria-v1';
let S=null,ocupado=false;
const zero=()=>({v:1,x:5,y:19,time:[],ref:[],f:{},visto:{},tem:{},itens:{pix:5,garapa:3,guarana:1,rapadura:1},din:30,lac:{},vit:0,vel:1,mudo:0,semMus:0});
const salva=()=>{if(S)try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}};
const num=(v,a,b,p)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.floor(+v))):p;
// Lê um progresso com desconfiança: só aceita criaturas, golpes e números válidos
function limpa(o){
  if(!o||o.v!==1||!Array.isArray(o.time)||!o.time.length)return null;const z=zero();
  const bi=c=>{if(!c||!Object.hasOwn(BICHOS,c.id)||BICHOS[c.id].chefe)return null;const n={id:c.id,lv:num(c.lv,1,NIVEL_MAX,5),xp:num(c.xp,0,9999,0),da:num(c.da,0,3,0),dd:num(c.dd,0,3,0),vi:num(c.vi,0,20,0),nt:Object.hasOwn(NATUREZAS,c.nt)?c.nt:sorteia(Object.keys(NATUREZAS)),u:num(c.u,1,2e9,rola(2e9)),g:(Array.isArray(c.g)?c.g:[]).filter(k=>Object.hasOwn(GOLPES,k)).slice(0,4)};if(!n.g.length)n.g=golpesDe(n.id,n.lv);n.hp=num(c.hp,0,vidaMax(n),vidaMax(n));return n};
  z.time=o.time.map(bi).filter(Boolean).slice(0,4);z.ref=(Array.isArray(o.ref)?o.ref:[]).map(bi).filter(Boolean).slice(0,200);if(!z.time.length)return null;
  const us=new Set([...z.time,...z.ref].map(c=>c.u));if(o.lac&&typeof o.lac==='object')for(const k of Object.keys(o.lac))if(/^\d+-\d+$/.test(k)&&k.split('-').every(u=>us.has(+u)))z.lac[k]=num(o.lac[k],0,99,0);
  z.x=num(o.x,0,MW-1,5);z.y=num(o.y,0,MH-1,19);if(!livre(z.x,z.y)){z.x=5;z.y=19}
  for(const k in ITENS)z.itens[k]=num(o.itens?.[k],0,99,0);if(o.itens&&o.itens.pix===undefined)z.itens.pix=5;for(const g of GENTE)if(o.f?.[g.id])z.f[g.id]=1;for(const k in BICHOS){if(o.visto?.[k])z.visto[k]=1;if(o.tem?.[k])z.tem[k]=1}
  z.din=num(o.din,0,99999,0);z.vit=num(o.vit,0,99999,0);z.vel=o.vel===.5?.5:1;z.mudo=o.mudo?1:0;z.semMus=o.semMus?1:0;return z}
const chLaco=(a,b)=>[a.u,b.u].sort((x,y)=>x-y).join('-');
const laco=(a,b)=>S?.lac?.[chLaco(a,b)]||0;
// afinidade de dois do seu time, por partes
const afinDe=(a,b)=>{const e=comboDe(BICHOS[a.id].t,BICHOS[b.id].t).af,n=afNatureza(a.nt,b.nt),l=nivelLaco(laco(a,b));return{e,n,l,t:e+n+l}};
const carrega=()=>{try{return limpa(JSON.parse(localStorage.getItem(CHAVE)))}catch{return null}};
const opcoes=()=>{VEL=S.vel;mudo=!!S.mudo;semMusica=!!S.semMus};

/* ---------- conversa ---------- */
const cx2=$('#caixa');
const fala=(...ts)=>ts.reduce((p,t)=>p.then(()=>new Promise(r=>{cx2.textContent=t;cx2.className='toque';cx2.hidden=false;$('#bA').textContent='Seguir';cx2.onclick=()=>{som('toque');cx2.hidden=true;cx2.onclick=null;$('#bA').textContent='Falar';r()}})),Promise.resolve());
const folha=$('#folha');
const fecha=()=>{folha.hidden=true;folha.innerHTML=''};
// Folha com botões; devolve o data-v tocado
const pergunta=html=>new Promise(r=>{folha.innerHTML=html;folha.hidden=false;folha.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{som('toque');r(b.dataset.v)})});
const img=(id,c='')=>`<img class="${c}" src="${sprite(id).url}" alt="">`;

/* ---------- capa ---------- */
function capa(){
  musica('mundo');limpaAtores();LU.b='capa';troca('capa');
  for(const[i,id,x,z,l,e]of[[0,'jaguareu',-1.75,-.7,0,1],[1,'boitara',1.75,-.5,1,1.05],[2,'botarel',0,1.1,1,.95]]){const a=poeAtor('capa'+i,id,l,0,e);a.x=x;a.z=z}
  $('#capa').hidden=false;
  const s=carrega();$('#capaBt').innerHTML=`${s?'<button class="bt" id="cont">Continuar</button>':''}<button class="bt ${s?'s':''}" id="nova">${s?'Nova aventura':'Começar aventura'}</button><button class="bt s" id="arena">Arena de treino<small>Escolha qualquer criatura e teste batalhas</small></button>`;
  if(s)$('#cont').onclick=()=>{S=s;opcoes();som('toque');explora()};
  $('#nova').onclick=async()=>{som('toque');if(s&&await pergunta(cabec('Nova aventura')+'<div class="corpo"><p>Isso apaga o progresso atual deste aparelho.</p><div class="esc"><button class="bt" data-v="s">Apagar e começar de novo</button><button class="bt s" data-v="n">Manter meu progresso</button></div></div>')!=='s')return fecha();inicio()};
  $('#arena').onclick=()=>{som('toque');arena()}}
const cabec=(t,x='')=>`<div class="top"><h2>${t}</h2>${x}</div>`;

async function inicio(){
  S=zero();opcoes();const op=['brasito','botinho','curupinho','tatuira','redemunho','murucuta'];let sel=[];
  await new Promise(r=>{const p=()=>{const cb=sel.length===2?comboDe(BICHOS[sel[0]].t,BICHOS[sel[1]].t):null;
    folha.innerHTML=cabec('Escolha dois companheiros')+`<div class="corpo"><p>Dois elementos juntos formam um combo. Troque os pares e veja qual você prefere.</p><div class="grade" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:14px 0">${op.map(i=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}">${img(i)}<b style="font-size:17px">${BICHOS[i].n}</b><br>${tag(BICHOS[i].t)}</button>`).join('')}</div>${cb?`<div style="background:${TIPOS[BICHOS[sel[0]].t].c};color:#fff;border-radius:9px;padding:12px;margin-bottom:12px"><b style="font-size:23px">${cb.n}</b><br>${cb.txt}. Elementos: afinidade ${maisMenos(cb.af)}. Bônus de ${cb.d.join('d')}${cb.alvo?', deixa '+cb.alvo.map(c=>COND[c].n.toLowerCase()).join(' e '):''}${cb.cura?', cura a dupla':''}${cb.eu?', a dupla fica '+COND[cb.eu].n.toLowerCase():''}.</div><button class="bt" id="vai" style="width:100%">Partir com esta dupla</button>`:sel.length?`<p>${BICHOS[sel[0]].x}</p>`:''}</div>`;folha.hidden=false;
    folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');const i=b.dataset.i;sel=sel.includes(i)?sel.filter(q=>q!==i):[...sel.slice(-1),i];p()});if($('#vai'))$('#vai').onclick=()=>{som('nivel');r()}};p()});
  S.time=sel.map(i=>novo(i,5));for(const i of sel)S.visto[i]=S.tem[i]=1;fecha();salva();explora();ocupado=true;
  await fala('Dona Nilá: Leve sua dupla até o mato alto da direita. Encoste em uma criatura para lutar, um contra um. Para capturar, deixe a criatura com menos de 20% da vida e faça um PIX. Seu Zé vende.','Dona Nilá: Contra treinadores a luta é em dupla. Cada criatura tem a sua natureza: umas se entendem, outras não.','Dona Nilá: Quando atacarem você, escolha entre esquivar e bloquear. Volte aqui se precisar de cura.');ocupado=false}

/* ---------- exploração ---------- */
function explora(){$('#capa').hidden=true;fecha();troca('mundo');musica('mundo');if(!brilhos.length)povoa();const l=$('#lugar');l.textContent='Clareira do Ipê';l.hidden=false;setTimeout(()=>l.hidden=true,1800)}
const quem=(x,y)=>GENTE.find(g=>!(g.id==='chefe'&&S?.f.chefe)&&(g.x===x&&g.y===y||g.bicho&&g.y===y&&g.x+1===x));
function livre(x,y){return'.,=f'.includes(cel(x,y))&&!GENTE.some(g=>g.x===x&&g.y===y)&&!(quem(x,y))}
let seg=null,rota=[];
const DIRS=[[0,1],[0,-1],[-1,0],[1,0]];
function tenta(dx,dy){
  if(ANDA.t<1||ocupado||modo!=='mundo')return false;ANDA.dir=DIRS.findIndex(d=>d[0]===dx&&d[1]===dy);
  if(!livre(S.x+dx,S.y+dy))return false;ANDA.atras2=ANDA.atras;ANDA.atras=[S.x,S.y];S.x+=dx;S.y+=dy;ANDA.fx=dx;ANDA.fy=dy;ANDA.t=0;return true}
function chegou(){if(cel(S.x,S.y)===',')som('passo');const b=brilhos.find(b=>b.x===S.x&&b.y===S.y);if(b){rota=[];selvagem(b)}}
function moveBrilhos(t){for(const b of brilhos){b.px+=(b.x-b.px)*.12;b.py+=(b.y-b.py)*.12;if(ocupado||t<(b.prox||0))continue;b.prox=t+1400+Math.random()*2600;const[dx,dy]=sorteia(DIRS),x=b.x+dx,y=b.y+dy;if(cel(x,y)===','&&!brilhos.some(o=>o!==b&&o.x===x&&o.y===y)&&!(S.x===x&&S.y===y))b.x=x,b.y=y}}
function caminho(tx,ty){const k=(x,y)=>y*MW+x,ant=new Map([[k(S.x,S.y),null]]),f=[[S.x,S.y]];while(f.length){const[x,y]=f.shift();if(x===tx&&y===ty){const r=[];let c=[x,y];while(ant.get(k(...c))){const p=ant.get(k(...c));r.unshift([c[0]-p[0],c[1]-p[1]]);c=p}return r}for(const[a,b]of DIRS){const n=[x+a,y+b];if(!ant.has(k(...n))&&livre(...n)){ant.set(k(...n),[x,y]);f.push(n)}}}return null}
let alvoFala=null;
cv.addEventListener('pointerdown',e=>{if(modo!=='mundo'||ocupado)return;const q=tocaChao(e);if(!q)return;const[x,y]=q;
  const g=quem(x,y)||quem(x,y+1);alvoFala=null;if(g){let m=null;for(const[a,b]of DIRS){const c=caminho(g.x+a,g.y+b);if(c&&(!m||c.length<m.length))m=c}if(m){rota=m;alvoFala=g;if(!m.length&&ANDA.t>=1)encara(g)}}else if(livre(x,y))rota=caminho(x,y)||[]});
function encara(g){alvoFala=null;const dx=Math.sign(g.x-S.x),dy=Math.sign(g.y-S.y);ANDA.dir=DIRS.findIndex(d=>d[0]===(dy?0:dx)&&d[1]===dy);conversa(g)}
function botaoA(){if(ocupado||modo!=='mundo')return;const[dx,dy]=DIRS[ANDA.dir],g=quem(S.x+dx,S.y+dy)||GENTE.find(g=>!(g.id==='chefe'&&S.f.chefe)&&Math.abs(g.x-S.x)+Math.abs(g.y-S.y)===1);if(g)encara(g)}

async function conversa(g){
  ocupado=true;rota=[];g.olha=[1,0,3,2][ANDA.dir];som('toque');
  try{
    if(g.id==='nila'){for(const c of S.time)c.hp=vidaMax(c);som('cura');salva();await fala('Dona Nilá: Senta um pouco. Pronto, todos descansados e com a vida cheia.')}
    else if(g.placa)await fala(g.diz);
    else if(g.id==='ze')await loja();
    else{
      const rev=!!S.f[g.id],nv=rev?Math.max(...S.time.map(c=>c.lv)):0,tm=g.time.map(([i,l])=>{const q=Math.max(l,nv),e=BICHOS[i].ev;return[e&&q>=e[1]?e[0]:i,q]});
      await fala(g.bicho?g.diz:`${g.n}: ${rev?g.fim:g.diz}`);
      const v=await pergunta(cabec(g.bicho?'Mapingor, nível 10':`${rev?'Revanche com':'Desafiar'} ${g.n}?`)+`<div class="corpo"><div class="fest">${tm.map(([i,l])=>`<div class="bx" style="border:0">${img(i)}<div><b>${BICHOS[i].n}</b><br>nível ${l} ${tag(BICHOS[i].t)}</div></div>`).join('')}</div>${g.bicho?'<p>Um chefe tem muito mais vida, bate forte e entra em fúria pela metade. É um contra um, mas você pode trocar. Vá com quatro companheiros perto do nível 10.</p>':''}<div class="esc"><button class="bt" data-v="s">Lutar</button><button class="bt s" data-v="n">Agora não</button></div></div>`);fecha();
      if(v==='s')await lutar({tam:g.bicho?1:2,rev,foes:tm.map(([i,l])=>novo(i,l)),nome:g.bicho?null:g.n,g,esperto:1,bioma:g.bicho?'noite':'mata'})}
  }finally{ocupado=false}}
async function loja(){for(;;){const v=await pergunta(cabec('Venda do Seu Zé','<button data-v="x">Sair</button>')+`<div class="corpo"><p>Você tem <b>${S.din}</b> sementes.</p>${Object.entries(ITENS).map(([k,i])=>`<div class="bx"><div><b>${i.n}</b> (você tem ${S.itens[k]})<br>${i.txt}</div><button class="lk" data-v="${k}" ${S.din<i.p?'disabled':''}>${i.p}</button></div>`).join('')}</div>`);if(v==='x')return fecha();S.din-=ITENS[v].p;S.itens[v]++;som('bom');salva()}}
async function selvagem(b){ocupado=true;try{brilhos=brilhos.filter(o=>o!==b);await lutar({foes:[novo(b.id,b.lv)],selvagem:true,esperto:.6,bioma:'mata'});nasce(b.z)}finally{ocupado=false}}

/* ---------- batalha e recompensas ---------- */
async function lutar(o){
  musica(o.g?.bicho?'chefe':'luta');for(const f of o.foes)S.visto[f.id]=1;
  if(!S.time.some(c=>c.hp>0)){for(const c of S.time)c.hp=vidaMax(c)}
  const caidos=[],r=await batalha({...o,laco,time:S.time,mochila:S.itens,ui:Object.assign(Object.create(TELA),{comeca(B){BAT=B;return TELA.comeca(B)},xp:async(B,c)=>{caidos.push(c)}})}),pegos=r.pegos;BAT=null;
  let xp=caidos.reduce((s,c)=>s+xpDe(c,!o.selvagem),0),pr=0;for(const c of pegos)xp+=xpDe(c,0);
  if(r.fim==='venceu'){S.vit++;pr=o.g?Math.round(o.g.pr*(o.rev?.5:1)):6+o.foes[0].lv*2;S.din+=pr;if(o.g)S.f[o.g.id]=1}
  const antigos=[...S.time],foi=[];
  for(const c0 of pegos){S.tem[c0.id]=1;const c={...c0};if(S.time.length<4){S.time.push(c);foi.push([c.id,'entrou no seu time'])}else{S.ref.push(c);foi.push([c.id,'foi para o refúgio, porque o time está cheio'])}}
  const lacos=[];if(r.fim!=='fugiu')for(const[k,n]of r.B.juntos){const a=nivelLaco(S.lac[k]||0);S.lac[k]=Math.min(99,(S.lac[k]||0)+n);const b=nivelLaco(S.lac[k]),q=k.split('-').map(u=>antigos.find(c=>c.u===+u)).filter(Boolean);if(q.length===2)lacos.push([q.map(c=>BICHOS[c.id].n).join(' e '),a,b])}
  const ganho=new Map();
  for(const c of antigos){const n=Math.round(xp*(o.tam===2?.6:1)*(r.B.parts.has(c)?1:.5));if(n&&c.lv<NIVEL_MAX){const de={id:c.id,lv:c.lv,p:c.xp/xpPara(c.lv)};ganho.set(c,{n,de,ev:ganhaXp(c,n)})}}
  if(r.fim==='perdeu'){for(const c of S.time)c.hp=vidaMax(c);S.x=5;S.y=19;ANDA.t=1;ANDA.dir=0}
  salva();
  if(r.fim==='perdeu'||r.fim==='venceu'||pegos.length||ganho.size){
    const tit=pegos.length&&r.fim==='venceu'?'Capturado!':{venceu:'Vitória!',perdeu:'Seu time caiu',fugiu:'Fuga'}[r.fim];som(r.fim==='perdeu'?'ruim':'nivel');
    const p=pergunta(cabec(tit)+`<div class="corpo">${foi.map(([i,t])=>`<div class="fest">${img(i,'grande')}<p><b>${BICHOS[i].n}</b> ${t}.</p></div>`).join('')}${r.fim==='perdeu'?'<p>Dona Nilá trouxe todo mundo de volta e curou o time. O XP das criaturas que você venceu continua valendo.</p>':''}${pr?`<p>Você ganhou <b>${pr}</b> sementes.</p>`:''}${lacos.map(([n,a,b])=>`<p>${n}: ${b>a?`<b>o laço subiu para ${b}!</b> A afinidade da dupla aumentou.`:`laço ${b} de 5, um pouco mais perto do próximo.`}</p>`).join('')}
      ${[...ganho].map(([c,q])=>`<div class="bx">${img(q.de.id)}<div><b>${BICHOS[q.de.id].n}</b> nível ${q.de.lv}${c.lv>q.de.lv?` → <b>${c.lv}</b>`:''}<div class="xp" style="height:10px;margin:5px 0"><i data-p="${c.lv>q.de.lv?100:c.xp/xpPara(c.lv)*100}" style="width:${q.de.p*100}%"></i></div>+${q.n} XP${c.lv<NIVEL_MAX?`, faltam ${xpPara(c.lv)-c.xp} para o próximo nível`:''}</div></div>`).join('')}<div class="esc" style="margin-top:16px"><button class="bt" data-v="k">Continuar</button></div></div>`);
    requestAnimationFrame(()=>requestAnimationFrame(()=>folha.querySelectorAll('[data-p]').forEach(i=>i.style.width=i.dataset.p+'%')));await p;
    for(const[c,q]of ganho)for(const e of q.ev)await evento(c,e);
    salva()}
  explora();if(o.g&&r.fim==='venceu')await fala(...(o.g.bicho?['O gigante boceja, coça a barriga e some na mata.','Fim do mundo de teste. A história continua quando a gente escrever!']:[`${o.g.n}: ${o.g.fim}`]))}

async function evento(c,e){const nm=BICHOS[c.id].n;
  if(e.t==='evolui'){som('combo');S.visto[e.para]=S.tem[e.para]=1;const p=pergunta(cabec(`${BICHOS[e.de].n} despertou!`)+`<div class="corpo"><div class="fest"><img class="grande" id="ev" src="${sprite(e.de).url}" alt=""><p>Agora é <b>${BICHOS[e.para].n}</b>. ${BICHOS[e.para].x}</p></div>${tabAts({...c,id:e.para},e.de)}<div class="esc"><button class="bt" data-v="k">Continuar</button></div></div>`);
    let n=0;const q=setInterval(()=>{const i=$('#ev');if(!i)return clearInterval(q);n++;i.src=n>=10?sprite(e.para).url:n%2?sprite(e.para).durl:sprite(e.de).durl;if(n>=10){clearInterval(q);som('nivel')}},170);await p}
  if(e.t==='golpe'){const g=GOLPES[e.g];som('nivel');
    if(c.g.length<4){c.g.push(e.g);await pergunta(cabec('Golpe novo!')+`<div class="corpo"><div class="fest">${img(c.id,'grande')}<p>${nm} aprendeu:</p></div>${linhaG(e.g,c)}<div class="esc" style="margin-top:14px"><button class="bt" data-v="k">Continuar</button></div></div>`)}
    else{const v=await pergunta(cabec(`${nm} quer aprender`)+`<div class="corpo">${linhaG(e.g,c)}<h3>Qual golpe ele esquece?</h3><div class="esc">${c.g.map((k,i)=>`<button data-v="${i}">${linhaG(k,c)}</button>`).join('')}<button class="bt s" data-v="n">Manter os golpes atuais</button></div></div>`);if(v!=='n')c.g[+v]=e.g}}
  if(e.t==='treino'){const v=await pergunta(cabec('Hora de treinar')+`<div class="corpo"><div class="fest">${img(c.id,'grande')}<p>${nm} treinou bastante. Escolha uma melhoria permanente:</p></div><div class="esc">${Object.entries(TREINOS).filter(([k,t])=>(c[k]||0)<t.max).map(([k,t])=>`<button class="bt" data-v="${k}">${t.n}<small>${t.txt(c[k]||0)}</small></button>`).join('')}</div></div>`);
    const a=vidaMax(c);c[v]=(c[v]||0)+1;if(c.hp>0)c.hp+=vidaMax(c)-a;som('bom')}
  salva()}
const linhaG=(k,c)=>{const g=GOLPES[k];return `<span class="gl" style="background:${TIPOS[g.t].c}"><b>${g.n}</b><span>${g.d?`${g.d[0]}d${g.d[1]+2*(c?.da||0)}${c?'+'+(at(c)[0]+Math.floor(c.lv/2)):''}${g.c?', '+COND[g.c].n.toLowerCase():''}${g.suga?', suga vida':''}${g.r?', recarrega':''}`:g.txt}</span></span>`};
const NAT=['Ataque','Defesa','Agilidade','Vigor','Resistência'];
const tabAts=(c,de)=>`<div class="ats">${NAT.map((n,i)=>`<span>${n}</span><i><u style="width:${at(c)[i]*20}%"></u></i><b>${de?BICHOS[de].at[i]+' → ':''}${at(c)[i]}</b>`).join('')}</div>`;

/* ---------- arena ---------- */
async function arena(){
  const ids=Object.keys(BICHOS).filter(i=>!BICHOS[i].chefe);let sel=[],lv=7,dif='rival';const antes=S;
  for(;;){
    const ok=await new Promise(r=>{const p=(rol=0)=>{folha.innerHTML=cabec('Arena de treino','<button id="sai">Sair</button>')+`<div class="corpo"><p>Monte um time. Os primeiros da lista começam em campo. Aqui não há XP nem perda: é só para testar.</p><h3>Nível</h3><div class="grade">${[5,7,10,14].map(n=>`<button data-l="${n}" class="${lv===n?'on':''}">${n}</button>`).join('')}</div><h3>Adversário</h3><div class="grade" style="grid-template-columns:repeat(3,1fr)">${[['um','Criatura, 1 x 1'],['rival','Treinador, 2 x 2'],['chefe','Mapingor']].map(([k,n])=>`<button data-f="${k}" class="${dif===k?'on':''}">${n}</button>`).join('')}</div><h3>Seu time (${sel.length}/4)</h3><div class="grade">${ids.map(i=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}">${img(i)}${BICHOS[i].n}<br>${tag(BICHOS[i].t)}</button>`).join('')}</div></div><div style="padding:10px 16px calc(12px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px;border-top:3px solid var(--tinta)"><button class="bt s" id="sort">Sortear</button><button class="bt" id="ir" ${sel.length?'':'disabled'}>Lutar</button></div>`;folha.hidden=false;folha.querySelector('.corpo').scrollTop=rol;
      const re=()=>{som('toque');p(folha.querySelector('.corpo').scrollTop)};
      folha.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;re()});folha.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{dif=b.dataset.f;re()});
      folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=b.dataset.i;if(sel.includes(i))sel=sel.filter(q=>q!==i);else if(sel.length<4)sel.push(i);re()});
      $('#sort').onclick=()=>{sel=[...ids].sort(()=>Math.random()-.5).slice(0,4);re()};$('#ir').onclick=()=>{som('toque');r(true)};$('#sai').onclick=()=>{som('toque');r(false)}};p()});
    fecha();if(!ok){S=antes;return capa()}
    const foes=dif==='chefe'?[novo('mapingor',Math.max(5,lv))]:[...ids].sort(()=>Math.random()-.5).slice(0,dif==='um'?1:4).map(i=>novo(i,lv));
    musica(dif==='chefe'?'chefe':'luta');
    const r=await batalha({time:sel.map(i=>novo(i,lv)),foes,tam:dif==='rival'?2:1,treino:true,bioma:dif==='chefe'?'noite':'mata',esperto:1,mochila:{garapa:2,guarana:1,rapadura:0},ui:Object.assign(Object.create(TELA),{comeca(B){BAT=B;return TELA.comeca(B)}})});BAT=null;
    const v=await pergunta(cabec(r.fim==='venceu'?'Vitória!':r.fim==='fugiu'?'Treino encerrado':'Derrota')+`<div class="corpo"><p>A luta durou ${r.B.rodada} rodadas.</p><div class="esc"><button class="bt" data-v="s">Lutar de novo</button><button class="bt s" data-v="n">Voltar à capa</button></div></div>`);fecha();musica('mundo');if(v==='n'){S=antes;return capa()}}}

/* ---------- menu ---------- */
async function menu(aba='time'){
  if(ocupado||modo!=='mundo')return;ocupado=true;rota=[];
  const abas={time:'Time',album:'Álbum',guia:'Guia',ajustes:'Ajustes'};
  for(;;){
    const v=await pergunta(cabec(abas[aba]==='Time'?'Seu time':abas[aba],'<button data-v="x">Fechar</button>')+`<div class="abas">${Object.entries(abas).map(([k,n])=>`<button data-v="@${k}" class="${aba===k?'on':''}">${n}</button>`).join('')}</div><div class="corpo">${PAG[aba]()}</div>`);
    if(v==='x')break;if(v[0]==='@'){aba=v.slice(1);continue}
    if(v.startsWith('t')||v.startsWith('r'))await ficha(v[0]==='t'?S.time:S.ref,+v.slice(1));
    if(v==='vel'){S.vel=S.vel===1?.5:1}if(v==='som')S.mudo^=1;if(v==='mus')S.semMus^=1;opcoes();
    if(v==='copia'){const t=btoa(JSON.stringify(S));try{await navigator.clipboard.writeText(t);AVISO='Código copiado. Guarde em um lugar seguro.'}catch{AVISO='Não consegui copiar. Selecione o texto abaixo.'}$C=t}
    if(v==='cola'){let n=null;try{n=limpa(JSON.parse(atob($('#cod').value.trim())))}catch{}if(n){S=n;opcoes();AVISO='Progresso restaurado.'}else AVISO='Esse código não é válido. Seu progresso não mudou.'}
    if(v==='capa'){salva();fecha();ocupado=false;return capa()}
    salva()}
  fecha();ocupado=false}
let AVISO='',$C='';
const linhaB=(c,v)=>`<button class="bx" data-v="${v}">${img(c.id)}<span><b>${BICHOS[c.id].n}</b> nv ${c.lv} ${tag(BICHOS[c.id].t)}<span style="display:block" class="vida"><i class="${c.hp/vidaMax(c)<.25?'p':c.hp/vidaMax(c)<.5?'m':''}" style="width:${c.hp/vidaMax(c)*100}%"></i></span>${c.hp}/${vidaMax(c)} de vida<span class="xp" style="display:block;margin-top:5px"><i style="width:${c.xp/xpPara(c.lv)*100}%"></i></span></span></button>`;
const PAG={
  time:()=>S.time.map((c,i)=>linhaB(c,'t'+i)).join('')+(S.ref.length?`<h3>Refúgio</h3>${S.ref.map((c,i)=>linhaB(c,'r'+i)).join('')}`:'')+`<h3>Mochila</h3><p>${Object.entries(ITENS).map(([k,i])=>`${i.n} ×${S.itens[k]}`).join(', ')}. ${S.din} sementes.</p>`,
  album:()=>`<p>Capturadas: <b>${Object.keys(S.tem).length}</b> de ${Object.keys(BICHOS).length-1}. ${S.vit} vitórias.</p><div class="grade" style="margin-top:12px">${Object.entries(BICHOS).map(([k,b])=>`<div style="text-align:center;font-size:15px;overflow-wrap:anywhere"><img src="${S.tem[k]?sprite(k).url:sprite(k).durl}" style="opacity:${S.visto[k]||S.tem[k]?1:.25}" alt="">${S.visto[k]||S.tem[k]?b.n:'?'}</div>`).join('')}</div>`,
  guia:()=>`<h3>Dois tipos de luta</h3><p><b>Contra criaturas</b>: um contra um. <b>Contra treinadores</b>: dois contra dois, com combos.</p><p>Cada criatura tem a sua vez, na ordem da iniciativa. A ficha do rival mostra o golpe que ele prepara. Toque num rival para escolher o alvo.</p>
  <h3>Os dados</h3><p><b>Dado vermelho</b>: ataque, ao lado de quem ataca. <b>Escudo azul</b>: defesa, ao lado de quem se defende. Se a defesa empatar ou passar, ela vence.</p><p><b>Esquivar</b> usa Agilidade: passou, dano zero; falhou, dano inteiro.</p><p><b>Bloquear</b> usa Defesa: passou, 1/3 do dano; falhou, 3/4.</p><p>20 natural no ataque dobra os dados. 20 natural na defesa contra-ataca. 1 natural no ataque deixa você exposto.</p>
  <h3>Inspiração</h3><p>Vem de boas defesas, críticos e tropeços. Gaste 1 para rolar dois d20 e ficar com o melhor, ou 2 para um combo.</p>
  <h3>Captura com PIX</h3><p>Só funciona em criatura selvagem com <b>menos de 20% da vida</b>. Você rola d20 contra uma dificuldade que cai junto com a vida dela; espécies raras são mais difíceis. Cada tentativa gasta um PIX. O <b>golpe leve</b> tira metade do dano e nunca derruba.</p>
  <h3>Combar ou não?</h3><p>No combo, a dupla gasta a vez dos dois num golpe só. O <b>dado de sintonia</b>, dourado, define a qualidade: d20 + afinidade.</p>${QUALIDADE.map((q,i)=>`<p><b>${q.n.replace('!','')}</b> (${['5 ou menos','6 a 11','12 a 18','19 ou mais'][i]}): ${q.txt}.</p>`).join('')}<p>1 natural sempre desanda, 20 natural é sempre perfeito. Com afinidade 3 ou mais, costuma valer a pena. Com 0 ou menos, melhor atacar separado.</p>
  <h3>Afinidade</h3><p>É a soma de três coisas: os <b>elementos</b> (de −3 a +3, na lista de combos), a <b>natureza</b> das duas criaturas e o <b>laço</b> (0 a 5), que cresce lutando em dupla contra treinadores.</p>${Object.values(NATUREZAS).map(n=>`<p><b>${n.n}</b> gosta de ${NATUREZAS[n.gosta].n.toLowerCase()} e evita ${NATUREZAS[n.evita].n.toLowerCase()}.</p>`).join('')}<p>Naturezas iguais também ganham +1.</p>
  <h3>Elementos</h3>${Object.entries(TIPOS).filter(([k])=>k!=='fera').map(([k,t])=>`<p>${tag(k)} forte contra ${t.forte.map(tag).join(' ')}</p>`).join('')}
  <h3>Combos</h3>${Object.entries(COMBOS).map(([k,c])=>`<div class="bx"><span><b>${c.n}</b> ${k.split('+').map(tag).join(' ')}<br>Afinidade ${maisMenos(c.af)}, bônus ${c.d.join('d')}${c.alvo?', '+c.alvo.map(q=>COND[q].n.toLowerCase()).join(' e '):''}${c.cura?', cura a dupla':''}${c.suga?', suga vida':''}${c.eu?', a dupla fica '+COND[c.eu].n.toLowerCase():''}</span></div>`).join('')}<p>Dois do mesmo elemento fazem um Eco: afinidade +1, bônus 3d6.</p>
  <h3>Condições</h3>${Object.values(COND).map(c=>`<p><span class="tg" style="background:${c.c}">${c.n}</span> ${c.txt}</p>`).join('')}`,
  ajustes:()=>`<div class="esc"><button class="bt s" data-v="vel">Velocidade da batalha: ${S.vel===1?'normal':'rápida'}</button><button class="bt s" data-v="som">Som: ${S.mudo?'desligado':'ligado'}</button><button class="bt s" data-v="mus">Música: ${S.semMus?'desligada':'ligada'}</button></div><h3>Cópia do progresso</h3><p>O jogo salva sozinho neste aparelho. Se limpar os dados do Chrome, só o código abaixo recupera.</p><textarea id="cod" aria-label="Código do progresso" placeholder="Cole um código aqui para restaurar">${$C}</textarea><p>${AVISO}</p><div class="fila"><button class="lk" data-v="copia">Copiar código</button><button class="lk" data-v="cola">Restaurar</button></div><div class="esc" style="margin-top:22px"><button class="bt s" data-v="capa">Voltar à capa</button></div>`};
async function ficha(l,i){const c=l[i],b=BICHOS[c.id],tm=l===S.time,prx=b.g.find(g=>g[0]>c.lv);
  const v=await pergunta(cabec(b.n,'<button data-v="x">Voltar</button>')+`<div class="corpo">${img(c.id,'grande')}<p style="text-align:center">nível ${c.lv} ${tag(b.t)} natureza ${NATUREZAS[c.nt].n.toLowerCase()}</p><p style="margin-top:8px">${b.x}</p>${tabAts(c)}<p>Vida ${c.hp}/${vidaMax(c)}. XP ${c.xp}/${xpPara(c.lv)}.</p><p>Esquiva d20 ${sinal(at(c)[2]+prof(c.lv)-2)}, bloqueio d20 ${sinal(at(c)[1]+prof(c.lv))}${c.dd?`, mais 1d${dadoDef(c)} nos dois`:''}.</p><h3>Golpes</h3>${c.g.map(k=>linhaG(k,c)).join('')}${prx?`<p style="margin-top:8px">Próximo golpe no nível ${prx[0]}: ${GOLPES[prx[1]].n}.</p>`:''}${b.ev?`<p>Desperta no nível ${b.ev[1]}.</p>`:''}
  <h3>Afinidade com o time</h3>${S.time.filter(q=>q!==c).map(q=>{const f=afinDe(c,q);return`<div class="bx">${img(q.id)}<span><b>${BICHOS[q.id].n}</b>, ${NATUREZAS[q.nt].n.toLowerCase()}<br><b>${maisMenos(f.t)}</b> ${dicaAf(f.t)}<br>elementos ${maisMenos(f.e)}, natureza ${maisMenos(f.n)}, laço ${f.l}</span></div>`}).join('')||'<p>Capture mais criaturas para formar duplas.</p>'}
  <div class="fila">${tm&&i?'<button class="lk" data-v="1">Pôr na frente</button>':''}${tm&&S.time.length>1?'<button class="lk" data-v="ref">Mandar ao refúgio</button>':''}${!tm&&S.time.length<4?'<button class="lk" data-v="vem">Trazer ao time</button>':''}</div>${!tm&&S.time.length>=4?'<p style="margin-top:10px">O time está cheio. Mande alguém ao refúgio primeiro.</p>':''}</div>`);
  if(v==='1')S.time.unshift(...S.time.splice(i,1));
  if(v==='ref'){if(S.time.some((q,j)=>j!==i&&q.hp>0))S.ref.push(...S.time.splice(i,1))}if(v==='vem')S.time.push(...S.ref.splice(i,1))}

/* ---------- entradas e laço ---------- */
const cruz=$('#cruz');
function lerCruz(e){const r=cruz.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;seg=Math.hypot(x,y)<r.width*.08?seg:Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];rota=[];alvoFala=null;pintaCruz()}
const pintaCruz=()=>cruz.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!seg&&b.dataset.d===seg.join()));
cruz.addEventListener('pointerdown',e=>{cruz.setPointerCapture(e.pointerId);lerCruz(e)});cruz.addEventListener('pointermove',e=>{if(seg&&cruz.hasPointerCapture(e.pointerId))lerCruz(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cruz.addEventListener(n,()=>{seg=null;pintaCruz()});
$('#bA').onclick=()=>cx2.hidden?botaoA():cx2.click();$('#bM').onclick=()=>menu();
const TEC={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;if(TEC[e.key]&&modo==='mundo'&&folha.hidden){seg=TEC[e.key];rota=[];alvoFala=null;e.preventDefault()}else if(e.key==='Enter'||e.key===' '){if(!cx2.hidden){cx2.click();e.preventDefault()}else if(document.activeElement===document.body)botaoA()}else if(e.key==='Escape'&&folha.hidden)menu()});
addEventListener('keyup',e=>{if(TEC[e.key]&&seg&&TEC[e.key].join()===seg.join())seg=null});
addEventListener('blur',()=>{seg=null;pintaCruz()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)salva()});
let ult=0;
function quadro(t){const dt=Math.min(50,t-ult);ult=t;animacoes(t);
  vento.value=t/1000;
  if(modo==='mundo'&&S){if(ANDA.t<1){ANDA.t=Math.min(1,ANDA.t+dt/190);if(ANDA.t>=1)chegou()}
    if(ANDA.t>=1&&!ocupado){if(seg)tenta(...seg);else if(rota.length){const p=rota.shift();if(!tenta(...p))rota=[]}else if(alvoFala)encara(alvoFala)}
    moveBrilhos(t);if(modo==='mundo'&&folha.hidden)mundo(t,dt)}
  else if((modo==='luta'||modo==='capa')&&folha.hidden)luta(t,dt);
  requestAnimationFrame(quadro)}
document.fonts?.load('20px Jogo').catch(()=>{});
addEventListener('resize',mede);new ResizeObserver(mede).observe(palco);
if(GL){capa();requestAnimationFrame(quadro)}
else{folha.innerHTML=cabec('Encantaria')+'<div class="corpo"><p>Este aparelho não abriu os gráficos 3D. Feche outras abas, atualize o Chrome e tente de novo.</p></div>';folha.hidden=false}
if('serviceWorker'in navigator&&location.protocol==='https:'){const tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(()=>{});
  // versão nova chegou: recarrega sozinho, mas só se você ainda estiver na capa
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha&&modo==='capa'&&folha.hidden)location.reload()})}
