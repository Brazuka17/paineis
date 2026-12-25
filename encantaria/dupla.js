// Dupla online: dois celulares, um monstro cada. O anfitrião roda as regras; o convidado recebe cada passo e responde quando é a vez dele.
// A ligação é direta entre os celulares (PeerJS/WebRTC). O servidor público só apresenta um ao outro.
const VERSAO=17,PREFIXO='curumim-x-monstros-',ESPERA_QUEDA=45000,ESPERA_VEZ=120000;
const REDE=()=>window.REDE_TESTE||{};
const letras='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',codigoSala=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>letras[n%letras.length]).join('');
const limpaCod=t=>String(t).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const limpaNome=t=>String(t||'').replace(/[^\p{L}\p{N} .\-]/gu,'').trim().slice(0,12)||'Jogador';
// Nada que chega do outro celular vira HTML
const limpo=(v,p=0)=>p>12?null:typeof v==='string'?v.replace(/[<>&"]/g,'').slice(0,600):Array.isArray(v)?v.slice(0,300).map(q=>limpo(q,p+1)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).slice(0,80).filter(([k])=>k!=='__proto__').map(([k,q])=>[k.replace(/[<>&"]/g,''),limpo(q,p+1)])):v;
let carregou=null;
const carregaPeer=()=>carregou||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>{carregou=null;no(Error('sem peerjs'))};document.head.append(s)});

/* ---------- canal: entrega tudo, em ordem, mesmo se a ligação cair e voltar ---------- */
function canal(ouve,estado){
  const C={con:null,saida:[],env:0,rec:0,vivo:false,caiu:Date.now(),visto:0};
  const poe=(con,m)=>{try{con.send(m)}catch{}};
  C.manda=m=>{const p={n:++C.env,m};C.saida.push(p);if(C.vivo)poe(C.con,p)};
  C.cai=()=>{if(C.con){const c=C.con;C.con=null;try{c.close()}catch{}}if(C.vivo){C.vivo=false;C.caiu=Date.now();estado(false)}};
  C.liga=con=>{if(C.con&&C.con!==con){const v=C.con;C.con=null;try{v.close()}catch{}}C.con=con;C.vivo=false;C.visto=Date.now();
    con.on('data',d=>{if(C.con!==con||!d||typeof d!=='object')return;C.visto=Date.now();
      if('oi'in d){C.saida=C.saida.filter(p=>p.n>d.oi);for(const p of C.saida)poe(con,p);if(!C.vivo){C.vivo=true;estado(true)}return}
      if('ok'in d){C.saida=C.saida.filter(p=>p.n>d.ok);return}
      if(d.n===C.rec+1){C.rec++;ouve(limpo(d.m))}});
    const fim=()=>{if(C.con===con)C.cai()};con.on('close',fim);con.on('error',fim);poe(con,{oi:C.rec})};
  C.pulso=setInterval(()=>{if(!C.con)return;poe(C.con,{ok:C.rec});if(Date.now()-C.visto>13000)C.cai()},3500);
  C.fecha=()=>{clearInterval(C.pulso);estado=()=>{};ouve=()=>{};C.cai()};
  return C}

/* ---------- batalha pelo fio ---------- */
// criaturas viram endereço [lado, posição]; o outro celular troca pelo objeto dele
const ehLut=o=>!!o&&typeof o==='object'&&!!o.c&&!!o.cond&&'lado'in o;
const cod=(v,B)=>v===B?{$b:1}:ehLut(v)?{$l:[v.lado,B.times[v.lado].indexOf(v)]}:Array.isArray(v)?v.map(q=>cod(q,B)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,q])=>typeof q!=='function').map(([k,q])=>[k,cod(q,B)])):v;
const decod=(v,B)=>!v||typeof v!=='object'?v:v.$b?B:v.$l?B.times[v.$l[0]]?.[v.$l[1]]:Array.isArray(v)?v.map(q=>decod(q,B)):Object.fromEntries(Object.entries(v).map(([k,q])=>[k,decod(q,B)]));
const foto=B=>({t:B.times.map(s=>s.map(l=>({c:l.c,cond:l.cond,rec:l.rec,ini:l.ini,agiu:l.agiu,gx:l.gx||null,plano:cod(l.plano||null,B)}))),campo:B.campo.map(s=>s.map(l=>l?B.times[l.lado].indexOf(l):-1)),ordem:cod(B.ordem,B),insp:B.insp,rodada:B.rodada,ult:B.ultCombo,tam:B.tam});
function revela(B,f){
  f.t.forEach((s,i)=>s.forEach((q,k)=>{const l=B.times[i][k];if(!Object.hasOwn(BICHOS,q.c.id))throw Error('criatura');for(const x of Object.keys(q.cond))if(!Object.hasOwn(COND,x))delete q.cond[x];Object.assign(l.c,q.c);l.c.g=l.c.g.filter(g=>Object.hasOwn(GOLPES,g));l.cond=q.cond;l.rec=q.rec;l.ini=q.ini;l.agiu=q.agiu;l.gx=Array.isArray(q.gx)?q.gx.filter(g=>Object.hasOwn(GOLPES,g)):null;l.plano=decod(q.plano,B)}));
  B.campo=f.campo.map((s,i)=>s.map(k=>k<0?null:B.times[i][k]));B.ordem=decod(f.ordem,B);B.insp=f.insp;B.rodada=f.rodada;B.ultCombo=f.ult;B.tam=f.tam||[2,2]}
const espelho=(op,f)=>{const B={op,eu:1,times:f.t.map((s,i)=>s.map((q,k)=>({c:{...q.c},lado:i,cond:{},rec:{},dono:i?undefined:k}))),campo:[[],[]],ordem:[],insp:[0,0],rodada:0,ultCombo:[-9,-9],tam:[2,2],leve:false};consultas(B,op);revela(B,f);return B};
const MOSTRA=['inic','vez','diz','insp','limpa','rola','efeito','critico','dano','cura','cond','erra','entra','sai','semDano','cai','combo','atualiza'];
// o parceiro pede o ataque duplo, que gasta a vez dos dois: precisa do seu sim
const aceita=(B,l,alvo,quem)=>new Promise(r=>{const p=B.par(l),cb=comboDe(tipo(l),tipo(p)),ch=chancesCombo(B.afin(l,p).t);som('combo');navigator.vibrate?.(60);
  cmd.innerHTML=`<div class="tit"><b>${quem} chama um ataque duplo!</b></div><p style="font-size:18px;color:#fff">${cb.n} em ${BICHOS[alvo.c.id].n}. Gasta a vez de vocês dois. Desanda ${ch[0]}%, perfeito ${ch[3]}%.</p><div class="op"><button data-v="s" style="background:#0f8f7c"><b>Bora!</b></button><button data-v="n"><b>Agora não</b></button></div>`;
  cmd.querySelectorAll('[data-v]').forEach(e=>e.onclick=()=>{som('toque');mostraFalas();r(e.dataset.v==='s')})});
// se o parceiro sumiu, o jogo assume o monstro dele
const autoGolpe=(B,l)=>{const d=decide(l,B.vivos(1),.8);return{t:'golpe',k:d.k,alvo:d.alvo,insp:false}};
const autoDefesa=(B,o)=>({m:melhorDefesa(o.b,o.tot,o.soBloq),insp:false});
function respostaBoa(B,l,a,bolsa){
  if(!a||typeof a!=='object')return false;const al=B.vivos(1).includes(a.alvo);a.insp=!!a.insp&&B.insp[0]>0;a.leve=false;
  if(a.t==='golpe'){if(!golpesDaVez(l).includes(a.k)||l.rec[a.k])return false;if(!GOLPES[a.k].d)a.insp=false;return al}
  if(a.t==='combo')return al&&B.podeCombo(l);if(a.t==='fuga')return true;
  if(a.t==='item')return['garapa','guarana','rapadura'].includes(a.k)&&bolsa[a.k]>0&&ehLut(a.l)&&a.l.lado===0&&(a.k==='rapadura')===(a.l.c.hp<=0);
  return false}
function uiDupla(X,op){
  const C=X.C,ui=Object.create(TELA);let B=null,qid=0;
  const eco=(k,a)=>C.manda({t:'ui',k,a:cod(a,B),f:foto(B)});
  for(const k of MOSTRA)ui[k]=(...a)=>{eco(k,a);return TELA[k](...a)};
  ui.comeca=b=>{B=b;B.eu=0;BAT=B;C.manda({t:'ini',op:{tam:2,coop:1,nomes:op.nomes,bioma:op.bioma,nome:op.nome,difn:op.difn},f:foto(B)});return TELA.comeca(B)};
  ui.xp=async(b,c)=>{X.caidos.push({id:c.id,lv:c.lv})};
  const aviso=t=>C.manda({t:'aviso',x:t});
  // pergunta ao convidado e espera; se ele cair por muito tempo, segue sem ele
  const pede=(k,a,reserva)=>new Promise(ok=>{const q=++qid,t0=Date.now();let avisou=false;C.manda({t:'perg',q,k,a:cod(a,B),f:foto(B)});
    const fim=v=>{clearInterval(r);X.resp=null;ok(v)};X.resp=(n,v)=>{if(n===q)fim(decod(v,B))};
    const r=setInterval(()=>{const fora=!C.vivo;if(fora&&!avisou){avisou=true;conta(`A ligação com ${X.par.nome} caiu. Esperando voltar...`)}if(!fora&&avisou){avisou=false;conta(`${X.par.nome} voltou!`)}
      if(X.fim||fora&&Date.now()-C.caiu>REDE().queda||fora&&Date.now()-C.caiu>ESPERA_QUEDA||!fora&&Date.now()-t0>ESPERA_VEZ){C.manda({t:'cancela',q});conta(`O jogo assume o monstro de ${X.par.nome} nesta vez.`);fim(reserva())}},400)});
  ui.escolhe=async(b,l)=>{for(;;){let a;
    if(l.dono){conta(`${X.par.nome} está escolhendo...`);a=await pede('escolhe',[B,l],()=>null);if(!a||!respostaBoa(B,l,a,op.bolsas[1]))a=autoGolpe(B,l)}
    else{aviso(`${X.eu.nome} está escolhendo...`);a=await TELA.escolhe(B,l)}
    if(a.t!=='combo')return a;
    let sim;if(l.dono)sim=await aceita(B,l,a.alvo,X.par.nome);else{conta(`Você chamou ${X.par.nome} para o ataque duplo...`);sim=await pede('aceita',[B,l,a.alvo,X.eu.nome],()=>true)}
    if(sim)return a;await ui.diz(`${l.dono?X.eu.nome:X.par.nome} preferiu não combinar agora.`,B)}};
  ui.defende=async(b,o)=>{if(o.b.dono){conta(`${X.par.nome} está se defendendo...`);const d=await pede('defende',[B,o],()=>null);return d&&(d.m==='blo'||d.m==='esq'&&!o.soBloq)?{m:d.m,insp:!!d.insp&&B.insp[0]>0}:autoDefesa(B,o)}
    aviso(`${X.eu.nome} está se defendendo...`);return TELA.defende(B,o)};
  return ui}

/* ---------- sala ---------- */
let SALA=null;
const nomeSalvo=()=>{try{return localStorage.getItem('encantaria-nome')||''}catch{return''}};
const biomasAbertos=t=>Object.entries(MAPAS).filter(([k])=>t||abriu(k,S.f)).reverse();
const advs=t=>biomasAbertos(t).flatMap(([k,m])=>[{id:'mata:'+k,n:`Monstros: ${m.nome}`,txt:'Dois monstros do nível de vocês'},...m.gente.filter(g=>g.time&&!g.bicho).map(g=>({id:g.id,n:g.n,txt:m.treinador})),...m.gente.filter(g=>g.item).map(g=>({id:g.id,n:g.n,txt:`Chefe: ${m.nome}. Derruba ${LENDARIOS[g.item].n}`}))]);
function montaLuta(id,a,b){
  const lv=Math.max(4,Math.round((a.lv+b.lv)/2)),g=TODOS.find(q=>q.id===id),m=MAPAS[id.split(':')[1]]||Object.values(MAPAS).find(q=>q.gente.includes(g))||MAPAS.clareira;
  if(g?.item){const c=novo(g.bicho,lv);c.da=2;c.vi=BICHOS[g.bicho].duo?Math.round(lv*BICHOS[g.bicho].duo):CHEFE_DUPLA(lv);c.hp=vidaMax(c);return{foes:[c],bioma:m.noite,item:g.item,pr:Math.round(g.pr*.6),nome:null}}
  const base=g?.time?g.time.map(t=>t[0]):m.zonas.flatMap(z=>z.b),q=[...base].sort(()=>Math.random()-.5);if(q.length<2)q.push(q[0]);
  return{foes:q.slice(0,2).map(i=>novo(formaNoNivel(i,lv),lv)),bioma:m.dia,pr:g?Math.round(g.pr*.6):20,nome:g?g.n:null}}
// são só dois monstros, sem reserva: o chefe vem com menos vida que na campanha
const CHEFE_DUPLA=lv=>-Math.max(0,Math.round(lv<23?lv*.1:(28-lv)*.4));

async function dupla(cod0=''){
  if(ocupado&&!cod0)return;ocupado=true;rota=[];if(S.time.length&&!S.dicas.historia)S.dicas.historia=1;
  const sai=()=>{ocupado=false;explora()};let cod=limpaCod(cod0),nome=nomeSalvo(),msg='';
  const X=await new Promise(ok=>{const p=()=>{folha.innerHTML=cabec('Dupla online','<button id="sai">Voltar</button>')+`<div class="corpo"><p>Cada um entra com <b>um monstro</b> e vocês lutam lado a lado. O ataque duplo só sai se os dois toparem. Os dois ganham XP e BRL.</p><h3>Seu nome</h3><input id="nm" maxlength="12" autocomplete="off" placeholder="Como o parceiro vai ver" value="">${cod?'':'<h3>Começar</h3><div class="esc"><button class="bt" id="cria">Criar sala<small>Você manda o código para o parceiro</small></button></div>'}<h3>${cod?'Entrar na sala':'Já tem um código?'}</h3><input id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="Código" value=""><div class="esc" style="margin-top:9px"><button class="bt ${cod?'':'s'}" id="entra">Entrar na sala</button></div><p style="color:#b02c16;margin-top:10px"><b>${msg}</b></p><p style="margin-top:14px;font-size:16px">Os celulares se ligam direto um no outro, então cada um enxerga o endereço de internet do outro. Jogue com quem você conhece.</p></div>`;folha.hidden=false;
    $('#nm').value=nome;$('#cd').value=cod;$('#nm').oninput=e=>nome=e.target.value;$('#cd').oninput=e=>{e.target.value=limpaCod(e.target.value)};
    const vai=(host,c)=>{nome=limpaNome(nome);try{localStorage.setItem('encantaria-nome',nome)}catch{}som('toque');ok({host,cod:c,nome})};
    $('#sai').onclick=()=>{som('toque');ok(null)};if($('#cria'))$('#cria').onclick=()=>vai(true,codigoSala());
    $('#entra').onclick=()=>{const c=limpaCod($('#cd').value);if(c.length<5){msg='O código tem 5 letras ou números.';cod='';return p()}vai(false,c)}};p()});
  if(!X)return sai();
  try{await carregaPeer()}catch{await pergunta(cabec('Sem internet')+'<div class="corpo"><p>Não consegui carregar a parte online. Confira a internet e tente de novo.</p><div class="esc"><button class="bt" data-v="k">Voltar</button></div></div>');return sai()}
  await sala(X);sai()}

function sala({host,cod:codigo,nome}){return new Promise(sair=>{
  const X=SALA={host,codigo,eu:{nome,c:S.time.find(c=>c.hp>0)||S.time[0]},par:null,C:null,luta:false,caidos:[],resp:null,fim:false,adv:advs()[0].id,escolhendo:false,msg:host?'Abrindo a sala...':'Procurando a sala...'};
  let peer=null,tk=codigoSala()+codigoSala(),tent=null,desde=Date.now(),parTk=null,fila=Promise.resolve(),B=null,cancel=null,atual=0;const canceladas=new Set();
  const abre=()=>{ // cria (ou recria) a identidade na rede
    const o=REDE().peer||{};peer=host?new Peer(PREFIXO+X.codigo,{debug:0,...o}):new Peer(PREFIXO+'c-'+codigoSala()+codigoSala(),{debug:0,...o});const eu=peer;
    eu.on('open',()=>{if(host){if(!X.par){X.msg='Esperando o parceiro entrar...';desenha()}}else liga()});
    eu.on('error',e=>{if(X.fim||peer!==eu)return;const t=e.type;
      if(host&&t==='unavailable-id'){if(!X.par&&!X.aberta)X.codigo=codigoSala();eu.destroy();setTimeout(()=>!X.fim&&abre(),X.aberta?3000:200);return}
      if(t==='browser-incompatible'){X.msg='Este navegador não faz ligação direta. Use o Chrome atualizado.';desenha()}
      else if(!X.C?.vivo&&['network','server-error','socket-error','socket-closed'].includes(t)){X.msg='Sem resposta da rede. Tentando de novo...';desenha()}});
    if(host){eu.on('open',()=>X.aberta=true);eu.on('connection',recebe)}
    eu.on('disconnected',()=>{if(!X.fim&&peer===eu)setTimeout(()=>{if(!X.fim&&peer===eu&&eu.disconnected&&!eu.destroyed)try{eu.reconnect()}catch{}},1500)})};
  const recusa=(con,e)=>con.on('open',()=>{con.send({erro:e});setTimeout(()=>con.close(),800)});
  function recebe(con){const m=con.metadata||{};if(m.v!==VERSAO)return recusa(con,'versao');
    if(parTk&&m.tk!==parTk){if(X.C.vivo||X.luta)return recusa(con,'cheia');X.C.fecha();parTk=null;X.par=null}
    con.on('open',()=>{if(X.fim)return con.close();if(!parTk){parTk=String(m.tk);X.C=canal(ouve,estado);X.C.liga(con);mandaEu()}else X.C.liga(con)})}
  let ultCon=null;
  function liga(){if(X.fim||X.C?.vivo||!peer||peer.destroyed)return;if(peer.disconnected){try{peer.reconnect()}catch{}return}
    if(ultCon&&!ultCon.open)try{ultCon.close()}catch{}
    const con=ultCon=peer.connect(PREFIXO+X.codigo,{reliable:true,serialization:'json',metadata:{v:VERSAO,tk}});con.t0=Date.now();
    con.on('open',()=>{con.on('data',d=>{if(d?.erro){X.barrado=true;X.msg=d.erro==='versao'?'Os dois precisam da mesma versão do jogo. Fechem e abram o jogo com internet, os dois.':'Essa sala já tem dois jogadores.';desenha()}});if(!X.C){X.C=canal(ouve,estado);X.C.liga(con);mandaEu()}else X.C.liga(con)})}
  if(!host)tent=setInterval(()=>{if(X.barrado||X.C?.vivo)return;if(!X.C&&Date.now()-desde>20000){X.msg='Ainda não achei a sala. Confira o código e peça para o parceiro deixar o jogo aberto na tela.';desenha()}if(!ultCon||!X.C?.con&&Date.now()-ultCon.t0>5000)liga()},1000);
  const volta=()=>{if(document.hidden||X.fim||!peer)return;if(peer.destroyed)abre();else if(peer.disconnected)try{peer.reconnect()}catch{}if(!host&&!X.C?.vivo)liga()};document.addEventListener('visibilitychange',volta);
  let trava=null;navigator.wakeLock?.request('screen').then(t=>X.fim?t.release():trava=t).catch(()=>{});
  const mandaEu=()=>X.C?.manda({t:'eu',nome:X.eu.nome,c:X.eu.c,it:S.itens,len:S.eq});
  function estado(on){if(X.fim)return;if(!X.luta)desenha();else if(!host)conta(on?'Ligação de volta!':'A ligação caiu. Tentando voltar...');if(on)som('bom');else if(!host)setTimeout(liga,300)}
  function ouve(m){try{
    if(m.t==='eu'){const c=limpaBicho(m.c);if(!c)return;X.par={nome:limpaNome(m.nome),c,it:{garapa:num(m.it?.garapa,0,99,0),guarana:num(m.it?.guarana,0,99,0),rapadura:num(m.it?.rapadura,0,99,0)},len:typeof m.len==='string'&&Object.hasOwn(LENDARIOS,m.len)?m.len:null};if(!X.luta)desenha()}
    else if(m.t==='tchau'){X.tchau=true;if(host){X.par=null;parTk=null;X.C.fecha();X.C=null;X.msg='O parceiro saiu. A sala continua aberta.';if(!X.luta)desenha()}else acaba(`${X.par?.nome||'O anfitrião'} fechou a sala.`)}
    else if(host){if(m.t==='resp')X.resp?.(m.q,m.v)}
    else if(m.t==='adv'){X.adv=m.id;if(!X.luta)desenha()}
    else if(m.t==='cancela'){canceladas.add(m.q);if(atual===m.q)cancel?.()}
    else if(['ini','ui','perg','aviso','fim'].includes(m.t))fila=fila.then(()=>X.fim?0:passo(m)).catch(e=>{console.error(e)})}catch(e){console.error(e)}}
  /* convidado: repete na tela o que as regras fizeram no outro celular */
  async function passo(m){
    if(m.t==='ini'){X.luta=true;fecha();musica(Object.values(MAPAS).some(q=>q.noite===m.op.bioma)?'chefe':'luta');for(const q of m.f.t[1])S.visto[q.c.id]=1;
      const op={...m.op,coop:1,tam:2,mochila:S.itens,nomes:[limpaNome(m.op.nomes?.[0]),limpaNome(m.op.nomes?.[1])],difn:Object.hasOwn(DIFICULDADES,m.op.difn)?m.op.difn:'facil'};B=BAT=espelho(op,m.f);return TELA.comeca(B)}
    if(!B)return;
    if(m.t==='aviso')return conta(m.x);
    if(m.t==='ui'){if(!MOSTRA.includes(m.k))return;revela(B,m.f);return TELA[m.k](...decod(m.a,B))}
    if(m.t==='perg'){if(canceladas.has(m.q))return;revela(B,m.f);const f=m.k==='aceita'?aceita:m.k==='escolhe'?(...a)=>TELA.escolhe(...a):m.k==='defende'?(...a)=>TELA.defende(...a):null;if(!f)return;atual=m.q;navigator.vibrate?.(40);
      const v=await Promise.race([f(...decod(m.a,B)).then(v=>({v})),new Promise(r=>cancel=()=>r(null))]);atual=0;cancel=null;
      if(!v){B.miraEm=B.trocaPor=null;LU.alvo=null;$('#dica').hidden=true;mostraFalas();return conta('Demorou demais: o jogo escolheu por você.')}
      if(v.v?.t==='item'&&S.itens[v.v.k]>0){S.itens[v.v.k]--;salva()}
      return X.C.manda({t:'resp',q:m.q,v:cod(v.v,B)})}
    if(m.t==='fim'){const c=X.eu.c;BAT=null;B=null;c.hp=Math.max(1,num(m.hp,0,vidaMax(c),1));
      await premia({coop:1,tam:2,foes:[],pr:num(m.pr,0,5000,0),item:typeof m.item==='string'&&Object.hasOwn(LENDARIOS,m.item)?m.item:null},{fim:['venceu','perdeu','fugiu'].includes(m.fim)?m.fim:'fugiu',pegos:[],B:{juntos:new Map(),parts:new Set([c])}},(m.caidos||[]).slice(0,2).filter(q=>Object.hasOwn(BICHOS,q.id)).map(q=>({id:q.id,lv:num(q.lv,1,40,1)})));
      X.luta=false;c.hp=vidaMax(c);salva();musica('mundo');mandaEu();desenha()}}
  /* anfitrião: roda a batalha de verdade */
  async function luta(){
    X.luta=true;X.caidos=[];fecha();const a=X.eu.c,b={...X.par.c,g:[...X.par.c.g]};a.hp=vidaMax(a);b.hp=vidaMax(b);
    const M=montaLuta(X.adv,a,b);for(const f of M.foes)S.visto[f.id]=1;musica(M.item?'chefe':'luta');
    const op={coop:1,tam:2,time:[a,b],foes:M.foes,esperto:1,bioma:M.bioma,nome:M.nome,nomes:[X.eu.nome,X.par.nome],difn:S.dif,dif:DIFICULDADES[S.dif],bolsas:[S.itens,{...X.par.it}],lends:[S.eq,X.par.len],mochila:S.itens};
    const r=await batalha({...op,ui:uiDupla(X,op)});BAT=null;if(X.fim)return;
    X.C?.manda({t:'fim',fim:r.fim,caidos:X.caidos,hp:b.hp,pr:M.pr,item:M.item});a.hp=Math.max(1,a.hp);
    await premia({coop:1,tam:2,foes:M.foes,pr:M.pr,item:M.item},{fim:r.fim,pegos:[],B:{juntos:new Map(),parts:new Set([a])}},X.caidos);
    X.luta=false;a.hp=vidaMax(a);salva();musica('mundo');mandaEu();desenha()}
  function acaba(m){if(X.fim)return;X.fim=true;clearInterval(tent);document.removeEventListener('visibilitychange',volta);trava?.release?.().catch(()=>{});const p=peer;setTimeout(()=>{X.C?.fecha();try{p?.destroy()}catch{}},400);SALA=null;BAT=null;$('#dica').hidden=true;LU.foco=LU.alvo=null;fecha();limpaAtores();
    if(!m)return sair();pergunta(cabec('Dupla online')+`<div class="corpo"><p>${m}</p><div class="esc"><button class="bt" data-v="k">Voltar ao jogo</button></div></div>`).then(sair)}
  X.acaba=acaba;
  const cartao=(t,q)=>`<div>${q?.c?`${img(q.c.id)}${BICHOS[q.c.id].n}<small>nv ${q.c.lv} ${tag(BICHOS[q.c.id].t)}</small>`:'<div style="height:104px;display:grid;place-items:center;font-size:44px">?</div>'}<small><b>${t}</b></small></div>`;
  function desenha(){
    if(X.fim||X.luta)return;const on=!!X.C?.vivo,rol=folha.querySelector('.corpo')?.scrollTop||0;
    if(X.escolhendo){const todos=[...S.time,...S.ref];folha.innerHTML=cabec('Seu monstro','<button id="vt2">Voltar</button>')+`<div class="corpo"><p>Este é o monstro que você leva para a dupla.</p><div class="grade" style="margin-top:10px">${todos.map((c,i)=>`<button data-i="${i}" class="${c===X.eu.c?'on':''}">${img(c.id)}${BICHOS[c.id].n}<br>nv ${c.lv} ${tag(BICHOS[c.id].t)}</button>`).join('')}</div></div>`;folha.hidden=false;
      $('#vt2').onclick=()=>{som('toque');X.escolhendo=false;desenha()};folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');X.eu.c=todos[+b.dataset.i];X.escolhendo=false;mandaEu();desenha()});return}
    const cb=X.par&&comboDe(BICHOS[X.eu.c.id].t,BICHOS[X.par.c.id].t),lista=advs(!host);
    folha.innerHTML=cabec('Sala da dupla','<button id="sai">Sair</button>')+`<div class="corpo"><div class="lig${on?' on':''}"><i></i><span>${on?`${X.par?.nome||'Parceiro'} está na sala`:X.par?`A ligação com ${X.par.nome} caiu. Esperando voltar...`:X.msg}</span></div>
      ${host&&!X.par?`<p>Mande este código para o parceiro e <b>volte para esta tela</b>:</p><div class="cods">${X.codigo}</div><div class="esc" style="margin-bottom:16px"><button class="bt" id="env">Enviar convite<small>WhatsApp ou outro app</small></button></div>`:''}
      <div class="dupla">${cartao(X.eu.nome+' (você)',X.eu)}<div class="af">+</div>${cartao(X.par?X.par.nome:'Parceiro',X.par)}</div>${cb?`<p style="text-align:center;margin:-4px 0 12px">Combo: <b>${cb.n}</b></p>`:''}<div class="esc"><button class="bt s" id="mon">Trocar meu monstro</button></div>
      ${X.par?`<h3>Adversário</h3>${host?`<div class="esc">${lista.map(a=>`<button class="len${a.id===X.adv?' on':''}" style="margin:0" data-a="${a.id}"><b>${a.n}</b>${a.txt}</button>`).join('')}</div>`:`<p><b>${lista.find(a=>a.id===X.adv)?.n||''}</b>. ${X.par.nome} escolhe o adversário e começa a batalha.</p>`}`:''}</div>
      ${host&&X.par?`<div style="padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:3px solid var(--tinta)"><button class="bt" id="ir" style="width:100%" ${on?'':'disabled'}>Lutar</button></div>`:''}`;folha.hidden=false;folha.querySelector('.corpo').scrollTop=rol;
    $('#sai').onclick=()=>{som('toque');X.C?.manda({t:'tchau'});acaba()};$('#mon').onclick=()=>{som('toque');X.escolhendo=true;desenha()};
    if($('#env'))$('#env').onclick=async()=>{som('toque');const url=`${location.origin}${location.pathname}#sala=${X.codigo}`,text=`Bora jogar Curumim x Monstros em dupla? Código da sala: ${X.codigo}`;try{if(navigator.share)await navigator.share({title:'Curumim x Monstros',text,url});else{await navigator.clipboard.writeText(`${text} ${url}`);$('#env').textContent='Convite copiado!'}}catch{}};
    folha.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{som('toque');X.adv=b.dataset.a;X.C.manda({t:'adv',id:X.adv});desenha()});
    if($('#ir'))$('#ir').onclick=()=>{som('nivel');luta().catch(e=>{console.error(e);acaba('A batalha travou e foi encerrada. Seu progresso está salvo.')})}}
  // convidado sem anfitrião por muito tempo: volta ao jogo, sem perder nada
  if(!host)X.guarda=setInterval(()=>{if(X.fim)return clearInterval(X.guarda);if(X.C&&!X.C.vivo&&X.luta&&Date.now()-X.C.caiu>120000)acaba('A ligação caiu e não voltou. Seu monstro está bem e nada foi perdido.')},2000);
  desenha();abre()})}

// convite aberto por link: #sala=ABCDE
async function chamado(){const m=location.hash.match(/^#sala=([A-Za-z0-9]{5})$/);if(!m)return;history.replaceState(null,'',location.pathname);const s=carrega();
  if(!s){await pergunta(cabec('Convite para dupla')+`<div class="corpo"><p>Código da sala: <b>${m[1].toUpperCase()}</b>.</p><p>Neste celular ainda não há um jogo começado. Comece a aventura ou recupere seu jogo salvo. Depois, na capa, toque em <b>Jogar em dupla online</b> e digite o código.</p><div class="esc"><button class="bt" data-v="k">Entendi</button></div></div>`);return fecha()}
  S=s;opcoes();dupla(m[1])}
addEventListener('hashchange',()=>{if(modo==='capa'&&!SALA)chamado()});
