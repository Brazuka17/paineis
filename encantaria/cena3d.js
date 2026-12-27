// Mundo e batalhas em 3D de blocos (voxel), com three.js. As criaturas nascem da mesma arte em pixels:
// cada forma do desenho tem volume, e aqui esse volume vira cubinhos.
const T3=THREE,GL=(()=>{try{const r=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T3.PCFSoftShadowMap;r.setPixelRatio(Math.min(devicePixelRatio||1,2));return r}catch(e){return null}})();
const COR=new T3.Color();
const lin=(r,g,b)=>{COR.setRGB(r/255,g/255,b/255,T3.SRGBColorSpace);return[COR.r,COR.g,COR.b]};
const linH=h=>lin(...hex(h));

/* ---------- construtor de malhas ---------- */
class Mol{
  constructor(){this.p=[];this.n=[];this.c=[]}
  // quatro cantos em sentido anti-horário vistos de fora
  q(a,b,c,d,n,k){for(const v of[a,b,c,a,c,d]){this.p.push(...v);this.n.push(...n);this.c.push(...k)}}
  // caixa com canto mínimo x,y,z; f decide quais faces entram
  cx(x,y,z,w,h,d,k,f=()=>true){const X=x+w,Y=y+h,Z=z+d;
    if(f(0,0,1))this.q([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z],[0,0,1],k);if(f(0,0,-1))this.q([X,y,z],[x,y,z],[x,Y,z],[X,Y,z],[0,0,-1],k);
    if(f(1,0,0))this.q([X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z],[1,0,0],k);if(f(-1,0,0))this.q([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],[-1,0,0],k);
    if(f(0,1,0))this.q([x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z],[0,1,0],k);if(f(0,-1,0))this.q([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],[0,-1,0],k);return this}
  geo(s=1){const g=new T3.BufferGeometry(),f=(a,q)=>new T3.Float32BufferAttribute(a,q);g.setAttribute('position',f(s===1?this.p:this.p.map(v=>v*s),3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));return g}
}
// objeto de cubinhos: fn(x,y,z) devolve cor ou nada; centrado em x e z, base em y=0
function vox(w,h,d,s,fn){const m=new Mol(),g=new Map(),k=(x,y,z)=>x+y*64+z*4096;
  for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){const c=fn(x,y,z);if(c)g.set(k(x,y,z),[x,y,z,c])}
  for(const[x,y,z,c]of g.values())m.cx(x-w/2,y,z-d/2,1,1,1,linH(c),(a,b,e)=>{const X=x+a,Y=y+b,Z=z+e;return X<0||Y<0||Z<0||X>=w||Y>=h||Z>=d||!g.has(k(X,Y,Z))});
  return m.geo(s)}
const matV=()=>new T3.MeshLambertMaterial({vertexColors:true});
const MATV=matV();

/* ---------- criaturas ---------- */
const GEOB={};
// px vira 1 cubinho; esp=true olha para a direita. Base nos pés, centrada.
function geoBicho(id,esp){
  const ch=id+(esp?'>':'<');if(GEOB[ch])return GEOB[ch];
  const{px,fr,bk,cb}=paint(ART[id],true),F=new Int8Array(N*N),K=new Int8Array(N*N);let pe=0,x0=N,x1=0;
  for(let i=0;i<N*N;i++)if(px[i]){F[i]=Math.max(1,Math.min(20,Math.round(fr[i])));K[i]=Math.max(1,Math.min(17,Math.round(bk[i])));const y=i/N|0,x=i%N;pe=Math.max(pe,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}
  const m=new Mol(),mx=(x0+x1+1)/2;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(!px[i])continue;
    const f=F[i],b=K[i],k=lin(...px[i]),kb=lin(...(cb[i]||px[i])),X=esp?mx-x-1:x-mx,Y=pe-y;
    m.q([X,Y,f],[X+1,Y,f],[X+1,Y+1,f],[X,Y+1,f],[0,0,1],k);m.q([X+1,Y,-b],[X,Y,-b],[X,Y+1,-b],[X+1,Y+1,-b],[0,0,-1],kb);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+(esp?-dx:dx),ny=y-dy,j=ny*N+nx,v=nx<0||ny<0||nx>=N||ny>=N||!px[j];
      const lado=(z0,z1)=>{if(z1<=z0)return;const n=[dx,dy,0];let k=lin(...px[i]);if(px[i]===TINTA)for(let q=1;q<4;q++){const c2=px[(y+dy*q)*N+x-(esp?-dx:dx)*q];if(c2&&c2!==TINTA){k=lin(...c2);break}}
        if(dx>0)m.q([X+1,Y,z1],[X+1,Y,z0],[X+1,Y+1,z0],[X+1,Y+1,z1],n,k);else if(dx<0)m.q([X,Y,z0],[X,Y,z1],[X,Y+1,z1],[X,Y+1,z0],n,k);
        else if(dy>0)m.q([X,Y+1,z1],[X+1,Y+1,z1],[X+1,Y+1,z0],[X,Y+1,z0],n,k);else m.q([X,Y,z0],[X+1,Y,z0],[X+1,Y,z1],[X,Y,z1],n,k)};
      if(v)lado(-b,f);else{lado(F[j],f);lado(-b,-K[j])}}}
  return GEOB[ch]=m.geo(1/48)}
// brilho dos lendários: uma faixa de luz corre pelo corpo e a cor vibra de leve
function reluz(m){const a=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=s=>{a.call(m,s);s.uniforms.uL=vento;s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
  s.fragmentShader='uniform float uL;varying vec3 vL;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float fx=fract((vL.x*.5+vL.y)*.4-uL*.42);float bd=smoothstep(0.,.07,fx)*(1.-smoothstep(.07,.2,fx));vec3 ir=.5+.5*cos(6.283*(vL.y*.4+vL.x*.2+uL*.3+vec3(0.,.33,.67)));outgoingLight=outgoingLight*(1.+.12*ir)+bd*vec3(1.,.9,.55)*.6+ir*.045;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>k+'lenda';return m}
// estrelas que piscam em volta
const ESTR=()=>geo('estr',()=>{const s=new T3.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,r=i%2?.22:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new T3.ShapeGeometry(s)});
function estrelas3d(alt,larg=.8,n=7){const g=new T3.Group();g.es=[];for(let i=0;i<n;i++){const m=new T3.Mesh(ESTR(),new T3.MeshBasicMaterial({color:i%3?'#ffe46a':'#ffffff',transparent:true,depthWrite:false}));m.f=i/n;g.es.push(m);g.add(m)}g.anda=t=>{for(const m of g.es){const c=(t/1500+m.f)%1,v=Math.floor(t/1500+m.f)*7.3+m.f*40,s=Math.sin(c*Math.PI);m.position.set(Math.sin(v)*larg,(.15+.95*Math.abs(Math.sin(v*1.7)))*alt,.45+.15*Math.cos(v));m.scale.setScalar(.02+.15*s);m.rotation.z=c*.8;m.material.opacity=s}};return g}
function bicho3d(id,esp){const m=new T3.Mesh(geoBicho(id,esp),BICHOS[id].lenda?reluz(matV()):matV());m.castShadow=true;return m}

/* ---------- pixels que viram volume ---------- */
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texDe=(c,rep)=>{const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(...rep)}return t};
// infla um desenho em pixels: quanto mais longe da borda, mais grosso
function relevo(c,prof,s=1/16){
  const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;
  // o contorno preto fica só na frente: por cima e dos lados aparece a cor de dentro
  const lateral=(x,y,dx,dy)=>{for(let q=0;q<4;q++){const X=x-dx*q,Y=y+dy*q,i=(Y*w+X)*4;if(X<0||Y<0||X>=w||Y>=h||d[i+3]<99)break;if(d[i]+d[i+1]+d[i+2]>110)return lin(d[i],d[i+1],d[i+2])}const i=(y*w+x)*4;return lin(d[i],d[i+1],d[i+2])};
  const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>99,F=new Float32Array(w*h),m=new Mol();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y)){let q=1;while(q<prof&&on(x-q,y)&&on(x+q,y)&&on(x,y-q)&&(on(x,y+q)||y+q>=h))q++;F[y*w+x]=Math.max(1,Math.round(prof*Math.sqrt(1-(1-q/prof)**2)))}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!on(x,y))continue;const i=y*w+x,f=F[i],k=lin(d[i*4],d[i*4+1],d[i*4+2]),X=x-w/2,Y=h-1-y;
    m.q([X,Y,f],[X+1,Y,f],[X+1,Y+1,f],[X,Y+1,f],[0,0,1],k);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1]]){const v=on(x+dx,y-dy)?F[i-dy*w+dx]:-f;if(v>=f)continue;const n=[dx,dy,0],k=lateral(x,y,dx,dy);
      if(dx>0)m.q([X+1,Y,f],[X+1,Y,v],[X+1,Y+1,v],[X+1,Y+1,f],n,k);else if(dx<0)m.q([X,Y,v],[X,Y,f],[X,Y+1,f],[X,Y+1,v],n,k);else m.q([X,Y+1,f],[X+1,Y+1,f],[X+1,Y+1,v],[X,Y+1,v],n,k)}}
  return m.geo(s)}
const PRETO='#140e1e';
// copa de folhas: bolas sobrepostas, 3 tons, pontilhado e contorno preto
function copa(g,bolas,[cl,md,es],sem=5){const r=rng(sem),dentro=(x,y)=>bolas.some(([a,b,q])=>(x-a)**2+(y-b)**2<q*q),W=g.canvas.width,H=g.canvas.height;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!dentro(x+.5,y+.5))continue;const b=bolas.filter(([a,b,q])=>(x+.5-a)**2+(y+.5-b)**2<q*q).pop(),u=(x+.5-b[0])/b[2],v=(y+.5-b[1])/b[2],e=u*u+v*v;
    const bd=!dentro(x-.5,y+.5)||!dentro(x+1.5,y+.5)||!dentro(x+.5,y-.5)||!dentro(x+.5,y+1.5),l=-.55*u-.75*v+((x+y)&1?.17:-.17)+(r()-.5)*.35;g.fillStyle=bd||(e>.86&&v>.1)?PRETO:l>.32?cl:l>-.32?md:es;g.fillRect(x,y,1,1)}}
const tronco=(g,x,y,w,h)=>{g.fillStyle=PRETO;g.fillRect(x-1,y,w+2,h);g.fillStyle='#a86838';g.fillRect(x,y,w,h-1);g.fillStyle='#e0a868';g.fillRect(x,y,Math.max(1,w>>2),h-1);g.fillStyle='#683818';g.fillRect(x+w-Math.max(1,w>>2),y,Math.max(1,w>>2),h-1)};
const FOLHAZ=['#7ad860','#2c8a44','#0e4630'],FOLHA=['#b8f050','#58b028','#1c6428'],AMARELO=['#fff8a0','#f8c820','#c07808'],ROXO=['#8898e8','#4858a8','#242860'];
const GEOS={};const geo=(k,f)=>GEOS[k]||(GEOS[k]=f());
const gArv=(p=FOLHA,n='')=>geo('arv'+n,()=>relevo(tela(18,22,g=>{tronco(g,7,16,4,6);copa(g,[[5.5,12,5],[12.5,12,5],[9,7.5,7]],p)}),6));
const gMoita=(p=FOLHA,n='')=>geo('moi'+n,()=>relevo(tela(16,14,g=>copa(g,[[4.5,9,4.6],[11.5,9,4.6],[8,6.5,6.3]],p,9)),6));
const gIpe=()=>geo('ipe',()=>relevo(tela(52,54,g=>{tronco(g,22,34,8,20);g.fillStyle=PRETO;g.fillRect(14,36,8,4);g.fillRect(30,34,9,4);g.fillStyle='#a86838';g.fillRect(14,37,9,2);g.fillRect(29,35,9,2);copa(g,[[12,27,11],[40,26,11],[26,31,9],[15,15,11],[37,15,11],[26,12,12],[26,23,12]],AMARELO,3)}),13));
const gTufo=()=>geo('tufo',()=>relevo(tela(16,13,g=>{for(const[x,h,d]of[[1,8,-1],[4,12,0],[7,9,1],[9,13,0],[12,10,1],[14,7,1]]){for(let i=0;i<h;i++){const X=x+(i>h*.6?d:0);g.fillStyle=i>h-2?'#e0ff90':i>h*.45?'#68c030':'#1c7030';g.fillRect(X,12-i,2,1);g.fillStyle='#0c3818';if(X+2<16)g.fillRect(X+2,12-i,1,1)}}}),1));
const gFlor=()=>geo('flor',()=>relevo(tela(16,11,g=>{for(const[x,y]of[[1,2],[9,0]]){g.fillStyle='#1c7030';g.fillRect(x+2,y+5,1,11-y-5);g.fillRect(x,y+7,2,1);g.fillRect(x+3,y+8,2,1);g.fillStyle=PRETO;g.fillRect(x+1,y-0,4,6);g.fillRect(x,y+1,6,4);g.fillStyle='#f85870';g.fillRect(x+1,y+1,4,4);g.fillStyle='#ffc0c8';g.fillRect(x+1,y+1,2,1);g.fillRect(x+1,y+2,1,1);g.fillStyle='#f8e040';g.fillRect(x+2,y+2,2,2)}}),1));
const gCerca=()=>geo('cerca',()=>relevo(tela(16,16,g=>{for(const x of[0,8]){g.fillStyle=PRETO;g.fillRect(x+1,0,6,16);g.fillRect(x,2,8,14);g.fillStyle='#d8a050';g.fillRect(x+1,2,6,13);g.fillStyle='#fff4d0';g.fillRect(x+2,1,3,12);g.fillStyle='#885020';g.fillRect(x+5,3,2,12);g.fillStyle=PRETO;g.fillRect(x+3,5,1,2);g.fillRect(x+4,10,1,2)}}),3));
const gPedra=()=>geo('pedra',()=>relevo(tela(12,9,g=>copa(g,[[4,5.5,3.8],[8,5,3.9]],['#f0f0f8','#a8a8b8','#585868'],2)),4));
// parede em pixels com contorno; porta e janelas próprias, estilo casa de interior
const parede=(w,h,f)=>tela(w,h,g=>{g.fillStyle='#f8f8e8';g.fillRect(0,0,w,h);g.fillStyle='#c8d0c0';for(let y=3;y<h;y+=4)g.fillRect(0,y,w,1);g.fillStyle='#3868c0';g.fillRect(0,h-6,w,6);g.fillStyle='#80b0f0';for(let x=0;x<w;x+=4){g.fillRect(x+1,h-4,1,1);g.fillRect(x+3,h-2,1,1)}f?.(g);g.fillStyle=PRETO;g.fillRect(0,0,w,1);g.fillRect(0,h-7,w,1);g.fillRect(0,h-1,w,1);g.fillRect(0,0,1,h);g.fillRect(w-1,0,1,h)});
const janela=(g,x,y)=>{g.fillStyle=PRETO;g.fillRect(x-1,y-1,11,9);g.fillStyle='#d88830';g.fillRect(x,y,9,7);g.fillStyle='#fff0a0';g.fillRect(x+1,y+1,3,5);g.fillRect(x+5,y+1,3,5);g.fillStyle='#fffce0';g.fillRect(x+1,y+1,1,3);g.fillRect(x+5,y+1,1,3)};
const porta=(g,x,h)=>{g.fillStyle=PRETO;g.fillRect(x-1,h-17,12,17);g.fillStyle='#a85820';g.fillRect(x,h-16,10,16);g.fillStyle='#e89850';g.fillRect(x+1,h-15,3,6);g.fillRect(x+6,h-15,3,6);g.fillStyle='#602c10';g.fillRect(x+1,h-7,8,1);g.fillStyle='#ffe060';g.fillRect(x+8,h-8,1,2)};
const telha=(w,h,[a,b,d])=>tela(w,h,g=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=y>>2,X=(x+(l&1)*3)%6,q=y&3;g.fillStyle=(q===3&&X>0&&X<5)||(X===0&&q<3)||(q===2&&(X===1||X===5))?d:q===0?b:X<3?a:b;g.fillRect(x,y,1,1)}g.fillStyle=PRETO;g.fillRect(0,0,w,2);g.fillRect(0,h-2,w,2);g.fillRect(0,0,1,h);g.fillRect(w-1,0,1,h)});
const mapa=(c,o={})=>new T3.MeshLambertMaterial({map:texDe(c),...o});
// casa de duas águas; w,d em blocos, h altura da parede
function casa3d(w,d,h,cor,fr){const g=new T3.Group(),W=w*16,H=Math.round(h*16),ad=(ge,m,x,y,z,ry=0)=>{const o=new T3.Mesh(ge,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const lado=mapa(parede(d*16|0,H,q=>janela(q,(d*8|0)-5,5)));ad(new T3.PlaneGeometry(w,h),mapa(parede(W,H,fr)),0,h/2,d/2);ad(new T3.PlaneGeometry(w,h),mapa(parede(W,H)),0,h/2,-d/2,Math.PI);ad(new T3.PlaneGeometry(d,h),lado,-w/2,h/2,0,-Math.PI/2);ad(new T3.PlaneGeometry(d,h),lado,w/2,h/2,0,Math.PI/2);
  const al=.62*d,b=.22,cp=Math.hypot(d/2+b,al*(d/2+b)/(d/2)),an=Math.atan2(al,d/2),mt=mapa(telha(W+8,Math.round(cp*16),cor),{side:T3.DoubleSide});
  for(const s of[1,-1]){const o=ad(new T3.BoxGeometry(w+.5,cp,.09),[0,1,2,3].map(()=>new T3.MeshLambertMaterial({color:PRETO})).concat([mt,mt]),0,h+al-Math.sin(an)*cp/2+.04,s*Math.cos(an)*cp/2);o.rotation.x=s*(an-Math.PI/2)}
  // frontão
  const tri=new T3.BufferGeometry();tri.setAttribute('position',new T3.Float32BufferAttribute([w/2,h,d/2,w/2,h,-d/2,w/2,h+al,0,-w/2,h,-d/2,-w/2,h,d/2,-w/2,h+al,0],3));tri.computeVertexNormals();ad(tri,new T3.MeshLambertMaterial({color:'#f0f0dc'}),0,0,0);return g}
const TELHA=['#ff9860','#e05830','#782010'],TELHAV=['#a8f0a0','#40b868','#105838'];
const PALHA=['#f0d890','#c89a48','#7a5424'];
const ROSA=['#ffc8f0','#d868b8','#7c2c78'],OLIVA=['#c8dc60','#6f9a34','#2f5a24'];
const SECO=['#d8d060','#8f9a38','#4a4a1c'];
const CAMPO=['#dce884','#9ab84a','#4c6a20'];
// ovelha, a vizinhança do Pampa
const gOvelha=()=>geo('ovelha',()=>relevo(tela(20,16,g=>{g.fillStyle=PRETO;g.fillRect(5,11,3,5);g.fillRect(12,11,3,5);copa(g,[[6,7,5],[12,7,5.5],[9,5.5,5]],['#ffffff','#e8e4f0','#b0a8c4'],4);g.fillStyle=PRETO;g.fillRect(14,4,6,6);g.fillStyle='#4a3a4e';g.fillRect(15,5,4,4);g.fillStyle='#fff';g.fillRect(17,6,1,1)}),5));
const gColina=()=>geo('colina',()=>new T3.SphereGeometry(1,28,10,0,Math.PI*2,0,Math.PI/2));
function colinas(c,l,cor){for(const[x,z,w,h,k]of l){const m=new T3.Mesh(gColina(),new T3.MeshLambertMaterial({color:cor[k||0]}));m.position.set(x,-.32,z);m.scale.set(w,h,w*.55);c.add(m)}}
const SERRA=['#92e078','#389a58','#0f4c38'],MANACA=['#ffffff','#dc94e4','#8838a0'];
const gManaca=()=>geo('mana',()=>relevo(tela(52,54,g=>{tronco(g,22,34,8,20);g.fillStyle=PRETO;g.fillRect(14,36,8,4);g.fillRect(30,34,9,4);g.fillStyle='#a86838';g.fillRect(14,37,9,2);g.fillRect(29,35,9,2);copa(g,[[12,27,11],[40,26,11],[26,31,9],[15,15,11],[37,15,11],[26,12,12],[26,23,12]],MANACA,6)}),13));
const gLab=()=>geo('lab',()=>relevo(tela(14,20,g=>{for(const[k,w,h,y]of[['#d83010',6,18,20],['#ff8a18',4.4,13,20],['#ffe060',2.6,8,20]]){g.fillStyle=k;for(let j=0;j<h;j++){const q=w*Math.sqrt(1-j/h)*(1+.18*Math.sin(j*1.3));g.fillRect(Math.round(7-q),y-1-j,Math.max(1,Math.round(q*2)),1)}}}),4));
const gToco=()=>geo('toco',()=>relevo(tela(12,8,g=>{g.fillStyle=PRETO;g.fillRect(1,0,10,8);g.fillStyle='#a86838';g.fillRect(2,3,8,4);g.fillStyle='#f0d0a0';g.fillRect(2,1,8,2);g.fillStyle='#b88050';g.fillRect(4,1,4,1);g.fillStyle='#683818';g.fillRect(8,3,2,4)}),4));
const gRoxo=()=>geo('ipr',()=>relevo(tela(52,54,g=>{tronco(g,22,34,8,20);g.fillStyle=PRETO;g.fillRect(14,36,8,4);g.fillRect(30,34,9,4);g.fillStyle='#a86838';g.fillRect(14,37,9,2);g.fillRect(29,35,9,2);copa(g,[[12,27,11],[40,26,11],[26,31,9],[15,15,11],[37,15,11],[26,12,12],[26,23,12]],ROSA,4)}),13));
const gSama=()=>geo('sama',()=>relevo(tela(60,64,g=>{tronco(g,25,34,10,30);for(const[x,h]of[[19,14],[37,14],[14,7],[43,7]]){g.fillStyle=PRETO;g.fillRect(x-1,64-h-1,5,h+1);g.fillStyle='#a86838';g.fillRect(x,64-h,3,h)}copa(g,[[12,26,11],[48,26,11],[30,31,10],[17,13,12],[43,13,12],[30,12,12],[30,23,14]],FOLHAZ,3)}),14));
// oca: cúpula de palha com porta baixa e faixa pintada
function oca3d(){const g=new T3.Group(),ad=(ge,m,x,y,z)=>{const o=new T3.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const pal=mapa(tela(128,48,q=>{const r=rng(12);for(let y=0;y<48;y++)for(let x=0;x<128;x++){const l=y>>3,d=(y&7)===7,k=r();q.fillStyle=d?'#7a5424':(y&7)===0?'#f8e4a0':((x+l*3)&3)===3?'#b08038':k<.12?'#fff0b8':k<.3?'#c89a48':'#e4bc68';q.fillRect(x,y,1,1)}
    q.fillStyle=PRETO;q.fillRect(0,34,128,6);q.fillStyle='#f0ead8';q.fillRect(0,35,128,4);for(let x=0;x<128;x+=8){q.fillStyle='#c83020';for(let i=0;i<4;i++)q.fillRect(x+i,35+i,7-i*2>0?7-i*2:1,1)}}));
  const s=ad(new T3.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),pal,0,0,0);s.scale.set(1.5,1.85,1.05);
  ad(new T3.BoxGeometry(.72,.86,.5),mapa(tela(12,14,q=>{q.fillStyle='#8a5a2c';q.fillRect(0,0,12,14);q.fillStyle='#e8c878';q.fillRect(1,1,10,1);q.fillRect(1,1,1,13);q.fillRect(10,1,1,13);q.fillStyle='#1b1026';q.fillRect(3,3,6,11);q.fillStyle='#5a3018';q.fillRect(3,3,6,2)})),0,.43,.86);
  const topo=new T3.MeshLambertMaterial({color:'#a87838'});for(const[a,b]of[[-.09,.3],[.09,-.3]]){const v=ad(new T3.BoxGeometry(.06,.5,.06),topo,a,1.95,0);v.rotation.z=b}return g}
const casaNila=(t=TELHA)=>casa3d(3,1.8,1.35,t,g=>{porta(g,19,21);janela(g,5,5);janela(g,34,5)});
function barraca3d(){const g=new T3.Group(),ad=(ge,m,x,y,z,rx=0)=>{const o=new T3.Mesh(ge,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;g.add(o)},mad=mapa(tela(48,12,q=>{q.fillStyle='#d8a050';q.fillRect(0,0,48,12);q.fillStyle='#885020';for(let x=0;x<48;x+=8)q.fillRect(x,0,1,12);q.fillStyle=PRETO;q.fillRect(0,0,48,1);q.fillRect(0,11,48,1);[['#f85870',4],['#f8e040',12],['#58b028',20],['#f89030',28],['#f85870',36]].forEach(([c,x])=>{q.fillStyle=PRETO;q.fillRect(x-1,2,8,6);q.fillStyle=c;q.fillRect(x,3,6,4);q.fillStyle='#fff';q.fillRect(x+1,3,1,1)})}));
  ad(new T3.BoxGeometry(2.7,.68,.6),mad,0,.34,.05);for(const x of[-1.3,1.3])ad(new T3.BoxGeometry(.1,1.6,.1),new T3.MeshLambertMaterial({color:'#885020'}),x,.8,.3);
  ad(new T3.BoxGeometry(3,1.05,.07),mapa(tela(48,17,q=>{for(let x=0;x<48;x++){q.fillStyle=(x>>2)&1?'#f8f8e8':'#e04838';q.fillRect(x,0,1,17)}q.fillStyle=PRETO;q.fillRect(0,0,48,1);q.fillRect(0,16,48,1);for(let x=0;x<48;x+=4)q.fillRect(x,14,1,2)})),0,1.6,.12,-1.02);return g}
function placa3d(){const m=new T3.Mesh(relevo(tela(16,16,g=>{g.fillStyle=PRETO;g.fillRect(6,9,4,7);g.fillStyle='#885020';g.fillRect(7,10,2,6);g.fillStyle=PRETO;g.fillRect(0,0,16,11);g.fillStyle='#fff4d0';g.fillRect(1,1,14,9);g.fillStyle='#a86838';g.fillRect(3,3,9,1);g.fillRect(3,5,10,1);g.fillRect(3,7,7,1)}),2),MATV);m.castShadow=true;return m}

const vento={value:0};
const matTufo=(()=>{const m=matV();m.onBeforeCompile=s=>{s.uniforms.uT=vento;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x+=sin(uT*1.7+instanceMatrix[3].x*1.3+instanceMatrix[3].z)*position.y*.1;\n#endif')};return m})();
function planta(cena,g,lista,mat=MATV,somb=true){if(!lista.length)return;const m=new T3.InstancedMesh(g,mat,lista.length),o=new T3.Object3D();lista.forEach(([x,y,z,s=1,r=0,tom],i)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=r;o.updateMatrix();m.setMatrixAt(i,o.matrix);if(tom)m.setColorAt(i,COR.setRGB(tom,tom,tom))});m.castShadow=somb;m.receiveShadow=false;m.frustumCulled=false;cena.add(m);return m}
// céu em faixas pontilhadas; sol com anéis no entardecer
function ceu(cs,sol,fr=.62){const c=tela(128,192,(g,W,H)=>{const k=cs.map(hex);for(let y=0;y<H;y++)for(let x=0;x<W;x+=1){let v=Math.min(1,y/(H*fr))*(k.length-1)+((x+y)&1?.22:-.22);if(sol){const d=Math.hypot(x-sol[0],(y-sol[1])*1);if(d<sol[2]*4.2)v+=(4.2-Math.floor(d/sol[2]))*.35}g.fillStyle=`rgb(${k[Math.max(0,Math.min(k.length-1,Math.round(v)))]})`;g.fillRect(x,y,1,1)}
    if(sol){g.fillStyle='#fff8c8';for(let y=-sol[2];y<=sol[2];y++){const w=Math.sqrt(sol[2]**2-y*y)|0;g.fillRect(sol[0]-w,sol[1]+y,w*2,1)}}
    else for(const[x,y,w]of fr<.4?[[22,13,30],[92,8,26],[64,24,34]]:[[14,34,30],[82,20,26],[60,58,38],[112,50,24]]){g.fillStyle='#ffffff';g.fillRect(x-w/2,y,w,4);g.fillRect(x-w/3,y-3,w/2,3);g.fillStyle='#b8d8f8';g.fillRect(x-w/2+2,y+4,w-4,1)}});
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return t}
const AZUL=['#2050c0','#3878e0','#68a8f0','#a0d0f8','#d0ecfc'];
function luzes(cena,{sol='#fff6e0',f=1.75,ar='#ffffff',ch='#d8e8c8',h=1.95,p=[-9,8,4.5],area=11}={}){const a=new T3.HemisphereLight(ar,ch,h),s=new T3.DirectionalLight(sol,f);s.position.set(...p);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-area,right:area,top:area,bottom:-area,near:.5,far:45});s.shadow.bias=-.0008;s.shadow.normalBias=.03;cena.add(a,s,s.target);s.off=new T3.Vector3(...p);return{a,s}}

/* ---------- gente: figuras planas em pixel, viradas para a câmera ---------- */
// 16x18; dir 0 baixo 1 cima 2 esquerda 3 direita; quadro 0 parado, 1 e 3 andando
function boneco(g,X,Y,dir,f,[chap,roupa,pele]){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(X+(dir===3?16-x-w:x),Y+y,w,h)},o=PRETO,p=f===1?1:f===3?-1:0,cl=`rgb(${mix(hex(pele),[255,240,210],.45)})`,cb='#3a2018',v=p?1:0;
  R(o,3,14,10,4);R('#4858a8',4,13,3,4-(p<0?1:0));R('#4858a8',9,13,3,4-(p>0?1:0));R(o,7,14,2,4);if(p<0)R(o,4,16,3,1);if(p>0)R(o,9,16,3,1);
  Y-=v;R(o,2,9,12,6);R(roupa,4,10,8,4);R('#ffffff70',4,10,3,1);R('#00000040',4,13,8,1);if(dir<2){R(cl,3,11+(p>0),1,2);R(cl,12,11+(p<0),1,2)}else R(cl,7+p*2,12,2,2);
  R(o,2,3,12,7);R(pele,3,5,10,4);R(cl,4,5,dir<2?8:6,2);
  if(dir===1)R(cb,3,5,10,4);else if(dir===0){R(cb,3,5,1,3);R(cb,12,5,1,3);R(o,5,6,1,2);R(o,10,6,1,2);R('#e87858',4,8,1,1);R('#e87858',11,8,1,1)}else{R(cb,9,5,4,4);R(o,5,6,1,2);R('#e87858',4,8,1,1)}
  R(o,1,3,14,2);R(o,3,0,10,4);R(chap,4,1,8,2);R(`rgb(${mix(hex(chap),[255,255,255],.55)})`,5,1,3,1);R(chap,2,3,12,1);R(o,4,3,8,0)}
// protagonista indígena: cocar de penas, cabelo preto liso, pintura de urucum, colar e saiote de fibra. 16x20
function heroi(g,X,Y,dir,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(X+(dir===3?16-x-w:x),Y+y,w,h)},o=PRETO,p=f===1?1:f===3?-1:0,v=p?1:0,pe='#b8683c',cl='#e09a64',uc='#d02818',cb='#181020';
  // pernas e saiote
  R(o,4,16,8,4);R(pe,5,16,2,3-(p<0));R(pe,9,16,2,3-(p>0));if(p<0)R(o,5,18,2,1);if(p>0)R(o,9,18,2,1);R(uc,5,17,2,1);R(uc,9,17,2,1);
  Y-=v;R(o,3,14,10,3);R('#e8c878',4,14,8,2);for(let x=4;x<12;x+=2)R('#b08838',x,15,1,1);R(uc,4,14,8,1);
  // tronco com pintura, colar e braços com braçadeira
  R(o,2,10,12,4);R(pe,4,10,8,4);R(cl,4,10,3,1);if(dir!==1){R(uc,4,12,3,1);R(uc,9,12,3,1);R(uc,6,13,4,1);R('#f8f0d8',5,10,1,1);R('#f8d030',7,11,2,1);R('#f8f0d8',10,10,1,1)}else R(cb,5,10,6,2);
  if(dir<2){R(o,1,11,3,4);R(pe,2,11+(p>0),1,3);R('#f8d030',2,11,1,1);R(o,12,11,3,4);R(pe,13,11+(p<0),1,3);R('#f8d030',13,11,1,1)}else{R(cl,7+p*2,11,2,3);R('#f8d030',7+p*2,11,2,1)}
  // cabeça
  R(o,2,5,12,6);R(pe,3,6,10,4);R(cl,4,6,dir<2?7:5,1);
  if(dir===1){R(cb,3,5,10,6)}else if(dir===0){R(cb,3,5,10,1);R(cb,3,6,1,4);R(cb,12,6,1,4);R(o,5,7,1,2);R(o,10,7,1,2);R(uc,4,9,2,1);R(uc,10,9,2,1)}else{R(cb,4,5,9,1);R(cb,9,6,4,5);R(o,5,7,1,2);R(uc,4,9,3,1)}
  // cocar: leque de penas com faixa trançada
  const pen=dir<2?[[1,2,'#2858d0'],[3,0,'#d82820'],[5,-1,'#f8d030'],[7,-2,'#30a040'],[9,-1,'#f8d030'],[11,0,'#d82820'],[13,2,'#2858d0']]:[[5,0,'#d82820'],[7,-2,'#f8d030'],[9,-2,'#30a040'],[11,-1,'#d82820'],[13,1,'#2858d0']];
  for(const[x,y]of pen)R(o,x-1,y-1,4,7-y);for(const[x,y,k]of pen){R(k,x,y,2,5-y);R('#ffffff',x,y,1,1)}R(o,2,4,12,2);R('#f8f0d8',3,4,10,1);for(let x=3;x<13;x+=2)R(uc,x,4,1,1)}
// item lendário equipado, desenhado por cima do Curumim. dir: 0 frente, 1 costas, 2 esquerda, 3 direita (espelho da 2)
function itemNoHeroi(g,X,Y,dir,f,k){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(X+(dir===3?16-x-w:x),Y+y,w,h)},o=PRETO;if(f===1||f===3)Y--;const L=dir>1;
  // café: 1 segurando a xícara, 2 levando à boca, 3 virando
  const caneca=(x,y,t)=>{const A='#3a86e0',B='#a8d8ff',D='#1f4f9a';if(!t){R(o,x-1,y-1,8,8);R('#ffffff',x,y,6,1);R('#5a2c14',x+1,y,4,1);R(A,x,y+1,6,5);R(B,x,y+1,1,5);R(D,x+5,y+1,1,5);R(o,x+7,y+1,3,5);R(A,x+7,y+2,2,1);R(A,x+8,y+2,1,3);R(A,x+7,y+4,2,1)}
    else{for(let q=0;q<6;q++){R(o,x-1+q,y+4-q,3,6);R(o,x+q,y+3-q,1,8)}for(let q=0;q<6;q++){R(q>4?D:A,x+q,y+4-q,1,6);R(B,x+q,y+4-q,1,1)}R('#ffffff',x,y+4,1,6);R(o,x+6,y+4,3,4);R(A,x+6,y+5,2,1);R(A,x+7,y+5,1,2)}};
  if(k==='cafe1'){caneca(5,10);R('#b8683c',4,12,1,3);R('#b8683c',11,13,1,2);return}
  if(k==='cafe2'){caneca(6,8);R('#b8683c',5,11,1,3);R('#b8683c',12,11,1,3);return}
  if(k==='cafe3'){R('#b8683c',5,7,1,2);R('#b8683c',10,7,1,2);R(o,5,8,1,1);R(o,10,8,1,1);caneca(6,4,1);R('#b8683c',8,12,3,2);return}
  if(k==='maraca'){if(!dir){R(o,7,8,7,3);R('#7a4a20',8,9,5,1);R(o,12,5,5,6);R('#8a4a24',13,6,3,4);R('#c87a40',13,6,1,3);R('#ff9a30',13,6,3,1);R('#fff0a0',14,6,1,1)}
    else if(L){R(o,0,8,5,3);R('#7a4a20',0,9,4,1);R(o,-2,5,5,6);R('#8a4a24',-1,6,3,4);R('#c87a40',-1,6,1,3);R('#ff9a30',-1,6,3,1);R('#fff0a0',0,6,1,1)}}
  else if(k==='muiraquita'){if(!dir){R('#f8f0d8',5,10,1,2);R('#f8f0d8',10,10,1,2);R(o,5,11,6,5);R('#30b860',6,12,4,3);R('#a8ffc0',6,12,1,1);R('#a8ffc0',9,12,1,1);R('#187840',7,14,2,1)}
    else if(L){R(o,2,11,5,5);R('#30b860',3,12,3,3);R('#a8ffc0',3,12,1,1);R('#187840',4,14,2,1)}else{R('#f8f0d8',5,10,1,1);R('#f8f0d8',6,11,4,1);R('#f8f0d8',10,10,1,1)}}
  else if(k==='berrante'){if(!dir){R('#d02818',4,10,2,1);R('#d02818',6,11,2,1);R('#d02818',8,12,2,1);R(o,10,11,7,6);R('#f8ecc8',11,12,3,2);R('#e0b878',12,13,3,2);R('#a86838',14,14,2,2);R('#5c3b2c',10,12,1,1)}
    else if(dir===1){R('#d02818',10,10,2,1);R(o,1,9,12,7);R('#5c3b2c',11,10,1,1);R('#a86838',9,10,2,2);R('#e0b878',6,11,4,3);R('#f8ecc8',2,11,5,4);R('#fffce8',2,11,1,4)}
    else{R(o,7,10,9,6);R('#a86838',8,11,2,2);R('#e0b878',10,11,3,3);R('#f8ecc8',12,12,3,3);R('#fffce8',14,12,1,3)}}
  else if(k==='pequi'){const x=!dir?-1:L?0:12;R(o,x,11,5,5);R('#f8c820',x+1,12,3,3);R('#fff8a0',x+1,12,2,1);R('#c08010',x+3,14,1,1);R(o,x+1,9,3,2);R('#58b028',x+2,10,1,1)}
  else if(k==='sjaqueta'){R('#2c3a6a',5,13,10,7);R('#7af0a0',5,15,10,1);if(dir!==1)R('#f0c8a0',9,13,2,2)}
  else if(k==='smecha'){if(dir!==1){R('#3a7ad8',8,17,4,3);R('#8fe8ff',9,18,2,1)}}
  else if(k==='swatch'){const x=dir===1?14:L?6:4;R(o,x-1,16,4,3);R('#7af0a0',x,17,2,1)}
  else if(k==='sglasses'){if(dir!==1){R(o,L?3:5,8,L?6:10,3);R('#8fe8ff',L?4:6,9,3,1);if(!L)R('#8fe8ff',11,9,3,1)}}
  else if(k==='sdrone'){R(o,14,1,6,4);R('#e8ecf4',15,2,4,2);R('#8fe8ff',16,3,2,1)}
  else if(k==='sia'){R(o,0,6,4,4);R('#ffc82e',1,7,2,2)}
  else if(k==='ampulheta'){const x=dir===1?1:15;R(o,x,11,4,6);R('#ffc82e',x,11,4,1);R('#ffc82e',x,16,4,1);R('#c88aff',x+1,13,2,2)}
  else if(k==='sphone'){if(dir!==1){const x=dir===0?14:L?4:9;R(o,x-1,13,4,6);R('#8fe8ff',x,14,2,4);R('#ffffff',x,14,1,1)}}
  else if(k==='caneta'){const x=dir===1?13:L?9:0;R(o,x,-1,3,9);R('#2c3c8c',x+1,0,1,5);R('#8fa0f0',x+1,0,1,1);R('#ffc82e',x+1,5,1,1);R('#fff3d0',x+1,6,1,1)}
  else if(k==='chapeu'){R(o,1,0,14,4);R(o,3,-2,10,3);R('#a8642c',2,0,12,3);R('#a8642c',4,-1,8,2);R('#ffc82e',7,0,2,2)}
  else if(k==='semente'){R(o,6,10,4,4);R('#4fb85c',7,11,2,2);R('#ffd23a',7,10,2,1)}
  else if(k==='poncho'){R(o,2,9,12,8);R('#b82a3a',3,10,10,6);R('#fff0d0',3,12,10,1);R('#2f9aa6',3,14,10,1);for(let x=3;x<13;x+=2)R('#fff0d0',x,16,1,1);if(!dir){R('#b8683c',7,10,2,1)}}
  else if(k==='caldeirao'){const x=!dir?10:L?-2:-1;R(o,x,11,8,2);R('#5af0a0',x+1,11,6,1);R('#c8ffd8',x+2,11,1,1);R(o,x+1,12,6,6);R('#4a4458',x+2,13,4,4);R('#8a84a0',x+2,13,1,2);R(o,x,17,2,2);R(o,x+6,17,2,2)}}
const TEXH={};
// vários itens juntos: o poncho fica por baixo, e o berrante passa para o outro lado para não brigar com o caldeirão
const CAMADA=['sjaqueta','smecha','sphone','swatch','sglasses','sdrone','sia','ampulheta','semente','caneta','chapeu','poncho','muiraquita','berrante','pequi','caldeirao','maraca'];
function texHeroi(k){const c=/^cafe[123]$/.test(k)?k:chaveItens(listaItens(String(chaveItens(k)).split('+'))),ks=/^cafe/.test(c)?[c]:c?CAMADA.filter(q=>c.split('+').includes(q)):[];if(TEXH[c])return TEXH[c];const t=texDe(tela(80,96,g=>{for(let d=0;d<4;d++)for(let f=0;f<4;f++){g.save();g.beginPath();g.rect(f*20,d*24,20,24);g.clip();const X=f*20+2,Y=d*24+3;heroi(g,X,Y,d,f);for(const q of ks){g.save();if(q==='berrante'&&ks.length>1&&d<2){g.translate(X*2+16,0);g.scale(-1,1)}itemNoHeroi(g,X,Y,d,f,q);g.restore()}g.restore()}}));t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return TEXH[c]=t}
const RETR={};
const retratoBom=async k=>{await window.prontoItens?.(k);return retrato(k)};
// Curumim de frente, para o menu
function retrato(k){k=chaveItens(k);return RETR[k||'']||(RETR[k||'']=tela(20,24,g=>g.drawImage(texHeroi(k).image,0,0,20,24,0,0,20,24)).toDataURL())}
// o que cada item solta no ar: fumaça, brilho verde, poeira de boiada, luz do pequi, bolhas do caldeirão
function auraItem(k,x,z,dir,dt,anda,e=1){if(!k||calmo)return;if(Array.isArray(k)){for(const q of k)auraItem(q,x,z,dir,dt,anda,e);return}const r=Math.random,s=dir===2?-1:dir===3?1:0,po=(X,Y,c,q)=>pts.push({x:x+X*e,y:Y*e,z:z+(dir===1?-.14:.14)*e,v:0,c,vx:(r()-.5)*.006,vy:.006,vz:(r()-.5)*.004,g:0,s:.07*e,m:60,...q}),em=ms=>r()<dt/ms;
  if(k==='cafe'){if(em(60))po((r()-.5)*.25,.85,sorteia(['#ffffff','#f4e8dc']),{vy:.012,s:.07*e,m:42});return}
  if(k==='maraca'){const X=s?s*.63:dir?.3:.38;if(em(anda?70:130))po(X,1.32,sorteia(['#ffffff','#e4e8f4','#c4cbe0']),{vy:.011+r()*.006,vx:.003+(r()-.5)*.007,g:-.00006,s:(.08+r()*.08)*e,m:90+r()*50});if(!anda&&em(1500))for(let i=0;i<9;i++)po(X+Math.cos(i*.7)*.09,1.24,'#ffffff',{vx:Math.cos(i*.7)*.006,vy:.012+Math.sin(i*.7)*.003,s:.09*e,m:95})}
  else if(k==='muiraquita'){if(em(200))po((r()-.5)*.9,.35+r()*.6,sorteia(['#5af08c','#c8ffd8','#30b860']),{vy:.007,s:.055*e,m:44})}
  else if(k==='berrante'){if(anda&&em(80))po((r()-.5)*.5,.06,sorteia(['#dcae7e','#f0d8a8','#b88850']),{vy:.013,g:.0005,s:.09*e,m:32});if(em(1800))for(let i=0;i<6;i++)po((s||.5)*.6,.65,'#fff0b0',{vx:(s||1)*(.012+i*.004),vy:(i-2.5)*.004,s:.06*e,m:26})}
  else if(k==='pequi'){if(em(150))po(s?s*.55:dir?.4:-.5,.6,sorteia(['#ffe060','#fff8c0','#f8b820']),{vx:(r()-.5)*.012,vy:.009+r()*.006,s:.055*e,m:48})}
  else if(k==='caneta'){if(em(420))po(s?s*.2:dir?.45:-.45,1.5+r()*.25,sorteia(['#ffe27a','#fff8d0']),{vy:-.004,s:.045*e,m:40})}
  else if(k==='chapeu'){if(em(300))po((r()-.5)*.7,1.25+r()*.2,sorteia(['#ffe27a','#fff8d0','#ffc82e']),{vy:.003,s:.05*e,m:36})}
  else if(k==='semente'){if(em(360))po((r()-.5)*.6,.3+r()*.5,sorteia(['#a8f06a','#7fd05a','#ffe27a']),{vy:.007,s:.05*e,m:44})}
  else if(k==='poncho'){if(em(anda?60:120))po(-.7,.4+r()*.8,sorteia(['#ffffff','#d8f4ff','#a8e8f4']),{vx:.022+r()*.012,vy:(r()-.5)*.004,s:.05*e,m:46})}
  else if(k==='caldeirao'){if(em(110))po(s?s*.55:dir?-.45:.45,.8,sorteia(['#5af0a0','#a8ffd0','#b070f0']),{vx:(r()-.5)*.008,vy:.012+r()*.007,s:(.06+r()*.05)*e,m:46})}}
function heroi3d(){
  // textura própria: um clone dividiria a imagem com todos os outros heróis
  const t=texDe(texHeroi('').image);t.minFilter=T3.NearestFilter;t.generateMipmaps=false;t.repeat.set(1/4,1/4);
  const m=new T3.Mesh(new T3.PlaneGeometry(1.4,1.68),new T3.MeshLambertMaterial({map:t,alphaTest:.5,side:T3.DoubleSide,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.18}));m.castShadow=true;m.position.y=.77;m.rotation.x=-.12;
  const g=new T3.Group();let it='';g.add(m);g.quadro=(d,f)=>t.offset.set(f/4,(3-d)/4);g.item=k=>{k=chaveItens(k);if(k===it)return;it=k;t.image=texHeroi(k).image;t.needsUpdate=true};g.quadro(0,0);return g}
function gente3d(cor){
  const at=tela(64,72,g=>{for(let d=0;d<4;d++)for(let f=0;f<4;f++)boneco(g,f*16,d*18,d,f,cor)}),t=texDe(at);t.repeat.set(1/4,1/4);t.minFilter=T3.NearestFilter;t.generateMipmaps=false;
  const m=new T3.Mesh(new T3.PlaneGeometry(1.12,1.26),new T3.MeshLambertMaterial({map:t,alphaTest:.5,side:T3.DoubleSide,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.18}));m.castShadow=true;m.position.y=.63;m.rotation.x=-.12;
  const g=new T3.Group();g.add(m);g.quadro=(d,f)=>t.offset.set(f/4,(3-d)/4);g.quadro(0,0);return g}
// criatura em miniatura para o mapa: 1/4 dos pixels, com contorno refeito
const MINI={};
function mini(id){if(MINI[id])return MINI[id];const p=paint(ART[id]),w=24;return MINI[id]=tela(w,w,g=>{const q=[];for(let y=0;y<w;y++)for(let x=0;x<w;x++){const n=new Map();let v=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=x*4+i,Y=y*4+j,c=X>=0&&Y>=0&&X<N&&Y<N&&p[Y*N+X];if(!c)v++;else{const k=c.join();n.set(k,(n.get(k)||0)+(c===TINTA?.8:1))}}if(v<9&&n.size){q[y*w+x]=[...n].sort((a,b)=>b[1]-a[1])[0][0]}}
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const i=y*w+x,c=q[i];if(c){g.fillStyle=`rgb(${c})`;g.fillRect(x,y,1,1)}else if((x&&q[i-1])||(x<w-1&&q[i+1])||q[i-w]||q[i+w]){g.fillStyle=PRETO;g.fillRect(x,y,1,1)}}})}
const miniEsp=c=>tela(c.width,c.height,(g,w)=>{g.translate(w,0);g.scale(-1,1);g.drawImage(c,0,0)});
const cortaPe=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let y=c.height-1;while(y&&!d.subarray(y*c.width*4,(y+1)*c.width*4).some((v,i)=>i%4===3&&v))y--;return tela(c.width,y+1,g=>g.drawImage(c,0,0))};
function miniBicho(id,esp){const ch='m'+id+(esp?1:0),m=new T3.Mesh(geo(ch,()=>relevo(cortaPe(esp?miniEsp(mini(id)):mini(id)),4,1/22)),MATV);m.castShadow=true;m.scale.setScalar(porte(id));return m}

/* ---------- partículas em cubos ---------- */
const MAXP=700,pts=[];
function nuvemP(cena){const m=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial(),MAXP);m.frustumCulled=false;m.count=0;for(let i=0;i<MAXP;i++)m.setColorAt(i,COR.set('#fff'));cena.add(m);return m}
const oP=new T3.Object3D();
function andaP(m,dt){const k=dt/16.7;let n=0;for(let i=pts.length-1;i>=0;i--){const p=pts[i];p.v+=k;if(p.v<0)continue;if(p.v>p.m){pts.splice(i,1);continue}p.x+=p.vx*k;p.y+=p.vy*k;p.z+=p.vz*k;p.vy-=(p.g||0)*k;if(p.y<.04){p.y=.04;p.vy*=-.35}if(n>=MAXP)continue;oP.position.set(p.x,p.y,p.z);oP.rotation.set(p.v*.1,p.v*.13,0);oP.scale.setScalar(Math.max(.01,p.s*(1-p.v/p.m)));oP.updateMatrix();m.setMatrixAt(n,oP.matrix);m.setColorAt(n,COR.set(p.c));n++}
  m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}

/* ---------- mundo ---------- */
function geoSinal(){return relevo(tela(8,11,g=>{g.fillStyle=PRETO;g.fillRect(1,0,6,11);g.fillStyle='#f83838';g.fillRect(3,1,2,6);g.fillRect(3,8,2,2)}),1,1/18)}
let MU=null;const CENARIOS={}; // um cenário por mapa e situação da passagem
const altura=(x,y)=>cel(x,y)==='~'?-.3:0;
function montaMundo(){
  const am=MP===MAPAS.amazonia,pt=MP===MAPAS.pantanal,ce_=MP===MAPAS.cerrado,at_=MP===MAPAS.atlantica,pm=MP===MAPAS.pampa,rg=am||pt||at_,nv=LUGARES3[S.m],c=new T3.Scene();c.background=nv?ceu(nv.ceu,null,.24):ceu(pm?['#3c7cd8','#84bcf0','#d4e8f0','#ffe6b0']:pt?['#3068c8','#68a8ec','#b8d8e8','#ffe0a8','#ffc878']:AZUL,null,.24);c.fog=new T3.Fog(nv?nv.nevoa:am?'#b8dcc8':pt?'#ffe4b8':ce_?'#ffe8c8':at_?'#d4e8e4':pm?'#f0f0d0':'#d0ecfc',am?17:at_?14:22,am?44:at_?38:60);const lz=luzes(c),p=[],u=[],n=[],pa=[],ua=[],na=[],mu=new Mol();
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const a=cel(x,y)==='~',P=a?pa:p,U=a?ua:u,Nn=a?na:n,h=a?-.16:0,e=.0015;for(const[i,j]of[[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]]){P.push(x+i,h,y+j);Nn.push(0,1,0);U.push((x+i+(i?-e:e))/MW,1-(y+j+(j?-e:e))/MH)}
    if(a)for(const[dx,dy]of DIRS)if(cel(x+dx,y+dy)!=='~'){const k=linH(dy<0?'#68687c':'#48485c'),X=x+(dx>0),Z=y+(dy>0),v=-.3;
      if(dx>0)mu.q([X,v,y],[X,v,y+1],[X,0,y+1],[X,0,y],[-1,0,0],k);else if(dx<0)mu.q([x,v,y+1],[x,v,y],[x,0,y],[x,0,y+1],[1,0,0],k);else if(dy>0)mu.q([x+1,v,Z],[x,v,Z],[x,0,Z],[x+1,0,Z],[0,0,-1],k);else mu.q([x,v,y],[x+1,v,y],[x+1,0,y],[x,0,y],[0,0,1],k)}}
  const chapa=(p,n,u,m)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));const o=new T3.Mesh(g,m);o.receiveShadow=true;c.add(o);return o};
  chapa(p,n,u,mapa(pintaChao()));const ta=[0,1,2,3].map(f=>texDe(pintaAgua(f))),ma=new T3.MeshLambertMaterial({map:ta[0]});chapa(pa,na,ua,ma);c.add(new T3.Mesh(mu.geo(),MATV));
  const rf=rng(2),fora=new T3.Mesh(new T3.PlaneGeometry(60,40),new T3.MeshLambertMaterial({map:texDe(tela(16,16,g=>gramaTile(g,0,0,rf)),[60,40])}));fora.rotation.x=-Math.PI/2;fora.position.set(MW/2,-.31,13);fora.receiveShadow=true;c.add(fora);
  const ald=MP===MAPAS.clareira,ar=[],mo=[],tu=[],fl=[],pe=[],ce=[],r2=rng(77);
  for(let y=-6;y<MH+3;y++)for(let x=-6;x<MW+6;x++){const k=cel(x,y),den=x>=0&&y>=0&&x<MW&&y<MH;if(k==='T'){if(x>=8&&x<=10&&y>=13&&y<=15)continue;if(pm&&(!den||y<MH-3)){if(den&&y>0&&y<MH-1||den&&(x+y)%2===0)mo.push([x+.5,0,y+.5,.95]);continue}if(ald&&(x<=0&&x>=-4&&y>=13&&y<=20||x>=18&&x<=21&&y>=13&&y<=20))continue;
      // ao sul, moitas baixas para não tapar a câmera; no resto, árvores
      (y>=MH-3?mo:ar).push([x+.5,den?0:-.3,y+.5,y>=MH-3?1.05:am||at_?1.3+((x*7+y*5)%4)*.09:1.08])}
    if(k===',')for(const z of[.28,.78])tu.push([x+.5,0,y+z,.98]);if(k==='f')for(const z of[.3,.8])fl.push([x+.5+(z>.5?.1:-.05),0,y+z,.9]);if(k==='#')ce.push([x+.5,0,y+.5,1]);if(k==='.'&&r2()<.035&&!'HV'.includes(cel(x,y-1)))pe.push([x+.25,0,y+.3,.6])}
  const P=nv?nv.arv:am?[FOLHAZ,'z']:pt?[OLIVA,'o']:ce_?[SECO,'s']:at_?[SERRA,'v']:pm?[CAMPO,'p']:[];planta(c,gArv(...P),ar);planta(c,gMoita(...P),mo);planta(c,gTufo(),tu,matTufo,false);planta(c,gFlor(),fl);planta(c,gCerca(),ce);planta(c,gPedra(),pe);if(ce_)planta(c,gToco(),[[3.4,0,2.5,.9],[5.3,0,3.4,1],[10.6,0,2.4,.9],[11.7,0,3.5,1],[4.6,0,7.4,.8],[12.6,0,7.4,.9],[6.3,0,1.5,.8]]);
  if(pm){colinas(c,[[-7,2,7,2.6],[25,1,8,3],[9,-9,12,3.4,1],[-11,14,7,2],[29,14,7,2.2],[-4,-7,8,2.4,1],[22,-8,9,2.8,1]],['#b4cc5c','#94b44c']);planta(c,gOvelha(),[[-1.6,-.3,5,1],[-2.7,-.3,6.6,.9,.4],[-1.3,-.3,9.4,1,-.5],[-2.4,-.3,16.6,1],[19.2,-.3,6,1],[20.4,-.3,7.6,.9,.5],[19.1,-.3,12.8,1,-.3],[19.6,-.3,17.4,.95],[4.4,-.3,-1.6,.9],[13.4,-.3,-1.9,.9,.4],[11,-.3,-3,.8]])}
  // vitórias-régias no rio
  if(rg||pm){const vr=[],vf=[];for(let y=1;y<MH;y++)for(let x=0;x<MW;x++)if(cel(x,y)==='~'&&cel(x,y+1)==='~'&&r2()<.3){const q=[x+.3+r2()*.4,-.12,y+.3+r2()*.4,.8+r2()*.5];vr.push(q);if(r2()<.35)vf.push([q[0],-.02,q[2],1])}planta(c,new T3.CylinderGeometry(.36,.33,.07,9),vr,new T3.MeshLambertMaterial({color:'#4fb050'}),false);planta(c,new T3.ConeGeometry(.11,.2,6),vf,new T3.MeshLambertMaterial({color:'#ff9fc8'}),false)}
  const ipe=new T3.Mesh(am||pm?gSama():pt?gRoxo():at_?gManaca():gIpe(),matV());ipe.castShadow=true;ipe.position.set(9.5,0,14.6);ipe.scale.setScalar(.8);c.add(ipe);
  const casa=rg||ce_||pm||nv?casaNila(PALHA):oca3d();casa.position.set(3.5,0,17.95);c.add(casa);const bar=barraca3d();bar.position.set(9.5,0,17.4);c.add(bar);
  nv?.mundo?.(c);if(MP.fora)poe3(c,gAero(),[[15.75,0,19.5,1,-.18]]);
  // o resto da aldeia, em volta de onde o Curumim mora
  if(ald)for(const[x,z,e,r]of[[-1.6,15.2,1.05,.35],[-2.1,18.4,.9,.5],[19.4,15.4,1.05,-.35],[20,18.6,.9,-.5]]){const o=oca3d();o.position.set(x,-.02,z);o.scale.setScalar(e);o.rotation.y=r;c.add(o)}
  const mats=[];casa.traverse(o=>{if(o.material)mats.push(...[].concat(o.material))});
  MU={c,am,pm,pt:pt||at_,ipe,lz,ta,ma,casa,mats,cam:new T3.PerspectiveCamera(46,1,.5,90),gente:new Map(),bri:new Map(),eu:heroi3d(),alvo:new T3.Vector3(),p:nuvemP(c),seg:null,sx:0,sz:0};c.add(MU.eu);
  const ga=geoSinal();
  for(const g of GENTE){let o;if(g.bicho&&!g.gente){o=new T3.Group();const b=bicho3d(g.bicho);b.scale.setScalar(1.2);o.add(b);o.position.set(g.x+(g.lenda?.5:1),0,g.y+.4);if(g.lenda){b.scale.setScalar(.8);o.es=estrelas3d(1.7,.75,7);o.add(o.es)}}else if(g.placa){o=placa3d();o.position.set(g.x+.5,0,g.y+.5)}else{o=gente3d(g.cor);o.position.set(g.x+.5,0,g.y+.5);if(g.time||g.modo||g.cerco){o.av=new T3.Mesh(ga,MATV);o.add(o.av)}}c.add(o);MU.gente.set(g.id,o)}
}
// o: {g grupo} ou o próprio grupo
function bichoAnda(o,id){if(o.isObject3D){const q=o.userData;q.g=o;if(q.id!==id){bichoAnda(q,id);q.e.visible=false}return}if(o.id!==id){if(o.m)o.g.remove(o.m,o.e);o.m=miniBicho(id,false);o.e=miniBicho(id,true);o.g.add(o.m,o.e);if(o.es)o.g.remove(o.es);o.es=null;if(BICHOS[id].lenda){o.es=estrelas3d(1.1,.5,5);o.es.children[0].onBeforeRender=()=>o.es?.anda(performance.now());o.es.children[0].frustumCulled=false;o.g.add(o.es)}o.id=id}}
function mundo(t,dt){
  const chm=S.m+(S.f[MP.chefe]?1:0);if(MU?.ch!==chm){if(CENARIOS[chm])MU=CENARIOS[chm];else{montaMundo();CENARIOS[chm]=MU;MU.ch=chm}MU.pronto=false}
  const M=MU,k=ANDA.t,px=S.x-ANDA.fx*(1-k),py=S.y-ANDA.fy*(1-k),pulo=k<1&&!calmo?Math.abs(Math.sin(k*Math.PI))*.05:0;
  if(k>=1&&M.pk<1)M.pe=!M.pe;M.pk=k;M.eu.position.set(px+.5,pulo,py+.5);M.eu.quadro(ANDA.dir,k<1&&k>.2&&k<.8?(M.pe?1:3):0);if(ANDA.cafe){M.eu.quadro(0,0);M.eu.item('cafe'+ANDA.cafe);if(ANDA.cafe<3)auraItem('cafe',px+.5,py+.5,0,dt,false)}else{M.eu.item(visual());auraItem(visual(),px+.5,py+.5,ANDA.dir,dt,k<1)}
  // parceiro da dupla online, quando está no mesmo mapa
  const P=typeof SALA!=='undefined'&&SALA?.anda&&SALA.P,ve=P&&P.a&&P.m===S.m&&Date.now()-P.t<20000&&SALA.par;if(ve){let q=M.par;const nm=SALA.par.nome;
    if(!q||q.nm!==nm){if(q)M.c.remove(q.g,q.b);q=M.par={nm,g:heroi3d(),b:new T3.Group(),x:P.x,y:P.y};q.g.children[0].material.color.set('#b4dcff');
      const et=new T3.Mesh(new T3.PlaneGeometry(1.5,.336),new T3.MeshBasicMaterial({map:texDe(tela(152,34,g=>{g.fillStyle='#1b1026';g.fillRect(0,0,152,34);g.fillStyle='#0f8f7c';g.fillRect(3,3,146,28);g.fillStyle='#fff';g.font='22px Jogo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(nm,76,18,138)}))}));et.position.y=1.85;et.rotation.x=-.3;q.g.add(et);M.c.add(q.g,q.b)}
    const ax=P.x-q.x,ay=P.y-q.y,l=Math.hypot(ax,ay),v=dt/190;if(l>6){q.x=P.x;q.y=P.y}else if(l>.01){const e=Math.min(1,v*Math.max(1,l)/l);q.x+=ax*e;q.y+=ay*e}
    q.g.position.set(q.x+.5,0,q.y+.5);q.g.quadro(P.d,l>.05?((t/160|0)&1?1:3):0);if(P.cf){q.g.quadro(0,0);q.g.item('cafe'+P.cf);auraItem('cafe',q.x+.5,q.y+.5,0,dt,false)}else{q.g.item(SALA.par.ce?[]:SALA.par.len);auraItem(SALA.par.ce?[]:SALA.par.len,q.x+.5,q.y+.5,P.d,dt,l>.05)}bichoAnda(q.b,SALA.par.c.id);if(!q.o)q.o=q.b;const[dx,dy]=DIRS[P.d];q.sx=(q.sx??q.x)+((q.x-dx*.95)-(q.sx??q.x))*.15;q.sy=(q.sy??q.y)+((q.y-dy*.95)-(q.sy??q.y))*.15;q.b.position.set(q.sx+.5,0,q.sy+.5)}
  if(M.par){M.par.g.visible=M.par.b.visible=!!ve}
  if(M.pm&&!calmo&&Math.random()<dt/90)pts.push({x:px-6,y:.3+Math.random()*2.4,z:py-5+Math.random()*9,vx:.09+Math.random()*.06,vy:(Math.random()-.5)*.006,vz:0,g:0,s:.05,c:sorteia(['#ffffff','#f4ffd0','#e8f0a0']),v:0,m:90});
  // o primeiro do time segue você
  const lid=S.time.find(c=>c.hp>0);if(!M.seg){M.seg={g:new T3.Group()};M.c.add(M.seg.g);M.sx=px;M.sz=py}
  if(lid){bichoAnda(M.seg,lid.id);const[ax,ay]=ANDA.atras||[S.x,S.y+1],[bx,by]=ANDA.atras2||[ax,ay],cf=ANDA.cafe,tx=cf?px+1.35:bx+(ax-bx)*k,ty=cf?py-.1:by+(ay-by)*k;if(Math.hypot(tx-M.sx,ty-M.sz)>3){M.sx=tx;M.sz=ty}const vx=tx-M.sx;M.sx+=(tx-M.sx)*.35;M.sz+=(ty-M.sz)*.35;if(Math.abs(vx)>.02)M.seg.dir=vx>0;M.seg.m.visible=!M.seg.dir;M.seg.e.visible=!!M.seg.dir;M.seg.g.position.set(M.sx+.5,k<1?Math.abs(Math.sin(k*Math.PI*2))*.12:0,M.sz+.5)}M.seg.g.visible=!!lid;
  for(const g of GENTE){const o=M.gente.get(g.id);o.visible=aVista(g);if(o.es)o.es.anda(t);if(g.bicho&&!g.gente)o.children[0].scale.y=(g.lenda?.8:1.2)+Math.sin(t/700)*.03;else if(!g.placa){o.quadro(g.olha||0,0);if(o.av){o.av.visible=!S.f[g.id];o.av.position.y=1.38+(Math.sin(t/250)>0?.06:0)}}}
  for(const[b,o]of M.bri)if(!brilhos.includes(b)){M.c.remove(o.g);M.bri.delete(b)}
  for(const b of brilhos){let o=M.bri.get(b);if(!o){o={g:new T3.Group()};bichoAnda(o,b.id);M.c.add(o.g);M.bri.set(b,o)}const vx=b.x-b.px;if(Math.abs(vx)>.05)o.dir=vx>0;o.m.visible=!o.dir;o.e.visible=!!o.dir;o.g.position.set(b.px+.5,.1+((t/340+b.t|0)&1)*.09,b.py+.52)}
  if(Math.random()<dt/110)pts.push({x:8+Math.random()*3,y:2.6+Math.random()*1.2,z:14.6+Math.random()*1.4,vx:.006,vy:-.004,vz:.004,g:.0002,s:.08,c:sorteia(M.am?['#58b050','#a8e070']:M.pt?['#d868b8','#ffc8f0']:['#f8c820','#fff8a0']),v:0,m:170});
  andaP(M.p,dt);M.ma.map=M.ta[(t/420|0)%4];
  // casa fica translúcida quando você passa atrás dela
  const tr=px>=1&&px<=5&&py>=14.5&&py<=16.6;if(tr!==M.tr){M.tr=tr;for(const m of M.mats){m.transparent=tr;m.opacity=tr?.3:1;m.needsUpdate=true}}
  const at=px>=6&&px<=12&&py>=8.5&&py<13;if(at!==M.at){M.at=at;const m=M.ipe.material;m.transparent=at;m.opacity=at?.22:1;m.depthWrite=!at;m.needsUpdate=true}
  const r=W/H,zm=M.zm=(M.zm??1)+((ANDA.cafe?.56:1)-(M.zm??1))*Math.min(1,dt/170),d=(r<.9?10.4:9.4)*zm;M.cam.aspect=r;M.cam.updateProjectionMatrix();M.alvo.lerp(oP.position.set(Math.max(4.2,Math.min(MW-4.2,px+.5)),.5,Math.min(MH-2.2,py-.1)),M.pronto?.14:1);M.pronto=true;
  M.cam.position.set(M.alvo.x,M.alvo.y+d*.56,M.alvo.z+d*.83);M.cam.lookAt(M.alvo.x,.75,M.alvo.z-1.7*zm);M.lz.s.target.position.copy(M.alvo);M.lz.s.position.copy(M.alvo).add(M.lz.s.off);
  GL.render(M.c,M.cam)}
const RAIO=new T3.Raycaster(),PLANO=new T3.Plane(new T3.Vector3(0,1,0),0),PV=new T3.Vector3();
const raioDe=(e,cam)=>{const r=cv.getBoundingClientRect();RAIO.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return RAIO};
const tocaChao=e=>raioDe(e,MU.cam).ray.intersectPlane(PLANO,PV)?[Math.floor(PV.x),Math.floor(PV.z)]:null;

/* ---------- arena de batalha ---------- */
// criatura evoluída também fica maior
const porte=id=>BICHOS[id].chefe?1:BICHOS[id].lenda?1.2:[.84,1,1.15][BICHOS[id].fase-1];
const LU={cenas:{},atores:new Map(),treme:0,cam:new T3.PerspectiveCamera(36,1,.5,70)};
// lugar de cada um: lado 0 é você (perto), lado 1 é o adversário (longe)
// num duelo, os dois ficam mais perto da câmera e em diagonal
const DUELO=[[-.78,1.75],[.85,-1.5]];
const LUGAR=[[[-1.12,2.55],[1.12,1.75]],[[-1.35,-1.75],[1.35,-2.45]]];
function cenaLuta(b){
  if(LU.cenas[b])return LU.cenas[b];const c=new T3.Scene(),rio=b==='rio',am=rio||b==='amazonia',brejo=b==='brejo',pt=brejo||b==='pantanal',fogo=b==='queimada',ce_=fogo||b==='cerrado',covil=b==='covil',jar=b==='jarau',pa_=jar||b==='pampa',at_=covil||b==='atlantica',nv=ARENAS3[b],nt=b==='noite'||rio||brejo||fogo||covil||jar||!!nv?.noite,por=b==='capa',r=rng(41);
  c.background=nv?ceu(nv.ceu,nv.sol):jar?ceu(['#160616','#40102c','#8a1c34','#d8482a','#ffa040']):pa_?ceu(['#3c7cd8','#84bcf0','#d4e8f0','#ffe6b0']):covil?ceu(['#100a28','#24144a','#44206c','#6a3a88','#4f8a78']):at_?ceu(['#5890b8','#90c0d0','#c4e0dc','#e4f0ec']):fogo?ceu(['#200810','#58141c','#a82c1c','#f06818','#ffb038']):ce_?ceu(['#2868d0','#58a0f0','#a8d8f8','#ffecc0']):brejo?ceu(['#2a1840','#5a2858','#a04858','#e07848','#ffb060'],[96,92,11]):pt?ceu(['#3068c8','#68a8ec','#b8d8e8','#ffe0a8','#ffc878']):rio?ceu(['#081828','#0e2c40','#14485a','#1f6a70','#4f9a88']):nt?ceu(['#180c38','#38185c','#782c68','#c04858','#f08858']):por?ceu(['#40207c','#7c3088','#d04870','#f88048','#ffc060','#ffe898'],[64,78,13]):ceu(AZUL);
  const cor=[LIMA,CLARO];{const m=MAPAS[nv?nv.mapa:am?'amazonia':pt?'pantanal':ce_?'cerrado':at_?'atlantica':pa_?'pampa':'clareira'];LIMA=m.grama;CLARO=m.trilha}
  c.fog=new T3.Fog(nv?nv.nevoa:jar?'#a83828':pa_?'#f0ecc0':covil?'#5a4a80':at_?'#d4e8e4':fogo?'#d85020':ce_?'#ffe8c8':brejo?'#c87050':pt?'#ffe4b8':rio?'#2f6a70':nt?'#c05868':por?'#ffb868':'#d0ecfc',17,44);
  luzes(c,nv?.luz?nv.luz:jar?{sol:'#ffa070',f:1.8,ar:'#ff9a90',ch:'#803848',h:1.7,p:[-8,7,4]}:covil?{sol:'#d8b8ff',f:1.6,ar:'#a890e0',ch:'#3f6a60',h:1.75,p:[-8,7,4]}:fogo?{sol:'#ff9050',f:1.9,ar:'#ffb080',ch:'#803828',h:1.6,p:[-8,7,4]}:rio?{sol:'#c8f0ff',f:1.6,ar:'#90c8e0',ch:'#4a7868',h:1.75,p:[-8,7,4]}:nt?{sol:'#ffa890',f:1.7,ar:'#b0a0f0',ch:'#806890',h:1.7,p:[-8,7,4]}:por?{sol:'#ffc078',f:2,ar:'#ffd8c8',ch:'#c89878',h:1.75,p:[7,6,5]}:{});
  // chão pintado azulejo por azulejo: quadra clara no meio, grama em volta
  const L=36,ch=new T3.Mesh(new T3.PlaneGeometry(L,L),mapa(tela(L*16,L*16,g=>{for(let y=0;y<L;y++)for(let x=0;x<L;x++){const X=x-L/2,Y=y-L/2,q=X>=-3&&X<3&&Y>=-4&&Y<5;(q?trilhaTile:gramaTile)(g,x*16,y*16,r);if(q){g.fillStyle=LIMA[2];for(let i=0;i<16;i+=2){if(Y===-4)g.fillRect(x*16+i,y*16,1,1);if(X===-3)g.fillRect(x*16,y*16+i,1,1);if(X===2)g.fillRect(x*16+15,y*16+i,1,1)}}}})));ch.rotation.x=-Math.PI/2;ch.receiveShadow=true;c.add(ch);
  [LIMA,CLARO]=cor;const P=nv?nv.arv:am?[FOLHAZ,'z']:pt?[OLIVA,'o']:ce_?[SECO,'s']:at_?[SERRA,'v']:pa_&&!jar?[CAMPO,'p']:nt?[ROXO,'n']:[FOLHA,''],ar=[],mo=[],tu=[],fl=[],ce=[];
  if(!pa_&&!nv?.semMata)for(let x=-14;x<=14;x++)for(let z=-12;z<=-9;z++)ar.push([x+.5*(z&1),0,z,1.35+(z<-10?.25:0)]);
  for(const s of[-1,1])for(let z=-8;z<=2;z++)mo.push([s*(5.6+(z&1)*.15),0,z,1.15]);
  for(let x=-3;x<3;x++)if(x!==0&&x!==-1)ce.push([x+.5,0,-5.1,1]);
  for(const s of[-1,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++){(s<0?tu:fl).push([s*(3.6+(i%2)*.95),0,-3.6+j*.62-(i>1?2.6:0),.95])}
  for(let i=0;i<6;i++)tu.push([3.6+(i%2)*.95,0,.4+(i>>1)*.6,.95]);
  planta(c,gArv(...P),ar);planta(c,gMoita(...P),mo);planta(c,gTufo(),tu,matTufo,false);planta(c,gFlor(),fl);planta(c,gCerca(),ce);
  if(am||pt||at_){planta(c,pt?gRoxo():at_?gManaca():gSama(),[[5,0,-7.3,1],[-5.2,0,-7.6,.92]]);const ag=new T3.Mesh(new T3.PlaneGeometry(rio||pt?40:7,rio||pt?4.6:2.200),new T3.MeshLambertMaterial({color:covil?'#4a3a78':at_?'#3a8ab0':brejo?'#7a5038':pt?'#4a90b8':'#2f5f6a'}));ag.rotation.x=-Math.PI/2;ag.position.set(0,.03,rio||pt?-6.6:-7);c.add(ag);planta(c,new T3.CylinderGeometry(.4,.36,.07,9),[[-1.8,.07,-6.3,1],[1.6,.07,-6.1,1.2],[-.3,.07,-7,.8],[2.7,.07,-7,.9]],new T3.MeshLambertMaterial({color:'#4fb050'}),false);
    if(covil){const po=[[-3.4,-3.2,1.2],[-4.4,-1.6,.9],[3.5,-3.5,1.1],[4.4,-.6,1.3],[-3.4,1.4,.8],[3.500,1.900,.8],[-2.4,-5.400,1],[2.2,-5.6,.9]];planta(c,new T3.CylinderGeometry(.06,.09,.5,7),po.map(([x,z,e])=>[x,.25*e,z,e]),new T3.MeshLambertMaterial({color:'#f0e8d8'}));planta(c,new T3.SphereGeometry(.24,8,5,0,6.3,0,1.6),po.map(([x,z,e])=>[x,.45*e,z,e]),new T3.MeshBasicMaterial({color:'#5af0c0'}))}}
  else if(nv)nv.monta?.(c);
  else if(pa_){colinas(c,[[-9,-15,9,3.4,1],[8,-16,11,4.2,1],[0,-12.5,8,1.7,0],[-13,-10,7,1.7,0],[13,-10.5,7,2,0]],jar?['#5a2038','#3a1428']:['#b4cc5c','#94b44c']);
    if(!jar){planta(c,gSama(),[[5.2,0,-7.6,.8]]);planta(c,gOvelha(),[[-4.6,0,-7,1.1],[-3.3,0,-7.8,.95,.3],[-1.2,0,-8.4,.85],[1.8,0,-7.4,1,-.4],[2.9,0,-8.6,.8]])}
    else{planta(c,gPedra(),[[-3.5,0,-3,1.8],[3.8,0,-2.6,2.1],[3.5,0,1.2,1.3],[-4.6,0,-6,2.6],[4.8,0,-6.4,2.8]]);for(const[x,z,e]of[[-4.4,-7.4,1.2],[-1.7,-7.8,.9],[1.9,-7.8,1],[4.4,-7.6,1.3],[-5.2,-3.2,.8],[5.3,-3,.8]]){const l=new T3.Mesh(gLab(),new T3.MeshBasicMaterial({vertexColors:true}));l.position.set(x,0,z);l.scale.setScalar(e);c.add(l)}}}
  else if(ce_){planta(c,gIpe(),[[5,0,-7.3,1]]);planta(c,gToco(),[[-3.5,0,-3,1.4],[3.6,0,-3.400,1.3],[-4.4,0,-1,1.2],[4.3,0,.9,1.3],[-3.300,0,-5.8,1.2],[2,0,-6.4,1.1]]);if(fogo)for(const[x,z,e]of[[-4.6,-6.6,1],[-2.2,-7.2,1.3],[1,-7.4,1.2],[3.6,-6.9,1],[-5.2,-3.6,.8],[5.2,-3.4,.8]]){const l=new T3.Mesh(gLab(),new T3.MeshBasicMaterial({vertexColors:true}));l.position.set(x,0,z);l.scale.setScalar(e*1.1);c.add(l)}}
  else if(!nt){planta(c,gIpe(),[[5,0,-7.3,1]]);const k=oca3d();k.position.set(-3.2,0,-7.3);k.scale.setScalar(1.15);c.add(k)}else planta(c,gPedra(),[[-3.4,0,-3,1.6],[3.7,0,-2.4,1.9],[3.4,0,1.2,1.2]]);
  let her=null;if(por){const h=her=heroi3d();h.scale.setScalar(1.95);h.position.set(0,0,1.2);c.add(h)}
  const anel=new T3.Mesh(new T3.RingGeometry(.72,.86,28),new T3.MeshBasicMaterial({color:'#ffc93a',transparent:true,opacity:.95}));anel.rotation.x=-Math.PI/2;anel.position.y=.06;anel.visible=false;c.add(anel);
  const se=new T3.Mesh(new T3.ConeGeometry(.17,.34,4),new T3.MeshBasicMaterial({color:'#ff4a2f'}));se.rotation.x=Math.PI;se.visible=false;c.add(se);
  const onda=new T3.Mesh(new T3.RingGeometry(.78,1,40),new T3.MeshBasicMaterial({color:'#fff3b8',transparent:true,opacity:0,side:T3.DoubleSide,depthWrite:false}));onda.rotation.x=-Math.PI/2;onda.visible=false;c.add(onda);
  return LU.cenas[b]={c,her,p:nuvemP(c),anel,se,onda}}
function limpaAtores(){for(const a of LU.atores.values()){a.g.parent?.remove(a.g);a.m.material.dispose()}LU.atores.clear();LU.vez=LU.alvo=LU.foco=null;pts.length=0}
function poeAtor(ch,id,lado,i,esc=1){tiraAtor(ch);const g=new T3.Group(),m=bicho3d(id,!lado);g.add(m);const[x,z]=LU.duelo?DUELO[lado]:LUGAR[lado][i];const a={g,m,id,lado,i,x,z,dx:0,dy:0,dz:0,esc:1,base:(lado?1.02:.88)*esc*porte(id),flash:0,t:Math.random()*9};
  geoBicho(id,!lado).computeBoundingBox();a.alt=geoBicho(id,!lado).boundingBox.max.y*a.base;m.rotation.y=lado?.42:.5;if(BICHOS[id].lenda){a.es=estrelas3d(1.9*a.base,.95*a.base,9);g.add(a.es)}LU.atores.set(ch,a);cenaLuta(LU.b).c.add(g);return a}
function tiraAtor(ch){const a=LU.atores.get(ch);if(a){a.g.parent?.remove(a.g);a.m.material.dispose();LU.atores.delete(ch)}}
const branco=new T3.Color('#ffffff'),preto=new T3.Color('#000000');
function luta(t,dt){
  const C=cenaLuta(LU.b);
  for(const a of LU.atores.values()){const b=calmo?0:Math.sin(t/430+a.t)*.018;a.fy=(a.fy||0)+((a.sub?-a.alt*.8:0)-(a.fy||0))*Math.min(1,dt/160);a.g.position.set(a.x+a.dx,.01+a.dy+a.fy,a.z+a.dz);if(a.es){a.es.visible=a.esc>.5;a.es.anda(t);if(!calmo&&Math.random()<dt/170&&a.esc>.5)pts.push({x:a.x+a.dx+(Math.random()-.5)*1.5*a.base,y:.1,z:a.z+a.dz+.2,vx:0,vy:.018+Math.random()*.012,vz:0,g:0,s:.06,c:sorteia(['#ffe46a','#fff8d0','#ffc82e']),v:0,m:60})}a.m.scale.set(a.base*a.esc*(1-b*.5),a.base*a.esc*(1+b),a.base*a.esc);const f=a.flash>0&&((t/50|0)&1);a.m.material.emissive=f?branco:preto;a.m.material.emissiveIntensity=f?.8:0}
  const v=LU.atores.get(LU.vez);C.anel.visible=!!v;if(v){C.anel.position.set(v.x+v.dx,.06,v.z+v.dz);C.anel.scale.setScalar(1+Math.sin(t/220)*.06);C.anel.material.color.set(v.lado?'#ff5a3c':'#ffc93a')}
  const al=LU.atores.get(LU.alvo);C.se.visible=!!al;if(al){C.se.position.set(al.x,al.alt+.38+Math.sin(t/200)*.08,al.z);C.se.rotation.y=t/400}
  andaP(C.p,dt);const r=W/H,cam=LU.cam;cam.aspect=r;
  if(LU.b==='capa'){C.her.item(LU.eq);auraItem(LU.eq,0,1.2,0,dt,false,1.95);const s=calmo?0:Math.sin(t/4200)*.5;cam.fov=44;cam.position.set(s,2.5,11.6);cam.lookAt(0,1.75,0)}
  else{const d=Math.max(1,.86/r)*(LU.duelo?.84:1);cam.fov=36;cam.position.set(calmo?.3:.3+Math.sin(t/5200)*.18,4.7*d,9.9*d);cam.lookAt(0,.72,-.25)}
  // foco: a câmera mergulha em quem importa (golpe crítico)
  const fo=LU.foco;if(fo&&fo.k>0&&!calmo){const k=fo.k*fo.k*(3-2*fo.k);cam.position.lerp(PV.set(fo.x*.55,1.9,fo.z+5),k);cam.lookAt(fo.x*k+0*(1-k),.62+(.95-.62)*k,-.25+(fo.z+.25)*k)}
  if(LU.treme>0&&!calmo){cam.position.x+=(Math.random()-.5)*LU.treme*.06;cam.position.y+=(Math.random()-.5)*LU.treme*.06}
  cam.updateProjectionMatrix();GL.render(C.c,cam)}
// posição na tela, em % do palco; h é a fração da altura do bicho
function naTela(ch,h=.5){const a=LU.atores.get(ch);if(!a)return{x:50,y:50};LU.cam.updateMatrixWorld();PV.set(a.x+a.dx,.03+a.alt*h,a.z+a.dz).project(LU.cam);return{x:(PV.x+1)*50,y:(1-PV.y)*50}}
const centro=ch=>{const a=LU.atores.get(ch);return a?{x:a.x+a.dx,y:a.alt*.5,z:a.z+a.dz+.3}:{x:0,y:1,z:0}};
function explode(ch,t,n,f=1){const c=centro(ch);for(let i=0;i<n;i++){const a=Math.random()*6.28,e=Math.random()*2-.6,v=(.02+Math.random()*.07)*f;pts.push({x:c.x,y:c.y,z:c.z,vx:Math.cos(a)*v,vy:e*v+.02,vz:Math.sin(a)*v,g:t==='fogo'||t==='assombro'?-.0008:.003,s:.09+Math.random()*.13*f,c:CORES[t][i%3],v:0,m:26+Math.random()*24})}}
async function projetil(de,para,t,forte){const a=centro(de),b=centro(para),n=forte?90:42,T=24;for(let i=0;i<n;i++){const w=t==='vento'?.8:t==='terra'?.35:.45,o=()=>(Math.random()-.5)*w,g=t==='terra'?.012:0;pts.push({x:a.x+o(),y:a.y+o(),z:a.z+o(),vx:(b.x-a.x)/T,vy:(b.y-a.y)/T+g*T/2,vz:(b.z-a.z)/T,g,s:.08+Math.random()*(forte?.2:.13),c:CORES[t][i%3],v:-(i/n*15|0),m:T+3})}await espera(460)}
// moeda do PIX: cifrão em relevo dos dois lados, guarda a criatura dentro
function moeda3d(){const g=new T3.Group(),f=()=>{const m=new T3.Mesh(geo('pix',()=>relevo(tela(24,24,q=>{const p=(c,r)=>{q.fillStyle=c;for(let y=0;y<24;y++)for(let x=0;x<24;x++)if((x-11.5)**2+(y-11.5)**2<=r*r)q.fillRect(x,y,1,1)};p(PRETO,11.9);p('#f8c820',10.9);p('#fff3a0',9.4);p('#0f8f7c',8.7);p('#28c0a0',7.6);
    const S=[[11,4,2,16],[8,6,9,2],[7,7,2,4],[8,11,8,2],[15,13,2,3],[7,16,9,2]];q.fillStyle='#0a4a44';for(const[x,y,w,h]of S)q.fillRect(x+1,y+1,w,h);q.fillStyle='#ffffff';for(const[x,y,w,h]of S)q.fillRect(x,y,w,h)}),3,1/30)),matV());m.castShadow=true;m.position.y=-.4;return m};const a=f(),b=f(),v=new T3.Group();v.add(b);v.rotation.y=Math.PI;g.add(a,v);g.mats=[a.material,b.material];g.position.y=-9;cenaLuta(LU.b).c.add(g);return g}
// fumaça do cachimbo: sai devagar de quem ataca e envolve o alvo
function fumaca(de,para){const a=centro(de),b=centro(para),T=34;for(let i=0;i<46;i++){const r=Math.random;pts.push({x:a.x+(r()-.5)*.4,y:a.y+.3+(r()-.5)*.3,z:a.z,vx:(b.x-a.x+(r()-.5)*1.3)/T,vy:(b.y-a.y+.5)/T+.012*r(),vz:(b.z-a.z+(r()-.5)*.8)/T,g:0,s:.13+r()*.17,c:['#ffffff','#c9d4f4','#9aa8e0'][i%3],v:-(i/46*14|0),m:T+18})}}
// cubinhos que correm para dentro da criatura, juntando força
function carrega3d(ch,t,n){const c=centro(ch);for(let i=0;i<n;i++){const a=Math.random()*6.28,e=(Math.random()-.35)*2,d=1.5+Math.random()*1.2,T=20;const x=Math.cos(a)*d,z=Math.sin(a)*d;pts.push({x:c.x+x,y:Math.max(.1,c.y+e),z:c.z+z,vx:-x/T,vy:(c.y-Math.max(.1,c.y+e))/T,vz:-z/T,s:.16,c:CORES[t][i%3],v:-(i/n*16|0),m:T+2})}}
function ondaDe(ch,cor){const o=cenaLuta(LU.b).onda,c=centro(ch);o.position.set(c.x,.09,c.z-.3);o.material.color.set(cor);o.visible=true;return anima(520,k=>{o.scale.setScalar(.3+4.2*(1-(1-k)**2));o.material.opacity=.9*(1-k);if(k>=1)o.visible=false})}
const atorEm=e=>{raioDe(e,LU.cam);let m=null,d=1e9;for(const[k,a]of LU.atores){const r=RAIO.intersectObject(a.m)[0];if(r&&r.distance<d){d=r.distance;m=k}}return m};
