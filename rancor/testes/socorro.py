# Aliados ajudam contra bandos fora do Cerco, sons por elemento, escolta que não se perde
from caravana import *
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,1280,720,1);J=g.evaluate;J("RAIO=4;"+PARA+";"+AJ+";"+AG+AC);J("novo();$('#ir')?.click()")
    J("window.pac=(n=2)=>{S.pac={povo:'rochanos',faltas:0,pago:0,d:S.dia,sangue:0,st:0};S.cf.rochanos=n;S.gu=null;S.dia=4;S.px=8;S.hora=.58;E.forEach(some);limpaE();socC=0;socT=0;J.imune=1e9;S.nc=0};window.bando=(n=3,d=9)=>{const l=[];for(let i=0;i<n;i++){const q=chaoG2(J.x+d,J.z+i*2-2);l.push(nasceBicho(['ver_soldado','ver_atirador','ver_especialista'][i%3],...q,12,{bravo:true}))}return l};window.chaoG2=(x,z)=>[x,W.altura(fl(x),fl(z))+1.05,z];0")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:400]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    print('# socorro');c('elfos de noite perto da base: os anões vêm (caso da foto)',"cb();pac();S.nv=45;J.x=S.est[0]+14;J.z=S.est[2]+12;J.y=W.altura(fl(J.x),fl(J.z))+1.1;window.l=bando();roda(1.4);const a=E.filter(e=>e.soc!==undefined);window.vd=l.reduce((s,e)=>s+Math.max(0,e.hp),0);return[a.length>=4&&a.every(e=>e.b.povo==='rochanos'),a.length,nivelPac(S)]")
    J("LIM();S.op.pessoa=3;J.yaw=-Math.PI/2;J.pit=-.2;enche();monta();monta();roda(.6);hud(.1);quad()");g.wait_for_timeout(200);g.screenshot(path='/tmp/soc.png')
    c('e lutam: os elfos perdem vida sem você bater',"roda(12);const v=l.reduce((s,e)=>s+(e.fora?0:Math.max(0,e.hp)),0);return[v<vd*.8,v,vd]")
    c('acabou o perigo, vão embora',"for(const e of l)if(!e.fora)some(e);roda(24);return E.filter(e=>e.soc!==undefined).length===0")
    c('não vêm um atrás do outro sem parar',"socC=agoraG()+.05;bando();socT=0;roda(2);return E.filter(e=>e.soc!==undefined).length===0")
    c('longe da base vêm menos, e só contra dois ou mais',"cb();pac();J.x+=160;J.y=W.altura(fl(J.x),fl(J.z))+1.1;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)W.garante((fl(J.x)>>4)+a,(fl(J.z)>>4)+b);bando(1);roda(1.3);const a=E.filter(e=>e.soc!==undefined).length;bando(2);socT=0;roda(1.3);const b=E.filter(e=>e.soc!==undefined).length;return[a===0&&b>0&&b<=2,a,b]")
    c('  e lutam lá também',"const l=E.filter(e=>hostilS(e)),h=l.reduce((s,e)=>s+e.hp,0);roda(14);const v=l.reduce((s,e)=>s+(e.fora?0:Math.max(0,e.hp)),0);return[v<h*.95,h,v]")
    c('obreiro também luta',"cb();pac();socC=1e9;const e=poeAli('soldado');e.obr=1;const l=bando(2,8);roda(1);return[!!e.m,e.m?.t]")
    c('não ajudam contra o próprio povo nem sem pacto',"cb();pac();for(let i=0;i<3;i++)nasceBicho('roc_soldado',...chaoG2(J.x+8,J.z+i),9,{});roda(1.3);const a=E.some(e=>e.soc!==undefined);S.pac=null;bando();socT=0;roda(1.3);return!a&&!E.some(e=>e.soc!==undefined)")
    c('no Cerco e na investida o caminho antigo continua',"cb();pac();C={onda:1,t:9,pausa:0,lado:0,povo:'verdanos',nasceu:1};chamaAli();const a=E.filter(e=>e.ali).length;socT=0;vigiaSoc(1);const b=E.filter(e=>e.ali).length;C=null;return[a>=3&&a===b,a,b]")
    print('# sons');J("window.ps=[];const o=SOM.toca;SOM.toca=(n,q)=>{ps.push(n);o(n,q)};0")
    c('cada elemento tem o seu impacto',"cb();const r={};for(const[cl,sp]of[['mago',''],['druida',''],['curandeiro',''],['necromante','fogo']]){S.cl=cl;E.forEach(some);limpaE();const e=nasceBicho('ver_soldado',J.x,J.y,J.z-3,3,{bravo:true});e.max=e.hp=1e6;ps.length=0;for(let i=0;i<12;i++){atira({x:J.x,y:J.y+1,z:J.z-2.2,vx:0,vy:0,vz:-12,g:0,d:1,de:'eu',tipo:'magia',sp,t:1});e.x=J.x;e.z=J.z-3;e.est={};roda(.2)}r[cl]=[...new Set(ps.filter(n=>/h$/.test(n)))].join()}return[r.mago==='geloh'&&r.druida==='seivah'&&r.curandeiro==='magiah'&&r.necromante==='fogoh',r]")
    print('# escolta');c('presa ou longe, volta para o lado da carroça',"cb();P.esc=2;mandaCv(k,0);cv().a=0;ate(.4);junto(5);cvT=0;roda(1.3);const h=E.filter(e=>e.hum);h.forEach(e=>{e.x+=16});roda(1.5);const c=carroCv(cv());return[h.length===4&&h.every(e=>distE(e,c)<11),h.length,h.map(e=>Math.round(distE(e,c)))]")
    c('andando 30 s, ninguém fica para trás',"for(let i=0;i<30;i++){const e=carroCv(cv());J.x=e.x+4;J.z=e.z+4;J.y=W.altura(fl(J.x),fl(J.z))+1.1;roda(1);if(!S.cr.l.length)break}const c=S.cr.l[0]&&carroCv(cv()),h=E.filter(e=>e.hum&&e.lug[0]==='c');return!c||[h.length===4&&h.every(e=>distE(e,c)<14),h.map(e=>Math.round(distE(e,c)))]")
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
