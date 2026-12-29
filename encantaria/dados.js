// Tudo que se ajusta para balancear o jogo fica aqui: tipos, golpes, criaturas, itens.
const TIPOS={
  fogo:{n:'Fogo',c:'#e2502c',forte:['mata','assombro']},
  agua:{n:'Água',c:'#2c7fd1',forte:['fogo','terra']},
  mata:{n:'Mata',c:'#358f45',forte:['agua','terra']},
  terra:{n:'Terra',c:'#a4683a',forte:['fogo','vento']},
  vento:{n:'Vento',c:'#2f9aa6',forte:['mata','assombro']},
  assombro:{n:'Assombro',c:'#7650b5',forte:['agua','vento']},
  fera:{n:'Fera',c:'#77706a',forte:[]},
  nenhum:{n:'Sem elemento',c:'#3a3044',forte:[]} // chefes: ninguém tem vantagem contra eles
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
  bote:{n:'Bote',t:'fera',d:[2,8],h:1,cr:19},
  abraco:{n:'Abraço da Cobra',t:'agua',d:[2,8],h:0,c:'apertado'},
  motosserra:{n:'Motosserra',t:'fera',d:[2,10],h:0,cr:19},
  queimada:{n:'Queimada',t:'fogo',d:[2,8],h:0,c:'queimando'},
  acalanto:{n:'Acalanto',t:'assombro',d:[2,8],h:1,c:'dormindo'},
  carbunculo:{n:'Carbúnculo',t:'fogo',d:[3,10],h:0,r:1,c:'queimando'},
  encanto:{n:'Canto do Jarau',t:'assombro',s:'encantado',txt:'Encanta um rival: metade do dano dele vira cura'},
  feitico:{n:'Troca-Feitiço',t:'assombro',s:'feitico',txt:'Embaralha os golpes do seu time'},
  copia:{n:'Macaquice',t:'mata',d:[2,8],h:1,nota:'Imita o rival'},
  espirro:{n:'Espirro',t:'vento',d:[1,6],h:0},
  tropeco:{n:'Tropeço',t:'fera',d:[1,10],h:-4},
  galhada:{n:'Galhada',t:'fera',d:[2,8],h:2},
  // só do Acordão. As duas narrativas são iguais de propósito
  comprav:{n:'Compra de Votos',t:'nenhum',d:[2,10],h:1,r:1,suga:1,nota:'Suga vida'},
  auxilios:{n:'Auxílios Questionáveis',t:'nenhum',d:[2,8],h:1,r:1,c:'enredado'},
  propaganda:{n:'Propaganda Enganosa',t:'nenhum',d:[2,10],h:1,r:1,c:'exposto'},
  narrdir:{n:'Narrativa Direita',t:'nenhum',d:[3,8],h:0,r:1,c:'enredado'},
  narresq:{n:'Narrativa Esquerda',t:'nenhum',d:[3,8],h:0,r:1,c:'enredado'},
  emissao:{n:'Emissão de Moedas',t:'nenhum',d:[3,8],h:0,r:1,c:'inflacao'},
  divida:{n:'Estouro da Dívida Pública',t:'nenhum',d:[4,10],h:0,r:1,volta:.25,nota:'Ele também se machuca'},
  pacote:{n:'Pacote Fiscal Furado',t:'nenhum',d:[4,8],h:0,r:1,furado:.35,nota:'Às vezes vaza'},
  // golpes enormes do Acordão: pegam todo mundo, e o prejuízo continua depois
  dolaralto:{n:'Dólar Alto',t:'nenhum',gr:[4,10],s:'cambio',diz:'O DÓLAR SUBIU! O SALÁRIO, NÃO!'},
  hiperinflacao:{n:'Hiper Inflação',t:'nenhum',gr:[3,10],s:'inflacao',diz:'O PÃO CUSTAVA DEZ. AGORA CUSTA DEZ... MIL!'},
  jurosaltos:{n:'Juros Altos',t:'nenhum',gr:[4,8],s:'juros',diz:'PEGOU UM, DEVE TRÊS. PISCOU, DEVE NOVE!'},
  dominancia:{n:'Dominância Fiscal',t:'nenhum',gr:[4,10],s:'dominado',diz:'O COFRE É MEU! A CHAVE TAMBÉM! VOCÊ TAMBÉM!'},
  // golpes dos aliados que o Acordão chama
  acimalei:{n:'Estou Acima da Lei',t:'nenhum',gr:[2,10],al:'toga'},
  impostos:{n:'Novos Impostos',t:'nenhum',gr:[1,10],al:'imposto'},
  salario:{n:'Dobrar Meu Próprio Salário',t:'nenhum',gr:[2,8],al:'nobre'},
  // Curumim x o Mundo: golpes do Donão do Mundo
  gorjeta:{n:'Tarifaço',t:'nenhum',s:'gorjeta',txt:'Cobra tarifa em vida'},
  // truques dos chefes do mundo: cada um mexe numa regra da luta
  racao:{n:'Racionamento',t:'nenhum',s:'truque'},proibe:{n:'É Proibido',t:'nenhum',s:'truque'},eleicao:{n:'Eleição Livre',t:'nenhum',s:'truque'},juro:{n:'Mexe na Alavanca',t:'nenhum',s:'truque'},
  discurso:{n:'Discurso de Sete Horas',t:'nenhum',d:[3,8],h:1,c:'enredado'},mordidao:{n:'Mordida na Cota',t:'nenhum',d:[4,8],h:0,r:1,suga:1},sermao:{n:'Dedo na Cara',t:'nenhum',d:[3,8],h:1,c:'exposto'},milolhos:{n:'Mil Olhos Vigiando',t:'nenhum',d:[4,8],h:0,r:1},printscreen:{n:'Print da Sua Ideia',t:'nenhum',d:[3,8],h:2},linguausb:{n:'Língua USB',t:'nenhum',d:[4,8],h:0,r:1,suga:1},cascojuro:{n:'Casco de Juros Compostos',t:'nenhum',d:[4,8],h:0,r:1},bengala:{n:'Bengalada Educada',t:'nenhum',d:[3,8],h:1,c:'exposto'},
  apaga:{n:'Apagão Geral',t:'nenhum',s:'truque'},greve:{n:'Entra em Greve',t:'nenhum',s:'truque'},tresvias:{n:'Em Três Vias',t:'nenhum',s:'truque'},cha:{n:'Mais um Chazinho',t:'nenhum',s:'truque'},sacola:{n:'Segura Isso Aqui',t:'nenhum',s:'truque'},poquando:{n:'Pó de Quando',t:'nenhum',s:'truque'},
  sombralonga:{n:'Sombra Comprida',t:'nenhum',d:[3,8],h:1},redeluz:{n:'Gato na Luz',t:'nenhum',d:[4,8],h:0,r:1},
  dossie:{n:'Dossiê de 300 Páginas',t:'nenhum',d:[3,8],h:1,c:'enredado'},cascada:{n:'Casco na Testa',t:'nenhum',d:[4,8],h:0,r:1},
  carimbao:{n:'Carimbo Tamanho Dragão',t:'nenhum',d:[4,8],h:0,r:1},bafogelado:{n:'Bafo Gelado',t:'nenhum',d:[3,8],h:1,c:'enredado'},
  caudapavao:{n:'Leque de Penas',t:'nenhum',d:[3,8],h:1},profecia:{n:'Eu Avisei',t:'nenhum',d:[4,8],h:1,r:1,c:'exposto'},
  furafila:{n:'Fura-Fila',t:'nenhum',d:[3,8],h:2},tambor:{n:'Tambor de Ano-Novo',t:'nenhum',d:[4,8],h:0,r:1,c:'exposto'},
  novecaudas:{n:'Nove Caudas, Nove Opiniões',t:'nenhum',d:[4,8],h:1,r:1},fogoraposa:{n:'Foguinho de Raposa',t:'nenhum',d:[3,8],h:1,c:'queimando'},
  espiral:{n:'Espiral de Dentes',t:'nenhum',d:[4,8],h:0},engolemundo:{n:'Engole-Mundo',t:'nenhum',d:[5,8],h:0,r:1,suga:1},cantodesaf:{n:'Canto Desafinado',t:'nenhum',d:[3,8],h:2,c:'exposto'},
  // Smart Mecha
  laserolho:{n:'Laser do Olho',t:'nenhum',d:[4,10],h:3},punhofog:{n:'Punho-Foguete',t:'nenhum',d:[5,10],h:1,r:1},barrigada:{n:'Mergulho de Barriga',t:'nenhum',d:[4,8],h:2,r:1,c:'exposto'},abracolata:{n:'Abraço de Lata',t:'nenhum',s:'casca',txt:'+4 nos dados de defesa por 2 rodadas'},
  cardapio:{n:'Contrato de 40 Páginas',t:'nenhum',d:[3,8],h:0,c:'enredado'},
  porcao:{n:'Sai do Meu Quintal',t:'nenhum',d:[4,8],h:-1,r:1},
  taxaserv:{n:'Tarifa Surpresa',t:'nenhum',d:[2,8],h:2,suga:1,nota:'Suga vida'},
  mergulho:{n:'Mergulho',t:'terra',s:'submerso',txt:'Some no chão e não pode ser atingido até emergir'},
  erupcao:{n:'Erupção',t:'terra',d:[3,8],h:1},
  casca:{n:'Casca Grossa',t:'fera',s:'casca',txt:'+4 nos dados de defesa por 2 rodadas'},
  cantiga:{n:'Cantiga',t:'fera',s:'cura',r:1,txt:'Cura 1d8 + nível, e metade no parceiro'},
  ginga:{n:'Ginga',t:'fera',s:'focado',txt:'Ataca com vantagem por 2 rodadas'}
};
// golpe final de cada elemento, aprendido no nível 13
Object.assign(GOLPES,{
  fogareu:{n:'Fogaréu',t:'fogo',d:[4,8],h:-1,r:1},tromba:{n:"Tromba-d'Água",t:'agua',d:[4,8],h:-1,r:1},sapopema:{n:'Sapopema',t:'mata',d:[4,8],h:-1,r:1},
  vocoroca:{n:'Voçoroca',t:'terra',d:[4,8],h:-1,r:1},furacao:{n:'Furacão',t:'vento',d:[4,8],h:-1,r:1},breu:{n:'Breu Total',t:'assombro',d:[4,8],h:-1,r:1}});
const FINAL={fogo:'fogareu',agua:'tromba',mata:'sapopema',terra:'vocoroca',vento:'furacao',assombro:'breu'};
// Curumim x o Mundo: dois golpes novos por elemento, nos níveis 65 e 80
Object.assign(GOLPES,{
  churrascao:{n:'Churrascão',t:'fogo',d:[4,8],h:1,r:1,c:'queimando'},vulcaozinho:{n:'Vulcão de Bolso',t:'fogo',d:[5,8],h:0,r:1},
  geloseco:{n:'Gelo Até a Borda',t:'agua',d:[4,8],h:1,r:1,c:'enredado'},cataratas:{n:'Mil Cataratas',t:'agua',d:[5,8],h:0,r:1},
  sequoia:{n:'Tombo da Sequoia',t:'mata',d:[4,8],h:1,r:1,c:'exposto'},selvainteira:{n:'Selva Inteira',t:'mata',d:[5,8],h:0,r:1,suga:1},
  estouroboiada:{n:'Estouro na Pradaria',t:'terra',d:[4,8],h:1,r:1,c:'exposto'},placatect:{n:'Placa Tectônica',t:'terra',d:[5,8],h:0,r:1},
  tornado:{n:'Caça-Tornado',t:'vento',d:[4,8],h:1,r:1,c:'exposto'},jatocorrente:{n:'Corrente de Jato',t:'vento',d:[5,8],h:0,r:1},
  hotelassomb:{n:'Hotel Assombrado',t:'assombro',d:[4,8],h:1,r:1,c:'dormindo'},buraconegro:{n:'Buraco Sem Fundo',t:'assombro',d:[5,8],h:0,r:1}});
const MUNDO2={fogo:['churrascao','vulcaozinho'],agua:['geloseco','cataratas'],mata:['sequoia','selvainteira'],terra:['estouroboiada','placatect'],vento:['tornado','jatocorrente'],assombro:['hotelassomb','buraconegro']};
// Treinos: um a cada nível par. No máximo 3 vezes cada dado.
const TREINOS={
  da:{n:'Dado de ataque maior',max:3,txt:q=>`Seus dados de dano ganham +2 faces (d${8+2*q} vira d${10+2*q})`},
  dd:{n:'Dado de defesa',max:3,txt:q=>`Soma 1d${[4,6,8][q]} ao esquivar e bloquear`},
  vi:{n:'Mais vida',max:99,txt:()=>'+5 de vida máxima'}
};
// Dificuldade: rec dano que você recebe, dano que você causa, def bônus nas suas defesas, pix alívio na captura, cura parte da vida que volta após vencer
const DIFICULDADES={
  facil:{n:'Fácil',txt:'Você apanha menos, se defende melhor e o time se recupera após vencer',rec:.78,dano:1.1,def:1,pix:2,cura:.35,burro:.3},
  normal:{n:'Normal',txt:'Equilibrado, com alguma recuperação após vencer',rec:.92,dano:1,def:1,pix:1,cura:.15,burro:.1},
  dificil:{n:'Difícil',txt:'Regras iguais para os dois lados',rec:1,dano:1,def:0,pix:0,cura:0,burro:0},
  // debuff geral no seu lado. carga: turnos para encher o Despertar (o normal é CARGA). Sempre no fim: o código de salvar guarda a posição
  pesadelo:{n:'Pesadelo',txt:'Debuff geral no seu time: causa 8% menos dano, apanha 8% mais e o Despertar demora 5 turnos em vez de 4',rec:1.08,dano:.92,def:0,pix:0,cura:0,burro:0,carga:5}
};
const NIVEL_MAX=100;
// quanto maior, mais rápido o time sobe de nível
const RITMO_XP=2,XP_RESERVA=.75;
const COND={
  encantado:{n:'Encantado',c:'#c23a7a',txt:'metade do dano que causa vira cura para a Teiniaguá'},
  dormindo:{n:'Dormindo',c:'#3f4f9a',txt:'perde a próxima vez'},
  queimando:{n:'Queimando',c:'#e2502c',txt:'perde 1d4 + 1/3 do nível de vida por rodada'},
  enredado:{n:'Enredado',c:'#358f45',txt:'ataca e esquiva com desvantagem'},
  enfeiticado:{n:'Enfeitiçado',c:'#8a2f9a',txt:'os golpes ficam trocados até o feitiço passar'},
  submerso:{n:'Submerso',c:'#6a4a2c',txt:'nenhum golpe alcança até ele emergir'},
  apertado:{n:'Apertado',c:'#1f5a5a',txt:'não pode trocar e perde 1d4 + 1/3 do nível por rodada'},
  exposto:{n:'Exposto',c:'#b8860b',txt:'quem o ataca tem vantagem'},
  casca:{n:'Protegido',c:'#8a6a4a',txt:'+4 nos dados de defesa'},
  focado:{n:'Focado',c:'#2f9aa6',txt:'ataca com vantagem'},
  cambio:{n:'Desvalorizado',c:'#2f7a4a',txt:'causa 30% menos dano'},
  inflacao:{n:'Inflação',c:'#b8562a',txt:'perde vida por rodada, e cada vez mais'},
  juros:{n:'Endividado',c:'#8a2a4a',txt:'cada ataque que faz custa um pouco da própria vida'},
  dominado:{n:'Dominado',c:'#4a3a7a',txt:'−4 nos dados de defesa, e só recebe metade da cura'},
  dobrado:{n:'Salário dobrado',c:'#c8901a',txt:'causa 40% mais dano'},
  furia:{n:'Fúria',c:'#a01c3a',txt:'+1 dado de dano, −2 para se defender'}
};
// at: [ataque, defesa, agilidade, vigor, resistência]; g: [nível, golpe]; cd: dificuldade para encantar
const BICHOS={
  brasito:{n:'Brasito',t:'fogo',at:[3,1,3,2,2],cd:3,ev:['boitara',8],g:[[1,'fagulha'],[1,'mordida'],[4,'labareda'],[7,'ginga'],[10,'coivara']],x:'Filhote de cobra de fogo. Acende a crista quando fica curioso.'},
  boitara:{n:'Boitarã',t:'fogo',at:[5,2,4,4,3],cd:7,g:[[1,'fagulha'],[1,'mordida'],[4,'labareda'],[7,'ginga'],[10,'coivara']],x:'Guarda os campos contra quem bota fogo por maldade.'},
  botinho:{n:'Botinho',t:'agua',at:[2,2,2,3,3],cd:3,ev:['botarel',8],g:[[1,'jato'],[1,'mordida'],[4,'remanso'],[7,'cantiga'],[10,'pororoca']],x:'Achou um chapéu de palha no rio e nunca mais tirou.'},
  botarel:{n:'Botarel',t:'agua',at:[4,3,3,5,4],cd:7,g:[[1,'jato'],[1,'mordida'],[4,'remanso'],[7,'cantiga'],[10,'pororoca']],x:'Aparece nas festas de junho. Dança melhor do que luta, e luta muito bem.'},
  curupinho:{n:'Curupinho',t:'mata',at:[2,2,3,3,2],cd:3,ev:['currupai',8],g:[[1,'cipoada'],[1,'mordida'],[4,'cipo'],[7,'casca'],[10,'seiva']],x:'Anda com os pés virados para trás. Ninguém acha a toca dele.'},
  currupai:{n:'Currupaí',t:'mata',at:[4,3,4,4,3],cd:7,g:[[1,'cipoada'],[1,'mordida'],[4,'cipo'],[7,'casca'],[10,'seiva']],x:'Protetor da mata fechada. Suas pegadas levam para o lado errado.'},
  tatuira:{n:'Tatuíra',t:'terra',at:[2,4,1,2,2],cd:1,ev:['tatumbo',8],g:[[1,'pedrada'],[1,'casca'],[6,'tremor'],[9,'soterrar']],x:'Cava um túnel inteiro antes do café.'},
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
  piranhim:{n:'Piranhim',t:'agua',at:[3,1,4,2,2],cd:3,g:[[1,'mordida'],[1,'jato'],[5,'ginga'],[8,'pororoca']],x:'Pequena e corajosa. Morde primeiro e pergunta depois.'},
  preguim:{n:'Preguim',t:'mata',at:[2,3,1,5,3],cd:3,g:[[1,'cipoada'],[1,'cipo'],[5,'cantiga'],[8,'seiva']],x:'Começou a bocejar na semana passada. Ainda não terminou.'},
  saporim:{n:'Saporim',t:'assombro',at:[3,2,3,2,4],cd:4,g:[[1,'susto'],[1,'remanso'],[5,'cantiga'],[8,'pesadelo']],x:'A pele brilha no escuro. É um aviso, não um convite.'},
  ariranim:{n:'Ariranim',t:'agua',at:[3,2,4,3,2],cd:4,g:[[1,'mordida'],[1,'jato'],[5,'remanso'],[8,'pororoca']],x:'Assobia para chamar a família. A família é barulhenta.'},
  garrotim:{n:'Garrotim',t:'terra',at:[4,3,1,4,2],cd:4,g:[[1,'pedrada'],[1,'casca'],[5,'tremor'],[8,'soterrar']],x:'O sino avisa que ele chegou. O tremor também.'},
  quatim:{n:'Quatim',t:'fogo',at:[3,1,5,2,3],cd:3,g:[[1,'fagulha'],[1,'mordida'],[5,'ginga'],[8,'coivara']],x:'A ponta do rabo é uma brasa. Ele usa para ler à noite.'},
  guaiamim:{n:'Guaiamim',t:'agua',at:[3,4,2,3,2],cd:4,g:[[1,'jato'],[1,'casca'],[5,'remanso'],[8,'pororoca']],x:'Anda de lado porque de frente todo mundo já foi.'},
  bugim:{n:'Bugim',t:'fogo',at:[4,2,3,3,2],cd:4,g:[[1,'fagulha'],[1,'mordida'],[5,'labareda'],[8,'coivara']],x:'Grita às cinco da manhã. Todos os dias. Inclusive domingo.'},
  beijim:{n:'Beijim',t:'vento',at:[3,1,6,1,3],cd:5,g:[[1,'rajada'],[1,'rodopio'],[5,'ginga'],[8,'vendaval']],x:'Bate as asas tão rápido que chega antes do próprio zumbido.'},
  micodourado:{n:'Mico-leão-dourado (Lendário)',t:'mata',at:[5,3,6,4,5],cd:12,lenda:1,g:[[1,'cipoada'],[1,'copia'],[1,'ginga'],[1,'seiva']],x:'Quase sumiu do mundo e voltou. Hoje imita quem duvidou dele.'},
  cuca:{n:'Cuca',fc:1.5,t:'nenhum',at:[8,7,5,8,7],cd:99,chefe:1,vm:1.4,vd:1,enfeitica:1,g:[[1,'susto'],[1,'visagem'],[1,'acalanto'],[1,'pesadelo']],x:'Bruxa-mariposa que embala quem não devia dormir. Mexe o caldeirão com a unha.'},
  seriemim:{n:'Seriemim',t:'vento',at:[3,2,5,2,2],cd:4,g:[[1,'rajada'],[1,'mordida'],[5,'rodopio'],[8,'vendaval']],x:'Canta tão alto que o eco pede para ela parar.'},
  cupinzim:{n:'Cupinzim',t:'assombro',at:[2,5,1,4,3],cd:4,g:[[1,'susto'],[1,'casca'],[5,'visagem'],[8,'pesadelo']],x:'Um cupinzeiro que acende de noite. Mil luzinhas, uma vontade só.'},
  pequinho:{n:'Pequinho',t:'mata',at:[3,4,2,3,3],cd:3,g:[[1,'cipoada'],[1,'cipo'],[5,'casca'],[8,'seiva']],x:'Cheiroso por fora, espinhoso por dentro. Não morda.'},
  emaceleste:{n:'Ema Celeste (Lendário)',t:'fogo',at:[5,3,7,5,4],cd:12,lenda:1,danca:1,g:[[1,'fagulha'],[1,'ginga'],[1,'galhada'],[1,'coivara']],x:'Quando ela corre no céu, os antigos sabem que a seca chegou. Cada esquiva dela prepara o próximo golpe.'},
  barao:{n:'Barão da Serra Elétrica',cur:'Barão da Serra',duo:-.15,t:'nenhum',at:[6,6,3,7,5],cd:99,chefe:1,vm:1.6,vd:1,campo:1,g:[[1,'mordida'],[1,'queimada'],[1,'motosserra'],[1,'tremor']],x:'Metade homem, metade máquina, todo ganância. Onde ele passa, só sobra toco.'},
  cervopan:{n:'Cervo-do-pantanal (Lendário)',t:'agua',at:[4,4,6,5,5],cd:12,lenda:1,brota:1,g:[[1,'jato'],[1,'remanso'],[1,'galhada'],[1,'pororoca']],x:'Onde ele pisa, a água fica limpa. Cada esquiva dele cura a dupla.'},
  minhocao:{n:'Minhocão',t:'nenhum',at:[7,6,2,8,5],cd:99,chefe:1,vm:1.6,vd:1,mergulha:1,g:[[1,'mordida'],[1,'tremor'],[1,'pedrada'],[1,'soterrar']],x:'Passa por baixo dos rios e derruba os barrancos. Ninguém viu onde ele termina.'},
  fullnayz:{n:'Fullnay (Lendário)',t:'terra',at:[5,5,3,5,4],cd:12,lenda:1,g:[[1,'mordida'],[1,'susto'],[1,'tremor'],[1,'soterrar']],x:'Largou o emprego de porteiro da mata. Agora só abre a boca para rir.'},
  chimarrim:{n:'Chimarrim',t:'mata',at:[3,3,2,4,3],cd:4,g:[[1,'cipoada'],[1,'cipo'],[5,'cantiga'],[8,'seiva']],x:'Está sempre quente e sempre em roda. Não mexa na bomba.'},
  tuquim:{n:'Tuquim',t:'terra',at:[4,3,3,3,2],cd:4,g:[[1,'pedrada'],[1,'mordida'],[5,'tremor'],[8,'soterrar']],x:'Bate o dente embaixo da terra: tuc, tuc, tuc. É assim que ele dá bom dia.'},
  crioulim:{n:'Crioulim',t:'vento',at:[4,2,5,3,2],cd:4,g:[[1,'rajada'],[1,'mordida'],[5,'rodopio'],[8,'vendaval']],x:'Nasceu correndo. O vento é que tenta acompanhar.'},
  queroquero:{n:'Quero-quero (Lendário)',t:'vento',at:[5,5,7,4,5],cd:12,lenda:1,vigia:1,g:[[1,'rajada'],[1,'bote'],[1,'susto'],[1,'vendaval']],x:'A sentinela do Pampa. Nunca dorme, nunca se distrai e já viu você chegando.'},
  teiniagua:{n:'Teiniaguá',t:'nenhum',at:[8,6,6,8,8],cd:99,chefe:1,vm:1.4,vd:1,encanta:1,desp:'fogo',g:[[1,'mordida'],[1,'carbunculo'],[1,'visagem'],[1,'tremor']],x:'Princesa encantada em salamandra. A pedra na testa dela já cegou muito ganancioso.'},
  mandacarim:{n:'Mandacarim',t:'mata',at:[3,4,2,4,3],cd:4,g:[[1,'cipoada'],[1,'casca'],[5,'cipo'],[8,'seiva']],x:'Guarda água para o ano inteiro e não empresta. Abrace com cuidado.'},
  calanguim:{n:'Calanguim',t:'fogo',at:[4,2,5,2,3],cd:4,g:[[1,'fagulha'],[1,'mordida'],[5,'ginga'],[8,'coivara']],x:'Fica no sol até virar brasa. Depois balança a cabeça, concordando com tudo.'},
  bodim:{n:'Bodim',t:'terra',at:[4,4,3,3,2],cd:4,g:[[1,'pedrada'],[1,'tropeco'],[5,'tremor'],[8,'soterrar']],x:'Come capim, cerca, placa e contrato. Principalmente contrato.'},
  ararinha:{n:'Ararinha-azul (Lendário)',t:'agua',at:[5,5,7,4,5],cd:12,lenda:1,brota:1,g:[[1,'jato'],[1,'rodopio'],[1,'cantiga'],[1,'pororoca']],x:'Sumiu do céu do sertão por vinte anos. Voltou, e onde ela canta, chove.'},
  harpia:{n:'Harpia (Lendário)',t:'vento',at:[7,5,7,6,5],cd:13,lenda:1,danca:1,g:[[1,'rajada'],[1,'bote'],[1,'galhada'],[1,'vendaval']],x:'A maior águia do mundo. Viu a mata inteira cair e a mata inteira voltar.'},
  calamar:{n:'Calamar Gigante',t:'nenhum',at:[8,8,5,8,8],cd:99,chefe:1,vm:1.5,fc:1.02,desp:'agua',g:[[1,'abraco'],[1,'pororoca'],[1,'remanso'],[1,'acalanto']],x:'A fera do Seu Cachaceiro. Tem oito braços, e todos estão no bolso de alguém.'},
  espadarte:{n:'Peixe-espada',t:'nenhum',at:[9,6,8,7,6],cd:99,chefe:1,vm:1.3,fc:1.02,g:[[1,'bote'],[1,'jato'],[1,'susto'],[1,'pororoca']],x:'A fera do Seu Pistolinha. Aponta para tudo e raramente acerta o assunto.'},
  acordao:{n:'Acordão',t:'nenhum',at:[10,8,7,9,8],cd:99,chefe:1,economia:1,vm:2.6,fc:1.2,desp:'agua',g:[[1,'abraco'],[1,'bote'],[1,'pesadelo'],[1,'pororoca'],[1,'motosserra']],x:'As duas feras viraram uma, amarradas em fita, papel e carimbo. Ninguém leu as letras miúdas.'},
  lampiao:{n:'Lampião',t:'nenhum',at:[8,7,6,7,7],cd:99,chefe:1,vm:1.25,fc:1.02,desp:'fogo',g:[[1,'queimada'],[1,'bote'],[1,'visagem'],[1,'tremor']],x:'Assombração de estrela na testa. O fogo azul do lampião dele nunca apagou.'},
  mariabonita:{n:'Maria Bonita',t:'nenhum',at:[7,6,8,6,8],cd:99,chefe:1,vm:1.05,fc:.94,g:[[1,'vendaval'],[1,'cantiga'],[1,'acalanto'],[1,'bote']],x:'Dança com leques de fita, e cada passo é um golpe. Ninguém a chamou de Bonita por acaso.'},
  oncapintada:{n:'Onça-pintada (Lendário)',t:'assombro',at:[5,4,5,5,4],cd:12,lenda:1,g:[[1,'mordida'],[1,'susto'],[1,'bote'],[1,'pesadelo']],x:'A dona da mata. Só há uma, e ela escolhe com quem anda.'},
  boiuna:{n:'Boiúna',t:'nenhum',at:[6,5,3,7,5],cd:99,chefe:1,g:[[1,'mordida'],[1,'remanso'],[1,'abraco'],[1,'pororoca']],x:'A Cobra Grande. De noite, os olhos dela parecem as luzes de um barco.'},
  mapingor:{n:'Fullnay',t:'nenhum',at:[6,5,4,6,5],cd:99,chefe:1,vm:1.15,fc:1.1,g:[[1,'mordida'],[1,'susto'],[1,'visagem'],[1,'soterrar']],x:'O gigante de um olho só. Acordou de mau humor.'}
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
const comboDe=(a,b)=>a==='nenhum'&&b==='nenhum'?{af:3,n:'Golpe Casado',d:[2,8],txt:'Os dois chefes atacam no mesmo passo'}:COMBOS[[a,b].sort().join('+')]||{af:1,n:'Eco de '+TIPOS[a].n,d:[3,6],txt:'Dois do mesmo elemento em uníssono'};
// Evoluções: toda linha tem 3 formas. [origem, id, nome, nível, soma nos atributos, descrição]
const FORMAS=[
  ['mandacarim','mandacarim2','Mandacaruço',8,[1,1,0,1,1],'Quando ele aponta para cima, é porque vem chuva. Ou briga.'],
  ['mandacarim2','mandacarim3','Mandacarei',16,[1,1,1,2,1],'Floresce uma noite por ano. Nessa noite, até a lua desce para ver.'],
  ['calanguim','calanguim2','Calangaço',8,[1,1,1,1,1],'Corre em duas pernas quando o chão esquenta. O chão esquenta por causa dele.'],
  ['calanguim2','calanguim3','Calangotauro',16,[2,1,1,1,1],'O último dos grandes lagartos do sertão. Os outros viraram história, ele não quis.'],
  ['bodim','bodim2','Bodarrão',8,[1,1,0,1,1],'Usa gibão de couro por cima do próprio couro. Estilo é estilo.'],
  ['bodim2','bodim3','Bodezão',16,[1,2,1,1,1],'Deu uma cabeçada na serra e a serra pediu desculpa.'],
  ['chimarrim','chimarrim2','Chimarraço',8,[1,1,0,1,1],'Já serve a vizinhança inteira. Ai de quem disser obrigado antes da hora.'],
  ['chimarrim2','chimarrim3','Chimarrei',16,[1,1,1,1,2],'Rei da roda. A água nunca esfria e a erva nunca lava.'],
  ['tuquim','tuquim2','Tucotaço',8,[1,1,0,1,1],'O túnel dele começa no Pampa. Ninguém achou o outro lado.'],
  ['tuquim2','tuquim3','Tucotrovão',16,[2,1,1,1,1],'Quando ele bate o dente, os de cima acham que vai chover.'],
  ['crioulim','crioulim2','Crioulaço',8,[1,1,1,1,1],'Ninguém montou. Quem tentou ainda está procurando o chapéu.'],
  ['crioulim2','crioulim3','Minuanobre',16,[1,1,1,1,2],'O minuano, o vento gelado do sul, é só a crina dele passando.'],
  ['guaiamim','guaiamim2','Guaiamaço',8,[1,1,0,1,1],'A garra esquerda abre coco. A direita, discussão.'],
  ['guaiamim2','guaiamim3','Guaiamural',16,[1,2,1,1,1],'Carrega um pedaço do mangue nas costas e cobra aluguel.'],
  ['bugim','bugim2','Bugião',8,[1,1,1,1,1],'O ronco dele atravessa três morros.'],
  ['bugim2','bugim3','Bugigante',16,[2,1,1,1,1],'Quando ele canta, a serra inteira acorda e pede desculpa.'],
  ['beijim','beijim2','Beijaço',8,[1,1,1,1,1],'Bebeu de mil flores e decorou todas.'],
  ['beijim2','beijim3','Beijarco',16,[1,1,1,2,1],'O arco-íris é o rastro dele, não o contrário.'],
  ['seriemim','seriemim2','Seriemor',8,[1,1,1,1,1],'Corre mais que a própria sombra.'],
  ['seriemim2','seriemim3','Seriemaga',16,[1,1,1,1,2],'O canto dela acorda o vento em três estados.'],
  ['cupinzim','cupinzim2','Cupinzal',8,[1,1,0,1,1],'Já tem prefeito, padaria e fila.'],
  ['cupinzim2','cupinzim3','Cupinzeus',16,[2,1,1,1,1],'Uma cidade inteira que resolveu andar.'],
  ['pequinho','pequinho2','Pequizão',8,[1,1,0,1,1],'O espinho agora fica do lado de fora.'],
  ['pequinho2','pequinho3','Pequirei',16,[1,2,1,1,1],'O Cerrado inteiro sente o perfume e abre caminho.'],
  ['ariranim','ariranim2','Ariranhaço',8,[1,1,1,1,1],'Nada mais rápido que a notícia.'],
  ['ariranim2','ariranim3','Ariranhor',16,[2,1,1,1,1],'O tridente era de um pescador que ainda não quis pedir de volta.'],
  ['garrotim','garrotim2','Marruão',8,[1,1,0,1,1],'Nenhuma cerca durou mais de um dia perto dele.'],
  ['garrotim2','garrotim3','Tourovão',16,[1,1,1,2,1],'Quando ele raspa o chão, chove no município vizinho.'],
  ['quatim','quatim2','Quatição',8,[1,1,1,1,1],'O rabo acende sozinho. Os vizinhos já se acostumaram.'],
  ['quatim2','quatim3','Quatifúria',16,[2,1,1,1,1],'Três rabos, três tochas e nenhum medo.'],
  ['piranhim','piranhim2','Piranhaço',8,[1,1,1,1,1],'O rio abre caminho quando ela passa.'],
  ['piranhim2','piranhim3','Piranhura',16,[2,1,1,1,1],'A armadura é feita dos anzóis que não a pegaram.'],
  ['preguim','preguim2','Preguaçu',8,[1,1,0,1,1],'Leva um dia para dar um tapa. O tapa leva um mês para passar.'],
  ['preguim2','preguim3','Preguicedro',16,[2,1,1,1,1],'Dormiu tanto que virou floresta. Acordá-lo é por sua conta.'],
  ['saporim','saporim2','Saporanga',8,[1,1,1,1,1],'O coaxar dela embaralha os pensamentos.'],
  ['saporim2','saporim3','Saporubá',16,[1,1,1,1,1],'Os cogumelos nas costas cantam quando chove.'],
  ['boitara','boitara3','Boitatarã',16,[1,1,1,1,1],'Um sol inteiro mora na crista dele. A noite pede licença para passar.'],
  ['botarel','botarel3','Botarrei',16,[1,1,1,1,1],'Rei das águas doces. O cajado guarda a primeira lua cheia do rio.'],
  ['currupai','currupai3','Curruperê',16,[1,1,1,1,1],'Os galhos na cabeça são tão velhos quanto a mata.'],
  ['tatumbo','tatumbo3','Tatutorre',16,[1,1,1,1,1],'Carrega uma montanha de cristal e ainda reclama do frio.'],
  ['redemunho','redemunho2','Vendarão',8,[1,1,0,1,1],'Já não azeda leite: leva a vaca inteira.'],
  ['redemunho2','redemunho3','Tufanaço',16,[1,1,1,1,1],'Quando ele boceja, três cidades fecham a janela.'],
  ['guaralume','guaralume2','Guaraflama',8,[1,1,1,1,1],'O pôr do sol dele agora dura a noite toda.'],
  ['guaralume2','guaralume3','Guarassol',16,[1,1,0,1,1],'Os antigos dizem que o dia nasce quando ele levanta.'],
  ['capibrejo','capibrejo2','Capivárzea',8,[1,1,0,1,1],'Um brejo inteiro mudou para as costas dela. Ela nem notou.'],
  ['capibrejo2','capibrejo3','Capilhota',16,[2,1,1,1,1],'Virou ilha. Tem cachoeira, palmeira e zero pressa.'],
  ['jaguareu','jaguareu2','Jaguarumbra',8,[1,1,0,1,1],'Caminha só pela sombra dos outros.'],
  ['jaguareu2','jaguareu3','Onçalua',16,[1,1,1,1,1],'Mordeu a lua uma vez. A lua ainda se lembra.'],
  ['ararajo','ararajo2','Ararauê',8,[1,1,1,1,1],'Aprendeu a responder. E responde torto.'],
  ['ararajo2','ararajo3','Arcarara',16,[1,1,1,2,1],'Onde ela voa, o arco-íris fica com inveja.'],
  ['jacarumbo','jacarumbo2','Jacarugo',8,[1,0,1,1,1],'O chifre serve para abrir caminho no aguapé.'],
  ['jacarumbo2','jacarumbo3','Jacarei',16,[1,1,1,1,1],'Dono do rio, da margem e da sua canoa.'],
  ['tamanduque','tamanduque2','Tamandarco',8,[1,1,0,1,1],'As garras rasgam pedra. O abraço continua carinhoso.'],
  ['tamanduque2','tamanduque3','Tamandrocha',16,[1,1,1,1,1],'Dormiu mil anos dentro de um morro e acordou com ele.'],
  ['ipezim','ipezim2','Ipezal',8,[1,1,1,1,1],'Onde ele para, a cidade ganha uma praça.'],
  ['ipezim2','ipezim3','Iperoxo',16,[2,1,1,1,1],'Trocou o ouro pelo roxo no dia em que salvou a mata.'],
  ['murucuta','murucuta2','Murucumbra',8,[1,1,1,1,0],'A joia na testa mostra o que você sonhou ontem.'],
  ['murucuta2','murucuta3','Corujará',16,[1,1,1,1,1],'As estrelas das asas mudam conforme o futuro muda.'],
  ['mulabrasa','mulabrasa2','Mulafúria',8,[1,1,0,1,1],'Deixa pegadas que queimam até de manhã.'],
  ['mulabrasa2','mulabrasa3','Mulazul',16,[1,1,1,1,1],'O fogo ficou azul e, com ele, vieram as asas.'],
  ['tuiuvento','tuiuvento2','Tuiuvaste',8,[1,0,1,1,1],'Uma batida de asa seca a roupa de um bairro.'],
  ['tuiuvento2','tuiuvento3','Tuiutempo',16,[1,1,1,1,1],'Leva a chuva no bico e entrega onde quiser.']
];
for(const[de,id,n,nv,so,x]of FORMAS){const b=BICHOS[de];b.ev=[id,nv];BICHOS[id]={...b,n,x,ev:undefined,at:b.at.map((v,i)=>v+so[i]),cd:b.cd+3}}
// Curumim x o Mundo. m2: não conta para o álbum do Brasil. Entram no fim para não mexer nos códigos antigos
Object.assign(BICHOS,{
  bisonte:{n:'Bisonteco',m2:'eua',t:'terra',at:[4,4,2,4,3],cd:5,g:[[1,'pedrada'],[1,'casca'],[5,'tremor'],[8,'soterrar']],x:'Come capim em tamanho família e pede para embrulhar o resto.'},
  copo:{n:'Copinho',m2:'eua',t:'agua',at:[3,3,4,3,4],cd:5,g:[[1,'jato'],[1,'ginga'],[5,'remanso'],[8,'pororoca']],x:'Noventa por cento gelo, dez por cento bebida. O refil é grátis.'},
  aguia:{n:'Aguieto',m2:'eua',t:'fogo',at:[4,2,5,3,3],cd:5,g:[[1,'fagulha'],[1,'ginga'],[5,'labareda'],[8,'coivara']],x:'Solta fogos quando fica feliz. E quando fica triste. E às terças.'},
  trovao:{n:'Pássaro-Trovão (Lendário)',m2:'eua',t:'vento',at:[7,6,7,7,7],cd:12,lenda:1,g:[[1,'rajada'],[1,'vendaval'],[1,'olhofuracao'],[1,'corteseco']],x:'Quando bate as asas, a pradaria inteira olha para cima. Mora na tempestade desde antes dos mapas.'},
  gorjetao:{velho:1,n:'Gorjetão',m2:'eua',t:'nenhum',at:[11,9,7,10,9],cd:99,chefe:1,gorjeta:1,vm:1.1,fc:2.7,g:[[1,'cardapio'],[1,'porcao'],[1,'taxaserv'],[1,'tremor']],x:'O Pé-Grande abriu um restaurante. A comida é boa. A conta é que ninguém nunca entendeu.'},
  tocororo:{n:'Tocorico',m2:'cuba',t:'vento',at:[4,2,5,3,4],cd:5,g:[[1,'rajada'],[1,'ginga'],[5,'rodopio'],[8,'vendaval']],x:'Vive de música e de fruta. Se a música para, ele reclama. Se a fruta acaba, também.'},
  caracol:{n:'Escargolé',m2:'franca',t:'terra',at:[3,5,1,5,4],cd:5,g:[[1,'pedrada'],[1,'casca'],[5,'tremor'],[8,'soterrar']],x:'Atrasado desde que nasceu, e a culpa é do trânsito.'},
  ursovar:{n:'Samurso',m2:'russia',t:'agua',at:[4,4,2,5,3],cd:5,g:[[1,'jato'],[1,'casca'],[5,'remanso'],[8,'pororoca']],x:'Tem chá quente na barriga e abre a torneira para os amigos.'},
  chitim:{n:'Chitapete',m2:'ira',t:'fogo',at:[5,2,6,3,2],cd:5,g:[[1,'fagulha'],[1,'ginga'],[5,'labareda'],[8,'coivara']],x:'O bicho mais rápido do deserto. Não aceita que pisem no tapete.'},
  pandim:{n:'Pandrone',m2:'china',t:'mata',at:[4,4,3,5,3],cd:5,g:[[1,'cipoada'],[1,'cantiga'],[5,'cipo'],[8,'seiva']],x:'Entrega em quinze minutos. Em dez, se tiver bambu.'},
  tanuki:{n:'Tanukombini',m2:'japao',t:'assombro',at:[4,3,4,4,4],cd:5,g:[[1,'susto'],[1,'ginga'],[5,'visagem'],[8,'pesadelo']],x:'Aberto 24 horas. Vira chaleira, estátua ou promoção.'},
  furinho:{n:'Furinho',m2:'centro',t:'terra',at:[5,4,3,4,4],cd:6,g:[[1,'pedrada'],[1,'casca'],[5,'tremor'],[8,'soterrar']],x:'Um dente só, mas muito dedicado.'},
  manjuari:{n:'Manjuarí (Lendário)',m2:'cuba',t:'agua',at:[7,7,5,8,7],cd:12,lenda:1,g:[[1,'jato'],[1,'pororoca'],[1,'trombario'],[1,'aguaviva']],x:'Já nadava quando inventaram a água. Conta a história, se você tiver uns milhões de anos.'},
  gargula:{n:'Gárgula (Lendário)',m2:'franca',t:'vento',at:[7,8,5,7,7],cd:12,lenda:1,g:[[1,'rajada'],[1,'vendaval'],[1,'olhofuracao'],[1,'corteseco']],x:'Oitocentos anos olhando para baixo. Tem opinião sobre todos os telhados.'},
  passarofogo:{n:'Pássaro de Fogo (Lendário)',m2:'russia',t:'fogo',at:[8,5,7,7,7],cd:12,lenda:1,g:[[1,'labareda'],[1,'coivara'],[1,'solapino'],[1,'setebrasas']],x:'Uma pena dele ilumina uma aldeia inteira. Ele sabe disso e não para de falar.'},
  karkadan:{n:'Karkadan (Lendário)',m2:'ira',t:'terra',at:[8,7,5,8,6],cd:12,lenda:1,g:[[1,'pedrada'],[1,'soterrar'],[1,'barranco'],[1,'terraengole']],x:'Unicórnio de meia tonelada. Só se acalma com o canto da pombinha.'},
  qilin:{n:'Qilin (Lendário)',m2:'china',t:'mata',at:[7,7,6,8,8],cd:12,lenda:1,g:[[1,'cipoada'],[1,'seiva'],[1,'matafechada'],[1,'raizantiga']],x:'Anda sobre a grama sem dobrar nenhuma folha. Pede licença para a sombra.'},
  baku:{n:'Baku (Lendário)',m2:'japao',t:'assombro',at:[7,6,6,8,8],cd:12,lenda:1,g:[[1,'visagem'],[1,'pesadelo'],[1,'sugasombra'],[1,'sonopesado']],x:'Come pesadelos. Prefere os de prova sem estudar, que são crocantes.'},
  apagao:{velho:1,n:'Apagão',m2:'cuba',t:'nenhum',at:[11,8,10,10,9],cd:99,chefe:1,vm:2.1,fc:1.95,truque:'apaga',g:[[1,'sombralonga'],[1,'redeluz'],[1,'susto'],[1,'visagem']],x:'O duende do rio juntou a luz da cidade num pote. Ele lê à noite e não quer pagar a conta.'},
  grevasca:{n:'Grevasca',m2:'franca',t:'nenhum',at:[11,12,6,11,10],cd:99,chefe:1,vm:2.6,vd:1.95,fc:1.95,truque:'greve',g:[[1,'dossie'],[1,'cascada'],[1,'tremor'],[1,'bote']],x:'A Tarasca está em greve contra as condições de trabalho dos monstros. E contra a greve dos outros.'},
  treisvias:{n:'Zmey Três-Vias',m2:'russia',t:'nenhum',at:[12,10,8,12,10],cd:99,chefe:1,vm:2.2,vd:1.8,fc:3.4,truque:'tresvias',g:[[1,'carimbao'],[1,'bafogelado'],[1,'labareda'],[1,'bote']],x:'Três cabeças, três carimbos, nenhum acordo sobre o almoço.'},
  simurgue:{velho:1,n:'Simurgue Faça-o-Favor',m2:'ira',t:'nenhum',at:[12,10,10,12,12],cd:99,chefe:1,vm:1.6,fc:2,truque:'cha',cada:4,gentil:1,g:[[1,'caudapavao'],[1,'profecia'],[1,'vendaval'],[1,'acalanto']],x:'A ave que já viu tudo e que não aceita nada antes da terceira insistência.'},
  nianfila:{velho:1,n:'Nian da Fila',m2:'china',t:'nenhum',at:[13,11,8,13,11],cd:99,chefe:1,vm:4.3,fc:2.35,fila:1,g:[[1,'furafila'],[1,'tambor'],[1,'queimada'],[1,'bote']],x:'Só atende por senha, e a senha só sai pelo código. O código está na barriga dele.'},
  kitsacola:{velho:1,n:'Kitsacola',m2:'japao',t:'nenhum',at:[13,10,12,12,13],cd:99,chefe:1,vm:4.2,fc:3.2,truque:'sacola',g:[[1,'novecaudas'],[1,'fogoraposa'],[1,'encanto'],[1,'visagem']],x:'Procura uma lixeira desde 1997. Cada cauda carrega uma sacola e uma opinião.'},
  furamundos:{n:'Rainha Fura-Mundos',m2:'centro',t:'nenhum',at:[14,12,9,14,13],cd:99,chefe:1,vm:4,vd:3.5,fc:1.95,truque:'poquando',cada:4,g:[[1,'espiral'],[1,'engolemundo'],[1,'cantodesaf'],[1,'terraengole']],x:'Cava desde antes de haver chão. Ninguém nunca perguntou se ela queria.'},
  // os chefes do mundo são sistemas de mandar, nunca o povo do lugar. Tudo inventado
  donao:{n:'Donão do Mundo',m2:'eua',t:'nenhum',at:[11,9,7,10,9],cd:99,chefe:1,vm:2.2,vd:1.1,fc:2.7,gorjeta:1,g:[[1,'cardapio'],[1,'porcao'],[1,'taxaserv'],[1,'tremor']],x:'Acordou um dia, olhou o planeta e disse: que quintal bonito eu tenho. Desde então, cobra aluguel.'},
  caimao:{n:'Caimão Comandante',m2:'cuba',t:'nenhum',at:[11,8,10,10,9],cd:99,chefe:1,vm:1.65,fc:2.1,truque:'racao',g:[[1,'discurso'],[1,'mordidao'],[1,'soterrar'],[1,'tremor']],x:'Divide tudo igualmente: a fome para todos, a despensa para ele.'},
  proibidao:{n:'Proibidão',m2:'ira',t:'nenhum',at:[12,10,10,12,12],cd:99,chefe:1,vm:3.6,vd:2.35,fc:2.4,truque:'proibe',g:[[1,'sermao'],[1,'milolhos'],[1,'pesadelo'],[1,'visagem']],x:'Diz que fala em nome do céu. O céu nunca confirmou.'},
  copiao:{n:'Copião',m2:'china',t:'nenhum',at:[13,11,8,13,11],cd:99,chefe:1,vm:3.9,vd:3,fc:2.35,truque:'eleicao',g:[[1,'printscreen'],[1,'linguausb'],[1,'copia'],[1,'bote']],x:'Copiou a planta, o parafuso e a assinatura do inventor. Ganhou a eleição contra ele mesmo e pediu recontagem.'},
  kame:{n:'Kame dos Juros',m2:'japao',t:'nenhum',at:[13,14,5,14,13],cd:99,chefe:1,vm:5,vd:3.3,fc:3,truque:'juro',g:[[1,'cascojuro'],[1,'bengala'],[1,'soterrar'],[1,'remanso']],x:'Tem 312 anos e é o estagiário do banco. Quando ele mexe na alavanca, o mundo inteiro escorrega.'},
  mecha:{n:'Smart Mecha',m2:'centro',t:'nenhum',at:[14,13,10,14,12],cd:99,chefe:1,vm:1,fc:1,g:[[1,'laserolho'],[1,'punhofog'],[1,'barrigada'],[1,'abracolata']],x:'Tem cocar de antenas e um rádio que só pega forró.'}
});
for(const[de,id,n,nv,so,x]of[
  ['bisonte','bisonte2','Bisontão',8,[1,1,0,1,1],'Usa chapéu para parecer mais alto. Já tem dois metros.'],['bisonte2','bisonte3','Rei Bisonte',16,[2,1,1,1,1],'Tem três montanhas nas costas e reclama só da do meio.'],
  ['copo','copo2','Copázio',8,[1,1,1,1,0],'O tamanho médio dele dá banho em duas pessoas.'],['copo2','copo3','Refilzão',16,[1,1,1,1,2],'Cabe uma piscina. O canudo tem salva-vidas.'],
  ['aguia','aguia2','Aguião',8,[1,0,1,1,1],'Treina discurso no espelho e chora no final.'],['aguia2','aguia3','Aguiota',16,[2,1,1,1,1],'Cobra pela sombra que faz no chão. E dá recibo.'],
  ['tocororo','tocororo2','Tocorumba',8,[1,0,1,1,1],'Dança antes, durante e depois da luta.'],['tocororo2','tocororo3','Tocororei',16,[1,1,2,1,1],'A cauda dele abre e o carnaval começa, em qualquer mês.'],
  ['caracol','caracol2','Escargrande',8,[1,1,0,1,1],'Colocou janela e chaminé. Está pensando em alugar.'],['caracol2','caracol3','Escargotel',16,[1,2,0,2,1],'Virou hotel. Café da manhã até as dez, sem exceção.'],
  ['ursovar','ursovar2','Samovurso',8,[1,1,0,1,1],'Serve chá para o inimigo antes de derrubar o inimigo.'],['ursovar2','ursovar3','Ursozar',16,[2,1,0,2,1],'Usa coroa, capa e três suéteres. É friorento.'],
  ['chitim','chitim2','Chitavoa',8,[1,0,1,1,1],'O tapete aprendeu a voar. Ela diz que foi ideia dela.'],['chitim2','chitim3','Chitassol',16,[2,1,1,1,1],'Corre tão rápido que chega antes do próprio calor.'],
  ['pandim','pandim2','Pandrelivery',8,[1,1,1,1,0],'Quatro hélices, duas entregas, nenhuma pressa.'],['pandim2','pandim3','Pandragão',16,[2,1,1,1,1],'Comeu bambu demais e nasceu bigode de dragão.'],
  ['tanuki','tanuki2','Tanukaraokê',8,[1,1,0,1,1],'Canta mal de propósito. É a técnica dele.'],['tanuki2','tanuki3','Tanukaiju',16,[1,1,1,2,1],'Cresceu quando ninguém estava olhando. A cidade notou.'],
  ['furinho','furinho2','Furadeiro',8,[1,1,1,1,1],'Entrou na parede para pendurar um quadro e saiu no vizinho.'],['furinho2','furinho3','Fura-Fundo',16,[2,1,1,1,1],'Cava em espiral porque em linha reta dá sono.']
]){const b=BICHOS[de];b.ev=[id,nv];BICHOS[id]={...b,n,x,ev:undefined,at:b.at.map((v,i)=>v+so[i]),cd:b.cd+3}}
// segunda família de cada país (v38). Sempre no fim: a ordem das criaturas faz parte do código de salvar
Object.assign(BICHOS,{
  pipoca:{n:'Pipoquito',m2:'eua',t:'vento',at:[4,2,5,3,4],cd:5,g:[[1,'rajada'],[1,'ginga'],[5,'rodopio'],[8,'vendaval']],x:'Ri tanto no cinema que estoura. Literalmente.'},
  calham:{n:'Calhambico',m2:'cuba',t:'fogo',at:[4,5,2,4,2],cd:5,g:[[1,'fagulha'],[1,'casca'],[5,'labareda'],[8,'coivara']],x:'Só pega no tranco. Depois que pega, não para nem para abastecer.'},
  queijo:{n:'Queijinfame',m2:'franca',t:'assombro',at:[4,3,3,4,4],cd:5,g:[[1,'susto'],[1,'cantiga'],[5,'visagem'],[8,'pesadelo']],x:'Fantasma de geladeira. Você sente antes de ver.'},
  matrio:{n:'Matriosquinha',m2:'russia',t:'mata',at:[3,4,3,5,3],cd:5,g:[[1,'cipoada'],[1,'cantiga'],[5,'cipo'],[8,'seiva']],x:'Tem outra dentro. E outra. A menor de todas é quem manda.'},
  persa:{n:'Persinha',m2:'ira',t:'terra',at:[4,4,3,3,4],cd:5,g:[[1,'pedrada'],[1,'ginga'],[5,'tremor'],[8,'soterrar']],x:'O deserto é a caixa de areia dela. Ninguém teve coragem de discordar.'},
  guioza:{n:'Guiozinho',m2:'china',t:'agua',at:[3,4,3,5,3],cd:5,g:[[1,'jato'],[1,'cantiga'],[5,'remanso'],[8,'pororoca']],x:'Macio por fora, fervendo por dentro. Igual a muita gente.'},
  onigiri:{n:'Onigirito',m2:'japao',t:'terra',at:[5,4,3,3,3],cd:5,g:[[1,'pedrada'],[1,'casca'],[5,'tremor'],[8,'soterrar']],x:'Um triângulo de arroz com código de honra. Só briga depois do almoço.'}
});
for(const[de,id,n,nv,so,x]of[
  ['pipoca','pipoca2','Pipocudo',8,[1,0,1,1,1],'Balde família. A família é ele.'],['pipoca2','pipoca3','Pipocalipse',16,[2,1,1,1,1],'O fim do mundo, com manteiga extra.'],
  ['calham','calham2','Calhambeque',8,[1,1,1,1,0],'Leva seis pessoas, um sofá e a mudança da vizinha.'],['calham2','calham3','Calhambrasa',16,[2,1,1,1,1],'O motor já pegou fogo tantas vezes que virou aquecedor.'],
  ['queijo','queijo2','Camembu',8,[1,1,0,1,1],'Usa boina para ficar invisível. Não funciona, por causa do cheiro.'],['queijo2','queijo3','Roquefantasma',16,[1,1,1,1,2],'Assombra três andares ao mesmo tempo. O quarto pediu mudança.'],
  ['matrio','matrio2','Matrioscona',8,[1,1,0,1,1],'Trouxe as filhas. As filhas trouxeram as filhas.'],['matrio2','matrio3','Matriarca',16,[1,1,1,2,1],'Sete gerações numa só. Todas acham que você está magrinho.'],
  ['persa','persa2','Persona',8,[1,1,1,0,1],'Escova o pelo cem vezes por dia. Alguém escova, no caso.'],['persa2','persa3','Persépoles',16,[2,1,1,1,1],'Mandou construir colunas para ter onde afiar a unha.'],
  ['guioza','guioza2','Guiozão',8,[1,1,0,1,1],'Mora na panela de bambu. O aluguel é pago em molho.'],['guioza2','guioza3','Vaporei',16,[1,1,1,2,1],'O vapor dele já ganhou forma, nome e opinião.'],
  ['onigiri','onigiri2','Onigironin',8,[1,1,1,1,0],'Andarilho sem mestre. Tem palito de dente no lugar da espada.'],['onigiri2','onigiri3','Onigishogun',16,[2,1,1,1,1],'Comanda um exército de marmitas.']
]){const b=BICHOS[de];b.ev=[id,nv];BICHOS[id]={...b,n,x,ev:undefined,at:b.at.map((v,i)=>v+so[i]),cd:b.cd+3}}
// posição na linha (1, 2 ou 3) e a linha completa de cada espécie
for(const k in BICHOS)if(!Object.values(BICHOS).some(b=>b.ev?.[0]===k)){const l=[k];while(BICHOS[l.at(-1)].ev)l.push(BICHOS[l.at(-1)].ev[0]);l.forEach((i,n)=>Object.assign(BICHOS[i],{fase:n+1,linha:l,g:[...BICHOS[i].g]}))}
const BASES=Object.keys(BICHOS).filter(k=>!BICHOS[k].m2&&BICHOS[k].fase===1&&!BICHOS[k].chefe&&!BICHOS[k].lenda);
const formaNoNivel=(id,lv)=>{while(BICHOS[id].ev&&lv>=BICHOS[id].ev[1])id=BICHOS[id].ev[0];return id};
for(const k in BICHOS)if(!BICHOS[k].chefe){BICHOS[k].g.push([13,FINAL[BICHOS[k].t]]);if(MUNDO2[BICHOS[k].t])BICHOS[k].g.push([65,MUNDO2[BICHOS[k].t][0]],[80,MUNDO2[BICHOS[k].t][1]])}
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
  {n:'Combo perfeito!',txt:'o dano inteiro sai em dobro, e volta 1 de Inspiração'}
];
const qualidade=(v,af)=>v===1?0:v===20?3:v+af<=4?0:v+af<=10?1:v+af<=17?2:3;
const chancesCombo=af=>{const c=[0,0,0,0];for(let v=1;v<=20;v++)c[qualidade(v,af)]+=5;return c};
// Itens lendários: cada chefe derruba um. Todos podem ficar equipados ao mesmo tempo
const LENDARIOS={
  maraca:{n:'Cachimbo da Paz',de:'Fullnay',txt:'Cada acerto do seu time rola 1d4. Deu 4, o rival fica em paz com o mundo, dorme e perde a próxima vez.'},
  muiraquita:{n:'Muiraquitã',de:'Boiúna',txt:'Cada boa defesa do seu time cura 1d6 + 1/4 do nível de quem se defendeu.'},
  berrante:{n:'Berrante da Boiada',de:'Minhocão',txt:'Seu time age primeiro na rodada e começa toda luta com 2 de Inspiração.'},
  pequi:{n:'Semente de Pequi',de:'Barão da Serra Elétrica',txt:'Uma vez por luta, quem levaria o golpe fatal fica com 1 de vida.'},
  caldeirao:{n:'Caldeirão da Cuca',de:'Cuca',txt:'As condições que seu time aplica duram uma rodada a mais e são mais difíceis de resistir.'},
  poncho:{n:'Poncho do Minuano',de:'Teiniaguá',txt:'Quem tem pedra já entra na luta com metade da carga do Despertar. E ninguém do seu time fica exposto.'},
  caneta:{n:'Caneta do Prefeito',de:'Dalva',txt:'Você carrega 6 monstros no time, em vez de 4. Se guardar a caneta, os que sobram vão para o refúgio.'},
  chapeu:{n:'Chapéu Estrelado',de:'Lampião e Maria Bonita',txt:'Seu time faz crítico com 19 ou 20 no dado, e cada crítico enche 1 ponto da carga do Despertar.'},
  semente:{n:'Semente do Brasil',de:'os dois vilões',txt:'No fim de cada rodada, quem está em campo no seu time recupera 5% da vida.'},
  sphone:{n:'Smart Phone',smart:1,de:'Donão do Mundo',txt:'Uma vez por luta, chame um monstro da reserva por vídeo: ele ataca sem entrar em campo, e você não perde a vez.'},
  swatch:{n:'Smart Watch',smart:1,de:'Caimão Comandante',txt:'Hora extra: a cada 3 rodadas, um monstro seu age duas vezes. A segunda sai com metade do dano.'},
  sglasses:{n:'Smart Glasses',smart:1,de:'Grevasca',txt:'+2 para acertar, e o 1 natural no ataque é rolado de novo.'},
  sjaqueta:{n:'Smart Jaqueta',smart:1,de:'Zmey Três-Vias',txt:'A primeira condição ruim de cada monstro, em cada luta, não pega.'},
  sdrone:{n:'Smart Drone',smart:1,de:'Proibidão',txt:'No fim de cada rodada, tira 4% da vida do rival mais inteiro. Em chefe, 2%.'},
  sia:{n:'Smart IA',smart:1,de:'Copião',txt:'As IAs dos metais agem toda rodada, e não a cada 2. Quem não tem IA ganha +1 nos dados.'},
  smecha:{n:'Smart Mecha',smart:1,de:'Kame dos Juros',txt:'A partir da 5ª rodada, uma vez por luta, o Curumim entra no robô e luta por 3 turnos no lugar de um monstro.'},
  ampulheta:{n:'Ampulheta de Quando',smart:1,de:'Rainha Fura-Mundos',txt:'Uma vez por luta, se o time inteiro cair, a última rodada é desfeita.'}
};
const ITENS={
  pix:{n:'PIX',txt:'Captura uma criatura selvagem com menos de 20% da vida (lendários: 10%)',p:20},
  garapa:{n:'Garapa',txt:'Cura 80% da vida',p:20},
  guarana:{n:'Guaraná',txt:'Remove condições e dá 1 Inspiração',p:30},
  rapadura:{n:'Rapadura',txt:'Reanima com metade da vida. Em quem está de pé: recarrega todos os golpes e soma 1 na carga do Despertar',p:50}
};

/* ---------- golpes verdadeiros ---------- */
// v: força de 1 a 4. Não rola acerto nem defesa: o dano dos dados entra inteiro, sem elemento e sem bloqueio. Sempre recarregam.
Object.assign(GOLPES,{
  labaviva:{n:'Língua de Fogo',t:'fogo',d:[2,8],h:0,r:1,v:1,c:'queimando'},
  setebrasas:{n:'Sete Brasas',t:'fogo',d:[3,8],h:0,r:1,v:2,c:'queimando'},
  coracaobrasa:{n:'Coração de Brasa',t:'fogo',d:[4,8],h:0,r:1,v:3,suga:1},
  solapino:{n:'Sol a Pino',t:'fogo',d:[5,8],h:0,r:1,v:4,c:'queimando'},
  aguaviva:{n:'Água-Viva',t:'agua',d:[2,8],h:0,r:1,v:1,c:'enredado'},
  trombario:{n:'Tromba do Rio',t:'agua',d:[3,8],h:0,r:1,v:2,c:'exposto'},
  encontroaguas:{n:'Encontro das Águas',t:'agua',d:[4,8],h:0,r:1,v:3,suga:1},
  diluvio:{n:'Dilúvio',t:'agua',d:[5,8],h:0,r:1,v:4,c:'enredado'},
  espinhofundo:{n:'Espinho Fundo',t:'mata',d:[2,8],h:0,r:1,v:1,c:'exposto'},
  raizantiga:{n:'Raiz Antiga',t:'mata',d:[3,8],h:0,r:1,v:2,suga:1},
  matafechada:{n:'Mata Fechada',t:'mata',d:[4,8],h:0,r:1,v:3,c:'enredado'},
  furiafloresta:{n:'Fúria da Floresta',t:'mata',d:[5,8],h:0,r:1,v:4,c:'enredado'},
  lascapedra:{n:'Lasca de Pedra',t:'terra',d:[2,8],h:0,r:1,v:1,c:'exposto'},
  rachachao:{n:'Racha-Chão',t:'terra',d:[3,8],h:0,r:1,v:2,c:'enredado'},
  barranco:{n:'Barranco Vivo',t:'terra',d:[4,8],h:0,r:1,v:3,suga:1},
  terraengole:{n:'Terra Que Engole',t:'terra',d:[5,8],h:0,r:1,v:4,c:'enredado'},
  corteseco:{n:'Corte Seco',t:'vento',d:[2,8],h:0,r:1,v:1,c:'exposto'},
  assobiosaci:{n:'Assobio do Saci',t:'vento',d:[3,8],h:0,r:1,v:2,c:'enredado'},
  olhofuracao:{n:'Olho do Furacão',t:'vento',d:[4,8],h:0,r:1,v:3,suga:1},
  milventos:{n:'Mil Ventos',t:'vento',d:[5,8],h:0,r:1,v:4,c:'exposto'},
  arrepio:{n:'Arrepio',t:'assombro',d:[2,8],h:0,r:1,v:1,c:'exposto'},
  sugasombra:{n:'Suga-Sombra',t:'assombro',d:[3,8],h:0,r:1,v:2,suga:1},
  sonopesado:{n:'Sono Pesado',t:'assombro',d:[4,8],h:0,r:1,v:3,c:'dormindo'},
  eclipse:{n:'Eclipse',t:'assombro',d:[5,8],h:0,r:1,v:4,c:'dormindo'}
});
const VERDADEIROS={fogo:['labaviva','setebrasas','coracaobrasa','solapino'],
  agua:['aguaviva','trombario','encontroaguas','diluvio'],
  mata:['espinhofundo','raizantiga','matafechada','furiafloresta'],
  terra:['lascapedra','rachachao','barranco','terraengole'],
  vento:['corteseco','assobiosaci','olhofuracao','milventos'],
  assombro:['arrepio','sugasombra','sonopesado','eclipse']},NIVEL_VERD=[16,28,40,52];
const verdadeirosDe=id=>(VERDADEIROS[BICHOS[id].t]||[]).map((k,i)=>[NIVEL_VERD[i],k]);
// tudo que a criatura já pode usar no nível em que está, incluindo o que esqueceu
const sabe=c=>[...new Set([...(BICHOS[c.id].linha||[c.id]).slice(0,BICHOS[c.id].fase||1).flatMap(i=>BICHOS[i].g),...BICHOS[c.id].g,...verdadeirosDe(c.id)].filter(g=>g[0]<=c.lv).map(g=>g[1]))];

/* ---------- pedras e Despertar ---------- */
// uma pedra por elemento, em 3 qualidades. 3 iguais viram uma melhor. Só forma final (ou lendário) usa, e só a do próprio elemento
const PEDRAS={fogo:{n:'Rubi',m:1},agua:{n:'Safira'},mata:{n:'Esmeralda'},terra:{n:'Topázio',m:1},vento:{n:'Turmalina'},assombro:{n:'Ametista'}};
const QUALI=[null,{n:'Bruta',m:'Bruto',x:1},{n:'Polida',m:'Polido',x:1.2},{n:'Lapidada',m:'Lapidado',x:1.4},
  // do 4 em diante são os metais do Curumim x o Mundo: bruto, lapidado e, no fim, uma IA com mania própria.
  // Pedra e metal vão juntos no mesmo monstro (c.pd e c.mt): a pedra ataca, o metal defende
  // df: bônus nos dados de defesa. vd: quanto passa do dano verdadeiro e do Despertar. fir: chance de barrar um efeito ruim
  {n:'bruto',df:1,vd:.85,fir:.25},{n:'lapidado',df:2,vd:.75,fir:.5},{n:'IA',df:3,vd:.65,fir:.75}];
const metalDe=c=>c.mt>3&&QUALI[c.mt]||null,porc=v=>Math.round(v*100)+'%',txtMetal=q=>`+${QUALI[q].df} na defesa, −${porc(1-QUALI[q].vd)} de dano verdadeiro e de Despertar, ${porc(QUALI[q].fir)} de chance de barrar efeito ruim`;
const METAIS={fogo:{n:'Cobre',ia:'FAÍSCA',cor:['#e8864a','#ffd0a0','#8a3c1c'],diz:['É URGENTE! Tudo é urgente!','Já fiz! Já mandei! Já me arrependi!']},agua:{n:'Prata',ia:'GOTA',cor:['#cfd8e8','#ffffff','#7a88a4'],diz:['Desculpa. Vou atacar agora. Desculpa.','Com licença, isto vai doer. Perdão.']},mata:{n:'Zinco',ia:'BROTO',cor:['#8fb8a0','#dff4e4','#4a705c'],diz:['Você já bebeu água hoje?','Coluna reta, por favor. Agora pode bater.']},terra:{n:'Ferro',ia:'TIJOLO',cor:['#8a8490','#cfcad4','#48424e'],diz:['Não.','Não. ...Tá.']},vento:{n:'Titânio',ia:'BRISA',cor:['#a8c4d8','#eefaff','#5a7a94'],diz:['Ataca pela esquerda, e por falar em esquerda, viu a novela?','Eu ia dizer uma coisa muito impor... olha, um passarinho!']},assombro:{n:'Mercúrio',ia:'BUUU',cor:['#b8a4d8','#f4ecff','#6a549a'],diz:['Buuu. Assustou? E agora?','BUUU! ...Eu avisei antes, né? Estraguei.']}};
const nomePedra=(t,q)=>q>5?`IA ${METAIS[t].ia}`:q>3?`${METAIS[t].n} ${/a$/.test(METAIS[t].n)?QUALI[q].n.replace(/o$/,'a'):QUALI[q].n}`:`${PEDRAS[t].n} ${PEDRAS[t].m?QUALI[q].m:QUALI[q].n}`;
const ehFinal=id=>!BICHOS[id].ev&&!BICHOS[id].chefe;
const CARGA=4,PEDRA_CHANCE=.3,PEDRA_CERTA=3; // turnos para encher; chance por selvagem vencido; a 3ª luta sem achar é certa
const EF_DESP={fogo:'queimando',agua:'enredado',mata:'enredado',terra:'exposto',vento:'exposto',assombro:'dormindo'};
// ---------- cartas do Curumim x o Mundo ----------
// 5 espaços por monstro, só do elemento dele. A cada ataque um espaço é sorteado; se tiver carta, ela vale naquele golpe.
// d: dano; e: seus dados; r: dados do rival; c: condição; cura; dois: rola duas vezes; bis: ataca de novo; escudo: próximo dano recebido
const CARTAS={
  fogo1:{n:'Brasa',txt:'+10% de dano neste golpe',d:1.1},fogo2:{n:'Labareda Viva',txt:'+20% de dano e deixa queimando',d:1.2,c:'queimando'},fogo3:{n:'Incêndio',txt:'+35% de dano e todos os rivais queimam',d:1.35,c:'queimando',todos:1},
  agua1:{n:'Garoa',txt:'Cura 4% da sua vida',cura:.04},agua2:{n:'Maré Mansa',txt:'Cura 8% e tira uma condição ruim',cura:.08,limpa:1},agua3:{n:'Dilúvio',txt:'Cura 12%, e o rival perde 3 nos dados',cura:.12,r:-3},
  mata1:{n:'Broto',txt:'+1 em todos os seus dados na rodada',e:1},mata2:{n:'Cipó',txt:'O rival perde 2 nos dados na rodada',r:-2},mata3:{n:'Floresta',txt:'+15% de dano, e o rival perde a próxima vez',d:1.15,dorme:1},
  terra1:{n:'Poeira',txt:'O rival perde 1 nos dados na rodada',r:-1},terra2:{n:'Barranco',txt:'O próximo dano que você levar cai pela metade',escudo:.5},terra3:{n:'Terremoto',txt:'+25% de dano e deixa o rival exposto',d:1.25,c:'exposto'},
  vento1:{n:'Brisa',txt:'+1 em todos os seus dados na rodada',e:1},vento2:{n:'Rajada',txt:'Rola o acerto duas vezes e fica com o melhor',dois:1},vento3:{n:'Furacão',txt:'Ataca de novo com 40% do dano',bis:.4},
  assombro1:{n:'Susto',txt:'O rival perde 1 nos dados na rodada',r:-1},assombro2:{n:'Arrepio',txt:'O rival perde 3 nos dados na rodada',r:-3},assombro3:{n:'Pesadelo',txt:'O rival, confuso, bate em si mesmo',espelho:1}
};
const CTS=Object.keys(CARTAS),RARO=[null,{n:'Comum',cor:'#8a94a8'},{n:'Rara',cor:'#2f7fe8'},{n:'Lendária',cor:'#e8a01e'}],CARTA_CHANCE=.25,CARTA_CERTA=3;
// no máximo uma lendária por monstro
const soUmaLendaria=l=>{let n=0;return l.filter(k=>k.slice(-1)!=='3'||!n++)};
// itens equipados viram lista limpa e uma chave curta, sempre na mesma ordem
const listaItens=e=>Object.keys(LENDARIOS).filter(k=>[].concat(e||[]).includes(k)),chaveItens=e=>typeof e==='string'?e:listaItens(e).join('+');

// aliados do Acordão: personagens inventados, um para cada mania
const ALIADOS={
  toga:{n:'Doutor Toga',g:'acimalei',socorro:'DOUTOR! ELES ESTÃO ME OBRIGANDO A LER O CONTRATO!',diz:'Lei? Eu moro dois andares acima dela. E sem elevador.'},
  imposto:{n:'Seu Imposteiro',g:'impostos',socorro:'IMPOSTEIRO! O CAIXA ESVAZIOU! ENCHE DE NOVO!',diz:'Respirou? Dois por cento. Suspirou? Aí já é serviço.'},
  nobre:{n:'Nobre Dobrinha',g:'salario',socorro:'NOBRE COLEGA! TEM VOTAÇÃO SURPRESA!',diz:'Votei sim. Para mim. Duas vezes. Uma salva de palmas!'}
};
const ACORDAO={golpes:['bote','abraco','comprav','auxilios','propaganda','narrdir','narresq','emissao','divida','pacote'],grandes:['dolaralto','hiperinflacao','jurosaltos','dominancia'],aliados:['toga','imposto','nobre']};
