# Talentos: pontos, efeitos medidos, chaves, redistribuir, save e tela
from base import *
AJ=open(os.path.join(JOGO,'testes','jogo.py')).read().split('AJ="""')[1].split('"""')[0]
if __name__=='__main__':
  with sync_playwright() as p:
    g=pag(p,1280,720,1,False);J=g.evaluate;J("RAIO=3;"+PARA+";"+AJ+"novo();$('#ir').click();0")
    def c(n,q):
        try:r=J("(()=>{"+q+"})()");ok(n,r is True or isinstance(r,list) and r[0] is True,r)
        except Exception as e:ok(n,False,str(e)[:400])
    F=lambda n:(g.wait_for_timeout(200),g.screenshot(path=f'/tmp/ta_{n}.png'))
    J("S.nv=137;S.mis=20;S.dia=4;S.px=60;S.cl='mago';S.fome=S.sede=90;S.eq.arma=novoItem('cajado',100);S.eq.arma.at=[];delete S.eq.arma.pw;relNasce=1e9;J.imune=0;for(const e of E)some(e);limpaE();window.alvo=(t='gol_colosso',d=3)=>{for(const e of E)some(e);limpaE();const e=nasceBicho(t,J.x,J.y,J.z-d,5,{bravo:true});e.max=e.hp=1e9;e.cd=99;return e};window.perto1=(a,b,t=.005)=>Math.abs(a/b-1)<t;0")
    print('# pontos');c('um a cada 4 níveis desde o 20',"return[[19,20,23,24,137,999].map(talP).join()==='0,1,1,2,30,60',[19,20,23,24,137,999].map(talP)]")
    c('não passa do que tem, nem de 5 por talento',"for(const r in TAL)for(const k in TAL[r].t)for(let i=0;i<9;i++)mudaTal('talmais',k);const g=talG();const m=Math.max(...Object.values(S.tal));mudaTal('talzera');return[g===30&&m===5&&talG()===0&&talL()===30,g,m]")
    print('# efeitos medidos');M="const m=(f,k,n=5)=>{S.tal={};const a=f();S.tal={[k]:n};const b=f();S.tal={};return b/a};"
    c('dano, vida, crítico, velocidade, sorte',M+"const r=[m(()=>danoBase(S),'mao'),m(()=>vidaMax(S),'casca')];S.tal={olho:5,passo:3,faro:2};r.push(soma(S,'crit'),soma(S,'vel'),soma(S,'sorte'));S.tal={};return[perto1(r[0],1.1)&&perto1(r[1],1.15)&&r[2]===5&&r[3]===3&&r[4]===6,r]")
    c('habilidade, cura, preço e experiência',M+"const cu=()=>{S.hp=1;cura(100);return S.hp-1};const xpq=()=>{S.xp=0;const n=S.nv;xp(1000);const v=S.nv>n?-1:S.xp;S.nv=n;S.xp=0;return v};const r=[m(()=>espera(0,'mago'),'folego'),m(cu,'sangue'),m(()=>precoM(1000,'orcs'),'pechincha'),m(xpq,'memoria')];return[perto1(r[0],.9)&&perto1(r[1],1.3)&&perto1(r[2],.9)&&perto1(r[3],1.2,.02),r]")
    A="const ap=()=>{S.hp=vidaMax(S);J.imune=0;J.morto=0;const h=S.hp;apanha(200,alvoE1,{magico:1});return h-S.hp};window.alvoE1=alvo();"
    c('menos dano recebido; Tudo ou Nada cobra o preço',A+M+"const r=[m(ap,'pe')];S.tal={k:'tudo'};const b=ap(),d=danoBase(S);S.tal={};const a=ap(),e=danoBase(S);return[perto1(r[0],.9,.02)&&perto1(b/a,1.2,.02)&&perto1(d/e,1.3),r,b/a,d/e]")
    c('Primeiro Golpe apara um a cada 12 segundos',A+"S.tal={k:'escudo'};talT.es=0;const a=ap(),b=ap();vigiaTal(12.1);const d=ap();S.tal={};return[a===0&&b>0&&d===0,a,b,d]")
    c('Hoje Não segura uma vez em 90 segundos',"S.tal={k:'naohoje'};talT.na=0;J.imune=0;S.hp=5;apanha(1e6,alvo(),{magico:1});const a=S.hp,m=J.morto;J.imune=0;S.hp=5;apanha(1e6,E[0],{magico:1});const b=J.morto;J.morto=0;J.caido=0;S.hp=vidaMax(S);S.tal={};return[a>vidaMax(S)*.25&&!m&&b>0,a,m,b]")
    c('Segundo Fôlego só depois de 5 segundos',"for(const e of E)some(e);limpaE();S.tal={descanso:5};S.hp=vidaMax(S)*.3;J.semDano=0;roda(3);const a=S.hp/vidaMax(S);J.semDano=6;roda(2);const b=S.hp/vidaMax(S);S.tal={};return[b-a>.09&&a<.36,a,b]")
    c('Sede de Luta liga ao derrubar e acaba',"S.tal={embalo:5};const d=danoBase(S);morreE(nasceBicho('lobo',J.x,J.y,J.z-4,5,{}));const a=danoBase(S)/d;roda(5.4);const b=danoBase(S)/d;S.tal={};return[perto1(a,1.2)&&perto1(b,1),a,b]")
    c('Onda de Choque a cada 6 golpes',"const e=alvo('gol_colosso',3),o=nasceBicho('gol_colosso',J.x+2,J.y,J.z-3,5,{bravo:true});o.max=o.hp=1e9;S.tal={k:'onda'};FXS.ondN=0;const l=[];for(let i=0;i<12;i++){const h=o.hp;talGolpe(e,10);l.push(h-o.hp>0?1:0)}S.tal={};return[l.join('')==='000001000001',l.join('')]")
    c('Comandante e Pé na Estrada',"S.tal={k:'comando'};const a=talServo();S.tal={k:'aventura'};S.ev=null;evEu();for(let i=0;i<9&&!S.ev.a;i++)abreEv('ataque');fechaEv();const px=(S.ev.px-agoraG())*DIA_SEG;S.din=0;premioEv('ataque',J.x,J.z);const d=S.din;S.tal={};S.din=0;premioEv('ataque',J.x,J.z);return[a===1.4&&talServo()===1&&px<=EV_MIN[1]/2+1&&d===Math.round(S.din*1.5),a,px,d,S.din]")
    print('# chaves');c('pede 12 pontos no caminho, uma por vez, e desliga se tirar',"mudaTal('talk','tudo');const a=!S.tal.k;for(const k of['mao','olho','folego'])for(let i=0;i<4;i++)mudaTal('talmais',k);mudaTal('talk','tudo');const b=S.tal.k;for(const k of['casca','pe','sangue'])for(let i=0;i<4;i++)mudaTal('talmais',k);mudaTal('talk','naohoje');const d=S.tal.k;mudaTal('talmenos','casca');return[a&&b==='tudo'&&d==='naohoje'&&!S.tal.k,a,b,d,S.tal]")
    J("mudaTal('talmais','casca');mudaTal('talk','naohoje');abre('classe',{cjt:3})");F('pc')
    c('botões da tela funcionam',"const n=talN('faro');document.querySelector('[data-a=talmais][data-q=faro]').click();return[talN('faro')===n+1,n]")
    c('salva e volta igual; pontos demais são cortados',"const o=limpaS(JSON.parse(pacote0()));const s=JSON.parse(pacote0());s.nv=24;s.tal={mao:5,olho:5,k:'tudo'};const q=limpaS(s);delete s.tal;const z=limpaS(s);return[JSON.stringify(Object.entries(o.tal).sort())===JSON.stringify(Object.entries(S.tal).sort())&&q.tal.mao===2&&!q.tal.olho&&!q.tal.k&&!!z,o.tal,q.tal]")
    c('antes do 20 explica',"const n=S.nv;S.nv=10;const t=negaTal();S.nv=n;return[/nível 20/.test(t),t]")
    g.set_viewport_size({'width':740,'height':360});J("abre('classe',{cjt:3})");F('cel');c('no celular nada sai da tela',"const p=$('#painel .cor');return[p.scrollWidth<=p.clientWidth+1,p.scrollWidth,p.clientWidth]")
    ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
