// Dados do mundo pequeno de teste: um mapa só. T árvore, "," mato alto, = trilha, ~ água, f flor, H casa, V barraca, # cerca, . grama
const MAPA=`TTTTTTTTTTTTTTTTTT
TTTTTT......TTTTTT
TTTTT...==...TTTTT
TTTT....==....TTTT
TTTTTTT.==.TTTTTTT
TT,,,,T.==.T~~~~TT
T,,,,,,.==..~~~~~T
T,,,,,,.==..~~~~~T
T.,,,,..==...~~~.T
T..,,.f.======...T
T.ff....======###T
T.f.====....==...T
T###====fff.==,,,T
T~~..==..T..==,,,T
T~~~.==.TTT.==,,,T
T~~..==..T..==,,,T
T....========...,T
T.HHH==.VVV.==ff.T
T.HHH==.f...==###T
T....===========.T
TT..f.......f..TTT
TTTTTTTTTTTTTTTTTT`.split('\n');
const MW=18,MH=MAPA.length,Q=16;
const cel=(x,y)=>MAPA[y]?.[x]||'T';
// NPCs: rastreadores desafiam quem fala com eles
const GENTE=[
  {id:'nila',x:4,y:19,n:'Dona Nilá',cor:['#e9d8ad','#7650b5','#5a3a2a']},
  {id:'ze',x:9,y:18,n:'Seu Zé',cor:['#c8402e','#f3e3b4','#8a5a3c']},
  {id:'jurema',x:11,y:11,n:'Jurema',cor:['#358f45','#ffc93a','#7a4c2c'],time:[['tatuira',6],['ararajo',6]],pr:40,diz:'Dupla que se dá bem bate mais forte. Dupla que briga só atrapalha. Quer ver?',fim:'Lute sempre com a mesma dupla: o laço cresce e o combo desanda menos.'},
  {id:'bento',x:7,y:11,n:'Bento',cor:['#2c7fd1','#2a1a2e','#c08d62'],time:[['capibrejo',9],['redemunho',9],['tatuira',9]],pr:60,diz:'Eu bloqueio tudo. Nunca precisei esquivar na vida.',fim:'Tá. Talvez esquivar sirva para alguma coisa.'},
  {id:'caio',x:10,y:5,n:'Caiçara',cor:['#2a1a2e','#d8452b','#a8714a'],time:[['jaguareu',11],['jacarumbo',11],['guaralume',11],['murucuta',11]],pr:90,diz:'Lá em cima dorme um gigante. Primeiro, passe por mim.',fim:'Pode subir. Leve garapa. Muita garapa.'},
  {id:'placa',x:7,y:18,n:'Placa',placa:1,diz:'Clareira do Ipê. Mato da direita: nível 2 a 4. Mato da esquerda: nível 6 ou mais, e cresce com o seu time. Ao norte: não acorde o gigante.'},
  {id:'chefe',x:8,y:2,n:'Mapingor',bicho:'mapingor',time:[['mapingor',14]],pr:200,diz:'O chão treme. Um olho enorme se abre e encara você.'}
];
// criaturas soltas no mato: dá para ver quem é e escolher a luta
const ZONAS=[{x0:12,y0:11,x1:17,y1:17,lv:[2,4],b:['tatuira','capibrejo','ararajo','ipezim','tuiuvento','tamanduque'],raro:'jacarumbo',n:4},{x0:1,y0:5,x1:7,y1:9,lv:[6,9],sobe:1,b:['redemunho','murucuta','guaralume','ipezim','ararajo','tamanduque'],raro:'jaguareu',muito:'mulabrasa',n:5}];
let brilhos=[],chao=null;
const sorteia=a=>a[Math.random()*a.length|0];
function nasce(z){for(let i=0;i<60;i++){const x=z.x0+(Math.random()*(z.x1-z.x0)|0),y=z.y0+(Math.random()*(z.y1-z.y0)|0);if(cel(x,y)!==','||brilhos.some(b=>b.x===x&&b.y===y)||(S&&S.x===x&&S.y===y))continue;
  const r=Math.random(),forte=z.sobe&&S?Math.max(...S.time.map(c=>c.lv))-3:0,lv=Math.max(z.lv[0]+(Math.random()*(z.lv[1]-z.lv[0]+1)|0),forte+(Math.random()*3|0)),id=formaNoNivel(r<.05&&z.muito?z.muito:r<.17?z.raro:sorteia(z.b),lv);brilhos.push({x,y,px:x,py:y,z,id,lv,t:Math.random()*3000});return}}
function povoa(){brilhos=[];for(const z of ZONAS)for(let i=0;i<z.n;i++)nasce(z)}

function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
// chão em azulejos de 16x16 com poucas cores, como nos portáteis de 8 bits
const LIMA=['#a8e858','#78c830','#3c8c20'],CLARO=['#e8f8d8','#b8d0b0','#88a088'];
function gramaTile(g,X,Y,r){for(let j=0;j<16;j++)for(let i=0;i<16;i++){g.fillStyle=(i+j)&1?LIMA[0]:LIMA[1];g.fillRect(X+i,Y+j,1,1)}g.fillStyle=LIMA[2];for(const[a,b]of[[1,3],[9,3],[5,11],[13,11]]){g.fillRect(X+a,Y+b,2,1);g.fillRect(X+(a+3)%16,Y+b-1,1,1)}}
function trilhaTile(g,X,Y,r){g.fillStyle=CLARO[0];g.fillRect(X,Y,16,16);for(let i=0;i<5;i++){g.fillStyle=CLARO[1+(r()<.35)];g.fillRect(X+r()*14|0,Y+r()*15|0,1+(r()<.4),1)}}
function pintaChao(){
  const c=document.createElement('canvas');c.width=MW*Q;c.height=MH*Q;const g=c.getContext('2d'),r=rng(91);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const X=x*Q,Y=y*Q,k=cel(x,y),tr='=HV'.includes(k)||(k==='.'&&'HV'.includes(cel(x,y-1)));
    if(!tr){gramaTile(g,X,Y,r);continue}trilhaTile(g,X,Y,r);
    g.fillStyle=LIMA[2];const v=(a,b)=>{const q=cel(x+a,y+b);return'=HV'.includes(q)||(q==='.'&&'HV'.includes(cel(x+a,y+b-1)))};
    for(let i=0;i<16;i+=2){if(!v(0,-1))g.fillRect(X+i,Y,1,1);if(!v(0,1))g.fillRect(X+i,Y+15,1,1);if(!v(-1,0))g.fillRect(X,Y+i,1,1);if(!v(1,0))g.fillRect(X+15,Y+i,1,1)}}
  return c}
function pintaAgua(f){
  const c=document.createElement('canvas');c.width=MW*Q;c.height=MH*Q;const g=c.getContext('2d'),r=rng(8);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(cel(x,y)!=='~')continue;const X=x*Q,Y=y*Q;g.fillStyle='#5868e0';g.fillRect(X,Y,Q,Q);
    for(let j=0;j<16;j+=4)for(let i=0;i<16;i++){const q=(i+j*2+f*4)%16;g.fillStyle=q<5?'#a8c0ff':q===7?'#3848b0':'#5868e0';g.fillRect(X+i,Y+j+((i+f*4+j)%8<4?0:1),1,1)}
    for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]])if(cel(x+a,y+b)!=='~')for(let i=0;i<16;i++)for(let d=0;d<3;d++){const u=a?(a<0?d:15-d):i,w=b?(b<0?d:15-d):i;g.fillStyle=d===2?'#2c3890':['#68687c','#48485c','#8c8ca0'][(i*3+d*5+x)%3];g.fillRect(X+u,Y+w,1,1)}}
  return c}
const ANDA={fx:0,fy:0,t:1,dir:0};
