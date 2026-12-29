// Os povos crescem: nível de guerra de cada um, inimigos que acompanham o grupo e Cercos que aumentam com o rancor.
// S.gp[povo] = o que ele aprendeu lutando. Quem ataca aprende mais quando vence; o aliado, quando vence ao seu lado
const guerraP=k=>1+Math.floor((S.dia-1)/5)+Math.floor(S.gp?.[k]||0);
const nvGrupo=()=>CO?outros().reduce((m,o)=>Math.max(m,o.nv||0),S.nv):S.nv;
// nível de quem é de um povo: o do lugar e do dia, mais o que o povo aprendeu, e nunca menos que uma parte do nível do grupo
const nivelPv=(k,dist,parte,dia)=>Math.max(nivelInimigo(dia?{...S,dia}:S,dist)+Math.floor(S.gp?.[k]||0),Math.round(nvGrupo()*parte));
const parteC=d=>Math.min(.95,.67+.03*Math.max(kCerco(d),S.nc||0)),COM_NV=3,nivelBase=(k,parte,mais=0,dia)=>nivelPv(k,S.est?W.longe(S.est[0],S.est[2])*.5:0,parte,dia)+mais;
// rancor vira gente: um inimigo a mais a cada 3 pontos, até 12, repartidos pelas ondas
const RANC_MAX=12,extraR=k=>Math.max(0,Math.min(RANC_MAX,Math.floor((S.c[k]||0)/3)+deltaG(k)));
// ondas do Cerco: 3, depois 4, 5 e 6. Dia curto tem noite curta, então para em 4
const ondasC=()=>{const k=numC();return k<3?3:DIA_SEG<900?4:k<6?4:k<10?5:6},segC=()=>CERCO_SEG+28*Math.max(0,nOndas()-4);
function ondaC(i,d){const dd=diaC(),w=ondas(dd,{...S,povD:dd,pov:C.povo}),n=nOndas(),u=w.length-1;let l=i>=n-1?w[u]:i<u?w[i]:w[u-1];l=[...l];const p=POVOS[C.povo].p,ex=C.ex||0,q=Math.floor(ex/n)+(i<ex%n?1:0);for(let j=0;j<q;j++)l.push(p+(j%3===2?'_atirador':'_soldado'));/* de um Cerco para o outro vem sempre mais gente */const k=numC();for(let j=0;j<Math.min(4,k>>2);j++)l.push(p+'_soldado');return l}
function aprende(k,n){if(!k)return;S.gp=S.gp||{};const a=guerraP(k);S.gp[k]=Math.min(40,(S.gp[k]||0)+n);const b=guerraP(k);if(b>a)geral(()=>avisa(`Os ${POVOS[k].n} subiram para o nível de guerra ${b}`,1))}
// depois do Cerco: quem atacou descarrega metade do rancor; os outros guardam quase tudo
function depoisC(venceu,povo){for(const k in POVOS){const v=S.c[k]||0;S.c[k]=venceu?Math.floor(v*(k===povo?.5:.8)):v}aprende(povo,venceu?.3:.5);if(venceu&&S.pac)aprende(S.pac.povo,1)}
const limpaGp=o=>{const r={};for(const k in POVOS)if(Number.isFinite(o?.[k]))r[k]=Math.max(0,Math.min(40,o[k]));return r};
// previsão do próximo Cerco: número, ondas, quantos vêm e o nível deles. Usa as mesmas contas do Cerco de verdade
function preveC(){const C0=C,d0=S.dia,pv=povoDoCerco(S.px,S);S.dia=Math.max(S.dia,S.px);try{C={povo:pv,onda:0,ex:extraR(pv)};const n=ondasC(),q=[];for(let i=0;i<n;i++){C.onda=i;q.push(reforca(ondaC(i,S.dia)).length)}return{k:numC(),n,q,tot:q.reduce((a,b)=>a+b,0),nv:nivelBase(pv,parteC(S.dia),1),pv}}finally{C=C0;S.dia=d0}}
const painelPovos=()=>{const pv=povoDoCerco(S.px,S),v=preveC();return`<h3>${v.k}º Cerco: ${POVOS[pv].n}</h3><p style="font-size:14px"><b>${v.tot} inimigos</b> em ${v.n} ondas (${v.q.join(', ')}), de <b>nível ${v.nv}</b>. O comandante vem na última, no nível ${v.nv+COM_NV}.</p><h3>Os povos</h3><div class="pvs">${Object.keys(POVOS).filter(k=>!(POVOS[k].min>kCerco(S.dia)+1)).map(k=>{const v=S.c[k]||0,al=S.pac?.povo===k,x=extraR(k);return`<div class="mf"><img src="arte-capa/${POVOS[k].em}.webp" alt=""><div><b style="color:${COR_P[k]}">${POVOS[k].n}</b>Nível de guerra ${guerraP(k)}${al?'<br><span style="color:#a5e08c">Aliados</span>':`<br>Rancor ${v}${x?`: <span class="fal">+${x} inimigo${x>1?'s':''} no Cerco</span>`:''}`}${k===pv&&!al?' · <b style="display:inline;color:#ffb65c">próximo Cerco</b>':''}</div></div>`}).join('')}</div><p style="font-size:14px;color:var(--fraca)">O rancor cresce quando você derruba gente deles, saqueia, profana ou faz pacto com um rival. Vencer o Cerco descarrega metade.</p>`};

// ---------- Cerco mais cedo quando há mais rancor: de 5 dias até 2
const rancMax=()=>Math.max(0,...Object.keys(POVOS).filter(k=>k!==S.pac?.povo&&!(POVOS[k].min>kCerco(S.dia))).map(k=>S.c[k]||0)),interC=()=>{const r=rancMax();return r>=24?2:r>=14?3:r>=6?4:DIAS_CERCO};
// quantos Cercos este mundo já viu. A dificuldade segue o maior entre isso e o dia: adiantar o Cerco também o faz crescer
const numC=()=>Math.max(kCerco(S.dia),S.nc||0),diaC=()=>Math.max(S.dia,CERCO1+DIAS_CERCO*(numC()-1));
function adiantaC(){if(C||!S.cerco||S.px-S.dia<2)return;const n=Math.max(S.dia+1,S.cerco+interC());if(n<S.px){const pg=S.pac&&pagoPac();S.px=n;if(pg)S.pac.pago=n;const d=n-S.dia;geral(()=>cartaz('O Cerco adiantou',`O rancor cresceu, e eles não vão esperar. Faltam ${d} dia${d>1?'s':''}.`,POVOS[povoDoCerco(S.px,S)].em))}}
// na véspera e no dia: quem do seu lado vem, ou por que não vem
const avisoAli=()=>!S.pac?'':pagoPac()||S.pac.povo==='rochanos'&&temTudo(S,tributo(S))?` Os ${nPac()} vêm com ${TROPA_ALI[nivelPac(S)].length} guerreiros.`:` Os ${nPac()} só vêm se o tributo for pago: abra Pactos.`;
