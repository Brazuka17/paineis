// Fluxo do jogo: progresso salvo, capa, exploração, menus e o que acontece antes e depois das batalhas.
const CHAVE='encantaria-v1';
let S=null,ocupado=false;
const zero=()=>({v:1,x:5,y:19,time:[],ref:[],f:{},visto:{},tem:{},itens:{pix:5,garapa:3,guarana:1,rapadura:1},din:50,lac:{},pd:{},sp:0,rec:0,fg:{},m:'clareira',dicas:{},len:{},eq:[],vit:0,vel:1,vm:3,vs:3,dif:'facil',usd:0,bv:{},ir:0,cert:0,med:0,ct:{},sc:0});
const MOEDA='<svg class="moeda" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#f8c820" stroke="#2a1a2e" stroke-width="2.500"/><circle cx="12" cy="12" r="6.800" fill="none" stroke="#a86a08" stroke-width="1.600"/><path d="M12 7.500l4 4.500-4 4.500-4-4.500z" fill="#a86a08"/></svg>';
// fora do Brasil o mesmo saldo aparece em BTC: 1.000 reais valem 1 BTC
const brl=n=>typeof MP==='object'&&MP.fora?`BTC ${(n/1000).toLocaleString('pt-BR',{minimumFractionDigits:3})}`:`BRL ${n.toLocaleString('pt-BR')}`;
function mostraBrl(){const e=$('#brl');if(!S||modo!=='mundo'){e.hidden=true;return}const v=brl(S.din);if(e.dataset.v!==v){if(e.dataset.v){e.classList.remove('pula');void e.offsetWidth;e.classList.add('pula')}e.dataset.v=v;e.innerHTML=MOEDA+v}e.hidden=false}
const salva=()=>{if(S)mostraBrl();if(S)try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}};
const num=(v,a,b,p)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.floor(+v))):p;
const limpaBicho=c=>{if(!c||!Object.hasOwn(BICHOS,c.id)||BICHOS[c.id].chefe)return null;const n={id:c.id,lv:num(c.lv,1,NIVEL_MAX,5),xp:num(c.xp,0,9999,0),da:num(c.da,0,3,0),dd:num(c.dd,0,3,0),vi:num(c.vi,0,50,0),nt:Object.hasOwn(NATUREZAS,c.nt)?c.nt:sorteia(Object.keys(NATUREZAS)),u:num(c.u,1,2e9,rola(2e9)),g:(Array.isArray(c.g)?c.g:[]).filter(k=>Object.hasOwn(GOLPES,k)).slice(0,4)};if(!n.g.length)n.g=golpesDe(n.id,n.lv);if(num(c.tp,0,50,0))n.tp=num(c.tp,0,50,0);if(ehFinal(n.id)){let pd=num(c.pd,0,6,0),mt=num(c.mt,0,6,0);if(pd>3){mt=pd;pd=pd>4?3:2}/* antes da v38 o metal ocupava o lugar da pedra */if(pd)n.pd=pd;if(mt>3)n.mt=mt}const ct=(Array.isArray(c.ct)?c.ct:[]).filter(k=>CARTAS[k]&&k.startsWith(BICHOS[n.id].t)).slice(0,5);if(ct.length)n.ct=soUmaLendaria(ct);n.hp=num(c.hp,0,vidaMax(n),vidaMax(n));return n};
// pedras guardadas: elemento + qualidade. A ordem não muda: os códigos de salvar dependem dela
const CHPD=['fogo','agua','mata','terra','vento','assombro'].flatMap(t=>[1,2,3].map(q=>t+q)).concat(['fogo','agua','mata','terra','vento','assombro'].flatMap(t=>[4,5,6].map(q=>t+q)));
// a Caneta do Prefeito abre mais duas vagas no time
const cabeTime=q=>listaItens(q?.eq).includes('caneta')?6:4;
// sem a caneta, quem sobra vai para o refúgio, mas nunca deixa o time sem ninguém de pé
function ajustaTime(q){const m=cabeTime(q);if(q.time.length<=m)return[];if(!q.time.slice(0,m).some(c=>c.hp>0)){const i=q.time.findIndex(c=>c.hp>0);if(i>=m)q.time.splice(m-1,0,...q.time.splice(i,1))}const f=q.time.splice(m);q.ref.push(...f);return f}
// Lê um progresso com desconfiança: só aceita criaturas, golpes e números válidos
function limpa(o){
  if(!o||o.v!==1||!Array.isArray(o.time)||!o.time.length)return null;const z=zero();
  const bi=limpaBicho;
  z.time=o.time.map(bi).filter(Boolean).slice(0,6);z.ref=(Array.isArray(o.ref)?o.ref:[]).map(bi).filter(Boolean).slice(0,500);if(!z.time.length)return null;
  const us=new Set([...z.time,...z.ref].map(c=>c.u));if(o.lac&&typeof o.lac==='object')for(const k of Object.keys(o.lac))if(/^\d+-\d+$/.test(k)&&k.split('-').every(u=>us.has(+u)))z.lac[k]=num(o.lac[k],0,99,0);
  if(o.dicas&&typeof o.dicas==='object')for(const k of Object.keys(o.dicas))if(/^[a-z0-9]{2,16}$/.test(k))z.dicas[k]=1;
    for(const k in ITENS)z.itens[k]=num(o.itens?.[k],0,99,0);if(o.itens&&o.itens.pix===undefined)z.itens.pix=5;for(const g of TODOS)if(o.f?.[g.id])z.f[g.id]=1;z.m=Object.hasOwn(MAPAS,o.m)&&abriu(o.m,z.f)?o.m:'clareira';z.x=num(o.x,0,MW-1,5);z.y=num(o.y,0,MH-1,19);if(!(z.f[MAPAS[z.m].chefe]?'.,=fP':'.,=f').includes(MAPAS[z.m].l[z.y][z.x])||MAPAS[z.m].gente.some(g=>g.x===z.x&&g.y===z.y)){z.x=5;z.y=19}for(const k in BICHOS){if(o.visto?.[k])z.visto[k]=1;if(o.tem?.[k])z.tem[k]=1}
  for(const k of CHPD){const n=num(o.pd?.[k],0,99,0);if(n)z.pd[k]=n}z.sp=num(o.sp,0,99,0);
  if(o.fg&&typeof o.fg==='object')for(const k of Object.keys(o.fg).slice(0,40)){const g=o.fg[k];if(/^[a-z]+\d?\+[a-z]+\d?$/.test(k)&&k.split('+').every(i=>Object.hasOwn(BICHOS,i))&&Array.isArray(g)){const q=g.filter(x=>typeof x==='string'&&Object.hasOwn(GOLPES,x)).slice(0,4);if(q.length)z.fg[k]=q}}z.rec=num(o.rec,0,999,0);z.din=num(o.din,0,99999,0);z.usd=num(o.usd,0,99999,0);z.ir=o.ir&&z.f.acordao?1:0;z.cert=o.cert&&z.ir?1:0;z.ct={};for(const k of CTS){const n=num(o.ct?.[k],0,99,0);if(n)z.ct[k]=n}z.sc=num(o.sc,0,9,0);z.inv=num(o.inv,0,100000,0);z.med=num(o.med,0,2,0);for(const g of TODOS)if(g.bicho&&!g.lenda&&!g.junto&&z.f[g.id]&&o.bv?.[g.id])z.bv[g.id]=1;z.vit=num(o.vit,0,99999,0);z.vel=RITMOS.includes(o.vel)?o.vel:o.vel===.5?.55:1;z.vm=num(o.vm,0,3,o.mudo||o.semMus?0:3);z.vs=num(o.vs,0,3,o.mudo?0:3);for(const k in LENDARIOS)if(o.len?.[k])z.len[k]=1;for(const g of TODOS)if(g.item&&z.f[g.id])z.len[g.item]=1;z.eq=listaItens(o.eq).filter(k=>z.len[k]);z.dif=Object.hasOwn(DIFICULDADES,o.dif)?o.dif:'facil';if(z.cert)z.eq=listaItens(Object.keys(z.len));for(const c of[...z.time,...z.ref])marcaTem(c.id,z);for(const k of Object.keys(z.tem))marcaTem(k,z);if(z.med&&ALBUM.some(k=>!z.tem[k]))z.med=0;ajustaTime(z);return z}
const chLaco=(a,b)=>[a.u,b.u].sort((x,y)=>x-y).join('-');
const laco=(a,b)=>S?.lac?.[chLaco(a,b)]||0;
// afinidade de dois do seu time, por partes
const afinDe=(a,b)=>{const e=comboDe(BICHOS[a.id].t,BICHOS[b.id].t).af,n=afNatureza(a.nt,b.nt),l=nivelLaco(laco(a,b));return{e,n,l,t:e+n+l}};
const carrega=()=>{try{return limpa(JSON.parse(localStorage.getItem(CHAVE)))}catch{return null}};
// Código curto do progresso: listas em vez de nomes, mais 4 dígitos de conferência contra cópia incompleta
// NUNCA mude a ordem destas listas: códigos já guardados dependem dela. Novidades entram sozinhas no fim.
const noFim=(l,o)=>[...l,...Object.keys(o).filter(k=>!l.includes(k))];
const IDS=noFim('brasito boitara botinho botarel curupinho currupai tatuira tatumbo redemunho guaralume capibrejo jaguareu ararajo jacarumbo tamanduque ipezim murucuta mulabrasa tuiuvento mapingor boitara3 botarel3 currupai3 tatumbo3 redemunho2 redemunho3 guaralume2 guaralume3 capibrejo2 capibrejo3 jaguareu2 jaguareu3 ararajo2 ararajo3 jacarumbo2 jacarumbo3 tamanduque2 tamanduque3 ipezim2 ipezim3 murucuta2 murucuta3 mulabrasa2 mulabrasa3 tuiuvento2 tuiuvento3 piranhim piranhim2 piranhim3 preguim preguim2 preguim3 saporim saporim2 saporim3 oncapintada boiuna ariranim ariranim2 ariranim3 garrotim garrotim2 garrotim3 quatim quatim2 quatim3 cervopan minhocao seriemim seriemim2 seriemim3 cupinzim cupinzim2 cupinzim3 pequinho pequinho2 pequinho3 emaceleste barao guaiamim guaiamim2 guaiamim3 bugim bugim2 bugim3 beijim beijim2 beijim3 micodourado cuca fullnayz chimarrim chimarrim2 chimarrim3 tuquim tuquim2 tuquim3 crioulim crioulim2 crioulim3 queroquero teiniagua'.split(' '),BICHOS),GOS=noFim('mordida fagulha labareda coivara jato remanso pororoca cipoada cipo seiva pedrada tremor soterrar rajada rodopio vendaval susto visagem pesadelo casca cantiga ginga fogareu tromba sapopema vocoroca furacao breu bote abraco galhada mergulho erupcao motosserra queimada acalanto feitico copia espirro tropeco labaviva setebrasas coracaobrasa solapino aguaviva trombario encontroaguas diluvio espinhofundo raizantiga matafechada furiafloresta lascapedra rachachao barranco terraengole corteseco assobiosaci olhofuracao milventos arrepio sugasombra sonopesado eclipse carbunculo encanto'.split(' '),GOLPES),NTS=Object.keys(NATUREZAS),DFS=Object.keys(DIFICULDADES),ITS=['pix','garapa','guarana','rapadura'];
const soma=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%1679616;return h.toString(36).padStart(4,'0')};
function geraCodigo(s){
  const todos=[...s.time,...s.ref],bi=c=>[IDS.indexOf(c.id),c.lv,c.xp,c.hp,c.da,c.dd,c.vi,NTS.indexOf(c.nt),c.g.map(k=>GOS.indexOf(k)),c.pd||0,(c.ct||[]).map(k=>CTS.indexOf(k)),c.tp||0,c.mt||0],lac=[];
  todos.forEach((a,i)=>todos.forEach((b,k)=>{const n=k>i&&s.lac[chLaco(a,b)];if(n)lac.push([i,k,n])}));
  const b=btoa(JSON.stringify([s.x,s.y,s.time.map(bi),s.ref.map(bi),lac,s.din,s.vit,ITS.map(k=>s.itens[k]),Object.keys(s.f),IDS.map(k=>s.tem[k]?2:s.visto[k]?1:0).join(''),Object.keys(s.dicas),DFS.indexOf(s.dif),Object.keys(s.len),s.eq,s.m,CHPD.map(k=>s.pd?.[k]||0),s.usd||0,Object.keys(s.bv||{}),s.ir?1:0,s.cert?1:0,s.med||0,CTS.map(k=>s.ct?.[k]||0),[s.rec||0,s.sp||0,s.sc||0,s.inv||0],s.fg||{}])).replace(/=+$/,'');
  return`ENC1.${b}.${soma(b)}`}
function leCodigo(txt){
  try{const t=String(txt).replace(/\s+/g,'');if(!t.startsWith('ENC1.'))return limpa(JSON.parse(atob(t)));
    const[,b,h]=t.split('.');if(soma(b)!==h)return null;const[x,y,tm,rf,lac,din,vit,it,f,al,dc,df,ln=[],eq=[],mp='clareira',pds=[],usd=0,bv=[],ir=0,cert=0,med=0,cts=[],[rec,sp,sc,inv]=[],fg={}]=JSON.parse(atob(b));let u=1+rola(1e9);
    const bi=q=>({id:IDS[q[0]],lv:q[1],xp:q[2],hp:q[3],da:q[4],dd:q[5],vi:q[6],nt:NTS[q[7]],g:q[8].map(k=>GOS[k]),pd:q[9]||0,ct:(q[10]||[]).map(k=>CTS[k]),tp:q[11]||0,mt:q[12]||0,u:u++}),time=tm.map(bi),ref=rf.map(bi),todos=[...time,...ref],L={};for(const[i,k,n]of lac)L[chLaco(todos[i],todos[k])]=n;
    const m=v=>Object.fromEntries(IDS.map((k,i)=>[k,+al[i]>=v]));
    return limpa({v:1,rec,sp,sc,inv,fg,x,y,time,ref,lac:L,din,vit,usd,ir,cert,med,ct:Object.fromEntries(CTS.map((k,i)=>[k,cts[i]||0])),bv:Object.fromEntries((Array.isArray(bv)?bv:[]).map(k=>[k,1])),itens:Object.fromEntries(ITS.map((k,i)=>[k,it[i]])),f:Object.fromEntries(f.map(k=>[k,1])),visto:m(1),tem:m(2),dicas:Object.fromEntries(dc.map(k=>[k,1])),dif:DFS[df],len:Object.fromEntries(ln.map(k=>[k,1])),eq,m:mp,pd:Object.fromEntries(CHPD.map((k,i)=>[k,pds[i]||0]))})
  }catch{return null}}
async function telaSalvar(){
  salva();const cod=geraCodigo(S);let msg='';const copia=async()=>{try{await navigator.clipboard.writeText(cod);msg='Código copiado! Agora cole no bloco de notas do celular.'}catch{msg='Não consegui copiar sozinho. Toque no código, selecione tudo e copie.'}};await copia();som('bom');
  for(;;){const v=await pergunta(cabec('Jogo salvo!','<button data-v="x">Fechar</button>')+`<div class="corpo"><p>Salvo neste celular. Guarde também o código abaixo: ele recupera este jogo em outro celular ou se você reinstalar.</p><textarea id="cods" readonly aria-label="Código do jogo salvo" style="height:150px;margin:12px 0 8px">${cod}</textarea><p><b>${msg}</b></p><div class="esc"><button class="bt" data-v="c">Copiar de novo</button>${navigator.share?'<button class="bt s" data-v="s">Enviar para um app<small>Notas, WhatsApp, e-mail...</small></button>':''}</div><h3>Para recuperar</h3><p>Na capa do jogo, toque em <b>Recuperar jogo salvo</b> e cole o código.</p><p>O código guarda o jogo como está agora. Salve de novo quando avançar.</p></div>`);
    if(v==='x')return;if(v==='c')await copia();if(v==='s')try{await navigator.share({title:'Curumim x Monstros',text:cod});msg='Enviado.'}catch{}}}
async function telaRecuperar(){
  let msg='';for(;;){const v=await pergunta(cabec('Recuperar jogo salvo','<button data-v="x">Voltar</button>')+`<div class="corpo"><p>Cole aqui o código que você guardou. Ele começa com ENC1.</p><textarea id="codr" aria-label="Código do jogo salvo" style="height:150px;margin:12px 0 8px" placeholder="ENC1..."></textarea><p style="color:#b02c16"><b>${msg}</b></p><div class="esc"><button class="bt" data-v="r">Recuperar</button><button class="bt s" data-v="p">Colar da memória do celular</button></div></div>`);
    if(v==='x')return null;let t=$('#codr').value;if(v==='p')try{t=await navigator.clipboard.readText()}catch{msg='O celular não deixou colar sozinho. Segure o dedo na caixa e escolha Colar.';continue}
    const n=leCodigo(t);if(!n){msg='Código inválido ou incompleto. Copie de novo, do ENC1 até o fim.';continue}
    const at=carrega();if(at){const q=await pergunta(cabec('Trocar o jogo atual?')+`<div class="corpo"><p>Jogo do código: ${n.time.map(c=>`${BICHOS[c.id].n} nv ${c.lv}`).join(', ')}. ${brl(n.din)}.</p><p>Jogo deste celular: ${at.time.map(c=>`${BICHOS[c.id].n} nv ${c.lv}`).join(', ')}. ${brl(at.din)}.</p><div class="esc"><button class="bt" data-v="s">Usar o jogo do código</button><button class="bt s" data-v="n">Manter o deste celular</button></div></div>`);if(q!=='s')return null}
    return n}}
const opcoes=()=>{VEL=S.vel;volumes(S.vm,S.vs)};
const folhaAberta=()=>abafa(modo==='mundo'&&!$('#folha').hidden&&faixa!=='venda');new MutationObserver(folhaAberta).observe($('#folha'),{attributes:true,attributeFilter:['hidden']});

/* ---------- conversa ---------- */
const cx2=$('#caixa');
const fala=(...ts)=>ts.reduce((p,t)=>p.then(()=>umaFala(t)),Promise.resolve());
const folha=$('#folha');
const fecha=()=>{folha.hidden=true;folha.innerHTML=''};
// Folha com botões; devolve o data-v tocado
const pergunta=html=>new Promise(r=>{folha.innerHTML=html;folha.hidden=false;folha.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{som('toque');r(b.dataset.v)})});
const img=(id,c='')=>`<img class="${c}${BICHOS[id].lenda?' lnd':''}" src="${sprite(id).url}" alt="">`;

/* ---------- capa ---------- */
// prévia dos gráficos novos (fofo.js): liga ou desliga e abre de novo
const fofoLigado=()=>{try{return localStorage.getItem('encantaria-fofo')!=='0'}catch{return false}};
const trocaGraf=()=>{som('toque');salva();try{localStorage.setItem('encantaria-fofo',fofoLigado()?'0':'1')}catch{}location.reload()};
// iPhone e iPad: o Safari apaga o que foi salvo se o jogo passar dias sem abrir, a não ser que esteja na Tela de Início
const maca=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1,instalado=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
for(const e of['gesturestart','gesturechange'])document.addEventListener(e,q=>q.preventDefault(),{passive:false}); // sem zoom de pinça
navigator.storage?.persist?.().catch(()=>{});
function capa(){
  musica('titulo');limpaAtores();LU.b='capa';LU.eq=carrega()?.eq||[];troca('capa');
  for(const[i,id,x,z,l,e]of[[0,'jaguareu',-1.75,-.7,0,1],[1,'boitara',1.75,-.5,1,1.05]]){const a=poeAtor('capa'+i,id,l,0,e);a.x=x;a.z=z}
  $('#capa').hidden=false;
  const s=carrega();$('#capaBt').innerHTML=`${s?'<button class="bt" id="cont">Continuar</button>':''}<button class="bt ${s?'s':''}" id="nova">${s?'Nova aventura':'Começar aventura'}</button>${s?'<button class="bt s" id="dupla">Jogar em dupla online<small>Você e um amigo, na mesma história</small></button>':''}<button class="bt s" id="arena">Arena de treino<small>Escolha qualquer criatura e teste batalhas</small></button><div class="par"><button class="bt s" id="recup">Recuperar<small>jogo salvo</small></button><button class="bt" id="graf">Gráficos ${fofoLigado()?'antigos<small>voltar aos pixels</small>':'novos<small>estilo Fofo</small>'}</button></div>${maca&&!instalado?'<p class="ver">No iPhone, toque em Compartilhar e em <b>Adicionar à Tela de Início</b>. Assim o seu jogo não se apaga.</p>':''}<p class="ver">versão ${VERSAO}</p>`;
  $('#graf').onclick=trocaGraf;
  $('#recup').onclick=async()=>{som('toque');const n=await telaRecuperar();fecha();if(n){S=n;opcoes();brilhos=[];salva();som('nivel');explora()}};
  if(s)$('#cont').onclick=async()=>{S=s;opcoes();som('toque');if(!S.dicas.historia)await historia();explora();await treinosPendentes()};
  if(s)$('#dupla').onclick=()=>{S=s;opcoes();som('toque');dupla()};
  $('#nova').onclick=async()=>{som('toque');if(s&&await pergunta(cabec('Nova aventura')+'<div class="corpo"><p>Isso apaga o progresso atual deste aparelho.</p><div class="esc"><button class="bt" data-v="s">Apagar e começar de novo</button><button class="bt s" data-v="n">Manter meu progresso</button></div></div>')!=='s')return fecha();inicio()};
  $('#arena').onclick=()=>{som('toque');arena()}}
const cabec=(t,x='')=>`<div class="top"><h2>${t}</h2>${x}</div>`;

async function inicio(){
  S=zero();opcoes();await historia();const op=['brasito','botinho','curupinho','tatuira','redemunho','murucuta'];let sel=[];
  await new Promise(r=>{const p=()=>{const cb=sel.length===2?comboDe(BICHOS[sel[0]].t,BICHOS[sel[1]].t):null;
    folha.innerHTML=cabec('Escolha dois companheiros')+`<div class="corpo"><p>Dois elementos juntos formam um combo. Troque os pares e veja qual você prefere.</p><div class="grade" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:14px 0">${op.map(i=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}">${img(i)}<b style="font-size:17px">${BICHOS[i].n}</b><br>${tag(BICHOS[i].t)}</button>`).join('')}</div>${cb?`<div style="background:${TIPOS[BICHOS[sel[0]].t].c};color:#fff;border-radius:9px;padding:12px;margin-bottom:12px"><b style="font-size:23px">${cb.n}</b><br>${cb.txt}. Esta dupla: <b>${dicaAf(cb.af)}</b> (${maisMenos(cb.af)}). Bônus de ${cb.d.join('d')}${cb.alvo?', deixa '+cb.alvo.map(c=>COND[c].n.toLowerCase()).join(' e '):''}${cb.cura?', cura a dupla':''}${cb.eu?', a dupla fica '+COND[cb.eu].n.toLowerCase():''}.</div><button class="bt" id="vai" style="width:100%">Partir com esta dupla</button>`:sel.length?`<p>${BICHOS[sel[0]].x}</p>`:''}</div>`;folha.hidden=false;
    folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');const i=b.dataset.i;sel=sel.includes(i)?sel.filter(q=>q!==i):[...sel.slice(-1),i];p()});if($('#vai'))$('#vai').onclick=()=>{som('nivel');r()}};p()});
  S.time=sel.map(i=>novo(i,6));for(const i of sel)marcaTem(i);fecha();salva();explora();ocupado=true;
  const v=await pergunta(cabec('Quer aprender a jogar?')+`<div class="corpo"><p>Dona Nilá dá uma aula rápida: como ler os dados, uma captura e uma batalha em dupla. A criatura da aula fica com você.</p><div class="esc"><button class="bt" data-v="s">Fazer o tutorial</button><button class="bt s" data-v="n">Pular<small>Dá para fazer depois em START, aba Guia</small></button></div></div>`);fecha();
  if(v==='s')await tutorial();else{S.dicas.aula=1;await fala('Dona Nilá: O mato da direita tem criaturas fracas, boas para começar.')}
  ocupado=false}

/* ---------- tutorial ---------- */
// Cartão com destaque sobre uma parte da tela. Cada dica aparece uma vez só.
async function dica(id,tit,txt,sel){
  if(!S||S.dicas[id]||BAT?.op.treino)return;S.dicas[id]=1;const d=$('#dica'),A=$('#app').getBoundingClientRect(),e=sel&&$(sel),q=e&&!e.closest('[hidden]')&&e.getBoundingClientRect();
  d.innerHTML=`${q?`<div class="furo" style="left:${q.left-A.left-5}px;top:${q.top-A.top-5}px;width:${q.width+10}px;height:${q.height+10}px"></div>`:'<div class="furo" style="left:-9px;top:-9px;width:0;height:0"></div>'}<div class="cartao"><h3>${tit}</h3><div>${txt}</div><button class="bt">Entendi</button></div>`;d.hidden=false;
  const c=d.querySelector('.cartao'),h=c.offsetHeight;let y=(A.height-h)/2;if(q){const cima=q.top-A.top,baixo=A.bottom-q.bottom;y=cima>baixo?Math.max(10,cima-h-18):Math.min(A.height-h-10,q.bottom-A.top+18)}c.style.top=y+'px';
  await new Promise(r=>d.querySelector('.bt').onclick=()=>{som('toque');d.hidden=true;d.innerHTML='';r()});salva()}
let naDica=false;
const emOrdem=async f=>{if(naDica||!S)return;naDica=true;try{await f()}finally{naDica=false}};
const dicasVez=(B,l)=>emOrdem(async()=>{const f=B.mira;
  await dica('ficha','Olhe o adversário','Aqui ficam a vida e o elemento dele. A faixa escura mostra <b>o golpe que ele prepara</b> e em quem.','#hudF');
  await dica('golpes','Escolha um golpe','<b>Vermelho</b> é o bônus de acerto: soma no d20 e decide se o golpe entra. <b>Laranja</b> são os dados de dano: quanto de vida ele tira. <b>Forte!</b> é vantagem de elemento, dano 1,5x. <b>Fraco</b> é o contrário: metade do dano.','.gp');
  if(B.rodada>1)await dica('insp','Inspiração','Você ganha ao se defender bem ou tirar um crítico. Gaste 1 para <b>rolar com vantagem</b>: dois dados, vale o melhor.','.insp');
  if(B.op.selvagem&&!daPix(f)&&(B.op.aula||f.c.hp<vidaMax(f.c)*.7))await dica('leve','Quer capturar?','Deixe o <b>golpe leve</b> ligado. Ele tira metade do dano e nunca derruba a criatura.','#lev');
  if(B.op.selvagem&&daPix(f)&&B.op.mochila?.pix>0)await dica('pix','Hora do PIX!','A vida dela está abaixo de 20%. Toque em <b>PIX</b> e role o dado para capturar. Quanto menos vida, maior a chance.','.pixon');
  if($('.bfus'))await dica('fusao','Fusão','<b>Uma vez por luta.</b> Dois monstros viram um só por 3 turnos, e as vidas se somam.','.bfus');
  if($('.bmec'))await dica('mecha','Smart Mecha','<b>Uma vez por luta.</b> O Curumim entra no robô e luta 3 turnos no lugar deste monstro.','.bmec');
  if($('.bvid'))await dica('video','Smart Phone','<b>Uma vez por luta.</b> Alguém da reserva ataca por vídeo, e a sua vez continua.','.bvid');
  if(B.op.tam===2){await dica('alvo','Batalha em dupla','Contra treinadores são dois contra dois. Toque na ficha de um rival para <b>escolher o alvo</b>.','#hudF');
    if(B.podeCombo(l))await dica('combo','Ataque duplo','O <b>ataque duplo</b> junta os golpes das suas duas criaturas. Dá para usar rodada sim, rodada não. A <b>afinidade</b> entra no dado dourado: alta, sai forte; baixa, pode desandar.','.cb')}});
const dicasDefesa=(B,o)=>emOrdem(()=>dica('defesa','Defenda-se!','<b>Esquivar</b> é tudo ou nada: zero de dano ou dano inteiro. <b>Bloquear</b> sempre reduz o dano. O seu <b>escudo azul</b> precisa igualar ou passar o ataque.','.dfs'));
// Aula de dados: a matemática de um golpe, do d20 até a vida que sai, e uma rolagem de treino com as regras de verdade
async function aulaDados(){
  const n=c=>`<b class="k${c[0]}">${c.slice(1)}</b>`,conta=(...p)=>`<div class="cta">${p.join('')}</div>`,op=t=>`<i>${t}</i>`,tot=t=>`<b class="ktot">${t}</b>`,pc=v=>Math.round(v*100);
  const c=S.time[0]||novo('brasito',6),a=lutador(c,0),b=lutador(novo('tatuira',Math.max(3,c.lv)),1),k=c.g.find(q=>GOLPES[q].d)||'mordida',g=GOLPES[k],[qd,fd]=dados(a,g),ba=bAtq(a,g),bb=bBlo(b),fx=danoFixo(a),x=efic(g.t,tipo(b));let treino='';
  const rolagem=()=>{const r=rola(20),t=r+ba,d=rola(20),u=d+bb,ok=d===20||d!==1&&u>=t;som('dado');
    if(r===1){som('ruim');return `<h3>1. Acerto</h3>${conta(dAtq(r),op('+'),n('v'+ba),op('='),tot(t))}<p><b>1 natural!</b> ${BICHOS[c.id].n} tropeça: o golpe falha e ele fica exposto. Role de novo.</p>`}
    const cr=r===20,ds=rolaL(cr?qd*2:qd,fd),sm=somaL(ds)+fx,m=ok?1/3:.75,f=Math.max(1,Math.floor(sm*x*m));som(ok?'ruim':'bom');
    return `<h3>1. Acerto</h3>${conta(dAtq(r),op('+'),n('v'+ba),op('='),tot(t))}${cr?'<p><b>20 natural, crítico!</b> Os dados de dano dobram.</p>':''}
    <h3>2. A Tatuíra bloqueia</h3>${conta(dDef(d),op('+'),n('a'+bb),op('='),tot(u))}<p>${d===20?'20 natural: a defesa sempre vence':d===1?'1 natural: a defesa sempre falha':`${u} ${u>=t?'alcança':'não alcança'} ${t}`}. ${ok?'Bloqueou: passa 1/3 do dano.':'O bloqueio falhou: passam 3/4 do dano.'}</p>
    <h3>3. Dano</h3>${conta(...ds.slice(0,4).map(v=>dDano(v)),op('+'),n('l'+fx),op('='),tot(sm))}${conta(tot(sm),...(x!==1?[op('×'),n('t'+String(x).replace('.',','))]:[]),op('×'),n('a'+(ok?'0,33':'0,75')),op('='),`<b class="kvida">−${f} de vida</b>`)}`};
  const P=[
    ['Todo golpe tem 3 passos',`<p>Cada golpe responde a três perguntas, sempre nesta ordem:</p><div class="pas">${dAtq(20)}<p><b>1. Acertou?</b> Dado <b class="kv">vermelho</b>, de quem ataca.</p></div><div class="pas">${dDef(20)}<p><b>2. Defendeu?</b> Escudo <b class="ka">azul</b>, de quem se defende.</p></div><div class="pas">${dDano(8)}<p><b>3. Quanto dói?</b> Dados <b class="kl">laranja</b>, a vida que sai.</p></div><p>"2d8+6" quer dizer: role <b>2</b> dados de <b>8</b> lados e some <b>6</b>.</p>`],
    ['1. O ataque',`<p>Role um dado de 20 lados (d20) e some o bônus de acerto. É o número do quadrinho vermelho no botão do golpe.</p>${conta(dAtq(13),op('+'),n('v5'),op('='),tot(18))}<p>18 é a força do ataque. É o número que a defesa precisa alcançar.</p><p><b>Tirou 20:</b> crítico, o dobro de dados de dano.<br><b>Tirou 1:</b> tropeça, erra e fica exposto.</p>`],
    ['2. A defesa',`<p>Quem apanha também rola d20 e soma o bônus. <b>Se empatar ou passar, a defesa vence.</b></p>${conta(dDef(9),op('+'),n('a4'),op('='),tot(13))}<p>13 não alcança 18: o golpe entrou.</p><table class="mat tdef"><tr><td></td><th style="background:#2f9aa6">Esquivar</th><th style="background:#2469c9">Bloquear</th></tr><tr><td>Defendeu</td><td class="f">nenhum dano</td><td class="f">1/3 do dano</td></tr><tr><td>Falhou</td><td class="w">dano inteiro</td><td>3/4 do dano</td></tr></table><p>Esquivar é aposta. Bloquear é seguro.</p><p>Quem treina defesa soma mais um dado (d4, d6 ou d8) nas duas contas.</p>`],
    ['3. O dano',`<p>Um golpe <b>2d8+6</b>: some os dados e o bônus.</p>${conta(dDano(5),dDano(7),op('+'),n('l6'),op('='),tot(18))}<p>Depois vêm os multiplicadores. Aqui, elemento forte e bloqueio que falhou:</p>${conta(tot(18),op('×'),n('t1,5'),op('×'),n('a0,75'),op('='),'<b class="kvida">−20 de vida</b>')}<p>Deu 20,25: o jogo arredonda para baixo. Elemento forte é ×1,5 e fraco é ×0,5. No modo fácil e no normal ainda entra um ajuste a seu favor.</p>`],
    ['De onde vem a %',`<p>Ataque de <b>18</b> e seu bônus de defesa é <b>4</b>. Você precisa tirar pelo menos <b>14</b> no dado (18 − 4).</p><div class="faces">${Array.from({length:20},(_,i)=>`<i class="${i>=13?'on':''}">${i+1}</i>`).join('')}</div><p>São 7 números bons em 20: <b>7 ÷ 20 = 35%</b>.</p><p><b>Com vantagem</b> você rola dois dados e fica com o melhor. Só falha se os dois falharem: 65% × 65% = 42%. A chance sobe para <b>58%</b>.</p><p>É por isso que vale guardar Inspiração para a hora difícil.</p>`],
    ['Agora role você',null]];
  for(let i=0;i<P.length;){const[t,h]=P[i],u=i===P.length-1;if(u&&!treino)treino=rolagem();
    const v=await pergunta(cabec(t,'<button data-v="x">Pular</button>')+`<div class="corpo aula">${h||`<p>${BICHOS[c.id].n} usa <b>${g.n}</b> (acerto +${ba}, dano ${qd}d${fd}+${fx}) numa Tatuíra que bloqueia. Veja a conta inteira:</p>${treino}`}</div><div class="pe">${u?'<button class="bt s" data-v="r">Rolar de novo</button>':i?'<button class="bt s" data-v="v">Voltar</button>':'<button class="bt s" data-v="t">Direto ao treino</button>'}<button class="bt" data-v="s">${u?'Entendi':'Seguir'}</button></div>`);
    if(v==='x')break;if(v==='r'){treino=rolagem();continue}if(v==='t'){i=P.length-1;continue}i+=v==='v'?-1:1}
  fecha()}
async function tutorial(){
  const rep=!!S.dicas.aula;for(const k of['ficha','golpes','insp','leve','pix','alvo','combo','defesa','start','brl','album','mato'])delete S.dicas[k];
  for(const c of S.time)c.hp=vidaMax(c);const pix=S.itens.pix;S.itens.pix=Math.max(3,pix);
  await fala('Dona Nilá: Antes de lutar, entenda os dados. É conta de somar, prometo.');await aulaDados();
  await fala('Dona Nilá: Primeira lição: capturar. Enfraqueça a Tatuíra e faça um PIX.');
  await lutar({foes:[novo('tatuira',3)],selvagem:true,esperto:.2,bioma:'mata',aula:1,rep});S.itens.pix=pix;
  for(const c of S.time)c.hp=vidaMax(c);
  if(S.time.length>1){await fala('Dona Nilá: Muito bem! Segunda lição: lutar em dupla.');
    await lutar({tam:2,foes:[novo('ararajo',3),novo('ipezim',3)],nome:'Dona Nilá',insp:3,esperto:.2,bioma:'mata',aula:2,rep});for(const c of S.time)c.hp=vidaMax(c)}
  S.dicas.aula=1;salva();
  await dica('brl','Seu dinheiro','<b>BRL</b> é a moeda do jogo. Você ganha vencendo lutas e gasta com o Seu Zé, na barraca listrada: PIX, garapa e mais.','#brl');
  await dica('start','Botão START','Aqui você escolhe a <b>dupla da batalha</b>, vê as vantagens de cada <b>elemento</b>, o álbum, o guia e os ajustes. Perdido? A aba <b>Diário</b> diz para onde ir.','#bM');
  await dica('album','A grande meta',`Capture ou evolua <b>todos os ${ALBUM.length} monstros</b> para completar o Álbum. O prêmio é a <b>Medalha do Aventureiro</b>, que tira vida dos rivais no começo da luta. Está em START, aba Álbum.`,'#bM');
  await dica('mato','Agora é com você','Ande com as setas ou tocando no mapa. No <b>mato da direita</b> as criaturas são fracas. Encoste em uma para lutar. Volte à Dona Nilá para se curar.','#cruz')}

/* ---------- exploração ---------- */
function explora(){usaMapa(S.m);if(PIER)PIER.visible=!!S.f.acordao;$('#capa').hidden=true;fecha();troca('mundo');temaLugar();if(!brilhos.length)povoa();mostraBrl();const l=$('#lugar');l.textContent=MP.nome;l.hidden=false;setTimeout(()=>l.hidden=true,1800)}
const quem=(x,y)=>GENTE.find(g=>aVista(g)&&(g.x===x&&g.y===y||g.bicho&&g.y===y&&g.x+1===x));
function livre(x,y){return'.,=f'.includes(cel(x,y))&&!quem(x,y)}
let seg=null,rota=[];
const DIRS=[[0,1],[0,-1],[-1,0],[1,0]];
function tenta(dx,dy){
  if(ANDA.t<1||ocupado||modo!=='mundo')return false;ANDA.dir=DIRS.findIndex(d=>d[0]===dx&&d[1]===dy);
  if(!livre(S.x+dx,S.y+dy))return false;ANDA.atras2=ANDA.atras;ANDA.atras=[S.x,S.y];S.x+=dx;S.y+=dy;ANDA.fx=dx;ANDA.fy=dy;ANDA.t=0;return true}
async function viaja(para){
  ocupado=true;rota=[];alvoFala=null;seg=null;pintaCruz();const multa=nacao(para)!==nacao(S.m)?await imigracao(para)||0:0;som('flauta');const c=$('#clarao');if(!calmo)await c.animate([{opacity:0},{opacity:1}],{duration:260,fill:'forwards'}).finished;
  S.y=S.y===0?MH-2:1;S.m=para;S.din-=Math.min(S.din,multa);ANDA.atras=ANDA.atras2=null;ANDA.t=1;MU&&(MU.pronto=false);explora();salva();c.getAnimations().forEach(a=>a.cancel());
  await tresDados();fecha();
  if(MP.chegada&&!S.dicas[para]){S.dicas[para]=1;await fala(...MP.chegada);salva()}if(esperaCaneta())await dalvaChega();ocupado=false}
// Mata Atlântica em diante: Dalva vem correndo e entrega a caneta que dois homens de colarinho branco perderam
const esperaCaneta=()=>!S.len.caneta&&Object.keys(MAPAS).indexOf(S.m)>=4;
async function dalvaChega(){
  rota=[];seg=null;const ant=ocupado;ocupado=true;let o=null,cam=[];
  try{
    for(let i=0;i<60&&!(MU&&modo==='mundo'&&MU.eu.parent);i++)await new Promise(q=>setTimeout(q,50));
    // caminho de verdade até você: procura uma casa livre a uns 6 passos
    const de=new Map([[S.x+','+S.y,null]]),fila=[[S.x,S.y,0]];let fim=null;while(fila.length){const[x,y,d]=fila.shift();if(d)fim=[x,y];if(d>=6)break;for(const[a,b]of DIRS){const k=(x+a)+','+(y+b);if(!de.has(k)&&livre(x+a,y+b)&&!brilhos.some(q=>q.x===x+a&&q.y===y+b)){de.set(k,[x,y]);fila.push([x+a,y+b,d+1])}}}
    for(let p=fim;p&&!(p[0]===S.x&&p[1]===S.y);p=de.get(p.join()))cam.push(p);
    if(cam.length&&MU){o=gente3d(DALVA.cor);const c=MU.c;o.dono=c;c.add(o);o.position.set(cam[0][0]+.5,0,cam[0][1]+.5)}
    som('passo');await fala('Alguém vem correndo pela trilha e acena para você.');
    const anda=async l=>{for(let i=1;i<l.length;i++){const[a,b]=l[i-1],[x,y]=l[i],d=DIRS.findIndex(q=>q[0]===x-a&&q[1]===y-b);som('passo');await anima(calmo?60:210,k=>{o.position.set(a+(x-a)*k+.5,Math.abs(Math.sin(k*Math.PI))*.09,b+(y-b)*k+.5);o.quadro(d,k<.5?1:3)})}};
    if(o){await anda(cam);const[x,y]=cam.at(-1);ANDA.dir=Math.max(0,DIRS.findIndex(q=>q[0]===x-S.x&&q[1]===y-S.y));o.quadro([1,0,3,2][ANDA.dir],0)}
    await fala('Dalva: Ei, Curumim! Espera aí!','Dalva: Passaram dois homens bem vestidos por aqui, de colarinho branco. Andavam depressa, olhando para trás.','Dalva: Eles derrubaram isto na mata, sem querer. Eu achei no meio das folhas.','Dalva: É a Caneta do Prefeito. Com ela se assina qualquer papel, até licença para andar com mais monstros.');
    S.len.caneta=1;S.eq=listaItens([].concat(S.eq||[],'caneta'));salva();await window.prontoItens?.(visual());SALA?.mandaEu?.();som('item');
    await pergunta(cabec('Item lendário!')+`<div class="corpo"><div class="fest"><img class="grande ganhou" src="${retrato(visual())}" alt="Curumim com a Caneta do Prefeito"><p><b>${LENDARIOS.caneta.n}</b></p></div><p>${LENDARIOS.caneta.txt}</p><p>Ela já está equipada. Escolha quem ocupa as 2 vagas novas em START, no botão <b>Organizar time e refúgio</b>.</p><div class="esc"><button class="bt" data-v="k">Continuar</button></div></div>`);fecha();
    await fala('Dalva: Tome cuidado com aqueles dois. Quem perde uma caneta dessas volta para buscar.');
    if(o)await anda([...cam].reverse())
  }finally{o?.dono?.remove(o);ocupado=ant}}
function chegou(){if(MP.l[S.y][S.x]==='G'){if(!S.y&&MP.mundo)return portaMundo();if(MP.fora)return aeroporto();const p=S.y?MP.sul:MP.norte;if(p)return viaja(p)}if(cel(S.x,S.y)===',')som('passo');const b=brilhos.find(b=>b.x===S.x&&b.y===S.y);if(b){rota=[];selvagem(b)}else if(esperaCaneta()&&!ocupado)dalvaChega()}
function moveBrilhos(t){for(const b of brilhos){b.px+=(b.x-b.px)*.12;b.py+=(b.y-b.py)*.12;if(ocupado||t<(b.prox||0))continue;b.prox=t+1400+Math.random()*2600;const[dx,dy]=sorteia(DIRS),x=b.x+dx,y=b.y+dy;if(cel(x,y)===','&&!brilhos.some(o=>o!==b&&o.x===x&&o.y===y)&&!(S.x===x&&S.y===y))b.x=x,b.y=y}}
function caminho(tx,ty){const k=(x,y)=>y*MW+x,ant=new Map([[k(S.x,S.y),null]]),f=[[S.x,S.y]];while(f.length){const[x,y]=f.shift();if(x===tx&&y===ty){const r=[];let c=[x,y];while(ant.get(k(...c))){const p=ant.get(k(...c));r.unshift([c[0]-p[0],c[1]-p[1]]);c=p}return r}for(const[a,b]of DIRS){const n=[x+a,y+b];if(!ant.has(k(...n))&&livre(...n)){ant.set(k(...n),[x,y]);f.push(n)}}}return null}
let alvoFala=null;
cv.addEventListener('pointerdown',e=>{if(modo!=='mundo'||ocupado)return;const q=tocaChao(e);if(!q)return;const[x,y]=q;
  const g=quem(x,y)||quem(x,y+1);alvoFala=null;if(g){let m=null;for(const[a,b]of DIRS){const c=caminho(g.x+a,g.y+b);if(c&&(!m||c.length<m.length))m=c}if(m){rota=m;alvoFala=g;if(!m.length&&ANDA.t>=1)encara(g)}}else if(livre(x,y))rota=caminho(x,y)||[]});
function encara(g){alvoFala=null;const dx=Math.sign(g.x-S.x),dy=Math.sign(g.y-S.y);ANDA.dir=DIRS.findIndex(d=>d[0]===(dy?0:dx)&&d[1]===dy);conversa(g)}
function botaoA(){if(ocupado||modo!=='mundo')return;const[dx,dy]=DIRS[ANDA.dir],g=quem(S.x+dx,S.y+dy)||GENTE.find(g=>aVista(g)&&Math.abs(g.x-S.x)+Math.abs(g.y-S.y)===1);if(g)encara(g)}

// do Pampa em diante, o primeiro monstro de cada rival também tem pedra
const comPedra=(c,m,i=0)=>{if(m?.fora&&!BICHOS[c.id].chefe){if(ehFinal(c.id)){c.pd=2;c.mt=4}return reforca(c,1.9+.2*PAISES.indexOf(S.m))}if(!i&&m?.pedra&&ehFinal(c.id))c.pd=1;return c};
// monstro lendário: a primeira chance é de graça. Se não for capturado, some, e só o Agiota traz de volta
const PRECO_LENDA=100;
async function desafiaLenda(g,pago){const lv=Math.min(NIVEL_MAX,Math.max(g.lenda,...S.time.map(c=>c.lv+1))),b=BICHOS[g.bicho],semSaldo=pago&&S.din<pago;
  const v=await pergunta(cabec(`${g.n}, nível ${lv}`)+`<div class="corpo"><div class="fest">${img(g.bicho,'grande')}<p><b class="nl">${b.n}</b><br>${tag(b.t)}</p></div>${pago?`<p>Agiota: Eu acho o bicho para você. São <b>${brl(pago)}</b>, adiantado. Se ele fugir de novo, paga de novo.</p><p>${MOEDA} Você tem <b>${brl(S.din)}</b>.</p>`:`<p>Só existe um no mundo inteiro. Se você não capturar agora, ele some, e trazer de volta custa <b>${brl(PRECO_LENDA)}</b> com o Agiota.</p>`}<p>Ele rola <b>um dado a mais</b> no ataque e na defesa. O PIX só funciona com <b>menos de 10% da vida</b>. Você tem ${S.itens.pix} PIX.</p><div class="esc"><button class="bt" data-v="s" ${semSaldo?'disabled':''}>${pago?`Pagar ${brl(pago)} e lutar`:'Encarar'}</button><button class="bt s" data-v="n">Agora não</button></div>${semSaldo?`<p class="nota">Faltam ${brl(pago-S.din)}. Vença lutas para ganhar mais.</p>`:''}</div>`);fecha();
  if(v!=='s')return;if(pago){if(S.din<pago)return;S.din-=pago;delete S.f[g.id];som('moeda');salva();await fala('Agiota: Negócio fechado. Olha quem vem aí...')}
  await lutar({foes:[novoLendario(g.bicho,lv)],selvagem:true,esperto:1,bioma:MP.dia,lenda:g});
  if(S.tem[g.bicho])await fala(`${g.n} vai com você. A mata inteira ficou sabendo.`);else{S.f[g.id]=1;salva();await fala(`${g.n} desapareceu sem deixar rastro.`,pago?'Agiota: Que pena! Volte quando tiver mais dinheiro. Eu nunca saio daqui.':`O Agiota sabe onde ele se esconde. Por ${brl(PRECO_LENDA)}, dá para tentar de novo.`)}}
// Doleiro: troca real por dólar e, com o dólar, traz de volta os chefes do bioma para mais uma luta
const COTACAO=6,TAXA=100,PRECO_CHEFE=100,usd=n=>`USD ${n.toLocaleString('pt-BR')}`,custo=n=>n*COTACAO+TAXA;
const chefesDaqui=()=>GENTE.filter(g=>g.bicho&&!g.lenda&&!g.junto);
async function doleiro(){
  if(!S.dicas.doleiro){S.dicas.doleiro=1;await fala('Doleiro: Psiu! Dólar, dólar... Ah, é criança. Dólar, dólar, dólar!','Doleiro: Trago de volta qualquer chefe que você já venceu. Eles cobram em dólar. São chefes, têm padrão de vida.',`Doleiro: ${usd(1)} sai por ${brl(COTACAO)}. E tem a taxinha de ${brl(TAXA)} por troca. É para o cafezinho. O café é importado.`)}
  for(;;){const cs=chefesDaqui(),v=await pergunta(cabec('Doleiro','<button data-v="x">Sair</button>')+`<div class="corpo"><div class="dol"><div>Você tem<b>${brl(S.din)}</b></div><div>e também<b>${usd(S.usd)}</b></div></div><h3>Trocar dinheiro</h3><p>${usd(1)} = ${brl(COTACAO)}, mais <b>${brl(TAXA)}</b> de taxa por troca.</p><div class="tray">${[100,200,300,500].map(n=>`<button class="bt s" data-v="t${n}" ${S.din<custo(n)?'disabled':''}>${usd(n)}<small>${brl(custo(n))}</small></button>`).join('')}</div>
    <h3>Trazer um chefe de volta</h3>${cs.map(g=>{const ok=S.f[g.id],ja=S.bv[g.id],na=S.usd<PRECO_CHEFE,falta=PRECO_CHEFE-S.usd,pode=!na||S.din>=custo(falta);return`<div class="bx">${ok?img(g.bicho):`<img src="${sprite(g.bicho).durl}" alt="">`}<div><b>${ok?g.n:'Chefe misterioso'}</b><br>${!ok?'Vença uma vez, aí a gente conversa.':ja?'Já voltou. Está lá no lugar dele, de mau humor.':na?pode?`Falta ${usd(falta)}. Troco na hora por ${brl(custo(falta))}.`:`Falta ${usd(falta)}, ou ${brl(custo(falta))}.`:'Volta mais forte, no nível do seu time.'}</div>${ok&&!ja?`<button class="lk" data-v="c${g.id}" ${pode?'':'disabled'}>${usd(PRECO_CHEFE)}</button>`:''}</div>`}).join('')}<p>Vencer de novo rende XP de chefe, metade do prêmio e um presente.</p></div>`);
    if(v==='x')return fecha();
    if(v[0]==='t'){const n=+v.slice(1);if(S.din<custo(n))continue;S.din-=custo(n);S.usd=Math.min(99999,S.usd+n);som('moeda');salva();continue}
    const g=cs.find(q=>q.id===v.slice(1));if(!g||!S.f[g.id]||S.bv[g.id])continue;const falta=Math.max(0,PRECO_CHEFE-S.usd);if(falta){if(S.din<custo(falta))continue;S.din-=custo(falta);S.usd+=falta}
    S.usd-=PRECO_CHEFE;S.bv[g.id]=1;som('pix');salva();fecha();return fala(sorteia(['Doleiro: Pronto. Passaporte carimbado, passagem na classe executiva. Ele chega antes de você.','Doleiro: Feito. Ele perguntou se tinha hidromassagem. Eu disse que tinha você.','Doleiro: Negócio fechado. Recibo? Que recibo? Eu nem estou aqui.']),`${g.n} está de volta, lá no norte.`)}}
// presente por vencer um chefe que voltou
async function voltouPerdeu(g){const p=Object.keys(MAPAS).indexOf(S.m)>=5||S.f.teiniagua;if(p){const t=sorteia(Object.keys(PEDRAS)),k=t+2;S.pd[k]=Math.min(99,(S.pd[k]||0)+1);salva();await fala(`${g.n} volta para casa resmungando em dólar.`,`Ficou para trás: ${nomePedra(t,2)}! Está na mochila.`)}else{S.itens.pix=Math.min(99,S.itens.pix+3);S.itens.garapa=Math.min(99,S.itens.garapa+2);salva();await fala(`${g.n} volta para casa resmungando em dólar.`,'Ficaram para trás 3 PIX e 2 garapas. Alguém fez as malas com pressa.')}}
async function agiota(){const g=GENTE.find(q=>q.lenda),ch=g&&GENTE.find(q=>q.id===g.depois);
  if(!g)return fala('Agiota: Hoje não tenho nada para você.');
  if(S.tem[g.bicho])return fala(`Agiota: ${g.n} já está com você. Comigo, negócio é negócio: não vendo o que já é seu.`);
  if(!S.f[g.depois])return fala(`Agiota: Eu acho qualquer monstro lendário, por ${brl(PRECO_LENDA)}.`,`Agiota: Mas o daqui só aparece depois que você vencer ${ch.n}. Volte com dinheiro.`);
  if(!S.f[g.id])return fala(`Agiota: O lendário daqui está solto por aí. A primeira chance é de graça.`,`Agiota: Se ele escapar, venha falar comigo. Cobro ${brl(PRECO_LENDA)}.`);
  await desafiaLenda(g,PRECO_LENDA)}
// quem cura serve um café: segura a xícara, leva à boca, vira tudo
async function cafezinho(){const l=$('#lugar');try{l.hidden=true;for(const[q,ms]of calmo?[[2,500]]:[[1,620],[2,360],[3,260],[2,240],[3,620],[1,260]]){ANDA.cafe=q;if(q===3)som('gole');await espera(ms)}}finally{ANDA.cafe=0}}
async function conversa(g){
  ocupado=true;rota=[];g.olha=[1,0,3,2][ANDA.dir];som('toque');
  try{
    if(g.cura){await cafezinho();for(const c of S.time)c.hp=vidaMax(c);som('cura');salva();await fala(g.diz||'Dona Nilá: Café quentinho, feito agora. Pronto, todos descansados e com a vida cheia.')}
    else if(g.placa)await fala(g.diz);
    else if(g.loja){musica('venda');await loja(g.n);temaLugar()}
    else if(g.lenda){await fala(g.diz);await desafiaLenda(g,0)}
    else if(g.agiota)await agiota();
    else if(g.doleiro)await doleiro();
    else if(g.ferreiro)await ferreiro();
    else if(g.aero)return await aeroporto();
    else if(g.cerco)await cerco(g);
    else if(g.modo)await MODOS[g.modo](g);
    else if(g.junto)return conversa(GENTE.find(q=>q.id===g.junto));
    else if(g.precisa&&[].concat(g.precisa).some(q=>!S.f[q]))await fala(g.barra||'Zé Estrelado: Epa! Ninguém fala com o capitão sem passar pelo Cerco. Venha falar comigo primeiro.');
    else{
      const rev=!!S.f[g.id],mx=Math.max(...S.time.map(c=>c.lv)),nv=g.bicho?mx+1:rev?mx:mx-1,tm=g.time.map(([i,l])=>{const q=Math.max(l,nv);return[g.bicho?i:formaNoNivel(i,q),q]});
      await fala(g.bicho?g.diz:`${g.n}: ${rev?g.fim:g.diz}`);
      let v;do{if(v==='d')await organiza();if(v==='q'){S.eq=listaItens(Object.keys(S.len));await window.prontoItens?.(visual());SALA?.mandaEu?.();salva();som('item')}const gd=g.bicho?listaItens(Object.keys(S.len)).length-listaItens(S.eq).length:0;
      v=await pergunta(cabec(g.bicho?`${g.n}, nível ${tm[0][1]}`:`${rev?'Revanche com':'Desafiar'} ${g.n}?`)+`<div class="corpo"><div class="fest">${tm.map(([i,l])=>`<div class="bx" style="border:0">${img(i)}<div><b>${BICHOS[i].n}</b><br>nível ${l} ${tag(BICHOS[i].t)}</div></div>`).join('')}</div>${g.bicho?`<p>Um chefe tem muito mais vida, bate forte e entra em fúria pela metade. <b>Não tem elemento</b>, então ninguém leva vantagem contra ele. ${g.duo?'<b>São dois juntos</b>: é luta de dupla, dois contra dois.':'É um contra um, mas você pode trocar.'} ${g.dica}</p>`:`<h3>Sua dupla</h3>${cartaoDupla()}`}<div class="esc">${SALA?.anda&&SALA.par?`<button class="bt" data-v="j">Lutar com ${SALA.par.nome}<small>Dupla online: vale na história dos dois</small></button>`:''}<button class="bt ${SALA?.anda&&SALA.par?'s':''}" data-v="s">${SALA?.anda&&SALA.par?'Lutar sozinho':'Lutar'}</button>${gd?`<button class="bt s" data-v="q">${gd>1?`Usar os ${gd} itens lendários guardados`:'Usar o item lendário guardado'}<small>${gd>1?'Eles estão':'Ele está'} na mochila, sem fazer efeito</small></button>`:''}<button class="bt s" data-v="d">Mudar a dupla</button><button class="bt s" data-v="n">Agora não</button></div></div>`)}while(v==='d'||v==='q');fecha();if(v==='j'&&SALA)await SALA.chama(g);
      if(v==='s')await lutar({tam:g.bicho&&!g.duo?1:2,rev,foes:tm.map(([i,l],n)=>comPedra(novo(i,l),MP,n)),...(MP.fora&&!g.bicho?{forca:1.9+.08*PAISES.indexOf(S.m)}:{}),...(MP.final&&g.bicho?{mechaJa:1}:{}),nome:g.bicho?null:g.n,g,esperto:1,bioma:g.bicho?MP.noite:MP.dia})}
  }finally{ocupado=false}}
async function loja(n){for(;;){const v=await pergunta(cabec(`Venda do ${n}`,'<button data-v="x">Sair</button>')+`<div class="corpo"><p>${MOEDA} Você tem <b>${brl(S.din)}</b>.</p>${Object.entries(ITENS).map(([k,i])=>`<div class="bx"><div><b>${i.n}</b> (você tem ${S.itens[k]})<br>${i.txt}</div><button class="lk" data-v="${k}" ${S.din<i.p||S.itens[k]>98?'disabled':''}>${S.itens[k]>98?'Cheio':brl(i.p)}</button></div>`).join('')}</div>`);if(v==='x')return fecha();if(S.din<ITENS[v].p||S.itens[v]>98)continue;S.din-=ITENS[v].p;S.itens[v]++;som('moeda');salva()}}
async function selvagem(b){ocupado=true;try{brilhos=brilhos.filter(o=>o!==b);await lutar({foes:[novo(b.id,b.lv)],selvagem:true,esperto:.6,bioma:MP.dia});if(ZONAS.includes(b.z))nasce(b.z)}finally{ocupado=false}}

/* ---------- batalha e recompensas ---------- */
async function lutar(o){
  for(const f of o.foes)S.visto[f.id]=1;
  if(!S.time.some(c=>c.hp>0)&&!o.seq){for(const c of S.time)c.hp=vidaMax(c)}
  const caidos=[],r=await batalha({...o,dif:DIFICULDADES[S.dif],lendario:S.eq,fusao:!!S.f.acordao,medalha:S.med===1,laco,time:S.time,mochila:S.itens,ui:Object.assign(Object.create(TELA),{comeca(B){BAT=B;return TELA.comeca(B)},xp:async(B,c)=>{caidos.includes(c)||caidos.push(c)}})});BAT=null;
  await premia(o,r,caidos);await conferirAlbum();return r.fim}
// selvagem vencido ou capturado às vezes solta a pedra do elemento dele. A sorte ruim tem limite
function achaPedra(c){const t=c&&BICHOS[c.id].t;if(!PEDRAS[t])return null;S.sp=(S.sp||0)+1;const pampa=Object.keys(MAPAS).indexOf(S.m)>=5,prim=pampa&&!S.dicas.pampedra;if(!prim&&S.sp<PEDRA_CERTA&&Math.random()>=PEDRA_CHANCE)return null;
  if(MP.fora){S.sp=0;const k=t+(Math.random()<.65?Math.random()<.2?5:4:Math.random()<.2?3:2);S.pd[k]=Math.min(99,(S.pd[k]||0)+1);return k}
  if(pampa)S.dicas.pampedra=1;S.sp=0;const k=t+(pampa&&Math.random()<.25?2:1);S.pd[k]=Math.min(99,(S.pd[k]||0)+1);return k}
const imgP=(t,q,c='')=>`<img class="pdr ${c}" src="${CENAS.imgPedra(t,q)}" alt="">`,partesP=k=>[k.slice(0,-1),+k.slice(-1)];
// XP, moedas, laços, evolução e telas de resultado. Serve para a campanha e para a dupla online (o.coop).
async function premia(o,r,caidos){
  const pegos=r.pegos;
  let xp=caidos.reduce((s,c)=>s+xpDe(c,!o.selvagem),0),pr=0;for(const c of pegos)xp+=xpDe(c,0);
  if(o.aula&&o.rep){xp=0;pegos.length=0}
  if(r.fim==='venceu'&&!(o.aula&&o.rep)){S.vit++;pr=o.coop?o.pr:o.g?Math.round(o.g.pr*(o.rev?.5:1)):6+o.foes[0].lv*2;S.din+=pr;if(o.g){S.f[o.g.id]=1;if(S.bv[o.g.id]){delete S.bv[o.g.id];o.volta=1}}const it=o.g?.item||o.item;if(it){o.ganhou=!S.len[it]&&it;if(o.ganhou)S.eq=listaItens([].concat(S.eq||[],it));S.len[it]=1}}
  // treinador e chefe vencidos pela primeira vez sempre soltam carta; selvagem, às vezes
  const cg=o.g&&!o.rev&&!o.volta&&r.fim==='venceu',carta=!o.coop&&!o.aula&&MP.fora&&(o.selvagem&&(r.fim==='venceu'||pegos.length)||cg)?(cg&&(S.sc=9),achaCarta(o.g?.bicho?novo(S.time[0].id,1):[...caidos,...pegos][0],!!o.g?.bicho)):null;
  const ach=!o.coop&&!o.aula&&o.selvagem&&!o.lenda&&(r.fim==='venceu'||pegos.length)?achaPedra([...caidos,...pegos][0]):null;
  const antigos=[...new Set([...S.time,...(o.coop?r.B.parts:[])])],foi=[];
  for(const c0 of pegos){marcaTem(c0.id);const c={...c0};if(c.solto!==undefined){c.vi=c.solto;delete c.solto;c.hp=Math.min(c.hp,vidaMax(c))}if(S.time.length<cabeTime(S)){S.time.push(c);foi.push([c.id,'entrou no seu time'])}else{S.ref.push(c);foi.push([c.id,'foi para o refúgio, porque o time está cheio. Para trocar: START, Organizar time e refúgio'])}}
  const lacos=[];if(r.fim!=='fugiu')for(const[k,n]of r.B.juntos){const a=nivelLaco(S.lac[k]||0);S.lac[k]=Math.min(99,(S.lac[k]||0)+n);const b=nivelLaco(S.lac[k]),q=k.split('-').map(u=>antigos.find(c=>c.u===+u)).filter(Boolean);if(q.length===2)lacos.push([q.map(c=>BICHOS[c.id].n).join(' e '),a,b])}
  const ganho=new Map();
  for(const c of antigos){const n=Math.round(xp*(o.tam===2?.6:1)*RITMO_XP*(r.B.parts.has(c)?1:XP_RESERVA));if(n&&c.lv<NIVEL_MAX){const de={id:c.id,lv:c.lv,p:c.xp/xpPara(c.lv)};const ev=ganhaXp(c,n),tp=ev.filter(e=>e.t==='treino').length;if(tp)c.tp=(c.tp||0)+tp;ganho.set(c,{n,de,ev})}}
  if(r.fim==='venceu'&&!o.seq)for(const c of S.time){const q=DIFICULDADES[S.dif].cura;if(q)c.hp=Math.min(vidaMax(c),c.hp+Math.ceil(vidaMax(c)*q))}
  if(r.fim==='perdeu'){for(const c of S.time)c.hp=vidaMax(c);if(!o.coop){S.x=5;S.y=19;ANDA.t=1;ANDA.dir=0}}
  salva();
  if(r.fim==='perdeu'||r.fim==='venceu'||pegos.length||ganho.size){
    const tit=pegos.length&&r.fim==='venceu'?'Capturado!':{venceu:'Vitória!',perdeu:'Seu time caiu',fugiu:'Fuga'}[r.fim];musica(null,{corta:.25});if(r.fim==='perdeu'){som('derrota');musica('refugio',{depois:EFEITOS.derrota[1]-1.2})}else if(r.fim==='venceu'){const v=o.g?.bicho||o.lenda||o.item?'vitoria2':'vitoria';som(v);if(o.coop)musica('dupla',{depois:EFEITOS[v][1]});else musica(DUR[S.m]?S.m:'clareira',{depois:EFEITOS[v][1]-.8})}
    const p=pergunta(cabec(tit)+`<div class="corpo">${foi.map(([i,t])=>`<div class="fest">${img(i,'grande')}<p><b>${BICHOS[i].n}</b> ${t}.</p></div>`).join('')}${pegos.length&&!S.med?`<p>Álbum: <b>${ALBUM.length-faltamAlbum()} de ${ALBUM.length}</b> monstros. Complete e ganhe a Medalha do Aventureiro!</p>`:''}${o.ganhou?`<div class="bx achou"><div><b>${LENDARIOS[o.ganhou].n}</b><br>${LENDARIOS[o.ganhou].txt} Já está em uso.</div></div>`:''}${r.fim==='perdeu'&&o.coop?'<p>Não foi desta vez. O XP de quem vocês derrubaram continua valendo.</p>':r.fim==='perdeu'?`<p>${GENTE.find(g=>g.cura).n} trouxe todo mundo de volta e curou o time. O XP das criaturas que você venceu continua valendo.</p>`:''}${ach?`<div class="bx achou">${imgP(...partesP(ach),'gira')}<div><b>${nomePedra(...partesP(ach))}</b><br>Caiu do monstro! Só ${TIPOS[partesP(ach)[0]].n} na forma final pode usar.</div></div>`:''}${pr?`<p>${MOEDA} Você ganhou <b>${brl(pr)}</b>.</p>`:''}${lacos.map(([n,a,b])=>`<p>${n}: ${b>a?`<b>o laço subiu para ${b}!</b> A afinidade da dupla aumentou.`:`laço ${b} de 5, um pouco mais perto do próximo.`}</p>`).join('')}
      ${[...ganho].map(([c,q])=>`<div class="bx">${img(q.de.id)}<div><b>${BICHOS[q.de.id].n}</b> nível ${q.de.lv}${c.lv>q.de.lv?` → <b>${c.lv}</b>`:''}<div class="xp" style="height:10px;margin:5px 0"><i data-p="${c.lv>q.de.lv?100:c.xp/xpPara(c.lv)*100}" style="width:${q.de.p*100}%"></i></div>+${q.n} XP${c.lv<NIVEL_MAX?`, faltam ${xpPara(c.lv)-c.xp} para o próximo nível`:''}</div></div>`).join('')}<div class="esc" style="margin-top:16px"><button class="bt" data-v="k">Continuar</button></div></div>`);
    requestAnimationFrame(()=>requestAnimationFrame(()=>folha.querySelectorAll('[data-p]').forEach(i=>i.style.width=i.dataset.p+'%')));await p;
    for(const[c,q]of ganho)for(const e of q.ev)await evento(c,e);
    salva()}
  if(o.coop)return fecha();
  explora();if(o.volta)await voltouPerdeu(o.g);else if(o.g&&r.fim==='venceu'){await fala(...(o.g.vitoria?o.g.vitoria:[`${o.g.n}: ${o.g.fim}`]));if(o.g.id===MP.chefe&&S.m!=='brasilia'){await quiz(S.m);fecha()}if(MP.fora&&o.g.id===MP.chefe){await achaNota(S.m);if(MP.final)await finalMundo()}}
  // achou uma pedra que serve num monstro do time ainda sem nenhuma (ou com uma pior): oferece encaixar na hora
  if(carta)await mostraCarta(carta);
  if(ach){const[t,q]=partesP(ach),mt=q>3,z=mt?'mt':'pd',c=S.time.filter(c=>BICHOS[c.id].t===t&&ehFinal(c.id)&&(c[z]||0)<q).sort((a,b)=>(a[z]||0)-(b[z]||0))[0];
    if(c){const n=BICHOS[c.id].n,v=await pergunta(cabec(mt?'Encaixar o metal?':'Encaixar a pedra?')+`<div class="corpo"><div class="fest">${img(c.id,'grande')}${imgP(t,q,'gira')}<p><b>${nomePedra(t,q)}</b> serve em ${n}.</p></div><p>${mt?`Defende ${n}: ${txtMetal(q)}. Fica junto com a pedra, sem tirar nada.`:`Com ela, ${n} pode usar o Despertar <b>${DESPERTAR[c.id].n}</b> depois de ${DIFICULDADES[S.dif].carga||CARGA} turnos de luta.`}</p><div class="esc"><button class="bt" data-v="s">Encaixar agora</button><button class="bt s" data-v="n">Deixar na mochila</button></div></div>`);fecha();if(v==='s')encaixa(c,q)}}
  if(ach&&partesP(ach)[1]>3&&!S.dicas.metal){S.dicas.metal=1;salva();await fala('Metal precioso! Ele não substitui a pedra: os dois ficam juntos no mesmo monstro.','A pedra ATACA, com o Despertar. O metal DEFENDE: ajuda na esquiva e no bloqueio, segura parte do dano verdadeiro e barra efeitos ruins.')}
  if(ach&&!S.dicas.pedras){S.dicas.pedras=1;salva();await fala('Você achou uma pedra preciosa! Cada elemento tem a sua.','Encaixe num monstro do mesmo elemento que já esteja na forma final, ou num lendário: START, aba Time, toque nele.','Com a pedra, ele carrega durante a luta e, no 4º turno, pode DESPERTAR: um golpe supremo, só dele.')}
  if(!S.dicas.verdade&&S.time.some(c=>sabe(c).some(k=>GOLPES[k].v&&!c.g.includes(k)))){S.dicas.verdade=1;salva();await fala('Seus monstros já sabem golpes de dano verdadeiro, que ninguém consegue esquivar nem bloquear.','Para usar: START, aba Time, toque no monstro e depois em Trocar golpes.')}}

// treinos ganhos e ainda não escolhidos, se o jogo foi fechado no meio da tela de vitória
async function treinosPendentes(){if(![...S.time,...S.ref].some(c=>c.tp))return;ocupado=true;try{for(const c of[...S.time,...S.ref])while(c.tp)await evento(c,{t:'treino'});fecha()}finally{ocupado=false}}
async function evento(c,e){const nm=BICHOS[c.id].n;
  if(e.t==='evolui'){som('evolui');voz(e.de,{v:.7});marcaTem(e.para);const p=pergunta(cabec(`${BICHOS[e.de].n} evoluiu!`)+`<div class="corpo"><div class="fest"><img class="grande" id="ev" src="${sprite(e.de).url}" alt=""><p>Agora é <b>${BICHOS[e.para].n}</b>. ${BICHOS[e.para].x}</p></div>${tabAts({...c,id:e.para},e.de)}<div class="esc"><button class="bt" data-v="k">Continuar</button></div></div>`);
    let n=0;const q=setInterval(()=>{const i=$('#ev');if(!i)return clearInterval(q);n++;i.src=n>=10?sprite(e.para).url:n%2?sprite(e.para).durl:sprite(e.de).durl;if(n>=10){clearInterval(q);voz(e.para,{v:1.2});if(!calmo)i.animate([{transform:'scale(1.35)',filter:'brightness(3)'},{transform:'scale(1)',filter:'brightness(1)'}],{duration:500,easing:'cubic-bezier(.2,1.5,.4,1)'})}},190);await p}
  if(e.t==='golpe'){const g=GOLPES[e.g];som('nivel');
    if(c.g.length<4){c.g.push(e.g);await pergunta(cabec(g.v?'Golpe verdadeiro!':'Golpe novo!')+`<div class="corpo"><div class="fest">${img(c.id,'grande')}<p>${nm} aprendeu:</p></div>${linhaG(e.g,c)}<div class="esc" style="margin-top:14px"><button class="bt" data-v="k">Continuar</button></div></div>`)}
    else{const v=await pergunta(cabec(`${nm} quer aprender`)+`<div class="corpo">${linhaG(e.g,c)}${g.v?TXTV:''}<h3>Qual golpe ele guarda?</h3><p>O guardado não se perde: dá para trocar em START, Time, tocando no monstro.</p><div class="esc">${c.g.map((k,i)=>`<button data-v="${i}">${linhaG(k,c)}</button>`).join('')}<button class="bt s" data-v="n">Manter os golpes atuais</button></div></div>`);if(v!=='n')c.g[+v]=e.g}}
  if(e.t==='treino'){const v=await pergunta(cabec('Hora de treinar')+`<div class="corpo"><div class="fest">${img(c.id,'grande')}<p>${nm} treinou bastante. Escolha uma melhoria permanente:</p></div><div class="esc">${Object.entries(TREINOS).filter(([k,t])=>(c[k]||0)<t.max).map(([k,t])=>`<button class="bt" data-v="${k}">${t.n}<small>${t.txt(c[k]||0)}</small></button>`).join('')}</div></div>`);
    const a=vidaMax(c);c[v]=(c[v]||0)+1;if(c.tp>1)c.tp--;else delete c.tp;if(c.hp>0)c.hp+=vidaMax(c)-a;som('bom')}
  salva()}
const linhaG=(k,c)=>{const g=GOLPES[k];return `<span class="gl" style="background:${TIPOS[g.t].c}"><b>${g.n}</b><span>${g.d?`${g.v?'<b class="cv">Verdadeiro</b> ':''}${g.d[0]}d${g.d[1]+2*(c?.da||0)}${c?'+'+(g.v?Math.floor(c.lv/3):at(c)[0]+Math.floor(c.lv/2)):''}${g.c?', '+COND[g.c].n.toLowerCase():''}${g.suga?', suga vida':''}${g.r?', recarrega':''}`:g.txt}</span></span>`};
const NAT=['Ataque','Defesa','Agilidade','Vigor','Resistência'];
const tabAts=(c,de)=>`<div class="ats">${NAT.map((n,i)=>`<span>${n}</span><i><u style="width:${at(c)[i]*20}%"></u></i><b>${de?BICHOS[de].at[i]+' → ':''}${at(c)[i]}</b>`).join('')}</div>`;

/* ---------- arena ---------- */
async function arena(){
  const ids=Object.keys(BICHOS).filter(i=>!BICHOS[i].chefe&&!BICHOS[i].lenda);let sel=[],lv=7,dif='rival';const antes=S;
  for(;;){
    const ok=await new Promise(r=>{const p=(rol=0)=>{folha.innerHTML=cabec('Arena de treino','<button id="sai">Sair</button>')+`<div class="corpo"><p>Monte um time. Os primeiros da lista começam em campo. Aqui não há XP nem perda: é só para testar. Formas finais já vêm com pedra, prontas para Despertar.</p><h3>Nível</h3><div class="grade">${[5,10,20,40].map(n=>`<button data-l="${n}" class="${lv===n?'on':''}">${n}</button>`).join('')}</div><h3>Adversário</h3><div class="grade" style="grid-template-columns:repeat(3,1fr)">${[['um','Criatura, 1 x 1'],['rival','Treinador, 2 x 2'],['mapingor','Fullnay'],['boiuna','Boiúna'],['minhocao','Minhocão'],['barao','Barão'],['cuca','Cuca'],['teiniagua','Teiniaguá']].map(([k,n])=>`<button data-f="${k}" class="${dif===k?'on':''}">${n}</button>`).join('')}</div><h3>Seu time (${sel.length}/4)</h3><div class="grade">${ids.map(i=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}">${img(i)}${BICHOS[i].n}<br>${tag(BICHOS[i].t)}</button>`).join('')}</div></div><div style="padding:10px 16px calc(12px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px;border-top:3px solid var(--tinta)"><button class="bt s" id="sort">Sortear</button><button class="bt" id="ir" ${sel.length?'':'disabled'}>Lutar</button></div>`;folha.hidden=false;folha.querySelector('.corpo').scrollTop=rol;
      const re=()=>{som('toque');p(folha.querySelector('.corpo').scrollTop)};
      folha.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;re()});folha.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{dif=b.dataset.f;re()});
      folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=b.dataset.i;if(sel.includes(i))sel=sel.filter(q=>q!==i);else if(sel.length<4)sel.push(i);re()});
      $('#sort').onclick=()=>{sel=[...ids].sort(()=>Math.random()-.5).slice(0,4);re()};$('#ir').onclick=()=>{som('toque');r(true)};$('#sai').onclick=()=>{som('toque');r(false)}};p()});
    fecha();if(!ok){S=antes;return capa()}
    const foes=BICHOS[dif]?[novo(dif,Math.max(5,lv))]:[...ids].sort(()=>Math.random()-.5).slice(0,dif==='um'?1:4).map(i=>novo(i,lv));
    const pedra=c=>{if(ehFinal(c.id))c.pd=2;return c};if(dif==='rival')foes.forEach(pedra);
    const r=await batalha({time:sel.map(i=>pedra(novo(i,lv))),foes,tam:dif==='rival'?2:1,treino:true,lendario:antes?.eq,dif:DIFICULDADES[antes?.dif||'facil'],bioma:dif==='boiuna'?'rio':dif==='minhocao'?'brejo':dif==='barao'?'queimada':dif==='cuca'?'covil':dif==='teiniagua'?'jarau':BICHOS[dif]?'noite':'mata',esperto:1,mochila:{garapa:2,guarana:1,rapadura:0},ui:Object.assign(Object.create(TELA),{comeca(B){BAT=B;return TELA.comeca(B)}})});BAT=null;
    const v=await pergunta(cabec(r.fim==='venceu'?'Vitória!':r.fim==='fugiu'?'Treino encerrado':'Derrota')+`<div class="corpo"><p>A luta durou ${r.B.rodada} rodadas.</p><div class="esc"><button class="bt" data-v="s">Lutar de novo</button><button class="bt s" data-v="n">Voltar à capa</button></div></div>`);fecha();musica(null);if(v==='n'){S=antes;return capa()}}}

/* ---------- menu ---------- */
async function menu(aba='time'){
  if(ocupado||modo!=='mundo')return;ocupado=true;rota=[];
  const abas={time:'Time',mochila:'Mochila',diario:'Diário',el:'Tipos',album:'Álbum',guia:'Guia',ajustes:'Ajustes'};
  for(;;){
    const v=await pergunta(cabec('START','<span style="display:flex;gap:8px"><button data-v="salvar" style="background:#0f8f7c">SALVAR JOGO</button><button data-v="x">Fechar</button></span>')+`<div class="abas">${Object.entries(abas).map(([k,n])=>`<button data-v="@${k}" class="${aba===k?'on':''}">${n}</button>`).join('')}</div><div class="corpo">${PAG[aba]()}</div>`);
    if(v==='x')break;if(v[0]==='@'){aba=v.slice(1);continue}
    if(/^[tr]\d+$/.test(v))await ficha(v[0]==='t'?S.time:S.ref,+v.slice(1));
    if(v==='salvar')await telaSalvar();if(v==='recup'){const n=await telaRecuperar();if(n){SALA?.sai();S=n;opcoes();brilhos=[];salva();fecha();ocupado=false;MU&&(MU.pronto=false);ANDA.atras=ANDA.atras2=null;return explora()}}
    if(v.startsWith('usa:'))await usaFora(v.slice(4));if(v.startsWith('pdr:'))await juntaPedra(v.slice(4));
    if(v.startsWith('len:')){const k=v.slice(4);const e=listaItens(S.eq),tds=listaItens(Object.keys(S.len));S.eq=k==='*'?(e.length<tds.length?tds:[]):e.includes(k)?e.filter(q=>q!==k):listaItens([...e,k]);const fora=ajustaTime(S);await window.prontoItens?.(visual());SALA?.mandaEu?.();if(fora.length)await pergunta(cabec('Time menor')+`<div class="corpo"><p>Sem a Caneta do Prefeito cabem 4 no time. ${fora.map(c=>BICHOS[c.id].n).join(' e ')} ${fora.length>1?'foram':'foi'} para o refúgio.</p><div class="esc"><button class="bt" data-v="k">Entendi</button></div></div>`)}
    if(v.startsWith('dif:'))S.dif=v.slice(4);if(v==='cartasA'){for(const c of S.time)enche(c);som('nivel');salva()}if(v.startsWith('quiz:'))await quiz(v.slice(5));if(v==='cert')await telaCert();if(v==='med')S.med=S.med===1?2:1;
    if(v==='dupla')await organiza();
    if(v==='historia')await historia();if(v==='dados')await aulaDados();
    if(v==='online'){salva();fecha();ocupado=false;return SALA?SALA.abreSala():dupla()}
    if(v==='aula'){fecha();await tutorial();ocupado=false;return}
    if(v==='vel')S.vel=RITMOS[(RITMOS.indexOf(S.vel)+1)%3];if(/^v[ms]:\d$/.test(v))S[v.slice(0,2)]=+v[3];opcoes();if(v.startsWith('vs:'))som('moeda');
    if(v==='graf'){SALA?.sai();return trocaGraf()}
    if(v==='atual')return forcaVersao();if(v==='capa'){SALA?.sai();salva();fecha();ocupado=false;return capa()}
    salva()}
  fecha();ocupado=false}
const linhaB=(c,v)=>`<button class="bx" data-v="${v}">${img(c.id)}<span><b>${BICHOS[c.id].n}</b> nv ${c.lv} ${tag(BICHOS[c.id].t)}<span style="display:block" class="vida"><i class="${c.hp/vidaMax(c)<.25?'p':c.hp/vidaMax(c)<.5?'m':''}" style="width:${c.hp/vidaMax(c)*100}%"></i></span>${c.hp}/${vidaMax(c)} de vida<span class="xp" style="display:block;margin-top:5px"><i style="width:${c.xp/xpPara(c.lv)*100}%"></i></span></span></button>`;
// dupla que entra em campo: os dois primeiros do time
function cartaoDupla(a=S.time[0],b=S.time[1]){
  if(!b)return'<p>Você só tem uma criatura. Capture outra para formar dupla.</p>';const f=afinDe(a,b),c=comboDe(BICHOS[a.id].t,BICHOS[b.id].t),l=q=>`<div>${img(q.id)}${BICHOS[q.id].n}<small>nv ${q.lv} ${tag(BICHOS[q.id].t)}${q.hp<=0?'<br>sem vida':''}</small></div>`;
  return `<div class="dupla">${l(a)}<div><span class="af">${maisMenos(f.t)}</span><small>${dicaAf(f.t)}</small></div>${l(b)}</div><p style="text-align:center;margin:-4px 0 12px">Combo: <b>${c.n}</b></p>`}
// Time e refúgio na mesma tela: toque num monstro e depois no lugar para onde ele vai
const lugar=i=>i<2?`Dupla ${i+1}`:'Reserva',lugares=()=>Array.from({length:cabeTime(S)},(_,i)=>lugar(i));
async function organiza(sel=null){
  let filtro='',ordem='nivel',msg='',rol=0;
  for(;;){
    const T=S.time,noT=c=>T.includes(c),el=c=>BICHOS[c.id].t,tipos=ELS.filter(t=>S.ref.some(c=>el(c)===t));if(filtro&&!tipos.includes(filtro))filtro='';
    const ref=S.ref.filter(c=>!filtro||el(c)===filtro).sort((a,b)=>ordem==='nivel'?b.lv-a.lv:ordem==='elemento'?ELS.indexOf(el(a))-ELS.indexOf(el(b))||b.lv-a.lv:BICHOS[a.id].n.localeCompare(BICHOS[b.id].n)),todos=[...T,...ref];
    const carta=(c,v)=>`<button class="mc${sel===c?' on':''}${c.hp<=0?' ko':''}" data-v="${v}" aria-pressed="${sel===c}">${c.pd?imgP(el(c),c.pd):''}${c.mt?imgP(el(c),c.mt,'mtl'):''}${img(c.id)}<b>${BICHOS[c.id].n.replace(' (Lendário)','')}</b><small>nv ${c.lv}</small>${tag(el(c))}<span class="vida"><i class="${c.hp/vidaMax(c)<.25?'p':c.hp/vidaMax(c)<.5?'m':''}" style="width:${c.hp/vidaMax(c)*100}%"></i></span></button>`;
    const vaga=i=>`<button class="mc vg${sel&&!noT(sel)?' cham':''}" data-v="vaga" ${sel&&!noT(sel)?'':'disabled'}>${sel&&!noT(sel)?'Pôr aqui':'Vaga'}</button>`,n=sel&&BICHOS[sel.id].n,af=T[1]&&afinDe(T[0],T[1]);
    const p=pergunta(cabec('Time e refúgio','<button data-v="x">Pronto</button>')+`<p class="guia${sel?' on':''}">${msg||(sel?noT(sel)?`<b>${n}</b>: toque em outro para trocar os dois de lugar.`:`<b>${n}</b>: toque em quem ele vai substituir${T.length<cabeTime(S)?', ou na vaga':''}.`:'Toque num monstro. Depois, toque no lugar para onde ele vai.')}</p>
      <div class="corpo org"><div class="tm"><h3>Vai com você (${T.length} de ${cabeTime(S)})</h3><div class="vagas${cabeTime(S)>4?' seis':''}">${lugares().map((l,i)=>`<div class="${i<2?'dp':''}"><i>${l}</i>${T[i]?carta(T[i],'m'+i):vaga(i)}</div>`).join('')}</div>${af?`<p class="af2">Dupla: <b>${maisMenos(af.t)}</b> ${dicaAf(af.t)}. Combo <b>${comboDe(el(T[0]),el(T[1])).n}</b></p>`:''}</div>
      <h3>Fica no refúgio (${S.ref.length})</h3>${S.ref.length>1?`<div class="fil"><button data-v="f:" class="${filtro?'':'on'}">Todos</button>${tipos.length>1?tipos.map(t=>`<button data-v="f:${t}" class="${filtro===t?'on':''}" style="--c:${TIPOS[t].c}">${TIPOS[t].n}</button>`).join(''):''}</div><div class="fil or"><span>Ordem:</span>${[['nivel','nível'],['elemento','elemento'],['nome','nome']].map(([k,q])=>`<button data-v="o:${k}" class="${ordem===k?'on':''}">${q}</button>`).join('')}</div>`:''}
      ${S.ref.length?`<div class="refu">${ref.map((c,i)=>carta(c,'m'+(T.length+i))).join('')}</div>`:'<p class="nota">Vazio. Quando o time está cheio, quem você captura vem para cá.</p>'}</div>
      ${sel?`<div class="acts"><button class="bt s" data-v="ficha">Ver ficha</button><button class="bt" data-v="muda" ${noT(sel)?T.length>1?'':'disabled':T.length<cabeTime(S)?'':'disabled'}>${noT(sel)?'Mandar ao refúgio':T.length<cabeTime(S)?'Pôr no time':'Time cheio'}</button></div>`:''}`);
    const k=folha.querySelector('.corpo');k.scrollTop=rol;k.onscroll=()=>rol=k.scrollTop;
    const v=await p;msg='';if(v==='x')break;
    if(v.startsWith('f:')){filtro=v.slice(2);continue}if(v.startsWith('o:')){ordem=v.slice(2);continue}
    if(v==='ficha'){const l=noT(sel)?S.time:S.ref;await ficha(l,l.indexOf(sel),true);continue}
    // muda uma cópia e só vale se sobrar alguém de pé no time
    const nt=[...S.time],nr=[...S.ref],c=/^m\d+$/.test(v)?todos[+v.slice(1)]:null,poe=(l,a,b)=>{const i=l.indexOf(a);if(b)l[i]=b;else l.splice(i,1)};
    if(c&&!sel){sel=c;continue}if(c===sel&&c){sel=null;continue}if(c&&!noT(c)&&!noT(sel)){sel=c;continue}
    let foi='';
    if(c&&noT(c)&&noT(sel)){const i=nt.indexOf(c),j=nt.indexOf(sel);nt[i]=sel;nt[j]=c;foi=`${BICHOS[sel.id].n} e ${BICHOS[c.id].n} trocaram de lugar.`}
    else if(c){const [d,q]=noT(sel)?[sel,c]:[c,sel];poe(nt,d,q);poe(nr,q,d);foi=`${BICHOS[q.id].n} entrou no time. ${BICHOS[d.id].n} foi para o refúgio.`}
    else if(v==='vaga'||v==='muda'&&!noT(sel)){if(nt.length>=cabeTime(S))continue;poe(nr,sel);nt.push(sel);foi=`${n} entrou no time.`}
    else if(v==='muda'){if(nt.length<2)continue;poe(nt,sel);nr.push(sel);foi=`${n} foi para o refúgio.`}
    else continue;
    if(S.time.some(q=>q.hp>0)&&!nt.some(q=>q.hp>0)){msg='Não dá: pelo menos um do time precisa ter vida.';som('ruim');continue}
    S.time=nt;S.ref=nr;sel=null;msg=foi;som('bom');salva()}
  fecha()}
// abertura da campanha: uma tela por vez, com "Pular"
const ABERTURA=[
  [['murucuta','guaralume','capibrejo'],0,'A aldeia do Curumim vive na mata desde antes dos mapas. Lá, gente e bicho dividem o mesmo chão.'],
  [['murucuta','guaralume','capibrejo'],1,'Mas a cada ano a cerca chega mais perto. O rio encolhe, os bichos somem e o território diminui.'],
  [['currupai3'],0,'"Por que estão encurralando o nosso povo?" Nem Curruperê, o velho Curupira que guarda a mata, sabia a resposta inteira.'],
  [['mapingor'],1,'Ele só sabia uma parte: alguém enganou um gigante em cada bioma para tomar a terra. E cada gigante guarda uma pista.'],
  [['brasito','botinho','curupinho'],0,'Então o Curumim saiu em busca de respostas. Os filhotes da mata foram junto.'],
  [['currupai3'],0,'Da Amazônia até Brasília, siga as pistas, descubra quem está por trás das cercas e salve a sua aldeia. O primeiro gigante, Fullnay, fecha a saída da aldeia.']];
async function historia(){
  for(let i=0;i<ABERTURA.length;i++){const[q,esc,t]=ABERTURA[i];
    const v=await pergunta(`<div class="hist${esc?' muda':''}"><button class="pula" data-v="x">Pular</button><div class="cena n${q.length}">${q.map(k=>`<img src="${esc?sprite(k).durl:sprite(k).url}" alt="">`).join('')}</div><p>${t}</p><div class="pts">${ABERTURA.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><button class="bt" data-v="s">${i<ABERTURA.length-1?'Seguir':'Começar a aventura'}</button></div>`);if(v==='x')break}
  S.dicas.historia=1;if(S.time.length)salva();fecha()}
// três pedras iguais viram uma melhor
// pedra lapidada é o fim da linha; o metal só vira IA depois do primeiro chefe do mundo
const podeJuntar=q=>q<3||q===4||q===5&&!!S.f.gorjetao1;
async function juntaPedra(k){const[t,q]=partesP(k);if(!podeJuntar(q)||(S.pd[k]||0)<3)return;S.pd[k]-=3;const n=t+(q+1);S.pd[n]=Math.min(99,(S.pd[n]||0)+1);salva();await animaRefino(t,q,3,q+1,1)}
// as pedras giram, se chocam e viram a nova. O resultado já foi salvo antes: tocar pula, fechar não perde
async function animaRefino(t,de,n,para,m){
  if(VEL<.1){som('nivel');return}
  const d=document.createElement('div');d.className='refi'+(calmo?' calma':'');d.style.setProperty('--c',CENAS.CG[t]?.[0]||'#ffd23a');
  d.innerHTML=`<div class="rfp"><i class="rfl"></i>${Array.from({length:n},(_,i)=>`<span class="rfo" style="--a:${i*360/n}deg">${imgP(t,de)}</span>`).join('')}<b class="rfb"></b>${Array.from({length:10},(_,i)=>`<u style="--a:${i*36}deg;--d:${90+i%3*28}px"></u>`).join('')}<span class="rfn">${Array.from({length:m},()=>imgP(t,para)).join('')}</span></div><p role="status">${m>1?m+'× ':''}${nomePedra(t,para)}!</p><small>Toque para continuar</small>`;
  document.body.append(d);let pula;const toque=new Promise(r=>pula=r),ate=ms=>Promise.race([toque,new Promise(r=>setTimeout(r,ms))]);let foi=false;d.onclick=()=>{foi=true;pula()};
  if(!calmo){for(let i=0;i<5&&!foi;i++){som('dado',{v:.6});await ate(230)}if(!foi){som('bloqueio');navigator.vibrate?.(60)}}
  d.classList.add('fim');som('nivel');if(!foi)await ate(calmo?1600:2200);d.remove()}
const figurinhas=f=>Object.entries(BICHOS).filter(([,b])=>f(b)).map(([k,b])=>`<div style="text-align:center;font-size:15px;overflow-wrap:anywhere"><img src="${S.tem[k]?sprite(k).url:sprite(k).durl}" class="${b.lenda&&S.tem[k]?'lnd':''}" style="opacity:${S.visto[k]||S.tem[k]?1:.25}" alt="">${S.visto[k]||S.tem[k]?b.n:'?'}</div>`).join('');
// joias e metais têm o mesmo refino: três iguais viram um melhor
const linhaPedra=k=>{const[t,q]=partesP(k),tem=S.pd[k];return`<div class="bx">${imgP(t,q)}<span><b>${nomePedra(t,q)}</b> ×${tem}<br>${tag(t)} ${q>3?`defesa +${QUALI[q].df}, segura ${porc(1-QUALI[q].vd)}, barra ${porc(QUALI[q].fir)}`:`Despertar ×${String(QUALI[q].x).replace('.',',')}`}${podeJuntar(q)?`<br><i class="nota">3 viram 1 ${nomePedra(t,q+1)}</i>`:q===5?'<br><i class="nota">Vira IA depois que você vencer o Donão do Mundo.</i>':''}</span>${podeJuntar(q)?`<button class="lk" data-v="pdr:${k}" ${tem>2?'':'disabled'}>Refinar${tem>2?'':` ${tem}/3`}</button>`:''}</div>`};
const temP=f=>CHPD.filter(k=>S.pd[k]&&f(+k.slice(-1)));
const blocoMetais=()=>`<h3>Metais preciosos</h3><p>Defendem o monstro, junto com a pedra. Caem fora do Brasil. <b>Bruto</b> → <b>Lapidado</b> → <b>IA</b>.</p>${temP(q=>q>3).map(linhaPedra).join('')||'<p class="nota">Nenhum ainda.</p>'}`;
const blocoPedras=()=>`<h3>Pedras preciosas</h3><p>Caem de monstros selvagens. <b>Bruta</b> → <b>Polida</b> → <b>Lapidada</b>: três iguais viram uma melhor. Para usar, toque no monstro na aba Time.</p>${temP(q=>q<4).map(linhaPedra).join('')||'<p class="nota">Nenhuma ainda.</p>'}${S.f.acordao||temP(q=>q>3).length?blocoMetais():''}`;
// encaixe da pedra e cena do Despertar na ficha da criatura
const blocoDesp=c=>{const t=BICHOS[c.id].t;if(!ehFinal(c.id))return`<h3>Despertar</h3><p class="nota">Só na forma final. Depois, encaixe ${PEDRAS[t].m?'um':'uma'} ${PEDRAS[t].n}.</p>`;const D=DESPERTAR[c.id];
  return`<h3>Despertar</h3><div class="bx" style="border:0">${c.pd?imgP(t,c.pd):'<span class="vazia"></span>'}<span><b>${D.n}</b><br>${c.pd?`${nomePedra(t,c.pd)}. Pronto a cada ${DIFICULDADES[S.dif].carga||CARGA} turnos. Sem defesa: dano em dobro no 1 contra 1, ou atinge os dois rivais.`:`Falta encaixar ${PEDRAS[t].m?'um':'uma'} ${PEDRAS[t].n}.`}</span></div><div class="fila">${[3,2,1].filter(q=>S.pd[t+q]&&q!==c.pd).map(q=>`<button class="lk pdb" data-v="pd:${q}">${imgP(t,q)}Usar ${QUALI[q][PEDRAS[t].m?'m':'n'].toLowerCase()}</button>`).join('')}${c.pd?'<button class="lk" data-v="pd:0">Tirar pedra</button><button class="lk" data-v="cena">Ver a cena</button>':''}</div>${blocoArm(c)}`};
// metal precioso: a defesa. Fica num lugar só dele, ao lado da pedra
const blocoArm=c=>{const t=BICHOS[c.id].t,op=[6,5,4].filter(q=>S.pd[t+q]&&q!==c.mt);if(!METAIS[t]||!c.mt&&!op.length&&!S.ir)return'';
  return`<h3>Defesa de metal</h3><div class="bx" style="border:0">${c.mt?imgP(t,c.mt):'<span class="vazia"></span>'}<span>${c.mt?`<b>${nomePedra(t,c.mt)}</b><br>${txtMetal(c.mt)}.${c.mt===6?' A cada 2 rodadas dá +2 nos seus dados e −2 nos do rival.':''}`:`Encaixe ${METAIS[t].n}. Funciona junto com a pedra.`}</span></div><div class="fila">${op.map(q=>`<button class="lk pdb" data-v="pd:${q}">${imgP(t,q)}Usar ${nomePedra(t,q)}</button>`).join('')}${c.mt?'<button class="lk" data-v="pd:-1">Tirar metal</button>':''}</div>`};
function encaixa(c,q){const t=BICHOS[c.id].t;const z=q<0||q>3?'mt':'pd';if(!ehFinal(c.id)||q>0&&!S.pd[t+q])return;if(c[z])S.pd[t+c[z]]=Math.min(99,(S.pd[t+c[z]]||0)+1);if(q>0){S.pd[t+q]--;c[z]=q;som('nivel')}else{delete c[z];som('toque')}salva();SALA?.mandaEu?.()}
// itens que funcionam fora da batalha, e o aviso quando ninguém precisa
const FORA={garapa:'Todos estão com a vida cheia',rapadura:'Ninguém está caído. Na batalha também serve para quem está de pé'};
const quemPrecisa=k=>S.time.filter(c=>k==='garapa'?c.hp>0&&c.hp<vidaMax(c):k==='rapadura'?c.hp<=0:false);
async function usaFora(k){let msg='';for(;;){const al=quemPrecisa(k);if(!al.length||S.itens[k]<1){if(!msg)return;const v=await pergunta(cabec(ITENS[k].n,'<button data-v="x">Voltar</button>')+`<div class="corpo"><p><b>${msg}</b></p><p>${S.itens[k]<1?`Acabou. Compre mais na venda.`:FORA[k]+'.'}</p><div class="esc"><button class="bt" data-v="x">Voltar à mochila</button></div></div>`);return}
  const v=await pergunta(cabec(`${ITENS[k].n} em quem?`,'<button data-v="x">Voltar</button>')+`<div class="corpo">${msg?`<p><b>${msg}</b></p>`:''}<p>Você tem ${S.itens[k]}. ${ITENS[k].txt}.</p>${al.map((c,i)=>linhaB(c,'c'+i)).join('')}</div>`);if(v==='x')return;
  const c=al[+v.slice(1)],a=c.hp;S.itens[k]--;c.hp=k==='garapa'?Math.min(vidaMax(c),c.hp+curaGarapa(c)):Math.ceil(vidaMax(c)/2);msg=k==='garapa'?`${BICHOS[c.id].n} recuperou ${c.hp-a} de vida.`:`${BICHOS[c.id].n} voltou com ${c.hp} de vida.`;som('cura');salva()}}
const ELS=Object.keys(TIPOS).filter(k=>k!=='fera'&&k!=='nenhum');
const PAG={
  el:()=>{const apanha=k=>ELS.filter(q=>TIPOS[q].forte.includes(k));return `<p>Quem ataca está na linha, quem defende na coluna. <b>Verde</b> bate 1,5x. <b>Vermelho</b> bate só metade.</p>
    <table class="mat"><tr><td></td>${ELS.map(k=>`<th style="background:${TIPOS[k].c}">${TIPOS[k].n.slice(0,5)}</th>`).join('')}</tr>${ELS.map(a=>`<tr><th style="background:${TIPOS[a].c}">${TIPOS[a].n.slice(0,5)}</th>${ELS.map(b=>{const x=efic(a,b);return `<td class="${x>1?'f':x<1?'w':''}">${x>1?'1,5x':x<1?'½':'1'}</td>`}).join('')}</tr>`).join('')}</table>
    ${ELS.map(k=>`<div class="elc"><b>${tag(k)}</b>Vantagem sobre ${TIPOS[k].forte.map(tag).join(' ')}<br>Desvantagem contra ${apanha(k).map(tag).join(' ')}</div>`).join('')}
    <p style="margin-top:12px">${tag('fera')} é neutro: bate normal em todos.</p><h3>Seu time</h3>${S.time.map(c=>{const t=BICHOS[c.id].t;return `<div class="bx">${img(c.id)}<span><b>${BICHOS[c.id].n}</b> ${tag(t)}<br>Use contra ${TIPOS[t].forte.map(tag).join(' ')}<br>Evite ${apanha(t).map(tag).join(' ')}</span></div>`}).join('')}`},
  time:()=>`<div class="esc" style="margin:0 0 14px"><button class="bt" data-v="dupla">Organizar time e refúgio<small>Quem vai com você, quem fica e a dupla da batalha</small></button><button class="bt s" data-v="online">${SALA?`Sala da dupla<small>${SALA.par?`Com ${SALA.par.nome}`:'Esperando parceiro'}</small>`:'Jogar em dupla online<small>Você e um amigo, na mesma história</small>'}</button></div><h3>Vai com você (${S.time.length} de ${cabeTime(S)})</h3><p class="nota">Toque num monstro para ver a ficha, trocar golpes e encaixar pedras.</p>${S.time.map((c,i)=>`<div class="lug${i<2?' dp':''}">${lugar(i)}</div>`+linhaB(c,'t'+i)).join('')}<h3>Combo da dupla</h3>${cartaoDupla()}<h3>Refúgio</h3><p>${S.ref.length?`${S.ref.length} ${S.ref.length>1?'guardados':'guardado'}. Use <b>Organizar</b>, lá em cima, para ver e trocar.`:'Ninguém guardado ainda.'}</p>`,
  diario:()=>paginaDiario(),
  mochila:()=>`<p>${MOEDA} <b>${brl(S.din)}</b></p><h3>Itens</h3>${Object.entries(ITENS).map(([k,i])=>{const alvo=quemPrecisa(k).length,n=S.itens[k];return `<div class="bx"><span><b>${i.n}</b> ×${n}<br>${i.txt}${FORA[k]?n&&!alvo?`<br><i class="nota">${FORA[k]}</i>`:'':'<br><i class="nota">Só em batalha</i>'}</span>${FORA[k]?`<button class="lk" data-v="usa:${k}" ${n&&alvo?'':'disabled'}>Usar</button>`:''}</div>`}).join('')}${blocoPedras()}${blocoCartas()}${caixaMedalha()}${S.cert?`<h3>Itens lendários</h3><button class="certb" data-v="cert"><img src="${svgCert}" alt="${CERT}"></button><p class="nota">Toque no ícone para ver tudo o que ele faz.</p>${Object.keys(S.len).filter(k=>LENDARIOS[k].smart).map(k=>`<div class="len on"><i class="chk">✓</i><span><b>${LENDARIOS[k].n}</b>${LENDARIOS[k].txt}</span></div>`).join('')}`:`<h3>Itens lendários</h3><div class="ret"><img src="${retrato(visual())}" alt="Curumim com os itens equipados"><p>${(e=>e.length?`<b>${e.length} de ${Object.keys(S.len).length} em uso.</b> Todos funcionam juntos e aparecem no Curumim pelo mapa.`:'Os itens equipados aparecem no Curumim pelo mapa. Dá para usar todos juntos.')(listaItens(S.eq))}</p></div>${Object.keys(S.len).length>1?`<div class="esc"><button class="bt${listaItens(S.eq).length<Object.keys(S.len).length?'':' s'}" data-v="len:*">${listaItens(S.eq).length<Object.keys(S.len).length?'Equipar todos':'Guardar todos'}</button></div>`:''}${Object.entries(LENDARIOS).map(([k,l])=>{const on=listaItens(S.eq).includes(k);return S.len[k]?`<button class="len${on?' on':''}" data-v="len:${k}" aria-pressed="${on}"><i class="chk">${on?'✓':''}</i><span><b>${l.n}</b>${l.txt}</span></button>`:`<div class="len"><i class="chk"></i><span><b>???</b>${k==='caneta'?'Alguém perdeu isto na Mata Atlântica.':'Um chefe guarda este item.'}</span></div>`}).join('')}`}`,
  album:()=>`<div class="albm"><img src="${svgMedalha()}" alt=""${S.med?'':' style="filter:grayscale(1) opacity(.45)"'}><span>${S.med?'<b>Medalha do Aventureiro</b> conquistada!':`Complete o álbum e ganhe a <b>Medalha do Aventureiro</b>. Faltam ${faltamAlbum()}.`}<i><u style="width:${(1-faltamAlbum()/ALBUM.length)*100}%"></u></i></span></div><p>Capturadas: <b>${ALBUM.length-faltamAlbum()}</b> de ${ALBUM.length}. ${S.vit} vitórias.</p><div class="grade" style="margin-top:12px">${figurinhas(b=>!b.m2)}</div>${S.ir?`<h3>Curumim x o Mundo</h3><p class="nota">${S.dicas.passaporte?'<b>Passaporte Dourado</b> conquistado!':`Complete e ganhe o <b>Passaporte Dourado</b>. Faltam ${faltamMundo()} de ${ALBUM2.length}.`}</p><div class="grade">${figurinhas(b=>b.m2&&!b.velho)}</div>`:''}`,
  guia:()=>emDobras(`<div class="esc" style="margin:0 0 16px"><button class="bt" data-v="aula">Jogar o tutorial<small>Aula de captura e de batalha em dupla</small></button><button class="bt s" data-v="dados">Entender os dados<small>A conta do ataque, da defesa e do dano, com uma rolagem de treino</small></button><button class="bt s" data-v="historia">Rever a história</button></div><h3>Evolução</h3><p>Toda criatura tem três formas. Com XP ela sobe de nível e evolui nos níveis <b>8</b> e <b>16</b>. Quem luta ganha o XP inteiro; a reserva ganha 75%.</p><h3>Trocar</h3><p>Trocar <b>gasta a vez</b>: quem entra só age na rodada seguinte, então escolha bem a hora. Se alguém desmaiar, o substituto entra de graça.</p><h3>Quem joga primeiro</h3><p>O número ao lado do nome (1º, 2º...) é a ordem da rodada. Fica apagado depois que o monstro joga.</p><h3>Dois tipos de luta</h3><p><b>Contra criaturas</b>: um contra um. <b>Contra treinadores</b>: dois contra dois, com combos.</p><p>Cada criatura tem a sua vez, na ordem da iniciativa. A ficha do rival mostra o golpe que ele prepara. Toque num rival para escolher o alvo.</p>
  <h3>Os dados</h3><p><b>Dado vermelho</b>: acerto. É d20 + bônus e só decide se o golpe entra. <b>Dados laranja</b>: dano, quanto de vida o golpe tira, já com o bônus de dano, o elemento e o bloqueio. <b>Escudo azul</b>: defesa, ao lado de quem se defende. Se a defesa empatar ou passar, ela vence.</p><p><b>Esquivar</b> usa Agilidade: passou, dano zero; falhou, dano inteiro.</p><p><b>Bloquear</b> usa Defesa: passou, 1/3 do dano; falhou, 3/4.</p><p>20 natural no ataque dobra os dados. 20 natural na defesa contra-ataca. 1 natural no ataque deixa você exposto.</p>
  <h3>Inspiração</h3><p>Vem de boas defesas, críticos e tropeços. Gaste 1 para rolar dois d20 e ficar com o melhor, no ataque, na defesa ou no dado de sintonia.</p>
  <h3>Captura com PIX</h3><p>Só funciona em criatura selvagem com <b>menos de 20% da vida</b>. Você rola d20 contra uma dificuldade que cai junto com a vida dela; espécies raras são mais difíceis. Cada tentativa gasta um PIX. O <b>golpe leve</b> tira metade do dano e nunca derruba.</p>
  <h3>Monstros lendários</h3><p>Cada bioma esconde um. Ele só aparece depois da derrota do chefe, rola <b>um dado a mais no ataque e na defesa</b> e não evolui. O PIX só funciona com menos de 10% da vida dele. Se escapar, dá para tentar de novo.</p>
  ${S.f.acordao?'<h3>Fusão</h3><p>Uma vez por luta, junte dois monstros num só por <b>3 turnos</b>. No 2 contra 2, é a sua dupla. No 1 contra 1, você escolhe alguém da reserva. As vidas se somam, você <b>escolhe 4 golpes entre todos os que os dois sabem</b>, e a fusão já chega pronta para <b>dois Despertares seguidos</b>: primeiro o da cabeça, depois o do corpo. <b>Quem pede a fusão entra com a cabeça e o elemento, o outro entra com o corpo.</b> Trocar a ordem dá outra criatura.</p>':''}
  <h3>Golpes verdadeiros</h3><p>Chegam nos níveis <b>16, 28, 40 e 52</b>, cada vez mais fortes. Não rolam acerto, ninguém esquiva nem bloqueia, e o elemento não muda o dano. Em troca, <b>começam descarregados e só liberam na 3ª rodada</b>, para você e para os rivais, e depois de usados recarregam. Chefes seguram cerca de 1/3. Troque os golpes em START, Time, tocando no monstro.</p><h3>Pedras e Despertar</h3><p>Monstros selvagens às vezes soltam pedras: ${Object.entries(PEDRAS).map(([t,p])=>`${p.n} (${TIPOS[t].n})`).join(', ')}. Encaixe a pedra do elemento num monstro na <b>forma final</b> ou num <b>lendário</b>.</p><p>Com ela, o monstro ganha 1 de carga por turno em campo. Com 4, pode <b>Despertar</b>: sempre acerta, dobra o dano no 1 contra 1 e, contra dois, atinge os dois. Depois a carga volta a zero.</p><p>3 pedras iguais viram uma melhor: bruta ×1, polida ×1,2, lapidada ×1,4.</p><h3>Ataque duplo</h3><p>Junta os golpes das suas duas criaturas num só, gastando a vez das duas. Dá para usar <b>rodada sim, rodada não</b>, na vez de quem agir primeiro. O <b>dado de sintonia</b>, dourado, define a qualidade: d20 + afinidade. O rival não esquiva nem segura bem: se bloquear, passam 3/4 do dano.</p>${QUALIDADE.map((q,i)=>`<p><b>${q.n.replace('!','')}</b> (${['4 ou menos','5 a 10','11 a 17','18 ou mais'][i]}): ${q.txt}.</p>`).join('')}<p>1 natural sempre desanda, 20 natural é sempre perfeito. Com afinidade 3 ou mais, costuma valer a pena. Com 0 ou menos, melhor atacar separado.</p>
  <h3>Afinidade</h3><p>É a soma de três coisas: os <b>elementos</b> (de −3 a +3, na lista de combos), a <b>natureza</b> das duas criaturas e o <b>laço</b> (0 a 5), que cresce lutando em dupla contra treinadores.</p>${Object.values(NATUREZAS).map(n=>`<p><b>${n.n}</b> gosta de ${NATUREZAS[n.gosta].n.toLowerCase()} e evita ${NATUREZAS[n.evita].n.toLowerCase()}.</p>`).join('')}<p>Naturezas iguais também ganham +1.</p>
  <h3>Elementos</h3>${Object.entries(TIPOS).filter(([k])=>k!=='fera').map(([k,t])=>`<p>${tag(k)} forte contra ${t.forte.map(tag).join(' ')}</p>`).join('')}
  <h3>Combos</h3>${Object.entries(COMBOS).map(([k,c])=>`<div class="bx"><span><b>${c.n}</b> ${k.split('+').map(tag).join(' ')}<br>Afinidade ${maisMenos(c.af)}, bônus ${c.d.join('d')}${c.alvo?', '+c.alvo.map(q=>COND[q].n.toLowerCase()).join(' e '):''}${c.cura?', cura a dupla':''}${c.suga?', suga vida':''}${c.eu?', a dupla fica '+COND[c.eu].n.toLowerCase():''}</span></div>`).join('')}<p>Dois do mesmo elemento fazem um Eco: afinidade +1, bônus 3d6.</p>
  <h3>Condições</h3>${Object.values(COND).map(c=>`<p><span class="tg" style="background:${c.c}">${c.n}</span> ${c.txt}</p>`).join('')}${S.ir?`<h3>Fora do Brasil</h3><p><b>Aeroporto:</b> leva aos países já abertos. A cada chegada tem jokenpô com o agente.</p><p><b>Três dados:</b> a cada viagem você pode investir. Fora do Brasil, só de novo depois de vencer uma luta. Lá fora, o rendimento vai até +100%, o imposto até −10% e a inflação até −5%. No Brasil, até +50%, −50% e −25%.</p><p><b>Metais:</b> defendem o monstro e ficam junto com a pedra, no mesmo monstro: ajudam na defesa, seguram parte do dano verdadeiro e do Despertar e barram efeitos ruins. O Joe Bigorna, nos Estados Unidos, troca pedra por metal e metal por pedra, refina e vende.</p><p><b>Cartas:</b> cada monstro leva até 5, do elemento dele. Uma é sorteada a cada ataque.</p><p><b>Itens Smart:</b> cada chefe do mundo deixa um. O que cada um faz está na Mochila.</p><p><b>Notas frias:</b> são sete, uma por país. Junte todas e mostre no aeroporto de Brasília.</p>`:''}`),
  ajustes:()=>`<h3>Dificuldade</h3><p>Pode trocar quando quiser, sem perder nada.</p><div class="esc">${Object.entries(DIFICULDADES).map(([k,d])=>`<button class="bt ${S.dif===k?'':'s'}" data-v="dif:${k}">${d.n}${S.dif===k?' (atual)':''}<small>${d.txt}</small></button>`).join('')}</div><h3>Imagem e som</h3><div class="esc"><button class="bt" data-v="graf">${fofoLigado()?'Voltar aos gráficos de pixels':'Usar os gráficos novos'}<small>O progresso não muda</small></button></div><div class="esc"><button class="bt s" data-v="vel">Velocidade da batalha: ${['normal','rápida','muito rápida'][RITMOS.indexOf(S.vel)]}<small>Na luta: botão ▶, ou segure o dedo na tela para acelerar</small></button></div>${[['vm','Música'],['vs','Efeitos']].map(([k,n])=>`<div class="vol"><span>${n}</span>${['Não','Baixo','Médio','Alto'].map((t,i)=>`<button class="lk${S[k]===i?' on':''}" data-v="${k}:${i}" aria-pressed="${S[k]===i}">${t}</button>`).join('')}</div>`).join('')}<h3>Jogo salvo</h3><p>O jogo salva sozinho neste celular. Use SALVAR JOGO, lá em cima, para levar o progresso a outro.</p><div class="esc"><button class="bt s" data-v="recup">Recuperar jogo salvo</button></div><h3>Versão ${VERSAO}</h3><p>O jogo se atualiza sozinho. Se algo parecer antigo, toque abaixo: o progresso não muda.</p><div class="esc"><button class="bt s" data-v="atual">Atualizar o jogo agora</button></div><div class="esc" style="margin-top:22px"><button class="bt s" data-v="capa">Voltar à capa</button></div>`};
// guia em assuntos que abrem com um toque, para não virar uma página sem fim
function emDobras(t){const[ini,...p]=t.split('<h3>');return ini+p.map(q=>{const[h,...c]=q.split('</h3>');return`<details class="dob"><summary>${h}</summary>${c.join('</h3>')}</details>`}).join('')}
const TXTV='<p class="nota">Dano verdadeiro: não rola acerto, ninguém esquiva nem bloqueia, e o elemento não atrapalha. Recarrega depois de usar. Só os chefes seguram uma parte.</p>';
// escolhe os 4 golpes entre todos que a criatura já sabe
async function trocaGolpes(c){let sel=[...c.g];const tds=sabe(c);for(const k of c.g)if(!tds.includes(k))tds.unshift(k);
  const ok=await new Promise(r=>{const p=(rol=0,msg='')=>{const at=sel.some(k=>GOLPES[k].d&&!GOLPES[k].r);folha.innerHTML=cabec(`Golpes de ${BICHOS[c.id].n}`,'<button id="cx">Cancelar</button>')+`<div class="corpo"><p>Escolha até 4. Toque para tirar ou pôr. (${sel.length}/4)</p>${TXTV}<div class="esc">${tds.map((k,i)=>`<button data-i="${i}" class="gsel${sel.includes(k)?' on':''}">${linhaG(k,c)}</button>`).join('')}</div></div><div class="gpe">${msg?`<p>${msg}</p>`:!at?'<p>Leve pelo menos um ataque que não recarrega.</p>':''}<button class="bt" id="ok" ${at?'':'disabled'}>Usar estes golpes</button></div>`;folha.hidden=false;const k=folha.querySelector('.corpo');k.scrollTop=rol;
    folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');const g=tds[+b.dataset.i];if(sel.includes(g))sel=sel.filter(q=>q!==g);else if(sel.length<4)sel.push(g);else return p(k.scrollTop,'Já são 4. Tire um antes de pôr outro.');p(k.scrollTop)});$('#cx').onclick=()=>{som('toque');r(false)};$('#ok').onclick=()=>{som('bom');r(true)}};p()});
  if(ok){c.g=sel;salva();SALA?.mandaEu?.()}}
async function ficha(l,i,org=false){const c=l[i],muda=ficha.u!==c.u;ficha.u=c.u;if(muda)voz(c.id,{d:.1});const b=BICHOS[c.id],tm=l===S.time,prx=[...b.g,...verdadeirosDe(c.id)].sort((x,y)=>x[0]-y[0]).find(g=>g[0]>c.lv),guard=sabe(c).filter(k=>!c.g.includes(k));
  const v=await pergunta(cabec(b.n,'<button data-v="x">Voltar</button>')+`<div class="corpo">${img(c.id,'grande')}<p style="text-align:center">nível ${c.lv} ${tag(b.t)} natureza ${NATUREZAS[c.nt].n.toLowerCase()}</p><p style="margin-top:8px">${b.x}</p>${tabAts(c)}<p>Vida ${c.hp}/${vidaMax(c)}. XP ${c.xp}/${xpPara(c.lv)}.</p><p>Esquiva d20 ${sinal(at(c)[2]+prof(c.lv)-2)}, bloqueio d20 ${sinal(at(c)[1]+prof(c.lv))}${c.dd?`, mais 1d${dadoDef(c)} nos dois`:''}.</p><h3>Golpes</h3>${c.g.map(k=>linhaG(k,c)).join('')}${guard.length?`<button class="bt" style="width:100%;margin-top:8px" data-v="golpes">Trocar golpes<small>${guard.length} ${guard.length>1?'guardados':'guardado'}${guard.some(k=>GOLPES[k].v)?', com dano verdadeiro':''}</small></button>`:''}${prx?`<p style="margin-top:8px">Próximo golpe no nível ${prx[0]}: ${GOLPES[prx[1]].n}.</p>`:''}${blocoDesp(c)}<h3>Evolução</h3><div class="linha">${b.linha.map((i,n)=>`${n?`<i>→</i>`:''}<div><img src="${n<b.fase||S.visto[i]||S.tem[i]?sprite(i).url:sprite(i).durl}" alt="">${n<b.fase||S.visto[i]||S.tem[i]?BICHOS[i].n:'?'}<br>${n?`nível ${BICHOS[b.linha[n-1]].ev[1]}`:'início'}</div>`).join('')}</div>
  ${cartasDe(c)}<h3>Afinidade com o time</h3>${S.time.filter(q=>q!==c).map(q=>{const f=afinDe(c,q);return`<div class="bx">${img(q.id)}<span><b>${BICHOS[q.id].n}</b>, ${NATUREZAS[q.nt].n.toLowerCase()}<br><b>${maisMenos(f.t)}</b> ${dicaAf(f.t)}<br>elementos ${maisMenos(f.e)}, natureza ${maisMenos(f.n)}, laço ${f.l}</span></div>`}).join('')||'<p>Capture mais criaturas para formar duplas.</p>'}
  ${org?'':'<div class="fila"><button class="lk" data-v="mover">Mudar de lugar</button></div>'}</div>`);
  if(v==='golpes'){await trocaGolpes(c);return ficha(l,i,org)}
  if(v.startsWith('pd:')){encaixa(c,+v.slice(3));return ficha(l,i,org)}
  if(v==='cena'){folha.hidden=true;await cenaDespertar(c.id,['tatuira'],{pd:c.pd});return ficha(l,i,org)}
  if(v==='ctA'){enche(c);som('nivel');salva();return ficha(l,i,org)}if(v.startsWith('ct+:')){poeCarta(c,v.slice(4));som('item');salva();return ficha(l,i,org)}if(v.startsWith('ct-:')){tiraC(c,+v.slice(4));som('toque');salva();return ficha(l,i,org)}
  if(v==='mover')await organiza(c)}

/* ---------- entradas e laço ---------- */
const cruz=$('#cruz');
function lerCruz(e){const r=cruz.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;seg=Math.hypot(x,y)<r.width*.08?seg:Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];rota=[];alvoFala=null;pintaCruz()}
const pintaCruz=()=>cruz.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!seg&&b.dataset.d===seg.join()));
cruz.addEventListener('pointerdown',e=>{cruz.setPointerCapture(e.pointerId);lerCruz(e)});cruz.addEventListener('pointermove',e=>{if(seg&&cruz.hasPointerCapture(e.pointerId))lerCruz(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cruz.addEventListener(n,()=>{seg=null;pintaCruz()});
$('#bA').onclick=()=>cx2.hidden?botaoA():cx2.click();$('#bM').onclick=()=>menu();
const TEC={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
addEventListener('keydown',e=>{if(/^(TEXTAREA|INPUT)$/.test(e.target.tagName))return;if(TEC[e.key]&&modo==='mundo'&&folha.hidden){seg=TEC[e.key];rota=[];alvoFala=null;e.preventDefault()}else if(e.key==='Enter'||e.key===' '){if(!cx2.hidden){cx2.click();e.preventDefault()}else if(document.activeElement===document.body)botaoA()}else if(e.key==='Escape'&&folha.hidden)menu()});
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
if(GL){capa();requestAnimationFrame(quadro);chamado()}
else{folha.innerHTML=cabec('Curumim x Monstros')+'<div class="corpo"><p>Este aparelho não abriu os gráficos 3D. Feche outras abas, atualize o Chrome e tente de novo.</p></div>';folha.hidden=false}
// ---------- atualização ----------
// A versão nova chega com o jogo aberto, e no celular ele quase nunca é fechado de verdade. Então ele troca sozinho
// assim que você estiver parado na capa ou no mapa, e volta para o mesmo lugar.
let versaoNova=false;
const podeTrocar=()=>!SALA&&folha.hidden&&$('#cena').hidden&&cx2.hidden&&$('#dica').hidden&&!$('#historia3')&&(modo==='capa'||modo==='mundo'&&!ocupado&&ANDA.t>=1);
function trocaVersao(){if(!versaoNova||!podeTrocar())return false;versaoNova=false;if(modo==='mundo'){salva();try{sessionStorage.setItem('encantaria-volta','1')}catch{}}location.reload();return true}
function chegouVersao(){versaoNova=true;trocaVersao()}
setInterval(trocaVersao,1500);
// botão dos Ajustes: joga fora os arquivos guardados e baixa tudo de novo. O progresso fica em outro lugar e não é tocado
async function forcaVersao(){salva();try{for(const r of await navigator.serviceWorker?.getRegistrations?.()||[])await r.unregister();for(const k of await caches.keys())if(k.startsWith('encantaria-v'))await caches.delete(k)}catch{}location.reload()}
try{if(sessionStorage.getItem('encantaria-volta')){sessionStorage.removeItem('encantaria-volta');setTimeout(async()=>{const b=$('#cont');if(b&&modo==='capa'&&folha.hidden){await b.onclick();const l=$('#lugar');l.textContent=`Jogo atualizado: versão ${VERSAO}`;l.hidden=false;setTimeout(()=>l.hidden=true,3500)}},400)}}catch{}
if('serviceWorker'in navigator&&location.protocol==='https:'){const tinha=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(g=>{const ve=()=>{if(!document.hidden)g.update().catch(()=>{})};document.addEventListener('visibilitychange',ve);setInterval(ve,600000)}).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(tinha)chegouVersao()})}
