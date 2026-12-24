// Mundo pequeno de teste: um mapa só. T árvore, "," mato alto, = trilha, ~ água, f flor, H casa, . grama
const MAPA=`TTTTTTTTTTTTTTTTTT
TTTTTT......TTTTTT
TTTTT...==...TTTTT
TTTT....==....TTTT
TTTTTTT.==.TTTTTTT
TT,,,,T.==.T~~~~TT
T,,,,,,.==..~~~~~T
T,,,,,,.==..~~~~~T
T.,,,,..==...~~~.T
T..,,...======...T
T.......======.f.T
T.f.====....==...T
T...====....==,,,T
T~~..==..T..==,,,T
T~~~.==.TTT.==,,,T
T~~..==..T..==,,,T
T....========...,T
T.HHH==.....==.f.T
T.HHH==.f...==...T
T....===========.T
TT..f.......f..TTT
TTTTTTTTTTTTTTTTTT`.split('\n');
const MW=18,MH=MAPA.length,Q=16;
const cel=(x,y)=>MAPA[y]?.[x]||'T';
// NPCs: rastreadores desafiam quem fala com eles
const GENTE=[
  {id:'nila',x:4,y:19,n:'Dona Nilá',cor:['#e9d8ad','#7650b5','#5a3a2a']},
  {id:'ze',x:9,y:18,n:'Seu Zé',cor:['#c8402e','#f3e3b4','#8a5a3c']},
  {id:'jurema',x:11,y:11,n:'Jurema',cor:['#358f45','#ffc93a','#7a4c2c'],time:[['tatuira',5],['ararajo',5]],pr:40,diz:'Dois elementos juntos batem mais forte. Quer ver?',fim:'Guardou a lição? Combo gasta 2 de Inspiração.'},
  {id:'bento',x:7,y:11,n:'Bento',cor:['#2c7fd1','#2a1a2e','#c08d62'],time:[['capibrejo',7],['redemunho',7]],pr:60,diz:'Eu bloqueio tudo. Nunca precisei esquivar na vida.',fim:'Tá. Talvez esquivar sirva para alguma coisa.'},
  {id:'caio',x:10,y:5,n:'Caiçara',cor:['#2a1a2e','#d8452b','#a8714a'],time:[['jaguareu',8],['jacarumbo',8],['guaralume',8]],pr:90,diz:'Lá em cima dorme um gigante. Primeiro, passe por mim.',fim:'Pode subir. Leve garapa. Muita garapa.'},
  {id:'chefe',x:8,y:2,n:'Mapingor',bicho:'mapingor',time:[['mapingor',10]],pr:200,diz:'O chão treme. Um olho enorme se abre e encara você.'}
];
// brilhos no mato: a cor mostra o elemento, então dá para escolher a luta
const ZONAS=[{x0:12,y0:11,x1:17,y1:17,lv:[3,5],b:['tatuira','capibrejo','ararajo','ipezim','tuiuvento','tamanduque'],raro:'jacarumbo',n:4},{x0:1,y0:5,x1:7,y1:9,lv:[6,8],b:['redemunho','murucuta','guaralume','ipezim','ararajo','tamanduque'],raro:'jaguareu',muito:'mulabrasa',n:5}];
let brilhos=[],chao=null;
const sorteia=a=>a[Math.random()*a.length|0];
function nasce(z){for(let i=0;i<60;i++){const x=z.x0+(Math.random()*(z.x1-z.x0)|0),y=z.y0+(Math.random()*(z.y1-z.y0)|0);if(cel(x,y)!==','||brilhos.some(b=>b.x===x&&b.y===y)||(S&&S.x===x&&S.y===y))continue;
  const r=Math.random(),id=r<.05&&z.muito?z.muito:r<.17?z.raro:sorteia(z.b);brilhos.push({x,y,px:x,py:y,z,id,lv:z.lv[0]+(Math.random()*(z.lv[1]-z.lv[0]+1)|0),t:Math.random()*3000});return}}
function povoa(){brilhos=[];for(const z of ZONAS)for(let i=0;i<z.n;i++)nasce(z)}

function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function pintaChao(){
  const c=document.createElement('canvas');c.width=MW*Q;c.height=MH*Q;const g=c.getContext('2d'),r=rng(91);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const X=x*Q,Y=y*Q,k=cel(x,y);
    g.fillStyle='#6db04f';g.fillRect(X,Y,Q,Q);for(let i=0;i<5;i++){g.fillStyle=r()<.5?'#7cc05b':'#5c9d45';const a=X+(r()*14|0),b=Y+(r()*14|0);g.fillRect(a,b,1,2);g.fillRect(a+1,b+1,1,1)}
    const viz=(t)=>[[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>cel(x+a,y+b)===t||(t==='='&&cel(x+a,y+b)==='H'));
    if(k==='='){g.fillStyle='#dcb878';g.fillRect(X,Y,Q,Q);for(let i=0;i<6;i++){g.fillStyle=r()<.5?'#cfa764':'#e8c98e';g.fillRect(X+r()*14|0,Y+r()*14|0,2,1)}
      const v=viz('=');for(let i=0;i<Q;i+=2){const h=1+(r()*3|0);g.fillStyle='#6db04f';if(!v[0])g.fillRect(X+i,Y,2,h);if(!v[2])g.fillRect(X+i,Y+Q-h,2,h);if(!v[3])g.fillRect(X,Y+i,h,2);if(!v[1])g.fillRect(X+Q-h,Y+i,h,2);g.fillStyle='#b08a4c';if(!v[0])g.fillRect(X+i,Y+h,2,1)}}
    if(k==='~'){g.fillStyle='#3a8fd0';g.fillRect(X,Y,Q,Q);const v=viz('~');g.fillStyle='#2f7bbb';for(let i=0;i<3;i++)g.fillRect(X+r()*10|0,Y+r()*15|0,5,1);
      for(let i=0;i<Q;i+=2){const h=2+(r()*2|0);g.fillStyle='#8a6a3e';if(!v[0]){g.fillRect(X+i,Y,2,h+2);g.fillStyle='#6db04f';g.fillRect(X+i,Y,2,h);g.fillStyle='#9fdcf5';g.fillRect(X+i,Y+h+2,2,1)}g.fillStyle='#9fdcf5';if(!v[2])g.fillRect(X+i,Y+Q-h+1,2,1);if(!v[3])g.fillRect(X+h-1,Y+i,1,2);if(!v[1])g.fillRect(X+Q-h,Y+i,1,2);g.fillStyle='#6db04f';if(!v[2])g.fillRect(X+i,Y+Q-h+2,2,h);if(!v[3])g.fillRect(X,Y+i,h-1,2);if(!v[1])g.fillRect(X+Q-h+1,Y+i,h,2)}}
    if(k==='f')for(const[a,b,q]of[[3,4,'#ff8fb8'],[10,7,'#fff3c4'],[5,11,'#ffc93a'],[12,2,'#ff8fb8']]){g.fillStyle='#3d7a38';g.fillRect(X+a,Y+b+2,1,2);g.fillStyle=q;g.fillRect(X+a-1,Y+b,3,2);g.fillRect(X+a,Y+b-1,1,4);g.fillStyle='#d8452b';g.fillRect(X+a,Y+b,1,1)}
  }return c}
const TUFO=(()=>{const c=document.createElement('canvas');c.width=16;c.height=18;const g=c.getContext('2d'),r=rng(5);for(let i=0;i<34;i++){const x=r()*15|0,y=r()*9|0,h=6+(r()*5|0);g.fillStyle=['#2f7a3a','#3f9445','#58ad4c','#256430'][i&3];g.fillRect(x,y+4,1,h);g.fillRect(x+(i&1?1:-1),y+2,1,3)}g.clearRect(0,17,16,1);return c})();
const ARV=(()=>{const c=document.createElement('canvas');c.width=30;c.height=36;const g=c.getContext('2d'),r=rng(12);g.fillStyle='#0003';el(g,15,33,10,2);g.fillStyle='#6a4630';g.fillRect(12,22,6,11);g.fillStyle='#8a5e3e';g.fillRect(12,22,2,11);
  for(const[x,y,q,k]of[[15,16,13,'#1d5a35'],[14,14,12,'#2c7a42'],[12,11,9,'#3f9650'],[10,8,5,'#63b75c']]){g.fillStyle=k;el(g,x,y,q,q)}for(let i=0;i<60;i++){const a=r()*7,d=r()*11;g.fillStyle=r()<.5?'#1d5a35':'#63b75c';g.fillRect(15+Math.cos(a)*d|0,14+Math.sin(a)*d|0,2,1)}return c})();
function casa(g,X,Y){g.fillStyle='#0003';g.fillRect(X+2,Y+30,46,4);g.fillStyle='#f3e3c4';g.fillRect(X+3,Y+8,42,24);g.fillStyle='#d9c096';g.fillRect(X+3,Y+28,42,4);g.fillStyle='#2f6f8f';g.fillRect(X+20,Y+16,9,16);g.fillStyle='#1d4a63';g.fillRect(X+20,Y+16,2,16);g.fillStyle='#ffc93a';g.fillRect(X+26,Y+24,1,2);
  for(const a of[8,34]){g.fillStyle='#2f6f8f';g.fillRect(X+a,Y+15,8,8);g.fillStyle='#bfeaf5';g.fillRect(X+a+1,Y+16,6,6);g.fillStyle='#2f6f8f';g.fillRect(X+a+3,Y+15,1,8)}
  for(let j=0;j<16;j++){g.fillStyle=j%4===3?'#8e2f22':j%2?'#c5492f':'#d8603d';g.fillRect(X-1+(j<4?4-j:0),Y-8+j,50-(j<4?(4-j)*2:0),1)}}
// boneco 16x20 desenhado em blocos; dir 0 baixo 1 cima 2 esquerda 3 direita
function boneco(g,X,Y,dir,f,[chap,roupa,pele]){X|=0;Y|=0;const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(X+(dir===3?16-x-w:x),Y+y,w,h)};
  g.fillStyle='#0003';el(g,X+8,Y+19,6,2);const o='#1b1026',p=f===1?1:f===3?-1:0;
  R(o,4,15,8,4);R('#3a3a5a',5,14,3,4+(p>0?0:1));R('#3a3a5a',8,14,3,4+(p<0?0:1));
  R(o,3,9,10,7);R(roupa,4,9,8,6);R('#0002',4,13,8,2);
  if(dir<2){R(pele,2,10+(p>0?1:0),2,4);R(pele,12,10+(p<0?1:0),2,4)}else R(pele,7+p*2,10,2,4);
  R(o,3,2,10,8);R(pele,4,3,8,6);if(dir===1)R('#2a1a1e',4,3,8,6);else{R('#2a1a1e',4,3,8,1);if(dir===0){R(o,5,6,1,2);R(o,10,6,1,2)}else R(o,5,6,1,2)}
  R(o,1,2,14,3);R(chap,2,2,12,2);R(o,4,-1,8,3);R(chap,5,0,6,2)}

const ANDA={fx:0,fy:0,t:1,dir:1};
function mundo(t){
  chao||=pintaChao();
  const k=ANDA.t,jx=(S.x-ANDA.fx*(1-k))*Q,jy=(S.y-ANDA.fy*(1-k))*Q;
  const lim=(v,t,m)=>m<=t?(m-t)/2:Math.max(0,Math.min(m-t,v));
  const cxx=Math.round(lim(jx+8-W/2,W,MW*Q)),cyy=Math.round(lim(jy+8-H/2,H,MH*Q));CAM.x=cxx;CAM.y=cyy;
  cx.fillStyle='#1d5a35';cx.fillRect(0,0,W,H);cx.save();cx.translate(-cxx,-cyy);cx.drawImage(chao,0,0);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(cel(x,y)==='~'){const q=(t/420+x*3+y*5)%9|0;if(q<3){cx.fillStyle='#8fd0f2';cx.fillRect(x*Q+3+q*2,y*Q+5+((x*7+y)%6),4,1)}}
  casa(cx,2*Q,17*Q);
  const ent=[];for(const n of GENTE)if(!(n.id==='chefe'&&S.f.chefe))ent.push({y:n.y*Q,d:()=>{if(n.bicho){cx.fillStyle='#0004';el(cx,n.x*Q+16,n.y*Q+14,18,4);cx.drawImage(sprite(n.bicho).img,n.x*Q-16,n.y*Q-48+(Math.sin(t/600)*1.5|0))}
    else{boneco(cx,n.x*Q,n.y*Q-5,n.olha||0,0,n.cor);if(n.time&&!S.f[n.id]){const b=Math.sin(t/250)*1.5|0;cx.fillStyle='#1b1026';cx.fillRect(n.x*Q+5,n.y*Q-19+b,6,10);cx.fillStyle='#ffc93a';cx.fillRect(n.x*Q+7,n.y*Q-18+b,2,5);cx.fillRect(n.x*Q+7,n.y*Q-12+b,2,2)}}}});
  for(const b of brilhos)ent.push({y:b.y*Q-2,d:()=>{const X=b.px*Q+8,Y=b.py*Q+4+Math.sin(t/300+b.t)*2,c=CORES[BICHOS[b.id].t];cx.fillStyle=hexa(c[1],.28);el(cx,X,Y,8,8);cx.fillStyle=c[0];el(cx,X,Y,5,5);cx.fillStyle=c[1];el(cx,X-1,Y-1,3,3);cx.fillStyle='#1b1026';if((t/1400+b.t|0)%5){cx.fillRect(X-3|0,Y-1|0,1,2);cx.fillRect(X+1|0,Y-1|0,1,2)}}});
  ent.push({y:jy+.5,d:()=>boneco(cx,Math.round(jx),Math.round(jy)-5,ANDA.dir,k<1?((k*2|0)?1:3):0,['#ffc93a','#d8452b','#b57d4b'])});
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=cel(x,y);if(c===',')ent.push({y:y*Q+3,d:()=>{const m=(Math.sin(t/500+x)*1|0);cx.drawImage(TUFO,x*Q+m,y*Q)}});if(c==='T')ent.push({y:y*Q+1,d:()=>cx.drawImage(ARV,x*Q-7,y*Q-19)})}
  ent.sort((a,b)=>a.y-b.y);for(const e of ent)e.d();
  // vaga-lumes e folhas
  for(let i=0;i<14;i++){const x=(i*61+t/40*(1+i%3)*.6)%(MW*Q),y=(i*97+Math.sin(t/900+i)*14+t/90)%(MH*Q);cx.fillStyle=i%2?'#ffe27a':'#8ede5a';cx.fillRect(x|0,y|0,i%2?1:2,1)}
  cx.restore()}
const CAM={x:0,y:0};
