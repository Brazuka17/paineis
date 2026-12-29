// Dupla online: dois celulares, um monstro cada. O anfitrião roda as regras; o convidado recebe cada passo e responde quando é a vez dele.
// As mensagens passam cifradas por servidores públicos (rede.js), então funciona em qualquer rede.
const VERSAO=42,ESPERA_QUEDA=45000,ESPERA_VEZ=120000;
const REDE=()=>window.REDE_TESTE||{};
const letras='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',codigoSala=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>letras[n%letras.length]).join('');
const limpaCod=t=>String(t).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const limpaNome=t=>String(t||'').replace(/[^\p{L}\p{N} .\-]/gu,'').trim().slice(0,12)||'Jogador';

/* ---------- batalha pelo fio ---------- */
// criaturas viram endereço [lado, posição]; o outro celular troca pelo objeto dele
const ehLut=o=>!!o&&typeof o==='object'&&!!o.c&&!!o.cond&&'lado'in o;
const cod=(v,B)=>v===B?{$b:1}:ehLut(v)?{$l:[v.lado,B.times[v.lado].indexOf(v)]}:Array.isArray(v)?v.map(q=>cod(q,B)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,q])=>typeof q!=='function').map(([k,q])=>[k,cod(q,B)])):v;
const decod=(v,B)=>!v||typeof v!=='object'?v:v.$b?B:v.$l?v.$l[1]<0?B.mecSai:B.times[v.$l[0]]?.[v.$l[1]]:Array.isArray(v)?v.map(q=>decod(q,B)):Object.fromEntries(Object.entries(v).map(([k,q])=>[k,decod(q,B)]));
const foto=B=>({t:B.times.map(s=>s.map(l=>({c:l.c,cond:l.cond,rec:l.rec,cg:l.cg||0,cm:l.cm||0,ini:l.ini,agiu:l.agiu,gx:l.gx||null,dt:l.dentro?1:0,mec:l.mecha?[B.times[0].indexOf(l.fus[0]),l.vaga,l.ft]:0,plano:cod(l.plano||null,B)}))),campo:B.campo.map(s=>s.map(l=>l?B.times[l.lado].indexOf(l):-1)),ordem:cod(B.ordem,B),insp:B.insp,rodada:B.rodada,ult:B.ultCombo,tam:B.tam,senha:B.senha||null,pb:[B.proibido||null,B.proibT||0,B.juro??null],mch:B.mechou?1:0});
function revela(B,f){
  // o Smart Mecha entra no fim do time enquanto luta, e sai quando a bateria acaba
  if(B.times[0].length>f.t[0].length){B.mecSai=B.times[0].at(-1);B.times[0].length=f.t[0].length}B.mechou=f.mch?1:0;
  f.t.forEach((s,i)=>s.forEach((q,k)=>{if(!Object.hasOwn(BICHOS,q.c.id))throw Error('criatura');if(!B.times[i][k]){const d=!i&&Array.isArray(q.mec)&&B.times[0][q.mec[0]];if(!d)throw Error('vaga');B.times[i][k]={c:{...q.c},lado:0,cond:{},rec:{},dono:d.dono,mecha:1,fus:[d],vaga:num(q.mec[1],0,1,0)}}const l=B.times[i][k];l.dentro=q.dt?1:0;if(l.mecha&&q.mec)l.ft=num(q.mec[2],0,9,0);for(const x of Object.keys(q.cond))if(!Object.hasOwn(COND,x))delete q.cond[x];Object.assign(l.c,q.c);l.c.g=l.c.g.filter(g=>Object.hasOwn(GOLPES,g));l.cond=q.cond;l.rec=q.rec;l.cg=num(q.cg,0,9,0);l.cm=num(q.cm,0,9,0);l.ini=q.ini;l.agiu=q.agiu;l.gx=Array.isArray(q.gx)?q.gx.filter(g=>Object.hasOwn(GOLPES,g)):null;l.plano=decod(q.plano,B)}));
  B.campo=f.campo.map((s,i)=>s.map(k=>k<0?null:B.times[i][k]));B.ordem=decod(f.ordem,B);B.insp=f.insp;B.rodada=f.rodada;B.ultCombo=f.ult;B.tam=f.tam||[2,2];B.senha=Object.hasOwn(TIPOS,f.senha)?f.senha:null;if(Array.isArray(f.pb)){B.proibido=Object.hasOwn(TIPOS,f.pb[0])?f.pb[0]:null;B.proibT=num(f.pb[1],0,999,0);B.juro=f.pb[2]===null?undefined:num(f.pb[2],0,9,0)}}
const espelho=(op,f)=>{const B={op,eu:1,times:f.t.map((s,i)=>s.map((q,k)=>({c:{...q.c},lado:i,cond:{},rec:{},dono:i?undefined:k}))),campo:[[],[]],ordem:[],insp:[0,0],rodada:0,ultCombo:[-9,-9],tam:[2,2],leve:false};consultas(B,op);revela(B,f);return B};
const MOSTRA=['inic','vez','diz','insp','limpa','rola','efeito','critico','verdadeiro','despertar','dano','cura','cond','erra','entra','sai','semDano','cai','combo','atualiza','truque','carta','ia','metal','mecha','saiMecha'];
// o parceiro pede o ataque duplo, que gasta a vez dos dois: precisa do seu sim
const aceita=(B,l,alvo,quem)=>new Promise(r=>{const p=B.par(l),cb=comboDe(tipo(l),tipo(p)),ch=chancesCombo(B.afin(l,p).t);som('combo');navigator.vibrate?.(60);
  cmd.innerHTML=`<div class="tit"><b>${quem} chama um ataque duplo!</b></div><p style="font-size:18px;color:#fff">${cb.n} em ${BICHOS[alvo.c.id].n}. Gasta a vez de vocês dois. Desanda ${ch[0]}%, perfeito ${ch[3]}%.</p><div class="op"><button data-v="s" style="background:#0f8f7c"><b>Bora!</b></button><button data-v="n"><b>Agora não</b></button></div>`;
  cmd.querySelectorAll('[data-v]').forEach(e=>e.onclick=()=>{som('toque');mostraFalas();r(e.dataset.v==='s')})});
// se o parceiro sumiu, o jogo assume o monstro dele
const autoGolpe=(B,l)=>{if(B.podeDesp(l))return{t:'despertar'};const d=decide(l,B.vivos(1),.8);return{t:'golpe',k:d.k,alvo:d.alvo,insp:false}};
const autoDefesa=(B,o)=>({m:melhorDefesa(o.b,o.tot,o.soBloq),insp:false});
function respostaBoa(B,l,a,bolsa){
  if(!a||typeof a!=='object')return false;const al=B.vivos(1).includes(a.alvo);a.insp=!!a.insp&&B.insp[0]>0;a.leve=false;
  if(a.t==='golpe'){if(!golpesDaVez(l).includes(a.k)||l.rec[a.k])return false;if(!GOLPES[a.k].d)a.insp=false;return al}
  if(a.t==='despertar')return B.podeDesp(l);if(a.t==='mecha')return B.podeMecha(l);if(a.t==='combo')return al&&B.podeCombo(l);if(a.t==='fuga')return true;
  if(a.t==='item')return['garapa','guarana','rapadura'].includes(a.k)&&bolsa[a.k]>0&&ehLut(a.l)&&a.l.lado===0&&(a.k==='rapadura'?querRapadura(B,a.l):a.l.c.hp>0);
  return false}
function uiDupla(X,op){
  const C=X.C,ui=Object.create(TELA);let B=null,qid=0;const PN=X.par.nome,jaCaiu=new Set();
  const eco=(k,a)=>C.manda({t:'ui',k,a:cod(a,B),f:foto(B)});
  for(const k of MOSTRA)ui[k]=(...a)=>{eco(k,a);return TELA[k](...a)};
  ui.comeca=b=>{B=b;B.eu=0;BAT=B;C.manda({t:'ini',op:{tam:2,coop:1,nomes:op.nomes,bioma:op.bioma,nome:op.nome,difn:op.difn,lends:op.lends,mechaJa:op.mechaJa},f:foto(B)});return TELA.comeca(B)};
  ui.xp=async(b,c)=>{if(jaCaiu.has(c))return;jaCaiu.add(c);X.caidos.push({id:c.id,lv:c.lv})};
  const aviso=t=>C.manda({t:'aviso',x:t});
  // pergunta ao convidado e espera; se ele cair por muito tempo, segue sem ele
  const pede=(k,a,reserva)=>new Promise(ok=>{const q=++qid,t0=Date.now();let avisou=false;C.manda({t:'perg',q,k,a:cod(a,B),f:foto(B)});
    const fim=v=>{clearInterval(r);X.resp=null;ok(v)};X.resp=(n,v)=>{if(n===q)fim(decod(v,B))};
    const r=setInterval(()=>{const fora=!C.vivo;if(fora&&!avisou){avisou=true;conta(`A ligação com ${PN} caiu. Esperando voltar...`)}if(!fora&&avisou){avisou=false;conta(`${PN} voltou!`)}
      if(X.fim||!X.par||fora&&Date.now()-C.caiu>REDE().queda||fora&&Date.now()-C.caiu>ESPERA_QUEDA||!fora&&Date.now()-t0>ESPERA_VEZ){C.manda({t:'cancela',q});conta(`O jogo assume o monstro de ${PN} nesta vez.`);fim(reserva())}},400)});
  ui.escolhe=async(b,l)=>{for(;;){let a;
    if(l.dono){conta(`${PN} está escolhendo...`);a=await pede('escolhe',[B,l],()=>null);if(!a||!respostaBoa(B,l,a,op.bolsas[1]))a=autoGolpe(B,l)}
    else{aviso(`${X.eu.nome} está escolhendo...`);a=await TELA.escolhe(B,l)}
    if(a.t!=='combo')return a;
    let sim;if(l.dono)sim=await aceita(B,l,a.alvo,PN);else{conta(`Você chamou ${PN} para o ataque duplo...`);sim=await pede('aceita',[B,l,a.alvo,X.eu.nome],()=>true)}
    if(sim)return a;await ui.diz(`${l.dono?X.eu.nome:PN} preferiu não combinar agora.`,B)}};
  ui.defende=async(b,o)=>{if(o.b.dono){conta(`${PN} está se defendendo...`);const d=await pede('defende',[B,o],()=>null);return d&&(d.m==='blo'||d.m==='esq'&&!o.soBloq)?{m:d.m,insp:!!d.insp&&B.insp[0]>0}:autoDefesa(B,o)}
    aviso(`${X.eu.nome} está se defendendo...`);return TELA.defende(B,o)};
  return ui}

/* ---------- sala ---------- */
let SALA=null;
const nomeSalvo=()=>{try{return localStorage.getItem('encantaria-nome')||''}catch{return''}};
const biomasAbertos=t=>Object.entries(MAPAS).filter(([k])=>t||abriu(k,S.f)).reverse();
const advs=t=>biomasAbertos(t).flatMap(([k,m])=>[{id:'mata:'+k,n:`Monstros: ${m.nome}`,txt:'Dois monstros do nível de vocês'},...m.gente.filter(g=>g.time&&!g.bicho).map(g=>({id:g.id,n:g.n,txt:m.treinador})),...m.gente.filter(g=>g.item).map(g=>({id:g.id,n:g.n,txt:`Chefe: ${m.nome}. Derruba ${LENDARIOS[g.item].n}`}))]);
// hist: luta da história. Parte do nível original do adversário e sobe só metade do que a dupla treinou além dele
function montaLuta(id,a,b,hist){
  const g=TODOS.find(q=>q.id===id),md=(a.lv+b.lv)/2,bs=hist?Math.max(...g.time.map(t=>t[1])):0,lv=Math.max(4,Math.round(hist?bs+Math.max(0,md-bs)/2:md)),m=MAPAS[id.split(':')[1]]||Object.values(MAPAS).find(q=>q.gente.includes(g))||MAPAS.clareira;
  if(g?.duo){const fs=g.time.map(([i])=>{const c=novo(i,lv);c.da=2;c.sb=ALIVIO[i]||1;c.hp=vidaMax(c);return c});return{foes:fs,bioma:m.noite,item:g.item,pr:Math.round(g.pr*.6),nome:null}}
  if(g?.item){const c=novo(g.bicho,lv);const bb=BICHOS[g.bicho];if(bb.vd)c.sb=bb.vd/bb.vm;c.da=2;c.vi=(BICHOS[g.bicho].duo?Math.round(lv*BICHOS[g.bicho].duo):CHEFE_DUPLA(lv))-Math.round(lv*(ALIVIO[g.bicho]||.1));c.hp=vidaMax(c);return{foes:[c],bioma:m.noite,item:g.item,pr:Math.round(g.pr*.6),nome:null}}
  // treinador: sem reservas do seu lado, ele vem um pouco abaixo do nível da dupla
  const lt=g?Math.max(4,Math.round(lv*.82)):lv;
  const base=g?.time?g.time.map(t=>t[0]):m.zonas.flatMap(z=>z.b),q=[...base].sort(()=>Math.random()-.5);if(q.length<2)q.push(q[0]);
  return{foes:q.slice(0,2).map((i,n)=>comPedra(novo(formaNoNivel(i,lt),lt),m,n)),bioma:m.dia,pr:g?Math.round(g.pr*.6):20,nome:g?g.n:null}}
// são só dois monstros, sem reserva: o chefe vem com menos vida que na campanha
const CHEFE_DUPLA=lv=>-Math.max(0,Math.round(lv<23?lv*.1:(28-lv)*.4));

// vida a menos de cada chefe em dupla, medida em simulação para dar perto de 70% de vitória a quem joga com atenção
const ALIVIO={mapingor:0.05,boiuna:0.13,minhocao:0.2,barao:0.06,cuca:0.13,teiniagua:0.19,lampiao:.48,mariabonita:.48,calamar:.42,espadarte:.42};

async function dupla(cod0=''){
  if(ocupado&&!cod0)return;ocupado=true;rota=[];if(S.time.length&&!S.dicas.historia)S.dicas.historia=1;
  const sai=()=>{ocupado=false;explora()};let cod=limpaCod(cod0),nome=nomeSalvo(),msg='';
  const X=await new Promise(ok=>{const p=()=>{folha.innerHTML=cabec('Dupla online','<button id="sai">Voltar</button>')+`<div class="corpo"><p><b>Na história:</b> vocês andam juntos pelo mapa e enfrentam treinadores e chefes em dupla. A vitória vale para os dois.</p><p><b>Batalha avulsa:</b> escolham um adversário e treinem.</p><p>Cada um luta com <b>um monstro</b>, e o ataque duplo só sai se os dois toparem.</p><h3>Seu nome</h3><input id="nm" maxlength="12" autocomplete="off" placeholder="Como o parceiro vai ver" value="">${cod?'':'<h3>Começar</h3><div class="esc"><button class="bt" id="cria">Criar sala<small>Você manda o código para o parceiro</small></button></div>'}<h3>${cod?'Entrar na sala':'Já tem um código?'}</h3><input id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="Código" value=""><div class="esc" style="margin-top:9px"><button class="bt ${cod?'':'s'}" id="entra">Entrar na sala</button></div><p style="color:#b02c16;margin-top:10px"><b>${msg}</b></p><p style="margin-top:14px;font-size:16px">Funciona em qualquer Wi-Fi, 4G ou 5G. As jogadas passam cifradas por servidores públicos de mensagens.</p></div>`;folha.hidden=false;
    $('#nm').value=nome;$('#cd').value=cod;$('#nm').oninput=e=>nome=e.target.value;$('#cd').oninput=e=>{e.target.value=limpaCod(e.target.value)};
    const vai=(host,c)=>{nome=limpaNome(nome);try{localStorage.setItem('encantaria-nome',nome)}catch{}som('toque');ok({host,cod:c,nome})};
    $('#sai').onclick=()=>{som('toque');ok(null)};if($('#cria'))$('#cria').onclick=()=>vai(true,codigoSala());
    $('#entra').onclick=()=>{const c=limpaCod($('#cd').value);if(c.length<5){msg='O código tem 5 letras ou números.';cod='';return p()}vai(false,c)}};p()});
  if(!X)return sai();
  if(await sala(X)!=='andando')sai()}

function sala({host,cod:codigo,nome}){return new Promise(sair=>{
  const X=SALA={host,codigo,eu:{nome,c:S.time.find(c=>c.hp>0)||S.time[0]},par:null,C:null,luta:false,caidos:[],resp:null,fim:false,adv:advs()[0].id,escolhendo:false,msg:host?'Abrindo a sala...':'Procurando a sala...'};
  let R=null,tk=codigoSala()+codigoSala(),tent=null,desde=Date.now(),parTk=null,fila=Promise.resolve(),B=null,cancel=null,atual=0,con=null,pedido=null;const canceladas=new Set();
  const novaCon=id=>{const c={id,send:m=>R.manda({k:'d',id,m}),close:()=>R.manda({k:'fim',id})};return c};
  const junta=c=>{con=c;if(!X.C){X.C=canal(ouve,estado);X.C.liga(c);mandaEu()}else X.C.liga(c)};
  const saiu=()=>{if(X.fim||!X.C)return;X.tchau=true;if(host){X.par=null;parTk=null;con=null;X.C.fecha();X.C=null;desde=Date.now();X.msg='O parceiro saiu. A sala continua aberta.';if(!X.luta)muda()}else acaba(`${X.par?.nome||'O anfitrião'} fechou a sala.`)};
  // tudo que chega do outro lado da sala
  const recado=m=>{if(X.fim)return;
    if(m.k==='pos'){if(con?.id===m.id&&m.p){const p=m.p,a=X.P,n={a:!!p.a,m:Object.hasOwn(MAPAS,p.m)?p.m:'clareira',x:num(p.x,0,MW-1,0),y:num(p.y,0,MH-1,0),d:num(p.d,0,3,0),oc:!!p.oc,cf:num(p.cf,0,3,0),t:Date.now()};X.P=n;if(!a||a.a!==n.a||a.m!==n.m)muda()}return}
    if(m.k==='sai'){if(m.tk&&m.tk===(host?parTk:tk))saiu();return}
    if(m.k==='fim'){if(con?.id===m.id){con=null;if(X.C){X.C.con=null;X.C.cai();if(X.C.vivo===false&&!X.luta)muda()}}return}
    if(host){
      if(m.k==='ola'){if(m.v!==VERSAO)return R.manda({k:'nao',id:m.id,e:'versao'});
        if(con?.id===m.id)return R.manda({k:'sim',id:m.id});
        if(parTk&&m.tk!==parTk){if(X.C.vivo||X.luta)return R.manda({k:'nao',id:m.id,e:'cheia'});X.C.fecha();X.C=null;parTk=null;X.par=null}
        parTk=String(m.tk);R.manda({k:'sim',id:m.id});junta(novaCon(m.id));return}}
    else{
      if(m.k==='nao'&&m.id===pedido){X.barrado=true;X.msg=m.e==='versao'?'Os dois precisam da mesma versão do jogo. Fechem e abram o jogo com internet, os dois.':'Essa sala já tem dois jogadores.';return muda()}
      if((m.k==='sim'||m.k==='d')&&m.id===pedido&&con?.id!==m.id)junta(novaCon(m.id))}
    if(m.k==='d'&&con?.id===m.id)X.C.chega(con,m.m)};
  const situacao=()=>{if(X.fim||X.C?.vivo||X.barrado||!R)return;const n=R.prontas();let t;
    if(host)t=n?'Sala aberta. Esperando o parceiro entrar...':Date.now()-desde>9000?'Sem resposta dos servidores. Confira a internet. Continuo tentando...':'Abrindo a sala...';
    else t=!n?Date.now()-desde>9000?'Sem resposta dos servidores. Confira a internet. Continuo tentando...':'Conectando...':Date.now()-desde>15000?'Estou conectado, mas a sala não respondeu. Confira o código e veja se o parceiro está com a sala aberta na tela.':'Procurando a sala...';
    if(t!==X.msg){X.msg=t;if(!X.luta)muda()}};
  const abre=async()=>{try{const q=await rede({cod:X.codigo,host,ouve:recado,mudou:situacao});if(X.fim)return q.fecha();R=X.R=q;situacao()}catch(e){console.error(e);X.msg='Este navegador não abriu a parte online. Atualize o Chrome.';desenha()}};
  // o convidado bate na porta até a sala responder, e de novo sempre que a ligação cai
  const bate=()=>{if(X.fim||host||!R||X.barrado||X.C?.vivo||X.C?.con&&Date.now()-X.C.visto<9000)return;if(!pedido||con?.id===pedido)pedido=aoAcaso(5);R.manda({k:'ola',id:pedido,tk,v:VERSAO})};
  tent=setInterval(()=>{situacao();bate()},1500);
  const volta=()=>{if(document.hidden||X.fim||!R)return;R.acorda();if(!X.C?.vivo)bate()};document.addEventListener('visibilitychange',volta);addEventListener('online',volta);
  let trava=null;navigator.wakeLock?.request('screen').then(t=>X.fim?t.release():trava=t).catch(()=>{});
  // redesenha a sala, ou só a etiqueta do parceiro quando você está andando pelo mapa
  const muda=()=>X.anda?etiqueta():desenha();
  const chip=document.createElement('button');chip.id='parc';chip.hidden=true;$('#palco').append(chip);
  const etiqueta=()=>{chip.hidden=!(X.anda&&modo==='mundo'&&!X.fim);const on=!!X.C?.vivo,n=X.par?.nome||'Parceiro',P=X.P;const t=!X.par?'Esperando parceiro':!on?`${n}: voltando...`:!P?.a?`${n}: na sala`:P.m!==S.m?`${n}: ${MAPAS[P.m].nome}`:P.oc?`${n}: ocupado`:n;const h=`<i class="${on?'on':''}"></i>${t}`;if(chip.dataset.h!==h){chip.dataset.h=h;chip.innerHTML=h}};
  chip.onclick=()=>{if(!ocupado&&modo==='mundo')X.abreSala()};
  X.abreSala=()=>{ocupado=true;rota=[];seg=null;X.anda=false;chip.hidden=true;som('toque');mandaEu();desenha()};
  const passeia=()=>{X.anda=true;X.escolhendo=false;fecha();ocupado=false;explora();etiqueta()};
  // onde estou: vai solto, sem confirmação, porque o próximo passo corrige o anterior
  let ultPos='',tPos=0;X.gps=setInterval(()=>{if(X.fim)return clearInterval(X.gps);etiqueta();if(!con||!X.C?.vivo)return;const p={a:!!X.anda,m:S.m,x:S.x,y:S.y,d:ANDA.dir,oc:X.anda&&(ocupado||modo!=='mundo'),cf:ANDA.cafe||0},k=JSON.stringify(p);if(k===ultPos&&Date.now()-tPos<3000)return;ultPos=k;tPos=Date.now();R.manda({k:'pos',id:con.id,p})},280);
  const mandaEu=()=>X.C?.manda({t:'eu',nome:X.eu.nome,c:X.eu.c,it:S.itens,len:S.eq,ce:S.cert?1:0});
  function estado(on){if(X.fim)return;if(!X.luta)muda();else if(!host)conta(on?'Ligação de volta!':'A ligação caiu. Tentando voltar...');if(on)som('bom');else if(!host)setTimeout(bate,300)}
  function ouve(m){try{
    if(m.t==='eu'){const c=limpaBicho(m.c);if(!c)return;X.par={nome:limpaNome(m.nome),c,ce:!!m.ce,it:{garapa:num(m.it?.garapa,0,99,0),guarana:num(m.it?.guarana,0,99,0),rapadura:num(m.it?.rapadura,0,99,0)},len:listaItens(Array.isArray(m.len)?m.len.slice(0,20):m.len)};if(!X.luta)muda()}
    else if(m.t==='tchau')saiu()
    else if(m.t==='chama')atende(m);
    else if(m.t==='deixa'){desistiu.add(m.q);if(X.convite===m.q)X.fechaConvite?.()}
    else if(m.t==='topa'){if(X.espera?.q===m.q)X.espera.res(m.ok?'s':'nao')}
    else if(host){if(m.t==='resp')X.resp?.(m.q,m.v)}
    else if(m.t==='adv'){X.adv=m.id;if(!X.luta)muda()}
    else if(m.t==='cancela'){canceladas.add(m.q);if(atual===m.q)cancel?.()}
    else if(['ini','ui','perg','aviso','fim'].includes(m.t))fila=fila.then(()=>X.fim?0:passo(m)).catch(e=>{console.error(e)})}catch(e){console.error(e)}}
  /* convidado: repete na tela o que as regras fizeram no outro celular */
  async function passo(m){
    if(m.t==='ini'){if(X.anda&&!X.topei){while((ocupado||modo!=='mundo')&&!X.fim)await new Promise(r=>setTimeout(r,250));if(X.fim)return;ocupado=true;X.solta=true}X.luta=true;fecha();for(const q of m.f.t[1])S.visto[q.c.id]=1;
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
      // luta avulsa contra chefe de um lugar que você ainda não abriu: vale o XP, mas não o item nem o prêmio cheio
      const it=typeof m.item==='string'&&Object.hasOwn(LENDARIOS,m.item)?m.item:null,longe=!m.hist&&it&&!Object.keys(MAPAS).some(k=>abriu(k,S.f)&&MAPAS[k].gente.some(q=>q.item===it));
      await premia({coop:1,tam:2,foes:[],pr:longe?20:premio(m.hist,num(m.pr,0,5000,0)),item:longe?null:it},{fim:['venceu','perdeu','fugiu'].includes(m.fim)?m.fim:'fugiu',pegos:[],B:{juntos:new Map(),parts:new Set([c])}},(m.caidos||[]).slice(0,2).filter(q=>Object.hasOwn(BICHOS,q.id)).map(q=>({id:q.id,lv:num(q.lv,1,NIVEL_MAX,1)})));
      c.hp=vidaMax(c);await desfecho(m.hist,m.fim);X.fimLuta?.();if(X.solta){X.solta=false;ocupado=false}}}
  // história em dupla: chamar, atender e o que acontece depois da luta
  const desistiu=new Set(),premio=(id,pr)=>{const g=TODOS.find(q=>q.id===id);return g?Math.round(g.pr*(S.f[id]?.5:1)):pr};
  async function desfecho(id,fim){const g=TODOS.find(q=>q.id===id),venci=g&&fim==='venceu',nova=venci&&!S.f[g.id],volta=venci&&!!S.bv[g.id],cena=X.anda;
    if(venci){S.f[g.id]=1;delete S.bv[g.id]}if(cena&&fim==='perdeu'){S.x=5;S.y=19;ANDA.t=1;ANDA.dir=0}
    // ninguém anda nem conversa enquanto a vitória é contada: outra fala por cima travaria a dupla
    if(cena)ocupado=X.cenas=true;X.luta=false;salva();temaLugar();mandaEu();if(!cena)return desenha();
    try{explora();etiqueta();if(volta)await voltouPerdeu(g);else if(venci){await fala(...(g.vitoria||[`${g.n}: ${g.fim}`]));if(MP.fora&&g.id===MP.chefe){await achaNota(S.m);if(MP.final&&(nova||!S.dicas.fim2))await finalMundo()}}}
    finally{ocupado=X.cenas=false}}
  const meuMonstro=()=>new Promise(ok=>{const todos=[...S.time,...S.ref];folha.innerHTML=cabec('Seu monstro','<button data-i="x">Voltar</button>')+`<div class="corpo"><div class="grade">${todos.map((c,i)=>`<button data-i="${i}" class="${c===X.eu.c?'on':''}">${img(c.id)}${BICHOS[c.id].n}<br>nv ${c.lv} ${tag(BICHOS[c.id].t)}</button>`).join('')}</div></div>`;folha.hidden=false;folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');if(b.dataset.i!=='x'){X.eu.c=todos[+b.dataset.i];mandaEu()}ok()})});
  const parDaLuta=()=>`<div class="dupla">${cartao(X.eu.nome+' (você)',X.eu)}<div class="af">+</div>${cartao(X.par.nome,X.par)}</div>`;
  const esperaFim=()=>new Promise(ok=>{const t0=Date.now(),t=setInterval(()=>{if(X.fim||!X.luta&&!X.cenas&&Date.now()-t0>25000)X.fimLuta()},500);X.fimLuta=()=>{clearInterval(t);X.fimLuta=null;ok()}});
  const comeca=async id=>{X.topei=true;try{if(host)await luta(id);else await esperaFim()}catch(e){console.error(e);acaba('A batalha travou e foi encerrada. Seu progresso está salvo.')}finally{X.topei=false}};
  X.chama=async g=>{
    const avisa=t=>pergunta(cabec('Luta em dupla')+`<div class="corpo"><p>${t}</p><div class="esc"><button class="bt" data-v="k">Entendi</button></div></div>`).then(fecha);
    const falta=()=>!X.par||!X.C?.vivo?'A ligação com o parceiro caiu. Espere a etiqueta dele ficar verde e tente de novo.':!X.P?.a?`${X.par.nome} está na sala. Peça para ele tocar em <b>Seguir a história juntos</b>.`:X.P.m!==S.m?`${X.par.nome} está em outro lugar: ${MAPAS[X.P.m].nome}. Para lutar em dupla, os dois precisam estar no mesmo mapa.`:'';
    for(;;){const f=falta();if(f)return avisa(f);
      const v=await pergunta(cabec(g.n)+`<div class="corpo"><p>A vitória conta na história dos dois.</p>${parDaLuta()}<div class="esc"><button class="bt" data-v="s">Chamar ${X.par.nome}</button><button class="bt s" data-v="m">Trocar meu monstro</button><button class="bt s" data-v="n">Voltar</button></div></div>`);
      if(v==='n')return fecha();if(v==='m'){await meuMonstro();continue}break}
    const f=falta();if(f)return avisa(f);const q=aoAcaso(4);mandaEu();X.C.manda({t:'chama',q,id:g.id});
    const res=await new Promise(ok=>{const fim=v=>{clearTimeout(t);X.espera=null;ok(v)},t=setTimeout(()=>{X.C?.manda({t:'deixa',q});fim('demorou')},75000);X.espera={q,res:fim};
      pergunta(cabec(`Chamando ${X.par.nome}...`)+`<div class="corpo"><p>O convite apareceu na tela dele. Se ele estiver no meio de uma luta, aparece quando ela acabar.</p><div class="esc"><button class="bt s" data-v="n">Cancelar</button></div></div>`).then(()=>{if(X.espera?.q===q){X.C?.manda({t:'deixa',q});fim('n')}})});
    fecha();if(X.fim||res==='n')return;if(res==='nao'||res==='demorou')return avisa(res==='nao'?`${X.par?.nome||'O parceiro'} preferiu não lutar agora.`:'O parceiro não respondeu a tempo.');
    await comeca(g.id)};
  async function atende(m){const g=TODOS.find(q=>q.id===m.id&&q.time);if(!g||!X.C)return;
    // os dois chamaram ao mesmo tempo: vale o convite do anfitrião
    if(X.espera){if(host)return;mandaEu();X.C.manda({t:'topa',q:m.q,ok:1});return X.espera.res('s')}
    const t0=Date.now(),fora=()=>X.fim||desistiu.has(m.q)||Date.now()-t0>75000;
    while(ocupado||modo!=='mundo'||!X.anda){if(fora())return;await new Promise(r=>setTimeout(r,250))}
    ocupado=true;rota=[];seg=null;som('combo');navigator.vibrate?.([60,40,60]);
    try{let v;X.convite=m.q;const fechou=new Promise(r=>X.fechaConvite=()=>r('fechou'));
      do{if(v==='m')await meuMonstro();v=desistiu.has(m.q)?'fechou':await Promise.race([fechou,pergunta(cabec(`${X.par.nome} chamou você!`)+`<div class="corpo"><p>Adversário: <b>${g.n}</b>${g.bicho?', o chefe daqui':''}. A vitória conta na história dos dois.</p>${parDaLuta()}<div class="esc"><button class="bt" data-v="s">Bora!</button><button class="bt s" data-v="m">Trocar meu monstro</button><button class="bt s" data-v="n">Agora não</button></div></div>`)])}while(v==='m');
      X.convite=null;fecha();if(v==='fechou'||X.fim)return;mandaEu();X.C.manda({t:'topa',q:m.q,ok:v==='s'?1:0});if(v==='s')await comeca(g.id)
    }finally{X.convite=null;ocupado=false}}
  /* anfitrião: roda a batalha de verdade */
  async function luta(hist){
    X.luta=true;X.caidos=[];fecha();const a=X.eu.c,b={...X.par.c,g:[...X.par.c.g]};a.hp=vidaMax(a);b.hp=vidaMax(b);
    const M=montaLuta(hist||X.adv,a,b,!!hist);for(const f of M.foes)S.visto[f.id]=1;
    const op={coop:1,tam:2,time:[a,b],foes:M.foes,esperto:1,bioma:M.bioma,nome:M.nome,nomes:[X.eu.nome,X.par.nome],difn:S.dif,dif:DIFICULDADES[S.dif],bolsas:[S.itens,{...X.par.it}],lends:[S.eq,X.par.len],mochila:S.itens,mechaJa:TODOS.find(q=>q.id===(hist||X.adv))?.final?1:0};
    const r=await batalha({...op,ui:uiDupla(X,op)});BAT=null;if(X.fim)return;
    X.C?.manda({t:'fim',fim:r.fim,caidos:X.caidos,hp:b.hp,pr:M.pr,item:M.item,hist});a.hp=Math.max(1,a.hp);
    await premia({coop:1,tam:2,foes:M.foes,pr:premio(hist,M.pr),item:M.item},{fim:r.fim,pegos:[],B:{juntos:new Map(),parts:new Set([a])}},X.caidos);
    a.hp=vidaMax(a);await desfecho(hist,r.fim)}
  function acaba(m){if(X.fim)return;X.fim=true;clearInterval(X.gps);chip.remove();const passeando=X.anda&&!X.luta;X.espera?.res('n');X.fechaConvite?.();clearInterval(tent);document.removeEventListener('visibilitychange',volta);removeEventListener('online',volta);trava?.release?.().catch(()=>{});
    // o aviso de saída vai repetido por alguns segundos, porque a rede pode estar ruim justo agora
    const r=R,c=X.C,av=X.saindo&&(host?parTk:tk);if(av&&r){[0,500,1200,2500,4500,7500,11000].forEach(t=>setTimeout(()=>r.manda({k:'sai',tk:av}),t));setTimeout(()=>r.fecha(),11500)}else setTimeout(()=>r?.fecha(),400);setTimeout(()=>c?.fecha(),400);SALA=null;
    if(passeando){if(m){const l=$('#lugar');l.textContent=m;l.hidden=modo!=='mundo';setTimeout(()=>l.hidden=true,4000)}return sair('andando')}
    BAT=null;$('#dica').hidden=true;LU.foco=LU.alvo=null;fecha();limpaAtores();
    if(!m)return sair();pergunta(cabec('Dupla online')+`<div class="corpo"><p>${m}</p><div class="esc"><button class="bt" data-v="k">Voltar ao jogo</button></div></div>`).then(sair)}
  X.mandaEu=mandaEu;X.acaba=acaba;X.sai=()=>{X.saindo=true;X.C?.manda({t:'tchau'});acaba()};
  const cartao=(t,q)=>`<div>${q?.c?`${img(q.c.id)}${BICHOS[q.c.id].n}<small>nv ${q.c.lv} ${tag(BICHOS[q.c.id].t)}</small>`:'<div style="height:104px;display:grid;place-items:center;font-size:44px">?</div>'}<small><b>${t}</b></small></div>`;
  function desenha(){
    if(X.fim||X.luta||X.anda)return;const on=!!X.C?.vivo,rol=folha.querySelector('.corpo')?.scrollTop||0;
    if(X.escolhendo){const todos=[...S.time,...S.ref];folha.innerHTML=cabec('Seu monstro','<button id="vt2">Voltar</button>')+`<div class="corpo"><p>Este é o monstro que você leva para a dupla.</p><div class="grade" style="margin-top:10px">${todos.map((c,i)=>`<button data-i="${i}" class="${c===X.eu.c?'on':''}">${img(c.id)}${BICHOS[c.id].n}<br>nv ${c.lv} ${tag(BICHOS[c.id].t)}</button>`).join('')}</div></div>`;folha.hidden=false;
      $('#vt2').onclick=()=>{som('toque');X.escolhendo=false;desenha()};folha.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{som('toque');X.eu.c=todos[+b.dataset.i];X.escolhendo=false;mandaEu();desenha()});return}
    const cb=X.par&&comboDe(BICHOS[X.eu.c.id].t,BICHOS[X.par.c.id].t),lista=advs(!host);
    folha.innerHTML=cabec('Sala da dupla','<button id="sai">Sair</button>')+`<div class="corpo"><div class="lig${on?' on':''}"><i></i><span>${on?`${X.par?.nome||'Parceiro'} está na sala`:X.par?`A ligação com ${X.par.nome} caiu. Esperando voltar...`:X.msg}</span></div>
      ${host&&!X.par?`<p>Mande este código para o parceiro e <b>volte para esta tela</b>:</p><div class="cods">${X.codigo}</div><div class="esc" style="margin-bottom:16px"><button class="bt" id="env">Enviar convite<small>WhatsApp ou outro app</small></button></div>`:''}
      <div class="dupla">${cartao(X.eu.nome+' (você)',X.eu)}<div class="af">+</div>${cartao(X.par?X.par.nome:'Parceiro',X.par)}</div>${cb?`<p style="text-align:center;margin:-4px 0 12px">Combo: <b>${cb.n}</b></p>`:''}<div class="esc"><button class="bt s" id="mon">Trocar meu monstro</button></div>
      ${X.par?`<h3>História</h3><div class="esc"><button class="bt" id="anda">Seguir a história juntos<small>${X.P?.a?`${X.par.nome} já está no mapa: ${MAPAS[X.P.m].nome}`:'Andem no mapa e lutem em dupla. Vale para os dois'}</small></button></div><h3>Batalha avulsa</h3>${host?`<div class="esc">${lista.map(a=>`<button class="len${a.id===X.adv?' on':''}" style="margin:0" data-a="${a.id}"><b>${a.n}</b>${a.txt}</button>`).join('')}</div>`:`<p><b>${lista.find(a=>a.id===X.adv)?.n||''}</b>. ${X.par.nome} escolhe o adversário e começa.</p>`}`:''}</div>
      ${host&&X.par?`<div style="padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:3px solid var(--tinta)"><button class="bt" id="ir" style="width:100%" ${on&&!X.P?.a?'':'disabled'}>${X.P?.a?`${X.par.nome} está no mapa`:'Batalha avulsa'}</button></div>`:''}`;folha.hidden=false;folha.querySelector('.corpo').scrollTop=rol;
    $('#sai').onclick=()=>{som('toque');X.sai()};if($('#anda'))$('#anda').onclick=()=>{som('nivel');passeia()};$('#mon').onclick=()=>{som('toque');X.escolhendo=true;desenha()};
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
