// Portões: abrem sozinhos para quem é da base e fecham depois; trancar; e preencher o vão inteiro de uma vez.
// S.trv = ['x,y,z', ...] peças trancadas. Quem decide é o anfitrião. Portão de fortaleza inimiga fica de fora.
const PT_AUTO=()=>S.op.pt!==0,VIZ6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
// todas as peças de portão coladas, abertas ou fechadas
function pecasP(x,y,z){const f=[[x,y,z]],v=new Set([chB(x,y,z)]);for(let i=0;i<f.length&&f.length<40;i++)for(const[a,b,c]of VIZ6){const p=[f[i][0]+a,f[i][1]+b,f[i][2]+c],k=chB(...p);if(!v.has(k)&&PORT(W.le(...p))){v.add(k);f.push(p)}}return f}
const noVao=(f,l)=>f.some(([x,y,z])=>l.some(o=>!o.fora&&x+1>o.x-o.w/2&&x<o.x+o.w/2&&z+1>o.z-o.w/2&&z<o.z+o.w/2&&y+1>o.y+.02&&y<o.y+o.h)),pertoTd=()=>[...jogadores(),...E];
function moveP(f,ab){let n=0;const id=ab?B.portaoa:B.portao;for(const[x,y,z]of f){if(!PORT(W.le(x,y,z))||W.le(x,y,z)===id)continue;const k=chB(x,y,z),q=danoBl.get(k);trocaBloco(W,x,y,z,id);if(q)danoBl.set(k,q);n++}if(n)SOM.toca('portao',{x:f[0][0],z:f[0][2],v:.6});return n}
const trancado=f=>!!S.trv?.length&&f.some(p=>S.trv.includes(chB(...p)));
function trancaP(x,y,z){if(!PORT(W.le(x,y,z)))return;const f=pecasP(x,y,z),ks=new Set(f.map(p=>chB(...p)));if(trancado(f))S.trv=S.trv.filter(k=>!ks.has(k));else{S.trv=[...(S.trv||[]),chB(...f[0])].slice(-60);abertoP.set(chB(...f[0]),{f,t:9})}salvar()}
// chamado pelo toque no portão
function usaPortao(a){if(!PT_AUTO()||ftL)return moveJunto(a);const era=trancado(pecasP(a.x,a.y,a.z));if(souC())paraH({ptl:[a.x,a.y,a.z]});else trancaP(a.x,a.y,a.z);SOM.toca('clique');avisa(era?'Portão destrancado: abre sozinho para você e seus aliados':'Portão trancado: não abre para ninguém',1)}
let ptT=0;const abertoP=new Map(),ondeP=new WeakMap(),limpaPt=()=>{ptT=0;abertoP.clear()};
function vigiaPt(dt){if((ptT-=dt)>0)return;const pas=.12-ptT;ptT=.12;if(souC()||FN)return;
  if(PT_AUTO()&&!ftL)for(const o of[...jogadores().filter(j=>!j.morto),...E.filter(e=>!e.fora&&(e.ali||e.obr))]){const u=ondeP.get(o),X=fl(o.x),Y=fl(o.y+.1),Z=fl(o.z);ondeP.set(o,[o.x,o.z]);if(!u)continue;const mx=o.x-u[0],mz=o.z-u[1],anda=Math.hypot(mx,mz)>.04,forca=o===J&&(K.fz||K.fx);if(!anda&&!forca)continue;
    for(let i=-2;i<3;i++)for(let k=-2;k<3;k++)for(let h=0;h<2;h++){if(W.le(X+i,Y+h,Z+k)!==B.portao)continue;const dx=X+i+.5-o.x,dz=Z+k+.5-o.z,d=Math.hypot(dx,dz);if(d>2.2||anda&&d>.9&&mx*dx+mz*dz<=0)continue;
      // com inimigo colado do outro lado, só abre para quem encosta, e nunca para aliado
      if(E.some(e=>!e.fora&&e.bravo&&!amigo(e)&&Math.hypot(e.x-X-i-.5,e.z-Z-k-.5)<5)&&(o.b||d>1.25))continue;
      const f=pecasP(X+i,Y+h,Z+k);if(trancado(f))continue;moveP(f,1);abertoP.set(chB(...f[0]),{f,t:0})}}
  for(const[k,p]of abertoP){const l=p.f.filter(q=>W.le(...q)===B.portaoa);if(!l.length){abertoP.delete(k);continue}const tr=trancado(p.f),perto=!tr&&pertoTd().some(o=>!o.fora&&(!o.b||o.ali||o.obr)&&p.f.some(q=>Math.hypot(o.x-q[0]-.5,o.z-q[2]-.5)<1.9&&Math.abs(o.y-q[1])<3));p.t=perto?0:p.t+pas;if(p.t>.45&&!noVao(l,pertoTd())){moveP(p.f,0);abertoP.delete(k)}}}
// pôr um portão num vão entre duas paredes fecha o vão inteiro, até 5 de largura e 3 de altura
function vaoP(x,y,z){const cheio=(a,b,c)=>{const id=W.le(a,b,c);return!!id&&!PORT(id)&&(BL[id].s||LIGA(id))},vazio=(a,b,c)=>{const id=W.le(a,b,c);return PORT(id)||PLANTA(id)&&id!==B.agua};let m=null;
  for(const[a,c]of[[1,0],[0,1]]){let l=0,r=0;while(l<5&&vazio(x-a*(l+1),y,z-c*(l+1))&&BL[W.le(x-a*(l+1),y-1,z-c*(l+1))].s)l++;while(r<5&&vazio(x+a*(r+1),y,z+c*(r+1))&&BL[W.le(x+a*(r+1),y-1,z+c*(r+1))].s)r++;if(!cheio(x-a*(l+1),y,z-c*(l+1))||!cheio(x+a*(r+1),y,z+c*(r+1))||l+r>4)continue;if(!m||l+r<m.l+m.r)m={a,c,l,r}}
  if(!m)return[[x,y+1,z]].filter(p=>vazio(...p)&&!PORT(W.le(...p)));let alt=1;/* a altura segue as paredes dos lados */while(alt<3&&cheio(x-m.a*(m.l+1),y+alt,z-m.c*(m.l+1))&&cheio(x+m.a*(m.r+1),y+alt,z+m.c*(m.r+1)))alt++;alt=Math.max(2,alt);
  const o=[];for(let h=0;h<alt;h++)for(let i=-m.l;i<=m.r;i++){const p=[x+m.a*i,y+h,z+m.c*i];if((i||h)&&vazio(...p)&&!PORT(W.le(...p)))o.push([...p,h*10+Math.abs(i)])}return o.sort((p,q)=>p[3]-q[3]).map(p=>p.slice(0,3))}
function completaP(x,y,z){const l=vaoP(x,y,z).filter(p=>!noVao([p],pertoTd()));let n=0;for(const p of l){const k=S.inv.findIndex(s=>s?.i==='portao');if(k<0)break;if(!mudaBloco(...p,B.portao))continue;if(--S.inv[k].n<1)S.inv[k]=null;S.c['pos'+B.portao]=(S.c['pos'+B.portao]||0)+1;n++}if(l.length>n)avisa(`Faltam ${l.length-n} portões para fechar o vão inteiro`,1);else if(PT_AUTO()&&!S.c.dicaP){S.c.dicaP=1;avisa('O portão abre sozinho quando você chega, e fecha depois. Toque nele para trancar',1)}}
const limpaTrv=o=>(Array.isArray(o)?o:[]).filter(k=>typeof k==='string'&&/^-?\d{1,6},\d{1,3},-?\d{1,6}$/.test(k)).slice(0,60);
