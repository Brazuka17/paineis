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
  for(let i=0;i<N*N;i++)if(px[i]){F[i]=Math.max(1,Math.min(12,Math.round(fr[i])));K[i]=Math.max(1,Math.min(11,Math.round(bk[i])));const y=i/N|0,x=i%N;pe=Math.max(pe,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}
  const m=new Mol(),mx=(x0+x1+1)/2;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(!px[i])continue;
    const f=F[i],b=K[i],k=lin(...px[i]),kb=lin(...(cb[i]||px[i])),X=esp?mx-x-1:x-mx,Y=pe-y;
    m.q([X,Y,f],[X+1,Y,f],[X+1,Y+1,f],[X,Y+1,f],[0,0,1],k);m.q([X+1,Y,-b],[X,Y,-b],[X,Y+1,-b],[X+1,Y+1,-b],[0,0,-1],kb);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+(esp?-dx:dx),ny=y-dy,j=ny*N+nx,v=nx<0||ny<0||nx>=N||ny>=N||!px[j];
      const lado=(z0,z1)=>{if(z1<=z0)return;const n=[dx,dy,0];
        if(dx>0)m.q([X+1,Y,z1],[X+1,Y,z0],[X+1,Y+1,z0],[X+1,Y+1,z1],n,k);else if(dx<0)m.q([X,Y,z0],[X,Y,z1],[X,Y+1,z1],[X,Y+1,z0],n,k);
        else if(dy>0)m.q([X,Y+1,z1],[X+1,Y+1,z1],[X+1,Y+1,z0],[X,Y+1,z0],n,k);else m.q([X,Y,z0],[X+1,Y,z0],[X+1,Y,z1],[X,Y,z1],n,k)};
      if(v)lado(-b,f);else{lado(F[j],f);lado(-b,-K[j])}}}
  return GEOB[ch]=m.geo(1/32)}
function bicho3d(id,esp){const m=new T3.Mesh(geoBicho(id,esp),matV());m.castShadow=true;m.receiveShadow=false;return m}

/* ---------- gente ---------- */
function gente3d([chap,roupa,pele]){
  const g=new T3.Group(),peca=f=>{const m=new Mol();f((x,y,z,w,h,d,c)=>m.cx(x,y,z,w,h,d,linH(c)));const o=new T3.Mesh(m.geo(1/15),MATV);o.castShadow=true;g.add(o);return o};
  peca(b=>{b(-3.5,4,-2,7,6,4,roupa);b(-3.5,4,-2.05,7,1,4.1,'#2a1a2e');b(-4,10,-3.5,8,7,7,pele);b(-4.2,13.5,-3.8,8.4,3,5,'#2a1a1e');b(-2.6,11.7,3.4,1.2,2,.3,'#1b1026');b(1.4,11.7,3.4,1.2,2,.3,'#1b1026');b(-3.4,10.8,3.4,1,.8,.2,'#d8755a');b(2.4,10.8,3.4,1,.8,.2,'#d8755a');
    b(-5.5,16,-5,11,1.1,10.6,chap);b(-3.8,17,-3.4,7.6,3.2,7,chap);b(-3.9,17,-3.5,7.8,1,7.2,'#2a1a2e')});
  g.pe=[peca(b=>b(-3,-4,-1.5,2.6,4.5,3,'#38344f')),peca(b=>b(.4,-4,-1.5,2.6,4.5,3,'#38344f'))];g.mao=[peca(b=>{b(-1.8,-5,-1.2,1.9,4,2.4,pele);b(-1.9,-2.5,-1.3,2.1,3,2.6,roupa)}),peca(b=>{b(-.1,-5,-1.2,1.9,4,2.4,pele);b(-.2,-2.5,-1.3,2.1,3,2.6,roupa)})];
  for(const p of g.pe)p.position.y=4/15;g.mao[0].position.set(-3.5/15,9.5/15,0);g.mao[1].position.set(3.5/15,9.5/15,0);
  g.anda=f=>{const s=Math.sin(f*Math.PI*2)*.7;g.pe[0].rotation.x=s;g.pe[1].rotation.x=-s;g.mao[0].rotation.x=-s;g.mao[1].rotation.x=s};return g}

/* ---------- cenário ---------- */
const bola=(x,y,z,cx,cy,cz,r)=>{const d=Math.hypot(x+.5-cx,(y+.5-cy)*1.08,z+.5-cz);return d<r?d/r:0};
// q: finura; árvores comuns usam cubos maiores para o celular respirar
function arvoreGeo(p,tr=['#6a4630','#7d5539'],q=.62){const r=rng(17),v=Math.round(16*q);
  return vox(v,Math.round(22*q),v,1/11/q,(i,j,l)=>{const x=(i+.5)/q-.5,y=(j+.5)/q-.5,z=(l+.5)/q-.5;if(y<7&&Math.hypot(x-7.5,z-7.5)<(y<1?2.6:2))return tr[(i+j+l)&1];
    const a=Math.max(bola(x,y,z,8,11,8,7.2),bola(x,y,z,6,15,7,5),bola(x,y,z,10.5,14,9.5,4.8));if(!a||(a>.93&&r()<.35))return null;
    const t=(y-5)/14+(r()-.5)*.35-(z<6?.1:0);return p[t<.25?0:t<.52?1:t<.85?2:3]})}
const VERDE=['#1f5c38','#2b7a42','#3d9850','#6cbd5e'],OURO=['#b8781a','#e0a51f','#ffcb35','#ffe98a'],NOITE=['#1b2a4a','#26406a','#345a80','#4d7f98'];
const GEOS={};const geo=(k,f)=>GEOS[k]||(GEOS[k]=f());
const gArv=()=>geo('arv',()=>arvoreGeo(VERDE)),gIpe=()=>geo('ipe',()=>arvoreGeo(OURO,undefined,1)),gArvN=()=>geo('arvn',()=>arvoreGeo(NOITE,['#2c2338','#3a2e48']));
const gTufo=()=>geo('tufo',()=>{const m=new Mol(),r=rng(9);for(let i=0;i<20;i++){const x=(i%5)*3.1-7.4+r()*1.6,z=(i/5|0)*3.8-6.8+r()*1.8,h=5+r()*5;m.cx(x,0,z,1.2,h*.6,1.2,linH('#2c7a3c'));m.cx(x+(r()<.5?.5:-.5),h*.6,z,1.1,h*.4,1.1,linH(r()<.4?'#8ed266':'#4fa84e'))}return m.geo(1/16)});
const gFlor=()=>geo('flor',()=>{const m=new Mol(),r=rng(4);for(const[x,z,c]of[[-5,-4,'#ff8fb8'],[3,-1,'#fff3c4'],[-2,4,'#ffc93a'],[5,5,'#ff8fb8']]){const h=3+r()*2;m.cx(x,0,z,.8,h,.8,linH('#3d7a38'));m.cx(x-1,h,z-1,2.8,1.4,2.8,linH(c));m.cx(x-.1,h+1.3,z-.1,1,.6,1,linH('#d8452b'))}return m.geo(1/16)});
const gPedra=()=>geo('pedra',()=>vox(10,6,9,1/14,(x,y,z)=>bola(x,y,z,5,1,4.5,4.6-y*.1)?['#8a8a92','#9c9ca6','#74747e'][(x*3+y*5+z)%3]:null));
const gCasa=()=>geo('casa',()=>{const m=new Mol(),b=(x,y,z,w,h,d,c)=>m.cx(x,y,z,w,h,d,linH(c));
  b(-21,0,-12,42,3,24,'#8d7a68');b(-20,3,-11,40,17,22,'#f3e3c4');b(-20.2,3,-11.2,40.4,2,22.4,'#d9c096');
  b(-4,3,11,8,13,.8,'#2f6f8f');b(-3,4,11.6,6,11,.5,'#3f8bb0');b(1.6,9,12,1,1.4,.6,'#ffc93a');b(-5,0,11,10,2,5,'#b3a08a');
  for(const x of[-15,9]){b(x-1,8,11,8,8,.7,'#2f6f8f');b(x,9,11.4,6,6,.6,'#ffe9a0');b(x+2.6,9,11.8,.8,6,.4,'#2f6f8f');b(x-1,6.6,11,8,1.4,2.6,'#96603a');b(x,8,12,1.4,1.4,1.4,'#ff8fb8');b(x+3,8,12,1.4,1.4,1.4,'#ffc93a')}
  for(let i=0;i<9;i++)b(-23+i*.6,20+i*1.5,-14.5+i*1.55,46-i*1.2,1.6,29-i*3.1,i%2?'#d8603d':'#b9432c');b(10,24,-6,4,10,4,'#a8593f');b(9.5,33,-6.5,5,1.4,5,'#7d3c2a');return m.geo(1/16)});
const vento={value:0};
const matTufo=(()=>{const m=matV();m.onBeforeCompile=s=>{s.uniforms.uT=vento;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x+=sin(uT*1.7+instanceMatrix[3].x*1.3+instanceMatrix[3].z)*position.y*.14;\n#endif')};return m})();
function planta(cena,g,lista,mat=MATV,somb=true){if(!lista.length)return;const m=new T3.InstancedMesh(g,mat,lista.length),o=new T3.Object3D();lista.forEach(([x,y,z,s=1,r=0,tom],i)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=r;o.updateMatrix();m.setMatrixAt(i,o.matrix);if(tom)m.setColorAt(i,COR.setRGB(tom,tom,tom*.96))});m.castShadow=somb;m.receiveShadow=true;m.frustumCulled=false;cena.add(m);return m}
const texDe=c=>{const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.anisotropy=4;return t};
function ceu(cs){const c=document.createElement('canvas');c.width=2;c.height=256;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256);cs.forEach(([p,k])=>q.addColorStop(p,k));g.fillStyle=q;g.fillRect(0,0,2,256);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;return t}
function luzes(cena,{sol='#fff0cf',f=2.3,ar='#cfe8ff',ch='#5c7a4a',h=1.5,p=[-5,10,6],area=11}={}){const a=new T3.HemisphereLight(ar,ch,h),s=new T3.DirectionalLight(sol,f);s.position.set(...p);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-area,right:area,top:area,bottom:-area,near:1,far:40});s.shadow.bias=-.0006;s.shadow.normalBias=.03;cena.add(a,s,s.target);s.off=new T3.Vector3(...p);return{a,s}}

/* ---------- partículas em cubos ---------- */
const MAXP=700,pts=[];
function nuvemP(cena){const m=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial(),MAXP);m.frustumCulled=false;m.count=0;for(let i=0;i<MAXP;i++)m.setColorAt(i,COR.set('#fff'));cena.add(m);return m}
const oP=new T3.Object3D();
function andaP(m,dt){const k=dt/16.7;let n=0;for(let i=pts.length-1;i>=0;i--){const p=pts[i];p.v+=k;if(p.v<0)continue;if(p.v>p.m){pts.splice(i,1);continue}p.x+=p.vx*k;p.y+=p.vy*k;p.z+=p.vz*k;p.vy-=(p.g||0)*k;if(p.y<.04){p.y=.04;p.vy*=-.35}if(n>=MAXP)continue;oP.position.set(p.x,p.y,p.z);oP.rotation.set(p.v*.1,p.v*.13,0);oP.scale.setScalar(Math.max(.01,p.s*(1-p.v/p.m)));oP.updateMatrix();m.setMatrixAt(n,oP.matrix);m.setColorAt(n,COR.set(p.c));n++}
  m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}

/* ---------- mundo ---------- */
let MU=null;
const altura=(x,y)=>({'=':-.07,'~':-.38}[cel(x,y)]||0);
function montaMundo(){
  const c=new T3.Scene();c.background=new T3.Color('#8fcbe0');c.fog=new T3.Fog('#8fcbe0',17,34);const lz=luzes(c);
  // chão: a mesma arte de antes como textura, com trilha rebaixada e água funda
  const tx=texDe(pintaChao()),p=[],u=[],n=[],mu=new Mol();
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const h=altura(x,y),a=cel(x,y)==='~';
    if(!a){const e=.002;for(const[i,j]of[[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]]){p.push(x+i,h,y+j);n.push(0,1,0);u.push((x+i+(i?-e:e))/MW,1-(y+j+(j?-e:e))/MH)}}
    for(const[dx,dy]of DIRS){const v=altura(x+dx,y+dy);if(v>=h||cel(x+dx,y+dy)===undefined)continue;const k=linH(v<-.2?'#8a6a3e':'#4f8f3c'),X=x+(dx>0),Z=y+(dy>0);
      if(dx>0)mu.q([X,v,y+1],[X,v,y],[X,h,y],[X,h,y+1],[1,0,0],k);else if(dx<0)mu.q([x,v,y],[x,v,y+1],[x,h,y+1],[x,h,y],[-1,0,0],k);else if(dy>0)mu.q([x,v,Z],[x+1,v,Z],[x+1,h,Z],[x,h,Z],[0,0,1],k);else mu.q([x+1,v,y],[x,v,y],[x,h,y],[x+1,h,y],[0,0,-1],k)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));
  const ch=new T3.Mesh(g,new T3.MeshLambertMaterial({map:tx}));ch.receiveShadow=true;c.add(ch);const par=new T3.Mesh(mu.geo(),MATV);par.receiveShadow=true;c.add(par);
  const fora=new T3.Mesh(new T3.PlaneGeometry(80,80),new T3.MeshLambertMaterial({color:'#5a9a44'}));fora.rotation.x=-Math.PI/2;fora.position.set(MW/2,-.42,MH/2);fora.receiveShadow=true;c.add(fora);
  // água com brilho em blocos
  const w=document.createElement('canvas');w.width=w.height=32;const q=w.getContext('2d'),r=rng(3);q.fillStyle='#3a92d4';q.fillRect(0,0,32,32);for(let i=0;i<22;i++){q.fillStyle=['#5fb2e8','#2f80c2','#a8e0f8'][i%3];q.fillRect(r()*26|0,r()*32|0,3+r()*4|0,1)}
  const tw=texDe(w);tw.wrapS=tw.wrapT=T3.RepeatWrapping;tw.repeat.set(MW/2,MH/2);const ag=new T3.Mesh(new T3.PlaneGeometry(MW,MH),new T3.MeshLambertMaterial({map:tw,emissive:'#0d3a5c',emissiveIntensity:.5}));ag.rotation.x=-Math.PI/2;ag.position.set(MW/2,-.24,MH/2);ag.receiveShadow=true;c.add(ag);
  const ar=[],tu=[],fl=[],pe=[],r2=rng(77);
  for(let y=-4;y<MH+3;y++)for(let x=-4;x<MW+4;x++){const k=cel(x,y),den=x>=0&&y>=0&&x<MW&&y<MH;if(k==='T'){if(x>=8&&x<=10&&y>=13&&y<=15)continue;ar.push([x+.5+(r2()-.5)*.25,den?0:-.42,y+.5+(r2()-.5)*.25,.82+r2()*.32,r2()*6.3|0,.86+r2()*.22])}
    if(k===',')tu.push([x+.5,0,y+.5,.9+r2()*.25,(r2()*4|0)*Math.PI/2]);if(k==='f')fl.push([x+.5,0,y+.5,1.1,r2()*6]);if(k==='.'&&r2()<.05)pe.push([x+.2,0,y+.2,.45,r2()*6])}
  planta(c,gArv(),ar);planta(c,gTufo(),tu,matTufo,false);planta(c,gFlor(),fl);planta(c,gPedra(),pe);planta(c,gIpe(),[[9.5,0,14.4,2.1,1]]);
  const casa=new T3.Mesh(gCasa(),MATV);casa.position.set(3.5,0,17.9);casa.castShadow=casa.receiveShadow=true;c.add(casa);
  MU={c,lz,tw,cam:new T3.PerspectiveCamera(38,1,.5,60),gente:new Map(),bri:new Map(),eu:gente3d(['#ffc93a','#d8452b','#b57d4b']),alvo:new T3.Vector3(),p:nuvemP(c),seg:null,sx:0,sz:0};c.add(MU.eu);
  const aviso=new Mol();aviso.cx(-1,3,-1,2,5,2,linH('#ff4a2f'));aviso.cx(-1,0,-1,2,2,2,linH('#ff4a2f'));const ga=aviso.geo(1/13);
  for(const g of GENTE){let o;if(g.bicho){o=new T3.Group();const b=bicho3d(g.bicho);b.scale.setScalar(1.25);b.rotation.y=.25;o.add(b);o.position.set(g.x+1,-.03,g.y+.4)}else{o=gente3d(g.cor);o.position.set(g.x+.5,altura(g.x,g.y),g.y+.5);if(g.time){o.av=new T3.Mesh(ga,MATV);o.add(o.av)}}c.add(o);MU.gente.set(g.id,o)}
}
const GIRO=[0,Math.PI,-Math.PI/2,Math.PI/2];
const virar=(o,a)=>{let d=(a-o.rotation.y)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;o.rotation.y+=d*.3};
function bichoAnda(o,id,esc){if(o.id!==id){if(o.m)o.g.remove(o.m,o.e);o.m=bicho3d(id,false);o.e=bicho3d(id,true);for(const m of[o.m,o.e]){m.scale.setScalar(esc);m.rotation.y=.28;o.g.add(m)}o.e.rotation.y=-.28;o.id=id}}
function mundo(t,dt){
  if(!MU)montaMundo();const M=MU,k=ANDA.t,px=S.x-ANDA.fx*(1-k),py=S.y-ANDA.fy*(1-k),al=altura(S.x,S.y)*k+altura(S.x-ANDA.fx,S.y-ANDA.fy)*(1-k);
  M.eu.position.set(px+.5,al+(k<1?Math.abs(Math.sin(k*Math.PI*2))*.05:0),py+.5);virar(M.eu,GIRO[ANDA.dir]);M.eu.anda(k<1?k:0);
  // o primeiro do time segue você
  const lid=S.time.find(c=>c.hp>0);if(!M.seg){M.seg={g:new T3.Group()};M.c.add(M.seg.g);M.sx=px;M.sz=py}
  if(lid){bichoAnda(M.seg,lid.id,.44);const[ax,ay]=ANDA.atras||[S.x,S.y+1],[bx,by]=ANDA.atras2||[ax,ay],tx=bx+(ax-bx)*k,ty=by+(ay-by)*k;if(Math.hypot(tx-M.sx,ty-M.sz)>3){M.sx=tx;M.sz=ty}const vx=tx-M.sx;M.sx+=(tx-M.sx)*.35;M.sz+=(ty-M.sz)*.35;if(Math.abs(vx)>.02)M.seg.dir=vx>0;M.seg.m.visible=!M.seg.dir;M.seg.e.visible=!!M.seg.dir;M.seg.g.position.set(M.sx+.5,altura(Math.round(M.sx),Math.round(M.sz))+(k<1?Math.abs(Math.sin(k*Math.PI*2))*.12:0),M.sz+.5)}M.seg.g.visible=!!lid;
  for(const g of GENTE){const o=M.gente.get(g.id);o.visible=!(g.id==='chefe'&&S.f.chefe);if(g.bicho)o.children[0].scale.y=1.25+Math.sin(t/700)*.03;else{virar(o,GIRO[g.olha||0]);if(o.av){o.av.visible=!S.f[g.id];o.av.position.y=1.5+Math.sin(t/250)*.06;o.av.rotation.y=t/500}}}
  for(const[b,o]of M.bri)if(!brilhos.includes(b)){M.c.remove(o.g);M.bri.delete(b)}
  for(const b of brilhos){let o=M.bri.get(b);if(!o){o={g:new T3.Group()};bichoAnda(o,b.id,.42);M.c.add(o.g);M.bri.set(b,o)}const vx=b.x-b.px;if(Math.abs(vx)>.05)o.dir=vx>0;o.m.visible=!o.dir;o.e.visible=!!o.dir;o.g.position.set(b.px+.5,.12+Math.abs(Math.sin(t/260+b.t))*.1,b.py+.5)}
  // vaga-lumes e pétalas do ipê
  if(Math.random()<dt/90)pts.push({x:8+Math.random()*3,y:3.2+Math.random()*1.5,z:13+Math.random()*3,vx:.006,vy:-.004,vz:.003,g:.0002,s:.09,c:sorteia(['#ffcb35','#ffe98a']),v:0,m:170});
  if(Math.random()<dt/160)pts.push({x:px+(Math.random()-.5)*12,y:.4+Math.random(),z:py+(Math.random()-.5)*12,vx:.004,vy:.004,vz:0,s:.06,c:'#fff6b0',v:0,m:130});
  andaP(M.p,dt);M.tw.offset.set(Math.sin(t/3800)*.06,(t/16000)%1);
  const r=W/H,d=r<.9?13.2:11.5;M.cam.aspect=r;M.cam.updateProjectionMatrix();M.alvo.lerp(oP.position.set(Math.max(4,Math.min(MW-4,px+.5)),.4,Math.max(4,Math.min(MH-3,py+.3))),M.pronto?.14:1);M.pronto=true;
  M.cam.position.set(M.alvo.x,M.alvo.y+d*.66,M.alvo.z+d*.76);M.cam.lookAt(M.alvo);M.lz.s.target.position.copy(M.alvo);M.lz.s.position.copy(M.alvo).add(M.lz.s.off);
  GL.render(M.c,M.cam)}
const RAIO=new T3.Raycaster(),PLANO=new T3.Plane(new T3.Vector3(0,1,0),0),PV=new T3.Vector3();
const raioDe=(e,cam)=>{const r=cv.getBoundingClientRect();RAIO.setFromCamera(new T3.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return RAIO};
const tocaChao=e=>raioDe(e,MU.cam).ray.intersectPlane(PLANO,PV)?[Math.floor(PV.x),Math.floor(PV.z)]:null;

/* ---------- arena de batalha ---------- */
const LU={cenas:{},atores:new Map(),treme:0,cam:new T3.PerspectiveCamera(36,1,.5,70)};
// lugar de cada um: lado 0 é você (perto), lado 1 é o adversário (longe)
// num duelo, os dois ficam mais perto da câmera e em diagonal
const DUELO=[[-.78,1.75],[.85,-1.5]];
const LUGAR=[[[-1.12,2.55],[1.12,1.75]],[[-1.35,-1.75],[1.35,-2.45]]];
function cenaLuta(b){
  if(LU.cenas[b])return LU.cenas[b];const c=new T3.Scene(),nt=b==='noite',por=b==='capa',r=rng(41);
  c.background=ceu(nt?[[0,'#140d30'],[.45,'#4a2358'],[.62,'#c0504e'],[1,'#e88a5a']]:por?[[0,'#16224a'],[.3,'#54356e'],[.55,'#e8703f'],[.75,'#ffc06a'],[1,'#ffd58c']]:[[0,'#3f9fd8'],[.45,'#9fdcf0'],[.7,'#e8f6e0'],[1,'#e8f6e0']]);
  c.fog=new T3.Fog(nt?'#a8485a':por?'#e88a55':'#bfe6ea',13,32);
  luzes(c,nt?{sol:'#ffb08a',f:2,ar:'#8a78c8',ch:'#4a3050',h:1.5,p:[-5,8,5]}:por?{sol:'#ffc890',f:2.5,ar:'#c8a8e0',ch:'#5a4a4a',h:1.4,p:[5,7,5]}:{p:[-5,10,6]});
  const t=document.createElement('canvas');t.width=t.height=128;const g=t.getContext('2d'),cs=nt?['#6a4a62','#5d4058','#79566e']:por?['#5d8a48','#517c40','#6c9a52']:['#6db04f','#5c9d45','#7cc05b'];g.fillStyle=cs[0];g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=cs[1+(i&1)];g.fillRect(r()*128|0,r()*128|0,1+(i%3),1)}
  const tx=texDe(t);tx.wrapS=tx.wrapT=T3.RepeatWrapping;tx.repeat.set(8,8);const ch=new T3.Mesh(new T3.PlaneGeometry(60,60),new T3.MeshLambertMaterial({map:tx}));ch.rotation.x=-Math.PI/2;ch.receiveShadow=true;c.add(ch);
  // trilha de terra em blocos no centro
  const m=new Mol(),tc=nt?['#8a6470','#83606d']:['#d9b472','#cfa968'];for(let z=-9;z<9;z++)for(let x=-9;x<9;x++){const d=Math.hypot(x*.36,(z+.3)*.42);if(d<3+(r()-.5)*.5)m.cx(x*.5,0,z*.5,.5,.035,.5,linH(tc[r()<.72?0:1]),(a,b)=>b>=0)}const tr=new T3.Mesh(m.geo(),MATV);tr.receiveShadow=true;c.add(tr);
  const ar=[],ip=[],tu=[],fl=[],pe=[];
  for(let i=0;i<70;i++){const a=Math.PI*(1.0+r()*1.0),d=8+r()*9,x=Math.cos(a)*d*1.05,z=Math.sin(a)*d*.8-1.5;(i%11===5&&!nt?ip:ar).push([x,0,z,1.15+r()*.7,r()*6,.85+r()*.25])}
  for(const[x,z]of[[-5.2,-3.2],[5.3,-4.2],[-5.6,1.5],[5.6,.8]])ar.push([x,0,z,1.3,r()*6,1]);
  for(let i=0;i<60;i++){const a=r()*6.28,d=4.3+r()*4;tu.push([Math.cos(a)*d,0,Math.sin(a)*d,.6+r()*.5,r()*6]);if(i<16)fl.push([Math.cos(a+1)*d,0,Math.sin(a+1)*d,1,r()*6]);if(i<9)pe.push([Math.cos(a+2)*d,0,Math.sin(a+2)*d,.6+r()*.7,r()*6])}
  planta(c,nt?gArvN():gArv(),ar);planta(c,gIpe(),ip);planta(c,gTufo(),tu,matTufo,false);planta(c,gFlor(),fl);planta(c,gPedra(),pe);
  const anel=new T3.Mesh(new T3.RingGeometry(.72,.86,28),new T3.MeshBasicMaterial({color:'#ffc93a',transparent:true,opacity:.95}));anel.rotation.x=-Math.PI/2;anel.position.y=.06;anel.visible=false;c.add(anel);
  const se=new T3.Mesh(new T3.ConeGeometry(.17,.34,4),new T3.MeshBasicMaterial({color:'#ff4a2f'}));se.rotation.x=Math.PI;se.visible=false;c.add(se);
  const onda=new T3.Mesh(new T3.RingGeometry(.78,1,40),new T3.MeshBasicMaterial({color:'#fff3b8',transparent:true,opacity:0,side:T3.DoubleSide,depthWrite:false}));onda.rotation.x=-Math.PI/2;onda.visible=false;c.add(onda);
  return LU.cenas[b]={c,p:nuvemP(c),anel,se,onda}}
function limpaAtores(){for(const a of LU.atores.values()){a.g.parent?.remove(a.g);a.m.material.dispose()}LU.atores.clear();LU.vez=LU.alvo=LU.foco=null;pts.length=0}
function poeAtor(ch,id,lado,i,esc=1){tiraAtor(ch);const g=new T3.Group(),m=bicho3d(id,!lado);g.add(m);const[x,z]=LU.duelo?DUELO[lado]:LUGAR[lado][i];const a={g,m,id,lado,i,x,z,dx:0,dy:0,dz:0,esc:1,base:(lado?1.02:.88)*esc,flash:0,t:Math.random()*9};
  geoBicho(id,!lado).computeBoundingBox();a.alt=geoBicho(id,!lado).boundingBox.max.y*a.base;m.rotation.y=lado?.42:.5;LU.atores.set(ch,a);cenaLuta(LU.b).c.add(g);return a}
function tiraAtor(ch){const a=LU.atores.get(ch);if(a){a.g.parent?.remove(a.g);a.m.material.dispose();LU.atores.delete(ch)}}
const branco=new T3.Color('#ffffff'),preto=new T3.Color('#000000');
function luta(t,dt){
  const C=cenaLuta(LU.b);
  for(const a of LU.atores.values()){const b=calmo?0:Math.sin(t/430+a.t)*.018;a.g.position.set(a.x+a.dx,.035+a.dy,a.z+a.dz);a.m.scale.set(a.base*a.esc*(1-b*.5),a.base*a.esc*(1+b),a.base*a.esc);const f=a.flash>0&&((t/50|0)&1);a.m.material.emissive=f?branco:preto;a.m.material.emissiveIntensity=f?.8:0}
  const v=LU.atores.get(LU.vez);C.anel.visible=!!v;if(v){C.anel.position.set(v.x+v.dx,.06,v.z+v.dz);C.anel.scale.setScalar(1+Math.sin(t/220)*.06);C.anel.material.color.set(v.lado?'#ff5a3c':'#ffc93a')}
  const al=LU.atores.get(LU.alvo);C.se.visible=!!al;if(al){C.se.position.set(al.x,al.alt+.38+Math.sin(t/200)*.08,al.z);C.se.rotation.y=t/400}
  andaP(C.p,dt);const r=W/H,cam=LU.cam;cam.aspect=r;
  if(LU.b==='capa'){const s=calmo?0:Math.sin(t/4200)*.5;cam.fov=44;cam.position.set(s,2.6,11.4);cam.lookAt(0,1.9,0)}
  else{const d=Math.max(1,.86/r)*(LU.duelo?.84:1);cam.fov=36;cam.position.set(calmo?.3:.3+Math.sin(t/5200)*.18,5.1*d,9.7*d);cam.lookAt(0,.62,-.25)}
  // foco: a câmera mergulha em quem importa (golpe crítico)
  const fo=LU.foco;if(fo&&fo.k>0&&!calmo){const k=fo.k*fo.k*(3-2*fo.k);cam.position.lerp(PV.set(fo.x*.55,1.9,fo.z+5),k);cam.lookAt(fo.x*k+0*(1-k),.62+(.95-.62)*k,-.25+(fo.z+.25)*k)}
  if(LU.treme>0&&!calmo){cam.position.x+=(Math.random()-.5)*LU.treme*.06;cam.position.y+=(Math.random()-.5)*LU.treme*.06}
  cam.updateProjectionMatrix();GL.render(C.c,cam)}
// posição na tela, em % do palco; h é a fração da altura do bicho
function naTela(ch,h=.5){const a=LU.atores.get(ch);if(!a)return{x:50,y:50};LU.cam.updateMatrixWorld();PV.set(a.x+a.dx,.03+a.alt*h,a.z+a.dz).project(LU.cam);return{x:(PV.x+1)*50,y:(1-PV.y)*50}}
const centro=ch=>{const a=LU.atores.get(ch);return a?{x:a.x+a.dx,y:a.alt*.5,z:a.z+a.dz+.3}:{x:0,y:1,z:0}};
function explode(ch,t,n,f=1){const c=centro(ch);for(let i=0;i<n;i++){const a=Math.random()*6.28,e=Math.random()*2-.6,v=(.02+Math.random()*.07)*f;pts.push({x:c.x,y:c.y,z:c.z,vx:Math.cos(a)*v,vy:e*v+.02,vz:Math.sin(a)*v,g:t==='fogo'||t==='assombro'?-.0008:.003,s:.09+Math.random()*.13*f,c:CORES[t][i%3],v:0,m:26+Math.random()*24})}}
async function projetil(de,para,t,forte){const a=centro(de),b=centro(para),n=forte?90:42,T=24;for(let i=0;i<n;i++){const w=t==='vento'?.8:t==='terra'?.35:.45,o=()=>(Math.random()-.5)*w,g=t==='terra'?.012:0;pts.push({x:a.x+o(),y:a.y+o(),z:a.z+o(),vx:(b.x-a.x)/T,vy:(b.y-a.y)/T+g*T/2,vz:(b.z-a.z)/T,g,s:.08+Math.random()*(forte?.2:.13),c:CORES[t][i%3],v:-(i/n*15|0),m:T+3})}await espera(460)}
// cubinhos que correm para dentro da criatura, juntando força
function carrega3d(ch,t,n){const c=centro(ch);for(let i=0;i<n;i++){const a=Math.random()*6.28,e=(Math.random()-.35)*2,d=1.5+Math.random()*1.2,T=20;const x=Math.cos(a)*d,z=Math.sin(a)*d;pts.push({x:c.x+x,y:Math.max(.1,c.y+e),z:c.z+z,vx:-x/T,vy:(c.y-Math.max(.1,c.y+e))/T,vz:-z/T,s:.16,c:CORES[t][i%3],v:-(i/n*16|0),m:T+2})}}
function ondaDe(ch,cor){const o=cenaLuta(LU.b).onda,c=centro(ch);o.position.set(c.x,.09,c.z-.3);o.material.color.set(cor);o.visible=true;return anima(520,k=>{o.scale.setScalar(.3+4.2*(1-(1-k)**2));o.material.opacity=.9*(1-k);if(k>=1)o.visible=false})}
const atorEm=e=>{raioDe(e,LU.cam);let m=null,d=1e9;for(const[k,a]of LU.atores){const r=RAIO.intersectObject(a.m)[0];if(r&&r.distance<d){d=r.distance;m=k}}return m};
