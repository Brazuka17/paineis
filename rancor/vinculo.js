// Vínculo: em grupo, quem está muito abaixo luta quase com a força do mais forte e sobe mais depressa. O nível ganho é de verdade; a força emprestada fica na sala.
const VIN_MIN=3,forcaV=(nv,alvo)=>alvo-nv<VIN_MIN?0:Math.max(nv+1,alvo-Math.max(1,Math.round((alvo-nv)*.12)));
// quanto o XP rende a mais: até 6 vezes com 35 níveis de diferença, e volta a 1 quando os dois se encontram
const multV=(nv,alvo)=>alvo-nv<VIN_MIN?1:1+Math.min(5,(alvo-nv)/7);
const alvoV=()=>CO?outros().reduce((m,o)=>Math.max(m,o.nv||0),0):0;
let vinT=0;
function vigiaVin(dt){if((vinT-=dt)>0)return;vinT=1;const a=alvoV(),n=a?forcaV(S.nv,a):0;if(n===(S.vi||0)){S.va=n?a:0;return}const v=S.vi||0,m=vidaMax(S),va=S.va||0;S.vi=n;S.va=n?a:0;S.hp=Math.max(1,Math.min(vidaMax(S),S.hp*vidaMax(S)/m));ultH='';if(n&&!v)cartaz('Vínculo do grupo',`Você luta com a força do nível ${n}, e o XP rende ${multV(S.nv,a).toFixed(1).replace('.',',')} vezes mais até alcançar o grupo.`);else if(!n&&v&&a&&va-S.nv<VIN_MIN)cartaz('Você alcançou o grupo','O Vínculo se desfez: agora a força é toda sua.','/vitoria')}
// XP de cada ganho com o Vínculo: nunca mais que um nível e meio de uma vez, para não pular a subida inteira num golpe
const xpV=n=>S.vi?Math.min(n*multV(S.nv,S.va),Math.max(n,1.5*xpPara(S.nv))):n;
