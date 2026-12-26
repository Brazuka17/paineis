// Desafios especiais: o Cerco do Cangaço (e o Cerco Sem Fim). Os palácios e o final ficam mais abaixo.
// Cordéis: escolha uma ajuda entre uma luta e outra. Valem até o fim do desafio
const CORDEIS={
  sol:{n:'Peleja do Sol',cor:'#ffb03a',txt:'Seu time bate 20% mais forte até o fim.',v:b=>{b.dano*=1.2}},
  couro:{n:'Gibão de Couro',cor:'#c88a5a',txt:'Seu time recebe 20% menos dano até o fim.',v:b=>{b.rec*=.8}},
  pressa:{n:'O Relógio Adiantado',cor:'#b48aff',txt:'O Despertar começa cada luta com 2 pontos de carga a mais.',pode:b=>b.carga<4&&S.time.some(temDesp),v:b=>{b.carga+=2}},
  sorte:{n:'A Moça da Sorte',cor:'#ff8ac0',txt:'Cada luta começa com 2 de Inspiração a mais.',pode:b=>b.insp<2,v:b=>{b.insp+=2}},
  reza:{n:'Reza Forte',cor:'#7fd05a',txt:'Todos de pé recuperam metade da vida agora.',pode:()=>S.time.some(c=>c.hp>0&&c.hp<vidaMax(c)*.9),v:()=>{for(const c of S.time)if(c.hp>0)c.hp=Math.min(vidaMax(c),c.hp+Math.ceil(vidaMax(c)/2))}},
  volta:{n:'O Bode Que Voltou',cor:'#6cc4ff',txt:'Quem caiu levanta com metade da vida.',pode:()=>S.time.some(c=>c.hp<=0),v:()=>{for(const c of S.time)if(c.hp<=0)c.hp=Math.ceil(vidaMax(c)/2)}},
  feira:{n:'Dia de Feira',cor:'#ffd23a',txt:'Você ganha 3 Garapas e 1 Rapadura.',v:()=>{S.itens.garapa=Math.min(99,S.itens.garapa+3);S.itens.rapadura=Math.min(99,S.itens.rapadura+1)}}
};
// gravura de capa, no jeito da xilogravura
const GRAVURA={sol:'<circle cx="50" cy="50" r="20"/><g stroke-width="7">'+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return`<path d="M${50+Math.cos(a)*27} ${50+Math.sin(a)*27}L${50+Math.cos(a)*40} ${50+Math.sin(a)*40}"/>`}).join('')+'</g>',couro:'<path d="M28 18h14l8 10 8-10h14l12 18-12 10v38H28V46L16 36z"/><path d="M50 34v44M38 56h8M54 56h8" stroke="var(--k)" stroke-width="4"/>',pressa:'<circle cx="50" cy="52" r="30"/><path d="M50 32v22l14 9" stroke="var(--k)" stroke-width="6" fill="none"/><path d="M42 12h16v8H42z"/>',sorte:'<path d="M50 14l9 25 27 1-21 16 7 26-22-15-22 15 7-26-21-16 27-1z"/>',reza:'<path d="M50 84C20 62 14 44 24 30c9-12 22-7 26 4 4-11 17-16 26-4 10 14 4 32-26 54z"/>',volta:'<path d="M22 34c8-14 20-10 22 2h12c2-12 14-16 22-2-6-2-12 2-12 8v18L50 84 34 60V42c0-6-6-10-12-8z"/><circle cx="43" cy="50" r="4" fill="var(--k)"/><circle cx="57" cy="50" r="4" fill="var(--k)"/>',feira:'<path d="M20 44h60l-8 38H28z"/><path d="M32 44c0-26 36-26 36 0" fill="none" stroke-width="7"/><path d="M38 54v18M50 54v18M62 54v18" stroke="var(--k)" stroke-width="5"/>'};
async function escolheCordel(b,titulo){const op=Object.keys(CORDEIS).filter(k=>!CORDEIS[k].pode||CORDEIS[k].pode(b)).sort(()=>Math.random()-.5).slice(0,3);som('melhora');
  const v=await pergunta(cabec(titulo)+`<div class="corpo"><p>Escolha um cordel. Seu time não descansa entre as lutas.</p><div class="estado">${S.time.map(c=>`<span>${img(c.id)}<span class="vida"><i class="${c.hp/vidaMax(c)<.25?'p':c.hp/vidaMax(c)<.5?'m':''}" style="width:${c.hp/vidaMax(c)*100}%"></i></span></span>`).join('')}</div><div class="cordeis">${op.map(k=>`<button data-v="${k}" class="cordel" style="--k:${CORDEIS[k].cor}"><svg viewBox="0 0 100 100" fill="#1b1026" stroke="#1b1026" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${GRAVURA[k]}</svg><b>${CORDEIS[k].n}</b><span>${CORDEIS[k].txt}</span></button>`).join('')}</div></div>`);
  CORDEIS[v].v(b);b.lidos.push(v);som('inspira');salva();fecha()}
const semBenca=()=>({dano:1,rec:1,carga:0,insp:0,lidos:[]});
// várias lutas seguidas, sem cura entre elas
async function maratona(lutas,titulo,op={}){const b=semBenca();for(let i=0;i<lutas.length;i++){if(i)await escolheCordel(b,`${titulo}: ${i} de ${lutas.length}`);
    const l=lutas[i];if(l.fala)await fala(...l.fala);const fim=await lutar({esperto:1,bioma:MP.noite,seq:i<lutas.length-1,cordel:b,...op,...l});if(fim!=='venceu')return false}return true}
const nivelMeu=()=>Math.max(...S.time.map(c=>c.lv));
// adversário de desafio: mais vida que o normal
const reforca=(c,x)=>{c.sb=x;c.hp=vidaMax(c);return c};
async function cerco(g){
  if(S.f.cerco)return cercoSemFim(g);
  await fala('Zé Estrelado: Alto lá! Daqui para cima é acampamento do cangaço.','Zé Estrelado: Quem quer falar com o capitão enfrenta o Cerco: cinco lutas seguidas, sem descanso.','Zé Estrelado: Mas a gente é justo. Entre uma e outra, você escolhe um cordel, e ele vira força.');
  const v=await pergunta(cabec('Cerco do Cangaço')+`<div class="corpo"><p><b>5 lutas seguidas, sem cura entre elas.</b> Entre uma e outra, você escolhe 1 de 3 cordéis. Se o time cair, o Cerco recomeça do zero, mas o XP fica.</p><p>Seu time: ${S.time.map(c=>`${BICHOS[c.id].n} nv ${c.lv}`).join(', ')}.</p><p class="nota">Recomendado: nível 52 ou mais, com Garapa e Rapadura na mochila.</p><div class="esc"><button class="bt" data-v="s">Começar o Cerco</button><button class="bt s" data-v="d">Mudar o time</button><button class="bt s" data-v="n">Agora não</button></div></div>`);fecha();
  if(v==='d'){await organiza();return cerco(g)}if(v!=='s')return;
  const n=Math.max(51,nivelMeu()-2),t=(...q)=>q.map(([i,d])=>reforca(comPedra(novo(formaNoNivel(i,n+d),n+d),MP),1.5));for(const c of S.time)c.hp=vidaMax(c);
  const ok=await maratona([{foes:t(['bodim',-1],['calanguim',-1]),tam:2,nome:'Vigia do Cerco'},{foes:t(['mandacarim',0],['mandacarim',0]),tam:2,nome:'Dupla do Espinho'},{foes:t(['mulabrasa',1]),tam:1,nome:'Cavaleiro da Noite'},{foes:t(['calanguim',1],['bodim',1],['cupinzim',1]),tam:2,nome:'Volante Perdida'},{foes:t(['guaralume',2],['murucuta',2],['bodim',2]),tam:2,nome:'Zé Estrelado',fala:['Zé Estrelado: Quatro! Faz ano que ninguém chega aqui. Pois a última é comigo.']}],'Cerco do Cangaço',{forca:2.2});
  if(!ok)return fala('Zé Estrelado: Caiu, mas caiu bonito. Descanse e volte. O Cerco não vai a lugar nenhum.');
  S.f.cerco=1;const k=S.time.map(c=>BICHOS[c.id].t).find(q=>PEDRAS[q])||'fogo';S.pd[k+3]=Math.min(99,(S.pd[k+3]||0)+1);S.din=Math.min(99999,S.din+800);for(const c of S.time)c.hp=vidaMax(c);salva();som('item');
  await pergunta(cabec('Cerco vencido!')+`<div class="corpo"><div class="fest">${imgP(k,3,'gira')}<p><b>${nomePedra(k,3)}</b> e <b>${brl(800)}</b></p></div><p>O time todo descansou. O caminho até o capitão está livre.</p><p>E o <b>Cerco Sem Fim</b> foi aberto: fale de novo com o Zé Estrelado e veja até onde você aguenta.</p><div class="esc"><button class="bt" data-v="k">Continuar</button></div></div>`);fecha()}
// ondas cada vez mais fortes, até o time cair. O recorde fica guardado
async function cercoSemFim(){
  const v=await pergunta(cabec('Cerco Sem Fim')+`<div class="corpo"><p>Ondas cada vez mais fortes, sem cura entre elas. A cada onda, um cordel. A cada 5 ondas, um prêmio, e na 5ª, na 10ª, na 15ª... vem coisa grande.</p><div class="fest"><p>Seu recorde: <b>${S.rec?`${S.rec} onda${S.rec>1?'s':''}`:'nenhum ainda'}</b></p></div><div class="esc"><button class="bt" data-v="s">Entrar</button><button class="bt s" data-v="d">Mudar o time</button><button class="bt s" data-v="n">Agora não</button></div></div>`);fecha();
  if(v==='d'){await organiza();return cercoSemFim()}if(v!=='s')return;for(const c of S.time)c.hp=vidaMax(c);
  const b=semBenca(),base=nivelMeu()-6;let o=0;for(;;){const n=Math.min(NIVEL_MAX+20,Math.max(5,base+Math.floor(o*1.2))),gr=o%5===4,cf=Object.values(MAPAS).map(m=>m.gente.find(q=>q.id===m.chefe)).filter(q=>q&&!q.duo&&S.f[q.id]);
    const ch=gr&&cf.length?sorteia(cf):null,foes=ch?[reforca(novo(ch.bicho,n),.45)]:Array.from({length:o<3?1+o%2:o<9?2:3},()=>novo(formaNoNivel(sorteia(BASES),n),n));if(o>5&&!ch&&ehFinal(foes[0].id))foes[0].pd=1;for(const c of foes)c.hp=vidaMax(c);
    const fim=await lutar({foes,tam:foes.length>1?2:1,nome:`Onda ${o+1}`,esperto:.9,bioma:'cangaco',seq:1,cordel:b});if(fim!=='venceu')break;o++;const nv=o>S.rec;if(nv)S.rec=o;
    if(o%5===0){const t=sorteia(Object.keys(PEDRAS)),q=o>=15?3:o>=10?2:1;S.pd[t+q]=Math.min(99,(S.pd[t+q]||0)+1);S.din=Math.min(99999,S.din+o*60);som('item');await pergunta(cabec(`Onda ${o}!`)+`<div class="corpo"><div class="fest">${imgP(t,q,'gira')}<p><b>${nomePedra(t,q)}</b> e <b>${brl(o*60)}</b></p></div><div class="esc"><button class="bt" data-v="k">Continuar</button></div></div>`)}
    salva();await escolheCordel(b,`Onda ${o} vencida${nv?', recorde!':''}`)}
  for(const c of S.time)c.hp=vidaMax(c);salva();await fala(`Zé Estrelado: Você segurou ${o} onda${o===1?'':'s'}.${o&&o===S.rec?' É o seu recorde! Isso vira cordel.':` Seu recorde é ${S.rec}.`}`)}
const MODOS={};

/* ---------- Brasília: os três palácios ---------- */
const lutaPalacio=async(g,texto,op)=>{const v=await pergunta(cabec(texto.t)+`<div class="corpo">${texto.c}<div class="esc"><button class="bt" data-v="s">Aceitar a prova</button><button class="bt s" data-v="d">Mudar o time</button><button class="bt s" data-v="n">Agora não</button></div></div>`);fecha();if(v==='d'){await organiza();return lutaPalacio(g,texto,op)}return v==='s'};
async function venceuPalacio(g,falas){const novo=!S.f[g.id];S.f[g.id]=1;if(novo){S.din=Math.min(99999,S.din+900);for(const c of S.time)c.hp=vidaMax(c)}salva();await fala(...falas);const n=['espelho','regra','carimbo'].filter(q=>S.f[q]).length;if(novo)await fala(n<3?`Palácio vencido! Falta${n===2?'':'m'} ${3-n}. O time todo descansou.`:'Os três palácios caíram. Lá no norte, a fita vermelha se solta sozinha.')}
// 1. Injustiças: a luta é contra o seu próprio time, com as mesmas pedras
MODOS.injusticas=async g=>{await fala(S.f[g.id]?'Juiz Espelho: De novo? O réu gostou de ser acusado.':'Juiz Espelho: Silêncio no tribunal! O réu entrou. O réu é você.',...(S.f[g.id]?[]:['Juiz Espelho: Aqui, quem acusa você é você mesmo. Mesmos monstros, mesmas pedras. Justo? Claro que não. Leia a placa.']));
  if(!await lutaPalacio(g,{t:'Palácio das Injustiças',c:`<p>Você enfrenta uma <b>cópia do seu próprio time</b>, com os mesmos golpes e as mesmas pedras.</p><div class="espelhos">${S.time.map(c=>img(c.id)).join('')}<b>×</b>${S.time.map(c=>img(c.id,'inv')).join('')}</div><p class="nota">A cópia não tem os seus itens lendários, e só isso já ajuda. Pense em quem ganha do seu melhor monstro.</p>`}))return;
  for(const c of S.time)c.hp=vidaMax(c);const foes=S.time.map(c=>{const k={...c,g:[...c.g],u:rola(2e9)};return reforca(k,1.45)});
  if(await lutar({foes,tam:Math.min(2,foes.length),nome:'O Reflexo',esperto:.8,forca:2.2,bioma:'plenario'})==='venceu')await venceuPalacio(g,['O espelho racha de cima a baixo.','Juiz Espelho: O réu venceu a si mesmo. Isso não está em lei nenhuma... Absolvido!'])};
// 2. Regras: nos dados de 20, quanto menor, melhor
MODOS.regras=async g=>{await fala(S.f[g.id]?'Dona Regra: A regra mudou enquanto você piscava. Quer ver?':'Dona Regra: Boa tarde. A regra de hoje é a de ontem, ao contrário.',...(S.f[g.id]?[]:['Dona Regra: Aqui, tirar 1 no dado é a glória, e tirar 20 é a vergonha. Reclamações só por escrito, em três vias.']));
  if(!await lutaPalacio(g,{t:'Palácio das Regras',c:`<p>Nesta luta, <b>o dado de 20 vale ao contrário</b>: quanto <b>menor</b>, melhor.</p><div class="espelhos">${dAtq(1)}<b>= crítico</b>${dAtq(20)}<b>= tropeço</b></div><p>A conta aparece na tela como <b>21 − dado</b>. Os dados de dano continuam normais. Vale para os dois lados.</p>`}))return;
  for(const c of S.time)c.hp=vidaMax(c);const n=Math.max(58,nivelMeu()+1);
  if(await lutar({foes:['murucuta','tamanduque','ariranim','chimarrim'].map(i=>reforca(Object.assign(novo(formaNoNivel(i,n),n),{pd:2}),1.6)),tam:2,nome:'Dona Regra',esperto:1,bioma:'plenario',inverte:1,forca:2.4})==='venceu')await venceuPalacio(g,['Dona Regra: Vou precisar de um carimbo, duas testemunhas e um copo de água.','Dona Regra: ...Está bem. Regra é regra. Você passou, e desta vez não vai ser ao contrário.'])};
// 3. Ações: a sombra de cada chefe enganado, uma atrás da outra
MODOS.acoes=async g=>{const ch=['clareira','amazonia','pantanal','cerrado','atlantica','pampa'].map(k=>MAPAS[k].gente.find(q=>q.id===MAPAS[k].chefe));await fala(S.f[g.id]?'Doutor Carimbo: Quer abrir o arquivo de novo? Tenho cópia autenticada.':'Doutor Carimbo: Seis chefes assinaram papel sem ler. A sombra de cada um ficou presa aqui, no arquivo.',...(S.f[g.id]?[]:['Doutor Carimbo: Quer soltar? Então vença as seis, uma atrás da outra. Eu só carimbo.']));
  if(!await lutaPalacio(g,{t:'Palácio das Ações',c:`<p><b>6 lutas seguidas</b>, um contra um, contra a sombra de cada chefe que foi enganado. Elas têm bem menos vida que os chefes de verdade.</p><div class="espelhos">${ch.map(q=>img(q.bicho)).join('')}</div><p>Sem cura entre as lutas, mas você escolhe um <b>cordel</b> depois de cada vitória. Vencer liberta os seis.</p>`}))return;
  for(const c of S.time)c.hp=vidaMax(c);const n=Math.max(56,nivelMeu());
  if(await maratona(ch.map(q=>{const c=reforca(novo(q.bicho,n),.45);return{foes:[c],g:null,tam:1,nome:`Sombra: ${BICHOS[q.bicho].cur||q.n}`}}),'Palácio das Ações',{bioma:'plenario',forca:2}))await venceuPalacio(g,['Seis folhas de papel pegam fogo ao mesmo tempo. As sombras viram gente, viram bicho, viram vento.','Fullnay: Avisa que a gente não assina mais nada sem ler.','Doutor Carimbo: Perdi o emprego. Sabe que eu me sinto até mais leve?'])};

/* ---------- o final ---------- */
// história em quadros: desenho em cima, texto embaixo, um toque passa
async function quadros(lista){const d=document.createElement('div');d.id='historia3';d.innerHTML='<canvas></canvas><p></p>';$('#app').append(d);const c=d.querySelector('canvas'),t=d.querySelector('p');
  try{for(const q of lista){t.innerHTML=q.t+'<small>Toque para continuar</small>';const r=c.getBoundingClientRect(),e=Math.min(1.6,devicePixelRatio||1);c.width=Math.round(r.width*e)||400;c.height=Math.round(r.height*e)||500;let fim=false,t0=performance.now(),arte={};if(q.carrega)arte=await q.carrega();if(q.som)som(q.som);
      await new Promise(ok=>{const passo=()=>{if(fim)return;const m=performance.now()-t0;q.d(c,Math.min(1,m/(q.ms||3200)),{t0:m,...arte});requestAnimationFrame(passo)};d.onclick=()=>{if(performance.now()-t0<350)return;fim=true;som('toque');ok()};passo()})}}finally{d.remove()}}
const VERDE={antes:[.85,.8,.75,.8,.8,.75]};
const mapaVerde=(t,de,para,s2='flauta')=>({t,som:s2,ms:3600,d:(c,k,o)=>CENAS.mapa(c,k,{...o,de:Array(6).fill(de),para:Array(6).fill(para)})});
// desenho livre com o mesmo pincel das cenas
const cenaLivre=(t,f,op={})=>({t,ms:4200,...op,d:(c,k,o)=>{const G=c.getContext('2d'),D=CENAS.pincel(G,c.width,c.height,o.t0);D.hw=c.width/2/(c.height/500);G.save();f(D,k,o);G.restore()}});
const ceuD=(D,...cs)=>{const q=D.g.createLinearGradient(0,0,0,500);cs.forEach((k,i)=>q.addColorStop(i/(cs.length-1),k));D.g.fillStyle=q;D.g.fillRect(-D.hw-10,-10,D.hw*2+20,520)};
const figura=(D,im,x,y,h,o={})=>{if(!im)return;const w=h*im.width/im.height;D.com(x,y,()=>D.g.drawImage(im,-w/2,-h,w,h),o)};
const imagem=u=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
MODOS.final=async g=>{
  const v=await pergunta(cabec('O último acordo')+`<div class="corpo"><div class="fest">${img('acordao','grande')}<p><b>Acordão</b></p></div><p>As duas feras viraram uma só. <b>São dois atos, sem voltar para a vila no meio.</b></p><p>Escolha bem os <b>dois primeiros</b> do time: são eles que vão até o fim.</p>${cartaoDupla()}<div class="esc"><button class="bt" data-v="s">É agora</button><button class="bt s" data-v="d">Mudar a dupla</button><button class="bt s" data-v="n">Ainda não</button></div></div>`);fecha();
  if(v==='d'){await organiza();return MODOS.final(g)}if(v!=='s')return;
  if(S.time.length<2)return fala('Você precisa de pelo menos dois monstros no time.');
  await quadros([mapaVerde('Você olha para trás. O caminho por onde passou está verde de novo.',.12,.55)]);
  for(const c of S.time)c.hp=vidaMax(c);const n=Math.max(61,nivelMeu()),ch=novo('acordao',n);
  await fala('Os papéis se fecham. Oito braços, uma espada, dois olhos que não olham para o mesmo lado.','Acordão: NÓS... CONCORDAMOS... EM TUDO!');
  if(await lutar({foes:[ch],tam:2,nome:null,esperto:1,bioma:'plenario',ate:.5,forca:1.4,seq:1,g:null,item:null})!=='venceu')return fala('O Acordão espalha papel para todo lado. Respire, treine e volte. Ele não sai do palácio.');
  const[a,b]=S.time.filter(c=>c.hp>0).concat(S.time.filter(c=>c.hp<=0));const A=BICHOS[a.id].n,B_=BICHOS[b.id].n,F=nomeFusao(A,B_);
  const arte=async()=>{const[x,y,z,h,...am]=await Promise.all([retratoDe(a.id),retratoDe(b.id),retratoDe('acordao'),imagem(retrato(S.eq)),...['mapingor','boiuna','minhocao','barao','cuca','teiniagua','lampiao','mariabonita'].map(retratoDe)]);return{x,y,z,h,am}};
  await quadros([
    cenaLivre('O Acordão cresce até a sombra dele cobrir a cidade. Um golpe só, e os seus dois companheiros caem de joelhos.',(D,k,o)=>{ceuD(D,'#1a0c2e','#5a1a4a','#c8483a');const s=.5+.5*Math.min(1,k*1.6);figura(D,o.z,0,470,430*s);D.clar(Math.max(0,.9-Math.abs(k-.62)*9));figura(D,o.x,-D.hw*.42,480,110,{r:k>.62?-.5:0});figura(D,o.y,D.hw*.42,480,110,{r:k>.62?.5:0})},{carrega:arte,som:'chefao'}),
    cenaLivre(`Então vem um som de longe. É o tambor da aldeia. Depois o berrante, a sanfona, a cantiga. Todo mundo que você ajudou está na porta do palácio.`,(D,k,o)=>{ceuD(D,'#2a1a5a','#c0507a','#ffb05a');o.am.forEach((m,i)=>{const q=Math.max(0,Math.min(1,k*3-i*.22));const f=i<4?0:1,x=((i%4)+.5+(f?0:.0))/4*2-1;figura(D,m,x*D.hw*.98,(f?418:326)+(1-q)*160,Math.min(f?142:128,D.hw*.76*(m?m.height/m.width:1)))});figura(D,o.h,0,490,150);for(let i=0;i<14;i++)D.estrela(Math.sin(i*7)*D.hw,460-((k*300+i*37)%460),7,'#ffe27a')},{carrega:arte,som:'flauta'}),
    cenaLivre(`${A} olha para ${B_}. ${B_} olha para ${A}. Eles já lutaram lado a lado tantas vezes que nem precisam combinar.`,(D,k,o)=>{ceuD(D,'#0c0a2a','#2a2a6a','#6a4ab0');D.luz(0,320,120+240*k,'#fff2b0',.9);const d=D.hw*.62*(1-k*.55);figura(D,o.x,-d,440,190);figura(D,o.y,d,440,190,{sx:-1});for(let i=0;i<18;i++){const z=i/18*6.28+k*5,r=30+170*((k*2+i/18)%1);D.estrela(Math.cos(z)*r,320+Math.sin(z)*r*.7,8,'#ffe27a')}},{carrega:arte,som:'carga'})]);
  await fala(`Você entende o que eles querem fazer. A FUSÃO despertou!`);
  a.hp=vidaMax(a);b.hp=vidaMax(b);const i0=S.time.indexOf(a);S.time.splice(i0,1);S.time.splice(S.time.indexOf(b),1);S.time.unshift(a,b);
  const c3=reforca(novo('acordao',n),.72);
  if(await lutar({foes:[c3],tam:2,nome:null,esperto:1,bioma:'cidade',fundido:1,forca:1.6,seq:1,tema:'fusao'})!=='venceu')return fala(`${F} se desfaz em luz. Mas agora você sabe que dá. Tente de novo.`);
  S.f.acordao=1;for(const c of S.time)c.hp=vidaMax(c);salva();await encerra(F,arte)};
// créditos e o gancho do segundo jogo
async function encerra(F,arte){musica('titulo');
  const pegos=Object.keys(S.tem).filter(k=>BICHOS[k]&&!BICHOS[k].chefe),bs=await Promise.all(S.time.map(c=>retratoDe(c.id))),nv=await Promise.all([imagem(retrato(S.eq))]);
  const vil=async()=>({z:await retratoDe('calamar'),y:await retratoDe('espadarte'),h:nv[0]});
  await quadros([
    cenaLivre(`O último papel rasga. O Acordão se desfaz em duas feras pequenas e assustadas, que saem correndo para o mar.`,(D,k,o)=>{ceuD(D,'#ffb05a','#ffe0a0','#fff6d8');D.g.fillStyle='#3a78c8';D.g.fillRect(-D.hw,400,D.hw*2,120);figura(D,o.z,mis2(-40,D.hw+80,k),430-Math.abs(Math.sin(k*30))*22,90);figura(D,o.y,mis2(-110,D.hw+10,k),440-Math.abs(Math.sin(k*30+1))*22,80);for(let i=0;i<26;i++){const y=((i*53+k*420)%560)-30;D.com(Math.sin(i*5.1)*D.hw,y,()=>D.poli([[-12,-9],[11,-12],[13,8],[-10,12]],'#fff8e4',3),{r:i+k*6})}},{carrega:vil,som:'vitoria2'}),
    cenaLivre('Seu Cachaceiro e Seu Pistolinha vão plantar, com as próprias mãos, cada árvore que mandaram derrubar. São muitas. Um chora, o outro grita, e a muda cresce do mesmo jeito.',(D,k)=>{ceuD(D,'#68b0f4','#c8e8fc','#e8f8d8');D.g.fillStyle='#8a5a34';D.g.fillRect(-D.hw,380,D.hw*2,140);for(let i=0;i<9;i++){const x=(i/8-.5)*D.hw*1.8,h=Math.max(0,Math.min(1,k*2.2-i*.14));D.linha([[x,392],[x,392-90*h]],'#6b3d26',9);if(h>.2)for(let j=0;j<5;j++)D.folha(x+Math.cos(j*1.26)*22*h,392-90*h+Math.sin(j*1.26)*16*h,20*h,j*1.26,j%2?'#7fd05a':'#3aa050')}}),
    mapaVerde('E o Brasil fica verde. De cima a baixo, de um lado ao outro.',.55,1,'evolui'),
    cenaLivre('Na aldeia, a festa durou nove dias. A cerca virou lenha, e a lenha virou fogueira.',(D,k)=>{ceuD(D,'#0c0c34','#2c2468','#7a3a6a');for(let i=0;i<40;i++)D.estrela(Math.sin(i*9.7)*D.hw,(i*37)%300,2+i%4,'#fff0c0');D.g.fillStyle='#4a3a2c';D.g.fillRect(-D.hw,400,D.hw*2,110);D.luz(0,390,230,'#ffb050',.9);for(const s of[-46,46,0])D.chama(s,414,34,(s?110:170)*(1+.08*Math.sin(k*70+s)));bs.forEach((m,i)=>{const[x,y,h]=RODA[i],p=Math.abs(Math.sin(k*22+i))*14;figura(D,m,x*D.hw,y-p,h)});figura(D,nv[0],0,498,126)}),
    cenaLivre(`Você capturou <b>${pegos.length}</b> criaturas, venceu <b>${S.vit}</b> lutas e juntou <b>${S.time.length}</b> amigos que não trocaria por nada.`,(D,k,o)=>{ceuD(D,'#2a6a4a','#5ab86a','#d8f0a0');const n=Math.max(1,o.ps.length),w=D.hw*2;o.ps.forEach((m,i)=>{const col=i%5,lin=Math.floor(i/5),y=((lin*112-k*Math.max(0,Math.ceil(n/5)*112-430))+120);if(y>-20&&y<620)figura(D,m,(col+.5)/5*w-D.hw,y,86)})},{ms:Math.max(5000,pegos.length*330),carrega:async()=>({ps:await Promise.all(pegos.map(retratoDe))})}),
    cenaLivre(`<b>CURUMIM x MONSTROS</b><br>Uma história de ${nomeSalvo()||'Curumim'} e dos seus monstros.`,(D,k)=>{ceuD(D,'#ff8a2a','#ffd23a','#fff6c8');for(let i=0;i<20;i++)D.com(0,250,()=>D.poli([[60,-8],[D.hw*2.4,-32],[D.hw*2.4,32],[60,8]],i%2?'#ffb02e':'#fff2a8',0),{r:i/20*6.283+k,a:.7});const s=Math.min(1,k*4);figura(D,nv[0],0,430,300*s)}),
    // depois dos créditos
    cenaLivre('...<br>Três semanas depois. Na praia, a maré traz uma caixa de madeira. Ela tem selos de lugares que você nunca viu.',(D,k)=>{ceuD(D,'#1c2c5a','#4a6a9a','#c8a888');D.g.fillStyle='#24508c';D.g.fillRect(-D.hw,300,D.hw*2,130);for(let i=0;i<5;i++)D.linha(Array.from({length:12},(_,j)=>[(j/11-.5)*D.hw*2.2,320+i*22+Math.sin(j+k*12+i)*5]),'#8fdcf8',3);D.g.fillStyle='#e8d0a0';D.g.fillRect(-D.hw,425,D.hw*2,90);const y=mis2(330,430,Math.min(1,k*1.6));D.com(0,y,()=>{D.poli([[-70,-90],[70,-90],[70,20],[-70,20]],'#a8693c',7);D.linha([[-70,-55],[70,-55]],'#6b3d26',5);D.linha([[-70,-15],[70,-15]],'#6b3d26',5);[['#e8483a',-44,-72],['#3a8ae0',-6,-70],['#ffd23a',36,-74],['#4fb85c',-34,-34],['#b48aff',20,-36],['#ff8ac0',46,-2]].forEach(([c,x,z],i)=>D.com(x,z,()=>D.poli([[-13,-9],[13,-9],[13,9],[-13,9]],c,3),{r:(i%3-1)*.2}))},{r:Math.sin(k*9)*.06})},{som:'cena_agua'}),
    cenaLivre('Dentro, um mapa. Não é o do Brasil. É o do mundo inteiro, e cinco pontos piscam em vermelho.',mapaMundo,{som:'perigo',ms:9000}),
    cenaLivre('E um bilhete: "O Acordão era só a filial. <b>O Consórcio</b> fica do outro lado do mar. Traga seus monstros. Os nossos já estão com fome."',(D,k)=>{ceuD(D,'#07060f','#1a1030','#07060f');const V=[[-.62,300,'yeti'],[.02,290,'serpente'],[.62,300,'esfinge'],[-.36,446,'raposa'],[.4,446,'canguru']];D.luz(0,300,300,'#5a3a9a',.55);V.forEach(([x,y,q],i)=>{const a=Math.max(0,Math.min(1,k*3-i*.35));if(!a)return;D.com(x*D.hw,y,()=>sombraMundo(D,q,i<3?'#33245e':'#4a357e'),{a,s:Math.min(1.1,D.hw/195)})})},{som:'chefao'}),
    cenaLivre('Curumim olha para o mar. Os monstros olham para o Curumim.<br><b>CURUMIM x O MUNDO</b><br>Em breve.',(D,k)=>{ceuD(D,'#ff7a5a','#ffb05a','#ffe8b0');D.bola(0,300,96,'#fff2b0');D.g.fillStyle='#2a5a9a';D.g.fillRect(-D.hw,310,D.hw*2,200);for(let i=0;i<7;i++)D.linha([[-60+i*4+Math.sin(k*9+i)*20,326+i*16],[60-i*4+Math.sin(k*9+i)*20,326+i*16]],'#ffe8b0',4);D.g.fillStyle='#c89a60';D.g.fillRect(-D.hw,440,D.hw*2,80);bs.forEach((m,i)=>{const[x,y,h]=RODA[i];figura(D,m,x*D.hw,y-4,h*.86)});figura(D,nv[0],0,490,116)},{som:'item',ms:5200})]);
  explora();await fala('A Fusão agora é sua para sempre: uma vez por luta, junte dois monstros por 3 turnos.','Uma sombra enorme passa pelo gramado, do lado esquerdo. Tem alguém importante esperando você.','E o Cerco Sem Fim continua lá na Caatinga, esperando um recorde.')}
const mis2=(a,b,t)=>a+(b-a)*t;
// mapa-múndi: sai do Brasil, visita os cinco lugares e abre no mundo todo
const MUNDO_COR={S:['#4fae62','#63bd70','#429a57'],N:['#e0a84a','#eab95e','#cf963c'],E:['#8f86dc','#a298e6','#7b71c8'],F:['#e58446','#ef9a5c','#d37238'],A:['#e2cb55','#ecd970','#cfb644'],O:['#3cb3a8','#55c4b8','#2f9d94']};
const PARADAS=[['BRA','Brasil',1150],['USA','Estados Unidos',1250],['GBR','Escócia',560],['EGY','Egito',900],['JPN','Japão',760],['AUS','Austrália',1000]];
let mundoP=null;
function mapaMundo(D,k,o){const g=D.g,t=o.t0||0,W=D.hw*2,lim=v=>Math.max(0,Math.min(1,v)),vai=v=>v*v*(3-2*v),mis=(a,b,q)=>a+(b-a)*q;
  mundoP||=(()=>{const por={};return{ps:MUNDI.map(([id,c,d],i)=>{const p=new Path2D(d);(por[c]||=new Path2D()).addPath(p);return{id,c,p,cor:MUNDO_COR[c][i%3]}}),por}})();
  // câmera: 900 ms no Brasil, depois 620 de viagem e 640 parado em cada lugar, e por fim abre
  const INI=1000,MOV=640,PARA=640,N=PARADAS.length,q=(t-INI)/(MOV+PARA),i=Math.max(0,Math.min(N-1,Math.floor(q)+1)),dentro=lim((q-(i-1))*(MOV+PARA)/MOV),abre=vai(lim((t-INI-(N-1)*(MOV+PARA))/1300));
  const pos=n=>[...PONTOS[PARADAS[n][0]],W/PARADAS[n][2]],A=pos(Math.max(0,i-1)),B=pos(i),e=i?vai(dentro):1,dist=Math.hypot(A[0]-B[0],A[1]-B[1]),tudo=W/2820;
  let cx=mis(A[0],B[0],e),cy=mis(A[1],B[1],e),s=Math.exp(mis(Math.log(A[2]),Math.log(B[2]),e))*(1-Math.sin(e*Math.PI)*(i?Math.min(.55,dist/3000):0));
  cx=mis(cx,1945,abre);cy=mis(cy,900,abre);s=Math.exp(mis(Math.log(s),Math.log(tudo),abre));const ox=0,oy=mis(240,215,abre),X=x=>ox+(x-cx)*s,Y=y=>oy+(y-cy)*s;
  ceuD(D,'#123a6e','#1f5f9e','#174a80');
  // linhas do mapa e ondinhas
  g.strokeStyle='#ffffff16';g.lineWidth=1.2;g.beginPath();for(let x=0;x<=3600;x+=300){g.moveTo(X(x),0);g.lineTo(X(x),500)}for(let y=-600;y<=2700;y+=300){g.moveTo(-D.hw,Y(y));g.lineTo(D.hw,Y(y))}g.stroke();
  for(let n=0;n<26;n++){const x=((n*137.5+t*.004*(1+n%3))%(W+40))-D.hw-20,y=(n*83)%490;D.linha([[x-7,y],[x-3.5,y-3],[x,y],[x+3.5,y-3],[x+7,y]],'#ffffff26',1.6)}
  g.save();g.translate(ox,oy);g.scale(s,s);g.translate(-cx,-cy);g.lineJoin=g.lineCap='round';
  // sombra, contorno grosso e países, como no mapa do Brasil
  g.save();g.translate(0,7/s);g.strokeStyle=g.fillStyle='#0c1f4466';g.lineWidth=9/s;for(const c in mundoP.por){g.stroke(mundoP.por[c]);g.fill(mundoP.por[c])}g.restore();
  g.strokeStyle='#1b1026';g.lineWidth=mis(8,4.6,abre)/s;for(const c in mundoP.por)g.stroke(mundoP.por[c]);
  g.lineWidth=mis(1.5,.6,abre)/s;for(const p of mundoP.ps){const n=PARADAS.findIndex(z=>z[0]===p.id),viu=n>0&&(i>n||i===n&&dentro>.75);g.fillStyle=p.id==='BRA'?'#1fa34d':viu?(Math.sin(t*.007+n)>0?'#ff5a5a':'#e23a4a'):p.cor;g.fill(p.p);g.strokeStyle='#1b102688';g.stroke(p.p)}
  g.restore();
  // caminho pontilhado saindo do Brasil, pontos e nomes
  const br=[X(PONTOS.BRA[0]),Y(PONTOS.BRA[1])],fonte=(tx,x,y,h)=>{g.font=`700 ${h}px Jogo, sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=h*.32;g.strokeStyle='#1b1026';const w=g.measureText(tx).width/2+4;x=Math.max(-D.hw+w,Math.min(D.hw-w,x));g.strokeText(tx,x,y);g.fillStyle='#fff6d8';g.fillText(tx,x,y)};
  for(let n=1;n<N;n++){const c=i>n?1:i===n?e:0;if(!c)continue;const a=[X(PONTOS[PARADAS[n][0]][0]),Y(PONTOS[PARADAS[n][0]][1])],m=[(a[0]+br[0])/2,Math.min(a[1],br[1])-Math.abs(a[0]-br[0])*.16-8],l=[];for(let j=0;j<=24*c;j++){const z=j/24;l.push([(1-z)**2*br[0]+2*z*(1-z)*m[0]+z*z*a[0],(1-z)**2*br[1]+2*z*(1-z)*m[1]+z*z*a[1]])}g.setLineDash([5,6]);D.linha(l,'#ffffffc0',2.4);g.setLineDash([])}
  for(let n=1;n<N;n++){const c=i>n?1:i===n?lim((dentro-.75)*4):0;if(!c)continue;const[a,b]=PONTOS[PARADAS[n][0]].map((v,j)=>j?Y(v):X(v)),z=mis(1,.62,abre);for(const f of[0,.5]){const p=(t/1300+n*.2+f)%1;D.anel(a,b,p*40*z,'#ff4a5a',5*(1-p)*z)}D.bola(a,b,8*z*c,'#ff4a5a',3);if(i===n||abre>.5)fonte(PARADAS[n][1],a,b+(abre>.5?(n===2?-11:21):34),mis(20,13,abre))}
  D.estrela(br[0],br[1],mis(17,10,abre),'#ffd23a',5,.45,0,4);if(i===0||abre>.5)fonte('Brasil',br[0],br[1]+mis(36,22,abre),mis(20,13,abre));
  // rosa dos ventos no canto do mapa aberto
  if(abre>0)D.com(0,408,()=>{D.bola(0,0,44,'#f8ecc8',5);D.anel(0,0,35,'#b0873a',2);D.estrela(0,0,30,'#8a6a3a',4,.3,Math.PI/4,2);D.estrela(0,0,39,'#e8483a',4,.26,0,3);D.bola(0,0,5,'#ffd23a',2.5);fonte('N',0,-47,13)},{a:abre,s:.6+.4*abre})}
// silhuetas dos monstros do segundo jogo
// lugares em volta do Curumim: x em meia tela, y do pé, altura
const RODA=[[-.7,446,112],[.7,446,112],[-.4,390,92],[.4,390,92],[-.72,360,84],[.72,360,84]];
function sombraMundo(D,q,c){const o=0,ol=(x,y,r=5)=>D.bola(x,y,r,'#ff4a5a');
  if(q==='yeti'){D.bola(0,-70,52,c,o,74);D.bola(0,-150,34,c);D.bola(-56,-80,20,c,o,52);D.bola(56,-80,20,c,o,52);for(const s of[-1,1])D.poli([[s*18,-176],[s*44,-206],[s*34,-160]],c,0);ol(-11,-152);ol(11,-152)}
  else if(q==='raposa'){for(let i=0;i<9;i++)D.com(0,-50,()=>D.bola(0,-86,15,c,o,54),{r:(i-4)*.3});D.bola(0,-44,32,c,o,44);D.bola(0,-98,27,c);for(const s of[-1,1])D.poli([[s*6,-116],[s*30,-146],[s*28,-100]],c,0);ol(-9,-98);ol(9,-98)}
  else if(q==='serpente'){D.linha([[-40,0],[-58,-60],[-10,-110],[34,-150],[10,-206]],c,40);D.bola(14,-214,34,c,o,24);D.linha([[40,0],[70,-40],[46,-70]],c,24);D.poli([[-4,-232],[14,-262],[30,-232]],c,0);ol(4,-216);ol(26,-216)}
  else if(q==='canguru'){D.bola(0,-58,36,c,o,58);D.bola(6,-136,22,c,o,26);for(const s of[-1,1])D.bola(6+s*11,-176,8,c,o,28);D.linha([[-30,-30],[-70,-14],[-92,-34]],c,18);D.bola(40,-92,20,c);D.bola(-22,-98,20,c);D.bola(4,-4,44,c,o,12);ol(0,-138);ol(14,-138)}
  else{D.poli([[-64,0],[-60,-70],[-20,-84],[30,-84],[66,-10],[66,0]],c,0);D.bola(-18,-118,28,c,o,32);D.poli([[-52,-84],[-46,-146],[-18,-160],[10,-146],[18,-84]],c,0);for(const s of[-1,1])D.com(20,-80,()=>D.bola(0,-46,14,c,o,54),{r:s*.4+.5});ol(-28,-120);ol(-8,-120)}}
