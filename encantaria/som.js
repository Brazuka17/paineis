// Som do jogo. Música, efeitos e vozes vêm prontos da pasta audio (compostos em som/, instrumentos FluidR3, licença MIT).
// Se um arquivo não abrir, o jogo usa a versão simples feita na hora, no fim deste arquivo.
let AC=null,mudo=false,semMusica=false,faixa=null,saiMus,saiSom,abafo;
function liga(){
  // iPhone: toca como jogo mesmo com a chavinha de silencioso ligada
  if(!AC)try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)();
    const fim=AC.createDynamicsCompressor();fim.threshold.value=-9;fim.knee.value=8;fim.ratio.value=8;fim.attack.value=.003;fim.release.value=.18;fim.connect(AC.destination);
    saiMus=AC.createGain();saiMus.gain.value=VOL_MUS;abafo=AC.createBiquadFilter();abafo.type='lowpass';abafo.frequency.value=20000;saiMus.connect(abafo).connect(fim);saiSom=AC.createGain();saiSom.gain.value=VOL_SOM;saiSom.connect(fim);
    abreEfeitos();if(faixa){const f=faixa;faixa=null;musica(f)}}catch{AC=null}
  // no iPhone o som também para com ligação ou Siri ('interrupted'), e volta no próximo toque
  if(AC&&AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{})}
let VOL_MUS=.8,VOL_SOM=1;
// volumes de 0 a 3 escolhidos em START
function volumes(m,s){VOL_MUS=[0,.3,.55,.8][m]??.8;VOL_SOM=[0,.4,.7,1][s]??1;semMusica=!m;mudo=!s;if(!AC)return;saiMus.gain.setTargetAtTime(VOL_MUS,AC.currentTime,.05);saiSom.gain.setTargetAtTime(VOL_SOM,AC.currentTime,.05);if(semMusica)paraTudo();else if(faixa&&!TOCA){const f=faixa;faixa=null;musica(f)}}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend().catch(()=>{}):AC.resume().catch(()=>{})});
document.addEventListener('pointerdown',liga,true);document.addEventListener('keydown',liga,true);

/* ---------- arquivos ---------- */
const DUR={"titulo": 86.4, "clareira": 80.0, "amazonia": 83.0769, "pantanal": 92.9032, "cerrado": 85.7143, "atlantica": 93.913, "pampa": 101.5385, "selvagem": 48.6957, "treinador": 51.8919, "dupla": 58.1818, "chefe": 57.931, "lenda": 38.6842, "venda": 43.6364, "refugio": 53.3333, "caatinga": 101.5385, "cangaco": 45.4054, "brasilia": 93.913, "final": 49.2308, "fusao": 53.3333, "eua": 83.8095, "cuba": 107.7551, "franca": 52.8, "russia": 94.2857, "ira": 112.3404, "china": 99.6226, "japao": 85.1613, "centro": 125.7143},LACO={"amazonia":0.113417,"atlantica":0.106104,"brasilia":0.118833,"caatinga":0.198937,"cangaco-q":0.106854,"cangaco":0.108979,"centro":0.058563,"cerrado":0.114646,"chefe-q":0.117438,"chefe":0.065917,"china":0.09175,"clareira":0.086083,"cuba":0.117208,"dupla-q":0.105313,"dupla":0.097854,"eua":0.115896,"final-q":0.108271,"final":0.110625,"franca":0.115187,"fusao":0.11,"ira":0.101229,"japao":0.101979,"lenda-q":0.09,"lenda":0.071208,"pampa":0.090104,"pantanal":0.094,"refugio":0.076438,"russia":0.109042,"selvagem-q":0.101542,"selvagem":0.204479,"titulo":0.088042,"treinador-q":0.116646,"treinador":0.113021,"venda":0.080917},COM_CALOR=['selvagem','treinador','dupla','chefe','lenda','cangaco','final'];
const EFEITOS={"toque":[0.05,0.065],"volta":[0.175,0.08],"dado":[0.315,0.022],"cai":[0.397,0.11],"bom":[0.567,0.343],"ruim":[0.97,0.47],"moeda":[1.5,0.33],"passo":[1.89,0.05],"gole":[2.0,0.4],"flauta":[2.46,1.147],"golpe":[3.667,0.22],"forte":[3.947,0.45],"erra":[4.457,0.26],"esquiva":[4.777,0.304],"bloqueio":[5.14,0.37],"bloqueou":[5.571,0.739],"cura":[6.369,1.015],"melhora":[7.445,0.597],"piora":[8.101,0.699],"cai2":[8.86,1.135],"entra":[10.055,0.495],"carga":[10.611,0.85],"estouro":[11.521,1.019],"critico":[12.6,0.799],"sorte20":[13.458,0.869],"tropeca":[14.388,0.516],"inspira":[14.964,0.785],"cond":[15.809,0.188],"sono":[16.057,1.068],"pronto":[17.185,1.005],"golpe_fogo":[18.25,0.5],"forte_fogo":[18.81,1.0],"golpe_agua":[19.87,0.45],"forte_agua":[20.38,1.015],"golpe_mata":[21.456,0.38],"forte_mata":[21.896,0.769],"golpe_terra":[22.725,0.572],"forte_terra":[23.357,1.041],"golpe_vento":[24.459,0.65],"forte_vento":[25.169,1.191],"golpe_assombro":[26.42,1.125],"forte_assombro":[27.604,1.458],"golpe_fera":[29.122,0.231],"forte_fera":[29.413,0.5],"tiro_fogo":[29.973,0.4],"tiro_agua":[30.433,0.35],"tiro_mata":[30.843,0.29],"tiro_terra":[31.193,0.4],"tiro_vento":[31.653,0.4],"tiro_assombro":[32.113,0.42],"pix":[32.593,0.471],"pixgira":[33.124,0.13],"combo":[33.314,0.951],"desperta":[34.324,2.729],"cena_fogo":[37.113,3.768],"cena_agua":[40.941,3.802],"cena_mata":[44.803,3.559],"cena_terra":[48.422,3.807],"cena_vento":[52.29,3.616],"cena_assombro":[55.965,4.032],"fusao_luz":[60.057,2.418],"vitoria":[62.536,6.406],"vitoria2":[69.002,10.821],"derrota":[79.882,9.516],"nivel":[89.459,3.483],"evolui":[93.002,11.937],"item":[104.999,7.342],"captura":[112.401,4.264],"perigo":[116.725,0.85],"chefao":[117.635,5.246],"duelo":[122.942,3.967],"encontro":[126.968,3.912]},VOZES={"brasito":[0.05,0.57],"boitara":[0.68,0.737],"botinho":[1.477,0.558],"botarel":[2.095,0.653],"curupinho":[2.808,0.507],"currupai":[3.375,0.626],"tatuira":[4.061,0.521],"tatumbo":[4.642,0.655],"redemunho":[5.357,0.578],"guaralume":[5.995,0.627],"capibrejo":[6.681,0.525],"jaguareu":[7.266,0.492],"ararajo":[7.818,0.467],"jacarumbo":[8.345,0.623],"tamanduque":[9.028,0.541],"ipezim":[9.629,0.525],"murucuta":[10.214,1.106],"mulabrasa":[11.38,0.614],"tuiuvento":[12.054,0.45],"piranhim":[12.564,0.527],"preguim":[13.151,0.775],"saporim":[13.986,0.459],"ariranim":[14.506,0.488],"garrotim":[15.053,0.612],"quatim":[15.725,0.518],"guaiamim":[16.303,0.415],"bugim":[16.778,0.641],"beijim":[17.479,0.483],"micodourado":[18.022,0.608],"cuca":[18.689,2.262],"seriemim":[21.012,0.545],"cupinzim":[21.617,0.583],"pequinho":[22.26,0.507],"emaceleste":[22.827,0.997],"barao":[23.884,2.112],"cervopan":[26.056,0.937],"minhocao":[27.053,2.184],"fullnayz":[29.297,1.475],"chimarrim":[30.832,0.498],"tuquim":[31.389,0.506],"crioulim":[31.955,0.622],"queroquero":[32.637,0.692],"teiniagua":[33.389,1.792],"mandacarim":[35.241,0.504],"calanguim":[35.804,0.579],"bodim":[36.444,0.589],"ararinha":[37.093,0.575],"harpia":[37.729,0.732],"calamar":[38.52,2.012],"espadarte":[40.593,1.571],"acordao":[42.223,2.32],"lampiao":[44.604,1.705],"mariabonita":[46.369,1.636],"oncapintada":[48.065,0.878],"boiuna":[49.003,2.35],"mapingor":[51.413,1.772],"mandacarim2":[53.245,0.583],"mandacarim3":[53.888,0.752],"calanguim2":[54.7,0.732],"calanguim3":[55.492,0.978],"bodim2":[56.53,0.767],"bodim3":[57.357,1.016],"chimarrim2":[58.433,0.592],"chimarrim3":[59.086,0.746],"tuquim2":[59.892,0.628],"tuquim3":[60.58,0.811],"crioulim2":[61.451,0.806],"crioulim3":[62.317,1.071],"guaiamim2":[63.448,0.483],"guaiamim3":[63.991,0.606],"bugim2":[64.657,0.831],"bugim3":[65.548,1.117],"beijim2":[66.725,0.605],"beijim3":[67.39,0.805],"seriemim2":[68.255,0.661],"seriemim3":[68.976,0.853],"cupinzim2":[69.889,0.736],"cupinzim3":[70.685,0.946],"pequinho2":[71.69,0.633],"pequinho3":[72.383,0.748],"ariranim2":[73.191,0.626],"ariranim3":[73.877,0.794],"garrotim2":[74.731,0.778],"garrotim3":[75.569,1.07],"quatim2":[76.699,0.642],"quatim3":[77.401,0.803],"piranhim2":[78.265,0.659],"piranhim3":[78.983,0.858],"preguim2":[79.902,1.026],"preguim3":[80.987,1.39],"saporim2":[82.437,0.543],"saporim3":[83.041,0.698],"boitara3":[83.799,0.98],"botarel3":[84.839,0.789],"currupai3":[85.687,0.792],"tatumbo3":[86.54,0.838],"redemunho2":[87.438,0.739],"redemunho3":[88.236,0.951],"guaralume2":[89.248,0.806],"guaralume3":[90.114,1.066],"capibrejo2":[91.24,0.65],"capibrejo3":[91.95,0.806],"jaguareu2":[92.816,0.637],"jaguareu3":[93.513,0.862],"ararajo2":[94.435,0.564],"ararajo3":[95.058,0.719],"jacarumbo2":[95.837,0.797],"jacarumbo3":[96.694,1.048],"tamanduque2":[97.802,0.705],"tamanduque3":[98.568,0.936],"ipezim2":[99.564,0.627],"ipezim3":[100.251,0.74],"murucuta2":[101.051,1.294],"murucuta3":[102.405,1.43],"mulabrasa2":[103.895,0.798],"mulabrasa3":[104.752,1.071],"tuiuvento2":[105.884,0.557],"tuiuvento3":[106.5,0.691]};
const PRONTO=new Map(),BAIXANDO=new Map();
// OGG é o normal. iPhone com iOS antigo não abre esse formato e usa a cópia em M4A
let EXTS=(()=>{try{return new Audio().canPlayType('audio/ogg; codecs="vorbis"')?['ogg','m4a']:['m4a','ogg']}catch{return['ogg','m4a']}})();
const baixaSom=async n=>{for(const x of[...EXTS])try{const r=await fetch(`audio/${n}.${x}`);if(!r.ok)continue;const b=await AC.decodeAudioData(await r.arrayBuffer());if(x!==EXTS[0])EXTS=[x,...EXTS.filter(e=>e!==x)];return b}catch{}throw Error(n)};
const abre=n=>PRONTO.has(n)?Promise.resolve(PRONTO.get(n)):BAIXANDO.get(n)||(BAIXANDO.set(n,baixaSom(n).then(b=>{PRONTO.set(n,b);return b}).catch(()=>null).finally(()=>BAIXANDO.delete(n))),BAIXANDO.get(n));
const abreEfeitos=()=>{abre('efeitos');abre('vozes')};
// guarda na memória só o que está em uso: a música do lugar e a da luta
const VIVAS=[];
function usa(n){const i=VIVAS.indexOf(n);if(i>=0)VIVAS.splice(i,1);VIVAS.push(n);while(VIVAS.length>3){const v=VIVAS.shift();PRONTO.delete(v);PRONTO.delete(v+'-q')}}

/* ---------- efeitos e vozes ---------- */
// variação leve de tom: o mesmo golpe nunca soa idêntico duas vezes
const VARIA=/^(dado|cai|golpe|forte|tiro|passo|erra|esquiva|bloque|toque)/;
function toca(arq,p,{v=1,tom=1,d=0}={}){const b=PRONTO.get(arq);if(!b||!p)return false;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=tom;g.gain.value=v;s.connect(g).connect(saiSom);s.start(AC.currentTime+d,p[0],p[1]);return true}
const som=(n,o={})=>{if(mudo||!AC||AC.state==='suspended')return;const tom=(o.tom||1)*(VARIA.test(n)?.95+Math.random()*.1:1);if(!toca('efeitos',EFEITOS[n],{...o,tom})){const q=SONS[n]||SONS[n.replace(/_.*/,'')];q&&q(AC.currentTime+.005+(o.d||0))}if(SOLENE[n])abaixa(EFEITOS[n]?.[1]||1)};
// voz da criatura: a mesma sempre, um pouco mais grave quando cai
// os monstros do Curumim x o Mundo usam vozes parecidas, em outro tom
const VOZ2={"pipoca":["cupinzim",1.3],"calham":["garrotim",0.7],"queijo":["redemunho",0.8],"matrio":["pequinho",1.1],"persa":["jaguareu",1.35],"guioza":["preguim",1.2],"onigiri":["tatuira",0.85],"bisonte":["garrotim",0.8],"copo":["botinho",1.25],"aguia":["seriemim",1.1],"trovao":["harpia",0.8],"gorjetao":["mapingor",0.9],"tocororo":["ararajo",1.15],"caracol":["saporim",0.8],"ursovar":["tamanduque",0.8],"chitim":["jaguareu",1.2],"pandim":["quatim",0.85],"tanuki":["quatim",1.15],"furinho":["calanguim",0.75],"manjuari":["jacarumbo",0.75],"gargula":["murucuta",0.7],"passarofogo":["ararinha",0.85],"karkadan":["garrotim",0.65],"qilin":["cervopan",1.15],"baku":["preguim",0.75],"apagao":["redemunho",1.1],"grevasca":["minhocao",1.2],"treisvias":["boiuna",0.85],"simurgue":["harpia",1.15],"nianfila":["oncapintada",0.8],"kitsacola":["guaralume",1.3],"furamundos":["minhocao",0.7],"mecha":["barao",0.8],"donao":["mapingor",0.9],"caimao":["jacarumbo",0.65],"proibidao":["cuca",0.7],"copiao":["saporim",1.2],"kame":["preguim",0.65]},voz=(id,o={})=>{const q=VOZ2[id.replace(/\d$/,'')];if(q&&!VOZES[id])return voz1(q[0]+(VOZES[q[0]+id.slice(-1)]?id.slice(-1):''),{...o,tom:(o.tom||1)*q[1]});voz1(id,o)};
const voz1=(id,o={})=>{if(!mudo&&AC&&AC.state!=='suspended')toca('vozes',VOZES[id],o)};
// vinhetas importantes: a música abre espaço
const SOLENE={vitoria:1,vitoria2:1,derrota:1,evolui:1,item:1,captura:1,nivel:1};
let baixo=0;
function abaixa(s,v=.12){if(!AC)return;const t=AC.currentTime,g=saiMus.gain;baixo=Math.max(baixo,t+s);g.cancelScheduledValues(t);g.setTargetAtTime(VOL_MUS*v,t,.04);g.setTargetAtTime(VOL_MUS,baixo-.25,.35)}
// menu aberto: a música continua, como se viesse do outro lado da parede
function abafa(on){if(AC)abafo.frequency.setTargetAtTime(on?650:20000,AC.currentTime,on?.08:.15)}

/* ---------- música ---------- */
let TOCA=null,vez=0;const ONDE={};
function solta(q,s=.5){if(!q)return;const t=AC.currentTime;if(!COM_CALOR.includes(q.n))ONDE[q.n]=(Math.max(0,t-q.t0)+q.o)%q.d;for(const[f,g]of q.f){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,s/3);f.stop(t+s*1.6)}}
function paraTudo(s=.3){vez++;if(TOCA)solta(TOCA,s);TOCA=null}
// troca de música com passagem suave. A do bioma volta de onde parou. "depois": segundos de espera (vinheta tocando)
async function musica(n,{depois=0,corta=.5}={}){
  if(faixa===n)return;faixa=n;if(!AC||semMusica)return;const eu=++vez,t1=AC.currentTime+depois;if(TOCA){solta(TOCA,corta);TOCA=null}
  if(!n)return;passo=0;prox=0;simples=null;usa(n);const q=COM_CALOR.includes(n),[a,b]=await Promise.all([abre(n),q?abre(n+'-q'):null]);if(eu!==vez)return;
  if(!a){simples=n;return}
  const t=Math.max(AC.currentTime+.03,t1),d=DUR[n],o=q?0:ONDE[n]||0,r={n,t0:t,o,d,f:[],calor:0};
  for(const[buf,v,k]of[[a,1,n],[b,0,n+'-q']]){if(!buf)continue;const c=LACO[k]||.12;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.loop=true;s.loopStart=c;s.loopEnd=c+d;g.gain.setValueAtTime(q||!v?v:0,t);if(!q)g.gain.setTargetAtTime(v,t,.25);s.connect(g).connect(saiMus);s.start(t,.12+o);r.f.push([s,g])}
  TOCA=r}
// camada quente das batalhas: metais, guitarra e percussão extra entram quando a luta aperta
function calor(v){if(!AC||!TOCA||!TOCA.f[1]||TOCA.calor===v)return;TOCA.calor=v;TOCA.f[1][1].gain.setTargetAtTime(v,Math.max(AC.currentTime,TOCA.t0),v?.35:.8)}
const temaLuta=B=>{const e=B.times[1].map(l=>BICHOS[l.c.id]);return e.some(b=>['Lampião','Maria Bonita'].includes(b.n))?'cangaco':e.some(b=>['Calamar Gigante','Peixe-espada','Acordão'].includes(b.n))?'final':e.some(b=>b.chefe)?'chefe':e.some(b=>b.lenda)?'lenda':B.op.coop?'dupla':B.op.selvagem?'selvagem':'treinador'};
const temaLugar=()=>{const m=typeof S==='object'&&S?MAPAS[S.m]?.toca||S.m:'';return musica(DUR[m]?m:'clareira')};
// depois que o jogo abre, guarda o resto para funcionar sem internet
addEventListener('load',()=>setTimeout(async()=>{if(!navigator.serviceWorker?.controller||navigator.connection?.saveData)return;for(const n of['efeitos','vozes',...Object.keys(DUR),...COM_CALOR.map(q=>q+'-q')])try{await fetch(`audio/${n}.${EXTS[0]}`)}catch{return}},9000));

/* ---------- reserva: sons simples, feitos na hora ---------- */
let passo=0,prox=0,simples=null;
function nota(f,t,dur,tipo='square',vol=.05,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(saiSom);o.start(t);o.stop(t+dur+.02)}
let ruidoBuf;
function ruido(t,dur,vol=.05,fq=2000,tipo='bandpass'){if(!AC)return;if(!ruidoBuf){ruidoBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=ruidoBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ruidoBuf;f.type=tipo;f.frequency.value=fq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(saiSom);s.start(t);s.stop(t+dur)}
const SONS={
  toque:t=>nota(620,t,.05,'square',.03),dado:t=>ruido(t,.03,.12,2600+Math.random()*1600),cai:t=>{ruido(t,.08,.16,900);nota(180,t,.08,'triangle',.12,90)},
  bom:t=>{nota(660,t,.09);nota(880,t+.08,.14)},ruim:t=>nota(220,t,.22,'square',.05,110),critico:t=>[523,659,784,1047].forEach((f,i)=>nota(f,t+i*.06,.16,'square',.06)),
  desperta:t=>{nota(55,t,1.5,'sawtooth',.12,110);ruido(t,1.4,.1,700);[196,262,330,392,523,659,784,1047].forEach((f,i)=>nota(f,t+.5+i*.09,.3,'square',.045));[523,659,784,1047].forEach(f=>nota(f,t+1.35,.8,'sawtooth',.04))},
  cena_fogo:t=>{ruido(t,3,.16,500);[0,.7,1.4,2.1].forEach(d=>{ruido(t+d,.6,.24,260);nota(120,t+d,.5,'sawtooth',.09,40)})},
  cena_agua:t=>{ruido(t,1.7,.1,900);ruido(t+1.3,2,.34,420);nota(70,t+1.4,1.6,'sine',.2,40);[2.2,2.5,2.8,3].forEach(d=>nota(300+d*90,t+d,.16,'sine',.07,700))},
  cena_mata:t=>{for(let i=0;i<12;i++)ruido(t+i*.24,.12,.14,1500+i*120);nota(82,t+1,1.6,'triangle',.18,55);[392,494,587,784].forEach((f,i)=>nota(f,t+2+i*.1,.4,'triangle',.08))},
  cena_terra:t=>{nota(48,t,3,'sawtooth',.16,30);for(let i=0;i<9;i++)ruido(t+.3+i*.3,.24,.3,170);ruido(t+2.2,1.1,.42,240)},
  cena_vento:t=>{for(let i=0;i<5;i++)ruido(t+i*.6,.8,.16,1200+(i%2)*1700);nota(520,t,1.5,'sine',.05,1300);nota(1300,t+1.5,1.5,'sine',.05,400)},
  cena_assombro:t=>{nota(110,t,3,'sine',.14,104);nota(116,t,3,'sine',.12,98);[.5,1.3,2.1].forEach(d=>nota(660,t+d,.7,'triangle',.05,330));ruido(t+2.1,1,.2,600)},
  golpe:t=>{ruido(t,.16,.2,700);nota(150,t,.15,'square',.08,50)},forte:t=>{ruido(t,.3,.28,500);nota(110,t,.3,'sawtooth',.1,35)},erra:t=>ruido(t,.18,.08,3500),
  moeda:t=>{nota(1175,t,.06,'square',.05);nota(1568,t+.06,.16,'square',.05)},
  pix:t=>{nota(988,t,.08,'square',.05);nota(1319,t+.08,.2,'square',.05)},
  carga:t=>{nota(90,t,.55,'sawtooth',.07,760);ruido(t,.5,.07,2600)},
  estouro:t=>{ruido(t,.6,.4,320);nota(160,t,.55,'sawtooth',.14,28);nota(1200,t,.12,'square',.07,300);[784,988,1319].forEach((f,i)=>nota(f,t+.12+i*.06,.25,'square',.05))},
  cura:t=>[523,659,880].forEach((f,i)=>nota(f,t+i*.08,.18,'triangle',.09)),combo:t=>{[262,330,392,523,659,784].forEach((f,i)=>nota(f,t+i*.045,.2,'sawtooth',.045));ruido(t+.25,.4,.15,1200)},
  nivel:t=>[523,523,659,784,1047].forEach((f,i)=>nota(f,t+[0,.1,.2,.3,.42][i],.2,'square',.055)),flauta:t=>[587,740,880,740,988].forEach((f,i)=>nota(f,t+i*.13,.17,'sine',.12)),cai2:t=>nota(400,t,.5,'square',.06,60),passo:t=>ruido(t,.03,.018,900),gole:t=>[0,.17].forEach(d=>nota(210,t+d,.1,'sine',.2,120))
};
const MUS={
  mundo:{bpm:98,mel:[69,0,73,76,0,74,73,0,71,0,74,78,0,76,74,0,73,0,76,81,0,79,76,0,74,73,71,0,69,0,0,0],bx:[45,40,50,45]},
  luta:{bpm:132,mel:[64,0,64,67,0,69,70,0,69,67,0,64,0,62,64,0,64,0,67,71,0,70,69,0,67,0,66,67,0,64,0,0],bx:[40,43,45,38]},
  chefe:{bpm:146,mel:[52,0,53,52,0,59,58,0,57,0,53,52,0,50,52,0,64,63,0,59,0,58,57,0,53,0,52,0,51,52,0,0],bx:[28,29,33,27]}
};
const hz=m=>440*2**((m-69)/12);
setInterval(()=>{if(!AC||semMusica||!simples||document.hidden)return;const M=MUS[simples]||MUS[COM_CALOR.includes(simples)?simples==='chefe'||simples==='lenda'?'chefe':'luta':'mundo'],dt=60/M.bpm/4;if(prox<AC.currentTime)prox=AC.currentTime+.05;
  while(prox<AC.currentTime+.25){const i=passo%32,p=i%8,r=M.bx[(passo>>4)%M.bx.length],n=M.mel[i];
    if(p===0||p===3)nota(hz(r+12),prox,.16,'triangle',.11,hz(r));if(p===6)ruido(prox,.05,.04,1500);ruido(prox,.025,i%2?.008:.016,8000,'highpass');
    if(n&&(passo>>5)%4!==3)nota(hz(n),prox,dt*1.7,'square',.017);prox+=dt;passo++}},90);
