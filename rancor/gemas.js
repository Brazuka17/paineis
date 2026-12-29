// Pedras preciosas: caem dos povos, dos chefes, dos baús e dos minérios, e o Mercado vende. Encaixam nas peças, e saem inteiras quando você quiser.
// cada povo larga a sua pedra: [nome dos 3 tamanhos, na arma, nas outras peças, cor, de quem cai]
const GEMAS={rubi:[['Rubi lascado','Rubi','Rubi perfeito'],{dano:[3,6,10]},{vida:[6,13,24]},'#ff6a3a','orcs'],
  esmeralda:[['Esmeralda lascada','Esmeralda','Esmeralda perfeita'],{crit:[2,4,6]},{regen:[.2,.4,.8]},'#5fe06a','verdanos'],
  agua:[['Água-marinha lascada','Água-marinha','Água-marinha perfeita'],{colheita:[8,14,22]},{defesa:[3,7,13]},'#7fe9ff','rochanos'],
  raio:[['Pedra do raio lascada','Pedra do raio','Pedra do raio perfeita'],{vel:[2,3.5,6]},{vel:[1,2,3]},'#6ab8ff','golens'],
  ametista:[['Ametista lascada','Ametista','Ametista perfeita'],{roubo:[1,1.8,3]},{sorte:[3,5,8]},'#b06ae8',''],
  onix:[['Ônix lascado','Ônix','Ônix perfeito'],{dano:[2,4,6],crit:[1,2,3]},{dano:[.8,1.5,2.5]},'#ff9a4a','demonios']};
const GEMA={};for(const k in GEMAS)GEMAS[k][0].forEach((n,t)=>{const i=`gm_${k}${t+1}`;GEMA[i]=[k,t];IT[i]={n,ic:'gema',m:GEMAS[k][3],gema:1,t:'Pedra preciosa: abra uma peça na Mochila e toque num encaixe.'};ICOG[i]=`arte-ui/${i}.webp`});
const encN=s=>s.i==='amuleto'?1:[1,1,2,2,3][s.r]||1,atGema=(g,s)=>{const[k,t]=GEMA[g],o=GEMAS[k][EQ[s.i].eq==='arma'?1:2];return Object.entries(o).map(([a,v])=>[a,v[t]])};
const gemaSoma=(S,k)=>{let t=0;for(const e in S.eq){const s=S.eq[e];if(s?.gm)for(const g of s.gm)for(const[a,v]of atGema(g,s))if(a===k)t+=v}return t};
const limpaGm=(s,l)=>{const q=(Array.isArray(l)?l:[]).filter(g=>typeof g==='string'&&Object.hasOwn(GEMA,g)).slice(0,encN(s));return q.length?q:null};
const txtAt=l=>l.map(([a,v])=>`+${String(v).replace('.',',')}${ATR[a][4]} ${ATR[a][0]}`).join(' e '),txtGema=(g,arma)=>{const[k,t]=GEMA[g];return txtAt(Object.entries(GEMAS[k][arma?1:2]).map(([a,v])=>[a,v[t]]))};
// peça que some (reciclada, vendida) devolve as pedras antes
const soltaGm=(S,s)=>{if(!s?.gm)return 0;const n=s.gm.length;for(const g of s.gm)da(S,g);delete s.gm;return n};
// ---------- pôr, tirar e fundir ----------
const pecaP=p=>p?.e?S.eq[p.e]:p&&S.inv[p.k];
function poeGm(s,g){if(!s||!EQ[s.i]||!GEMA[g])return false;if((s.gm?.length||0)>=encN(s)){avisa('Esta peça não tem encaixe livre');return false}const k=S.inv.findIndex(q=>q?.i===g);if(k<0)return false;if(--S.inv[k].n<1)S.inv[k]=null;(s.gm||=[]).push(g);S.c.gemas=(S.c.gemas||0)+1;SOM.toca('cria');avisa(`Você encaixou ${IT[g].n}: ${txtAt(atGema(g,s))}`);return true}
function tiraGm1(s,n){if(!s?.gm?.[n])return false;const[g]=s.gm.splice(n,1);if(!s.gm.length)delete s.gm;da(S,g);SOM.toca('pega');avisa(`De volta na mochila: ${IT[g].n}`);return true}
const FUNDE=[0,3],proxGm=g=>{const[k,t]=GEMA[g];return t<2?`gm_${k}${t+2}`:null},naBolsa=g=>S.inv.reduce((t,s)=>t+(s?.i===g?s.n:0),0);
const negaFunde=g=>{const p=proxGm(g),c=FUNDE[GEMA[g][1]];return!p?'Já está no tamanho máximo':conta(S,g)<3?conta(S,g)===2?'Falta 1 igual para fundir':`Faltam ${3-conta(S,g)} iguais para fundir`:conta(S,'insignia')<c?`Faltam insígnias: custa ${c}`:''};
function fundeGm(g){const q=negaFunde(g);if(q){avisa(q);return false}const c=FUNDE[GEMA[g][1]],p=proxGm(g);if(c)tira(S,'insignia',c);tira(S,g,3);da(S,p);SOM.toca('forja');avisa(`Você fundiu: ${IT[p].n}`,1);return true}
// ---------- quedas ----------
const pedraDe=(povo,nv,bom=0)=>{const l=Object.keys(GEMAS),dele=l.find(k=>povo&&GEMAS[k][4]===povo),k=dele&&Math.random()<.7?dele:l[Math.random()*5|0],r=Math.random(),t=bom>1&&r<.12?3:r<Math.min(.3,Math.max(0,(nv-8)/90))+bom*.25?2:1;return`gm_${k}${t}`};
function daGm(povo,q=1,bom=0){const o={};for(let i=0;i<q;i++){const g=pedraDe(povo,S.nv,bom);o[g]=(o[g]||0)+1}for(const g in o)ganha(g,o[g]);if(!S.c.dicaGm){S.c.dicaGm=1;avisa('Você achou uma pedra preciosa. Abra uma peça na Mochila e toque num encaixe para usar',1)}return Object.entries(o).map(([g,n])=>n>1?`${n} × ${IT[g].n}`:IT[g].n).join(' e ')}
function caiuGm(e,st=0){if(e.b.manso||semI(e))return;const p=e.cap?.8:e.b.papel?.5:e.b.elite?.3:e.b.povo?.06:.02;if(Math.random()<p*(1+st))daGm(e.b.povo,1,e.cap||e.b.papel?1:0)}
// ---------- telas ----------
function encHtml(s){const n=encN(s),l=s.gm||[],ab=P.gma&&!l[n-1];return`<div class="enc">${[...Array(n)].map((_,i)=>l[i]?`<button data-a="gmtira" data-q="${i}" title="Tirar"><img src="${icone(l[i])}" alt=""><span><b>${IT[l[i]].n}</b>${txtAt(atGema(l[i],s))}</span><i>Tirar</i></button>`:i===l.length?`<button class="vz${ab?' on':''}" data-a="gmabre"><em>+</em><span><b>Encaixe livre</b>${ab?'Escolha a pedra abaixo':'Toque para pôr uma pedra'}</span></button>`:`<button class="vz" data-a="gmabre"><em>+</em><span><b>Encaixe livre</b></span></button>`).join('')}</div>${ab?listaGm(s):''}`}
function listaGm(s){const l=Object.keys(GEMA).filter(g=>naBolsa(g)).sort((a,b)=>GEMA[b][1]-GEMA[a][1]);return`<div class="gml">${l.map(g=>`<button data-a="gmpoe" data-q="${g}"><img src="${icone(g)}" alt=""><span><b>${IT[g].n} ×${naBolsa(g)}</b>${txtAt(atGema(g,s))}</span></button>`).join('')||'<p>Você ainda não tem pedras. Elas caem dos povos, dos baús e dos minérios. O Mercado também vende.</p>'}</div>`}
const detGm=(g)=>{const q=negaFunde(g),c=FUNDE[GEMA[g][1]],p=proxGm(g),v=GEMAS[GEMA[g][0]][4];return`<ul><li><b>Na arma:</b> ${txtGema(g,1)}</li><li><b>Nas outras peças:</b> ${txtGema(g,0)}</li></ul><p>${v?`Cai mais dos ${POVOS[v].n}.`:'Cai de qualquer povo.'}</p>${p?`<div class="bs"><button class="bt${q?' nao':''}" data-a="gmfunde" data-q="${g}">Fundir 3 iguais</button></div><p>Vira 1 ${IT[p].n}.${c?` Custa ${c} insígnias.`:''}${q?` <span class="fal">${q}.</span>`:''}</p>`:''}`};
function clicaGm(a,q){const s=pecaP(P.sel);if(a==='gmabre'){P.gma=P.gma?0:1;desenhaPainel();if(P.gma)$('.enc .vz')?.scrollIntoView({block:'start'});return}if(a==='gmfunde'){if(fundeGm(q)){if(!S.inv[P.sel?.k])P.sel=null;mudou();salvar()}return}if(a==='gmtira'?tiraGm1(s,+q):poeGm(s,q)){if(a==='gmpoe')P.gma=0;mudou();desenhaPainel();$('.enc')?.scrollIntoView({block:'nearest'});salvar()}}
// chance de uma pedra sair junto do minério
const PEDRA_M={[B.mcarvao]:.015,[B.mferro]:.03,[B.mcristal]:.12,[B.mestelar]:.2};
