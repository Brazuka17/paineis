// Tela: painel de comandos, fichas de vida, dados e animações da batalha. O 3D fica em cena3d.js.
const $=s=>document.querySelector(s);
const cv=$('#cv'),palco=$('#palco'),cmd=$('#cmd'),pad=$('#pad');
let W=400,H=500,modo='capa',VEL=1;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// segurar o dedo na tela da luta acelera tudo enquanto durar o toque
let PRESSA=1;
const espera=ms=>new Promise(r=>setTimeout(r,ms*VEL*PRESSA));
// as primeiras lutas dão mais tempo de leitura
const leitura=()=>typeof S==='object'&&S&&(S.vit||0)<6&&VEL===1?1.5:1;
const tag=t=>`<span class="tg" style="background:${TIPOS[t].c}">${TIPOS[t].n}</span>`;
const sinal=n=>n<0?`− ${-n}`:`+ ${n}`;
const CORES={fogo:['#ff6a1f','#ffc93a','#fff3b8'],agua:['#2c7fd1','#7fd0ff','#ffffff'],mata:['#358f45','#8ede5a','#f7e463'],terra:['#a4683a','#dcae7e','#5c3b2c'],vento:['#b9ecef','#ffffff','#6fc3cf'],assombro:['#7650b5','#c79bff','#37e6c4'],fera:['#ffffff','#ffc93a','#dddddd'],nenhum:['#8a7a9a','#e8d8f0','#3a3044'],moeda:['#f8c820','#fff8a0','#28c0a0']};
function mede(){const r=palco.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;GL?.setSize(W,H,false)}
function troca(m){modo=m;$('#app').dataset.modo=m;pad.hidden=m!=='mundo';cmd.hidden=m!=='luta';$('#painel').hidden=m==='capa';$('#cena').hidden=true;for(const i of['#brl','#hudF','#hudM','#faixa','#lugar','#corte'])$(i).hidden=true;$('#dados').innerHTML='';mede()}

/* ---------- animação ---------- */
const ANIMS=new Set();
const anima=(ms,f)=>new Promise(r=>{ms*=VEL;ANIMS.add({e:0,t:null,ms,f,r})});
function animacoes(t){for(const a of ANIMS){a.e+=a.t===null?0:(t-a.t)/PRESSA;a.t=t;const k=a.ms>0?Math.min(1,a.e/a.ms):1;a.f(k);if(k>=1){ANIMS.delete(a);a.r()}}}

/* ---------- painel ---------- */
const FALAS=[];let pulaFala=null;
cmd.addEventListener('click',e=>{if(!e.target.closest('button'))pulaFala?.()});
const pausa=ms=>new Promise(r=>{const t=setTimeout(fim,ms*VEL*PRESSA);function fim(){clearTimeout(t);pulaFala=null;r()}pulaFala=fim});
function mostraFalas(){cmd.innerHTML='<div class="falas" id="fl"></div>';FALAS.slice(-4).forEach((f,i,a)=>{const p=document.createElement('p');p.textContent=f;if(i===a.length-1)p.className='u';$('#fl').append(p)})}
const conta=t=>{FALAS.push(t);mostraFalas()};
const pips=(n,x='')=>`<div class="insp"><span>Inspiração</span>${[0,1,2].map(i=>`<i class="p${i<n?' on':''}"></i>`).join('')}${x}${btVel()}</div>`;
for(const e of['pointerup','pointercancel','blur'])addEventListener(e,()=>{PRESSA=1});
palco.addEventListener('pointerdown',e=>{if(modo==='luta'&&!e.target.closest('button')){PRESSA=.3;pulaFala?.()}});
// botão de velocidade, à mão durante a luta
const RITMOS=[1,.55,.3],btVel=()=>`<button class="vl" id="vl" aria-label="Velocidade da luta">${'▶'.repeat(RITMOS.indexOf(VEL)+1||1)}</button>`;
cmd.addEventListener('click',e=>{const b=e.target.closest('#vl');if(!b)return;VEL=RITMOS[(RITMOS.indexOf(VEL)+1)%3];if(typeof S==='object'&&S)S.vel=VEL;som('toque');b.textContent='▶'.repeat(RITMOS.indexOf(VEL)+1);b.animate([{transform:'scale(1.2)'},{transform:'none'}],{duration:160})});
const btIns=(n,on)=>`<button id="iv" class="${on?'on':''}" ${n<1?'disabled':''}>${on?'Com vantagem':'Rolar com vantagem'}</button>`;

/* ---------- fichas ---------- */
// item lendário em uso: aparece na ficha de quem está sob o efeito dele
const lendDe=(B,l)=>l.lado?[]:listaItens(B.op.lends?B.op.lends[l.dono]:B.op.lendario);
// carga do Despertar: quatro pedrinhas que acendem
// nome curto para as fichas: "Lendário" vira etiqueta
const nomeC=id=>(BICHOS[id].cur||BICHOS[id].n).replace(' (Lendário)','');
const barraDesp=l=>{const mx=cheio(l),n=Math.min(mx,l.cg||0),t=BICHOS[l.c.id].desp||tipo(l);return`<span class="dsp${n>=mx?' cheia':''}" style="--pc:${CENAS.CG[t][0]};--pl:${CENAS.CG[t][1]}">${Array.from({length:mx},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}<span>${n>=mx?'Pronto!':'Despertar'}</span></span>`};
function ficha1(B,l,al){
  if(!l)return'<div class="hud vz"></div>';
  const b=BICHOS[l.c.id],ds=temDesp(l.c)?barraDesp(l):'',mx=vidaMax(l.c),p=l.c.hp/mx,pl=l.lado&&l.plano;let it='';
  if(pl){const quem=pl.alvo&&!pl.alvo.lado?nomeC(pl.alvo.c.id):'';
    it=GOLPES[pl.k]?.al?`Chama <b>${ALIADOS[GOLPES[pl.k].al].n}</b>`:pl.junto?'Vai no combo':pl.k==='despertar'?'<b>DESPERTAR!</b> Proteja-se':b.fila&&B.senha?`Senha: <b>${TIPOS[B.senha].n}</b>`:B.proibido&&B.proibT>=B.rodada&&b.truque==='proibe'?`Proibido: <b>${TIPOS[B.proibido].n}</b>`:b.truque==='juro'?`Juros: <b>${B.juro===undefined?'−1':(B.juro||0)*2}%</b>`:pl.combo?`<b>Combo!</b> em ${quem}`:GOLPES[pl.k].d?`<b>${GOLPES[pl.k].n}</b> em ${quem}`:`<b>${GOLPES[pl.k].n}</b>`}
  // vez de cada um na rodada: apagado quando já jogou
  const fila=[...B.campo[0],...B.campo[1]].filter(z=>z&&z.c.hp>0&&!z.pego&&z.ini!==undefined).sort((x,y)=>y.ini-x.ini||x.lado-y.lado),od=fila.length>1&&fila.includes(l)?`<em class="od${l.agiu&&B.vez!==l?' ja':''}" aria-label="joga em ${fila.indexOf(l)+1}º">${fila.indexOf(l)+1}º</em>`:'';
  const q=lendDe(B,l),pe=[ds,q.length&&!l.fus?`<span class="itl">${q.length>1?q.length+' itens':LENDARIOS[q[0]].n}</span>`:'',l.lixo?`<span class="itl">${l.lixo} sacola${l.lixo>1?'s':''}</span>`:'',l.fus?`<span class="itl">${l.mecha?'Mecha':'Fusão'}${l.ft<90?`: ${l.ft} turno${l.ft>1?'s':''}`:''}</span>`:'',B.op.nomes&&!l.lado?`<span class="dn${l.dono===B.eu?' eu':''}">${l.dono===B.eu?'Você':B.op.nomes[l.dono]}</span>`:''].join('');
  return `<button class="hud${B.vez===l?' vez':''}${al===l?' al':''}" data-f="${B.campo[l.lado].indexOf(l)}" ${l.lado?'':'tabindex="-1"'}><span class="l">${od}<b${b.lenda?' class="nl"':''}>${nomeC(l.c.id)}</b><span>nv ${l.c.lv}</span></span><span class="vida"><i class="${p<.25?'p':p<.5?'m':''}" style="width:${p*100}%"></i><u>${l.c.hp}/${mx}</u></span><span class="tags">${tag(b.t)}${l.lado&&B.op.selvagem&&!B.op.treino&&!B.op.aula&&!b.chefe&&S?.tem?S.tem[l.c.id]?'<span class="tg jt">Já no Álbum</span>':'<span class="tg nv">Novo!</span>':''}${b.lenda?'<span class="tg tl">Lendário +1 dado</span>':''}${Object.keys(l.cond).map(k=>`<span class="tg" style="background:${COND[k].c}">${COND[k].n}</span>`).join('')}</span>${l.lado&&B.op.selvagem&&!B.op.treino&&daPix(l)?'<span class="it pr">Fraco: dá para capturar!</span>':''}${it?`<span class="it">${it}</span>`:''}${pe?`<span class="it pe2">${pe}</span>`:''}</button>`}
// a música acompanha a luta: esquenta quando alguém seu está por um fio, no último rival, ou depois de um Despertar
function clima(B){const m=B.campo[0].filter(l=>l&&l.c.hp>0),r=B.times[1].filter(l=>l.c.hp>0),f=l=>l.c.hp/vidaMax(l.c),ch=r.some(l=>BICHOS[l.c.id].chefe||BICHOS[l.c.id].lenda);
  for(const l of m){const p=f(l)<.25;if(p&&!l.aviso)som('perigo',{d:.35});l.aviso=p;const q=temDesp(l.c)&&(l.cg||0)>=cheio(l);if(q&&!l.cheia)som('pronto',{d:.2});l.cheia=q}
  calor(B.quente||m.some(l=>f(l)<.3)||ch&&r.some(l=>f(l)<.5)||B.times[1].length>1&&r.length===1?1:0)}
function fichas(B,al=B.mira){if(!B.fim)clima(B);for(const l of[...B.campo[0],...B.campo[1]])if(l&&LU.atores.has(chv(l)))ator(l).sub=!!l.cond.submerso;for(const[s,q]of[[1,'#hudF'],[0,'#hudM']]){const h=$(q);h.hidden=false;h.classList.toggle('um',(B.op.tam||1)===1);h.innerHTML=B.campo[s].slice(0,B.tam[s]).map(l=>ficha1(B,l,al)).join('')}
  // no duelo sobra espaço: a reserva fica à vista e troca com um toque
  if((B.op.tam||1)===1){const rs=B.reserva(0);if(rs.length)$('#hudM').insertAdjacentHTML('afterbegin',`<div class="res${rs.length>3?' mt':''}">${rs.slice(0,5).map((l,i)=>`<button class="rb" data-r="${i}" aria-label="Trocar por ${BICHOS[l.c.id].n}" ${B.trocaPor&&B.podeTrocar(B.vez)?'':'disabled'}><img src="${sprite(l.c.id).url}" alt=""><span class="vida"><i class="${l.c.hp/vidaMax(l.c)<.25?'p':l.c.hp/vidaMax(l.c)<.5?'m':''}" style="width:${l.c.hp/vidaMax(l.c)*100}%"></i></span></button>`).join('')}</div>`);
    $('#hudM').querySelectorAll('.rb').forEach(e=>e.onclick=()=>B.trocaPor?.(rs[+e.dataset.r]))}
  $('#hudF').querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>B.miraEm?.(B.campo[1][+e.dataset.f]))}
const chv=l=>l.uid;
let NUID=0;

/* ---------- dados ---------- */
// Ataque: d20 vermelho com espada. Defesa: escudo azul. Os dois ficam ao lado de quem rolou até a comparação acabar.
const ESPADA='<path d="M4 20l3-3m-1-4 5 5M8 15 19 4l1 0 0 1L9 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',ESCUDO='<path d="M12 3l8 3v5c0 5-3.500 8-8 10-4.500-2-8-5-8-10V6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',NOTA='<path d="M9 18V6l9-2v11M9 18a3 2.500 0 1 1-1-2M18 15a3 2.500 0 1 1-1-2" fill="none" stroke="currentColor" stroke-width="2.4"/>';
const ico=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const num20=(n,y)=>`<text x="50" y="${y}" font-size="38" text-anchor="middle" fill="#fff" stroke="#1b1026" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${n}</text>`;
const dAtq=(n,c='#d8332a')=>`<svg class="dg" viewBox="0 0 100 100"><path d="M50 3 92 27v46L50 97 8 73V27z" fill="${c}" stroke="#1b1026" stroke-width="5" stroke-linejoin="round"/><path d="M50 22 80 72H20z" fill="#ffffff30"/><path d="M50 3v19M92 27 50 22 8 27M92 27 80 72l12 1M8 27l12 45-12 1M20 72l30 25 30-25z" fill="none" stroke="#1b1026" stroke-width="2.500"/>${num20(n,65)}</svg>`;
const dDef=n=>`<svg class="dg" viewBox="0 0 100 100"><path d="M50 3 91 17v31c0 26-17 40-41 49C26 88 9 74 9 48V17z" fill="#2469c9" stroke="#1b1026" stroke-width="5" stroke-linejoin="round"/><path d="M50 13 81 24v25c0 19-12 30-31 38z" fill="#ffffff26"/><path d="M50 13 81 24v25c0 19-12 30-31 38-19-8-31-19-31-38V24z" fill="none" stroke="#bfe0ff" stroke-width="3"/>${num20(n,62)}</svg>`;
const GOTA='<path d="M12 2l2.500 6 6-2-2.500 6 4 4-6 .5L15 22l-4-4.500L5 21l1-6-5-3 6-2-1-6 5 3z" fill="currentColor"/>';
const dDano=n=>`<svg class="dg dm" viewBox="0 0 100 100"><path d="M50 3 95 50 50 97 5 50z" fill="#e87818" stroke="#1b1026" stroke-width="6" stroke-linejoin="round"/><path d="M50 3 72 58 50 97 28 58z" fill="#ffffff2e" stroke="#1b1026" stroke-width="2.500"/>${num20(n,64)}</svg>`;
// dado de 4 lados: triângulo, com o número no meio
const dQuatro=(n,c='#5b6bd6')=>`<svg class="dg d4" viewBox="0 0 100 100"><path d="M50 5 96 88H4z" fill="${c}" stroke="#1b1026" stroke-width="6" stroke-linejoin="round"/><path d="M50 5 62 60 96 88 50 74 4 88 38 60z" fill="#ffffff2c" stroke="#1b1026" stroke-width="2"/>${num20(n,76)}</svg>`,dVerd=n=>dDano(n).replace('#e87818','#7a35c8');
const PAPEL={atq:{n:'Acerto',i:ESPADA,d:dAtq},dano:{n:'Dano',i:GOTA,d:dDano},lend:{n:'Cachimbo',i:NOTA,d:dQuatro},def:{n:'Defesa',i:ESCUDO,d:dDef},pix:{n:'PIX',i:'<path d="M12 3a9 9 0 1 0 .01 0M12 7v10M15 9.500c-1-1.500-6-1.500-6 .5s6 2 6 4-5 2-6 .5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',d:n=>dAtq(n,'#0f8f7c')},syn:{n:'Sintonia',i:NOTA,d:n=>dAtq(n,'#c98a12')},fuga:{n:'Fuga',i:'',d:n=>dAtq(n,'#6a7484')}};
function dadoDe(l,papel){
  // no espaço livre entre as duas criaturas, com uma seta apontando para quem rolou
  const e=document.createElement('div'),q=naTela(chv(l),.5),esq=q.x<50,f=58/W*100,vao=100/W*100*.84;e.className=`dd p-${papel} ${esq?'pe':'pd'}`;
  e.style.left=Math.max(f+2,Math.min(98-f,q.x+(esq?vao:-vao)))+'%';e.style.top=(l.lado?37.5:70)+'%';if(papel==='syn'){e.className='dd p-syn';e.style.left='50%'}e.style.setProperty('--z',Math.max(.62,Math.min(1,H/500)));$('#dados').append(e);return e}
const DADO={};

/* ---------- animações pedidas pelas regras ---------- */
const ator=l=>LU.atores.get(chv(l))||{};
const dirX=l=>l.lado?-1:1;
// o que a carta de um golpe mostra: acerto, dano, condição e se é forte contra o alvo
const cartaGolpe=(l,g,x)=>{let t=g.txt,fo='';if(g.d){const[n,q]=dados(l,g);fo=x>1?'<em>Forte!</em>':x<1?'<em class="fr">fraco</em>':'';t=`<span class="cs">${g.v?'<span class="cv">Sem defesa</span>':`<span class="ca">${ico(ESPADA)}+${bAtq(l,g)}</span>`}<span class="cd">${ico(GOTA)}${n}d${q}+${fixoDe(l,g)}</span></span>${g.nota||(g.c?COND[g.c].n:g.suga?'Suga vida':'')}${g.r?`${g.c||g.suga?', recarrega':'Recarrega'}`:''}`}return{t,fo}};
const TELA={
  // cortina: tiras fecham sobre o mapa e abrem já na luta, na cor do tipo de desafio
  async cortina(B){const t=B.op.tema||temaLuta(B),c=$('#cortina'),C={selvagem:['#1f6b3a','#2f8f45'],treinador:['#d8432a','#f2a52e'],dupla:['#2469c9','#f2c22e'],chefe:['#1b1026','#4a1d86'],lenda:['#f2c22e','#fff3b8'],cangaco:['#7a4420','#46b6ff'],final:['#c8283a','#4a5aa8'],fusao:['#ff8a2a','#ffe15c']}[t]||['#1b1026','#4a1d86'];c.style.setProperty('--c1',C[0]);c.style.setProperty('--c2',C[1]);
    if(!calmo&&VEL>.1){$('#clarao').animate([{opacity:0},{opacity:.8},{opacity:0},{opacity:.8},{opacity:0}],{duration:360});await espera(300)}
    c.className='';c.innerHTML='';c.hidden=false;c.innerHTML=Array.from({length:8},(_,i)=>`<i style="top:${i*12.5}%;animation-delay:${i*18}ms"></i>`).join('');await espera(calmo?120:500);
    return()=>{c.className='abre';setTimeout(()=>{if(c.className==='abre'){c.hidden=true;c.innerHTML=''}},calmo?60:520)}},
  async comeca(B){$('#noitinha')&&($('#noitinha').className='');FALAS.length=0;const t=B.op.tema||temaLuta(B),vin={selvagem:'encontro',treinador:'duelo',dupla:'duelo',chefe:'chefao',lenda:'chefao',cangaco:'chefao',final:'chefao',fusao:'item'}[t];musica(t,{depois:EFEITOS[vin][1]-(vin==='chefao'?1.7:1.1),corta:.2});som(vin);const abre=await this.cortina(B);troca('luta');$('#capa').hidden=true;limpaAtores();B.mira=null;LU.b=B.op.bioma||'mata';LU.duelo=(B.op.tam||1)===1;
    for(const s of[0,1])for(const l of B.times[s])l.uid=++NUID;
    for(const s of[0,1])B.campo[s].forEach((l,i)=>this._poe(B,l,i));
    for(const l of[...B.campo[0],...B.campo[1]])ator(l).dx=dirX(l)*-7;
    const n=B.campo[1].map(l=>BICHOS[l.c.id].n).join(' e ');conta(B.op.selvagem?`${n} ${B.campo[1].length>1?'apareceram':'apareceu'}!`:B.op.nome?`${B.op.nome} chama ${n}!`:`${n} apareceu!`);
    abre();await anima(700,k=>{const e=(1-k)**3;for(const l of[...B.campo[0],...B.campo[1]])ator(l).dx=dirX(l)*-7*e});fichas(B);B.campo[1].forEach((l,i)=>voz(l.c.id,{d:i*.28}));for(const l of[...B.campo[0],...B.campo[1]])if(BICHOS[l.c.id].lenda)await this.reluz(l);await pausa(500)},
  // entrada de monstro lendário: clarão, anel dourado e estrelas
  async reluz(l){const A=ator(l),c=centro(chv(l));som('pix');if(!calmo)$('#clarao').animate([{opacity:.6},{opacity:0}],{duration:520});ondaDe(chv(l),'#ffe15c');for(let i=0;i<6;i++)for(let j=0;j<8;j++){const a=i/6*6.283+.5;pts.push({x:c.x,y:c.y,z:c.z,vx:Math.cos(a)*(.04+j*.006),vy:Math.sin(a)*(.04+j*.006)+.012,vz:.006,g:.0005,s:.12,c:['#fff8c0','#ffd83a','#ffffff'][j%3],v:-j*.7,m:44})}await anima(620,k=>{A.dy=.35*Math.sin(k*Math.PI)});som('nivel')},
  _poe(B,l,i){for(const[k,a]of[...LU.atores])if(a.lado===l.lado&&a.i===i&&k!==chv(l))tiraAtor(k);const ch=BICHOS[l.c.id].chefe&&!l.mecha,a=poeAtor(chv(l),l.c.id,l.lado,i,ch?1.5:1);if(ch)a.z=-2;return a},
  async inic(B){await this.conta2(`Iniciativa: ${B.ordem.map(l=>`${BICHOS[l.c.id].n} ${l.ini}`).join(', ')}.`,B)},
  async vez(B,l){$('#docada')?.remove();B.vez=l;LU.vez=chv(l);fichas(B)},
  async diz(t){conta(t);await pausa((/ usa /.test(t)?340:Math.max(480,t.length*14))*leitura())},
  async insp(B,s,m){if(!s&&m){som('inspira');conta(`${m}! +1 Inspiração`);await pausa(160)}},
  // dano: laranja, em quem apanha. Mostra de onde vem cada ponto.
  async rolaExtra(B,o){if(o.papel==='lend'){som('flauta');if(o.de)fumaca(chv(o.de),chv(o.l));conta('Cachimbo da Paz: role 1d4. Se der 4, o rival dorme.');await espera(260)}
    const P=o.desp?{...PAPEL.dano,d:n=>dDano(n).replace('#e87818',CENAS.CG[o.t||'fogo'][0])}:o.verd?{...PAPEL.dano,d:dVerd}:PAPEL[o.papel],e=DADO[o.papel]=dadoDe(o.l,o.papel),dn=o.papel==='dano',n=dn?o.ds.length:1,F=dn?Math.max(4,...o.ds):4,cab=`<div class="ch">${ico(P.i)}${o.desp?`${o.ord?o.ord+'º ':''}Despertar em ${nomeC(o.l.c.id)}`:o.verd?`Dano verdadeiro em ${nomeC(o.l.c.id)}`:dn?`Dano em ${nomeC(o.l.c.id)}`:'Cachimbo da Paz: 1d4'}</div>`,ds=l=>`<div class="ds">${l.slice(0,4).map(v=>P.d(v)).join('')}${l.length>4?`<span class="mais">+${l.length-4}</span>`:''}</div>`;
    e.classList.add('gira');if(n>2)e.classList.add('mui');for(let i=0;i<(calmo?1:dn?4:7);i++){e.innerHTML=cab+ds(Array.from({length:n},()=>rola(F)));som('dado');await espera(34+i*8)}e.classList.remove('gira');som('cai');
    if(!dn){e.innerHTML=cab+ds([o.v])+`<div class="rs ${o.ok?'s':'n'}">${o.ok?'Dormiu!':'Precisa de 4'}</div>`;som(o.ok?'bom':'ruim');return pausa(900*leitura())}
    const m=[];if(o.cp>1)m.push('combo perfeito ×2');if(o.so)m.push('um contra um ×2');if(o.parte<1)m.push(`metade da fusão ×${String(o.parte).replace('.',',')}`);if(o.q>1)m.push(`pedra ×${String(o.q).replace('.',',')}`);const mvd=metalDe(o.l.c)?.vd||1,chd=o.duro/mvd;if(o.verd&&chd<.99)m.push(`chefe segura ×${String(Math.round(chd*100)/100).replace('.',',')}`);if(o.verd&&mvd<1)m.push(`metal segura ×${String(mvd).replace('.',',')}`);if(o.verd&&!o.desp&&o.duro>=1)m.push('ignora esquiva, bloqueio e elemento');if(o.x>1)m.push('forte ×1,5');if(o.x<1)m.push('fraco ×0,5');if(o.passou<.5)m.push('bloqueio ×0,33');else if(o.passou<1)m.push('bloqueio ×0,75');if(o.leve)m.push('leve ×0,5');const X_=v=>'×'+String(Math.round(v*100)/100).replace('.',','),dmB=(o.dm||1)/(o.kl||[]).reduce((t,q)=>t*q[1],1);for(const[n,v]of o.kl||[])m.push(`${n} ${X_(v)}`);if(Math.abs(dmB-1)>.004)m.push(`${dmB>1.12?B.op.forca?'força do desafio':'força de chefe':'modo '+DIFICULDADES[B.op.difn||S.dif].n.toLowerCase()} ${X_(dmB)}`);if(o.kl?.length){const c=$('#docada');c?.classList.remove('pulsa');void c?.offsetWidth;c?.classList.add('pulsa')}
    if(o.verd)e.classList.add('verd');e.innerHTML=cab+ds(o.ds)+`<div class="ct">dados ${somaL(o.ds)} + bônus ${o.fx}</div>${m.length?`<div class="vt">${m.join(', ')}</div>`:''}<div class="rs c">−${o.tot} de vida</div>`;await pausa(620*leitura())},
  async limpa(){for(const k in DADO){DADO[k]?.remove();delete DADO[k]}},
  async rola(B,o){
    if(o.papel==='dano'||o.papel==='lend')return this.rolaExtra(B,o);
    const P=PAPEL[o.papel],e=DADO[o.papel]=dadoDe(o.l,o.papel),dois=o.r.s!==0,nm=o.papel==='def'?(o.modo==='esq'?'Esquiva':'Bloqueio'):P.n;
    const cab=`<div class="ch">${ico(P.i)}${nm}${o.papel==='syn'?' da dupla':`: ${nomeC(o.l.c.id)}`}</div>`,vt=o.r.s>0?'vantagem':o.r.s<0?'desvantagem':'';e.classList.add('gira');
    const n=calmo?1:5;for(let i=0;i<n;i++){e.innerHTML=cab+`<div class="ds">${P.d(rola(20))}${dois?P.d(rola(20)):''}</div>`;som('dado');await espera(34+i*8)}
    e.classList.remove('gira');som('cai');const fc=o.r.face,u=o.r.a===(fc??o.r.v),ds=dois?`<span class="${u?'':'des'}">${P.d(o.r.a)}</span><span class="${u?'des':''}">${P.d(o.r.b)}</span>`:P.d(o.r.a);
    const ct=`${fc?`21 − dado ${fc}`:`dado ${o.r.v}`} ${o.m<0?'−':'+'} bônus ${Math.abs(o.m)+(o.ex||0)} = <b>${o.tot}</b>`;let v='',c='';
    if(o.papel==='atq'){v=o.crit?'Crítico!':o.falha?'Tropeçou!':'';c=o.crit?'c':'n'}
    else if(o.papel==='syn'){v=QUALIDADE[o.ql].n;c=['n','n','s','c'][o.ql]}
    else{v=o.crit?'20 natural!':o.papel==='def'?o.modo==='esq'?(o.ok?'Esquivou!':'Não esquivou'):o.ok?'Bloqueou!':'Bloqueio parcial':o.papel==='pix'?(o.ok?'PIX aceito!':`Precisava de ${o.alvo}`):o.ok?'Escapou!':`Precisava de ${o.alvo}`;c=o.crit?'c':o.ok?'s':'n';if(DADO.atq)(o.ok?DADO.atq:e).classList.add('perde')}
    e.innerHTML=cab+`<div class="ds">${ds}</div><div class="ct">${ct}${vt?` <small>${vt}</small>`:''}</div>${v?`<div class="rs ${c}">${v}</div>`:''}`;
    if(o.crit){som('sorte20');navigator.vibrate?.(60)}else if(o.papel==='def')som(o.modo==='esq'?o.ok?'esquiva':'ruim':o.ok?'bloqueou':'bloqueio');else if(o.papel==='atq')som(o.falha?'tropeca':'cond');else som(c==='n'?'ruim':'bom');
    await pausa((o.papel==='atq'?o.alvoL?.lado||o.falha?380:180:o.papel==='syn'?850:620)*leitura())},
  // golpe verdadeiro: faixa com o nome, câmera em quem ataca e força se juntando. Cresce com a força do golpe
  async verdadeiro(B,a,b,g){const A=ator(a),X=ator(b);som('carga');fichas(B);const f=$('#faixa');f.innerHTML=`<b>${g.n}</b>Dano verdadeiro: não dá para defender`;f.classList.add('verd');f.hidden=false;navigator.vibrate?.([30,30,60]);
    LU.foco={x:A.x,z:A.z,k:0};await anima(calmo?1:260,k=>{LU.foco.k=k});carrega3d(chv(a),g.t,60+g.v*30);ondaDe(chv(a),CORES[g.t][1]);await anima(420+g.v*110,k=>{A.dx=(Math.random()-.5)*.06*g.v*k;A.dy=.1*g.v*k});A.dx=A.dy=0;await pausa(300);
    const F=LU.foco,x0=F.x,z0=F.z;f.hidden=true;f.classList.remove('verd');await anima(calmo?1:260,k=>{F.x=x0+(X.x-x0)*k;F.z=z0+(X.z-z0)*k;F.k=1-k*.45})},
  async fundir(B,n,l,p){LU.foco=null;abaixa(3.6,.1);await cenaFusao(l.c.id,p.c.id,n.c.id);for(const q of[l,p])tiraAtor(chv(q));n.uid=++NUID;const a=this._poe(B,n,0);if(B.op.tam===2||!LU.duelo){a.x=-.35;a.z=2.1}B.quente=1;fichas(B);conta(`${BICHOS[l.c.id].n} e ${BICHOS[p.c.id].n} viraram ${BICHOS[n.c.id].n}!`);explode(chv(n),tipo(n),90,2);ondaDe(chv(n),'#ffe15c');som('estouro');voz(p.c.id,{tom:.8,v:1.2});await pausa(700)},
  async separar(B,n,l,p,caiu){som('combo');explode(chv(n),tipo(n),70,1.6);tiraAtor(chv(n));for(const[i,q]of B.campo[0].entries())if(q){const a=this._poe(B,q,i);a.esc=.1;anima(300,k=>{a.esc=.1+.9*k})}fichas(B);await this.diz(caiu?`A fusão caiu! ${BICHOS[l.c.id].n} e ${BICHOS[p.c.id].n} voltam por um fio.`:`O tempo da fusão acabou. ${BICHOS[l.c.id].n} e ${BICHOS[p.c.id].n} se separam.`)},
  // Despertar: a cena cobre a tela e, quando ela sai, os rivais já estão sentindo
  async despertar(B,a,vs,id=a.c.id,ord=0){const t=BICHOS[id].desp||BICHOS[id].t;LU.foco=null;fichas(B);B.quente=1;await cenaDespertar(id,vs.map(v=>v.c.id),{lado:a.lado,pd:a.c.pd,rapido:VEL<1,ord});conta(`${ord?`${ord}º Despertar, ${ord===1?'da cabeça':'do corpo'}: `:''}${BICHOS[id].n} despertou: ${despDe(id).n}!`);for(const v of vs){explode(chv(v),t,90,1.8);ondaDe(chv(v),CORES[t][1])}fichas(B);await pausa(350)},
  defende(B,o){
    const{a,b,tot}=o;let ins=false;
    return new Promise(res=>{const p=()=>{const x=(b.c.dd?` + 1d${dadoDef(b.c)}`:'')+(lenda(b)?' + 1d6':''),pc=(n,s)=>{const q=dadoDef(b.c)||1,w=lenda(b)?6:1;let p=0;for(let j=1;j<=w;j++)for(let i=1;i<=q;i++)p+=pMin(n-(q>1?i:0)-(w>1?j:0),s)/q/w;return Math.round(p*100)};
      cmd.innerHTML=`<div class="tit"><span><b>${nomeC(b.c.id)}</b>, defenda-se! Ataque <b>${tot}</b> de ${nomeC(a.c.id)}</span></div>
      <div class="dfs"><button class="es" data-m="esq" ${o.soBloq?'disabled':''}><b>Esquivar</b>${o.soBloq?`${o.crit?'Crítico':'Combo'}: não dá para esquivar`:`${pc(tot-bEsq(b),sEsq(b,ins))}% de chance<br>d20 ${sinal(bEsq(b))}${x}<br>Passou: dano zero<br>Falhou: dano inteiro`}</button>
      <button class="bl" data-m="blo"><b>Bloquear</b>${pc(tot-bBlo(b),ins?1:0)}% de chance<br>d20 ${sinal(bBlo(b))}${x}<br>Passou: 1/3 do dano<br>Falhou: 3/4 do dano</button></div>${pips(B.insp[0],btIns(B.insp[0],ins))}`;
      $('#iv').onclick=()=>{ins=!ins;som('toque');p()};cmd.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{som('toque');mostraFalas();res({m:e.dataset.m,insp:ins})})};p();dicasDefesa(B,o)})},
  async efeito(B,a,b,g,forte,par){
    const A=ator(a),X=ator(b);
    if(a===b){explode(chv(a),g.t==='fera'?'vento':g.t,40,.8);som('melhora');return anima(320,k=>{A.dy=.35*Math.sin(k*Math.PI)})}
    const vx=X.x-A.x,vz=X.z-A.z,bate=t=>som((forte?'forte_':'golpe_')+(EFEITOS['golpe_'+t]?t:'fera'));
    const passo=(l,d,ms)=>{const Q=ator(l),x=X.x-Q.x,z=X.z-Q.z;return anima(ms,k=>{const e=Math.sin(k*Math.PI);Q.dx=x*d*e;Q.dz=z*d*e;Q.dy=(d>.3?.5:.08)*e})};
    if(calmo){await projetil(chv(a),chv(b),g.t,false);bate(g.t);return explode(chv(b),g.t,30)}
    const k=GOLPE3.chaveDe(g),perto=g.t==='fera'&&k!=='motosserra';som(perto?'erra':'tiro_'+(EFEITOS['tiro_'+g.t]?g.t:'assombro'),{v:perto?.7:1});
    const w=[GOLPE3.toca(chv(a),chv(b),g,{forte})];passo(a,perto?.72:.14,perto?520:360);if(par){w.push(GOLPE3.toca(chv(par),chv(b),{t:tipo(par),n:''},{forte:true,atraso:90}));passo(par,.14,360)}
    await Promise.all(w);bate(g.t);if(par)som('forte_'+(EFEITOS['forte_'+tipo(par)]?tipo(par):'fera'),{d:.05});explode(chv(b),g.t,forte?44:20,forte?1.5:1);if(par)explode(chv(b),tipo(par),40,1.6)},
  // 20 natural: corte com o rosto de quem ataca, câmera no atacante e mergulho no alvo
  // Medalha do Aventureiro: pergunta, gira a moeda de dois lados e mostra o resultado
  // Gorjetão: o tablet virado para você
  gorjeta(B,f,v){som('moeda');if(B.op?.coop&&v.dono===1)return Promise.resolve(.18);return new Promise(r=>{cmd.innerHTML=`<div class="tit"><b>Tarifa de uso do planeta</b></div><div class="gorj">${[[.18,'Desconfiado'],[.2,'Aliado'],[.25,'Aliado do ano']].map(([p,t])=>`<button data-gj="${p}"><b>${Math.round(p*100)}%</b><small>−${Math.max(0,Math.min(v.c.hp-1,Math.ceil(v.c.hp*p)))} de vida</small><span>${t}</span></button>`).join('')}</div><button class="gjn" data-gj="0">Não pago (aviso: ele chama isso de sanção)</button>`;cmd.querySelectorAll('[data-gj]').forEach(b=>b.onclick=()=>{som('toque');cmd.innerHTML='';r(+b.dataset.gj)})})},
  // Copião: cédula com três candidatos e um resultado
  eleicao(B,f){return new Promise(r=>{cmd.innerHTML=`<div class="tit"><b>Eleição livre! Vote no seu favorito</b></div><div class="urna">${['Copião','Copião da Oposição','Copião Independente'].map((n,i)=>`<button data-u="${i}"><img src="${sprite('copiao').url}" alt="" style="${['','transform:scaleX(-1)','filter:hue-rotate(60deg)'][i]}"><b>${n}</b><small>Partido Único ${['','(ala nova)','(ala que concorda)'][i]}</small></button>`).join('')}</div><button class="gjn" data-u="9">Votar nulo</button>`;cmd.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{som('bom');cmd.innerHTML='';r(+b.dataset.u)})})},
  // Smart Phone: a tela do celular aparece, o monstro da reserva ataca de dentro dela
  async video(B,z,b,g){const d=document.createElement('div');d.className='fone';d.innerHTML=`<div><i></i><img src="${sprite(z.c.id).url}" alt=""><b>${BICHOS[z.c.id].n}</b><u>AO VIVO</u></div>`;palco.append(d);som('sala');await pausa(900);d.classList.add('bate');som('carga');await pausa(420);explode(chv(b),g.t,70,1.6);ondaDe(chv(b),CORES[g.t][1]);som('estouro');await pausa(450);d.remove()},
  // metal barrou um efeito ruim: brilha em volta do dono
  async metal(B,l){ondaDe(chv(l),'#dfe6f4');som('bloqueou',{v:.6})},
  // IA de metal: o chip pisca em cima do dono
  async ia(B,l){explode(chv(l),'moeda',16,.7);ondaDe(chv(l),'#5fe6e0');som('nivel',{v:.5})},
  medalha(B){return new Promise(r=>{cmd.innerHTML=`<div class="tit"><b>Medalha do Aventureiro</b></div><div class="medp"><img src="${svgMedalha()}" alt=""><p>Rolar <b>1d2</b> agora?<br>2: todos os rivais perdem 50% da vida.<br>1: perdem 10%.</p></div><div class="esc"><button class="bt" data-m2="1">Rolar</button><button class="bt s" data-m2="0">Guardar para outra luta</button></div>`;cmd.querySelectorAll('[data-m2]').forEach(b=>b.onclick=()=>{som('toque');cmd.innerHTML='';r(b.dataset.m2==='1')})})},
  async medalhaRola(B,v){const d=document.createElement('div');d.className='med2';d.innerHTML=`<img src="${svgMedalha('1')}" alt=""><b></b>`;palco.append(d);const i=d.querySelector('img');som('pixgira');await anima(calmo?300:1500,k=>{const g=(1-(1-k)**2)*(v===2?11:10)*180;i.src!==''&&(i.style.transform=`scale(${1+Math.sin(k*Math.PI)*.45}) rotateY(${g}deg)`);const f=Math.floor((g+90)/180)%2?'2':'1';if(d.dataset.f!==f){d.dataset.f=f;i.src=svgMedalha(f)}if(Math.random()<.12)som('dado',{v:.5})});i.src=svgMedalha(String(v));i.style.transform='';som(v===2?'sorte20':'cai');navigator.vibrate?.(v===2?[60,40,140]:40);
    d.querySelector('b').textContent=v===2?'2! Metade da vida!':'1. Só 10%.';for(const l of B.vivos(1)){explode(chv(l),'moeda',v===2?90:24,v===2?2:.8);ondaDe(chv(l),'#ffd23a')}await pausa(1000);d.remove()},
  // aliados do Acordão: cada um entra do seu jeito na arena, dá um golpe e sai
  async aliado(B,f,id){const A=ALIADOS[id],F=ator(f);LU.foco=null;voz(f.c.id,{v:1.1});navigator.vibrate?.([40,60,40]);anima(520,k=>{F.dy=Math.abs(Math.sin(k*Math.PI*2))*.35});
    const u=window.ALIADO_?await ALIADO_(id):null,x=(F.x||0)+1.9,z=(F.z||-2)+.5;let a=null;
    if(u){const im=new Image();im.src=u;await im.decode();const t=new T3.Texture(im);t.colorSpace=T3.SRGBColorSpace;if(!window.FOFO_ON)t.magFilter=T3.NearestFilter;t.needsUpdate=true;const h=2.75,ge=new T3.PlaneGeometry(h,h);ge.translate(0,h/2-.06,0);const m=new T3.Mesh(ge,new T3.MeshLambertMaterial({map:t,alphaTest:.5,side:T3.DoubleSide})),g=new T3.Group();m.castShadow=true;m.rotation.x=-.2;g.add(m);tiraAtor('aliado');a={g,m,id:null,lado:1,i:9,x,z,dx:0,dy:0,dz:0,esc:1,base:1,flash:0,t:0,alt:2.6};ator(f).g?.parent?.add(g);LU.atores.set('aliado',a)}
    conta(`${A.n} entra na briga!`);const q=calmo?.4:1;
    if(a&&id==='toga'){som('visagem' in EFEITOS?'visagem':'carga');a.dy=5;await anima(900*q,k=>{const e=1-(1-k)**3;a.dy=5*(1-e)+Math.sin(k*9)*.12;a.dx=Math.sin(k*7)*.5*(1-k);a.m.rotation.y=(1-e)*6.28})}
    else if(a&&id==='imposto'){som('erra');a.dx=4;for(let n=0;n<3;n++){const d0=4-n*1.34;await anima(300*q,k=>{a.dx=d0-1.34*k;a.dy=Math.sin(k*Math.PI)*(1.3-n*.3)});som('cai2',{v:.5+n*.2});LU.treme=3+n*2;explode('aliado','terra',14,.7)}LU.treme=0}
    else if(a){som('moeda');a.dx=4;await anima(1100*q,k=>{a.dx=4*(1-(1-(1-k)**2));a.dy=Math.abs(Math.sin(k*18))*.1;if(Math.random()<.45)pts.push({x:a.x+a.dx+(Math.random()-.5)*.9,y:1.5,z:a.z,vx:(Math.random()-.5)*.05,vy:.05+Math.random()*.05,vz:.01,g:.004,s:.1,c:'#ffd23a',v:0,m:40})})}
    if(a){a.dx=a.dy=0;a.m.rotation.y=0}som('forte_fera' in EFEITOS?'forte_fera':'forte');
    const c=$('#corte');c.className='rival ali';c.style.setProperty('--c',{toga:'#4a3478',imposto:'#c8642a',nobre:'#8a2a5a'}[id]);c.innerHTML=`<div class="fx"><img src="${u||''}" alt=""><div class="tx"><b>${A.n}</b><span>${GOLPES[A.g].n}</span></div></div>`;c.hidden=false;await pausa(1300);c.hidden=true;c.className=''},
  async aliadoBate(B,f,id){const a=LU.atores.get('aliado'),vs=B.vivos(0);if(a){const X=ator(vs[0]),dx=X.x-a.x,dz=X.z-a.z;if(id==='imposto')await anima(420,k=>{a.dx=dx*.72*k;a.dz=dz*.72*k;a.dy=Math.sin(k*Math.PI)*1.5});else anima(620,k=>{const e=Math.sin(k*Math.PI);a.dy=e*.7;a.m.rotation.z=(id==='toga'?-.5:.3)*e})}
    som('tiro_terra' in EFEITOS?'tiro_terra':'erra');const de=a?'aliado':chv(f);if(!calmo)await Promise.all(vs.map((v,i)=>GOLPE3.toca(de,chv(v),GOLPES[ALIADOS[id].g],{forte:true,atraso:i*90})));som('estouro');LU.treme=6;for(const v of vs)explode(chv(v),'moeda',50,1.5);await pausa(180);LU.treme=0;if(a&&id==='imposto'){const x=a.dx,z=a.dz;await anima(300,k=>{a.dx=x*(1-k);a.dz=z*(1-k);a.dy=Math.sin(k*Math.PI)*.8})}},
  async aliadoSai(B,id){const a=LU.atores.get('aliado');if(!a)return;som('entra',{tom:.8,v:.7});await anima(420,k=>{if(id==='toga')a.dy=5*k*k;else{a.dx=4.5*k*k;a.dy=Math.abs(Math.sin(k*12))*.25}});const t=a.m.material.map;tiraAtor('aliado');a.m.geometry.dispose();t?.dispose()},
  async grande(B,f,k){await cenaGrande(k);const vs=B.vivos(0);som('estouro');LU.treme=8;for(const v of vs){explode(chv(v),'moeda',80,1.9);ondaDe(chv(v),'#ffd23a')}await pausa(260);LU.treme=0},
  async critico(B,a,b,g){
    const t=g.t==='fera'?tipo(a):g.t,c=$('#corte'),A=ator(a),X=ator(b);som('critico');voz(a.c.id,{v:1.1,d:.18});navigator.vibrate?.([40,40,40,40,120]);
    c.className=a.lado?'rival':'';c.style.setProperty('--c',TIPOS[t].c);c.innerHTML=`<div class="fx"><img src="${sprite(a.c.id).url}" alt=""><div class="tx"><b>Crítico!</b><span>${BICHOS[a.c.id].n}</span></div></div>`;c.hidden=false;
    await pausa(950);c.hidden=true;
    LU.foco={x:A.x,z:A.z,k:0};await anima(calmo?1:240,k=>{LU.foco.k=k});
    som('carga');carrega3d(chv(a),t,90);await anima(480,k=>{A.dx=(Math.random()-.5)*.07*k;A.dy=.12*k});A.dx=A.dy=0;
    const F=LU.foco,x0=F.x,z0=F.z;anima(calmo?1:380,k=>{F.x=x0+(X.x-x0)*k;F.z=z0+(X.z-z0)*k})},
  async dano(B,l,n,o){const A=ator(l);
    if(o.verd){som('estouro');explode(chv(l),o.g.t,70+o.verd*40,1.4+o.verd*.35);ondaDe(chv(l),CORES[o.g.t][1]);if(!calmo){if(!o.desp)$('#clarao').animate([{opacity:.25+o.verd*.13},{opacity:0}],{duration:420});if(o.verd>2)espera(200).then(()=>{if(LU.atores.has(chv(l))){explode(chv(l),o.g.t,110,2.4);ondaDe(chv(l),CORES[o.g.t][0])}})}navigator.vibrate?.(120)}
    if(o.crit){som('estouro');explode(chv(l),o.g.t,130,2.3);ondaDe(chv(l),CORES[o.g.t][1]);if(!calmo)$('#clarao').animate([{opacity:.7},{opacity:0}],{duration:380});navigator.vibrate?.(180)}fichas(B);if(o.fogo){explode(chv(l),'fogo',24,.6);som('golpe')}
    // último golpe da luta: câmera chega perto e o tempo fica lento
    const fim=!calmo&&VEL>.1&&l.lado&&l.c.hp<=0&&!B.times[1].some(q=>q.c.hp>0);if(fim){PRESSA=1.9;som('estouro',{v:.8});if(!LU.foco){const F=LU.foco={x:A.x,z:A.z,k:0};anima(170,k=>{F.k=k*.8})}}
    A.flash=1;LU.treme=o.verd?3+o.verd*2:o.crit?9:o.x>1?3:1.5;if(!o.fogo&&!o.campo&&VEL>.1&&!calmo)await espera(o.crit||o.verd>2?130:o.x>1?80:45);if(!l.lado&&n>vidaMax(l.c)*.25)navigator.vibrate?.(35);flutua(l,`−${n}`,o.verd?'#d9a8ff':o.x>1?'#ffc93a':'#fff',o.crit||o.verd);await anima(o.crit?620:320,k=>{A.dx=-dirX(l)*(o.crit?.55:.3)*Math.sin(k*Math.PI);if(o.crit)A.dy=.45*Math.sin(k*Math.PI)});A.flash=0;LU.treme=0;if(fim)PRESSA=1;
    if(LU.foco){const F=LU.foco;anima(calmo?1:380,k=>{F.k=1-k;if(k>=1&&LU.foco===F)LU.foco=null})}
    const nm=B.nome(l);if(o.campo)explode(chv(l),'fogo',24,.6);await this.conta2(o.msg?o.msg.replace('#',n).replace('@',nm):o.campo?`O campo em chamas tira ${n} de vida de ${nm}.`:o.fogo?`${nm} perde ${n} de vida pelo fogo.`:o.aperto?`O aperto tira ${n} de vida de ${nm}.`:`${n} de dano ${o.desp?'do Despertar ':o.verd?'verdadeiro ':''}em ${nm}${o.txt?` (${o.txt})`:''}.${o.x>1?' Elemento forte!':o.x<1?' Elemento fraco.':''}${o.bloq?' Bem bloqueado.':''}`)},
  async conta2(t){conta(t);await pausa(430*leitura())},
  async cura(B,l,n){som('cura');if(B.campo[l.lado].includes(l)){explode(chv(l),'mata',30,.7);fichas(B);flutua(l,`+${n}`,'#a8f06a')}await this.conta2(`${BICHOS[l.c.id].n} recupera ${n} de vida.`)},
  async brota(B,l,n){fichas(B);flutua(l,`+${n}`,'#a8f06a');explode(chv(l),'mata',10,.5);await espera(220)},
  async cond(B,l,c){fichas(B);if(l&&c)som(c==='dormindo'?'sono':{casca:1,focado:1,furia:1}[c]?'melhora':'piora',{v:.7});await espera(110)},
  async erra(B,a,b){const A=ator(b),s=-dirX(b);som('erra');await anima(340,k=>{const e=Math.sin(k*Math.PI);A.dx=s*.8*e;A.dy=.35*e})},
  async entra(B,l,i){const a=this._poe(B,l,i);a.esc=.05;conta(l.lado?`${B.op.nome||'O adversário'} chama ${BICHOS[l.c.id].n}!`:`Vai, ${BICHOS[l.c.id].n}!`);som('entra');voz(l.c.id,{d:.22});explode(chv(l),tipo(l),40);await anima(320,k=>{a.esc=.05+.95*k});if(BICHOS[l.c.id].lenda)await this.reluz(l);fichas(B);await pausa(350)},
  async sai(B,l){const A=ator(l);conta(l.lado?`${B.nome(l)} volta para a reserva.`:`Volta, ${BICHOS[l.c.id].n}!`);som('entra',{tom:.8,v:.7});explode(chv(l),tipo(l),24,.8);await anima(260,k=>{A.esc=1-k*.95;A.dy=.5*k});tiraAtor(chv(l))},
  // golpe leve em quem já está no limite: nada a tirar, mas a câmera e a fala precisam seguir
  async semDano(B,l){LU.foco=null;LU.treme=0;await this.diz(`${B.nome(l)} já está no limite. O golpe leve não derruba.`)},
  async cai(B,l){const A=ator(l);voz(l.c.id,{tom:.72,v:.9});som('cai2',{d:.12});await anima(520,k=>{A.dy=-.6*k;A.esc=1-k*.95});tiraAtor(chv(l));if(B.mira===l)B.mira=null;await this.diz(`${B.nome(l)} não consegue mais lutar.`)},
  async combo(B,a,p,cb){som('combo');fichas(B);conta(`${BICHOS[a.c.id].n} e ${BICHOS[p.c.id].n}: ${cb.n}!`);const f=$('#faixa');f.innerHTML=`<b>${cb.n}</b>${TIPOS[tipo(a)].n} + ${TIPOS[tipo(p)].n}. ${cb.txt}`;f.hidden=false;
    explode(chv(a),tipo(a),60,1.1);explode(chv(p),tipo(p),60,1.1);const A=ator(a),R=ator(p);anima(500,k=>{A.dy=R.dy=.5*Math.sin(k*Math.PI)});await pausa(1050);f.hidden=true},
  // a moeda voa girando, suga a criatura, cai no chão e balança enquanto o dado decide
  async encanta(B,l,f){conta(`Você joga um PIX em ${BICHOS[f.c.id].n}!`);const A=ator(f),D=ator(l),M=this.moeda=moeda3d(),q=calmo?.4:1,a={x:D.x,y:1.1,z:D.z},t={x:A.x+A.dx,y:Math.min(2.3,A.alt+.35),z:A.z+A.dz+.25};
    som('tiro_vento');LU.alvo=null;LU.foco={x:A.x,z:A.z,k:0};const F=LU.foco;
    await anima(680*q,k=>{M.position.set(a.x+(t.x-a.x)*k,a.y+(t.y-a.y)*k+1.6*Math.sin(k*Math.PI),a.z+(t.z-a.z)*k);M.rotation.set(0,k*Math.PI*6,0);M.scale.setScalar(.7+.3*k);F.k=k*.75;if(Math.random()<.5)pts.push({x:M.position.x,y:M.position.y,z:M.position.z,vx:0,vy:0,vz:0,g:.0008,s:.09,c:sorteia(CORES.moeda),v:0,m:26})});
    som('pix');navigator.vibrate?.(40);if(!calmo)$('#clarao').animate([{opacity:.75},{opacity:0}],{duration:360});ondaDe(chv(f),'#fff3b8');A.flash=1;carrega3d(chv(f),'moeda',90);
    await anima(620*q,k=>{const e=k*k;A.esc=1-e*.97;A.dy=(t.y-.25)*e;M.rotation.y=k*Math.PI*8;M.scale.setScalar(1+.35*Math.sin(k*Math.PI))});A.flash=0;A.esc=.01;A.dy=-6;
    som('golpe');await anima(520*q,k=>{const b=k<.55?1-(k/.55)**2:.28*Math.sin((k-.55)/.45*Math.PI);M.position.y=.5+(t.y-.5)*Math.max(0,b);M.rotation.y=(1-k)*Math.PI*2;F.k=.75*(1-k)});LU.foco=null;
    // três balanços: seguem por baixo da rolagem do dado
    this.treme=(async()=>{for(let i=0;i<3&&this.moeda===M;i++){som('pixgira');await anima(430*q,k=>{M.rotation.z=.42*Math.sin(k*Math.PI*2)*(1-k*.3);M.position.x=t.x+.12*Math.sin(k*Math.PI*2)});await espera(150*q)}M.rotation.z=0})();await espera(520*q)},
  _tiraMoeda(){const M=this.moeda;this.moeda=null;if(M){M.parent?.remove(M);M.mats.forEach(m=>m.dispose())}LU.foco=null},
  // recusado: a moeda estoura e a criatura volta
  async recusou(B,f){await this.treme;const A=ator(f),M=this.moeda;som('estouro',{v:.7});voz(f.c.id,{d:.2});explode(chv(f),'moeda',70,1.5);for(let i=0;i<40&&M;i++)pts.push({x:M.position.x,y:.5,z:M.position.z,vx:(Math.random()-.5)*.14,vy:.03+Math.random()*.08,vz:(Math.random()-.5)*.14,g:.004,s:.12,c:sorteia(CORES.moeda),v:0,m:36});this._tiraMoeda();A.flash=1;
    await anima(360,k=>{A.dy=.6*Math.sin(k*Math.PI);A.esc=.05+.95*Math.min(1,k*1.3)});A.flash=0;A.dy=0;A.esc=1;fichas(B)},
  async encantou(B,f){await this.treme;const M=this.moeda;som('bom');if(M){for(const m of M.mats)m.emissive.set('#fff0a0');ondaDe(chv(f),'#ffe15c');for(let i=0;i<5;i++)for(let j=0;j<9;j++){const a=i/5*6.28+1.57;pts.push({x:M.position.x,y:.55,z:M.position.z+.2,vx:Math.cos(a)*(.05+j*.004),vy:Math.sin(a)*(.05+j*.004)+.01,vz:.01,g:.0006,s:.13,c:j%2?'#fff8c0':'#f8c820',v:-j*.6,m:40})}
      await anima(300,k=>{for(const m of M.mats)m.emissiveIntensity=.8*(1-k);M.scale.setScalar(1+.25*Math.sin(k*Math.PI))});await espera(250);som('captura');const x=M.position.x,z=M.position.z;await anima(720,k=>{M.position.set(x*(1-k),.5+1.7*k,z+(3.2-z)*k*k);M.rotation.y=k*Math.PI*4;M.scale.setScalar(k>.8?1-(k-.8)*4.9:1+.5*k)})}
    this._tiraMoeda();tiraAtor(chv(f));if(B.mira===f)B.mira=null;await this.diz(`PIX aceito! ${BICHOS[f.c.id].n} foi capturado.`)},
  async atualiza(B){fichas(B)},
  // antes de fundir: 4 golpes entre todos os que os dois sabem. Lembra a última escolha de cada par
  async golpesFusao(B,l,p,volta){const a=l.c,b=p.c,tds=golpesFusao(a,b),ch=a.id+'+'+b.id,id=criaFusao(a.id,b.id),mel=melhoresFusao(tds),lem=S?.fg?.[ch];let sel=[...(serveFusao(lem,tds)?lem:mel)];if(window.prontaFusao)await prontaFusao(id);const c=corpoFusao(a,b,sel),alvo=B.mira||B.vivos(1)[0],t=alvo?tipo(alvo):null,da=tds.filter(k=>sabe(a).includes(k)||a.g.includes(k)),db=tds.filter(k=>!da.includes(k));
    const L=lutador(c,0),bt=k=>{const g=GOLPES[k],{t:tx,fo}=cartaGolpe(L,g,g.d&&!g.v&&t?efic(g.t,t):1),on=sel.includes(k);return`<button data-i="${tds.indexOf(k)}" class="${g.v?'gv ':''}gf${on?' on':''}" style="background:${TIPOS[g.t].c}" aria-pressed="${on}"><b>${g.n}${on?`<span>${fo}<u>✓</u></span>`:fo}</b>${tx}</button>`};
    const r=await new Promise(ok=>{const pinta=(rol=0,msg='')=>{const at=sel.some(k=>GOLPES[k].d&&!GOLPES[k].r),igual=mel.every(k=>sel.includes(k))&&sel.length===mel.length;
      folha.innerHTML=cabec(BICHOS[id].n,volta?'<button id="cx">Voltar</button>':'')+`<div class="corpo"><div class="fusg"><img src="${sprite(id).url}" alt=""><p>Escolha <b>4 golpes</b> entre todos os que os dois sabem. Os mais fortes vêm primeiro.<br><b>${sel.length} de 4</b></p></div>${igual?'':'<button class="bt s" id="mel" style="width:100%;margin-bottom:6px">Pegar os 4 mais fortes</button>'}<h3>${BICHOS[a.id].n}</h3><div class="gp">${da.map(bt).join('')}</div>${db.length?`<h3>${BICHOS[b.id].n}</h3><div class="gp">${db.map(bt).join('')}</div>`:''}</div><div class="gpe">${msg?`<p>${msg}</p>`:!at?'<p>Leve pelo menos um ataque que não recarrega.</p>':''}<button class="bt" id="ok" data-v="fundir" ${at?'':'disabled'}>Fundir com ${sel.length===1?'este golpe':'estes golpes'}</button></div>`;folha.hidden=false;const k=folha.querySelector('.corpo');k.scrollTop=rol;
      folha.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{som('toque');const g=tds[+e.dataset.i];if(sel.includes(g))sel=sel.filter(q=>q!==g);else if(sel.length<4)sel.push(g);else return pinta(k.scrollTop,'Já são 4. Tire um antes de pôr outro.');pinta(k.scrollTop)});
      if($('#mel'))$('#mel').onclick=()=>{som('toque');sel=[...mel];pinta(k.scrollTop)};if($('#cx'))$('#cx').onclick=()=>{som('toque');ok(null)};$('#ok').onclick=()=>{som('bom');ok(sel)}};pinta()});
    folha.hidden=true;folha.innerHTML='';if(r&&S){S.fg||={};delete S.fg[ch];S.fg[ch]=[...r];const ks=Object.keys(S.fg);while(ks.length>40)delete S.fg[ks.shift()];salva()}return r},
  async escolhe(B,l){
    let ins=false,leve=!!B.leve;const T=this,fs=()=>B.vivos(1);if(!fs().includes(B.mira))B.mira=fs()[0];
    const r=await new Promise(ok=>{
      let tela=null;
      const mira=()=>{LU.alvo=chv(B.mira);fichas(B)};
      B.miraEm=f=>{if(!f||f.c.hp<=0)return;B.mira=f;som('toque');mira();tela()};
      const vai=x=>{som('toque');ok(x)};B.trocaPor=q=>{if(B.podeTrocar(l))vai({t:'troca',l:q})};
      const principal=()=>{tela=principal;const f=B.mira,p=B.par(l),cb=p&&comboDe(tipo(l),tipo(p)),rs=B.reserva(0);mira();
        const pode=B.podeCombo(l),af=p?B.afin(l,p):null,ch=af&&chancesCombo(af.t),cx=p?Math.max(efic(tipo(l),tipo(f)),efic(tipo(p),tipo(f))):1;
        let semDesp=0;const fz=B.podeFundir(l),dz=temDesp(l.c),pd=dz&&B.podeDesp(l),bd=dz?`<button class="cb bdsp${pd?' on':''}" data-a="desp" style="--pc:${CENAS.CG[tipo(l)][0]};--pe:${CENAS.CG[tipo(l)][2]}" ${pd?'':'disabled'}><img src="${CENAS.imgPedra(tipo(l),l.c.pd)}" alt=""><span><b>Despertar</b>${pd?l.fus?'2 seguidos: cabeça e corpo':B.vivos(1).length>1?'Atinge os 2 rivais':'Dano em dobro':(l.cg||0)<cheio(l)?`Carga ${l.cg||0} de ${cheio(l)}`:'Alvo fora de alcance'}</span></button>`:'';
        cmd.innerHTML=pips(B.insp[0],btIns(B.insp[0],ins))+`<div class="gp">${golpesDaVez(l).map(k=>{const g=GOLPES[k],{t,fo}=cartaGolpe(l,g,g.d&&!g.v?efic(g.t,tipo(f)):1);
          return `<button data-k="${k}" ${g.v?'class="gv"':''} style="background:${TIPOS[g.t].c}" ${l.rec[k]?'disabled':''}><b>${g.n}${fo}</b>${l.rec[k]===2?`Carregando: libera na ${LIBERA}ª rodada`:l.rec[k]?'Recarregando (5 ou 6 no d6)':t}</button>`}).join('')}</div>
        ${(()=>{const sm=B.op.tam===2&&B.par(l)&&!B.par(l).mecha?B.par(l):null,mc=B.podeMecha(l),vd=B.podeVideo(l),junta=(fz||mc||vd)&&dz&&B.op.tam===1,n=[fz,mc,vd,junta].filter(Boolean).length,b=[junta?bd:'',fz?`<button class="cb bfus" data-a="fus"><b>FUSÃO</b><span>${n>1?'3 turnos':sm?`${nomeC(l.c.id)} + ${nomeC(sm.c.id)} = <b>${nomeFusao(BICHOS[l.c.id].n,BICHOS[sm.c.id].n)}</b>`:'Junte dois monstros por 3 turnos'}</span></button>`:'',mc?`<button class="cb bmec" data-a="mecha"><b>MECHA</b><span>${n>1?'3 turnos':'O Curumim entra no robô por 3 turnos'}</span></button>`:'',vd?`<button class="cb bvid" data-a="video"><b>VÍDEO</b><span>${n>1?'da reserva':'Alguém da reserva ataca, sem gastar a vez'}</span></button>`:''].join('');if(junta)semDesp=1;return n>1?`<div class="trio">${b}</div>`:b})()}${dz?'<div class="duo">':''}${semDesp?'':bd}${B.op.tam===2?`<button class="cb" data-a="combo" ${pode?'':'disabled'}>${cb?`<b>${dz?'':'Ataque duplo: '}${cb.n}</b><br>${pode?dz?`Ataque duplo (${maisMenos(af.t)})${cx>1?', forte':''}`:`${dicaAf(af.t)[0].toUpperCase()+dicaAf(af.t).slice(1)} (${maisMenos(af.t)})${cx>1?', forte':''}. Desanda ${ch[0]}%, perfeito ${ch[3]}%`:!B.comboPronto(0)?dz?'Ataque duplo descansando':'Descansando: volta na próxima rodada':'O parceiro já agiu nesta rodada'}`:'Ataque duplo: precisa de um parceiro em campo'}</button>`:''}${B.op.selvagem&&!B.op.treino?`<button class="cb lv${leve?' on':''}" id="lev"><b>Golpe leve: ${leve?'ligado':'desligado'}</b><br>${dz?'Metade do dano, nunca derruba':'Metade do dano e nunca derruba. Bom para capturar'}</button>`:''}${dz?'</div>':''}
        <div class="ac"><button data-a="troca" ${rs.length&&B.podeTrocar(l)?'':'disabled'}>Trocar</button><button data-a="item">Mochila</button><button data-a="enc" class="${B.op.selvagem&&!B.op.treino&&daPix(f)&&B.op.mochila?.pix>0?'pixon':''}" ${B.op.selvagem&&!B.op.treino?'':'disabled'}>PIX${B.op.selvagem&&!B.op.treino?` ×${B.op.mochila.pix}`:''}</button><button data-a="fuga" ${B.op.selvagem||B.op.treino||B.op.coop?'':'disabled'}>${B.op.coop?'Sair':'Fugir'}</button></div>`;
        $('#iv').onclick=()=>{ins=!ins;som('toque');principal()};if($('#lev'))$('#lev').onclick=()=>{leve=B.leve=!leve;som('toque');principal()};
        cmd.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>vai({t:'golpe',k:e.dataset.k,alvo:B.mira,insp:ins&&!!GOLPES[e.dataset.k].d,leve}));
        cmd.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>({desp:()=>vai({t:'despertar',leve}),fus:telaFus,video:telaVideo,mecha:()=>vai({t:'mecha'}),combo:()=>vai({t:'combo',alvo:B.mira,insp:ins}),troca:telaTroca,item:telaItem,enc:telaEnc,fuga:()=>B.op.coop?telaSair():vai({t:'fuga'})})[e.dataset.a]())};
      const lista=(tit,itens,f)=>{cmd.innerHTML=`<div class="tit"><b>${tit}</b><button id="vt">Voltar</button></div><div class="op">${itens.join('')}</div>`;$('#vt').onclick=()=>{som('toque');principal()};cmd.querySelectorAll('.op button').forEach(e=>e.onclick=()=>{som('toque');f(e.dataset.v)})};
      const telaTroca=()=>{som('toque');tela=telaTroca;const rs=B.reserva(0);lista(`Trocar ${BICHOS[l.c.id].n} por (gasta a vez)`,rs.map(linhaL),i=>ok({t:'troca',l:rs[+i]}))};
      const pedeGolpes=async p=>{som('toque');const g=await T.golpesFusao(B,l,p,true);if(g)ok({t:'fusao',p,g});else principal()};
      const telaFus=()=>{const ps=B.parFusao(l);if(ps.length===1)return pedeGolpes(ps[0]);som('toque');tela=telaFus;lista(`${nomeC(l.c.id)} funde com quem?`,ps.map((q,i)=>`<button data-v="${i}"><img src="${sprite(q.c.id).url}" alt=""><span><b>${nomeC(q.c.id)}</b>vira ${nomeFusao(BICHOS[l.c.id].n,BICHOS[q.c.id].n)}</span></button>`),i=>pedeGolpes(ps[+i]));if(window.prontaFusao)ps.forEach(async(q,i)=>{const id=criaFusao(l.c.id,q.c.id);await prontaFusao(id);const m=cmd.querySelector(`.op [data-v="${i}"] img`);if(m&&tela===telaFus)m.src=sprite(id).url})};
      const telaVideo=()=>{som('toque');tela=telaVideo;const rs=B.reserva(0);lista('Chamar quem por vídeo?',rs.map(linhaL),i=>ok({t:'video',l:rs[+i],alvo:B.mira}))};
      const telaSair=()=>{som('toque');tela=telaSair;lista('Encerrar a batalha?',['<p style="font-size:18px">A batalha acaba para os dois, sem prêmio. Vocês voltam para a sala.</p>','<button data-v="1"><b>Encerrar para os dois</b></button>'],()=>ok({t:'fuga'}))};
      const telaItem=()=>{som('toque');tela=telaItem;const m=B.op.mochila||{},it=Object.keys(ITENS).filter(k=>m[k]>0&&k!=='pix');lista('Mochila',it.length?it.map(k=>`<button data-v="${k}"><span><b>${ITENS[k].n} ×${m[k]}</b>${ITENS[k].txt}</span></button>`):['<p>A mochila está vazia. Passe na venda antes da próxima luta.</p>'],k=>{
        const al=B.times[0].filter(q=>k==='rapadura'?querRapadura(B,q):k==='guarana'?q.c.hp>0&&B.campo[0].includes(q):q.c.hp>0&&q.c.hp<vidaMax(q.c));lista(`${ITENS[k].n} em quem?`,al.length?al.map(linhaL):['<p>Ninguém precisa disso agora.</p>'],i=>ok({t:'item',k,l:al[+i]}))})};
      const telaEnc=()=>{som('toque');tela=telaEnc;const f=B.mira,q=B.op.mochila.pix,n=BICHOS[f.c.id].n;
        if(!daPix(f)){const mx=Math.ceil(vidaMax(f.c)*limPix(f))-1;return lista(`Capturar ${n}`,[`<p style="font-size:18px">Ainda está forte demais: tem <b>${f.c.hp}</b> de vida, e o PIX só funciona com <b>${mx}</b> ou menos (abaixo de ${limPix(f)*100}%). Ligue o golpe leve para enfraquecer sem derrubar.</p>`],()=>{})}
        if(q<1)return lista(`Capturar ${n}`,['<p style="font-size:18px">Seu PIX acabou. Compre mais na venda.</p>'],()=>{});
        const cd=cdPix(f),m=prof(l.c.lv);lista(`Capturar ${n}`,[`<p style="font-size:18px">Role d20 + ${m} contra <b>${cd}</b>: <b>${Math.round(pMin(cd-m,ins?1:0)*100)}%</b> de chance${ins?', com vantagem':''}. Quanto menos vida, maior a chance. Condições também ajudam.</p>`,`<button data-v="1"><b>Fazer o PIX (${q} na mochila)</b></button>`],()=>ok({t:'pix',alvo:f,insp:ins}))};
      principal();dicasVez(B,l)});
    B.miraEm=B.trocaPor=null;LU.alvo=null;mostraFalas();return r},
  reserva(B,rs){return new Promise(r=>{cmd.innerHTML=`<div class="tit"><b>Quem entra agora?</b></div><div class="op">${rs.map(linhaL).join('')}</div>`;cmd.querySelectorAll('.op button').forEach(e=>e.onclick=()=>{som('toque');r(+e.dataset.v)})})}
};
const maisMenos=n=>n<0?`−${-n}`:`+${n}`;
const dicaAf=t=>t>=3?'combinam bem':t>=1?'arriscado':'não combinam';
const linhaL=(l,i)=>`<button data-v="${i}"><img src="${sprite(l.c.id).url}" alt=""><span><b>${BICHOS[l.c.id].n}</b>nv ${l.c.lv}, ${l.c.hp}/${vidaMax(l.c)} de vida ${tag(tipo(l))}</span></button>`;
let BAT=null;
cv.addEventListener('pointerdown',e=>{if(modo!=='luta')return;pulaFala?.();if(!BAT?.miraEm)return;const k=atorEm(e),l=k&&BAT.campo[1].find(f=>f&&chv(f)===k);if(l)BAT.miraEm(l)});
function flutua(l,t,cor,g){const e=document.createElement('div'),c=naTela(chv(l),.8);e.textContent=t;e.className='fl';e.style.cssText=`left:${c.x}%;top:${c.y}%;font-size:${g?52:38}px;color:${cor}`;palco.append(e);e.animate([{transform:'translate(-50%,-50%) scale(.6)'},{transform:'translate(-50%,-110%) scale(1.1)',offset:.25},{transform:'translate(-50%,-170%)',opacity:0}],{duration:900*VEL+200}).onfinish=()=>e.remove()}
