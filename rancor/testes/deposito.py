# Depósito: recursos fora da mochila do nível 100 em diante
from incursao import *
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,1280,720,1,False);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+";0");J("novo();$('#ir')?.click()")
    J("window.ini=(nv=120)=>{novo(42);S.nv=nv;S.cl='mago';S.nc=3;S.bol=BOLSAS.length-1;S.inv=Array(vagasDe(S.bol)).fill(null);S.inv[0]={i:'goiaba',n:50};S.inv[2]={i:'limpa',n:7};S.inv[8]={i:'goiaba',n:99};S.inv[9]={i:'pedra',n:99};S.inv[10]={i:'pedra',n:60};S.inv[11]={i:'gm_agua1',n:3};S.inv[12]=itemQualquer(10,{mn:2});S.inv[13]={i:'portao',n:4};S.inv[14]={i:'estandarte',n:1};S.hp=50;S.fome=40;S.sede=40;J.imune=1e9;filaC.length=0;cartT=0;mudou();hud(.1)};0")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()")
        except Exception as e:r=str(e)[:500]
        ok(n,r is True or isinstance(r,list) and r[0] is True,'' if r is True else r)
    c('antes do 100 nada muda',"ini(99);clicaDp('dpativa');return[S.dep===null&&S.inv[9].n===99&&!S.c.dicaDp,S.dep]")
    c('no 100 avisa e espera ativar',"ini(100);return[S.c.dicaDp===1&&S.dep===null&&S.inv[9].n===99,S.c.dicaDp]")
    c('ativar esvazia a mochila e completa a barra',"ini();const t=['goiaba','pedra','gm_agua1','limpa'].map(i=>conta(S,i));clicaDp('dpativa');hud(.1);return[S.dep.pedra===159&&S.dep.goiaba===50&&S.inv[0].n===99&&!S.inv[8]&&!S.inv[9]&&EQ[S.inv[12].i]&&S.inv[13].i==='portao'&&S.inv[14].i==='estandarte'&&['goiaba','pedra','gm_agua1','limpa'].every((i,k)=>conta(S,i)===t[k]),S.dep]")
    c('pegar vai para o número, com a mochila cheia também',"for(let k=8;k<S.inv.length;k++)S.inv[k]??={i:'bau',n:99};da(S,'areia',250);const r=S.dep.areia===250&&!S.sobra.length;S.inv.forEach((s,k)=>{if(s?.i==='bau')S.inv[k]=null});return[r,S.dep.areia,S.sobra]")
    c('gastar usa o Depósito e não a barra',"const a=S.inv[0].n;tira(S,'goiaba',20);const b=S.dep.goiaba===30&&S.inv[0].n===a;const f=tira(S,'goiaba',129);return[b&&f&&!S.dep.goiaba&&conta(S,'goiaba')===0,conta(S,'goiaba')]")
    c('gastar demais não tira nada',"const a=conta(S,'pedra');return[!tira(S,'pedra',a+1)&&conta(S,'pedra')===a,a]")
    c('criar usa o Depósito',"S.dep.tronco=10;const r=RECEITAS.find(r=>r[0]==='tabua');cria(S,r,new Set());return[S.dep.tronco===10-r[2].tronco&&S.dep.tabua===r[1],S.dep.tronco,S.dep.tabua]")
    c('comer direto daqui',"S.dep.ensopado=2;S.fome=40;const n=S.inv.length;usaDep('ensopado');return[S.dep.ensopado===1&&S.fome>40&&S.inv.length===n,S.fome,S.dep.ensopado]")
    c('satisfeito: não gasta',"S.fome=100;S.sede=100;S.forca=0;S.dep.carne=3;usaDep('carne');return[S.dep.carne===3,S.dep.carne]")
    c('beber devolve a cuia',"S.sede=20;const c=conta(S,'cuia'),l=conta(S,'limpa');S.dep.limpa=5;const l0=conta(S,'limpa');usaDep('limpa');return[conta(S,'limpa')===l0-1&&S.sede>20&&S.inv.every(s=>!s||s.n>0),conta(S,'cuia'),c]")
    c('poção também',"S.dep.pmana=2;usaDep('pmana');return[S.dep.pmana===1&&S.foco>0,S.foco]")
    c('botão rápido de beber acha no Depósito',"S.inv.fill(null);S.dep={limpa:3,goiaba:3};S.sede=20;S.fome=90;const l=acoesPerto();ACOES.item('limpa');return[l.some(q=>q[2]==='limpa')&&conta(S,'limpa')===2,l]")
    c('encaixar e fundir pedras',"const s=novoItem('cajado',50,{mn:4});S.eq.arma=s;delete s.gm;S.dep.gm_agua1=5;const a=poeGm(s,'gm_agua1')&&S.dep.gm_agua1===4&&naBolsa('gm_agua1')===4;const b=fundeGm('gm_agua1');return[a&&b&&S.dep.gm_agua1===1&&S.dep.gm_agua2===1,S.dep]")
    c('vender do Depósito',"window.pm=pertoM;const v=Object.keys(VENDE).find(i=>ehRec(i)&&!IT[i].gema);S.dep={[v]:VENDE[v][0]*3+1};S.est=[fl(J.x),fl(J.y),fl(J.z)];S.mk=null;const d=S.din||0;P.mk='vender';const h=painelMerc();vendeM(v);const r=[h.includes(`data-q=\"${v}\"`)&&S.dep[v]===VENDE[v][0]*2+1&&S.din===d+VENDE[v][1],v,S.dep,S.din];S.est=null;return r")
    c('pôr na barra: espaço livre, e troca quando cheia',"S.inv.fill(null);S.dep={pedra:250,areia:30};poeBarra('pedra');const a=S.inv[0]?.i==='pedra'&&S.inv[0].n===99&&S.dep.pedra===151;for(let k=1;k<8;k++)S.inv[k]={i:'bau',n:1};poeBarra('areia');const b=P.movD==='areia';poeBarra('areia',0);return[a&&b&&S.inv[0].i==='areia'&&!S.dep.areia&&S.dep.pedra===250&&!P.movD,S.dep]")
    c('largar para um amigo',"S.inv.fill(null);S.dep={pedra:150};const n=CHAO.size,l=S.inv.length;comDep('pedra',99,k=>larga1(k,99));return[S.dep.pedra===51&&CHAO.size===n+1&&S.inv.length===l,S.dep,CHAO.size]")
    c('perder o Cerco leva no máximo 99 de cada',"S.dep={pedra:5000,ferro:40,limpa:3};S.inv.fill(null);S.baus={};S.est=[fl(J.x),fl(J.y),fl(J.z)];C={povo:'orcs',onda:1,t:9,pausa:0,lado:0};fimCerco(false);C=null;S.est=null;return[S.dep.pedra===4901&&S.dep.ferro===30&&S.dep.limpa===3,S.dep]")
    c('save guarda, e lixo não passa',"S.dep={pedra:5000,gm_onix3:2};const a=limpaS(JSON.parse(JSON.stringify({...S,cv:null}))).dep,b=limpaDep({pedra:-4,estandarte:9,xx:3,areia:'9',ferro:1e12});return[a.pedra===5000&&a.gm_onix3===2&&JSON.stringify(b)==='{\"ferro\":999999}'&&limpaDep(null)===null&&limpaDep([1])===null&&PESSOAL.includes('dep'),a,b]")
    c('sem criar nem sumir em 400 trocas',"ini();S.dep={};juntaDep();const t={};for(const i of REC)t[i]=conta(S,i);const L=[...REC];for(let q=0;q<400;q++){const i=L[Math.random()*L.length|0],n=1+(Math.random()*120|0);if(Math.random()<.55){da(S,i,n);t[i]+=n}else if(tira(S,i,n))t[i]-=n;if(q%7===0){const k=S.inv.findIndex((s,k)=>k<8&&!s);if(k>=0&&S.dep[i])poeBarra(i)}if(q%5===0)juntaDep()}const x=L.filter(i=>conta(S,i)!==t[i]);return[!x.length,x.map(i=>[i,t[i],conta(S,i)])]")
    for w,h,n in((1280,720,'pc'),(800,360,'de'),(390,780,'pe')):
        g.set_viewport_size({'width':w,'height':h});J("ini();S.dep={};for(const i of REC)if(Math.random()<.75)S.dep[i]=Math.random()*3000|0||1;S.dep.gm_agua1=4;juntaDep();filaC.length=0;cartT=0;abre('mochila');P.sel={d:'gm_agua1'};desenhaPainel()");g.wait_for_timeout(500);J("$('#avisos').innerHTML=''");g.screenshot(path=f'/tmp/dp_{n}.png');ok(f'{n}: cabe na largura',J("$('#painel .cor').scrollWidth<=$('#painel .cor').clientWidth+1"));J("fecha()")
    J("ini();abre('mochila')");g.wait_for_timeout(950);g.set_viewport_size({'width':1280,'height':720});g.click('[data-a=dpativa]');g.wait_for_timeout(300);ok('clique ativa',J("!!S.dep&&S.dep.pedra===159"));g.click('[data-a=dpsel][data-q=pedra]');g.wait_for_timeout(200);g.click('[data-a=dpbarra]');g.wait_for_timeout(300);ok('clique põe na barra',J("S.inv[1]?.i==='pedra'&&S.inv[1].n===99"),J("S.inv.slice(0,8)"))
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
