// Dinheiro na tela, e a reciclagem automática do que cai
// pilhas de insígnia de jogos antigos, do baú ou do chão entram no número
function juntaDin(){for(const[l,cheia]of[[S.inv,1],[S.sobra,0]])for(let k=l.length-1;k>=0;k--)if(l[k]?.i==='insignia'){poeDin(S,l[k].n);cheia?l[k]=null:l.splice(k,1)}}
function juntaBaus(){for(const k in S.baus)S.baus[k]?.forEach((s,i)=>{if(s?.i==='insignia'){poeDin(S,s.n);S.baus[k][i]=null}})}
const numDin=n=>Math.round(n).toLocaleString('pt-BR');
let dinV=null,dinA=0,dinT=0,dinD=0;
function hudDin(dt){const v=S.din||0,d=$('#din');if(dinV===null){dinV=dinA=v;$('#din img').src=icone('insignia');$('#din b').textContent=numDin(v)}
  if(v!==dinA){dinD=(dinT>0?dinD:0)+v-dinA;dinA=v;dinT=1.8;if(dinD)$('#din i').textContent=`${dinD>0?'+':'−'}${numDin(Math.abs(dinD))}`}
  if(dinT>0)dinT-=dt;const c=dinT>0&&dinD?dinD>0?'mais':'menos':'';if(d.className!==c)d.className=c;
  if(dinV!==v){const p=Math.max(1,Math.abs(v-dinV)*Math.min(1,dt*7));dinV=Math.abs(v-dinV)<=p?v:dinV+Math.sign(v-dinV)*p;$('#din b').textContent=numDin(dinV)}}
const dinH=()=>`<span class="dinh"><img src="${icone('insignia')}" alt=""><b>${numDin(S.din||0)}</b> insígnias${CO?` <button class="bt" data-a="ofdin" data-q="10"${S.din<10?' disabled':''}>Largar 10 para um amigo</button>`:''}</span>`;
// larga dinheiro no chão, para dar a um amigo
function largaDin(n){if(!(n>0)||(S.din||0)<n)return false;S.din-=n;S.inv.push({i:'insignia',n});const k=S.inv.length-1,foi=larga1(k,n);S.inv.length=k;if(!foi)S.din+=n;else salvar();mudou();return foi}
// ---------- reciclagem automática: S.op.rec = até que raridade (0 desligado, 1 Comum, 2 Incomum, 3 Raro, 4 Épico) ----------
// só o que cai ou vem de prêmio. Nunca lendário, conjunto, nem peça melhor que a vestida
function autoDz(s){const m=S.op.rec|0;if(!m||!s||!EQ[s.i]||s.r>=Math.min(m,4)||s.cj||s.gm||s.f||s.c||seta(S,s)>0)return false;const k=S.inv.findIndex(v=>v&&v.at===s.at&&v.i===s.i);if(k>=0)S.inv[k]=null;else{const q=S.sobra.findIndex(v=>v.at===s.at&&v.i===s.i);if(q<0)return false;S.sobra.splice(q,1)}const d=devolve(s);for(const i in d)ganha(i,d[i]);S.c.auto=(S.c.auto||0)+1;return true}
const autoH=()=>{const m=S.op.rec|0;return`<div class="auto"><span><b>Desfazer sozinho</b> o que cair</span><div>${['Desligado','Comum','Até Incomum','Até Raro','Até Épico'].map((n,i)=>`<button data-a="ofauto" data-q="${i}" class="${i===m?'on':''}" style="--r:${i?RAR[i-1].c:'var(--tinta)'}">${n}</button>`).join('')}</div><small>Nunca desfaz lendário, conjunto nem peça melhor que a sua.</small></div>`};
