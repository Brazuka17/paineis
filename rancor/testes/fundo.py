# o fundo do mundo: rocha-mãe desenhada, sem buraco azul, e inquebrável
from base import *
from incursao import AJ
with sync_playwright() as p:
    g=pag(p,1000,500,1);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ);J("$('#ir').click();novo();window.X=fl(J.x);window.Z=fl(J.z);for(let i=-4;i<5;i++)for(let k=-4;k<5;k++)for(let y=1;y<5;y++)W.poe(X+i,y,Z+k,0);J.x=X+.5;J.z=Z+.5;J.y=1;J.vy=0;S.op.pessoa=1;J.pit=-.75;J.yaw=.4;W.poe(X+2,1,Z-3,B.tocha);for(const k of malhas.keys())sujos.add(k);monta();monta();roda(.5);quad()")
    g.wait_for_timeout(200);g.screenshot(path='/tmp/fundo.png');ok('pisa na rocha-mãe',J("Math.abs(J.y-1)<.05"),J("J.y"));J("temEq0=0;da(S,'picareta_estelar');J.pit=-1.5;K.acao=1;roda(6);K.acao=0");ok('não quebra nunca',J("W.le(X,0,Z)===B.base&&!W.poe(X,0,Z,0)"));ok('avisa que não quebra',J("$('#avisos').innerText.includes('não dá para')"),J("$('#avisos').innerText"))
    ok('sem erros',not errs,errs[:3])
print('RESULTADO:',falhas or 'tudo certo')
