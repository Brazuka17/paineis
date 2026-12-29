// Paletas em três camadas: [base 60% (aço, couro, linho, tecido escuro), tema 30% (manto, ombreira, peito), detalhe 10% (borda, fivela, runa)]
// gelo e raio são azuis, cada um no seu tom; fogo e sangue, vermelhos; mata e veneno, verdes; luz, linho e ouro; morte, roxos e osso
const CORES={muralha:['#6b727d','#c2912f','#ffe9a8'],juramento:['#3d3d46','#b01f2a','#e8bc6a'],trovao:['#4b5668','#1f78dc','#ffe04a'],
  inverno:['#5f768c','#a6e4ff','#ffffff'],tempestade:['#17214a','#2748c4','#4ff0ff'],brasa:['#332926','#d5431a','#ffb52e'],
  falcao:['#5c3f27','#c48a3a','#f6ecd0'],armadilhas:['#3d3b35','#7c8a3e','#ff9a3a'],matilha:['#30353e','#7f8c9a','#d4e6f6'],
  aurora:['#efe8da','#dc9c8c','#ffb23e'],sol:['#e4dcc6','#c98a22','#ffd633'],espinhos:['#4c3c2c','#417e36','#ee5a84'],
  cortes:['#3c424c','#cdd5de','#e8353f'],sombra:['#211d30','#4f4090','#b98cff'],vibora:['#25282d','#3f8a20','#a4ff3e'],
  legiao:['#3b3542','#dccfae','#8fe6c0'],ossos:['#2b2238','#7343bc','#efe4c4'],peste:['#38322f','#861a3e','#e6d8b8'],
  urso:['#4b3422','#a26c38','#ecd2a2'],coracao:['#50392a','#2f9a4a','#c8f07a'],lua:['#3a4362','#a4b4ea','#ffffff']};
for(const k in SETS)SETS[k].c=CORES[k][1];
// lendários sem conjunto, pelo que fazem. Os três com desenho próprio (Égide, Cálice, Quebra-Mundos) ficam com ele
const COR_LEND={espada:['#4b5668','#2f7fe8','#ffe14a'],martelo:['#4a4038','#a06a34','#f0cc7a'],machadog:['#3a3438','#a81c28','#ffb0a0'],adaga:['#2c2a3a','#5b5684','#b8c6e8'],arco:['#4a3a2a','#3aa0b4','#f4f0dc'],cajado:['#38504a','#4fc4a4','#f0fff4'],escudo:['#4c4a4a','#9c4e3a','#ffd08a'],elmo:['#3e3430','#c8502a','#ffd34a'],peitoral:['#46525e','#5f88aa','#e0f0ff'],tunica:['#46525e','#5f88aa','#e0f0ff'],botas:['#3e5560','#58b8d8','#ffffff'],amuleto:['#4a2a22','#e0522a','#ffd34a']};
const corS=s=>s.cj?CORES[s.cj]:s.r===4&&!s.l&&COR_LEND[s.i]||null;
const lumi=g=>(.3*g[0]+.55*g[1]+.15*g[2])/255,mescla=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),hexDe=g=>'#'+g.map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
// sombra vira base, meio-tom vira tema, ouro e brilho viram detalhe. Couro e madeira ficam
const tinge=(g,[b,p,a],tudo)=>{const mx=Math.max(...g),mn=Math.min(...g),sa=mx?(mx-mn)/mx:0,l=lumi(g),[R,G,A]=g;if(!tudo&&R>G&&G>=A&&sa>.3&&sa<.78&&mx<165)return g;
  if(R>150&&G>95&&A<G*.8&&sa>.35)return hx(a).map(v=>Math.min(255,v*Math.min(1.1,l*1.6)));if(l>.66)return mescla(hx(p),hx(a),Math.min(.85,(l-.66)*2.8)).map(v=>Math.min(255,v*1.05));
  const k=Math.min(1,Math.max(0,(l-.14)/.16));return mescla(hx(b).map(v=>v*Math.min(1,.25+l*3.2)),hx(p).map(v=>Math.min(255,v*Math.min(1.12,.35+l*1.75))),k)};
// arma: lâmina de aço ou osso e cabo escuro ficam como são; só a pedra, o brilho e a runa levam a cor do conjunto
const armaTom=(g,[b,p,a])=>{const mx=Math.max(...g),mn=Math.min(...g),sa=mx?(mx-mn)/mx:0,l=lumi(g),[R,G,A]=g;if(R>G&&G>=A&&sa>.3){if(R>150&&G>95&&sa<.8&&l>.42)return hx(p).map(v=>v*Math.min(1.15,l*1.7));return g.map(v=>v*.86)}if(sa<.24)return g;return mescla(hx(p),hx(a),Math.min(1,Math.max(0,(l-.25)*2))).map(v=>Math.min(255,v*Math.min(1.1,.5+l)))};
// ---------- o que cada classe leva na cabeça, no peito e na mão esquerda: nome, desenho e silhueta ----------
const CLN={elmo:{mago:'Capuz',curandeiro:'Tiara',ladino:'Capuz',necromante:'Capuz',cacador:'Capuz',druida:'Galhada'},escudo:{mago:'Orbe',curandeiro:'Tomo',necromante:'Lampião',ladino:'Segunda adaga',cacador:'Aljava',druida:'Totem'},peitoral:{cacador:'Colete',ladino:'Colete'}},
  CLI={elmo:{mago:'capuz',curandeiro:'capuz',ladino:'capuz',necromante:'capuz',cacador:'capuzv',druida:'capuzv'},escudo:{mago:'orbe',curandeiro:'tomo',necromante:'lampiao',ladino:'adaga2',cacador:'aljava',druida:'totem'},peitoral:{guardiao:'placas',cacador:'colete',ladino:'colete'}};
const clDe=s=>s?.cj?SETS[s.cj].cl:(typeof S!=='undefined'&&S?.cl)||'';
const NOME0={};for(const k in CLN){const n0=NOME0[k]=IT[k].n;Object.defineProperty(IT[k],'n',{get:()=>CLN[k][clDe()]||n0,enumerable:true,configurable:true})}
const tipoN=s=>CLN[s.i]?.[clDe(s)]||NOME0[s.i]||IT[s.i].n;
// ---------- ícones: pinta uma vez e guarda; enquanto pinta, mostra o original ----------
const icoT={},icoF={};
function icoCor(s,arte){if(s.l)return arte;const d=CLI[s.i]?.[clDe(s)],m=!s.cj&&s.r!==4&&d?matDe(s)[2]:'',c=corS(s)||m&&[claro(m,-.55),claro(m,-.08),claro(m,.55)];if(d)arte=`arte-ui/i_${d}.webp`;if(!c||!arte)return arte;const k=c.join()+'|'+s.i+'|'+arte.length+arte.slice(-24);if(icoT[k])return icoT[k];if(icoF[k])return arte;icoF[k]=1;const im=new Image(),arma=EQ[s.i].eq==='arma';
  im.onload=()=>{try{const q=document.createElement('canvas');q.width=im.naturalWidth;q.height=im.naturalHeight;const g=q.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,q.width,q.height),p=D.data,tudo=d==='colete'||d==='aljava';for(let i=0;i<p.length;i+=4)if(p[i+3]>8){const o=[p[i],p[i+1],p[i+2]],r=arma||d==='adaga2'?armaTom(o,c):tinge(o,c,tudo);p[i]=r[0];p[i+1]=r[1];p[i+2]=r[2]}g.putImageData(D,0,0);icoT[k]=q.toDataURL();mudouInv=true}catch{}};im.src=arte;return arte}
// ---------- tecido dos conjuntos: a textura da classe (atlas 40) repintada nas três camadas. Uma camada pronta por conjunto, sem custo no desenho ----------
const PARTE={guardiao:(r,g,b,sa,l,u,v)=>r>g&&g>b&&sa>.32?l>.34?2:3:u>.24&&u<.76&&v>.3&&v<.8?1:0,
  mago:(r,g,b,sa,l,u)=>(g+b)/2-r>45&&l>.36?2:Math.abs(u-.5)<.19?1:0,
  cacador:(r,g,b,sa,l,u,v)=>r>g*1.12?l>.5?2:3:v<.24||Math.abs(u-.5)<.2?1:0,
  curandeiro:(r,g,b,sa,l)=>g>r*1.03&&g>b*1.18?1:r>g&&g>b&&sa>.34?2:0,
  ladino:(r,g,b,sa,l,u)=>r>b*1.6&&l>.26?2:Math.abs(u-.5)<.24?1:0,
  necromante:(r,g,b,sa,l,u)=>sa<.2&&l>.36?2:r-g>7&&b-g>7&&l>.17||Math.abs(u-.5)<.2?1:0,
  druida:(r,g,b,sa,l)=>g>r*1.04&&g>b*1.25?1:l>.42&&sa>.25?2:0};
const TRAJES=[...Object.keys(SETS).map(k=>['cj_'+k,SETS[k].cl,CORES[k]]),...Object.keys(PARTE).map(cl=>['le_'+cl,cl,COR_LEND.peitoral])];
function pintaTraje([,cl,co]){const d=abrePal(ROUPA[cl],LG*LG),n=LG*LG,q=new Uint8Array(n),so=[0,0,0],qt=[0,0,0],f=PARTE[cl],C=co.map(hx);for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=lumi([r,g,b]);q[i]=f(r,g,b,mx?(mx-mn)/mx:0,l,(i%LG)/LG,(i/LG|0)/LG);if(q[i]<3){so[q[i]]+=l;qt[q[i]]++}}
  const me=so.map((s,k)=>s/(qt[k]||1)||.3);for(let i=0;i<n;i++){const k=q[i];if(k>2)continue;const x=Math.max(.38,Math.min(1.7,lumi([d[i*4],d[i*4+1],d[i*4+2]])/me[k]));for(let j=0;j<3;j++){const v=C[k][j];d[i*4+j]=x<=1?v*x:Math.min(255,v+(255-v)*(x-1)*.55)}}return d}
