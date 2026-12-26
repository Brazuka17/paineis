// Sons e música feitos na hora, sem arquivos. Baião simples: zabumba, triângulo e uma sanfoninha quadrada.
let AC=null,mudo=false,semMusica=false,faixa=null,passo=0,prox=0;
function liga(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{}if(AC?.state==='suspended')AC.resume()}
function nota(f,t,dur,tipo='square',vol=.05,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur+.02)}
let ruidoBuf;
function ruido(t,dur,vol=.05,fq=2000,tipo='bandpass'){if(!AC)return;if(!ruidoBuf){ruidoBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=ruidoBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ruidoBuf;f.type=tipo;f.frequency.value=fq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(AC.destination);s.start(t);s.stop(t+dur)}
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
const som=n=>{if(mudo||!AC)return;SONS[n](AC.currentTime+.005)};
const MUS={
  mundo:{bpm:98,mel:[69,0,73,76,0,74,73,0,71,0,74,78,0,76,74,0,73,0,76,81,0,79,76,0,74,73,71,0,69,0,0,0],bx:[45,40,50,45]},
  luta:{bpm:132,mel:[64,0,64,67,0,69,70,0,69,67,0,64,0,62,64,0,64,0,67,71,0,70,69,0,67,0,66,67,0,64,0,0],bx:[40,43,45,38]},
  chefe:{bpm:146,mel:[52,0,53,52,0,59,58,0,57,0,53,52,0,50,52,0,64,63,0,59,0,58,57,0,53,0,52,0,51,52,0,0],bx:[28,29,33,27]}
};
const hz=m=>440*2**((m-69)/12);
function musica(n){if(faixa===n)return;faixa=n;passo=0;prox=0}
setInterval(()=>{if(!AC||mudo||semMusica||!faixa||document.hidden)return;const M=MUS[faixa],dt=60/M.bpm/4;if(prox<AC.currentTime)prox=AC.currentTime+.05;
  while(prox<AC.currentTime+.25){const i=passo%32,p=i%8,r=M.bx[(passo>>4)%M.bx.length],n=M.mel[i];
    if(p===0||p===3)nota(hz(r+12),prox,.16,'triangle',.11,hz(r));if(p===6)ruido(prox,.05,.04,1500);ruido(prox,.025,i%2?.008:.016,8000,'highpass');
    if(n&&(passo>>5)%4!==3)nota(hz(n),prox,dt*1.7,'square',.017);prox+=dt;passo++}},90);
document.addEventListener('pointerdown',liga,true);document.addEventListener('keydown',liga,true);
