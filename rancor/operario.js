// Operário: gera o mundo e monta as malhas fora do desenho da tela, para o jogo não dar trancos ao andar.
importScripts('dados.js','mundo.js');
let W=null,mundo=0,tab=null;const camada=(id,l)=>tab[id][l];
onmessage=({data:d})=>{
  if(d.t==='inicia'){mundo=d.mundo;tab=d.tab;W=criaMundo(d.sem,d.gen,d.tipo||'');W.abre(d.mud);return}
  if(!W||d.mundo!==mundo)return;
  if(d.t==='muda'){for(let i=0;i<d.l.length;i+=4)W.anota(d.l[i],d.l[i+1],d.l[i+2],d.l[i+3]);return}
  if(d.t==='malha'){const{cx,cz,n}=d;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)W.garante(cx+a,cz+b);const m=criaMalha(W,cx,cz,camada),c=W.pega(cx,cz),b=c.b.slice(),luz=c.luz.slice(),tr=[b.buffer,luz.buffer];for(const p of m.partes)if(p)tr.push(p.pos.buffer,p.uvl.buffer,p.lz.buffer,p.ind.buffer);postMessage({mundo,cx,cz,n,m,b,luz,topo:c.topo},tr);
    if(W.P.size>600)for(const[k,q]of W.P)if(Math.max(Math.abs(q.cx-cx),Math.abs(q.cz-cz))>12)W.P.delete(k)}};
