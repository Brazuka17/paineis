// Recados: tudo o que aparece em cartaz, fala e aviso importante fica guardado para reler. Mapa > Mensagens, botão do balão ou tecla L.
// Guardado fora do save, por mundo, para não pesar no código do jogo.
const REC_MAX=60,REC_K='rancor-msg';let RECS=[],recNovo=0,recMun=null;
function leRec(){if(recMun===S?.sem)return;recMun=S.sem;recNovo=0;RECS=[];try{const o=JSON.parse(localStorage.getItem(REC_K)||'null');if(o&&o.s===S.sem&&Array.isArray(o.l))RECS=o.l.filter(q=>Array.isArray(q)&&q.length===6&&q.slice(1,4).every(t=>typeof t==='string')).slice(-REC_MAX)}catch{}}
// t: c cartaz, f fala, a aviso
function guardaRec(t,n,x,im){if(!S||!rodando)return;leRec();const u=RECS[RECS.length-1];if(u&&u[1]===n&&u[2]===x)return;/* a mesma fala repetida sobe para o fim em vez de encher a lista */RECS=RECS.filter(q=>!(q[1]===n&&q[2]===x));RECS.push([t,String(n),String(x),String(im||''),S.dia,horaJ()]);if(RECS.length>REC_MAX)RECS.shift();if(t!=='a')recNovo++;try{localStorage.setItem(REC_K,JSON.stringify({s:S.sem,l:RECS}))}catch{}mostraRec()}
// versão nova chegou com o jogo aberto: avisa já, e de novo a cada 4 minutos
function avisaNova(){if(!novaV)return;avisa(`Versão nova do jogo pronta. ${toque?'Abra o Menu e toque em Atualizar agora':'Aperte U para atualizar'}`,1);if(!$('#painel').hidden)desenhaPainel();setTimeout(avisaNova,24e4)}
function atualiza(){if(!novaV)return;if(CO)return avisa('Saia da sala antes de atualizar',1);if(C||FN||NS||BT)return avisa('Termine a luta antes de atualizar',1);if(salvar()===false)return avisa('Não consegui salvar o jogo. Guarde uma cópia em Menu, Salvar em arquivo, antes de atualizar',1);location.reload()}
function mostraRec(){const b=$('#bmsg'),n=recNovo?String(Math.min(9,recNovo)):'';if(b.dataset.n!==n)b.dataset.n=n}
const imRec=i=>/^[\w/-]+$/.test(i)?`<img src="${i[0]==='/'?'arte-ui'+i:'arte-capa/'+i}.webp" alt="">`:'<span></span>';
function painelRec(){leRec();recNovo=0;mostraRec();const f=P.rf||'';const l=RECS.filter(q=>!f||q[0]===f).slice().reverse();return`<div class="fil">${[['','Tudo'],['f','Conversas'],['c','Acontecimentos'],['a','Avisos']].map(([k,n])=>`<button class="${k===f?'on':''}" data-a="recf" data-q="${k}">${n}</button>`).join('')}</div>${l.length?`<div class="rcs">${l.map(([t,n,x,im,d,h])=>`<div class="rc r${t}">${imRec(im)}<div>${n?`<b>${esc(n)}</b>`:''}<p>${esc(x)}</p></div><small>Dia ${d|0}<br>${esc(String(h))}</small></div>`).join('')}</div>`:'<p>Nada por aqui ainda. O que aparecer na tela fica guardado nesta lista.</p>'}`}
// tela baixa: um recado por vez. Tela alta: a fala desce para baixo do cartaz
const telaBaixa=()=>$('#hud').offsetHeight<560;
function arrumaRec(){const c=$('#cartaz'),f=$('#fala');if(f.hidden){if(f.style.top)f.style.top='';return}if(c.hidden){if(f.style.top)f.style.top='';return}const h=$('#hud').getBoundingClientRect(),k=h.height/$('#hud').offsetHeight||1,t=Math.round((c.getBoundingClientRect().bottom-h.top)/k+8)+'px';if(f.style.top!==t){f.style.top=t;f.style.bottom='auto'}}
$('#bmsg').innerHTML='<img src="arte-ui/h_msg.webp" alt="">';

// ---------- chamar os aliados: tecla B no computador, botão de ação no celular
const RAIO_CH=34,negaChama=()=>!S.pac?'Você não tem pacto com nenhum povo':FN?'Eles não entram na Fenda':C?C.ali?'Eles já estão lutando ao seu lado':'Eles vêm sozinhos no Cerco':E.some(e=>e.soc!==undefined&&!e.fora)?'Eles já estão com você':!E.some(o=>hostilS(o)&&distE(o,J)<RAIO_CH)?'Nenhum inimigo por perto: eles vêm quando há luta':agoraG()<socC?`Eles descansam: chame de novo ${minG(socC-agoraG())}`:'';
function chamaAliados(){if(J.morto)return;if(!$('#binc').hidden&&!$('#bcerco').hidden)return $('#binc').click();const q=negaChama();if(q)return avisa(q,1);souC()?paraH({so:1}):socorre(J,1)}
