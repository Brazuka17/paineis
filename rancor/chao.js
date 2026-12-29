// Itens largados no chão: qualquer um da sala pega passando por cima. Quem decide é o anfitrião.
// CHAO: id -> {id,x,y,z,s:item,t:segundos no chão,q:quem largou,m:desenho}
const CHAO=new Map(),CHAO_MAX=40;let chN=0,chV=0,chR=null;
// material e peça simples somem em 5 minutos. Peça Rara ou melhor e pedra preciosa ficam um dia do jogo. Dormir também conta
const vidaCh=s=>EQ[s.i]?s.r>1?DIA_SEG:300:GEMA[s.i]?DIA_SEG:300;const chTex=new Map();
function poeCh(id,s,x,y,z,q){if(CHAO.has(id))return;const u=icone(s);let t=chTex.get(u);if(!t){t=new THREE.TextureLoader().load(u);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;chTex.set(u,t)}const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));m.scale.setScalar(.62);cena.add(m);CHAO.set(id,{id,x,y,z,s,t:0,q,m})}
function tiraCh(id){const c=CHAO.get(id);if(!c)return null;cena.remove(c.m);c.m.material.dispose();CHAO.delete(id);return c}
const limpaCh=()=>{for(const id of[...CHAO.keys()])tiraCh(id)},limpaIt=s=>limpaS({v:1,sem:1,inv:[s]})?.inv[0]||null;
const guardaCh=()=>[...CHAO.values()].slice(-CHAO_MAX).map(c=>[r2(c.x),r2(c.y),r2(c.z),c.s,Math.round(c.t)]);
function abreCh(l){limpaCh();chR=null;for(const a of Array.isArray(l)?l.slice(0,CHAO_MAX):[]){const s=Array.isArray(a)&&limpaIt(a[3]);if(!s||![a[0],a[1],a[2]].every(Number.isFinite))continue;const id=++chN;poeCh(id,s,a[0],a[1],a[2],-1);CHAO.get(id).t=num(a[4],0,86400)}}
// só no anfitrião, ou sozinho
function criaCh(s,x,y,z,q){if(CHAO.size>=CHAO_MAX)somCh([...CHAO.keys()][0]);const id=++chN;poeCh(id,s,x,y,z,q);if(souH())todos({chp:[id,s,r2(x),r2(y),r2(z),q]});return id}
function somCh(id){tiraCh(id);if(souH())todos({chx:id})}
// larga n unidades do espaço k da mochila, à frente do jogador
function larga1(k,n){const s=S.inv[k];if(!s||J.morto)return false;if(CHAO.size>=CHAO_MAX){avisa('Há itens demais no chão: pegue alguns antes');return false}if(souC()&&!CO.P?.C.vivo){avisa('Sem ligação com a sala: espere voltar para largar itens');return false}if(FN){avisa('Aqui dentro não dá para largar itens');return false}const m=Math.min(n||s.n||1,s.n||1),it={...s,n:m};if((s.n||1)>m)s.n-=m;else S.inv[k]=null;const d=dirMira(),h=Math.hypot(d.x,d.z)||1;let x=J.x+d.x/h*1.7,z=J.z+d.z/h*1.7;const y=J.y+.6;if(solido(fl(x),fl(y),fl(z))){x=J.x;z=J.z}if(souC())paraH({lg:[it,r2(x),r2(y),r2(z)]});else criaCh(it,x,y,z,euN());SOM.toca('poe');mudou();salvar();return true}
function vigiaCh(dt){chV+=dt;const rl=S.dia+S.hora,pulo=chR===null?0:Math.min(1,Math.max(0,rl-chR))*DIA_SEG,ds=pulo>dt*3+2?pulo:dt;chR=rl;for(const c of CHAO.values()){if(!FN)c.t+=ds;if(!FN&&!solido(fl(c.x),fl(c.y-.12),fl(c.z))&&c.y>1)c.y=Math.max(1,c.y-Math.min(.45,dt*7));c.m.position.set(c.x,c.y+.38+Math.sin(chV*2.4+c.id)*.07,c.z);corLuz(W,c.x,c.y+.5,c.z,c.m.material.color);const fa=vidaCh(c.s)-c.t;c.m.visible=!FN&&(fa>20||chV*(fa<6?5:2.5)%1<.62);if(FN)continue;if(fa<=0&&!souC()){somCh(c.id);continue}
    if(J.morto||c.pd>performance.now()||Math.hypot(c.x-J.x,c.z-J.z)>1.25||Math.abs(c.y-J.y)>1.7||c.t<(c.q===euN()?1.6:.4)){if(c.q===euN()&&Math.hypot(c.x-J.x,c.z-J.z)>2)c.q=-2;continue}
    // quem largou precisa se afastar antes de pegar de volta
    if(c.q===euN())continue;if(c.s.i!=='insignia'&&!(S.dep&&ehRec(c.s.i))&&S.inv.every(Boolean)&&!S.inv.some(s=>s.i===c.s.i&&!IT[s.i].eq&&s.n<99)){c.pd=performance.now()+4000;avisa('Mochila cheia: não dá para pegar o que está no chão');continue}
    if(souC()){c.pd=performance.now()+1500;paraH({pgc:c.id})}else{const s=c.s;somCh(c.id);ganhaCh(s)}}}
function ganhaCh(s){da(S,s);SOM.toca('pega');avisa(`Pegou: ${IT[s.i].eq?nomeDe(s):IT[s.i].n+(s.n>1?` ×${s.n}`:'')}`);mudou();salvar()}
// mensagens da sala
let chSv=0;const salvaCh=()=>{clearTimeout(chSv);chSv=setTimeout(()=>salvar(),900)};
function chH(g,m){salvaCh();if(m.lg){const[s0,x,y,z]=m.lg,s=limpaIt(s0);if(!s||FN||CHAO.size>=CHAO_MAX+8||Math.hypot(num(x)-g.J.x,num(z)-g.J.z)>6)return;criaCh(s,num(x),num(y,1,ALT),num(z),g.n)}else{const c=CHAO.get(m.pgc|0);if(!c||Math.hypot(c.x-g.J.x,c.z-g.J.z)>4)return;somCh(c.id);g.ev.push({chg:c.s})}}
function chC(m){if(m.chp){const[id,s0,x,y,z,q]=m.chp,s=limpaIt(s0);if(s)poeCh(id|0,s,num(x),num(y,1,ALT),num(z),q|0)}else if(m.chx!==undefined)tiraCh(m.chx|0);else if(m.chg){const s=limpaIt(m.chg);if(s)ganhaCh(s)}}
