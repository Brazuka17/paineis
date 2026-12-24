// Dados do mundo pequeno de teste: um mapa só. T árvore, "," mato alto, = trilha, ~ água, f flor, H casa, . grama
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
  {id:'jurema',x:11,y:11,n:'Jurema',cor:['#358f45','#ffc93a','#7a4c2c'],time:[['tatuira',5],['ararajo',5]],pr:40,diz:'Dupla que se dá bem bate mais forte. Dupla que briga só atrapalha. Quer ver?',fim:'Lute sempre com a mesma dupla: o laço cresce e o combo desanda menos.'},
  {id:'bento',x:7,y:11,n:'Bento',cor:['#2c7fd1','#2a1a2e','#c08d62'],time:[['capibrejo',7],['redemunho',7],['tatuira',7]],pr:60,diz:'Eu bloqueio tudo. Nunca precisei esquivar na vida.',fim:'Tá. Talvez esquivar sirva para alguma coisa.'},
  {id:'caio',x:10,y:5,n:'Caiçara',cor:['#2a1a2e','#d8452b','#a8714a'],time:[['jaguareu',8],['jacarumbo',8],['guaralume',8],['murucuta',8]],pr:90,diz:'Lá em cima dorme um gigante. Primeiro, passe por mim.',fim:'Pode subir. Leve garapa. Muita garapa.'},
  {id:'chefe',x:8,y:2,n:'Mapingor',bicho:'mapingor',time:[['mapingor',10]],pr:200,diz:'O chão treme. Um olho enorme se abre e encara você.'}
];
// criaturas soltas no mato: dá para ver quem é e escolher a luta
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
const ANDA={fx:0,fy:0,t:1,dir:0};
