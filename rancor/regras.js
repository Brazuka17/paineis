// Regras do jogador: progresso, mochila, itens com raridade, criação e contas de dano. Não sabem nada de tela.
// mochila: cada tamanho [nome, espaços, custo]
const BOLSAS=[['Mochila simples',32],['Mochila de couro',40,{couro:6,fibra:6}],['Mochila reforçada',48,{couro:10,ferro:6}],['Mochila de viajante',64,{couro:12,cristal:8,insignia:6}],['Mochila estelar',80,{couro:16,estelar:8,insignia:12}]];
const vagasDe=n=>(BOLSAS[n]||BOLSAS[0])[1],cresceBolsa=S=>{const q=BOLSAS[S.bol+1];if(!q||!paga(S,q[2]))return false;S.bol++;while(S.inv.length<q[1])S.inv.push(null);puxaSobra(S);return true};
const VAGAS=32,BARRA=8,novoEstado=sem=>({v:1,sem,gen:4,x:null,y:0,z:0,yaw:0,pit:0,hp:100,fome:100,sede:100,nv:1,xp:0,bol:0,inv:Array(VAGAS).fill(null),eq:{},sobra:[],baus:{},c:{mortos:0,tronco:0,cercos:0,reforco:0,forja:0},mis:0,hora:.04,dia:1,lar:null,est:null,pov:'',povD:0,cv:null,rec:{},pac:null,cf:{},cl:'',forma:null,trai:'',traiF:'',ac:{},ob:null,trv:[],gp:{},nc:0,nf:0,adi:0,foco:0,mk:null,tj:0,cs:{},fi:{m:1,n:1,s:[],b:0,bt:0,e:{}},hi:{a:0,p:0,on:1,n:{},k:{}},ru:{},su:0,din:0,dep:null,pod:{},ev:null,evl:null,rvs:null,tal:null,bes:null,cq:null,trf:null,c2:'',sl:null,sx:'',tor:0,torM:0,qb:[],qbE:null,pdr:null,mo:{t:{},a:''},gu:null,cr:null,bp:null,mal:{},inv1:0,avI:0,ft:{},rel:null,fen:{},pf:{},mon:{},seg:'',tg:[],antif:0,bal:[],px:CERCO1,sino:0,cerco:0,aviso:0,forca:0,veneno:0,op:{treme:1,opac:.9,tam:1,graf:1,g5:1,pessoa:3,sens:1,auto:1,som:1,perto:1,pt:1,dedo:1}});
const rnd=(a,b)=>a+Math.random()*(b-a),xpPara=n=>Math.round(20*n**1.35),cresce=nv=>1+.16*(nv-1);
const matDe=s=>{const t=IT[s.i].v?MATV:MAT;let k=0;t.forEach((m,i)=>{if(s.nv>=m[1])k=i});return t[k]};
// só mostra na criação o que está até um material acima do seu
const nivelMat=S=>ferram(S,'picareta')?.nv||0,naLista=(S,r)=>{const f=IT[r[0]].fer?IT[r[0]].nv:r[4]?1+MAT.findIndex(m=>m[1]===r[4]):0;return r[0]==='amuleto'?(r[4]<14||nivelMat(S)>=3):f<=nivelMat(S)+1};
const lendaDe=s=>{if(s.l)return LENDX[s.l].slice(1);const l=LEND[s.i],t=s.i==='escudo'||s.i==='elmo'?tipoN(s):'';return t?[l[0].replace(/^\S+/,t),...l.slice(1)]:l};
const nomeDe=s=>{const i=IT[s.i];if(!i.eq)return i.n;if(s.cj)return`${tipoN(s)} ${SETS[s.cj].de} ${SETS[s.cj].n}`;if(s.r===4)return lendaDe(s)[0];return(s.i==='amuleto'?i.n:`${i.n} ${matDe(s)[0]}`)+(s.f?` +${s.f}`:'')};
// sorteia uma peça. mn e mx limitam a raridade
function novoItem(i,nv,{mn=0,mx=4,sorte=0}={}){let r=0,t=Math.random()*100,p=RAR.map((a,k)=>k<mn||k>mx?0:k?a.p*(1+sorte):a.p),so=p.reduce((a,b)=>a+b,0);t=Math.random()*so;for(r=0;r<4;r++){if(t<p[r])break;t-=p[r]}while(r>mn&&!p[r])r--;
  const q=RAR[r].at[0]+Math.floor(Math.random()*(RAR[r].at[1]-RAR[r].at[0]+1))+(i==='amuleto'?1:0),ks=Object.keys(ATR).sort(()=>Math.random()-.5).slice(0,q);
  const vr=r===4?Object.keys(LENDX).filter(l=>LENDX[l][0]===i):[],l=vr.length&&Math.random()<.5?{l:vr[Math.random()*vr.length|0]}:{};if(r===4&&typeof sorteiaP==='function')l.pw=sorteiaP();return{i,n:1,nv:Math.max(1,Math.round(nv)),r,f:0,...l,at:ks.map(k=>{const[,a,b,c]=ATR[k],v=rnd(a,b)*(c?1+.1*(nv-1):1)*(r>2?1.2:1);return[k,v<3?Math.round(v*10)/10:Math.round(v)]})}}
// o que serve para a classe: a arma dela, e túnica para quem usa cajado ou peitoral para os outros. Sem classe ainda, serve tudo
// 1 na classe principal, meio na segunda, 0 fora
const C2_NV=30,C2_MIX=60,C2_FIM=100,pasS=(S,cl)=>!cl||!S?0:S.cl===cl?1:S.c2===cl&&S.nv>=C2_NV?.5:0;
const armasDe=cl=>(CLASSES[cl]?.af||[]).filter(k=>EQ[k]&&!EQ[k].povo),serveCl=(cl,i)=>{if(!CLASSES[cl])return true;const e=EQ[i].eq;return e==='arma'?CLASSES[cl].af.includes(i):e==='peito'?i===(CLASSES[cl].af.includes('cajado')?'tunica':'peitoral'):true};
const itemQualquer=(nv,o)=>{const cl=typeof S==='undefined'?'':S?.c2&&pasS(S,S.c2)&&Math.random()<.25?S.c2:S?.cl,l0=Object.keys(EQ).filter(k=>!EQ[k].povo),l=l0.filter(k=>serveCl(cl,k)),q=l.length?l:l0;return novoItem(q[Math.random()*q.length|0],nv,o)};
// refazer uma peça de outra classe: mantém nível, raridade, melhorias e atributos
const CUSTO_REF=[1,2,4,8,14],viraEm=(cl,i)=>EQ[i].eq==='arma'?armasDe(cl):EQ[i].eq==='peito'?[CLASSES[cl].af.includes('cajado')?'tunica':'peitoral']:[];
function refaz(S,k,i){const s=S.inv[k];if(!s||!EQ[s.i]||!S.cl||s.cj||serveCl(S.cl,s.i)||pasS(S,S.c2)&&serveCl(S.c2,s.i)||!viraEm(S.cl,s.i).includes(i)||!paga(S,{insignia:CUSTO_REF[s.r]}))return null;const{l,cj,...r}=s;return S.inv[k]={...r,i}}
const soma=(S,k)=>{let t=0;for(const e in S.eq)if(S.eq[e])for(const[a,v]of S.eq[e].at)if(a===k)t+=v;return t+gemaSoma(S,k)+setSoma(S,k)+essSoma(S,k)+(S.rel?relSoma(S,k):0)},lenda=(S,i)=>Object.values(S.eq).some(s=>s&&s.r===4&&s.i===i&&!s.l&&!s.cj),lendaX=(S,l)=>Object.values(S.eq).some(s=>s&&s.r===4&&s.l===l);
// Cálice: o crítico cresce com o rancor do povo enfrentado
const forcaCrit=(S,povo)=>2+(povo&&lendaX(S,'calice')?Math.min(1.5,.12*rancorTotal(S)):0);
const danoItem=s=>4.2*EQ[s.i].dano*cresce(s.nv)*RAR[s.r].x*(1+.1*s.f),defItem=s=>8*EQ[s.i].def*cresce(s.nv)*RAR[s.r].x*(1+.1*s.f);
const GARRA={dano:1,cd:.5,alc:3.6,alvos:4};
const armaDe=S=>S.forma?GARRA:S.eq.arma?EQ[S.eq.arma.i]:{dano:.5,cd:.4,alc:3,alvos:1};
// Vínculo: em grupo, S.vi é o nível de força emprestado do mais forte (vinculo.js). Fora dele vale o nível de verdade
const nivE=S=>S.vi||S.nv,comNiv=(S,s)=>S.vi&&s.nv<S.vi-2?{...s,nv:S.vi-2}:s,falta0=S=>S.vi?['elmo','peitoral','botas'].reduce((t,i)=>t+(S.eq[EQ[i].eq]?0:.6*defItem({i,nv:Math.max(1,S.vi-2),r:0,f:0})),0):0;
const vidaMax=S=>Math.round((100+6*(nivE(S)-1)+soma(S,'vida'))*(nutrido(S)?1.1:1)*setVida(S)),nutrido=S=>S.fome>50&&S.sede>50&&S.pac?.povo!=='demonios',defesa=S=>Object.values(S.eq).reduce((t,s)=>t+(s&&EQ[s.i].def?defItem(comNiv(S,s)):0),0)+falta0(S)+soma(S,'defesa'),reduz=S=>60/(60+defesa(S));
const afina=S=>CLASSES[S.cl]?.af.includes(S.eq.arma?.i)||pasS(S,S.c2)&&CLASSES[S.c2].af.includes(S.eq.arma?.i)?1.2:1;
const danoBase=S=>S.forma?S.forma.d*luaM(S)*.5/(1+critico(S)):(S.eq.arma?danoItem(comNiv(S,S.eq.arma)):S.vi?.55*danoItem({i:'espada',nv:Math.max(1,S.vi-2),r:0,f:0}):2.4)*afina(S)*(1+.04*(nivE(S)-1))*(1+soma(S,'dano')/100)*(S.forca>0?1.15:1)*(S.tri?1.25:1)*setDano(S)*(temPac(S,'orcs',3)&&S.hp<vidaMax(S)/2?1.2:1)*(S.eq.arma?.i==='arco'&&temPac(S,'verdanos',2)?1.2:1)*(S.eq.arma?.i==='cajado'&&S.eq.peito?.i==='tunica'?1.15:1);
const critico=S=>.05+.05*pasS(S,'ladino')+soma(S,'crit')/100+(armaDe(S).crit||0)+(S.fur?.15:0)+(S.mz?.1:0),dps=S=>danoBase(S)*(1+critico(S))/armaDe(S).cd,velo=S=>1+Math.min(40,soma(S,'vel'))/100;
// baús perto também contam para criar, forjar e atirar
let bausPerto=()=>[];const pilhas=S=>[S.inv,...bausPerto(S)];
// insígnia é dinheiro: fica num número só (S.din), fora da mochila
const DIN_MAX=9999999,poeDin=(S,n)=>{S.din=Math.max(0,Math.min(DIN_MAX,(S.din||0)+n));return 0};
const conta=(S,i)=>(i==='insignia'?S.din||0:0)+(S.dep?.[i]||0)+pilhas(S).reduce((t,l)=>l.reduce((n,s)=>n+(s&&s.i===i?s.n:0),t),0),maxP=i=>IT[i].fer||IT[i].eq||i==='marreta'?1:99;
const guarda=(inv,s)=>{const mx=maxP(s.i);let n=s.n;if(mx>1)for(const v of inv)if(n&&v&&v.i===s.i&&v.n<mx){const q=Math.min(n,mx-v.n);v.n+=q;n-=q}for(let k=0;k<inv.length&&n;k++)if(!inv[k]){const q=Math.min(n,mx);inv[k]={...s,n:q};n-=q}return n};
// entra na mochila; o que não couber espera em "sobra" e entra sozinho quando abrir espaço
const da=(S,s,n=1)=>{const o=typeof s==='string'?{i:s,n}:s;if(o.i==='insignia')return poeDin(S,o.n);if(S.dep&&ehRec(o.i))return poeDep(S,o.i,o.n);const r=guarda(S.inv,o);if(r){const q=maxP(o.i)>1&&S.sobra.find(s=>s.i===o.i);if(q)q.n=Math.min(9999,q.n+r);else S.sobra.push({...o,n:r})}return r},puxaSobra=S=>{let m=false;S.sobra=S.sobra.filter(s=>{const r=guarda(S.inv,s);if(r<s.n)m=true;s.n=r;return r>0});return m};
const tira=(S,i,n=1)=>{if(conta(S,i)<n)return false;if(i==='insignia'){const q=Math.min(n,S.din||0);S.din-=q;n-=q}if(S.dep?.[i]){const q=Math.min(n,S.dep[i]);poeDep(S,i,-q);n-=q}for(const l of pilhas(S))for(let k=l.length-1;k>=0&&n;k--){const s=l[k];if(s&&s.i===i){const q=Math.min(n,s.n);s.n-=q;n-=q;if(!s.n)l[k]=null}}return true};
const temTudo=(S,c)=>Object.entries(c).every(([i,n])=>conta(S,i)>=n),paga=(S,c)=>temTudo(S,c)&&Object.entries(c).every(([i,n])=>tira(S,i,n));
const veste=(S,k)=>{const s=S.inv[k];if(!s||!IT[s.i].eq)return false;const e=IT[s.i].eq;S.inv[k]=S.eq[e]||null;S.eq[e]=s;if(s.r>=2)S.c.raro=1;S.hp=Math.min(S.hp,vidaMax(S));return true},despe=(S,e)=>{const s=S.eq[e],k=S.inv.indexOf(null);if(!s||k<0)return false;S.inv[k]=s;delete S.eq[e];S.hp=Math.min(S.hp,vidaMax(S));return true};
// ---------- pactos (regras puras)
const nivelPac=S=>S.pac?Math.max(1,S.cf[S.pac.povo]||0):0,temPac=(S,p,n=1)=>S.pac?.povo===p&&nivelPac(S)>=n,rancorTotal=S=>Object.keys(POVOS).reduce((t,k)=>t+(S.c[k]||0),0);
// por que uma receita de pacto está fechada; vazio quando pode
const travaPac=(S,q)=>{if(!q)return'';const[p,n]=q,nm=POVOS[p].n;if(n)return temPac(S,p,n)?'':`pacto com os ${nm}, nível ${n}`;return S.trai===p||S.traiF===p?`os ${nm} não perdoaram a traição`:S.pac?'você já tem um pacto':''};
const tributo=(S)=>({insignia:3+kCerco(S.px),ferro:2}),custoAdeus=S=>({insignia:6+3*nivelPac(S)}),forjaMax=(S,s)=>FORJA_MAX[s.r]+(s.cj?5:0)+(temPac(S,'rochanos',2)?1:0)+(S.mon?.demonios?1:0);
// criar garante até Raro; Épico e Lendário só vêm dos inimigos e do Cerco
function cria(S,r,perto){const[i,n,c,e,nv]=r;if(e&&!perto.has(e))return'perto';if(travaPac(S,r[5]))return'pacto';if(!temTudo(S,c))return'falta';paga(S,c);const s=nv?novoItem(i,nv,{mx:2}):{i,n};if(nv)s.c=1;da(S,s);S.c['+'+i]=(S.c['+'+i]||0)+n;if(IT[i].fer==='picareta')S.c.picareta=1;
  if(nv){if(IT[i].eq==='arma')S.c.arma=1;if(nv>=3)S.c.nv3=1;if(nv>=7)S.c.nv7=1;const k=S.inv.indexOf(S.inv.find(v=>v&&v.i===i&&v.nv===nv&&v.at===s.at));if(k>=0&&!S.eq[IT[i].eq])veste(S,k)}return s}
const custoForja=(s,S)=>({insignia:Math.ceil((2+s.f*2)*(temPac(S,'rochanos')?.7:1)*(S.mon?.rochanos?.75:1)),...(s.nv>=14||s.f>=5?{cristal:1+(s.f>>1)}:s.nv>=7?{ferro:1+s.f}:{pedra:4+s.f*4}),...(s.f>=10?s.cj?{escama:s.f-8}:{estelar:s.f-8}:{})}),forja=(S,e)=>{const s=S.eq[e];if(!s||s.f>=forjaMax(S,s)||!paga(S,custoForja(s,S)))return false;s.f++;S.c.forja++;return true};
// recicla o que é Comum ou Incomum e não é melhor do que o que está vestido
// peça feita na bancada devolve um pouco do material; peça ganha em luta devolve o material da raridade (oficina.js)
const devolve=s=>{if(s.cj)return{fragcj:CJ_DESF};const r=s.c&&RECEITAS.find(r=>r[0]===s.i&&r[4]===s.nv);if(!r)return materiaisDe(s);const[i,n]=Object.entries(r[2])[0];return{[i]:Math.max(1,n>>1)}},entrega=(S,o)=>{for(const i in o)da(S,i,o[i])};
const pesoItem=s=>{const e=EQ[s.i];return((e.dano?danoItem(s)/e.cd*3:0)+(e.def?defItem(s):0))*(1+s.at.length*.05)+s.at.length*2};
const seta=(S,s)=>{const a=S.eq[EQ[s.i].eq];if(!a)return 1;const d=pesoItem(s)-pesoItem(a);return Math.abs(d)<.5?0:Math.sign(d)},recicla=S=>{let n=0;const gs=[];const q={};S.inv.forEach((s,k)=>{if(s&&IT[s.i].eq&&s.r<2&&!s.f&&seta(S,s)<1){const o=devolve(s);for(const i in o)q[i]=(q[i]||0)+o[i];n++;S.inv[k]=null;gs.push(s)}});gs.forEach(s=>soltaGm(S,s));entrega(S,q);return[n,q]};
const desmonta=(S,k)=>{const s=S.inv[k];if(!s||!IT[s.i].eq)return 0;const q=devolve(s);S.inv[k]=null;aprendeP(s);soltaGm(S,s);entrega(S,q);return q};
const ganhaXP=(S,x)=>{S.xp+=Math.round(x);let n=0;while(S.xp>=xpPara(S.nv)){S.xp-=xpPara(S.nv);S.nv++;n++}if(n)S.hp=vidaMax(S);return n};
const ferram=(S,t)=>{let m=null;for(const s of S.inv)if(s&&IT[s.i].fer===t&&(!m||IT[s.i].nv>m.nv))m=IT[s.i];return m};
const tempoQuebra=(S,id)=>{const b=BL[id];if(!b.d)return Infinity;const f=b.f&&ferram(S,b.f);if((b.t||0)>(f?f.nv:0))return Infinity;return b.d/((f?f.vel:1)*(1+soma(S,'colheita')/100))};
const nivelInimigo=(S,dist)=>1+Math.floor(dist/45)+Math.floor((S.dia-1)/3)+Math.max(0,Math.floor((S.dia-7)/4)),fInim=nv=>({hp:1+.22*(nv-1),d:1+.12*(nv-1),xp:1+.3*(nv-1)});
const kCerco=d=>1+Math.floor(Math.max(0,d-CERCO1)/DIAS_CERCO),povoDoCerco=(d,S)=>{if(POVOS[S?.trai])return S.trai;const al=S?.pac?.povo;if(S?.povD===d&&POVOS[S.pov]&&S.pov!==al)return S.pov;const l0=Object.keys(POVOS).filter(k=>k!==al&&!(POVOS[k].min>kCerco(d))),l1=l0.filter(k=>!(S?.c['rep_'+k]>=2)),l=l1.length?l1:l0,v=k=>S?.c[k]||0,mx=Math.max(...l.map(v)),t=l.filter(k=>v(k)===mx);return t[(kCerco(d)-1)%t.length]},ondas=(d,S)=>{const k=Math.min(8,kCerco(d)),pv=povoDoCerco(d,S),p=POVOS[pv].p,lb=pv==='verdanos'?['lobo','lobo']:[],q=(a,b,c,f)=>[...Array(a).fill(p+'_soldado'),...Array(b).fill(p+'_atirador'),...Array(c).fill(p+'_especialista'),...Array(f).fill(p+'_comandante')];const mq=kCerco(d)<2?[]:Array(kCerco(d)>4?2:1).fill({verdanos:'ver_alfa',rochanos:'roc_ariete',orcs:'orc_javali',golens:'gol_colosso',demonios:'dem_arauto'}[pv]),w=[q(2+k,1,0,0),[...q(1+(k>>1)-(k>3?1:0),1+(k>>1)-(k>5?1:0),1,0),...lb,...mq],q(1+k,1,1+(k>>2),1)];if(kCerco(d)>2){const f=w.pop();w.push([...q(1+(k>>1),1,1,0),...mq],f)}const ot=Object.keys(POVOS).filter(k=>k!==pv&&k!=='demonios'&&!(POVOS[k].min>kCerco(d))),w2=(pv==='golens'?w.map(l=>l.filter((t,i)=>t!=='gol_soldado'||i%2===0)):w).map((l,i)=>S?.pac?.povo==='demonios'&&ot.length?[...l,...Array(2).fill(POVOS[ot[i%ot.length]].p+'_soldado')]:l);return S?.trai?w2.map(l=>[...l,...l.filter(t=>!t.endsWith('comandante'))]):w2};
const noite=h=>h>.56&&h<.95,sol=h=>h<.5?1:h<.58?1-(h-.5)/.08*.86:h<.93?.14:.14+(h-.93)/.07*.86;
// organizar: junta pilhas e agrupa por tipo. Na mochila, os 8 espaços da barra ficam como o jogador deixou
const grupoItem=s=>{const i=IT[s.i];return i.eq?0:i.fer||s.i==='marreta'?1:i.c||i.a||i.cura||i.poc||s.i==='cuia'?2:s.i==='flecha'?3:'b'in i?(BL[i.b].cx||BL[i.b].x||BL[i.b].usa?4:5):6},ORD=Object.keys(IT);
function ordena(l,de=0){const fim=l.slice(de).filter(Boolean),j=[];for(const s of fim){const mx=maxP(s.i);let n=s.n;if(mx>1)for(const v of[...l.slice(0,de),...j])if(n&&v&&v.i===s.i&&v.n<mx){const q=Math.min(n,mx-v.n);v.n+=q;n-=q}if(n)j.push({...s,n})}
  j.sort((a,b)=>grupoItem(a)-grupoItem(b)||(IT[a.i].eq?(ESPACOS.findIndex(e=>e[0]===IT[a.i].eq)-ESPACOS.findIndex(e=>e[0]===IT[b.i].eq))||b.r-a.r||b.nv-a.nv||pesoItem(b)-pesoItem(a):(IT[b.i].nv||0)-(IT[a.i].nv||0)||ORD.indexOf(a.i)-ORD.indexOf(b.i))||b.n-a.n);for(let k=de;k<l.length;k++)l[k]=j[k-de]||null}
// manda para o baú tudo o que ele já tem igual, sem mexer na barra nem em equipamento
function guardaIguais(inv,bau,de){const tem=new Set(bau.filter(Boolean).map(s=>s.i));let n=0;for(let k=de;k<inv.length;k++){const s=inv[k];if(!s||IT[s.i].eq||!tem.has(s.i))continue;const r=guarda(bau,s);n+=s.n-r;if(r)s.n=r;else inv[k]=null}return n}
