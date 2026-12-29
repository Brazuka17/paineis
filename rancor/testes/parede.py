# Golpe de perto não atravessa parede
from socorro import *
with sync_playwright() as p:
    g=pag(p,800,360,1);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+";"+AG+AC);J("novo();$('#ir')?.click()")
    J("""window.cena_=(bloco,alt=3)=>{cb();S.gu=null;S.pac={povo:'rochanos',faltas:0,pago:0,d:S.dia,sangue:0,st:0};S.cf.rochanos=3;E.forEach(some);limpaE();relNasce=1e9;const X=fl(J.x)+40,Z=fl(J.z)+40,Y=60>ALT-12?ALT-14:60;for(let i=-9;i<10;i++)for(let k=-9;k<10;k++){W.garante((X+i)>>4,(Z+k)>>4);for(let h=-2;h<9;h++)W.poe(X+i,Y+h,Z+k,h<0?B.pedra:0);if(k===0&&bloco)for(let h=0;h<alt;h++)W.poe(X+i,Y+h,Z,B[bloco])}window.X9=X;window.Y9=Y;window.Z9=Z;J.x=X+.5;J.y=Y;J.z=Z-.35;J.vy=0;J.imune=0;S.hp=vidaMax(S);S.eq.sec=null;J.yaw=Math.PI;J.pit=0};window.fixa=(l,s)=>{for(let i=0;i<s*30;i++){for(const[e,x,z]of l)if(!e.fora){e.x=x;e.z=z;e.y=Y9;e.vx=e.vz=0}J.x=JX;J.z=JZ;J.y=Y9;passo(1/30)}};0""")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:400]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    for b in('tijolo','portao','vidro','palicada','cerca','tabua'):
        c(f'{b}: inimigo e aliado não se ferem',f"cena_('{b}');window.JX=X9+7;window.JZ=Z9-7;const a=nasceBicho('roc_soldado',X9+.5,Y9,Z9-.45,9,{{ali:1,bravo:false,soc:99}}),o=nasceBicho('orc_soldado',X9+.5,Y9,Z9+1.45,9,{{bravo:true}});o.distrai={{s:a.al={{x:a.x,y:a.y,z:a.z,t:99}},t:99}};a.m=o;const h=a.hp,k=o.hp;fixa([[a,X9+.5,Z9-.45],[o,X9+.5,Z9+1.45]],5);return[a.hp===h&&o.hp===k,h-a.hp,k-o.hp]")
        c('  nem inimigo e jogador',f"cena_('{b}');window.JX=X9+.5;window.JZ=Z9-.35;const o=nasceBicho('orc_soldado',X9+.5,Y9,Z9+1.45,9,{{bravo:true}});const h=S.hp,k=o.hp;for(let i=0;i<5;i++){{fixa([[o,X9+.5,Z9+1.45]],1);J.cdA=0;ataca({{x:0,y:0,z:1}})}}return[S.hp>=h-.5&&o.hp===k,h-S.hp,k-o.hp]")
    c('sem parede, todos se ferem',"cena_('');window.JX=X9+.5;window.JZ=Z9-.35;const a=nasceBicho('roc_soldado',X9+4.5,Y9,Z9-.45,9,{ali:1,bravo:false,soc:99}),o=nasceBicho('orc_soldado',X9+4.5,Y9,Z9+1.2,9,{bravo:true}),q=nasceBicho('orc_soldado',X9+.5,Y9,Z9+1.2,9,{bravo:true});const h=S.hp,k=o.hp,m=q.hp;fixa([[a,X9+4.5,Z9-.45],[o,X9+4.5,Z9+1.2],[q,X9+.5,Z9+1.2]],4);J.yaw=Math.PI;J.cdA=0;ataca({x:0,y:0,z:1});return[S.hp<h&&o.hp<k&&q.hp<m,h-S.hp,k-o.hp,m-q.hp]")
    c('muro baixo de 1 bloco ainda deixa bater por cima',"cena_('tijolo',1);const a={x:X9+.5,y:Y9,z:Z9-.4,h:1.9},b={x:X9+.5,y:Y9,z:Z9+1.4,h:1.9};return golpeLivre(a,b)")
    c('portão aberto deixa',"cena_('portaoa');const a={x:X9+.5,y:Y9,z:Z9-.4,h:1.9},b={x:X9+.5,y:Y9,z:Z9+1.4,h:1.9};return golpeLivre(a,b)")
    c('santuário: em dia de Cerco o botão apaga e diz por quê',"cb();S.gu=null;S.ft={};const q=acha('orcs');vai(q,0,q.r+14);ftV=0;roda(1.3);mata();S.px=S.dia;abre('profana',{ftk:q.k});const t=$('#painel').innerText,b=$('[data-a=profana]').classList.contains('nao');S.px=99;desenhaPainel();const u=$('[data-a=profana]').classList.contains('nao');fecha();return[b&&/Cerco à sua base é hoje/.test(t)&&!u,b,u]")
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
