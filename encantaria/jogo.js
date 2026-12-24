// Fluxo do jogo: progresso salvo, capa, exploração, menus e o que acontece antes e depois das batalhas.
const CHAVE='encantaria-v1';
let S=null,ocupado=false;
const zero=()=>({v:1,x:5,y:19,time:[],ref:[],f:{},visto:{},tem:{},itens:{garapa:3,guarana:1,rapadura:1},din:30,vit:0,vel:1,mudo:0,semMus:0});
const salva=()=>{if(S)try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}};
const num=(v,a,b,p)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.floor(+v))):p;
// Lê um progresso com desconfiança: só aceita criaturas, golpes e números válidos
function limpa(o){
  if(!o||o.v!==1||!Array.isArray(o.time)||!o.time.length)return null;const z=zero();
  const bi=c=>{if(!c||!Object.hasOwn(BICHOS,c.id)||BICHOS[c.id].chefe)return null;const n={id:c.id,lv:num(c.lv,1,NIVEL_MAX,5),xp:num(c.xp,0,9999,0),da:num(c.da,0,3,0),dd:num(c.dd,0,3,0),vi:num(c.vi,0,20,0),g:(Array.isArray(c.g)?c.g:[]).filter(k=>Object.hasOwn(GOLPES,k)).slice(0,4)};if(!n.g.length)n.g=golpesDe(n.id,n.lv);n.hp=num(c.hp,0,vidaMax(n),vidaMax(n));return n};
  z.time=o.time.map(bi).filter(Boolean).slice(0,4);z.ref=(Array.isArray(o.ref)?o.ref:[]).map(bi).filter(Boolean).slice(0,200);if(!z.time.length)return null;
  z.x=num(o.x,0,MW-1,5);z.y=num(o.y,0,MH-1,19);if(!livre(z.x,z.y)){z.x=5;z.y=19}
  for(const k in ITENS)z.itens[k]=num(o.itens?.[k],0,99,0);for(const g of GENTE)if(o.f?.[g.id])z.f[g.id]=1;for(const k in BICHOS){if(o.visto?.[k])z.visto[k]=1;if(o.tem?.[k])z.tem[k]=1}
  z.din=num(o.din,0,99999,0);z.vit=num(o.vit,0,99999,0);z.vel=o.vel===.5?.5:1;z.mudo=o.mudo?1:0;z.semMus=o.semMus?1:0;return z}
const carrega=()=>{try{return limpa(JSON.parse(localStorage.getItem(CHAVE)))}catch{return null}};
const opcoes=()=>{VEL=S.vel;mudo=!!S.mudo;semMusica=!!S.semMus};

/* ---------- conversa ---------- */
const cx2=$('#caixa');
const fala=(...ts)=>ts.reduce((p,t)=>p.then(()=>new Promise(r=>{cx2.textContent=t;cx2.className='toque';cx2.hidden=false;cx2.onclick=()=>{som('toque');cx2.hidden=true;cx2.onclick=null;r()}})),Promise.resolve());
const folha=$('#folha');
const fecha=()=>{folha.hidden=true;folha.innerHTML=''};
// Folha com botões; devolve o data-v tocado
const pergunta=html=>new Promise(r=>{folha.innerHTML=html;folha.hidden=false;folha.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{som('toque');r(b.dataset.v)})});
const img=(id,c='')=>`<img class="${c}" src="${sprite(id).url}" alt="">`;

/* ---------- capa ---------- */
function capa(){
  modo='capa';musica('mundo');const c=document.createElement('canvas'),w=130,h=Math.round(w*innerHeight/Math.min(520,innerWidth));c.width=w;c.height=h;const g=c.getContext('2d'),r=rng(33);
  const cs=['#101c3c','#2a2f63','#7a3f6c','#e8703f','#ffc06a'].map(hex),hz=h*.62|0;
  for(let y=0;y<hz;y++)for(let x=0;x<w;x++){const v=y/hz*4+((x+y)&1)*.16-.08,i=Math.max(0,Math.min(3,v|0));g.fillStyle=`rgb(${mix(cs[i],cs[i+1],Math.round(Math.max(0,Math.min(1,v-i))*4)/4)})`;g.fillRect(x,y,1,1)}
  for(let i=0;i<40;i++){g.fillStyle='#fff8d8';g.fillRect(r()*w|0,r()*hz*.4|0,1,1)}
  g.fillStyle='#fff0b8';el(g,w*.5|0,hz-14,17,17);
  for(const[k,b,a]of[['#8a3f5f',hz-6,16],['#5a2c58',hz,13],['#2c1c44',hz+5,18]]){g.fillStyle=k;for(let x=-4;x<w+6;x+=6+r()*6){const q=a*(.5+r()*.8);el(g,x|0,b-q|0,5+(r()*4|0),4+(r()*3|0));g.fillRect(x-1|0,b-q|0,2,q+4)}g.fillRect(0,b,w,h)}
  g.fillStyle='#3a2a5c';g.fillRect(0,hz+5,w,h);for(let y=hz+6;y<h;y+=2){const d=1-(y-hz)/(h-hz);g.fillStyle=`rgba(255,190,110,${.55*d})`;for(let i=0;i<4;i++){const l=3+r()*22*d;g.fillRect(w/2-l+(r()-.5)*22*(1.3-d)|0,y,l*1.6|0,1)}g.fillStyle='#ffffff0c';g.fillRect(r()*w|0,y,14,1)}
  g.drawImage(sprite('jaguareu').img,-9,hz-24);g.save();g.scale(-1,1);g.drawImage(sprite('boitara').img,-w-6,hz-22);g.restore();g.drawImage(sprite('botarel').img,(w/2|0)-30,hz+2);
  g.fillStyle='#17122e';for(let x=-3;x<w+4;x+=3){const q=5+r()*16*Math.abs(x/w-.5)*2;g.fillRect(x,h-q-6|0,2,h)}
  $('#capa').style.backgroundImage=`url(${c.toDataURL()})`;$('#capa').hidden=false;
  const s=carrega();$('#capaBt').innerHTML=`${s?'<button class="bt" id="cont">Continuar</button>':''}<button class="bt ${s?'s':''}" id="nova">${s?'Nova aventura':'Começar aventura'}</button><button class="bt s" id="arena">Arena de treino<small>Escolha qualquer criatura e teste batalhas</small></button>`;
  if(s)$('#cont').onclick=()=>{S=s;opcoes();som('toque');explora()};
  $('#nova').onclick=async()=>{som('toque');if(s&&await pergunta(cabec('Nova aventura')+'<div class="corpo"><p>Isso apaga o progresso atual deste aparelho.</p><div class="esc"><button class="bt" data-v="s">Apagar e começar de novo</button><button class="bt s" data-v="n">Manter meu progresso</button></div></div>')!=='s')return fecha();inicio()};
  $('#arena').onclick=()=>{som('toque');arena()}}
const cabec=(t,x='')=>`<div class="top"><h2>${t}</h2>${x}</div>`;

async function inicio(){
  S=zero();opcoes();const op=['brasito','botinho','curupinho','tatuira','redemunho','murucuta'];let sel=[];
  await new Promise(r=>{const p=()=>{const cb=sel.length===2?comboDe(BICHOS[sel[0]].t,BICHOS[sel[1]].t):null;
    folha.innerHTML=cabec('Escolha dois companheiros')+`<div class="corpo"><p>Dois elementos juntos formam um combo. Troque os pares e veja qual você prefere.</p><div class="grade" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:14px 0">${op.map(i=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}">${img(i)}<b style="font-size:17px">${BICHOS[i].n}</b><br>${tag(BICHOS[i].t)}</button>`).join('')}</div>${cb?`<div style="background:${TIPOS[BICHOS[sel[0]].t].c};color:#fff;border-radius:9px;padding:12px;margin-bottom:12px"><b style="font-size:23px">${cb.n}</b><br>${cb.txt}. +${cb.d.join('d')} de dano${cb.alvo?', deixa '+cb.alvo.map(c=>COND[c].n.toLowerCase()).join(' e '):''}${cb.cura?', cura a dupla':''}${cb.eu?', você fica '+COND[cb.eu].n.toLowerCase():''}.</div><button class="bt" id="vai" style="width:100%">Partir com esta dupla</button>`:sel.length?`<p>${BICHOS[sel[0]].x}</p>`:''}</div>`;folha.hidden=false;
    folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');const i=b.dataset.i;sel=sel.includes(i)?sel.filter(q=>q!==i):[...sel.slice(-1),i];p()});if($('#vai'))$('#vai').onclick=()=>{som('nivel');r()}};p()});
  S.time=sel.map(i=>novo(i,5));for(const i of sel)S.visto[i]=S.tem[i]=1;fecha();salva();explora();ocupado=true;
  await fala('Dona Nilá: Leve sua dupla até o mato alto da direita. Cada brilho é uma criatura, e a cor mostra o elemento.','Dona Nilá: Quando atacarem você, escolha entre esquivar e bloquear. Volte aqui se precisar de cura.');ocupado=false}

/* ---------- exploração ---------- */
function explora(){$('#capa').hidden=true;fecha();troca('mundo');musica('mundo');if(!brilhos.length)povoa();const l=$('#lugar');l.textContent='Clareira do Ipê';l.hidden=false;setTimeout(()=>l.hidden=true,1800)}
const quem=(x,y)=>GENTE.find(g=>!(g.id==='chefe'&&S?.f.chefe)&&(g.x===x&&g.y===y||g.bicho&&g.y===y&&g.x+1===x));
function livre(x,y){return'.,=f'.includes(cel(x,y))&&!GENTE.some(g=>g.x===x&&g.y===y)&&!(quem(x,y))}
let seg=null,rota=[];
const DIRS=[[0,1],[0,-1],[-1,0],[1,0]];
function tenta(dx,dy){
  if(ANDA.t<1||ocupado||modo!=='mundo')return false;ANDA.dir=DIRS.findIndex(d=>d[0]===dx&&d[1]===dy);
  if(!livre(S.x+dx,S.y+dy))return false;S.x+=dx;S.y+=dy;ANDA.fx=dx;ANDA.fy=dy;ANDA.t=0;return true}
function chegou(){if(cel(S.x,S.y)===',')som('passo');const b=brilhos.find(b=>b.x===S.x&&b.y===S.y);if(b){rota=[];selvagem(b)}}
function moveBrilhos(t){for(const b of brilhos){b.px+=(b.x-b.px)*.12;b.py+=(b.y-b.py)*.12;if(ocupado||t<(b.prox||0))continue;b.prox=t+1400+Math.random()*2600;const[dx,dy]=sorteia(DIRS),x=b.x+dx,y=b.y+dy;if(cel(x,y)===','&&!brilhos.some(o=>o!==b&&o.x===x&&o.y===y)&&!(S.x===x&&S.y===y))b.x=x,b.y=y}}
function caminho(tx,ty){const k=(x,y)=>y*MW+x,ant=new Map([[k(S.x,S.y),null]]),f=[[S.x,S.y]];while(f.length){const[x,y]=f.shift();if(x===tx&&y===ty){const r=[];let c=[x,y];while(ant.get(k(...c))){const p=ant.get(k(...c));r.unshift([c[0]-p[0],c[1]-p[1]]);c=p}return r}for(const[a,b]of DIRS){const n=[x+a,y+b];if(!ant.has(k(...n))&&livre(...n)){ant.set(k(...n),[x,y]);f.push(n)}}}return null}
let alvoFala=null;
cv.addEventListener('pointerdown',e=>{if(modo!=='mundo'||ocupado)return;const r=cv.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)/r.width*W+CAM.x)/Q),y=Math.floor(((e.clientY-r.top)/r.height*H+CAM.y)/Q);
  const g=quem(x,y)||quem(x,y+1);alvoFala=null;if(g){let m=null;for(const[a,b]of DIRS){const c=caminho(g.x+a,g.y+b);if(c&&(!m||c.length<m.length))m=c}if(m){rota=m;alvoFala=g;if(!m.length&&ANDA.t>=1)encara(g)}}else if(livre(x,y))rota=caminho(x,y)||[]});
function encara(g){alvoFala=null;const dx=Math.sign(g.x-S.x),dy=Math.sign(g.y-S.y);ANDA.dir=DIRS.findIndex(d=>d[0]===(dy?0:dx)&&d[1]===dy);conversa(g)}
function botaoA(){if(ocupado||modo!=='mundo')return;const[dx,dy]=DIRS[ANDA.dir],g=quem(S.x+dx,S.y+dy)||GENTE.find(g=>!(g.id==='chefe'&&S.f.chefe)&&Math.abs(g.x-S.x)+Math.abs(g.y-S.y)===1);if(g)encara(g)}

async function conversa(g){
  ocupado=true;rota=[];g.olha=[1,0,3,2][ANDA.dir];som('toque');
  try{
    if(g.id==='nila'){for(const c of S.time)c.hp=vidaMax(c);som('cura');salva();await fala('Dona Nilá: Senta um pouco. Pronto, todos descansados e com a vida cheia.')}
    else if(g.id==='ze')await loja();
    else if(S.f[g.id])await fala(`${g.n}: ${g.fim}`);
    else{
      await fala(g.bicho?g.diz:`${g.n}: ${g.diz}`);
      const v=await pergunta(cabec(g.bicho?'Mapingor, nível 10':`Desafiar ${g.n}?`)+`<div class="corpo"><div class="fest">${g.time.map(([i,l])=>`<div class="bx" style="border:0">${img(i)}<div><b>${BICHOS[i].n}</b><br>nível ${l} ${tag(BICHOS[i].t)}</div></div>`).join('')}</div>${g.bicho?'<p>Um chefe tem o dobro de vida e entra em fúria pela metade. Vá com três ou quatro companheiros perto do nível 9.</p>':''}<div class="esc"><button class="bt" data-v="s">Lutar</button><button class="bt s" data-v="n">Agora não</button></div></div>`);fecha();
      if(v==='s')await lutar({foes:g.time.map(([i,l])=>novo(i,l)),nome:g.bicho?null:g.n,g,esperto:1,bioma:g.bicho?'noite':'mata'})}
  }finally{ocupado=false}}
async function loja(){for(;;){const v=await pergunta(cabec('Venda do Seu Zé','<button data-v="x">Sair</button>')+`<div class="corpo"><p>Você tem <b>${S.din}</b> sementes.</p>${Object.entries(ITENS).map(([k,i])=>`<div class="bx"><div><b>${i.n}</b> (você tem ${S.itens[k]})<br>${i.txt}</div><button class="lk" data-v="${k}" ${S.din<i.p?'disabled':''}>${i.p}</button></div>`).join('')}</div>`);if(v==='x')return fecha();S.din-=ITENS[v].p;S.itens[v]++;som('bom');salva()}}
async function selvagem(b){ocupado=true;try{brilhos=brilhos.filter(o=>o!==b);await lutar({foes:[novo(b.id,b.lv)],selvagem:true,esperto:.6,bioma:'mata'});nasce(b.z)}finally{ocupado=false}}

/* ---------- batalha e recompensas ---------- */
async function lutar(o){
  musica(o.g?.bicho?'chefe':'luta');CENA.bioma=o.bioma;for(const f of o.foes)S.visto[f.id]=1;
  if(!S.time.some(c=>c.hp>0)){for(const c of S.time)c.hp=vidaMax(c)}
  const caidos=[],r=await batalha({...o,time:S.time,mochila:S.itens,ui:Object.assign(Object.create(TELA),{xp:async(B,c)=>{caidos.push(c)}})});
  let xp=caidos.reduce((s,c)=>s+xpDe(c,!o.selvagem),0),pr=0;if(r.fim==='encantou')xp+=xpDe(r.alvo,0);
  if(r.fim==='venceu'){S.vit++;pr=o.g?o.g.pr:6+o.foes[0].lv*2;S.din+=pr;if(o.g)S.f[o.g.id]=1}
  const novoBicho=r.fim==='encantou'?r.alvo:null;let foi='';
  if(novoBicho){S.tem[novoBicho.id]=1;const c={...novoBicho};if(S.time.length<4){S.time.push(c);foi='Entrou no seu time.'}else{S.ref.push(c);foi='Foi para o refúgio, porque o time está cheio.'}}
  const ganho=new Map();
  for(const c of S.time){if(c===S.time[S.time.length-1]&&novoBicho&&foi.startsWith('Entrou'))continue;const n=Math.round(xp*(r.B.parts.has(c)?1:.5));if(n&&c.lv<NIVEL_MAX){const de={id:c.id,lv:c.lv,p:c.xp/xpPara(c.lv)};ganho.set(c,{n,de,ev:ganhaXp(c,n)})}}
  if(r.fim==='perdeu'){for(const c of S.time)c.hp=vidaMax(c);S.x=5;S.y=19;ANDA.t=1;ANDA.dir=0}
  salva();
  if(r.fim==='perdeu'||r.fim==='venceu'||novoBicho||ganho.size){
    const tit={venceu:'Vitória!',perdeu:'Seu time caiu',encantou:`${novoBicho?BICHOS[novoBicho.id].n:''} encantado!`,fugiu:'Fuga'}[r.fim];som(r.fim==='perdeu'?'ruim':'nivel');
    const p=pergunta(cabec(tit)+`<div class="corpo">${novoBicho?`<div class="fest">${img(novoBicho.id,'grande')}<p>${foi}</p></div>`:''}${r.fim==='perdeu'?'<p>Dona Nilá trouxe todo mundo de volta e curou o time. O XP das criaturas que você venceu continua valendo.</p>':''}${pr?`<p>Você ganhou <b>${pr}</b> sementes.</p>`:''}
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
    const ok=await new Promise(r=>{const p=(rol=0)=>{folha.innerHTML=cabec('Arena de treino','<button id="sai">Sair</button>')+`<div class="corpo"><p>Monte um trio. Aqui não há XP nem perda: é só para testar.</p><h3>Nível</h3><div class="grade">${[5,7,10,14].map(n=>`<button data-l="${n}" class="${lv===n?'on':''}">${n}</button>`).join('')}</div><h3>Adversário</h3><div class="grade" style="grid-template-columns:repeat(3,1fr)">${[['um','1 criatura'],['rival','Trio rival'],['chefe','Mapingor']].map(([k,n])=>`<button data-f="${k}" class="${dif===k?'on':''}">${n}</button>`).join('')}</div><h3>Seu trio (${sel.length}/3)</h3><div class="grade">${ids.map(i=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}">${img(i)}${BICHOS[i].n}<br>${tag(BICHOS[i].t)}</button>`).join('')}</div></div><div style="padding:10px 16px calc(12px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px;border-top:3px solid var(--tinta)"><button class="bt s" id="sort">Sortear</button><button class="bt" id="ir" ${sel.length?'':'disabled'}>Lutar</button></div>`;folha.hidden=false;folha.querySelector('.corpo').scrollTop=rol;
      const re=()=>{som('toque');p(folha.querySelector('.corpo').scrollTop)};
      folha.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;re()});folha.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{dif=b.dataset.f;re()});
      folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=b.dataset.i;if(sel.includes(i))sel=sel.filter(q=>q!==i);else if(sel.length<3)sel.push(i);re()});
      $('#sort').onclick=()=>{sel=[...ids].sort(()=>Math.random()-.5).slice(0,3);re()};$('#ir').onclick=()=>{som('toque');r(true)};$('#sai').onclick=()=>{som('toque');r(false)}};p()});
    fecha();if(!ok){S=antes;return capa()}
    const foes=dif==='chefe'?[novo('mapingor',Math.max(5,lv))]:[...ids].sort(()=>Math.random()-.5).slice(0,dif==='um'?1:3).map(i=>novo(i,lv));
    musica(dif==='chefe'?'chefe':'luta');CENA.bioma=dif==='chefe'?'noite':'mata';
    const r=await batalha({time:sel.map(i=>novo(i,lv)),foes,treino:true,esperto:1,mochila:{garapa:2,guarana:1,rapadura:0},ui:TELA});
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
  album:()=>`<p>Encantadas: <b>${Object.keys(S.tem).length}</b> de ${Object.keys(BICHOS).length-1}. ${S.vit} vitórias.</p><div class="grade" style="margin-top:12px">${Object.entries(BICHOS).map(([k,b])=>`<div style="text-align:center;font-size:15px;overflow-wrap:anywhere"><img src="${S.tem[k]?sprite(k).url:sprite(k).durl}" style="opacity:${S.visto[k]||S.tem[k]?1:.25}" alt="">${S.visto[k]||S.tem[k]?b.n:'?'}</div>`).join('')}</div>`,
  guia:()=>`<h3>Uma rodada</h3><p>O adversário mostra o que vai fazer. Quem ataca rola d20 + Ataque. Quem defende vê o total e escolhe:</p><p><b>Esquivar</b> usa Agilidade: passou, dano zero; falhou, dano inteiro.</p><p><b>Bloquear</b> usa Defesa: passou, 1/3 do dano; falhou, 3/4.</p><p>20 natural no ataque dobra os dados. 20 natural na defesa contra-ataca. 1 natural no ataque deixa você exposto.</p>
  <h3>Inspiração</h3><p>Vem de defesas bem-sucedidas, críticos e tropeços. Gaste 1 para rolar dois d20 e ficar com o melhor, ou 2 para um combo.</p>
  <h3>Elementos</h3>${Object.entries(TIPOS).filter(([k])=>k!=='fera').map(([k,t])=>`<p>${tag(k)} forte contra ${t.forte.map(tag).join(' ')}</p>`).join('')}
  <h3>Combos</h3>${Object.entries(COMBOS).map(([k,c])=>`<div class="bx"><span><b>${c.n}</b> ${k.split('+').map(tag).join(' ')}<br>+${c.d.join('d')}${c.alvo?', '+c.alvo.map(q=>COND[q].n.toLowerCase()).join(' e '):''}${c.cura?', cura a dupla':''}${c.suga?', suga vida':''}${c.eu?', você fica '+COND[c.eu].n.toLowerCase():''}</span></div>`).join('')}<p>Dois do mesmo elemento fazem um Eco: +3d6.</p>
  <h3>Condições</h3>${Object.values(COND).map(c=>`<p><span class="tg" style="background:${c.c}">${c.n}</span> ${c.txt}</p>`).join('')}`,
  ajustes:()=>`<div class="esc"><button class="bt s" data-v="vel">Velocidade da batalha: ${S.vel===1?'normal':'rápida'}</button><button class="bt s" data-v="som">Som: ${S.mudo?'desligado':'ligado'}</button><button class="bt s" data-v="mus">Música: ${S.semMus?'desligada':'ligada'}</button></div><h3>Cópia do progresso</h3><p>O jogo salva sozinho neste aparelho. Se limpar os dados do Chrome, só o código abaixo recupera.</p><textarea id="cod" aria-label="Código do progresso" placeholder="Cole um código aqui para restaurar">${$C}</textarea><p>${AVISO}</p><div class="fila"><button class="lk" data-v="copia">Copiar código</button><button class="lk" data-v="cola">Restaurar</button></div><div class="esc" style="margin-top:22px"><button class="bt s" data-v="capa">Voltar à capa</button></div>`};
async function ficha(l,i){const c=l[i],b=BICHOS[c.id],tm=l===S.time,prx=b.g.find(g=>g[0]>c.lv);
  const v=await pergunta(cabec(b.n,'<button data-v="x">Voltar</button>')+`<div class="corpo">${img(c.id,'grande')}<p style="text-align:center">nível ${c.lv} ${tag(b.t)}</p><p style="margin-top:8px">${b.x}</p>${tabAts(c)}<p>Vida ${c.hp}/${vidaMax(c)}. XP ${c.xp}/${xpPara(c.lv)}.</p><p>Esquiva d20 ${sinal(at(c)[2]+prof(c.lv)-2)}, bloqueio d20 ${sinal(at(c)[1]+prof(c.lv))}${c.dd?`, mais 1d${dadoDef(c)} nos dois`:''}.</p><h3>Golpes</h3>${c.g.map(k=>linhaG(k,c)).join('')}${prx?`<p style="margin-top:8px">Próximo golpe no nível ${prx[0]}: ${GOLPES[prx[1]].n}.</p>`:''}${b.ev?`<p>Desperta no nível ${b.ev[1]}.</p>`:''}
  <div class="fila">${tm&&i?'<button class="lk" data-v="1">Pôr na frente</button>':''}${tm&&S.time.length>1?'<button class="lk" data-v="ref">Mandar ao refúgio</button>':''}${!tm&&S.time.length<4?'<button class="lk" data-v="vem">Trazer ao time</button>':''}</div>${!tm&&S.time.length>=4?'<p style="margin-top:10px">O time está cheio. Mande alguém ao refúgio primeiro.</p>':''}</div>`);
  if(v==='1')S.time.unshift(...S.time.splice(i,1));
  if(v==='ref'){if(S.time.some((q,j)=>j!==i&&q.hp>0))S.ref.push(...S.time.splice(i,1))}if(v==='vem')S.time.push(...S.ref.splice(i,1))}

/* ---------- entradas e laço ---------- */
const cruz=$('#cruz');
function lerCruz(e){const r=cruz.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;seg=Math.hypot(x,y)<r.width*.08?seg:Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];rota=[];alvoFala=null;pintaCruz()}
const pintaCruz=()=>cruz.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!seg&&b.dataset.d===seg.join()));
cruz.addEventListener('pointerdown',e=>{cruz.setPointerCapture(e.pointerId);lerCruz(e)});cruz.addEventListener('pointermove',e=>{if(seg&&cruz.hasPointerCapture(e.pointerId))lerCruz(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cruz.addEventListener(n,()=>{seg=null;pintaCruz()});
$('#bA').onclick=botaoA;$('#bM').onclick=()=>menu();
const TEC={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;if(TEC[e.key]&&modo==='mundo'&&folha.hidden){seg=TEC[e.key];rota=[];alvoFala=null;e.preventDefault()}else if(e.key==='Enter'||e.key===' '){if(!cx2.hidden){cx2.click();e.preventDefault()}else if(document.activeElement===document.body)botaoA()}else if(e.key==='Escape'&&folha.hidden)menu()});
addEventListener('keyup',e=>{if(TEC[e.key]&&seg&&TEC[e.key].join()===seg.join())seg=null});
addEventListener('blur',()=>{seg=null;pintaCruz()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)salva()});
let ult=0;
function laco(t){const dt=Math.min(50,t-ult);ult=t;animacoes(t);
  if(modo==='mundo'&&S){if(ANDA.t<1){ANDA.t=Math.min(1,ANDA.t+dt/165);if(ANDA.t>=1)chegou()}
    if(ANDA.t>=1&&!ocupado){if(seg)tenta(...seg);else if(rota.length){const p=rota.shift();if(!tenta(...p))rota=[]}else if(alvoFala)encara(alvoFala)}
    moveBrilhos(t);mundo(t)}
  else if(modo==='luta')luta(t);requestAnimationFrame(laco)}
document.fonts?.load('20px Jogo').catch(()=>{});
mede();capa();requestAnimationFrame(laco);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
