// Tela: canvas, dados, painel de comandos e animações da batalha.
const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d'),palco=$('#palco'),cmd=$('#cmd'),pad=$('#pad');
let W=180,H=200,modo='capa',VEL=1;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera=ms=>new Promise(r=>setTimeout(r,ms*VEL));
const hexa=(h,a)=>`rgba(${hex(h).join()},${a})`;
const tag=t=>`<span class="tg" style="background:${TIPOS[t].c}">${TIPOS[t].n}</span>`;
function mede(){const r=palco.getBoundingClientRect();if(!r.width)return;
  const e=modo==='luta'?(r.height>=385?3:2):Math.max(2,Math.round(r.width/190));
  W=Math.ceil(r.width/e);H=Math.ceil(r.height/e);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cx.imageSmoothingEnabled=false;CENA.fundo=null}
addEventListener('resize',mede);
function troca(m){modo=m;pad.hidden=m==='luta';cmd.hidden=m!=='luta';for(const i of['#hudF','#hudM','#intento','#faixa','#dado','#lugar'])$(i).hidden=true;mede()}

/* ---------- animação ---------- */
const ANIMS=new Set();
const anima=(ms,f)=>new Promise(r=>{ms*=VEL;ANIMS.add({t0:null,ms,f,r})});
function animacoes(t){for(const a of ANIMS){a.t0??=t;const k=Math.min(1,(t-a.t0)/a.ms);a.f(k);if(k>=1){ANIMS.delete(a);a.r()}}}
const ator=()=>({dx:0,dy:0,flash:0,vis:1,esc:1,id:null});
const CENA={fundo:null,bioma:'mata',eu:ator(),foe:ator(),par:null,pts:[],treme:0,clarao:null};

function pintaFundo(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const P={mata:['#0f2b3a','#1c5a5a','#5fae7a','#1a4a45','#123834','#4f8f4a','#3d7840'],noite:['#120c2a','#3a1d4a','#a83f4a','#2a1740','#1c1030','#5a3a52','#472c44']}[CENA.bioma];
  const hz=Math.round(H*.4);
  const cs=[P[0],P[1],P[2]].map(hex);for(let y=0;y<hz;y++){const t=y/hz*2,i=Math.min(1,t|0);for(let x=0;x<W;x+=2){const d=(((x>>1)+y)&1)*.1;const k=Math.round((t-i+d)*5)/5;g.fillStyle=`rgb(${mix(cs[i],cs[i+1],Math.min(1,k))})`;g.fillRect(x,y,2,1)}}
  g.fillStyle=CENA.bioma==='noite'?'#ff9d6a':'#ffe9a8';g.beginPath();g.arc(W*.3|0,hz*.62|0,11,0,7);g.fill();
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(const[cor,b,h]of[[P[3],hz-10,20],[P[4],hz+2,26]]){g.fillStyle=cor;for(let x=-6;x<W+8;x+=8+r()*6){const q=h*(.6+r()*.6);g.beginPath();g.arc(x,b-q*.5,7+r()*5,0,7);g.fill();g.fillRect(x-2,b-q*.5,4,q)}g.fillRect(0,b,W,hz-b+6)}
  g.fillStyle=P[5];g.fillRect(0,hz,W,H-hz);
  for(let i=0;i<W*H/60;i++){const y=hz+r()*(H-hz),x=r()*W;g.fillStyle=r()<.6?P[6]:'#ffffff14';g.fillRect(x|0,y|0,2+((y-hz)/30|0),1)}
  for(const a of[pos('foe'),pos('eu')]){g.fillStyle='#00000030';el(g,a.x+32,a.y+60,34,8);g.fillStyle=CENA.bioma==='noite'?'#7a5068':'#79b35a';el(g,a.x+32,a.y+58,33,8);g.fillStyle=CENA.bioma==='noite'?'#8d6078':'#93c96a';el(g,a.x+32,a.y+57,30,6)}
  return c}
function el(g,x,y,rx,ry){for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-j*j/(ry*ry+.5)));g.fillRect(Math.round(x-w),Math.round(y+j),w*2,1)}}
const pos=q=>q==='foe'?{x:W-68,y:Math.round(H*.4)-34}:{x:4,y:Math.min(H-68,Math.round(H*.4)+Math.round((H*.6-62)*.55))};
function desenhaAtor(a,q,t){
  if(!a?.id||a.vis<=0)return;const p=pos(q),s=sprite(a.id),bal=calmo?0:Math.round(Math.sin(t/420+(q==='foe'?1:0))*1);
  const im=a.flash>0&&((t/45|0)&1)?s.white:s.img;cx.save();cx.globalAlpha=a.vis;cx.translate(Math.round(p.x+32+a.dx),Math.round(p.y+62+a.dy));
  cx.scale((q==='foe'?1:-1)*a.esc,a.esc*(1+bal*.012));cx.drawImage(im,-32,-62);cx.restore()}
function luta(t){
  CENA.fundo||=pintaFundo();cx.save();if(CENA.treme>0&&!calmo)cx.translate((Math.random()*2-1)*CENA.treme|0,(Math.random()*2-1)*CENA.treme|0);
  cx.drawImage(CENA.fundo,0,0);desenhaAtor(CENA.foe,'foe',t);if(CENA.par)desenhaAtor(CENA.par,CENA.par.q,t);desenhaAtor(CENA.eu,'eu',t);
  CENA.pts=CENA.pts.filter(p=>{p.v++;if(p.v<0)return true;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;const s=Math.max(1,Math.round(p.s*(1-p.v/p.m)));cx.fillStyle=p.c;cx.fillRect(p.x-s/2|0,p.y-s/2|0,s,s);return p.v<p.m});
  if(CENA.clarao){cx.fillStyle=CENA.clarao;cx.fillRect(-9,-9,W+18,H+18)}cx.restore()}

const CORES={fogo:['#ff6a1f','#ffc93a','#fff3b8'],agua:['#2c7fd1','#7fd0ff','#ffffff'],mata:['#358f45','#8ede5a','#f7e463'],terra:['#a4683a','#dcae7e','#5c3b2c'],vento:['#b9ecef','#ffffff','#6fc3cf'],assombro:['#7650b5','#c79bff','#37e6c4'],fera:['#fff','#ffc93a','#ddd']};
const cen=q=>{const p=pos(q);return{x:p.x+32,y:p.y+34}};
function explode(q,t,n,f=1){const c=cen(q);for(let i=0;i<n;i++){const a=Math.random()*7,v=(.5+Math.random()*2)*f;CENA.pts.push({x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:t==='fogo'||t==='assombro'?-.04:.05,s:3+Math.random()*4*f,c:CORES[t][i%3],v:0,m:22+Math.random()*18})}}
async function projetil(de,para,t,forte){const a=cen(de),b=cen(para),n=forte?70:32,T=22;for(let i=0;i<n;i++){const w=t==='vento'?18:t==='terra'?9:12,ox=(Math.random()-.5)*w,oy=(Math.random()-.5)*w,g=t==='terra'?.14:0;
  CENA.pts.push({x:a.x+ox,y:a.y+oy,vx:(b.x-a.x)/T,vy:(b.y-a.y)/T-g*T/2,g,s:2+Math.random()*(forte?6:4),c:CORES[t][i%3],v:-(i/n*14|0),m:T+3})}await espera(430)}

/* ---------- painel ---------- */
const FALAS=[];
let pulaFala=null;
cmd.addEventListener('click',e=>{if(!e.target.closest('button'))pulaFala?.()});palco.addEventListener('click',()=>pulaFala?.());
const pausa=ms=>new Promise(r=>{const t=setTimeout(fim,ms*VEL);function fim(){clearTimeout(t);pulaFala=null;r()}pulaFala=fim});
function mostraFalas(){cmd.innerHTML='<div class="op" style="align-content:end" id="fl"></div>';FALAS.slice(-4).forEach((f,i,a)=>{const p=document.createElement('p');p.textContent=f;p.style.cssText=i===a.length-1?'font-size:22px;line-height:1.25':'opacity:.5;font-size:17px';$('#fl').append(p)})}
// Mostra opções no painel e espera o toque
const pede=(html,liga)=>new Promise(r=>{cmd.innerHTML=html;liga(v=>{som('toque');r(v)})});
const pips=(n,x='')=>`<div class="insp"><span>Inspiração</span>${[0,1,2].map(i=>`<i class="p${i<n?' on':''}"></i>`).join('')}${x}</div>`;

const d20svg=(n,cor)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3 92 27v46L50 97 8 73V27z" fill="${cor}" stroke="#1b1026" stroke-width="5" stroke-linejoin="round"/><path d="M50 24 78 70H22z" fill="#ffffff2e" stroke="#1b1026" stroke-width="2.5"/><path d="M50 3v21M92 27 50 24 8 27M92 27 78 70 92 73M8 27l14 43L8 73M22 70l28 27 28-27" fill="none" stroke="#1b1026" stroke-width="2.5"/><text x="50" y="64" font-size="31" font-weight="700" text-anchor="middle" fill="#fff" stroke="#1b1026" stroke-width="5" paint-order="stroke">${n}</text></svg>`;

function hud(B,l){
  const h=$(l.lado?'#hudF':'#hudM'),b=BICHOS[l.c.id],mx=vidaMax(l.c),p=l.c.hp/mx;h.hidden=false;
  const cs=Object.keys(l.cond).map(k=>`<span class="tg" style="background:${COND[k].c}">${COND[k].n}</span>`).join('');
  h.innerHTML=`<div class="l"><b>${b.n}</b><span>nv ${l.c.lv}</span></div><div class="vida"><i class="${p<.25?'p':p<.5?'m':''}" style="width:${p*100}%"></i></div>
  <div class="l"><span>${l.c.hp}/${mx}</span>${tag(b.t)}</div>${l.lado||B.op.treino?'':`<div class="xp" style="margin-top:4px"><i style="width:${l.c.xp/xpPara(l.c.lv)*100}%"></i></div>`}
  <div class="tags">${cs}</div>`}
function intento(B){const i=$('#intento');if(!B.plano){i.hidden=true;return}i.hidden=false;
  if(B.plano==='combo'){const p=B.parceiros(B.foe)[0];i.innerHTML=`Prepara<b style="color:var(--ipe)">Combo!</b>${p?comboDe(tipo(B.foe),tipo(p)).n:''}`;return}
  const g=GOLPES[B.plano];i.innerHTML=`Prepara<b>${g.n}</b>${g.d?`${tag(g.t)} ${dados(B.foe,g).join('d')}`:'<span class="tg" style="background:#5a7fa0">Apoio</span>'}`}

const lad=l=>l.lado?'foe':'eu';
const TELA={
  async comeca(B){FALAS.length=0;troca('luta');$('#capa').hidden=true;CENA.pts=[];CENA.par=null;CENA.eu=Object.assign(ator(),{id:B.eu.c.id,dx:-120});CENA.foe=Object.assign(ator(),{id:B.foe.c.id,dx:120});
    const n=BICHOS[B.foe.c.id].n;FALAS.push(B.op.selvagem?`${n} selvagem apareceu!`:B.op.nome?`${B.op.nome} chama ${n}!`:`${n} apareceu!`);mostraFalas();
    await anima(550,k=>{const e=1-(1-k)**3;CENA.eu.dx=-120*(1-e);CENA.foe.dx=120*(1-e)});hud(B,B.eu);hud(B,B.foe);await pausa(500)},
  async inic(B,a,b){await this.diz(`Iniciativa: você ${a}, adversário ${b}. ${B.primeiro?'Você age primeiro.':'Ele age primeiro.'}`,B)},
  async diz(t,B){FALAS.push(t);mostraFalas();await pausa(Math.max(750,t.length*24))},
  async insp(B,l,m){if(!l&&m){som('bom');FALAS.push(`${m}! +1 Inspiração`);mostraFalas();await pausa(450)}},
  async rola(B,o){
    const d=$('#dado'),q=BICHOS[o.l.c.id].n,cor=TIPOS[tipo(o.l)].c,dois=o.r.s!==0;d.hidden=false;
    const cab=`<div class="rot">${o.rot} de <b>${q}</b>${o.r.s>0?' com vantagem':o.r.s<0?' com desvantagem':''}</div>`;
    const N=calmo?1:9;for(let i=0;i<N;i++){d.innerHTML=cab+`<div class="ds">${d20svg(rola(20),cor)}${dois?d20svg(rola(20),cor):''}</div><div class="cta">&nbsp;</div><div class="res"></div>`;som('dado');await espera(30+i*9)}
    const usa1=o.r.a===o.r.v,ds=dois?`<div class="${usa1?'':'des'}">${d20svg(o.r.a,cor)}</div><div class="${usa1?'des':''}">${d20svg(o.r.b,cor)}</div>`:d20svg(o.r.a,cor);som('cai');
    const conta=`${o.r.v} + ${o.m}${o.ex?` + ${o.ex} <small>(d${o.exd})</small>`:''} = ${o.tot}${o.alvo!=null?` contra ${o.alvo}`:''}`;
    let r,c;if(o.alvo==null){r=o.crit?'20 natural! Crítico':o.falha?'1 natural!':`Ataque ${o.tot}`;c=o.crit?'c':o.falha?'n':''}
    else{r=o.crit?'20 natural!':o.ok?{Esquiva:'Esquivou!',Bloqueio:'Bloqueou!',Encanto:'Encantou!',Fuga:'Escapou!'}[o.rot]:{Esquiva:'Não esquivou',Bloqueio:'Bloqueio parcial',Encanto:'Resistiu',Fuga:'Não escapou'}[o.rot];c=o.crit?'c':o.ok?'s':'n'}
    d.innerHTML=cab+`<div class="ds">${ds}</div><div class="cta">${conta.replace('+ -','− ')}</div><div class="res ${c}">${r}</div>`;
    if(o.crit){som('critico');navigator.vibrate?.(60)}else som(c==='n'?'ruim':'bom');
    await pausa(o.alvo==null?800:950);d.hidden=true},
  async defende(B,o){
    const f=this,{b,tot}=o;let ins=false;$('#intento').hidden=true;
    const bt=()=>{const nE=Math.max(2,Math.min(20,tot-bEsq(b))),nB=Math.max(2,Math.min(20,tot-bBlo(b))),x=b.c.dd?` + 1d${dadoDef(b.c)}`:'';
      const pc=(n,s)=>{let p=0,q=dadoDef(b.c)||1;for(let i=1;i<=q;i++)p+=pMin(n-(q>1?i:0),s)/q;return Math.round(p*100)};
      return `<div class="tit"><span>Ataque <b>${tot}</b>! Como se defender?</span></div>
      <div class="def"><button class="es" data-m="esq" ${o.soBloq?'disabled':''}><b>Esquivar</b>${o.soBloq?`${o.crit?'Crítico':'Combo'}: não dá para esquivar`:`d20 ${sinal(bEsq(b))}${x}, chance de ${pc(tot-bEsq(b),sEsq(b,ins))}%.<br>Passou: dano zero.<br>Falhou: dano inteiro.`}</button>
      <button class="bl" data-m="blo"><b>Bloquear</b>d20 ${sinal(bBlo(b))}${x}, chance de ${pc(tot-bBlo(b),ins?1:0)}%.<br>Passou: 1/3 do dano.<br>Falhou: 3/4 do dano.</button></div>
      ${pips(B.insp[0],`<button id="iv" class="${ins?'on':''}" ${B.insp[0]<1?'disabled':''}>${ins?'Com vantagem':'Rolar com vantagem'}</button>`)}`};
    const r=await new Promise(res=>{const p=()=>{cmd.innerHTML=bt();$('#iv').onclick=()=>{ins=!ins;som('toque');p()};cmd.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{som('toque');res({m:e.dataset.m,insp:ins})})};p()});
    mostraFalas();return r},
  async efeito(B,a,b,g,forte,par){
    const A=CENA[lad(a)],s=a.lado?-1:1;
    if(a===b){explode(lad(a),g.t==='fera'?'vento':g.t,24,.8);som('cura');return anima(300,k=>{A.dy=-6*Math.sin(k*Math.PI)})}
    som(forte?'forte':'golpe');
    if(g.t==='fera'){await anima(260,k=>{const e=Math.sin(k*Math.PI);A.dx=s*34*e;A.dy=-s*30*e});explode(lad(b),'fera',18)}
    else{const w=[projetil(lad(a),lad(b),g.t,forte),anima(260,k=>{A.dx=s*9*Math.sin(k*Math.PI)})];if(par)w.push(projetil(lad(a),lad(b),tipo(par),true));await Promise.all(w);explode(lad(b),g.t,forte?60:26,forte?1.5:1);if(par)explode(lad(b),tipo(par),60,1.7)}
    A.dx=A.dy=0},
  async dano(B,l,n,o){const A=CENA[lad(l)];hud(B,l);if(o.fogo){explode(lad(l),'fogo',14,.6);som('golpe')}
    A.flash=1;CENA.treme=o.crit?5:o.x>1?3:1.5;if(!l.lado&&n>vidaMax(l.c)*.25)navigator.vibrate?.(35);
    flutua(l,`−${n}`,o.x>1?'#ffc93a':'#fff',o.crit);await espera(330);A.flash=0;CENA.treme=0;
    const nm=BICHOS[l.c.id].n;
    await this.diz(o.fogo?`${nm} perde ${n} de vida pelo fogo.`:`${n} de dano em ${nm}${o.txt?` (${o.txt})`:''}.${o.x>1?' Elemento forte!':o.x<1?' Elemento fraco.':''}${o.bloq?' Bem bloqueado.':''}`,B)},
  async cura(B,l,n){if(l!==B.eu&&l!==B.foe){FALAS.push(`${BICHOS[l.c.id].n} recupera ${n} de vida.`);mostraFalas();return pausa(600)}som('cura');explode(lad(l),'mata',20,.7);hud(B,l);flutua(l,`+${n}`,'#8ede5a');await this.diz(`${BICHOS[l.c.id].n} recupera ${n} de vida.`,B)},
  async cond(B,l,c){hud(B,l);await espera(120)},
  async erra(B,a,b){const A=CENA[lad(b)],s=b.lado?1:-1;som('erra');await anima(300,k=>{A.dx=s*16*Math.sin(k*Math.PI)});A.dx=0},
  async entra(B,l){const q=lad(l),A=CENA[q]=Object.assign(ator(),{id:l.c.id,esc:.1});const n=BICHOS[l.c.id].n;FALAS.push(l.lado?`${B.op.nome||'O adversário'} chama ${n}!`:`Vai, ${n}!`);mostraFalas();som('flauta');explode(q,tipo(l),30);await anima(300,k=>{A.esc=.1+.9*k});hud(B,l);await pausa(400)},
  async cai(B,l){const A=CENA[lad(l)];som('cai2');await anima(500,k=>{A.dy=30*k;A.vis=1-k});A.id=null;await this.diz(`${BICHOS[l.c.id].n} não consegue mais lutar.`,B)},
  async combo(B,a,p,cb){
    const q=lad(a),s=a.lado?1:-1;som('combo');FALAS.push(`${BICHOS[a.c.id].n} e ${BICHOS[p.c.id].n}: ${cb.n}!`);mostraFalas();
    CENA.par=Object.assign(ator(),{id:p.c.id,q,dx:s*90,dy:a.lado?-12:-30});const f=$('#faixa');f.innerHTML=`<b>${cb.n}</b>${TIPOS[tipo(a)].n} + ${TIPOS[tipo(p)].n}. ${cb.txt}`;f.hidden=false;
    const P=CENA.par;await anima(350,k=>{P.dx=s*(90-76*k)});explode(q,tipo(a),30,1.2);explode(q,tipo(p),30,1.2);await pausa(1000);f.hidden=true;
    setTimeout(()=>{anima(350,k=>{P.dx=s*(14+94*k)}).then(()=>{if(CENA.par===P)CENA.par=null})},1300*VEL)},
  async encanta(B){FALAS.push(`Você toca a flauta para ${BICHOS[B.foe.c.id].n}...`);mostraFalas();som('flauta');for(let i=0;i<3;i++){explode('foe','assombro',10,.6);explode('foe','vento',8,.5);await anima(280,k=>{CENA.foe.dx=4*Math.sin(k*Math.PI*2)})}},
  async encantou(B){som('nivel');explode('foe','vento',50,1.4);await anima(600,k=>{CENA.foe.esc=1-k*.9;CENA.foe.dx=-60*k;CENA.foe.dy=50*k});CENA.foe.id=null;await this.diz(`${BICHOS[B.foe.c.id].n} gostou da música e vai com você!`,B)},
  async atualiza(B){hud(B,B.eu);hud(B,B.foe)},
  async escolhe(B){
    hud(B,B.eu);hud(B,B.foe);intento(B);let ins=false;const T=this;
    const r=await new Promise(ok=>{
      const principal=()=>{
        const a=B.eu,b=B.foe,cb=B.parceiros(a);
        cmd.innerHTML=pips(B.insp[0],`<button id="iv" class="${ins?'on':''}" ${B.insp[0]<1?'disabled':''}>${ins?'Com vantagem':'Rolar com vantagem'}</button>`)+
        `<div class="gp">${a.c.g.map(k=>{const g=GOLPES[k],x=g.d?efic(g.t,tipo(b)):1;let l2=g.txt;if(g.d){const[n,f]=dados(a,g),fx=danoFixo(a);l2=`${n}d${f}+${fx}${g.h?` (acerto ${g.h>0?'+':'−'}${Math.abs(g.h)})`:''} ${x>1?'<b style="display:inline;font-size:16px;color:#ffe27a">Forte!</b>':x<1?'fraco':''}${g.c?'<br>'+COND[g.c].n:g.suga?'<br>Suga vida':''}`}
          return `<button data-k="${k}" style="background:${TIPOS[g.t].c}" ${a.rec[k]?'disabled':''}><b>${g.n}</b>${a.rec[k]?'Recarregando (5 ou 6 no d6)':l2+(g.r&&!g.c&&!g.suga&&g.d?'<br>Recarrega':'')}</button>`}).join('')}</div>
        <div class="ac"><button class="cb" data-a="combo" ${B.insp[0]<CUSTO_COMBO||!cb.length?'disabled':''}>Combo</button><button data-a="troca" ${cb.length?'':'disabled'}>Trocar</button><button data-a="item">Mochila</button><button data-a="enc" ${B.op.selvagem&&!B.op.treino?'':'disabled'}>Encantar</button><button data-a="fuga" ${B.op.selvagem||B.op.treino?'':'disabled'}>Fugir</button></div>`;
        $('#iv').onclick=()=>{ins=!ins;som('toque');principal()};
        cmd.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{som('toque');const g=GOLPES[e.dataset.k];ok({t:'golpe',k:e.dataset.k,insp:ins&&!!g.d})});
        cmd.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{som('toque');({combo:telaCombo,troca:async()=>{const i=await T.troca(B,false);i<0?principal():ok({t:'troca',i})},item:telaItem,enc:telaEnc,fuga:()=>ok({t:'fuga'})})[e.dataset.a]()})};
      const lista=(tit,itens,f)=>{cmd.innerHTML=`<div class="tit"><b>${tit}</b><button id="vt">Voltar</button></div><div class="op">${itens.join('')}</div>`;$('#vt').onclick=()=>{som('toque');principal()};cmd.querySelectorAll('.op button').forEach(e=>e.onclick=()=>{som('toque');f(e.dataset.v)})};
      const telaCombo=()=>lista(`Combo (${CUSTO_COMBO} de Inspiração)`,B.parceiros(B.eu).map(p=>{const c=comboDe(tipo(B.eu),tipo(p)),x=Math.max(efic(tipo(B.eu),tipo(B.foe)),efic(tipo(p),tipo(B.foe)));
        return `<button data-v="${B.meus.indexOf(p)}"><img src="${sprite(p.c.id).url}" alt=""><span><b>${c.n}</b>com ${BICHOS[p.c.id].n}: 1d${8+2*(B.eu.c.da||0)}+${danoFixo(B.eu)} + ${c.d.join('d')}${x>1?', forte':''}${c.alvo?'. '+c.alvo.map(k=>COND[k].n).join(' e '):''}${c.cura?'. Cura a dupla':''}${c.suga?'. Suga vida':''}${c.eu?`. Você fica ${COND[c.eu].n.toLowerCase()}`:''}</span></button>`}),v=>ok({t:'combo',i:+v}));
      const telaItem=()=>{const m=B.op.mochila||{},it=Object.keys(ITENS).filter(k=>m[k]>0);lista('Mochila',it.length?it.map(k=>`<button data-v="${k}"><span><b>${ITENS[k].n} ×${m[k]}</b>${ITENS[k].txt}</span></button>`):['<p>A mochila está vazia. Compre com o Seu Zé.</p>'],k=>{
        const al=B.meus.filter(l=>k==='rapadura'?l.c.hp<=0:k==='guarana'?l===B.eu:l.c.hp>0&&l.c.hp<vidaMax(l.c));
        lista(`${ITENS[k].n} em quem?`,al.length?al.map(l=>`<button data-v="${B.meus.indexOf(l)}"><img src="${sprite(l.c.id).url}" alt=""><span><b>${BICHOS[l.c.id].n}</b>${l.c.hp}/${vidaMax(l.c)} de vida</span></button>`):['<p>Ninguém precisa disso agora.</p>'],i=>ok({t:'item',k,i:+i}))})};
      const telaEnc=()=>{const cd=cdEncantar(B.foe),m=prof(B.eu.c.lv);lista('Encantar',[`<p style="font-size:19px">Role d20 + ${m} contra <b>${cd}</b>, chance de ${Math.round(pMin(cd-m,ins?1:0)*100)}%${ins?' com vantagem':''}. Quanto menos vida e mais condições ele tiver, mais fácil.</p>`,'<button data-v="1"><b>Tocar a flauta</b></button>'],()=>ok({t:'enc',insp:ins}))};
      principal()});
    $('#intento').hidden=true;mostraFalas();return r},
  troca(B,obrig){return pede(`<div class="tit"><b>${obrig?'Quem entra agora?':'Trocar por quem?'}</b>${obrig?'':'<button id="vt">Voltar</button>'}</div><div class="op">${B.parceiros(B.eu).map(l=>`<button data-v="${B.meus.indexOf(l)}"><img src="${sprite(l.c.id).url}" alt=""><span><b>${BICHOS[l.c.id].n}</b>nv ${l.c.lv}, ${l.c.hp}/${vidaMax(l.c)} de vida ${tag(tipo(l))}</span></button>`).join('')}</div>`,
    r=>{if($('#vt'))$('#vt').onclick=()=>r(-1);cmd.querySelectorAll('.op button').forEach(e=>e.onclick=()=>r(+e.dataset.v))})}
};
const sinal=n=>n<0?`− ${-n}`:`+ ${n}`;
function flutua(l,t,cor,g){const e=document.createElement('div'),r=palco.getBoundingClientRect(),c=cen(lad(l));e.textContent=t;e.style.cssText=`position:absolute;z-index:4;left:${c.x/W*100}%;top:${c.y/H*100}%;font-size:${g?46:34}px;font-weight:700;color:${cor};-webkit-text-stroke:6px #1b1026;paint-order:stroke fill;pointer-events:none`;palco.append(e);e.animate([{transform:'translate(-50%,-50%) scale(.6)'},{transform:'translate(-50%,-110%) scale(1.1)',offset:.25},{transform:'translate(-50%,-170%)',opacity:0}],{duration:900*VEL+200}).onfinish=()=>e.remove()}
