// Cores com sentido: cada conjunto e cada lendário tem a sua família de cor, no ícone, na roupa, na arma e no escudo. [cor principal, detalhe]
// gelo e raio são azuis, cada um no seu tom; fogo e sangue, vermelhos e laranjas; mata e veneno, verdes; luz, dourados; morte, roxos e osso
const CORES={muralha:['#e3b440','#7d3b22'],juramento:['#b51d26','#e8c07a'],trovao:['#1e86e0','#ffe04a'],
  inverno:['#a6e4ff','#ffffff'],tempestade:['#2c50e6','#6ff0ff'],brasa:['#e2421a','#ffc23a'],
  falcao:['#a8642a','#f4e6c4'],armadilhas:['#74803a','#ff9a3a'],matilha:['#6d7886','#e8edf2'],
  aurora:['#f5a78c','#fff0b8'],sol:['#ffcc1c','#ffffff'],espinhos:['#3f7a34','#d8486a'],
  cortes:['#cdd6e0','#d8323c'],sombra:['#40356e','#b48cff'],vibora:['#5fbf22','#e6ff6a'],
  legiao:['#d9cda8','#5e4a86'],ossos:['#7a45c4','#ece2c4'],peste:['#7d1236','#ff5a7a'],
  urso:['#7d4d26','#e8cfa0'],coracao:['#2c9a4c','#c8f07a'],lua:['#a9b8ea','#ffffff']};
for(const k in SETS){SETS[k].c=CORES[k][0];SETS[k].c2=CORES[k][1]}
// lendários sem conjunto, pelo que fazem. Os três com desenho próprio (Égide, Cálice, Quebra-Mundos) ficam com ele
const COR_LEND={espada:['#2f7fe8','#ffe14a'],martelo:['#a06a34','#f0cc7a'],machadog:['#a81c28','#ffb0a0'],adaga:['#4b4670','#b8c6e8'],arco:['#3aa0b4','#f4f0dc'],cajado:['#4fc4a4','#f0fff4'],escudo:['#8c4a3a','#ffd08a'],elmo:['#c8502a','#ffd34a'],peitoral:['#5a7a94','#e0f0ff'],tunica:['#5a7a94','#e0f0ff'],botas:['#58b8d8','#ffffff'],amuleto:['#e0522a','#ffd34a']};
const corS=s=>s.cj?CORES[s.cj]:s.r===4&&!s.l&&COR_LEND[s.i]||null;
// troca a cor de um ponto do desenho: guarda luz e sombra, deixa couro e madeira como estão, e põe o detalhe no que era claro ou dourado
const tinge=(g,c,c2)=>{const mx=Math.max(...g),mn=Math.min(...g),sa=mx?(mx-mn)/mx:0,l=(.3*g[0]+.55*g[1]+.15*g[2])/255,[R,G,A]=g;
  if(R>G&&G>=A&&sa>.3&&sa<.78&&mx<165)return g;const ouro=R>150&&G>95&&A<G*.8&&sa>.35,a=ouro?hx(c2):hx(c),k=ouro?l*1.55:l*1.9;
  return a.map((v,i)=>{const b=Math.min(255,v*Math.min(1.12,k)+(k<.35?6:0)),br=ouro?0:Math.max(0,(l-.6)/.4);return Math.max(0,Math.min(255,b+(hx(c2)[i]-b)*br*.75))|0})};
// ---------- ícones: o desenho do dono, na cor do conjunto. Pinta uma vez e guarda; enquanto pinta, mostra o original ----------
const icoT={},icoF={};
function icoCor(s,arte){const c=corS(s);if(!c||!arte)return arte;const k=(s.cj||'l')+'|'+s.i+'|'+arte.length+arte.slice(-24);if(icoT[k])return icoT[k];if(icoF[k])return arte;icoF[k]=1;const m=new Image();
  m.onload=()=>{try{const q=document.createElement('canvas');q.width=m.naturalWidth;q.height=m.naturalHeight;const g=q.getContext('2d');g.drawImage(m,0,0);const d=g.getImageData(0,0,q.width,q.height),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]>8){const r=tinge([p[i],p[i+1],p[i+2]],...c);p[i]=r[0];p[i+1]=r[1];p[i+2]=r[2]}g.putImageData(d,0,0);icoT[k]=q.toDataURL();mudouInv=true}catch{}};m.src=arte;return arte}
// ---------- boneco: as partes da roupa da classe seguem a peça vestida ----------
const recorta=(l,c)=>!c?l:(l||[]).map(p=>{const q=[...p];q[6]=hexDe(tinge(hx(p[6]),...c));if(p[7]&&p[7].az===undefined)q[7]={...p[7],c:c[0],rc:1};return q});
const hexDe=g=>'#'+g.map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
