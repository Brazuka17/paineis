// Som: efeitos gravados num arquivo só, ambientes e músicas em laço, com mixagem por distância e direção.
// Os arquivos ficam em som3/ (gravações CC0 e instrumentos da VSCO 2, montados por docs/som/grava.py) e são baixados depois que o jogo abre.
const PASTA_S='som3/',SOMH={guardiao:['escudo','grito'],mago:['gelo','raio'],cacador:['tiro','b_metal'],curandeiro:['luz','luz'],ladino:['sombra','sombra'],necromante:['almas','almas'],druida:['raizes','urso']};
const NOMEB=Object.keys(DEF),MATS=NOMEB.map((k,i)=>{const b=BL[i];if(/cristal|vidro|janela|gelo|estelar|esmer|lanterna/.test(k))return'cristal';if(/folh|capim|flor|pinho|cipo|cacto|raiz|goiab/.test(k))return'folha';if(b.f==='machado'||/tabua|tronco|bancada|bau|cerca|palicada|telhado|portao|rede|estandarte|pac/.test(k))return'madeira';if(b.f==='picareta'||/pedra|tijolo|basalto|obsid|telhadop|ferro|forn|marm|aren/.test(k))return'pedra';return'terra'}),matS=id=>MATS[id]||'pedra';
const CHAOS=NOMEB.map((k,i)=>/neve/.test(k)?'neve':/areia|movedica/.test(k)?'areia':MATS[i]==='terra'||MATS[i]==='folha'?'grama':MATS[i]==='cristal'?'pedra':MATS[i]);
const SOM=(()=>{let A=null,I=null,sfx=null,zero=0,mE,mM,mA,mestre,sala=null,ult={},vozes=0,var_={},baixando=0;const bufs=new Map(),pede=new Map(),cam=new Map();
  // sons que são do próprio jogador: sempre no centro
  const CENTRO=/^(dor|morre|cora|nivel|raro|missao|pega|moeda|pronto|suprema|poe|clique|abre|fecha|equipa|cria|forja|come|bebe|vitoria|derrota|traicao|pulo|esquiva|queda|trompa|sino|golpe|col_|p_|b_|\w+_vem)/,TROCA={bate:'b_pedra',quebra:'q_pedra'};
  // sons com nota: sempre no mesmo tom, para não brigar com a música
  const AFINA=/^(nivel|raro|missao|trompa|sino|vitoria|derrota|traicao|\w+_vem)$/;
  // fanfarras: a música abaixa enquanto elas tocam. 
  const FANF=/^(nivel|raro|vitoria|derrota|traicao)$/;let baixa=0;
  const VOL={trompa:.8,sino:.75,nivel:.75,raro:.8,p_grama:.3,p_pedra:.32,p_madeira:.36,p_areia:.3,p_neve:.34,p_agua:.4,golpe:.5,golpel:.45,golpep:.6,pulo:.3,esquiva:.45,pega:.5,clique:.5,abre:.6,fecha:.55,poe:.7,dor:.7,cora:.8,uivo:.35,crit:.8,estilhaco:.95,acerta:.6,magia:.55,magiah:.75,geloh:.75,fogoh:.8,seivah:.75,pronto:.6,suprema:1};
  // o que se ouve quando a magia acerta, por elemento
  
  const arq=async n=>{const r=await fetch(PASTA_S+n);if(!r.ok)throw 0;return r};
  const buf=n=>{if(bufs.has(n)){const b=bufs.get(n);bufs.delete(n);bufs.set(n,b);return Promise.resolve(b)}if(!pede.has(n))pede.set(n,arq(n+'.mp3').then(r=>r.arrayBuffer()).then(a=>A.decodeAudioData(a)).then(b=>{bufs.set(n,b);pede.delete(n);while(bufs.size>8){const k=[...bufs.keys()].find(k=>!cam.has(k));if(!k)break;bufs.delete(k)}return b}).catch(()=>{setTimeout(()=>pede.delete(n),15000);return null}));return pede.get(n)};
  async function carrega(){try{I=await(await arq('indice.json')).json();const b=await A.decodeAudioData(await(await arq('efeitos.mp3')).arrayBuffer()),d=b.getChannelData(0);let m=0;for(let i=0;i<b.sampleRate*.25;i++)if(Math.abs(d[i])>Math.abs(d[m]))m=i;zero=m/b.sampleRate;for(const k in I.sfx){const q=/^(.*\D)(\d)$/.exec(k);if(q)(var_[q[1]]||=[]).push(k)}sfx=b;
      // o resto vem aos poucos, para tocar também sem internet
      setTimeout(async()=>{for(const k in I.mus)try{await(await arq(k+'.mp3')).arrayBuffer()}catch{return}},6000)}catch{baixando=0;setTimeout(()=>{if(!sfx)baixando=0},8000)}}
  function monta(){mestre=A.createDynamicsCompressor();mestre.threshold.value=-10;mestre.knee.value=8;mestre.ratio.value=8;mestre.attack.value=.003;mestre.release.value=.18;const g=A.createGain();g.gain.value=1;mestre.connect(g).connect(A.destination);const novo=()=>{const g=A.createGain();g.connect(mestre);return g};mE=novo();mM=novo();mA=novo();
    const n=A.sampleRate*1.7|0,ir=A.createBuffer(2,n,A.sampleRate);for(const c of[0,1]){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=(Math.random()*2-1-l)*.35;d[i]=l*Math.exp(-i/n*6)*Math.min(1,i/400)}}const cv=A.createConvolver();cv.buffer=ir;sala=A.createGain();sala.gain.value=0;mE.connect(sala);sala.connect(cv).connect(mestre)}
  const liga=()=>{if(!A)try{A=new(window.AudioContext||webkitAudioContext)();monta()}catch{A=null;return}if(A.state!=='running'&&A.state!=='closed'&&!document.hidden)A.resume?.().catch?.(()=>{});if(!sfx&&!baixando){baixando=1;carrega()}};
  const ouvinte=()=>CO?.J||J;
  function toca(n,o={}){if(performance.now()<X.calado&&!o.sempre||!sfx||A.state!=='running'||!S?.op.som||X.mudo&&!/^(acerta|crit|estilhaco|morre|dor)/.test(n))return;n=TROCA[n]||n;const t=performance.now();if(t-(ult[n]||0)<(o.gap||45)||vozes>26)return;
    let k=n;if(var_[n]){const l=var_[n];k=l[Math.random()*l.length|0];if(k===ult['_'+n])k=l[(l.indexOf(k)+1)%l.length];ult['_'+n]=k}const q=I.sfx[k];if(!q||!Object.hasOwn(I.sfx,k))return;
    let v=(VOL[n]??VOL[n.replace(/_.*/,'')]??.7)*(o.v??1),pan=0;const p=o.x!==undefined?o:CENTRO.test(n)?null:X.em,j=ouvinte();if(p&&j){const dx=p.x-j.x,dz=p.z-j.z,d=Math.hypot(dx,dz);if(d>48)return;v/=1+(d/7)**1.7;pan=(dx*Math.cos(j.yaw)-dz*Math.sin(j.yaw))/(d||1)*Math.min(1,d/4)*.8}if(v<.012)return;ult[n]=t;if(FANF.test(n))baixa=t+q[1]*850;
    const s=A.createBufferSource(),g=A.createGain();s.buffer=sfx;s.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.fixo||AFINA.test(n)?0:.09));g.gain.value=v;s.connect(g);if(pan&&A.createStereoPanner){const e=A.createStereoPanner();e.pan.value=Math.max(-1,Math.min(1,pan));g.connect(e).connect(mE)}else g.connect(mE);vozes++;s.onended=()=>{vozes--;g.disconnect()};s.start(0,Math.max(0,zero+q[0]),q[1])}
  // ---------- camadas em laço: cada nome tem volume alvo; em zero, some e libera
  function camada(n,v,fade=2.2){let c=cam.get(n);if(!c){if(!v)return;c={v:0,g:A.createGain(),s:null,t0:0};c.g.gain.value=0;cam.set(n,c);c.g.connect(n.startsWith('a_')?mA:mM);buf(n).then(b=>{if(!b||cam.get(n)!==c)return cam.get(n)===c&&cam.delete(n);const L=I.mus[n],s=c.s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+L;s.connect(c.g);
        // as músicas do Cerco entram na mesma batida do ritmo do povo
        let of=0;const par=/^(r_|cerco)/.test(n)&&[...cam].find(([k,q])=>k!==n&&q.s&&/^(r_|cerco)/.test(k));if(par)of=(A.currentTime-par[1].t0)%L;else if(n.startsWith('a_'))of=Math.random()*L;c.t0=A.currentTime-of;s.start(0,.06+of);const g=c.g.gain;g.cancelScheduledValues(0);g.setValueAtTime(0,A.currentTime);g.linearRampToValueAtTime(c.v,A.currentTime+(c.f||1))})}
    if(c.v===v&&!c.fim)return;c.v=v;c.f=fade;c.fim=0;if(c.s){const g=c.g.gain,t=A.currentTime;g.cancelScheduledValues(0);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+fade)}if(!v){c.fim=A.currentTime+fade+.3}}
  // ---------- quem decide o que toca agora
  let relo=0,descT=0,tocaT=0,qual='dia',agua=0,fogo=0,olhaT=0,uivoT=40,corT=0;
  function alvo(){const m={},j=ouvinte(),cal=performance.now()<X.calado;if(!rodando||!j){m.tema=.75;return m}if(cal)return fogo?{a_fogueira:.5}:m;const pr=J.preT>0;
    if(FN){m.a_fenda=.8;if(FN.boss&&!FN.boss.fora)m.chefe=.85;else if(FN.fim)m.tema=.4;else m.fenda=.75}
    else if(C){m.cerco=.72;m['r_'+C.povo]=.85}
    else if(pr)m['r_'+povoDoCerco(S.px,S)]=.7;
    else if(P.aba==='fim'&&!$('#painel').hidden)m.tema=.8;
    else{const nt=noite(S.hora);if(descT<=0){if(nt)m.noite=.6;else m[qual]=.5}}
    if(!FN){const f=fundoK>.5,nt=noite(S.hora),bi=W?.bioma?W.bioma(fl(j.x),fl(j.z)):'',k=C?.45:pr?0:1;if(!pr){m[f?'a_caverna':bi==='deserto'?'a_areia':bi==='neve'?'a_vento':nt?'a_noite':'a_dia']=(f?.8:.6)*k;if(agua&&!f)m.a_agua=agua*.6*k}if(fogo)m.a_fogueira=fogo*.8}return m}
  function olha(){const j=ouvinte();agua=fogo=0;if(!j||!W||!rodando)return;const X0=fl(j.x),Y=fl(j.y),Z=fl(j.z);let ma=99,mf=99;for(let a=-8;a<9;a+=2)for(let b=-8;b<9;b+=2)if(W.P.has(W.ch((X0+a)>>4,(Z+b)>>4))){const d=Math.hypot(a,b);if(d<ma&&!FN)for(let h=-3;h<2;h++)if(W.le(X0+a,Y+h,Z+b)===B.agua){ma=d;break}}for(let a=-5;a<6;a++)for(let b=-5;b<6;b++)if(W.P.has(W.ch((X0+a)>>4,(Z+b)>>4)))for(let h=-2;h<3;h++)if(W.le(X0+a,Y+h,Z+b)===B.fogueira)mf=Math.min(mf,Math.hypot(a,b));agua=Math.max(0,1-ma/10);fogo=Math.round(Math.max(0,1-mf/6.5)*5)/5;agua=Math.round(agua*4)/4}
  function passo(dt){if(!A)return;if(A.state!=='running')return;const on=!!S?.op.som,op=S?.op||{},t=A.currentTime;if((relo-=dt)>0)return;const pas=.22-relo;relo=.22;mE.gain.setTargetAtTime(on?(op.vE??.9)*1.25:0,t,.05);mM.gain.setTargetAtTime(on?(op.vM??.6)*(performance.now()<baixa?.18:1):0,t,performance.now()<baixa?.05:.3);mA.gain.setTargetAtTime(on?(op.vA??.7):0,t,.08);if(!I)return;sala.gain.setTargetAtTime(FN?.5:fundoK*.55,t,.4);
    if((olhaT-=pas)<=0){olhaT=1;olha()}const calma=rodando&&!FN&&!C&&!(J?.preT>0);if(calma){if(descT>0)descT-=pas;else if((tocaT+=pas)>(noite(S.hora)?135:150)){tocaT=0;descT=45+Math.random()*30;qual=qual==='dia'?'dia2':'dia'}}
    const m=on?alvo():{},cal=performance.now()<X.calado,rap=cal?.15:C||J?.preT>0?.8:2.4;for(const[n,c]of cam){if(!(n in m)&&!c.fim)camada(n,0,rap);if(c.fim&&t>c.fim){try{c.s?.stop()}catch{}c.g.disconnect();cam.delete(n)}}for(const n in m)camada(n,m[n],rap);
    if(rodando&&S&&J&&!J.morto){if(S.hp<vidaMax(S)*.25&&(corT-=pas)<=0){corT=.95;X.toca('cora',{fixo:1,v:S.hp<vidaMax(S)*.12?1:.7})}if(calma&&noite(S.hora)&&fundoK<.4&&(uivoT-=pas)<=0){uivoT=35+Math.random()*60;const a=Math.random()*6.28,j=ouvinte();X.toca('uivo',{x:j.x+Math.sin(a)*22,z:j.z+Math.cos(a)*22})}}}
  document.addEventListener('visibilitychange',()=>{if(!A)return;if(document.hidden)A.suspend?.();else if(rodando||cam.size)A.resume?.()});
  for(const e of['pointerup','keydown','touchend'])addEventListener(e,()=>{if(!A||A.state!=='running')liga()},{passive:true});
  const X={liga,toca,passo,calado:0,em:null,mudo:0,estado:()=>({ctx:A?.state,sfx:!!sfx,zero,vozes,cam:[...cam].map(([k,c])=>[k,c.v,!!c.s]),A,mestre,I})};return X})();
// ---------- vozes e passos dos inimigos, ouvidos de onde eles estão
const vozE=(e,t,v=1)=>{const p=e.b.povo?POVOS[e.b.povo].p:'fera';SOM.toca(`${p}_${t}`,{x:e.x,z:e.z,v,r:e.b.sob?.68:e.b.papel?.85:e.b.povo?1:e.b.manso?1.5:e.t==='lobo'?1.1:.9,gap:160})};
function somE(e){if(e.b.manso||e.b.totem)return;if(e.atq>(e.atqS??0)+.1&&Math.random()<(e.b.sob?.8:.4))vozE(e,'ataque',.8);e.atqS=e.atq;if(e.b.gig||e.b.povo==='golens'){const k=e.passo/Math.PI|0;if(k!==e.pasS){e.pasS=k;SOM.toca('queda',{x:e.x,z:e.z,v:e.b.gig?.9:.45,r:e.b.gig?.6:.75})}}}
// passos do jogador, pelo chão em que ele pisa
let pasJ=0;function somPasso(){const k=J.passo/Math.PI|0;if(k===pasJ)return;pasJ=k;if(!J.chao&&!naAgua(J))return;const id=W.le(fl(J.x),fl(J.y-.08),fl(J.z))||W.le(fl(J.x),fl(J.y-.55),fl(J.z));SOM.toca('p_'+(naAgua(J)?'agua':CHAOS[id]||'pedra'),{v:J.corr?1.25:1,gap:110})}
