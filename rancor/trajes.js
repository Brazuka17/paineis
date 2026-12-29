// O boneco do jogador, peça por peça: cada classe tem a sua silhueta, e a peça vestida pinta as três camadas (cores.js)
// a que camada pertence cada cor da roupa original da classe: 0 base, 1 tema, 2 detalhe. O que não está aqui (couro, osso, aço) fica
const CAMADA={guardiao:{'#b9bec6':0,'#8d949e':0,'#dfae43':2,'#3a4560':1,'#7a2430':1},mago:{'#24407a':1,'#4fc3dd':2,'#8ff2f5':2,'#1b2f5c':0},cacador:{'#3d612d':1,'#345426':1,'#d9963a':2,'#e6ebf0':2},
  curandeiro:{'#7cc23f':1,'#dfae43':2,'#ece8dc':0,'#5fcf5a':2},ladino:{'#5b7086':1,'#e6b832':1},necromante:{'#33293f':1,'#7a4aa8':2,'#2a2131':0},druida:{'#6e4d30':0,'#4a6b2c':1,'#5f8a38':1,'#6fa046':2}};
const veste1=(l,cl,c,cam)=>!l||!c?l||[]:l.map(q=>{const p=[...q],k=CAMADA[cl]?.[p[6]];if(p[7]&&p[7].r&&cam!==undefined)p[7]={...p[7],l:cam};else if(k!==undefined)p[6]=c[k];return p});
const par1=f=>[-1,1].flatMap(f);
// cabeça vestida, por classe. t = [base, tema, detalhe]
const CABECA={guardiao:([b,p,a])=>[[.54,.16,.54,0,1.68,0,b],[.54,.46,.1,0,1.33,.23,b],...par1(k=>[[.06,.46,.46,k*.26,1.33,0,b],[.18,.17,.07,k*.165,1.33,-.255,b],[.03,.2,.02,k*.075,1.33,-.292,a],[.07,.035,.012,k*.115,1.535,-.252,a],[.07,.18,.2,k*.3,1.5,.02,p]]),[.46,.36,.02,0,1.33,-.238,'#0d0b12'],[.56,.1,.08,0,1.6,-.25,p],[.56,.03,.02,0,1.595,-.292,a],[.1,.2,.56,0,1.8,.02,p],[.05,.05,.58,0,1.99,.02,a]],
  mago:([b,p,a])=>[...capuz(p,a),[.34,.12,.24,0,1.82,.1,p],[.18,.1,.14,0,1.9,.2,p],[.1,.1,.03,0,1.7,-.285,a]],
  ladino:([b,p,a])=>[...capuz(b,p),[.5,.05,.03,0,1.72,-.275,a]],
  necromante:([b,p,a])=>[...capuz(b,p),[.54,.05,.06,0,1.72,-.25,a],...par1(k=>[[.05,.09,.05,k*.12,1.76,-.26,a]]),[.05,.13,.05,0,1.76,-.26,a]],
  curandeiro:([b,p,a])=>[[.52,.08,.48,0,1.74,.03,b],[.05,.46,.36,-.255,1.28,.08,b],[.05,.46,.36,.255,1.28,.08,b],[.5,.5,.07,0,1.26,.25,b],[.53,.06,.5,0,1.67,.01,a],[.11,.13,.04,0,1.66,-.26,p],[.05,.06,.05,0,1.69,-.268,'#ffffff'],...par1(k=>[[.03,.4,.38,k*.283,1.3,.08,p]])],
  cacador:([b,p,a])=>[...capuz(p,b),[.5,.05,.03,0,1.71,-.275,a],[.03,.3,.09,.29,1.6,.08,a],[.03,.2,.07,.3,1.66,.18,'#f4f0e4']],
  druida:([b,p,a])=>[...capuz(p,a),...[-2,-1,0,1,2].map(i=>[.12,.1,.05,i*.115,1.72,-.27,i%2?p:claro(p,.25)]),[.56,.08,.3,0,1.8,.08,p]]};
const SOMBRA_CAPUZ={mago:1,ladino:1,necromante:1};
// o que o peito vestido acrescenta à silhueta
const PEITO={guardiao:([b,p,a])=>par1(k=>[[.36,.2,.44,k*.37,1.17,0,p],[.38,.05,.46,k*.37,1.15,0,a],[.26,.1,.36,k*.35,1.36,0,b]]),
  mago:([b,p,a])=>[[.62,.1,.38,0,1.24,0,p],[.64,.03,.4,0,1.22,0,a],[.2,.92,.02,0,.34,-.2,p],...par1(k=>[[.025,.92,.025,k*.11,.34,-.202,a]])],
  curandeiro:([b,p,a])=>[[.62,.1,.38,0,1.24,0,b],[.64,.03,.4,0,1.22,0,a],[.2,.92,.02,0,.34,-.2,p],...par1(k=>[[.025,.92,.025,k*.11,.34,-.202,a]]),[.08,.08,.03,0,1.08,-.215,a]],
  necromante:([b,p,a])=>[[.62,.09,.38,0,1.25,0,b],[.18,.72,.02,0,.34,-.2,p],...par1(k=>[[.1,.2,.03,k*.2,.26,-.19,b]])],
  cacador:([b,p,a])=>[[.24,.13,.34,.33,1.19,0,p],[.26,.03,.36,.33,1.18,0,a],[.2,.1,.3,-.33,1.2,0,'#4a3020']],
  ladino:([b,p,a])=>[...faixaX('#4a3020'),[.09,.09,.04,0,1,-.175,a],...par1(k=>[[.26,.03,.34,k*.32,1.19,0,a]])],
  druida:([b,p,a])=>[...par1(k=>[[.3,.1,.4,k*.33,1.22,0,p],[.16,.12,.3,k*.36,1.12,0,claro(p,-.2)]]),[.2,.26,.03,0,.42,-.19,p],[.1,.08,.04,0,.6,-.2,a]]};
// mão esquerda. Só o Guardião leva escudo
const MAO_E={mago:([b,p,a])=>[[.2,.2,.2,0,-1,-.14,p],[.14,.26,.14,0,-1.03,-.14,p],[.26,.14,.14,0,-.97,-.14,p],[.14,.14,.26,0,-.97,-.14,p]],curandeiro:([b,p,a])=>[[.05,.34,.26,.02,-.92,-.14,p],[.05,.34,.26,-.1,-.92,-.14,p],[.08,.3,.23,-.04,-.9,-.15,'#efe6cc'],[.015,.2,.05,.05,-.85,-.14,a],[.015,.05,.16,.05,-.76,-.14,a]],
  necromante:([b,p,a])=>[[.03,.12,.03,0,-.8,-.12,'#3a332c'],[.2,.04,.2,0,-.84,-.12,'#3a332c'],[.2,.04,.2,0,-1.12,-.12,'#3a332c'],...par1(i=>par1(j=>[[.03,.26,.03,i*.08,-1.1,-.12+j*.08,'#3a332c']])),[.1,.05,.1,0,-.8,-.12,p]],druida:([b,p,a])=>[[.14,.3,.12,0,-1,-.12,'#7a7468'],[.1,.06,.09,0,-.7,-.12,'#8d877a'],[.16,.05,.14,0,-.86,-.12,p]]};
// o miolo que brilha: orbe, chama do lampião e runa do totem
const BRILHO={mago:([b,p,a])=>[[.16,.16,.28,0,-.98,-.14,a],[.28,.16,.16,0,-.98,-.14,a],[.16,.28,.16,0,-1.04,-.14,a]],necromante:([b,p,a])=>[[.09,.17,.09,0,-1.07,-.12,a]],druida:([b,p,a])=>[[.05,.16,.13,0,-.95,-.12,a],[.1,.04,.13,0,-.9,-.12,a]]};
const matBrilho=new THREE.MeshBasicMaterial({vertexColors:true});
const trioDe=s=>{if(!s)return null;const c=corS(s);if(c)return c;const m=matDe(s)[2];return[claro(m,-.45),m,claro(m,.45)]};
function fazBoneco(eq,cl){const v0=VISCL[cl]||{},pt=eq.peito,cp=pt&&corS(pt),tp=trioDe(pt),te=trioDe(eq.elmo),tb=trioDe(eq.botas),ts=trioDe(eq.sec),K=[cl,...[pt,eq.elmo,eq.botas].map(s=>s?s.i+(s.cj||(corS(s)?'L':matDe(s)[2])):'-')].join();
  const cam=cp&&cl?RIDX[pt.cj&&SETS[pt.cj].cl===cl?'cj_'+pt.cj:'le_'+cl]:undefined,ro=cp?cp[0]:v0.roupa||(tp?tp[1]:'#3f7f9c'),ex=[];
  ex.push(...veste1(v0.extra,cl,cp,cam));if(v0.costas)ex.push(...veste1(v0.costas,cl,cp,cam));else ex.push([.36,.38,.14,0,.84,.22,'#8a5a30'],[.3,.1,.16,0,1.14,.22,'#a97645'],[.05,.3,.02,-.1,.86,.295,'#5d3c20'],[.05,.3,.02,.1,.86,.295,'#5d3c20']);
  if(!cl)ex.push([.56,.1,.36,0,1.28,0,'#c8392f'],[.13,.34,.05,.15,.98,.31,'#b8362c']);
  // peça comum: a roupa é a da classe, e o material aparece nas ombreiras e na gola. Conjunto e lendário: a silhueta inteira
  if(pt)if(cp&&cl)ex.push(...PEITO[cl](cp));else ex.push(...par1(k=>[[.28,.13,.35,k*.31,1.2,0,tp[1]],[.3,.03,.37,k*.31,1.19,0,tp[2]]]));
  let tx=cl?{...v0.tx}:pt?.i==='peitoral'?{tronco:veste3('malha',[0,0,1,.9]),braco:veste3('malha',[0,.18,.3,.62])}:pt?tx3('mago'):{};if(cam!==undefined)for(const k in tx)if(tx[k])tx[k]={...tx[k],l:cam};if(cam!==undefined&&(cl==='cacador'||cl==='ladino'))tx.perna={l:cam,r:cl==='ladino'?[.02,.3,.3,.95]:[0,.42,.3,.95]};
  const cab=eq.elmo&&cl&&CABECA[cl],rosto=eq.elmo&&(!cl||cl==='guardiao')?-1:CARA[cl]??7,xc=[...veste1(v0.cabeca,cl,te||null).filter(p=>!(cab&&cl==='guardiao')),...(cab?CABECA[cl](corS(eq.elmo)||[cl==='guardiao'?te[1]:v0.capuz||'#2f3d4c',cl==='guardiao'?te[2]:v0.capuz||'#46586a',cl==='guardiao'?'#dfae43':te[1]]):eq.elmo?[]:veste1(v0.semElmo,cl,cp))];
  if(cab&&SOMBRA_CAPUZ[cl])xc.push([.47,.13,.014,0,1.6,-.24,'#17131f'],[.47,.05,.012,0,1.55,-.239,'#2a2433'],...(corS(eq.elmo)?par1(k=>[[.07,.04,.012,k*.11,1.515,-.242,te[2]]]):[]));
  // o rosto da arte já vem com um capuz pintado: a moldura cobre a borda com a cor da peça
  if(cab&&cl!=='guardiao'){const q=claro(corS(eq.elmo)?corS(eq.elmo)[cl==='cacador'||cl==='mago'||cl==='druida'?1:0]:v0.capuz||'#33293f',-.34);const lg=cl==='cacador'?.12:.075;xc.push(...par1(k=>[[lg,.42,.02,k*(.252-lg/2),1.33,-.244,q]]),[.47,cl==='cacador'?.1:.06,.02,0,cl==='cacador'?1.65:1.69,-.244,q],[.55,.06,.5,0,1.8,.02,claro(q,.3)],...(cl==='curandeiro'||cl==='cacador'?[[.53,.11,.03,0,1.73,-.243,claro(q,.3)]]:[]))}
  const g=boneco(gente({tx,rosto,pele:v0.pele||'#c98f66',olho:v0.olho||'#22202c',roupa:ro,roupa2:cp?claro(cp[0],-.35):v0.roupa2||'#f6c445',cabelo:v0.cabelo||'#3b2a24',elmo:eq.elmo&&!cl?te[1]:v0.capuz&&!cab?v0.capuz:null,calca:cp?claro(cp[0],-.2):v0.calca||'#5b4a63',bota:tb?corS(eq.botas)?claro(tb[0],-.12):tb[1]:v0.bota,botaB:tb&&corS(eq.botas)?tb[2]:undefined,botaC:tb&&corS(eq.botas)?tb[1]:undefined,extra:ex,extraC:xc}),'eu'+K,eq.arma&&{...eq.arma,hd:1,cl},eq.sec&&(!cl||cl==='guardiao')?{...eq.sec,hd:1}:null);
  if(g.sec)poseEsc(g.sec,0);
  if(eq.sec&&cl&&cl!=='guardiao'){const poe=(f,m,n)=>{const q=new THREE.Mesh(geo(`of${n}${cl}${ts.join()}`,()=>f(ts)),m);q.layers.enable(2);g.b[0].add(q);return q};if(cl==='ladino'){const q=new THREE.Mesh(geoItem({...eq.sec,i:'adaga',hd:1}),g.mat);q.position.set(0,-.69,-.05);q.rotation.set(-.85,0,-.12);q.scale.setScalar(1.12);q.layers.enable(2);g.b[0].add(q)}else if(cl==='cacador'){const q=new THREE.Mesh(geo('of'+cl+ts.join(),()=>[[.2,.05,.18,.13,.92,.25,ts[2]],[.2,.05,.18,.13,1.2,.25,ts[2]],[.19,.24,.17,.13,.96,.25,ts[1]],...[.08,.13,.18].map((x,i)=>[.06,.1,.06,x,1.48+(i%2)*.06,.25,ts[2]])]),g.mat);q.layers.enable(2);g.g.add(q)}else{poe(MAO_E[cl],g.mat,'');if(BRILHO[cl])poe(BRILHO[cl],matBrilho,'b')}}
  return g}
