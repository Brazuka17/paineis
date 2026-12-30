// Como conseguir: todo item tem o botão "?". As fontes saem das próprias tabelas do jogo (receitas, blocos, inimigos, mercado); COMO completa o que não está nelas.
const COMO={
  insignia:['Derrube inimigos: todos os povos deixam insígnias','Vença o Cerco, postos, Fendas, Masmorras e acontecimentos','Venda sobras em Mercado, Vender, ou mande uma caravana','Conquiste terras na Guerra: cada uma rende por dia'],
  sucata:['Desfaça peças Comuns (2) e Incomuns (4) em Forja, Desfazer, ou pela Mochila','Ligue "Desfazer sozinho" na Mochila para juntar enquanto luta'],
  liga:['Desfaça peças Raras: cada uma dá 2'],nucleo:['Desfaça peças Épicas: cada uma dá 1','Desfaça Lendários: cada um dá 1'],
  alma:['Desfaça um Lendário solto (o que não é de conjunto): cada um dá 1, e o poder dele fica no seu livro','Compre no Mercador Raro, quando ele aparecer no horizonte: 30 insígnias','Lendários vêm de comandantes, Soberanos, Masmorras, da Fenda Infinita, do dragão no horizonte e dos prêmios do Tormento 7 em diante'],
  fragcj:['Desfaça peças de conjunto repetidas: 4 por peça','Vença Masmorras, Fendas, fortalezas e o Cerco'],
  escama:['Vença os dragões das Masmorras','Vença o Dragão pousado, um dos acontecimentos do mundo'],
  essencia:['Vença a Fenda de Rancor Infinita: quanto mais alto o nível, mais essência','Complete um ato da História'],
  obsid:['Golens e demônios deixam cair','No Cerco, a partir do terceiro, os inimigos também deixam'],
  estelar:['Minério estelar: bem fundo na terra. Precisa de picareta de cristal'],cristal:['Minério de cristal: fundo na terra. Precisa de picareta de ferro'],ferrob:['Minério de ferro: em cavernas e encostas. Precisa de picareta de pedra'],carvao:['Minério de carvão: perto da superfície, em qualquer rocha'],
  goiaba:['Quebre folhas de árvore: às vezes cai uma'],cacto:['Quebre cactos no deserto'],suja:['Use a cuia na água de um rio ou lago'],argila:['Cave na beira da água'],areia:['Cave no deserto e nas praias'],terra:['Cave o chão da mata e do campo'],pedra:['Quebre rocha com qualquer picareta'],tronco:['Derrube árvores: cortar embaixo leva a árvore inteira'],folhas:['Quebre a copa das árvores'],
  blindado:['Bata com a marreta de obra num tijolo da base: gasta 1 ferro','Pague os pedreiros em Mercado, Obras, para trocar tijolo por blindado'],
  mao:[],picareta:[]};
const MON_C={monsyl:'verdanos',monbra:'rochanos',monzar:'orcs',monvul:'golens',monmal:'demonios'};
function fontesDe(i){const l=[],q=IT[i];if(!q)return l;
  if(EQ[i]){const r=RECEITAS.filter(r=>r[0]===i).length;l.push(['Lutar','Inimigos deixam cair peças prontas, de Comum a Lendário. Comandantes e capitães sempre deixam uma'],['Torin','Em Forja, Criar com o Torin: escolha o tipo e a qualidade, até Lendária']);if(r)l.push(['Criar','Na aba Criar, até a raridade Raro']);l.push(['Comprar','Em Mercado, Peças do dia. O Mercador Raro vende Lendários com poder'],['Conjuntos','Peças de conjunto vêm das Masmorras, das Fendas, do Cerco e dos fragmentos. Veja em Classe, Conjuntos']);return l}
  for(const r of RECEITAS.filter(r=>r[0]===i&&!r[4]).slice(0,2))l.push(['Criar',`${r[1]>1?`${r[1]} por vez. `:''}${r[3]?`Perto de ${IT[r[3]].n.toLowerCase()}`:'Em qualquer lugar'}${r[5]?`, com o pacto dos ${POVOS[r[5][0]].n}${r[5][1]?`, confiança ${r[5][1]}`:''}`:''}`,r[2]]);
  if(q.fer)for(const r of RECEITAS.filter(r=>r[0]===i&&r[4]).slice(0,1))l.push(['Criar','',r[2]]);
  if(q.gema){l.push(['Lutar','Inimigos deixam pedras. Elites, comandantes e Soberanos deixam mais']);if(!/1$/.test(i))l.push(['Fundir',`Junte 3 de ${IT[i.replace(/\d$/,n=>n-1)].n} em Forja ou na Mochila`]);l.push(['Missões','Fendas, Cerco, fortalezas e a Fenda aberta no horizonte'])}
  if(MON_C[i])l.push(['Soberano',`Vença ${FEN[MON_C[i]].n}: é o monumento do Soberano dela`]);
  for(const t of COMO[i]||[])l.push(['',t]);
  const bl=Object.keys(DEF).filter(k=>DEF[k].cai===i&&k!==i&&!DEF[k].gira&&!/\d$|a$/.test(k)||DEF[k].cai===i&&['capim','flor','samambaia','seco','grama'].includes(k)).map(k=>DEF[k].n);if(bl.length&&!COMO[i])l.push(['Coletar',`Quebre: ${[...new Set(bl)].slice(0,4).join(', ').toLowerCase()}`]);
  if(i!=='insignia'&&i!=='escama'&&i!=='obsid'){const m=Object.values(BICHO).filter(b=>b.cai?.some(c=>c[0]===i)&&!b.sob).map(b=>b.n);if(m.length)l.push(['Lutar',`Deixam cair: ${[...new Set(m)].slice(0,4).join(', ')}${m.length>4?' e outros':''}`])}
  for(const k in MERC)for(const o of MERC[k])if(o[0]===i)l.push(['Comprar',`Mercado, ${MERC_A.find(a=>a[0]===k)[1]}: ${o[1]} por ${o[2]} insígnia${o[2]>1?'s':''}${o[3]>numC()?`. Abre no ${o[3]}º Cerco`:''}`]);
  if(TROF[i]){const c=CONQ.find(c=>c[0]===TROF[i]);l.push(['Conquista',`${c[2]}: ${minI(c[3])}. Receba em Mapa, Coleção`])}
  return l}
// custo com botão: tocar mostra de onde vem
const custoC=(i,n,op='fal')=>`<span class="cmo" data-a="como" data-q="${i}" role="button" title="Como conseguir"><b class="${conta(S,i)>=n?'ok':op}">${conta(S,i)}/${n}</b> ${IT[i].n}<i>?</i></span>`;
const botaoC=i=>`<button class="bt" data-a="como" data-q="${i}">Como conseguir</button>`;
function abreComo(i){if(!Object.hasOwn(IT,i))return;fechaComo();const l=fontesDe(i),q=IT[i],d=document.createElement('div');d.id='como';const n=EQ[i]?null:conta(S,i);d.innerHTML=`<div class="cmx"><div class="cmt"><img src="${icone(EQ[i]?{i,n:1,nv:S.nv,r:2,f:0,at:[]}:i)}" alt=""><div><h3>${esc(q.n)}</h3>${n!==null?`<small>Você tem ${numDin(n)}</small>`:''}</div><button class="bt" data-a="comox" aria-label="Fechar">✕</button></div>${q.t&&!EQ[i]?`<p class="cmd">${q.t}</p>`:''}<h4>Como conseguir</h4><ul>${l.map(([a,t,c])=>`<li>${a?`<b>${a}.</b> `:''}${t}${c?`<div class="cmc">${Object.entries(c).map(([j,m])=>custoC(j,m)).join('')}</div>`:''}</li>`).join('')||'<li>Este item vem com você.</li>'}</ul></div>`;$('#painel').append(d)}
function fechaComo(){$('#como')?.remove()}
