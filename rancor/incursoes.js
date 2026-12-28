// Incursões: fortalezas dos cinco povos no mapa. Guarnição, comandante, saque, tesouro e o santuário que, profanado, abre uma batalha.
// Quem decide é o anfitrião. S.ft["cx,cz"]=[marcas, dia da última luta ou da queda, vezes que caiu, defensores mortos (um bit cada), dia da ajuda dos aliados]; marcas abaixo; -1 = lugar com obra do jogador, não usar
const CELF=230,FT_R=[0,8,10,12],FT_N=['','Posto','Fortaleza','Cidadela'],FT_VOLTA=10,FM={c1:1,c2:2,t:4,s:8,chefe:16,batalha:32,caiu:64};
const POVO_BI={mata:'verdanos',neve:'rochanos',deserto:'orcs',campo:'golens'};
// o que cada santuário guarda e a relíquia que a vitória dá
const SANT={verdanos:{n:'Árvore dos Ancestrais',bl:'sanver',rel:'Seiva dos Ancestrais',a:'vel',v:12,cr:0,t:'+12% de velocidade',ic:'nutrido'},rochanos:{n:'Bigorna dos Reis',bl:'sanroc',rel:'Brasa dos Reis',a:'defesa',v:14,cr:1,t:'muito mais defesa',ic:'muralha'},orcs:{n:'Crânio do Primeiro Chefe',bl:'sanorc',rel:'Fúria do Primeiro Chefe',a:'dano',v:18,cr:0,t:'+18% de dano',ic:'furia'},golens:{n:'Coração de Pedra',bl:'sangol',rel:'Lasca do Coração',a:'vida',v:22,cr:1,t:'muito mais vida',ic:'nutrido'},demonios:{n:'Olho do Abismo',bl:'sandem',rel:'Lágrima do Abismo',a:'roubo',v:6,cr:0,t:'6% do dano vira vida',ic:'veu'}};
const artS=k=>(k==='verdanos'||k==='rochanos'?'a ':'o ')+SANT[k].n;
const REL_T=2700,SAN_B=new Map(Object.entries(SANT).map(([k,s])=>[B[s.bl],k]));
const relSoma=(S,k)=>{const r=S.rel,q=r&&r.t>0&&SANT[r.p];return q&&q.a===k?q.v*(q.cr?1+.1*(S.nv-1):1):0};
const SAQUE={verdanos:[['tronco',16],['flecha',16]],rochanos:[['ferro',4],['tijolo',14]],orcs:[['couro',5],['assada',4]],golens:[['obsid',2],['ferro',3]],demonios:[['obsid',3],['ferro',4]]};
const ftG=new Map(),ftM=new Map();let BT=null,ftV=0,ftL=null,ftS=0;
const limpaInc=()=>{ftG.clear();ftM.clear();BT=null;ftL=null;ftV=0};
const nomeFt=q=>`${FT_N[q.p]} dos ${POVOS[q.povo].n}`,gFt=p=>p===1?'o':'a',acF=k=>'f'+k,marcaFt=(k,m)=>!!((S.ft[k]?.[0]||0)&m),nvFt=q=>nivelInimigo(S,W.longe(q.x,q.z))+Math.min(6,2*(S.ft[q.k]?.[2]||0));

// ---------- onde ficam: no máximo uma por região de 230 blocos, sempre no mesmo lugar para a mesma semente
function forte(cx,cz){const k=cx+','+cz;if(ftG.has(k))return ftG.get(k);let q=null;for(let t=0;t<18&&!q;t++){const x=cx*CELF+20+Math.floor(W.h2(cx,cz,300+t)*190),z=cz*CELF+20+Math.floor(W.h2(cx,cz,330+t)*190),l=W.longe(x,z);if(l<140||W.ALTARES.some(a=>Math.hypot(a.x-x,a.z-z)<42)||Object.keys(FEN).some(f=>{const p=localF(f);return Math.hypot(p.x-x,p.z-z)<45}))continue;
    const p=l<330?1:l<650?2:3,r=FT_R[p],h=W.altura(x,z);if(h<=MAR+2||h>44)continue;let ok=1,so=0,n=0;for(let i=-r;i<=r&&ok;i+=r/2)for(let j=-r;j<=r;j+=r/2){const a=W.altura(x+i,z+j);if(Math.abs(a-h)>4||a<=MAR){ok=0;break}so+=a;n++}if(!ok)continue;
    let ac=0;for(let i=-1;i<2&&!ac;i++)for(let j=-1;j<2;j++){const a=acampa(Math.floor(x/CEL)+i,Math.floor(z/CEL)+j);if(a&&Math.hypot(a.x-x,a.z-z)<34){ac=1;break}}if(ac)continue;
    q={x,z,y:Math.round(so/n)+1,k,p,r,povo:l>500&&W.h2(cx,cz,360)<.24?'demonios':POVO_BI[W.bioma(x,z)]||'golens'}}ftG.set(k,q);return q}
const fortesEm=(x,z,n=1)=>{const a=Math.floor(x/CELF),b=Math.floor(z/CELF),l=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const q=forte(a+i,b+j);if(q)l.push({q,d:Math.hypot(q.x+.5-x,q.z+.5-z)})}return l.sort((a,b)=>a.d-b.d)};
const ftPerto=(x=J.x,z=J.z)=>fortesEm(x,z)[0]||null;
// a mais próxima de cada povo, para o mapa
const ftMapa=()=>{const v={};for(const o of fortesEm(J.x,J.z,2))if(!v[o.q.povo]&&S.ft[o.q.k]!==-1&&!marcaFt(o.q.k,FM.caiu))v[o.q.povo]=o.q;return v};

// ---------- construir
const lugFt=q=>({c1:[q.x-q.r+2,q.z-1],c2:[q.x-q.r+2,q.z+3],t:[q.x+q.r-2,q.z+1],s:[q.x,q.z-q.r+4]});
function fincaFt(q){const{x:X,z:Z,y:Y,r,p}=q,t=TEMA[q.povo],mu=t.par.map(k=>({folhas:'viva',basalto:'selob',argila:'arenito'}[k]||k)),ch0=t.chao.map(k=>({grama:'pelfo',basalto:'selob',areia:'arenito'}[k]||k));for(let i=(X-r-11)>>4;i<=(X+r+11)>>4;i++)for(let j=(Z-r-11)>>4;j<=(Z+r+11)>>4;j++)W.garante(i,j);
  for(let i=-r-1;i<=r+1;i++)for(let j=-r-1;j<=r+1;j++)for(let h=-3;h<9;h++){const id=W.le(X+i,Y+h,Z+j);if(id&&(OBRA.has(id)&&id!==B.tronco||BL[id].usa))return false}
  for(let j=r+2;j<r+9;j++)for(let i=-2;i<3;i++)for(let h=-4;h<9;h++){const id=W.le(X+i,Y+h,Z+j);if(id&&(OBRA.has(id)&&id!==B.tronco||BL[id].usa))return false}
  if(jogadores().some(j=>Math.max(Math.abs(j.x-X-.5),Math.abs(j.z-Z-.5))<r+9))return null;
  const c=new Set(),poe=(i,h,j,id)=>{const x=X+i,y=Y+h,z=Z+j;if(y>0&&y<ALT-1&&W.le(x,y,z)!==id){W.poe(x,y,z,id);c.add(W.ch(x>>4,z>>4))}},hW=p>1?5:4,sub=B[{terra:'terra',basalto:'pedra',argila:'argila',abissal:'abissal'}[t.sub]||'pedra'],pil=B[t.pil],luz=B[t.luz],topo=B[{folhas:'viva',basalto:'selob'}[t.topo]||t.topo];
  // em volta do muro o terreno é cortado três blocos para fora, senão a encosta vira escada para dentro
  for(let i=-r-3;i<=r+3;i++)for(let j=-r-3;j<=r+3;j++){const b=Math.max(Math.abs(i),Math.abs(j));for(let h=0;h<hW+7;h++){const id=W.le(X+i,Y+h,Z+j);if(id&&(b<=r||!OBRA.has(id)||id===B.tronco))poe(i,h,j,0)}if(b>r)continue;
    const cam=Math.abs(i)<2;poe(i,-1,j,cam?B[ch0[0]]:B[ch0[Math.floor(W.h2(X+i,Z+j,370)*ch0.length)]]);for(let h=-2;h>-9&&!BL[W.le(X+i,Y+h,Z+j)].s;h--)poe(i,h,j,sub);
    if(b===r){const co=Math.abs(i)===r?j:i,pi=co%4===0;for(let h=0;h<hW;h++)poe(i,h,j,pi?pil:B[mu[Math.floor(W.h2(X+i*3+h,Z+j,371)*mu.length)]]);if((i+j)&1)poe(i,hW,j,topo)}}
  // parede lisa atrás do Coração de Pedra, que tem a mesma lava dos muros
  if(q.povo==='golens')for(let i=-3;i<4;i++)for(let h=0;h<hW;h++)poe(i,h,-r,B.lajeb);
  // sem árvore encostada: cinco blocos livres em volta e o caminho do portão aberto
  for(let i=-r-5;i<=r+5;i++)for(let j=-r-5;j<=r+10;j++){if(Math.max(Math.abs(i),Math.abs(j))<=r+1||j>r+5&&Math.abs(i)>4)continue;for(let h=-5;h<18;h++){const id=W.le(X+i,Y+h,Z+j);if(id===B.tronco||ehFolha(id))poe(i,h,j,0)}}
  // torres nos cantos, com luz no alto
  for(const a of[-1,1])for(const b of[-1,1]){const u=a*(r-1),v=b*(r-1);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){for(let h=0;h<hW+3;h++)poe(u+i,h,v+j,Math.abs(i)+Math.abs(j)===2?pil:B[mu[h%mu.length]]);if(i||j)(i&&j)&&poe(u+i,hW+3,v+j,topo)}poe(u,hW+3,v,luz)}
  // portão ao sul e a rampa até o terreno
  for(let i=-1;i<2;i++){for(let h=0;h<2;h++)poe(i,h,r,B.portao);poe(i,2,r,i?pil:luz)}for(const i of[-2,2]){for(let h=0;h<hW+1;h++)poe(i,h,r,pil);poe(i,hW+1,r,luz)}
  let n=Y-1;for(let j=r+1;j<r+9;j++){const a=W.altura(X,Z+j);if(j>r+3)n+=Math.sign(a-n);for(let i=-1;i<2;i++){for(let h=1;h<6;h++){const id=W.le(X+i,n+h,Z+j);if(id&&id!==B.agua)poe(i,n+h-Y,j,0)}poe(i,n-Y,j,B[ch0[0]]);for(let h=1;h<6&&!BL[W.le(X+i,n-h,Z+j)].s;h++)poe(i,n-h-Y,j,sub)}}
  // santuário: plataforma com quatro pilares
  const L=lugFt(q),sj=-r+4;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const e=Math.abs(i)===2&&Math.abs(j)===2;poe(i,0,sj+j,e?pil:B[ch0[0]]);if(e){for(let h=1;h<5;h++)poe(i,h,sj+j,pil);poe(i,5,sj+j,luz)}else if(Math.abs(i)===2||Math.abs(j)===2)poe(i,5,sj+j,topo)}
  // cofre a leste, depósito a oeste
  for(let j=-1;j<4;j++)for(let i=r-3;i<r;i++){poe(i,3,j,topo);if(j===-1||j===3)for(let h=0;h<3;h++)poe(i,h,j,pil)}for(let j=-3;j<6;j++)for(let i=-r+1;i<-r+4;i++){poe(i,3,j,B[ch0[1]]);if((j===-3||j===5||j===1)&&i===-r+3)for(let h=0;h<3;h++)poe(i,h,j,pil)}poe(-r+2,3,1,luz);
  if(p>1)for(const i of[-4,4])for(const j of[Math.round(r*.55),0]){for(let h=0;h<2;h++)poe(i,h,j,pil);poe(i,2,j,luz)}
  for(const v of c)if(malhas.has(v))sujos.add(v);S.ft[q.k]=S.ft[q.k]||[0,S.dia,0,0,0];refazFt(q);return true}
// põe de volta portão, saque, tesouro e santuário
function refazFt(q){const L=lugFt(q),c=new Set(),poe=(x,y,z,id)=>{if(W.le(x,y,z)!==id){W.poe(x,y,z,id);c.add(W.ch(x>>4,z>>4))}};poe(L.c1[0],q.y,L.c1[1],B.carga);poe(L.c2[0],q.y,L.c2[1],B.carga);poe(L.t[0],q.y,L.t[1],B.tesouro);poe(L.s[0],q.y+1,L.s[1],B[SANT[q.povo].bl]);for(let i=-1;i<2;i++)for(let h=0;h<2;h++)poe(q.x+i,q.y+h,q.z+q.r,B.portao);for(const v of c)if(malhas.has(v))sujos.add(v)}
function arromba(q){let n=0;for(let i=-1;i<2;i++)for(let h=0;h<2;h++){const id=W.le(q.x+i,q.y+h,q.z+q.r);if(id===B.portao||id===B.portaoa){mudaBloco(q.x+i,q.y+h,q.z+q.r,0);n++}}if(n){efeito('rocha',q.x+.5,q.y+1,q.z+q.r+.5,5,{t:.6});SOM.toca('bomba',{x:q.x,z:q.z+q.r})}}

// ---------- guarnição
const GUARN=[[],['soldado','soldado','soldado','atirador','atirador','comandante'],['soldado','soldado','soldado','soldado','atirador','atirador','especialista','comandante'],['soldado','soldado','soldado','soldado','atirador','atirador','atirador','especialista','especialista','comandante']];
const guarnicao=q=>{const l=[...GUARN[q.p]];for(let i=nJog()-1;i>0;i--)l.push('soldado','atirador');return l};
const vivosFt=k=>E.filter(e=>e.ac===acF(k)&&!e.fora&&!e.ali),morto1=(k,i)=>!!(S.ft[k][3]>>i&1);
// a lista da guarnição só muda com o lugar vazio; quem morreu fica anotado no save e volta depois de dois dias sem luta
function listaFt(q){let l=ftM.get(q.k);if(!vivosFt(q.k).length){const f=S.ft[q.k];if(f[3]&&S.dia-f[1]>=2)f[3]=0;l=null}if(!l)ftM.set(q.k,l=guarnicao(q));return l}
const pisoFt=(q,x,z)=>{for(let y=q.y+2;y>=q.y;y--)if(solido(x,y-1,z)&&!ocupa(x+.5,y,z+.5,.9,2.4))return y;return 0};
function lugarFt(q,x0,z0,r=3,livre=0){for(let i=0;i<60;i++){if(i>25)r=q.r;const x=Math.round(q.x+x0+rnd(-r,r)),z=Math.round(q.z+z0+rnd(-r,r));if(Math.max(Math.abs(x-q.x),Math.abs(z-q.z))>q.r-2)continue;if(livre&&i<50&&jogadores().some(j=>Math.hypot(j.x-x,j.z-z)<6))continue;const y=pisoFt(q,x,z);if(y)return[x+.5,y,z+.5]}return[q.x+.5,q.y,q.z+.5]}
function povoaFt(q,longe){const l=listaFt(q),tem1=new Set(vivosFt(q.k).map(e=>e.fi)),nv=nvFt(q),am=S.pac?.povo===q.povo;l.forEach((t,i)=>{if(morto1(q.k,i)||tem1.has(i)||t==='comandante'&&marcaFt(q.k,FM.chefe))return;const ch=t==='comandante',at=t==='atirador',[x,y,z]=lugarFt(q,ch?0:at?rnd(-1,1)*(q.r-5):(i%2?-3:3),ch?-q.r+8:at?-1:q.r*.35,ch?1:3,1);nasceBicho(POVOS[q.povo].p+'_'+t,x,y,z,nv,{ac:acF(q.k),fi:i,fincou:1,...(am?{bravo:false}:{})})})}
// chamada quando um inimigo da fortaleza cai (só no anfitrião)
function caiuFt(e){if(typeof e.ac!=='string'||e.ac[0]!=='f'||souC())return;const k=e.ac.slice(1),f=S.ft[k];if(!f)return;const q=forte(...k.split(',').map(Number));if(!q)return;if(e.bt)return;if(!(f[0]&FM.caiu))f[1]=S.dia;f[3]|=1<<e.fi;if(e.b.papel&&!(f[0]&FM.chefe)){f[0]|=FM.chefe;geral(()=>avisa('O comandante caiu: a chave do Tesouro é sua',1))}
  const l=ftM.get(k);if(l&&l.every((t,i)=>morto1(k,i)||t==='comandante'&&f[0]&FM.chefe)&&!(f[0]&FM.caiu)){f[0]|=FM.caiu|FM.chefe;f[1]=S.dia;S.c[q.povo]=(S.c[q.povo]||0)+4;arromba(q);premia('caiu',q)}}
// ajuda do povo do pacto: uma vez por dia em cada fortaleza
const podeAli=k=>!!S.pac&&!C&&S.ft[k]?.[4]!==S.dia,lutaA=e=>e.obr?!C:e.lug?(!C||C.inv)&&incAtiva(e.lug):!!C;
const incAtiva=k=>{const f=S.ft[k];if(!Array.isArray(f)||f[0]&FM.caiu&&BT?.k!==k)return false;const q=forte(...k.split(',').map(Number));return!!q&&jogadores().some(j=>Math.hypot(j.x-q.x,j.z-q.z)<q.r+36)};
function chamaInc(q){if(!podeAli(q.k)||S.pac.povo===q.povo)return;const l=tropaAli().map(t=>poeAli(t,q.k)).filter(Boolean).length;if(!l)return avisa('Não há espaço aqui: vá para um lugar mais aberto',1);S.ft[q.k][4]=S.dia;const po=S.pac.povo;geral(()=>{SOM.toca(POVOS[po].p+'_vem');cartaz(`Os ${POVOS[po].n} vieram`,`${l} guerreiros entram n${gFt(q.p)} ${nomeFt(q)} com você.`,POVOS[po].em)})}

// ---------- ações do jogador: saque, tesouro e santuário
const qualFt=(q,a)=>{const L=lugFt(q);return Object.keys(L).find(k=>L[k][0]===a.x&&L[k][1]===a.z)};
function usaFt(a){const q=ftPerto(a.x,a.z)?.q,ac=q&&qualFt(q,a);if(!ac)return;if(S.pac?.povo===q.povo)return avisa('É dos seus aliados: não mexa',1);if(ac==='s')return abre('profana',{ftk:q.k});pedeFt(q.k,ac)}
const pedeFt=(k,ac)=>souC()?paraH({ft:[k,ac]}):acaoFt(k,ac);
function acaoFt(k,ac){if(FN)return;const f=S.ft[k],q=/^-?\d+,-?\d+$/.test(k)&&Array.isArray(f)&&forte(...k.split(',').map(Number));if(!q||!(Object.hasOwn(FM,ac)||ac==='a')||Math.hypot(J.x-q.x,J.z-q.z)>q.r+45)return;if(ac==='a')return chamaInc(q);if(!['c1','c2','t','s'].includes(ac)||S.pac?.povo===q.povo||f[0]&FM[ac])return;const L=lugFt(q)[ac];
  if(ac==='t'&&!(f[0]&FM.chefe))return avisa('Trancado: a chave está com o comandante',1);if(ac==='s'){if(C)return avisa('Agora não: o Cerco já começou');if(S.px<=S.dia&&S.hora<.95)return avisa('O Cerco à sua base é hoje. Volte amanhã para profanar',1);if(BT)return avisa('Já há uma batalha em andamento');const n=vivosFt(k).length;if(n)return avisa(`Derrote ${n===1?'o último defensor':`os ${n} defensores`} primeiro`,1);if(!(f[0]&FM.caiu))return avisa('Vença a guarnição antes',1)}
  f[0]|=FM[ac];mudaBloco(L[0],q.y+(ac==='s'?1:0),L[1],ac==='s'?B.ruina:0);S.c[q.povo]=(S.c[q.povo]||0)+(ac==='s'?6:ac==='t'?2:1);
  if(ac==='s')return comecaBt(q);premia(ac==='t'?'t':'c',q);if(ac!=='t'&&!(f[0]&FM.caiu)){let n=0;for(const e of vivosFt(k))if(!amigo(e)){e.bravo=true;e.caca=10;n++}if(n)geral(()=>{SOM.toca('trompa');avisa('Ladrão! A guarnição ouviu você',1)})}salvar()}
// cada jogador por perto recebe o próprio prêmio
function premia(tipo,q){const nv=nvFt(q);if(souH())todos({fp:[tipo,q.povo,q.p,nv,q.x,q.z]});const j=CO?.host?CO.J:J;if(Math.hypot(j.x-q.x,j.z-q.z)<70)comJ(j,()=>premioFt(tipo,q.povo,q.p,nv))}
function premioFt(tipo,povo,p,nv){const P0=POVOS[povo],nm=`${FT_N[p]} dos ${P0.n}`,leva=(o)=>{const it=itemQualquer(nv+2,o);da(S,it);achou(it);return`${nomeDe(it)} (${RAR[it.r].n})`};
  if(tipo==='c'){const l=SAQUE[povo].map(([i,n])=>{const u=Math.round(n*(.7+.3*p));da(S,i,u);return`${IT[i].n} ×${u}`});da(S,'insignia',1+p);S.c.saques=(S.c.saques||0)+1;xp(15*p);SOM.toca('pega');const e=Math.random()<.2+.1*p?` e ${leva({mx:3})}`:'';avisa(`Saque: ${l.join(', ')}, ${1+p} insígnias${e}`,1)}
  else if(tipo==='t'){const n=6+4*p,it=leva({mn:p>2?3:2,sorte:.3*p});da(S,'insignia',n);S.c.tesouros=(S.c.tesouros||0)+1;xp(60*p);SOM.toca('raro');cartaz('Tesouro roubado',`${it} e ${n} insígnias. Os ${P0.n} não vão esquecer.`,'/vitoria')}
  else if(tipo==='caiu'){const n=4*p;S.c.fortes=(S.c.fortes||0)+1;S.c['forte_'+povo]=(S.c['forte_'+povo]||0)+1;da(S,'insignia',n);xp(80*p);SOM.toca('nivel');cartaz(`${nm}: conquistad${gFt(p)}`,`${n} insígnias. O Tesouro está aberto, e o santuário está sem defesa: profanar ${artS(povo)} chama uma batalha.`,P0.em);
    if(!S.c.coroas&&Object.keys(POVOS).every(k=>S.c['forte_'+k])){S.c.coroas=1;const it=leva({mn:4});cartaz('Cinco Coroas',`Você derrubou uma fortaleza de cada povo. Prêmio: ${it}.`,'/vitoria')}}
  else if(tipo==='b'){const n=10+4*p,it=leva({mn:3,sorte:.5*p}),s=SANT[povo];da(S,'insignia',n);S.c.profanos=(S.c.profanos||0)+1;S.rel={p:povo,t:REL_T};xp(150*p);SOM.toca('nivel');cartaz(`Relíquia: ${s.rel}`,`${s.t} por 45 minutos de jogo. Você também ganhou ${it} e ${n} insígnias.`,'/vitoria')}
  ultH='';mudou();salvar()}

// ---------- Batalha da Profanação: três ondas, a última com o Campeão
const ONDA_BT=[[],['soldado','soldado','atirador'],['soldado','soldado','atirador','especialista'],['soldado','atirador','comandante']];
function comecaBt(q){BT={k:q.k,onda:0,t:9,dur:0,so:0};arromba(q);const s=SANT[q.povo];geral(()=>{SOM.toca('trompa');treme(.12,1);cartaz('Batalha da Profanação',`Os ${POVOS[q.povo].n} vêm vingar o santuário. Resista a três ondas dentro das muralhas.`,POVOS[q.povo].em)});efeito('fenda',q.x+.5,q.y+3,q.z-q.r+4.5,7,{t:1.4,op:.9});salvar()}
function fimBt(venceu,cerco){const q=forte(...BT.k.split(',').map(Number)),f=S.ft[BT.k];for(const e of E)if(e.bt&&!e.fora){efeito('poeira',e.x,e.y+1,e.z,2,{t:.5});some(e)}limpaE();BT=null;if(!q||!f)return;if(venceu){f[0]|=FM.batalha;S.c[q.povo]=(S.c[q.povo]||0)+3;premia('b',q)}else{f[0]&=~FM.s;const L=lugFt(q).s;W.garante(L[0]>>4,L[1]>>4);W.poe(L[0],q.y+1,L[1],B[SANT[q.povo].bl]);const c=W.ch(L[0]>>4,L[1]>>4);if(malhas.has(c))sujos.add(c);geral(()=>cerco?avisa('O Cerco começou e a batalha do santuário parou. O altar foi refeito',1):cartaz('Eles retomaram o santuário',`Os ${POVOS[q.povo].n} refizeram o altar. Volte mais forte e tente de novo.`,'/derrota'))}salvar()}
function vigiaBt(dt){const q=forte(...BT.k.split(',').map(Number));if(!q||C)return fimBt(false,!!C);BT.dur+=dt;const la=jogadores().some(j=>!j.morto&&Math.hypot(j.x-q.x,j.z-q.z)<q.r+26);BT.so=la?0:BT.so+dt;if(BT.so>12||BT.dur>420)return fimBt(false);const v=E.filter(e=>e.bt&&!e.fora);
  // ninguém bate em ninguém há 14 s: alguém ficou preso atrás de uma parede, então todos voltam ao pátio, perto de um jogador
  const vd=v.reduce((s,e)=>s+e.hp,0);BT.par=vd===BT.vd?(BT.par||0)+dt:0;BT.vd=vd;if(v.length&&BT.par>14&&la){BT.par=0;const j=jogadores().find(j=>!j.morto&&Math.hypot(j.x-q.x,j.z-q.z)<q.r+26);for(const e of v)if(distE(e,j)>2.5){const[x,y,z]=lugarFt(q,Math.max(-q.r+3,Math.min(q.r-3,j.x-q.x)),Math.max(-q.r+3,Math.min(q.r-3,j.z-q.z)),3);efeito('poeira',e.x,e.y+1,e.z,2,{t:.5});e.x=x;e.y=y;e.z=z;e.vx=e.vy=e.vz=0}return}
  if(v.length){for(const e of v){const m=Math.hypot(e.x-(e.bx??1e9),e.z-(e.bz??1e9)),dj=Math.min(...jogadores().filter(j=>!j.morto).map(j=>distE(j,e)));if(m>1.2||dj<(e.b.longe||4)){e.bx=e.x;e.bz=e.z;e.pr=0}else if((e.pr=(e.pr||0)+dt)>6){e.pr=0;const[x,y,z]=lugarFt(q,0,q.r*.3,4);efeito('poeira',e.x,e.y+1,e.z,2,{t:.5});e.x=x;e.y=y;e.z=z;e.vx=e.vy=e.vz=0;efeito('poeira',x,y+1,z,2,{t:.5})}}return}
  if(!la||(BT.t-=dt)>0)return;if(BT.onda>=3)return fimBt(true);BT.onda++;BT.t=4;const l=[...ONDA_BT[BT.onda]];for(let i=nJog()-1+(q.p>2?1:0);i>0;i--)l.unshift('soldado','atirador');const nv=nvFt(q);cadaJ(()=>{if(!J.remoto&&!J.morto&&BT.onda>1)cura(vidaMax(S)*.3,1)});l.forEach((t,i)=>{const[x,y,z]=lugarFt(q,(i%3-1)*2,q.r-3,2),e=nasceBicho(POVOS[q.povo].p+'_'+t,x,y,z,nv,{ac:acF(q.k),bt:1,fincou:1,bravo:true});if(t==='comandante'){e.max=Math.round(e.max*1.3);e.hp=e.max;e.barra.firstChild.textContent=`Campeão dos ${POVOS[q.povo].n}`}efeito('poeira',x,y+1,z,2.4,{t:.6})});geral(()=>{SOM.toca('trompa');avisa(BT.onda===3?`Última onda: o Campeão dos ${POVOS[q.povo].n} chegou`:`Onda ${BT.onda} de 3`,1)})}

// ---------- a cada segundo: quem está perto de quê
function vigiaInc(dt){if(S.rel&&(S.rel.t-=dt)<=0){const s=SANT[S.rel.p];S.rel=null;ultH='';avisa(`${s.rel}: a relíquia se apagou`,1)}if(FN){ftL=null;return}if((ftV-=dt)>0)return;const p=1-Math.min(0,ftV);ftV=1;const o=ftPerto();ftL=o&&o.d<o.q.r+34&&Array.isArray(S.ft[o.q.k])?o:null;if(ftL&&ftS!==o.q.k&&ftL.d<o.q.r+28){ftS=o.q.k;const am=S.pac?.povo===o.q.povo;if(!marcaFt(ftS,FM.caiu))avisa(am?`${nomeFt(o.q)}: são seus aliados`:`${nomeFt(o.q)} à vista. Inimigos de nível ${nvFt(o.q)}`,1);if(!am&&!S.lar&&!S.c.dicaR){S.c.dicaR=1;avisa('Dica: ponha uma rede de dormir por perto. Se cair, você volta para ela',1)}}else if(o&&o.d>o.q.r+60)ftS=0;
  if(souC())return;for(const e of E)if(e.lug&&!lutaA(e)&&!jogadores().some(j=>distE(j,e)<45))some(e);if(BT)vigiaBt(p);if(C)return;cadaJ(()=>{if(!J.morto)vigiaFt1()})}
function vigiaFt1(){const o=ftPerto();if(!o||o.d>92)return;const{q,d}=o,f=S.ft[q.k];if(f===-1)return;const base=S.est&&Math.hypot(S.est[0]-q.x,S.est[2]-q.z)<q.r+24;
  if(!f){if(base||fincaFt(q)===false)S.ft[q.k]=-1;return}
  if(f[0]&FM.caiu){if(BT?.k!==q.k&&S.dia-f[1]>=FT_VOLTA&&d>q.r+30&&!base){f[0]=f[3]=0;f[2]++;ftM.delete(q.k);refazFt(q)}else{const L=lugFt(q).s;if(!(f[0]&FM.s)&&W.le(L[0],q.y+1,L[1])===B.ruina){mudaBloco(L[0],q.y+1,L[1],B[SANT[q.povo].bl]);avisa('A batalha parou quando o jogo fechou, e o altar foi refeito',1)}return}}
  if(BT?.k===q.k)return;if(d<q.r+30&&(!ftM.has(q.k)||d>q.r+8))povoaFt(q)}

// ---------- tela
const painelProf=()=>{const q=forte(...P.ftk.split(',').map(Number));if(!q)return'';const s=SANT[q.povo],f=S.ft[q.k]?.[0]||0,ok=f&FM.caiu;return`<div class="lado"><div class="pc"><img src="arte-capa/${POVOS[q.povo].em}.webp" alt=""><h3 style="color:${COR_P[q.povo]}">${s.n}</h3><p style="font-size:14px">É o que os ${POVOS[q.povo].n} têm de mais sagrado. Se você profanar, eles atacam na hora, em três ondas, com um Campeão no fim.</p></div><div><h3>Se vencer</h3><p style="font-size:14px"><b style="color:var(--ouro)">${s.rel}:</b> ${s.t} por 45 minutos de jogo.<br>Uma peça Épica ou melhor e ${10+4*q.p} insígnias.</p><h3>O preço</h3><p style="font-size:14px">O rancor dos ${POVOS[q.povo].n} cresce muito. Se você cair ou fugir, eles refazem o altar.</p><div class="bs"><button class="bt p${ok?'':' nao'}" data-a="profana">${ok?'Profanar o santuário':'Vença a guarnição antes'}</button></div></div></div>`};
// faixa no alto: o que falta na fortaleza. O botão chama o povo do pacto
function hudInc(bc){const b=$('#binc'),q=!C&&!FN&&ftL?.q,f=q&&S.ft[q.k];if(!q||!Array.isArray(f)){b.hidden=true;return}bc.fi=1;const l=vivosFt(q.k),bt=S.bt?.[0]===q.k?S.bt:BT?.k===q.k?[q.k,BT.onda]:null,n=l.length,x=f[0],t=bt?bt[1]?`Batalha da Profanação · onda ${bt[1]} de 3 · ${n} inimigo${n===1?'':'s'}`:'Batalha da Profanação: eles estão chegando':x&FM.caiu?x&FM.t?`${nomeFt(q)}: conquistad${gFt(q.p)}`:`Conquistad${gFt(q.p)} · Tesouro aberto`:`${nomeFt(q)}${n?` · ${n} defensor${n===1?'':'es'}`:''}${x&FM.chefe?' · comandante caiu':''}`;if(bc.firstChild.textContent!==t)bc.firstChild.textContent=t;if(bc.ftk!==q.k||l.length>=bc.ftn||bt&&bt[1]!==bc.fto){bc.ftk=q.k;bc.fto=bt?bt[1]:0;bc.ftn=l.length;bc.ftm=l.reduce((s,e)=>s+e.max,0)}const mx=l.length?bc.ftm:0;bc.lastChild.hidden=!mx;if(mx)bc.style.setProperty('--v',l.reduce((s,e)=>s+Math.max(0,e.hp),0)/mx);
  const pode=S.pac&&S.pac.povo!==q.povo&&(bt||!(x&FM.caiu))&&podeAli(q.k);b.hidden=!pode;if(pode){const u=`Chamar os ${nPac()}`;if(b.textContent!==u)b.textContent=u}}
const temInc=()=>!C&&!FN&&!!ftL;
$('#binc').addEventListener('click',()=>{const q=ftL?.q;if(!q)return;if(souC())S.ft[q.k][4]=S.dia;pedeFt(q.k,'a')});
const listaInc=l=>{const m=ftMapa(),h=Object.keys(POVOS).map(k=>{const q=m[k];return q?l(`arte-capa/${POVOS[k].em}.webp`,nomeFt(q),`<span style="color:${S.pac?.povo===k?'#a5e08c':nvFt(q)>S.nv+3?'#ff9a8a':'#ffd98a'}">${S.pac?.povo===k?'Seus aliados':`Inimigos de nível ${nvFt(q)}${q.p>2?' · para grupo ou aliados':''}`}</span>`,'ft'+q.k,q):''}).join(''),n=Object.keys(POVOS).filter(k=>S.c['forte_'+k]).length;return`<h3>Incursões</h3><p style="font-size:14px;color:var(--fraca)">Derrote a guarnição, roube o Tesouro e profane o santuário. ${S.c.coroas?'Cinco Coroas: completo.':`Cinco Coroas: ${n} de 5 povos. Prêmio: uma peça Lendária.`}</p>${h||'<p style="font-size:14px">Nenhuma fortaleza por perto. Explore mais longe.</p>'}`};
const rumoFt=k=>{const q=forte(...k.slice(2).split(',').map(Number));return q&&{x:q.x,z:q.z,n:nomeFt(q)}};
