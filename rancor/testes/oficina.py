# Oficina do Torin: desfazer peças em material e criar outras
import sys
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
from runas import A
if __name__=='__main__':
  with sync_playwright() as p:
    W0,H0=int(os.environ.get('LG0',800)),int(os.environ.get('AL0',360));g=pag(p,W0,H0,1);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+"novo();$('#ir').click();0");J(A)
    J("window.pr=(nv=20)=>{ar('mago',0,0,nv,[]);S.inv.fill(null);S.sobra=[];S.eq={};S.pac=null;S.hi.n.torin=1;S.est=[fl(J.x)+1,fl(J.y),fl(J.z)];C=null;P.dz=P.dzR=null;P.tf='';rodando=true};window.pe=(r,o={})=>({i:'elmo',n:1,nv:5,r,f:0,at:[],...o});0")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:300]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    print('# desfazer')
    c('cada raridade devolve o seu material',"const m=[0,1,2,3,4].map(r=>Object.keys(devolve(pe(r)))[0]);return[m.join()==='sucata,sucata,liga,nucleo,alma'&&devolve(pe(2,{f:3})).sucata===4,m]")
    c('conjunto continua em fragmentos',"const d=devolve(pe(4,{cj:'aurora'}));return d.fragcj===CJ_DESF&&Object.keys(d).length===1")
    c('desfazer guarda o material e tira a peça',"pr();S.inv[3]=pe(3,{gm:['gm_rubi1']});desmonta(S,3);return !S.inv.some(s=>s&&EQ[s.i])&&conta(S,'nucleo')===1&&conta(S,'liga')===1&&conta(S,'gm_rubi1')===1")
    c('em lote deixa a melhor, a de conjunto, a melhorada e a com pedra',"pr();S.eq.elmo=pe(2,{nv:10});S.inv[0]=pe(2);S.inv[1]=pe(2,{nv:30});S.inv[2]=pe(2,{f:1});S.inv[3]=pe(2,{gm:['gm_rubi1']});S.inv[4]=pe(4,{cj:'aurora'});S.inv[5]=pe(2);const n=desfazR(2);return[n===2&&conta(S,'liga')===4&&S.inv.filter(s=>s&&EQ[s.i]).length===4,n]")
    print('# criar')
    J("window.rico=()=>{for(const i of['sucata','liga','nucleo','alma','insignia'])da(S,i,99)};0")
    c('cobra material e insígnias, e entrega o tipo escolhido',"pr();rico();for(const[e]of ESPACOS){const a=conta(S,'liga'),b=conta(S,'insignia'),s=criaT(e,1,'');if(!s||EQ[s.i].eq!==e||!s.cj&&!serveCl('mago',s.i)||conta(S,'liga')!==a-6||conta(S,'insignia')!==b-8)return[false,e,s]}return true")
    c('raridade segue as chances',"pr();const n=[0,1,2].map(q=>{const a=[0,0,0,0,0];for(let i=0;i<4000;i++)a[pecaT('elmo',q,'').r]++;return a.map(v=>v/40)});return[n.every((a,q)=>a.every((v,r)=>Math.abs(v-TORIN[q][3][r])<4)),n]")
    c('lendária: sempre lendária, e parte de conjunto',"pr();let j=0;for(let i=0;i<1000;i++){const s=pecaT('botas',3,'');if(s.r!==4||EQ[s.i].eq!=='botas')return[false,s];j+=!!s.cj}return[j>130&&j<270,j]")
    c('atributo garantido, sem repetir',"pr();for(const k in ATR)for(let i=0;i<40;i++){const s=pecaT('elmo',i%4,k),l=s.at.map(a=>a[0]);if(!l.includes(k)||new Set(l).size!==l.length)return[false,k,s]}return true")
    c('sem material, longe, sem Torin e no Cerco: não cria nem cobra',"pr();da(S,'insignia',50);const a=criaT('elmo',0,''),i0=conta(S,'insignia');rico();S.est[0]+=200;const b=criaT('elmo',0,'');S.est[0]-=200;delete S.hi.n.torin;const d=criaT('elmo',0,'');S.hi.n.torin=1;C={onda:0,t:9};const e=criaT('elmo',0,'');C=null;return[!a&&!b&&!d&&!e&&i0===50&&conta(S,'insignia')===149,conta(S,'insignia')]")
    c('desfazer o que criou nunca dá lucro',"pr();for(let q=0;q<4;q++){const m={};for(let i=0;i<2000;i++){const s=pecaT('elmo',q,'');if(s.cj)continue;const d=devolve(s);for(const k in d)m[k]=(m[k]||0)+d[k]/2000}for(const k in TORIN[q][1])if((m[k]||0)>=TORIN[q][1][k])return[false,q,m]}return true")
    c('save guarda os materiais',"pr();da(S,'nucleo',5);return limpaS(JSON.parse(pacote0())).inv.some(s=>s?.i==='nucleo'&&s.n===5)")
    print('# tela')
    J("pr();rico();S.eq.elmo=pe(2,{nv:18});S.inv[8]=pe(0);S.inv[9]=pe(1,{i:'botas'});S.inv[10]=pe(2);S.inv[11]=pe(3,{i:'cajado'});S.inv[12]=pe(4,{cj:'tempestade'});abre('forja');P.of='desf';desenhaPainel();0");g.wait_for_timeout(900);g.screenshot(path=f'/tmp/of1_{W0}.png')
    g.locator('[data-a=ofdesf]').nth(3).click();ok('raro para cima pede para confirmar',J("S.inv.filter(s=>s&&EQ[s.i]).length===5"));g.locator('[data-a=ofdesf]').nth(3).click();ok('  e desfaz no segundo toque',J("S.inv.filter(s=>s&&EQ[s.i]).length===4"))
    g.wait_for_timeout(200);g.locator('[data-a=ofaba]').nth(2).click();g.locator('[data-a=oftipo]').nth(3).click();g.locator('[data-a=ofqual]').nth(1).click();g.select_option('#offoco','crit');g.wait_for_timeout(150);g.screenshot(path=f'/tmp/of2_{W0}.png');g.locator('[data-a=ofcria]').click();g.wait_for_timeout(400)
    r=J("[P.novaT&&EQ[P.novaT.i].eq,P.novaT?.at.some(a=>a[0]==='crit')]");ok('cria pela tela com o atributo pedido',r==[J("ESPACOS[3][0]"),True],r);J("$('.ofn')?.scrollIntoView();0");g.screenshot(path=f'/tmp/of3_{W0}.png')
    ok('dá para equipar ali mesmo',J("(()=>{const b=$('[data-a=ofveste]');if(!b)return false;b.click();return Object.values(S.eq).includes(P.novaT)||Object.values(S.eq).some(s=>s?.at===P.novaT.at)})()"))
    ok('sem erros',not errs,errs[:4])
  print('RESULTADO:',falhas or 'tudo certo')
