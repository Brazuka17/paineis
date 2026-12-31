// Teclas do computador: todo botão tem uma tecla com o selo à vista. No jogo o mouse está preso na câmera e não clica em nada.
// `toque` acompanha a mão: mexeu mouse ou teclado, vira computador; tocou na tela, vira celular (notebook com tela de toque)
const modoRato=()=>{document.body.classList.toggle('pc',!toque);$('#hud').classList.toggle('rato',!toque)};
function mudaModo(t){if(t===toque)return;toque=t;modoRato();document.documentElement.style.removeProperty('--z');tamanho();ultH='';misT=0;$('#gira').hidden=true;if(rodando){ajustaBts();numeraP()}}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')mudaModo(true);else if(e.pointerType==='mouse')mudaModo(false)},true);
let ratoN=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&toque&&++ratoN>4){ratoN=0;mudaModo(false)}},true);
addEventListener('keydown',e=>{if(toque&&e.isTrusted&&/^(Key|Digit|Space|Arrow|Shift|Tab|Escape)/.test(e.code)&&!/TEXTAREA|INPUT/.test(e.target.tagName))mudaModo(false)},true);
// painel aberto: 1 a 9 nos botões de ação que estão à vista
let numT=0;function botoesP(){const p=$('#painel');if(p.hidden)return[];const o=$('#como')||p;return[...o.querySelectorAll('button.bt')].filter(b=>{if(b.disabled||b.classList.contains('nao'))return false;const r=b.getBoundingClientRect();if(r.width<8||r.top<0||r.bottom>innerHeight+2)return false;const c=b.closest('.cor')?.getBoundingClientRect();return!c||r.top>=c.top-4&&r.bottom<=c.bottom+4}).slice(0,9)}
function numeraP(){for(const b of document.querySelectorAll('#painel [data-n]'))b.removeAttribute('data-n');if(!toque)botoesP().forEach((b,i)=>b.dataset.n=i+1)}
const pedeNum=()=>{if(!numT)numT=requestAnimationFrame(()=>{numT=0;numeraP()})};
new MutationObserver(pedeNum).observe($('#painel'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','disabled']});
$('#painel').addEventListener('scroll',pedeNum,true);addEventListener('resize',pedeNum);
// devolve true quando a tecla era de um botão
function teclaP(e){const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(!m||e.repeat||performance.now()-(P.t0||0)<350)return false;const b=botoesP()[m[1]-1];if(!b)return false;e.preventDefault();b.click();return true}
function teclaFala(c){if($('#fala').hidden)return false;const l=[...$('#fala').querySelectorAll('[data-h]')],m=/^(?:Digit|Numpad)([12])$/.exec(c),b=c==='Enter'||c==='NumpadEnter'?l[l.length-1]:c==='KeyO'?l.length>1&&l[0]:l.length>1&&m&&l[m[1]-1];if(!b)return false;respFala(b.dataset.h);return true}
