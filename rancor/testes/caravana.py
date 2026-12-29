# Caravanas: mandar, assalto, defesa, pagamento, caravana rival, save e telas
from guerra import *
AC=""";window.cb=(s=42)=>{base(s);S.cr={id:0,d:0,n:0,l:[],rd:S.dia};P.esc=0;const k=terrasG().filter(k=>k!==S.gu.b&&valeG(k)).sort((a,b)=>distCv(a)-distCv(b))[0];S.gu.o[k]='h';S.gu.a[k]=forteK(k).pn;S.ft[k]=[64,S.dia,0,0,0];da(S,'insignia',30);const u=pedeCv(k)[0];da(S,u[0],u[1]*5);window.k=k;window.u=u;J.x=S.est[0]+1.5;J.z=S.est[2]+.5;return k};window.cv=()=>S.cr.l[0];
window.ate=(t)=>{const c=cv();const d=c.f-c.i;c.i=agoraG()-d*t;c.f=c.i+d};window.junto=(dz=6)=>{const e=carroCv(cv())||posCv(cv());vai({x:fl(e.x),y:0,z:fl(e.z)+dz})};0"""
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,800,360,1);J=g.evaluate;J("RAIO=4;"+PARA+";"+AJ+";"+AG+AC);J("novo();$('#ir')?.click()")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:400]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    print('# mandar');c('carroça sai, e a carga e a escolta são cobradas',"cb();const a=conta(S,u[0]),i=conta(S,'insignia');P.esc=1;mandaCv(k,0);return[S.cr.l.length===1&&conta(S,u[0])===a-u[1]*4&&conta(S,'insignia')===i-1&&cv().g===1,conta(S,u[0]),a,u]")
    c('uma por vez, e o motivo aparece',"const a=conta(S,u[0]);mandaCv(k,0);return S.cr.l.length===1&&conta(S,u[0])===a&&/Já há/.test(negaCv(k))")
    c('longe da base, sem carga ou em dia de Cerco não sai',"cb();J.x+=200;const a=negaCv(k);J.x-=200;S.px=S.dia;const b=negaCv(k);S.px=99;tira(S,u[0],conta(S,u[0]));mandaCv(k,0);return[!!a&&!!b&&!(S.cr?.l.length),a,b]")
    c('terra inimiga não recebe',"cb();const x=terra(k=>!amigaG(k));saiCv(x,0,4,0);return!!negaCv(x)&&!S.cr?.l.length")
    c('o pedido muda com o dia, e são dois diferentes',"cb();const v=new Set();for(let i=0;i<14;i++){S.dia++;const p=pedeCv(k);if(p[0][0]===p[1][0])return'iguais';v.add(p.map(q=>q[0]).join())}return[v.size>2,[...v]]")
    print('  ganho por distância:',J("cb();JSON.stringify([150,250,400,600].map(d=>[d,ganhoCv(2,4,d),Math.round(durCv(d)*DIA_SEG/6)/10+' min']))"))
    print('# caminho');c('chega e paga',"cb();mandaCv(k,0);cv().a=0;const v=cv().v,i=conta(S,'insignia');ate(1.01);cvT=0;vigiaCv(1);return[!S.cr.l.length&&conta(S,'insignia')===i+v&&S.c.carav===1,v]")
    c('perto, aparece a carroça com soldados e anda',"cb();mandaCv(k,0);cv().a=0;ate(.4);junto();cvT=0;roda(1.4);const e=carroCv(cv());const x=e.x,z=e.z;ate(.43);roda(2);window.e0=e;return[!!e&&E.filter(o=>o.hum).length===2&&Math.hypot(e.x-x,e.z-z)>.5,Math.hypot(e.x-x,e.z-z),E.map(o=>o.t)]")
    J("(()=>{const e=carroCv(cv());J.x=e.x+4;J.z=e.z+3.5;J.y=e.y+.6;S.op.pessoa=1;J.yaw=Math.atan2(J.x-e.x,J.z-e.z);J.pit=-.05;camera(.03);enche();monta();monta();LIM();hud(.1);quad()})()");g.wait_for_timeout(300);g.screenshot(path='/tmp/c_carro.png');J("S.op.pessoa=3")
    c('golpe não fere a carroça',"const h=e0.hp;fere(e0,500);return e0.hp===h&&!e0.fora")
    print('# assalto');c('para, avisa e dá prazo',"cb();mandaCv(k,0);cv().a=.5;cv().r='orcs';ate(.52);cvT=0;vigiaCv(1);const f=cv().f;cvT=0;vigiaCv(1);return[cv().s===1&&cv().f>f&&cv().rn>=3&&S.seg==='cv'+cv().id,cv()]")
    c('chegando lá, os assaltantes tiram carga',"junto(14);J.imune=1e9;cvT=0;roda(16);const c=cv();return[c&&c.q<100&&c.q>20&&E.some(e=>e.ac==='r'+c.id),c?.q,E.map(e=>e.t)]")
    J("(()=>{const e=carroCv(cv());J.x=e.x+6;J.z=e.z+7;J.y=e.y+1.5;S.op.pessoa=1;J.yaw=Math.atan2(J.x-e.x,J.z-e.z);J.pit=-.12;camera(.03);enche();monta();monta();LIM();hud(.1);quad()})()");g.wait_for_timeout(300);g.screenshot(path='/tmp/c_ass.png');J("S.op.pessoa=3")
    c('faixa de defesa',"hud(.1);return $('#bcerco').innerText.includes('Defenda a caravana')");c('derrotar todos liberta, paga 15% a mais',"const c=cv();for(let i=0;i<8&&c.s===1;i++){for(const e of [...E])if(e.ac==='r'+c.id)morreE(e);limpaE();cvT=0;roda(1.1)}const q=c.q,i=conta(S,'insignia'),v=Math.ceil(c.v*q/100*1.15);ate(1.01);cvT=0;vigiaCv(1);return[c.s===2&&conta(S,'insignia')===i+v,c.s,v,q]")
    c('largada à própria sorte: a escolta conta',"const f=g=>{let n=0;for(let i=0;i<120;i++){cb();saiCv(k,0,4,g);cv().a=.5;ate(.52);cvT=0;vigiaCv(1);J.x+=400;cv().sf=agoraG()-.01;cvT=0;vigiaCv(1);J.x-=400;if(cv().q===100)n++;else if(cv().q>40||cv().q<25)return-1}return n/120};const a=f(0),b=f(2);return[a>=0&&a<.45&&b>.55,a,b]")
    c('terra perdida no caminho: a carga se perde sem quebrar',"cb();mandaCv(k,0);cv().a=0;delete S.gu.o[k];const i=conta(S,'insignia');ate(1.01);cvT=0;vigiaCv(1);return!S.cr.l.length&&conta(S,'insignia')===i")
    c('no Cerco ela espera, e a carroça some',"cb();mandaCv(k,0);cv().a=0;ate(.4);junto();cvT=0;roda(1.2);const f=cv().f;C={povo:'orcs',onda:1,t:9,pausa:0,lado:0};cvT=0;vigiaCv(1);limpaE();const r=cv().f>f&&!carroCv(cv())&&!E.some(e=>e.hum);C=null;return r")
    c('duas por dia',"cb();for(let i=0;i<3;i++){da(S,u[0],u[1]*4);mandaCv(k,0);if(S.cr.l.length){cv().a=0;ate(1.01);cvT=0;vigiaCv(1)}}return[S.c.carav===2&&/duas/.test(negaCv(k)),S.c.carav]")
    print('# caravana rival');c('aparece em parte dos dias',"cb();let n=0;for(let i=0;i<40;i++){S.dia++;S.hora=.2;S.cr.l=[];rivalCv();if(S.cr.l.length)n++;if(S.cr.l.some(c=>c.p==='h'||c.p===S.pac?.povo))return false}return[n>8&&n<32,n]")
    c('tem guardas e carroça vermelha',"let s=0;do{S.dia++;S.hora=.2;S.cr.l=[];rivalCv()}while(!S.cr.l.length&&s++<40);ate(.5);S.gu.m=[];S.gu.d=S.dia;junto(12);cvT=0;roda(1.3);const c=cv();return[E.filter(e=>e.ac==='c'+c.id).length>=4&&!!carroCv(c)&&carroCv(c).t==='carrocai',c.t,E.map(e=>e.t)]")
    J("(()=>{const e=carroCv(cv());J.x=e.x+5;J.z=e.z+6;J.y=e.y+1;S.op.pessoa=1;J.yaw=Math.atan2(J.x-e.x,J.z-e.z);J.pit=-.1;camera(.03);enche();monta();monta();LIM();hud(.1);quad()})()");g.wait_for_timeout(300);g.screenshot(path='/tmp/c_riv.png');J("S.op.pessoa=3")
    c('vencer os guardas dá o saque e rancor',"const c=cv(),i=conta(S,'insignia'),p=c.p,r=S.c[p]||0;for(let i=0;i<8&&S.cr.l.length;i++){for(const e of [...E])if(e.ac==='c'+c.id)morreE(e);limpaE();cvT=0;roda(1.1)}return[!S.cr.l.length&&S.c.assaltos===1&&conta(S,'insignia')>i&&S.c[p]>=r+2&&!E.some(e=>e.b.carro),S.c.assaltos]")
    c('ir embora não mata os guardas',"let s=0;do{S.dia++;S.hora=.2;S.cr.l=[];rivalCv()}while(!S.cr.l.length&&s++<40);ate(.4);S.gu.m=[];S.gu.d=S.dia;const t=cv().t;junto(12);cvT=0;roda(1.2);J.x+=200;cvT=0;roda(1.2);return cv().t===t&&!E.some(e=>e.cvi)")
    print('# save');c('ida e volta',"cb();mandaCv(k,0);const a=limpaS(JSON.parse(pacote0())).cr;return[a.l.length===1&&a.l[0].v===cv().v&&JSON.stringify(limpaCr(JSON.parse(JSON.stringify(a))))===JSON.stringify(a),a]")
    c('estragado não quebra',"return limpaCr(null)===null&&limpaCr({l:[{p:'x'},null,{p:'h',r:'orcs',k:'a',o:[1,2],e:[1,2],i:1,f:2,it:'pedra'},{p:'h',r:'orcs',k:'1,1',o:[1,2],e:[1,2],i:1,f:2,it:'__proto__'}]}).l.length===0")
    c('sem estandarte e sem Guerra não quebra',"cb();const e=S.est;S.est=null;abre('merc');P.mk='car';desenhaPainel();S.est=e;S.gu=null;desenhaPainel();cvT=0;vigiaCv(1);const t=$('#painel').innerText.includes('Guerra começa');fecha();return t")
    print('# tela')
    for w,h,n in((800,360,'de'),(640,360,'pe2'),(390,780,'pe'),(1280,720,'pc')):
        g.set_viewport_size({'width':w,'height':h});J("cb();{const l=terrasG().filter(q=>valeG(q)&&q!==S.gu.b&&q!==k).slice(0,2);for(const q of l){S.gu.o[q]='h';S.gu.a[q]=forteK(q).pn}}LIM();P.mk='car';abre('merc')");g.wait_for_timeout(300);g.screenshot(path=f'/tmp/ct_{n}.png');ok(f'{n}: cabe na largura',J("$('#painel .cor').scrollWidth<=$('#painel .cor').clientWidth+1&&[...document.querySelectorAll('.cvp')].every(e=>e.scrollWidth<=e.clientWidth+1)"),J("[...document.querySelectorAll('.cvp')].map(e=>[e.scrollWidth,e.clientWidth])"));J("fecha()")
    g.set_viewport_size({'width':800,'height':360});J("cb();mandaCv(k,0);cv().a=.4;cv().r='orcs';ate(.42);cvT=0;vigiaCv(1);S.cr.l.push({...cv(),id:99,p:'orcs',o:[S.est[0]-300,S.est[2]-200],e:[S.est[0]+200,S.est[2]-250],s:0,t:6});LIM();abre('mapa');P.dia=2;P.gk='';desenhaPainel()");g.wait_for_timeout(500);J("pintaG()");g.screenshot(path='/tmp/ct_g.png');J("fecha()")
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
