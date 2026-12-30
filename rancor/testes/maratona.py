# Maratona: personagem avançado (nível 137, Mago + Necromante), em cada pacto, jogando sozinho por vários minutos de jogo.
# Procura erro, número quebrado, inimigo de missão que não pode ser ferido e acontecimento que não termina.
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
V="""window.robo=(s)=>{const p=[];for(let i=0;i<s*10;i++){J.imune=J.imune>1?J.imune:1;if(J.morto)J.morto=.01;S.fome=S.sede=90;const a=S.ev?.a;let q=E.filter(e=>!e.fora&&!e.ali&&!e.b.manso&&!amigo(e)&&(e.bravo||e.ev||e.hi)&&distE(e,J)<34).sort((a,b)=>distE(a,J)-distE(b,J))[0];if(a&&a.k!=='mercador'&&i%50===0&&(!q||Math.hypot(a.x-J.x,a.z-J.z)>30)){for(let u=-2;u<3;u++)for(let v=-2;v<3;v++)W.garante((a.x>>4)+u,(a.z>>4)+v);J.x=a.x+9.5;J.z=a.z+.5;J.y=chaoCv(J.x,J.z);J.vy=0}
  if(q){J.yaw=Math.atan2(-(q.x-J.x),-(q.z-J.z));J.pit=Math.atan2(q.y+q.h*.6-J.y-1.5,distE(q,J)||1);K.acao=1;K.fz=distE(q,J)>9?-1:0;if(i%7===0){usaHab(i%3)}if(S.su>=100)usaSu();if(q!==window.uq||q.hp!==window.uh){window.uq=q;window.uh=q.hp;window.ut=0}else if(++window.ut>40){window.ut=0;const w=Math.random()*6.28;const x=q.x+Math.sin(w)*3.5,z=q.z+Math.cos(w)*3.5,y=chaoCv(x,z);if(Math.abs(y-q.y)<3){J.x=x;J.z=z;J.y=y+.05;J.vy=0}}if(i%40===0)q.hp=Math.min(q.hp,q.max*.35)}else{K.acao=0;K.fz=-1;if(i%60===0)J.yaw=Math.random()*6.28}
  if(J.y<1){J.y=60}roda(.1);limpaE();if(!Number.isFinite(S.hp+J.x+J.y+J.z+S.xp+(S.din||0)))p.push('número '+[S.hp,J.x,J.y,S.xp,S.din]);if(E.some(e=>!Number.isFinite(e.hp+e.x+e.y+e.z+e.d)))p.push('bicho '+E.find(e=>!Number.isFinite(e.hp+e.x+e.y+e.z+e.d)).t);if(p.length)break}K.acao=0;K.fz=0;return p};0"""
if __name__=='__main__':
  with sync_playwright() as p:
    for pac in ['','verdanos','rochanos','orcs','golens','demonios']:
        g=pag(p,800,360,1);J=g.evaluate;n0=len(errs);J("RAIO=2;"+PARA+";"+AJ+"novo();$('#ir').click();0");J(V);t0=time.time()
        J("""S.nv=137;S.xp=0;S.mis=MISSOES.length-1;S.dia=17;S.nc=7;S.hora=.2;S.cl='mago';S.c2='necromante';S.c.cercos=6;S.c.mortos=2400;S.tor=2;S.torM=3;for(const[e]of ESPACOS){const i=Object.keys(EQ).find(k=>!EQ[k].povo&&EQ[k].eq===e&&(e!=='arma'||k==='cajado')&&(e!=='peito'||k==='tunica'));if(i)S.eq[e]=novoItem(i,130,{mn:4})}S.eq.sec=null;S.tal={mao:5,olho:5,folego:5,casca:5,pe:5,k:'onda'};S.sl=['mago0','necromante0','necromante1'];
        S.inv[0]={i:'estandarte',n:1};S.est=[fl(J.x)+3,fl(J.y),fl(J.z)];mudaBloco(...S.est,B.estandarte);S.px=18;0""")
        if pac:J(f"S.pac={{povo:'{pac}',pos:[S.est[0]+3,S.est[1],S.est[2]],faltas:0,pago:S.dia,d:12,st:0}};0")
        r=[]
        for k in ['ataque','dragao','fenda']:
            J(f"S.ev=null;evEu();for(let i=0;i<12&&!S.ev.a;i++)abreEv('{k}');0");
            for _ in range(5):
                r+=J("robo(30)")or[]
                if not J("!!S.ev.a"):break
            if J("!!S.ev.a"):r.append(f"{k} não terminou: "+str(J("[S.ev.a.n,E.filter(e=>e.ev&&!e.fora).map(e=>[e.t,Math.round(e.hp),e.max,amigo(e),Math.round(e.x-J.x),Math.round(e.y-J.y),Math.round(e.z-J.z),e.bravo,vista(J,e)])]")))
        J("for(let i=0;i<60&&!S.rvs?.l.length;i++){S.dia++;const q=Object.keys(POVOS).find(k=>k!==S.pac?.povo);morreE(nasceBicho(POVOS[q].p+'_comandante',J.x,J.y,J.z-4,60,{bravo:true}));limpaE()}S.dia++;S.ev.a=null;S.px=S.dia+3;S.hora=.2;0")
        for v in range(5):
            J("if(S.rvs.l[0]){S.dia++;S.px=S.dia+3;S.hora=.2;S.ev.a=null;const id=S.rvs.l[0].id;for(let i=0;i<12&&!S.ev.a;i++)desafiaR(id)}0")
            for _ in range(5):
                r+=J("robo(30)")or[]
                if not J("!!S.ev.a"):break
        if not J("S.rvs.f.length"):r.append('rival não acabou: '+str(J("[S.rvs,S.ev.a,E.filter(e=>e.rv).map(e=>[e.hp,e.max,amigo(e)])]"))[:300])
        J("S.ev.a=null;S.ev.px=1e9;for(const e of E)if(!e.b.manso)some(e);limpaE();J.x=S.est[0]+2;J.z=S.est[2]+2.5;J.y=chaoCv(J.x,J.z);S.dia=S.px;S.hora=.58;window.n0=S.nc;0")
        for i in range(8):
            r+=J("robo(40)")or[]
            if J("!C&&S.nc>n0"):break
        if not J("S.nc>n0"):r.append('Cerco não terminou: '+str(J("[C&&[C.onda,C.povo,C.t],E.filter(e=>e.cerco).map(e=>[e.t,Math.round(e.hp),amigo(e)]).slice(0,5)]"))[:300])
        s=J("(()=>{const o=limpaS(JSON.parse(pacote0()));return!!o&&o.nv===S.nv})()")
        ok(f"pacto {pac or 'nenhum'}: {round(time.time()-t0)} s",not r and s and len(errs)==n0,[r[:4],errs[n0:n0+3],J("[S.nv,S.din,nCT(S.bes),nPront(),S.c.evs]")]);g.context.browser.close()
    print('RESULTADO:',falhas or 'tudo certo')
