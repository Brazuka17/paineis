# toda fusão possível: cabeça do primeiro, corpo do segundo, sem peça de rosto sobrando; e o mapa-múndi do final
from base import *
try:
  with sync_playwright() as p:
    b=chrome(p);g=pag(b,'Rafa',30,['brasito'])
    r=g.evaluate("(()=>{const e=[],ids=Object.keys(DESF).filter(i=>!BICHOS[i].chefe&&!BICHOS[i].fus);for(const i of ids){const c=CAB_[i];if(!c){e.push('sem corte '+i);continue}if(c[0]!==DESF[i].f().length)e.push('peças mudaram '+i)}return[ids.length,e]})()");ok('toda criatura tem cabeça e corpo separados',not r[1] and r[0]>=107,r)
    r=g.evaluate("(()=>{const ids=Object.keys(CAB_),e=[];let n=0;for(const a of ids)for(const b of ids){if(a===b)continue;n++;const f=PARTESF_(a,b),ol=l=>l.filter(q=>q[2]?.olho).length;if(!(f.k>.3&&f.k<2.6)||!isFinite(f.x+f.y))e.push(['tamanho',a,b,f.k]);if(!ol(f.cab))e.push(['cabeça sem olho',a]);if(ol(f.tras)+ol(f.frente))e.push(['rosto sobrando',b]);if(!f.tras.length&&!f.frente.length)e.push(['sem corpo',b])}return[n,e.slice(0,8)]})()");ok('todas as combinações',not r[1] and r[0]>11000,r)
    ids=g.evaluate("Object.keys(CAB_)");ruim=[]
    for i,a in enumerate(ids): # cada uma desenhada de verdade, como cabeça e como corpo
        q=g.evaluate("async([a,b])=>{const c=await TELAFUS_(a,b,128),d=c.getContext('2d').getImageData(0,0,128,128).data;let n=0,bd=0,pe=0;for(let y=0;y<128;y++)for(let x=0;x<128;x++)if(d[(y*128+x)*4+3]>100){n++;if(!x||x===127||!y||y===127)bd++;pe=y}return[n/16384,bd,pe]}",[a,ids[(i*37+11)%len(ids)]])
        if not(.12<q[0]<.9) or q[1]>0 or q[2]<115:ruim.append([a,ids[(i*37+11)%len(ids)],q])
    ok('desenho cabe inteiro e pisa no chão',not ruim,ruim[:6])
    r=g.evaluate("(()=>{const falta=PARADAS.filter(q=>!MUNDI.some(m=>m[0]===q[0])||!PONTOS[q[0]]);const c=document.createElement('canvas');const x=c.getContext('2d');const fora=Object.keys(PONTOS).filter(k=>!x.isPointInPath(new Path2D(MUNDI.find(m=>m[0]===k)[2]),...PONTOS[k]));const larg=MUNDI.filter(m=>m[2].split(/[Ml z]/).some(v=>Math.abs(+v)>1700&&0));return[falta.length,fora,MUNDI.length]})()");ok('mapa-múndi: cada ponto cai dentro do seu país',r[0]==0 and not r[1] and r[2]>170,r)
    r=g.evaluate("(()=>{const c=document.createElement('canvas');c.width=411;c.height=690;const T=[];for(let t=0;t<11000;t+=250){const a=performance.now();cenaLivre('',mapaMundo).d(c,1,{t0:t});T.push(performance.now()-a)}return Math.max(...T)})()");ok('mapa-múndi desenha do começo ao fim',r<400,round(r))
    # visual de pixels: criaturas novas em todas, e a fusão com cabeça de um e corpo do outro
    c=b.new_context(viewport={'width':411,'height':803});c.add_init_script("localStorage.setItem('encantaria-fofo','0')");h=c.new_page();h.on('pageerror',lambda e:errs.append(str(e)[:200]));h.goto(U);h.wait_for_timeout(1200)
    r=h.evaluate("Object.keys(BICHOS).filter(i=>!ART[i]?.q||paint(ART[i]).length!==9216||paint(ART[i]).filter(Boolean).length<900)");ok('pixels: todas as criaturas com o desenho novo',not r and not h.evaluate("FOFO_ON"),r)
    r=h.evaluate("async()=>{const o=[];for(const[a,b]of[['oncapintada','cervopan'],['tuiuvento3','capibrejo3'],['fullnayz','jaguareu3']]){const i=criaFusao(a,b),j=criaFusao(b,a);await prontaFusao(i);await prontaFusao(j);const s=x=>paint(ART[x]).map(p=>p?p.join():'').join('|');o.push(!!ART[i].q&&s(i)!==s(a)&&s(i)!==s(b)&&s(i)!==s(j)&&s(i).length>9216)}return o}");ok('pixels: a fusão tem desenho próprio, e a ordem muda',all(r),r)
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:400])
fim()
