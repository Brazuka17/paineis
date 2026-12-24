// Tudo que se ajusta para balancear o jogo fica aqui: tipos, golpes, criaturas, itens.
const TIPOS={
  fogo:{n:'Fogo',c:'#e2502c',forte:['mata','assombro']},
  agua:{n:'Água',c:'#2c7fd1',forte:['fogo','terra']},
  mata:{n:'Mata',c:'#358f45',forte:['agua','terra']},
  terra:{n:'Terra',c:'#a4683a',forte:['fogo','vento']},
  vento:{n:'Vento',c:'#2f9aa6',forte:['mata','assombro']},
  assombro:{n:'Assombro',c:'#7650b5',forte:['agua','vento']},
  fera:{n:'Fera',c:'#77706a',forte:[]}
};
// 1.5 forte, 0.5 fraco, 1 normal
const efic=(golpe,alvo)=>TIPOS[golpe].forte.includes(alvo)?1.5:TIPOS[alvo].forte.includes(golpe)?.5:1;

// d: dados de dano [quantos, faces]; h: bônus/penalidade para acertar; c: condição se falhar na resistência; r: precisa recarregar (d6, 5 ou 6)
const GOLPES={
  mordida:{n:'Mordida',t:'fera',d:[1,8],h:1},
  fagulha:{n:'Fagulha',t:'fogo',d:[1,6],h:0,c:'queimando'},
  labareda:{n:'Labareda',t:'fogo',d:[2,8],h:-3},
  coivara:{n:'Coivara',t:'fogo',d:[3,8],h:0,r:1,c:'queimando'},
  jato:{n:"Jato d'Água",t:'agua',d:[1,8],h:0},
  remanso:{n:'Remanso',t:'agua',d:[1,6],h:0,c:'enredado'},
  pororoca:{n:'Pororoca',t:'agua',d:[3,8],h:0,r:1},
  cipoada:{n:'Cipoada',t:'mata',d:[1,8],h:0},
  cipo:{n:'Cipó-Laço',t:'mata',d:[1,6],h:0,c:'enredado'},
  seiva:{n:'Suga-Seiva',t:'mata',d:[3,6],h:0,r:1,suga:1},
  pedrada:{n:'Pedrada',t:'terra',d:[1,8],h:0},
  tremor:{n:'Tremor',t:'terra',d:[2,8],h:-3},
  soterrar:{n:'Soterrar',t:'terra',d:[3,8],h:0,r:1,c:'enredado'},
  rajada:{n:'Rajada',t:'vento',d:[1,8],h:0},
  rodopio:{n:'Rodopio',t:'vento',d:[1,6],h:0,c:'exposto'},
  vendaval:{n:'Vendaval',t:'vento',d:[3,8],h:0,r:1},
  susto:{n:'Susto',t:'assombro',d:[1,6],h:0,c:'exposto'},
  visagem:{n:'Visagem',t:'assombro',d:[2,8],h:-3},
  pesadelo:{n:'Pesadelo',t:'assombro',d:[3,8],h:0,r:1},
  casca:{n:'Casca Grossa',t:'fera',s:'casca',txt:'+4 nos dados de defesa por 2 rodadas'},
  cantiga:{n:'Cantiga',t:'fera',s:'cura',r:1,txt:'Cura 1d8 + nível, e metade no parceiro'},
  ginga:{n:'Ginga',t:'fera',s:'focado',txt:'Ataca com vantagem por 2 rodadas'}
};
// golpe final de cada elemento, aprendido no nível 13
Object.assign(GOLPES,{
  fogareu:{n:'Fogaréu',t:'fogo',d:[4,8],h:-1,r:1},tromba:{n:"Tromba-d'Água",t:'agua',d:[4,8],h:-1,r:1},sapopema:{n:'Sapopema',t:'mata',d:[4,8],h:-1,r:1},
  vocoroca:{n:'Voçoroca',t:'terra',d:[4,8],h:-1,r:1},furacao:{n:'Furacão',t:'vento',d:[4,8],h:-1,r:1},breu:{n:'Breu Total',t:'assombro',d:[4,8],h:-1,r:1}});
const FINAL={fogo:'fogareu',agua:'tromba',mata:'sapopema',terra:'vocoroca',vento:'furacao',assombro:'breu'};
// Treinos: um a cada nível par. No máximo 3 vezes cada dado.
const TREINOS={
  da:{n:'Dado de ataque maior',max:3,txt:q=>`Seus dados de dano ganham +2 faces (d${8+2*q} vira d${10+2*q})`},
  dd:{n:'Dado de defesa',max:3,txt:q=>`Soma 1d${[4,6,8][q]} ao esquivar e bloquear`},
  vi:{n:'Mais vida',max:99,txt:()=>'+5 de vida máxima'}
};
const NIVEL_MAX=20;
const COND={
  queimando:{n:'Queimando',c:'#e2502c',txt:'perde 1d4 + 1/3 do nível de vida por rodada'},
  enredado:{n:'Enredado',c:'#358f45',txt:'ataca e esquiva com desvantagem'},
  exposto:{n:'Exposto',c:'#b8860b',txt:'quem o ataca tem vantagem'},
  casca:{n:'Protegido',c:'#8a6a4a',txt:'+4 nos dados de defesa'},
  focado:{n:'Focado',c:'#2f9aa6',txt:'ataca com vantagem'},
  furia:{n:'Fúria',c:'#a01c3a',txt:'+1 dado de dano, −2 para se defender'}
};
// at: [ataque, defesa, agilidade, vigor, resistência]; g: [nível, golpe]; cd: dificuldade para encantar
const BICHOS={
  brasito:{n:'Brasito',t:'fogo',at:[3,1,3,2,2],cd:3,ev:['boitara',10],g:[[1,'fagulha'],[1,'mordida'],[4,'labareda'],[7,'ginga'],[10,'coivara']],x:'Filhote de cobra de fogo. Acende a crista quando fica curioso.'},
  boitara:{n:'Boitarã',t:'fogo',at:[5,2,4,4,3],cd:7,g:[[1,'fagulha'],[1,'mordida'],[4,'labareda'],[7,'ginga'],[10,'coivara']],x:'Guarda os campos contra quem bota fogo por maldade.'},
  botinho:{n:'Botinho',t:'agua',at:[2,2,2,3,3],cd:3,ev:['botarel',10],g:[[1,'jato'],[1,'mordida'],[4,'remanso'],[7,'cantiga'],[10,'pororoca']],x:'Achou um chapéu de palha no rio e nunca mais tirou.'},
  botarel:{n:'Botarel',t:'agua',at:[4,3,3,5,4],cd:7,g:[[1,'jato'],[1,'mordida'],[4,'remanso'],[7,'cantiga'],[10,'pororoca']],x:'Aparece nas festas de junho. Dança melhor do que luta, e luta muito bem.'},
  curupinho:{n:'Curupinho',t:'mata',at:[2,2,3,3,2],cd:3,ev:['currupai',10],g:[[1,'cipoada'],[1,'mordida'],[4,'cipo'],[7,'casca'],[10,'seiva']],x:'Anda com os pés virados para trás. Ninguém acha a toca dele.'},
  currupai:{n:'Currupaí',t:'mata',at:[4,3,4,4,3],cd:7,g:[[1,'cipoada'],[1,'mordida'],[4,'cipo'],[7,'casca'],[10,'seiva']],x:'Protetor da mata fechada. Suas pegadas levam para o lado errado.'},
  tatuira:{n:'Tatuíra',t:'terra',at:[2,4,1,2,2],cd:1,ev:['tatumbo',9],g:[[1,'pedrada'],[1,'casca'],[6,'tremor'],[9,'soterrar']],x:'Cava um túnel inteiro antes do café.'},
  tatumbo:{n:'Tatumbo',t:'terra',at:[4,5,1,4,3],cd:6,g:[[1,'pedrada'],[1,'casca'],[6,'tremor'],[9,'soterrar']],x:'Quando corre, a louça das casas balança.'},
  redemunho:{n:'Redemunho',t:'vento',at:[3,2,5,2,2],cd:5,g:[[1,'rajada'],[1,'rodopio'],[5,'ginga'],[9,'vendaval']],x:'Um pé de vento de gorro vermelho. Azeda o leite e some.'},
  guaralume:{n:'Guaralume',t:'fogo',at:[3,2,4,2,2],cd:4,g:[[1,'fagulha'],[1,'mordida'],[5,'ginga'],[8,'coivara']],x:'Lobo de pernas compridas que carrega o pôr do sol nas costas.'},
  capibrejo:{n:'Capibrejo',t:'agua',at:[2,2,1,5,4],cd:2,g:[[1,'jato'],[1,'mordida'],[5,'cantiga'],[8,'pororoca']],x:'Nada tira a calma dele. Nem briga.'},
  jaguareu:{n:'Jaguaréu',t:'assombro',at:[4,2,4,3,2],cd:7,g:[[1,'susto'],[1,'mordida'],[5,'visagem'],[9,'pesadelo']],x:'As pintas acendem um instante antes do bote.'},
  ararajo:{n:'Ararajó',t:'vento',at:[3,1,4,2,2],cd:2,g:[[1,'rajada'],[1,'mordida'],[5,'rodopio'],[8,'vendaval']],x:'Repete o que ouve, sempre na pior hora.'},
  jacarumbo:{n:'Jacarumbo',t:'agua',at:[4,4,1,3,2],cd:5,g:[[1,'mordida'],[1,'jato'],[5,'casca'],[9,'pororoca']],x:'Os espinhos dourados guardam o calor do dia.'},
  tamanduque:{n:'Tamanduque',t:'terra',at:[3,3,2,4,3],cd:4,g:[[1,'pedrada'],[1,'mordida'],[5,'tremor'],[8,'ginga']],x:'Abraça com carinho. Convém não aceitar.'},
  ipezim:{n:'Ipezim',t:'mata',at:[2,3,1,4,3],cd:2,g:[[1,'cipoada'],[1,'cipo'],[5,'cantiga'],[8,'seiva']],x:'Floresce na seca, quando todo o resto desiste.'},
  murucuta:{n:'Murucuta',t:'assombro',at:[3,2,3,2,5],cd:4,g:[[1,'susto'],[1,'rajada'],[5,'cantiga'],[8,'pesadelo']],x:'Dizem que o canto dela conta o futuro. Ela só está com fome.'},
  mulabrasa:{n:'Mulabrasa',t:'fogo',at:[5,2,3,4,1],cd:8,g:[[1,'fagulha'],[1,'mordida'],[5,'labareda'],[8,'coivara']],x:'Galopa sem cabeça e, mesmo assim, nunca erra o caminho.'},
  tuiuvento:{n:'Tuiuvento',t:'vento',at:[3,3,3,3,3],cd:3,g:[[1,'rajada'],[1,'mordida'],[5,'casca'],[8,'vendaval']],x:'Fica horas parado numa perna só. Depois decola num segundo.'},
  mapingor:{n:'Mapingor',t:'assombro',at:[4,3,2,5,3],cd:99,chefe:1,g:[[1,'mordida'],[1,'susto'],[1,'visagem'],[1,'soterrar']],x:'O gigante de um olho só. Acordou de mau humor.'}
};
// Combos: dois monstros do time fundem os elementos. d: dados extras; alvo: condições no inimigo; eu: condição em quem usa; cura: dados de cura para a dupla
const COMBOS={
  'fogo+vento':{af:3,n:'Tempestade de Brasa',d:[2,8],alvo:['queimando'],txt:'O vento espalha o fogo'},
  'agua+fogo':{af:-3,n:'Cortina de Vapor',d:[1,8],alvo:['exposto'],eu:'casca',txt:'O vapor esconde a dupla'},
  'fogo+mata':{af:-2,n:'Mata em Chamas',d:[3,6],alvo:['queimando'],txt:'A folha seca alimenta a chama'},
  'fogo+terra':{af:1,n:'Rio de Lava',d:[2,6],alvo:['queimando','enredado'],txt:'A terra derrete e prende'},
  'assombro+fogo':{af:0,n:'Fogo-Fátuo',d:[2,6],alvo:['queimando','exposto'],txt:'Chamas azuis que confundem'},
  'agua+mata':{af:3,n:'Cheia do Igapó',d:[1,8],cura:[2,8],txt:'A água nutre: fere e cura a dupla'},
  'agua+terra':{af:-1,n:'Atoleiro',d:[2,6],alvo:['enredado','exposto'],txt:'O chão vira lama'},
  'agua+vento':{af:2,n:'Temporal',d:[3,8],txt:'Chuva e ventania, dano puro'},
  'agua+assombro':{af:1,n:'Neblina do Rio',d:[1,8],alvo:['enredado'],eu:'focado',txt:'Ninguém vê de onde vem o golpe'},
  'mata+terra':{af:3,n:'Raiz Funda',d:[1,8],cura:[1,8],eu:'casca',txt:'Firma a dupla no chão'},
  'mata+vento':{af:0,n:'Nuvem de Pólen',d:[2,6],alvo:['enredado','exposto'],txt:'O pólen gruda e atordoa'},
  'assombro+mata':{af:1,n:'Mata Escura',d:[2,8],suga:1,txt:'As sombras sugam a vida'},
  'terra+vento':{af:-1,n:'Redemoinho de Areia',d:[2,8],alvo:['exposto'],txt:'Areia nos olhos'},
  'assombro+terra':{af:0,n:'Cova Aberta',d:[2,8],alvo:['enredado'],txt:'O chão se abre e segura'},
  'assombro+vento':{af:2,n:'Assovio da Meia-Noite',d:[2,8],alvo:['exposto'],txt:'Um assovio que gela a espinha'}
};
const comboDe=(a,b)=>COMBOS[[a,b].sort().join('+')]||{af:1,n:'Eco de '+TIPOS[a].n,d:[3,6],txt:'Dois do mesmo elemento em uníssono'};
for(const k in BICHOS)if(!BICHOS[k].chefe)BICHOS[k].g.push([13,FINAL[BICHOS[k].t]]);
// Natureza: o jeito de cada criatura. Vale na afinidade da dupla, junto com os elementos (af acima) e o laço.
const NATUREZAS={
  valente:{n:'Valente',gosta:'brincalhona',evita:'arisca'},
  brincalhona:{n:'Brincalhona',gosta:'valente',evita:'serena'},
  serena:{n:'Serena',gosta:'protetora',evita:'brincalhona'},
  protetora:{n:'Protetora',gosta:'arisca',evita:'valente'},
  arisca:{n:'Arisca',gosta:'serena',evita:'protetora'}
};
const afNatureza=(a,b)=>a===b?1:[[a,b],[b,a]].reduce((s,[x,y])=>s+(NATUREZAS[x].gosta===y?1:0)-(NATUREZAS[x].evita===y?1:0),0);
// pontos de laço para cada nível, de 0 a 5
const LACOS=[2,5,9,14,20];
const nivelLaco=p=>LACOS.filter(n=>p>=n).length;
// Dado de sintonia: d20 + afinidade decide a qualidade do combo
const QUALIDADE=[
  {n:'Desandou',txt:'só o golpe de quem puxou, e o parceiro fica exposto'},
  {n:'Combo simples',txt:'os dois batem, sem o bônus'},
  {n:'Combo bom',txt:'bônus e efeitos completos'},
  {n:'Combo perfeito!',txt:'bônus em dobro e 1 de Inspiração de volta'}
];
const qualidade=(v,af)=>v===1?0:v===20?3:v+af<=5?0:v+af<=11?1:v+af<=18?2:3;
const chancesCombo=af=>{const c=[0,0,0,0];for(let v=1;v<=20;v++)c[qualidade(v,af)]+=5;return c};
const ITENS={
  pix:{n:'PIX',txt:'Captura uma criatura selvagem com menos de 20% da vida',p:20},
  garapa:{n:'Garapa',txt:'Cura 2d8 + 5 de vida',p:20},
  guarana:{n:'Guaraná',txt:'Remove condições e dá 1 Inspiração',p:30},
  rapadura:{n:'Rapadura',txt:'Reanima com metade da vida',p:50}
};
