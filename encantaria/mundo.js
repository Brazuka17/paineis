// Mapas da campanha, todos de 18x22. G passagem e P ponte (só abrem depois do chefe), T árvore, "," mato alto, = trilha, ~ água, f flor, H casa, V barraca, # cerca, . grama
const CLAREIRA=`TTTTTTTTGGTTTTTTTT
TTTTTT......TTTTTT
TTTTT...==...TTTTT
TTTT....==....TTTT
TTTTTTT.==.TTTTTTT
TT,,,,T.==.T~~~~TT
T,,,,,,.==..~~~~~T
T,,,,,,.==..~~~~~T
T.,,,,..==...~~~.T
T..,,.f.======...T
T.ff....======###T
T.f.====....==...T
T###====fff.==,,,T
T~~..==..T..==,,,T
T~~~.==.TTT.==,,,T
T~~..==..T..==,,,T
T....========...,T
T.HHH==.VVV.==ff.T
T.HHH==.f...==###T
T....===========.T
TT..f.......f..TTT
TTTTTTTTTTTTTTTTTT`.split('\n');
const AMAZONIA=`TTTTTTTTGGTTTTTTTT
TTT~~~~~PP~~~~~TTT
TT~~~~~~PP~~~~~~TT
TT~~~......~~~~~TT
TTT~~..==..~~~~TTT
TTTTTT.==.TTTTTTTT
TT,,,T.==.T,,,,,TT
T,,,,,.==..,,,,,,T
T,,,,,.==..,,,,,,T
T,,,,..==...,,,,.T
T~~..======....~~T
T~~~.====.===.~~~T
T~~~.==....==.~~~T
T~~..==.TTT==..~~T
T.,,.==.TTT==.,,.T
T,,,.==.TTT==,,,,T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
const PANTANAL=`TTTTTTTTGGTTTTTTTT
TT~~~~~......~~~TT
T~~~~...==...~~~~T
T~~~....==....~~~T
T~~..,,.==.,,..~~T
T~..,,,.==.,,,,.~T
T...,,,.==.,,,,..T
T~~..,..==..,,...T
T~~~....==...~~~~T
T~~~~==.==.==~~~~T
T~~~.======...~~~T
T..,,.====.===...T
T.,,,.==....==.,.T
T,,,..==TTT.==,,,T
T,,..~==TTT.==,,~T
T~~..~==TTT.==.~~T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
const CERRADO=`TTTTTTTTGGTTTTTTTT
TTT..........TTTTT
TT.....==.....,TTT
T,,....==....,,,TT
T,,,,..==...,,,,.T
T,,,,..==..,,,,,.T
TT,,...==...,,,.TT
TTT....==......TTT
TT.....===.....~~T
T.,,...====....~~T
T.,,,.======..~~~T
T..,,.====.===...T
T.....==....==.,.T
T,,,..==TTT.==,,,T
T,,,..==TTT.==,,,T
T.,,..==TTT.==.,.T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
const ATLANTICA=`TTTTTTTTGGTTTTTTTT
TTTT..........TTTT
TTT,...==...,,,TTT
TT,,...==...,,,,TT
T,,,..~~~~..,,,,.T
T,,...~~~~...,,..T
T~~...==.==...~~~T
T~~~..==.==..~~~~T
T~~~..======.~~~~T
TT~~...====...~~TT
T.,,...====...,,.T
T,,,,..====..,,,,T
T,,,,.==..==.,,,,T
T.,,..==TTT.==,,,T
T~~...==TTT.==,,.T
T~~~..==TTT.==~~~T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
const PAMPA=`TTTTTTTTGGTTTTTTTT
TT..............TT
T......====......T
T..,,..====..,,..T
T.,,,...==...,,,.T
T.,,,...==...,,,.T
T..,,...==....,..T
TT......==......TT
T##.###.==.###.##T
T.....======..~~~T
T.,,..======.~~~~T
T,,,,..====..~~~~T
T,,,,.==..==..~~.T
T.,,..==TTT.==,,,T
T.....==TTT.==,,,T
T..f..==TTT.==.,.T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
const CAATINGA=`TTTTTTTTGGTTTTTTTT
TT......==......TT
T......====......T
T..,,..====..,,..T
T.,,,...==...,,,.T
T.,,,...==...,,,.T
T..,,...==....,..T
TT......==......TT
T##.###.==.###.##T
T.....======.....T
T.,,..======..,,.T
T,,,,..====..,,,.T
T,,,,.==..==.,,,.T
T.,,..==TTT.==,,.T
T.....==TTT.==~~.T
T..f..==TTT.==~~~T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
const EUA=`TTTTTTTTGGTTTTTTTT
TT..f...==...f..TT
T......====......T
T..,,..====..,,..T
T.,,,,..==..,,,,.T
T.,,,,..==..,,,,.T
T..,,...==...,,..T
T.......==.......T
T##.####==####.##T
T......====......T
T.,,,..====..,,,.T
T,,,,,..==..,,,,,T
T,,,,,..==..,,,,,T
T.,,,...==...,,,.T
T.......==.......T
T..f..======..f..T
T....========....T
T.HHH==.VVV.==...T
T.HHH==.f...==.AAT
T....=========.AAT
TT..f...==..f..AAT
TTTTTTTTGGTTTTTTTT`.split('\n');
const BRASILIA=`TTTTTTTTGGTTTTTTTT
TT..f..====..f..TT
T......====......T
T.,,.f.====.f.,,.T
T.,,...====...,,.T
THHHH..====..HHHHT
THHHH..====..HHHHT
T.==...====...==.T
T.=============..T
T.,,...====.HHHH.T
T.,,...====.HHHH.T
T.~~...====..==..T
T~~~~..=========.T
T~~~..==TTT.==,,.T
T.~~..==TTT.==,,,T
T..f..==TTT.==,,.T
T....========....T
T.HHH==.VVV.==ff.T
T.HHH==.f...==..TT
T....===========.T
TT..f...==..f..TTT
TTTTTTTTGGTTTTTTTT`.split('\n');
// quem acha a caneta na mata. Não mora em mapa nenhum: vem até você
const DALVA={id:'dalva',n:'Dalva',cor:['#d868b8','#2f9aa6','#a8714a']};
const MW=18,MH=22,Q=16;
// NPCs: rastreadores desafiam quem fala com eles
const GENTE_CLAREIRA=[
  {id:'agiota1',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro1',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'nila',cura:1,x:4,y:19,n:'Dona Nilá',cor:['#e9d8ad','#7650b5','#5a3a2a']},
  {id:'ze',loja:1,x:9,y:18,n:'Seu Zé',cor:['#c8402e','#f3e3b4','#8a5a3c']},
  {id:'jurema',x:11,y:11,n:'Jurema',cor:['#358f45','#ffc93a','#7a4c2c'],time:[['tatuira',6],['ararajo',6]],pr:40,diz:'Dupla que se dá bem bate mais forte. Dupla que briga só atrapalha. Quer ver?',fim:'Lute sempre com a mesma dupla: o laço cresce e o combo desanda menos.'},
  {id:'bento',x:7,y:11,n:'Bento',cor:['#2c7fd1','#2a1a2e','#c08d62'],time:[['capibrejo',9],['redemunho',9],['tatuira',9]],pr:60,diz:'Eu bloqueio tudo. Nunca precisei esquivar na vida.',fim:'Tá. Talvez esquivar sirva para alguma coisa.'},
  {id:'caio',x:10,y:5,n:'Caiçara',cor:['#2a1a2e','#d8452b','#a8714a'],time:[['jaguareu',11],['jacarumbo',11],['guaralume',11],['murucuta',11]],pr:90,diz:'Lá em cima dorme um gigante. Primeiro, passe por mim.',fim:'Pode subir. Leve garapa. Muita garapa.'},
  {id:'placa',x:7,y:18,n:'Placa',placa:1,diz:'Aldeia do Curumim. Mato da direita: nível 2 a 4. Mato da esquerda: nível 6 ou mais, e cresce com o seu time. Ao norte: não acorde o gigante.'},
  {id:'chefe',x:8,y:2,n:'Fullnay',bicho:'mapingor',item:'maraca',time:[['mapingor',14]],pr:200,diz:'O chão treme. Um olho enorme se abre e encara você.',dica:'Vá com quatro companheiros no nível 13 ou mais.',
    vitoria:['O gigante boceja, coça a barriga e olha para você de outro jeito.','Fullnay: Me pagaram para fechar a trilha. Disseram que a mata já tinha dono.','Fullnay: Não vi o rosto de ninguém. Só um papel, com um carimbo de Brasília.','Primeira pista! E Fullnay deixa com você um item lendário: o Cachimbo da Paz. Ele já fica equipado.','A trilha para a Amazônia está aberta.','Fullnay sobe para a clareira da direita. Parece que ele quer brincar mais uma vez.']},
  {id:'fullnay1',x:10,y:2,n:'Fullnay',bicho:'fullnayz',lenda:15,depois:'chefe',diz:'Fullnay está de bom humor, e isso é ainda mais assustador. O pelo dele brilha feito ouro.'}
];
// criaturas soltas no mato: dá para ver quem é e escolher a luta
const ZONAS_CLAREIRA=[{x0:12,y0:11,x1:17,y1:17,lv:[2,4],b:['tatuira','capibrejo','ararajo','ipezim','tuiuvento','tamanduque'],raro:'jacarumbo',n:4},{x0:1,y0:5,x1:7,y1:9,lv:[6,9],sobe:1,b:['redemunho','murucuta','guaralume','ipezim','ararajo','tamanduque'],raro:'jaguareu',muito:'mulabrasa',n:5}];
const GENTE_AMAZONIA=[
  {id:'agiota2',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro2',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'araci',cura:1,x:4,y:19,n:'Araci',cor:['#7650b5','#e9d8ad','#7a4c2c'],diz:'Araci: Passei um café agora. Beba na sombra da samaúma. Pronto, todos com a vida cheia.'},
  {id:'tonho',loja:1,x:9,y:18,n:'Seu Tonho',cor:['#2c7fd1','#f3e3b4','#5a3a2a']},
  {id:'caua',x:11,y:10,n:'Cauã',cor:['#d8452b','#358f45','#8a5a3c'],time:[['piranhim',16],['saporim',16]],pr:110,diz:'De noite a cerca anda. Eu vi. Mostre que você sabe se defender.',fim:'A cerca anda porque alguém empurra. Pergunte ao rio.'},
  {id:'moema',x:4,y:10,n:'Moema',cor:['#ffc93a','#7650b5','#a8714a'],time:[['preguim',18],['botinho',18],['tuiuvento',18]],pr:130,diz:'Os botes não chegam mais na aldeia. Alguma coisa vira todos eles.',fim:'Não troque na hora errada: quando a Cobra aperta, ninguém sai.'},
  {id:'taina',x:10,y:7,n:'Tainá',cor:['#2a1a2e','#2f9aa6','#6a4028'],time:[['jaguareu',19],['piranhim',19],['preguim',19],['ararajo',19]],pr:160,diz:'Duas luzes na água, toda noite. Não é barco. Passe por mim antes de olhar para elas.',fim:'Vá. E se as luzes piscarem, bloqueie.'},
  {id:'placa2',x:7,y:18,n:'Placa',placa:1,diz:'Amazônia. Mato alto: nível 13 ou mais, e cresce com o seu time. Ao norte, o rio das duas luzes.'},
  {id:'boiuna',x:7,y:3,n:'Boiúna',bicho:'boiuna',item:'muiraquita',time:[['boiuna',20]],pr:350,diz:'Duas luzes acendem no meio do rio. Elas piscam. Não é um barco.',dica:'O Abraço da Cobra impede a troca: comece com quem aguenta. Vá com quatro companheiros no nível 20 ou mais.',
    vitoria:['A Boiúna solta o rio, e os botes voltam a passar.','Boiúna: Encheram meu rio de cerca e disseram que foi o seu povo. Eu acreditei.','Boiúna: Quem pagou veio de paletó, em dois carros pretos. Um fingia que não conhecia o outro.','Segunda pista! E a Boiúna entrega o Muiraquitã, o amuleto do rio. Ele já fica equipado.','Alguma coisa pintada se mexe no mato da direita. A mata está olhando para você.']},
  {id:'onca1',x:14,y:8,n:'Onça-pintada',bicho:'oncapintada',lenda:22,depois:'boiuna',diz:'O mato fica quieto. A Onça-pintada sai da sombra e mede você, sem pressa.'}
];
const GENTE_PANTANAL=[
  {id:'agiota3',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro3',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'zefa',cura:1,x:4,y:19,n:'Dona Zefa',cor:['#e9d8ad','#2f9aa6','#6a4028'],diz:'Dona Zefa: Puxa um banco e toma esse café, que está forte. Pronto, todos com a vida cheia.'},
  {id:'dito',loja:1,x:9,y:18,n:'Seu Dito',cor:['#a4683a','#f3e3b4','#8a5a3c']},
  {id:'juvenal',x:12,y:10,n:'Juvenal',cor:['#a4683a','#d8452b','#8a5a3c'],time:[['garrotim',23],['ariranim',23]],pr:180,diz:'Perdi meio pasto para a cerca nova. Boi nenhum passa. Vamos ver se você passa.',fim:'Quem cercou não era daqui. Falava bonito e não sabia o nome de um bicho.'},
  {id:'rosa',x:4,y:10,n:'Rosa',cor:['#d868b8','#2f8f45','#a8714a'],time:[['quatim',24],['tuiuvento',24],['capibrejo',24]],pr:210,diz:'Os barrancos estão caindo para dentro. Tem alguém cavando embaixo da gente.',fim:'Quando o chão ficar quieto demais, cure o time. É aí que ele volta.'},
  {id:'teodoro',x:10,y:7,n:'Teodoro',cor:['#2a1a2e','#ffc93a','#6a4028'],time:[['jacarumbo',25],['garrotim',25],['ariranim',25],['quatim',25]],pr:250,diz:'Toco boiada há quarenta anos e nunca vi o chão andar. Agora vejo toda noite.',fim:'Meu berrante? Ele engoliu. Se achar, fique com ele.'},
  {id:'placa3',x:7,y:18,n:'Placa',placa:1,diz:'Pantanal. Mato alto: nível 21 ou mais, e cresce com o seu time. Ao norte, terra fofa: pise devagar.'},
  {id:'minhocao',x:8,y:2,n:'Minhocão',bicho:'minhocao',item:'berrante',time:[['minhocao',27]],pr:500,diz:'O chão respira. A terra abre, e uma boca cheia de dentes sobe devagar.',dica:'Quando ele mergulha, nenhum golpe alcança: use essa rodada para curar, trocar ou se proteger. Ao emergir, ele machuca até a reserva. Vá no nível 27 ou mais.',
    vitoria:['O Minhocão amolece, e os barrancos param de cair.','Minhocão: Me deram terra para comer. Disseram que era terra sem dono. Tinha gosto de roça, de casa, de gente.','Minhocão: Assinaram um papel em cima do meu lombo. Eram dois. Brigavam na frente dos outros e riam juntos quando a porta fechava.','Terceira pista! E de dentro dele sai o Berrante da Boiada. Ele já fica equipado.','Entre as flores da água, um par de galhadas aparece e some. Alguém veio agradecer.']},
  {id:'cervo1',x:13,y:5,n:'Cervo-do-pantanal',bicho:'cervopan',lenda:28,depois:'minhocao',diz:'A água fica parada feito espelho. O Cervo-do-pantanal levanta a cabeça e espera por você.'}
];
const ZONAS_PANTANAL=[{x0:3,y0:4,x1:7,y1:8,lv:[21,24],sobe:1,b:['garrotim','quatim','tuiuvento','ararajo'],raro:'jaguareu',muito:'botinho',n:4},{x0:11,y0:4,x1:16,y1:8,lv:[21,24],sobe:1,b:['ariranim','garrotim','quatim','capibrejo'],raro:'tamanduque',n:4},{x0:1,y0:11,x1:6,y1:15,lv:[20,22],sobe:1,b:['quatim','ariranim','capibrejo','tuiuvento'],raro:'jacarumbo',n:3},{x0:14,y0:12,x1:17,y1:15,lv:[20,22],sobe:1,b:['garrotim','ariranim','quatim'],raro:'piranhim',n:2}];
const GENTE_CERRADO=[
  {id:'agiota4',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro4',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'cora',cura:1,x:4,y:19,n:'Dona Cora',cor:['#ffc93a','#d8452b','#7a4c2c'],diz:'Dona Cora: Café coado no pano, do jeito que é bom. Pronto, todos com a vida cheia.'},
  {id:'zeca',loja:1,x:9,y:18,n:'Zeca Pequi',cor:['#358f45','#ffc93a','#8a5a3c']},
  {id:'dora',x:12,y:9,n:'Dora',cor:['#2f9aa6','#ffc93a','#8a5a3c'],time:[['seriemim',30],['pequinho',30]],pr:280,diz:'Aqui tinha sombra. Cadê? Só ouço motor. Se você aguenta o tranco, me mostre.',fim:'Contra o fogo, leve quem é de Fogo. Ele não sente o campo queimar.'},
  {id:'tiao',x:4,y:8,n:'Tião',cor:['#a4683a','#358f45','#6a4028'],time:[['cupinzim',31],['tamanduque',31],['guaralume',31]],pr:320,diz:'Os cupinzeiros acendem de noite para avisar os bichos: lá vem a serra.',fim:'Trinta metros de raiz para baixo. Por isso o Cerrado sempre volta.'},
  {id:'luzia',x:10,y:6,n:'Luzia',cor:['#7650b5','#f3e3b4','#a8714a'],time:[['pequinho',33],['seriemim',33],['cupinzim',33],['mulabrasa',33]],pr:380,diz:'Eu conto as árvores que faltam. Hoje perdi a conta. Prove que você não veio cortar.',fim:'O Barão está lá em cima, rindo com a máquina ligada. Desligue.'},
  {id:'placa4',x:7,y:18,n:'Placa',placa:1,diz:'Cerrado. Mato alto: nível 28 ou mais, e cresce com o seu time. Ao norte, cheiro de fumaça e barulho de motor.'},
  {id:'barao',x:7,y:2,n:'Barão da Serra Elétrica',bicho:'barao',item:'pequi',time:[['barao',35]],pr:700,diz:'Barão: Mais um moleque no meu pasto! Isso aqui não é mato, é futuro. FUTURO! Liga a serra!',dica:'Ele põe fogo no campo: no fim de cada rodada, todos do seu time perdem vida, menos quem é de Fogo. Vá no nível 34 ou mais.',
    vitoria:['O motor engasga, tosse e morre. Pela primeira vez em anos, dá para ouvir a seriema.','Barão: Eu só corto onde me mandam! A escritura chega pronta, com carimbo e tudo.','Barão: Quem assina? Dois. Um eu chamo de sócio, o outro também. Eles é que não sabem que eu sei.','Quarta pista! No bolso do Barão havia uma Semente de Pequi, a última. Agora é sua. Ela já fica equipada.','A noite cai e as estrelas do céu se juntam no formato de uma ave. Uma delas desce no mato da direita.']},
  {id:'ema1',x:13,y:4,n:'Ema Celeste',bicho:'emaceleste',lenda:36,depois:'barao',diz:'A Ema Celeste pisa sem amassar o capim. Tem um céu inteiro nas penas dela.'}
];
const ZONAS_CERRADO=[{x0:1,y0:3,x1:6,y1:7,lv:[28,31],sobe:1,b:['seriemim','cupinzim','guaralume','pequinho'],raro:'mulabrasa',muito:'brasito',n:4},{x0:11,y0:2,x1:16,y1:7,lv:[28,31],sobe:1,b:['pequinho','seriemim','cupinzim','tatuira'],raro:'quatim',n:4},{x0:1,y0:9,x1:5,y1:16,lv:[27,29],sobe:1,b:['cupinzim','tamanduque','seriemim'],raro:'jaguareu',n:3},{x0:14,y0:12,x1:17,y1:16,lv:[27,29],sobe:1,b:['pequinho','cupinzim','ararajo'],raro:'garrotim',n:2}];
const GENTE_ATLANTICA=[
  {id:'agiota5',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro5',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'nair',cura:1,x:4,y:19,n:'Vó Nair',cor:['#d890e0','#358f45','#c08d62'],diz:'Vó Nair: Toma o café todo, que nesta serra não é bom dormir. Pronto, vida cheia.'},
  {id:'chico',loja:1,x:9,y:18,n:'Chico Banana',cor:['#ffc93a','#358f45','#8a5a3c']},
  {id:'lia',x:4,y:9,n:'Lia',cor:['#2f9aa6','#d868b8','#a8714a'],time:[['guaiamim',36],['beijim',36]],pr:430,diz:'O mangue encolheu tanto que os caranguejos fazem fila. Lute comigo, quero saber se ainda dá para confiar em alguém.',fim:'Sobrou um pedacinho de mata em cada dez. É esse pedacinho que ela guarda dormindo.'},
  {id:'rui',x:12,y:9,n:'Rui',cor:['#c8402e','#2a1a2e','#8a5a3c'],time:[['bugim',37],['ipezim',37],['redemunho',37]],pr:480,diz:'Meu irmão deitou na rede faz três dias e não acorda. Só ouço uma cantiga lá de cima.',fim:'Se os seus golpes virarem outra coisa, não se assuste. Use o que der e espere passar.'},
  {id:'otto',x:11,y:5,n:'Otto',cor:['#7650b5','#ffc93a','#c08d62'],time:[['beijim',39],['guaiamim',39],['bugim',39],['curupinho',39]],pr:560,diz:'Estudo mariposas há vinte anos. A que mora ali em cima tem o tamanho de uma casa. Tem certeza?',fim:'Troque quem dormir. Reserva acordada vale mais que campeão roncando.'},
  {id:'placa5',x:7,y:18,n:'Placa',placa:1,diz:'Mata Atlântica. Mato alto: nível 34 ou mais, e cresce com o seu time. Ao norte: não cochile.'},
  {id:'cuca',x:7,y:2,n:'Cuca',bicho:'cuca',item:'caldeirao',time:[['cuca',42]],pr:950,diz:'Cuca: Nana, menino, nana... Tão longe de casa, tão cansado. Deita aqui. Só um pouquinho.',dica:'Ela faz dormir e, com o Troca-Feitiço, embaralha seus golpes por duas rodadas. Tenha reservas de vida cheia. Vá no nível 41 ou mais.',
    vitoria:['A cantiga para. Pela serra inteira, gente e bicho bocejam e abrem os olhos.','Cuca: Me pediram para fazer o povo dormir enquanto mediam a terra. Eu gosto de silêncio. Não gosto é de mentira.','Cuca: Vi o mapa deles. A mata toda fatiada feito bolo, com dois garfos espetados no meio.','Quinta pista! A Cuca deixa com você o Caldeirão dela. Ele já fica equipado.','No mato da direita, um pelo dourado brilha entre as folhas e faz careta para você.','A trilha ao norte se abre num campo sem fim: o Pampa.']},
  {id:'mico1',x:13,y:3,n:'Mico-leão-dourado',bicho:'micodourado',lenda:43,depois:'cuca',diz:'O Mico-leão-dourado imita o seu passo, o seu susto e a sua cara. Depois ri.'}
];
const ZONAS_ATLANTICA=[{x0:1,y0:2,x1:5,y1:6,lv:[34,37],sobe:1,b:['bugim','beijim','curupinho','ipezim'],raro:'murucuta',n:4},{x0:12,y0:2,x1:16,y1:6,lv:[34,37],sobe:1,b:['beijim','bugim','ararajo','preguim'],raro:'jaguareu',n:4},{x0:1,y0:10,x1:5,y1:14,lv:[33,35],sobe:1,b:['guaiamim','bugim','saporim'],raro:'botinho',n:3},{x0:13,y0:10,x1:17,y1:15,lv:[33,35],sobe:1,b:['guaiamim','beijim','quatim'],raro:'brasito',n:3}];
const ZONAS_AMAZONIA=[{x0:1,y0:6,x1:7,y1:10,lv:[14,17],sobe:1,b:['piranhim','preguim','saporim','ararajo','ipezim'],raro:'jaguareu',n:4},{x0:10,y0:6,x1:17,y1:10,lv:[13,16],sobe:1,b:['preguim','saporim','tamanduque','murucuta','piranhim'],raro:'jacarumbo',n:4},{x0:1,y0:14,x1:17,y1:16,lv:[13,14],sobe:1,b:['piranhim','preguim','saporim','capibrejo'],raro:'curupinho',n:3}];
const GENTE_PAMPA=[
  {id:'agiota6',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro6',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'eulalia',cura:1,x:4,y:19,n:'Dona Eulália',cor:['#c8402e','#e9d8ad','#c08d62'],diz:'Dona Eulália: Mate eu tenho o dia todo, mas para visita passo café. Pronto, tchê, todos com a vida cheia.'},
  {id:'anacleto',loja:1,x:9,y:18,n:'Seu Anacleto',cor:['#5a3a2a','#f3e3b4','#a8714a']},
  {id:'anahi',x:12,y:10,n:'Anahí',cor:['#2f9aa6','#c8402e','#a8714a'],time:[['crioulim',44],['chimarrim',44]],pr:640,diz:'Aqui o vento conta tudo. Contou que os monstros agora despertam. Mostre se o seu aguenta o meu.',fim:'Quando a ficha do rival disser DESPERTAR, troque quem está fraco. Depois a carga dele volta a zero.'},
  {id:'gaudencio',x:4,y:9,n:'Gaudêncio',cor:['#2a1a2e','#a4683a','#c08d62'],time:[['tuquim',45],['garrotim',45],['crioulim',45]],pr:700,diz:'Passaram arame na coxilha e o gado ficou do lado errado. Lute comigo, que eu preciso espairecer.',fim:'De noite uma luz vermelha anda no cerro do Jarau. Quem foi atrás dela voltou cantando. Ou não voltou.'},
  {id:'martina',x:10,y:7,n:'Martina',cor:['#7650b5','#ffc93a','#a8714a'],time:[['chimarrim',47],['tuquim',47],['crioulim',47],['seriemim',47]],pr:800,diz:'Minha avó dizia: a Teiniaguá não é má, é presa. Mas presa ou solta, ela queima. Passe por mim primeiro.',fim:'Se ela encantar o seu melhor monstro, não bata com ele. Cada golpe vira cura para ela.'},
  {id:'placa6',x:7,y:18,n:'Placa',placa:1,diz:'Pampa. Mato alto: nível 41 ou mais, e cresce com o seu time. Os monstros daqui guardam pedras preciosas. Ao norte, o cerro do Jarau.'},
  {id:'teiniagua',x:8,y:2,n:'Teiniaguá',bicho:'teiniagua',item:'poncho',time:[['teiniagua',50]],pr:1250,diz:'Uma brasa acende no escuro do cerro. Não é brasa: é uma pedra, na testa de alguém. E ela canta.',dica:'Ela encanta um monstro seu: metade do dano dele vira cura para ela. Troque, use Guaraná ou espere passar. A cada 4 turnos ela Desperta. Vá no nível 49 ou mais, com pedras encaixadas.',
    vitoria:['A pedra esfria, e o canto vira só vento.','Teiniaguá: Eu fui princesa. Uma jura me prendeu nesta pele, e eu guardei o cerro por trezentos anos.','Teiniaguá: Dois homens me prometeram quebrar o encanto. Um chorava, o outro gritava. Em troca, eu devia cegar quem viesse defender a terra.','Teiniaguá: Encantado foi quem acreditou neles. Levaram a coxilha e deixaram um espelho.','Sexta pista! Ela tira das costas o Poncho do Minuano e põe nas suas. Ele já fica equipado.','Um grito corta o campo: quero-quero! Alguém viu tudo, lá do mato da direita.']},
  {id:'quero1',x:13,y:6,n:'Quero-quero',bicho:'queroquero',lenda:51,depois:'teiniagua',diz:'O Quero-quero abre as asas, mostra os esporões e não pisca. Aqui, quem chega se apresenta.'}
];
const GENTE_CAATINGA=[
  {id:'agiota7',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro7',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'severina',cura:1,x:4,y:19,n:'Dona Severina',cor:['#e8783a','#fff6e4','#a8714b'],diz:'Dona Severina: Água aqui é contada, mas café nunca faltou. Pronto, meu filho, todos com a vida cheia.'},
  {id:'damiao',loja:1,x:9,y:18,n:'Seu Damião',cor:['#3a8a6a','#f3e3b4','#b88058']},
  {id:'raimundo',x:12,y:10,n:'Raimundo',cor:['#b8743c','#7a4420','#8a5a3a'],time:[['bodim',50],['calanguim',50],['garrotim',50]],pr:860,diz:'Vaqueiro corre atrás de boi no meio do espinho. De gibão, sem medo. Quero ver a sua coragem.',fim:'Couro bom não é o que não rasga. É o que rasga e continua andando.'},
  {id:'otilia',x:4,y:9,n:'Otília',cor:['#d8304a','#fff6d8','#c89468'],time:[['mandacarim',51],['calanguim',51],['cupinzim',51]],pr:900,diz:'Eu escrevo cordel. Já tenho o começo do seu: chegou um menino de cocar... Falta saber se ele ganha.',fim:'No Cerco do Cangaço, entre uma luta e outra, você escolhe um cordel. Escolha com calma: ele vale até o fim.'},
  {id:'biu',x:10,y:7,n:'Biu',cor:['#4a7ad0','#f0c860','#7a4c2c'],time:[['mandacarim',53],['bodim',53],['calanguim',53],['seriemim',53]],pr:960,diz:'Sou repentista: rimo na hora e brigo no compasso. Se perder para mim, viro verso. Se ganhar, vira você.',fim:'Lampião e Maria Bonita lutam juntos. Se um cair, o outro bate mais forte. Derrubem os dois por igual.'},
  {id:'placa7',x:7,y:18,n:'Placa',placa:1,diz:'Caatinga. Mato alto: nível 47 ou mais, e cresce com o seu time. Ao norte, o acampamento do cangaço. Só passa quem aguenta o Cerco.'},
  {id:'cerco',x:7,y:7,n:'Zé Estrelado',cor:['#8a5028','#d8303a','#a8714a'],cerco:1},
  {id:'lampiao',x:7,y:2,n:'Lampião e Maria Bonita',bicho:'lampiao',duo:1,precisa:'cerco',item:'chapeu',time:[['lampiao',55],['mariabonita',55]],pr:1600,diz:'Dois lampiões azuis acendem na noite clara. Um chapéu de estrela, um leque de fita. A sanfona para.',dica:'Um cuida do outro: ela canta e cura, ele queima. A cada 4 turnos, Lampião Desperta. Vá no nível 54 ou mais.',
    vitoria:['O fogo azul baixa, e os dois tiram o chapéu.','Maria Bonita: Faz tempo que ninguém dança assim comigo.','Lampião: Dois doutores de colarinho vieram aqui. Um chorava, o outro gritava. Me ofereceram perdão no papel, com carimbo e tudo.','Lampião: Em troca, era para barrar o menino de cocar. Disseram que você vinha secar o açude.','Maria Bonita: O açude já estava seco, homem. Quem secou foi o cano deles.','Lampião: Pois o papel está aqui, e eu não preciso de perdão de ladrão. Sétima pista! O endereço é um palácio, em Brasília.','Ele põe o Chapéu Estrelado na sua cabeça. Já fica equipado.','No céu passa um risco azul, cantando. A primeira gota de chuva cai no seu nariz.']},
  {id:'maria1',x:9,y:2,n:'Maria Bonita',bicho:'mariabonita',junto:'lampiao'},
  {id:'ararinha1',x:14,y:5,n:'Ararinha-azul',bicho:'ararinha',lenda:56,depois:'lampiao',diz:'A Ararinha-azul pousa no galho seco, e o galho brota. Ela olha para você de lado, desconfiada, e com toda a razão.'}
];
const ZONAS_CAATINGA=[{x0:1,y0:3,x1:5,y1:7,lv:[47,51],sobe:1,b:['mandacarim','calanguim','bodim','cupinzim'],raro:'mulabrasa',n:4},{x0:12,y0:3,x1:17,y1:7,lv:[47,51],sobe:1,b:['calanguim','bodim','mandacarim','seriemim'],raro:'guaralume',n:4},{x0:1,y0:10,x1:6,y1:14,lv:[46,49],sobe:1,b:['bodim','calanguim','tatuira'],raro:'redemunho',n:3},{x0:13,y0:10,x1:17,y1:14,lv:[46,49],sobe:1,b:['mandacarim','bodim','pequinho'],raro:'murucuta',n:3}];
const GENTE_BRASILIA=[
  {id:'agiota8',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'doleiro8',doleiro:1,x:2,y:19,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'dirce',cura:1,x:4,y:19,n:'Dona Dirce',cor:['#ffb03a','#fff6e4','#a8714c'],diz:'Dona Dirce: Eu ajudei a levantar esta cidade tijolo por tijolo. Café para quem veio consertar! Todos com a vida cheia.'},
  {id:'genesio',loja:1,x:9,y:18,n:'Seu Genésio',cor:['#4fb85c','#f0c860','#8a5a3b']},
  {id:'placa8',x:7,y:18,n:'Placa',placa:1,diz:'Brasília. Três palácios guardam a porta: o das Injustiças, o das Regras e o das Ações. Vença os três, e o caminho do norte se abre.'},
  {id:'espelho',x:3,y:7,n:'Juiz Espelho',cor:['#f4f0fa','#4a2a5a','#e8c4a0'],modo:'injusticas'},
  {id:'regra',x:11,y:6,n:'Dona Regra',cor:['#5a4a6a','#2a5a8a','#d8a884'],modo:'regras'},
  {id:'carimbo',x:13,y:11,n:'Doutor Carimbo',cor:['#2c1a26','#5a3a4a','#c08d63'],modo:'acoes'},
  {id:'viloes',x:7,y:2,n:'Seu Cachaceiro e Seu Pistolinha',bicho:'calamar',gente:1,cor:['#d86a2a','#33304a','#d8a078'],duo:1,precisa:['espelho','regra','carimbo'],barra:'Uma fita vermelha fecha a passagem. Nela está escrito: "Volte depois de passar pelos três palácios".',item:'semente',time:[['calamar',60],['espadarte',60]],pr:2400,
    diz:'Seu Cachaceiro: Snif... Olha ele aí. O menino que não deixa a gente trabalhar. Seu Pistolinha: TRABALHAR! E ele ainda trouxe os BICHOS!',dica:'O Calamar prende e se cura, o Peixe-espada bate muito forte. O Calamar Desperta a cada 4 turnos.',
    vitoria:['Seu Cachaceiro: Snif... Eu chorei em oito biomas. Oito! E ninguém nunca perguntou o que eu fazia com o lenço.','Seu Pistolinha: A CULPA É DELE! Eu só gritava! Quem assinava era ELE!','Seu Cachaceiro: Assinava com a SUA caneta! A que a gente perdeu na mata!','Curumim levanta a Caneta do Prefeito. Os dois ficam brancos.','Seu Pistolinha: ...Então só tem um jeito. O ACORDO.','Os dois apertam as mãos. As duas feras gritam, e o papel começa a enrolar as duas juntas.']},
  {id:'pisto1',x:10,y:2,n:'Seu Pistolinha',cor:['#2fa08a','#6a2a4a','#e8b48c'],junto:'viloes'},
  {id:'placaM',placa:1,so:'acordao',x:7,y:1,n:'Placa',diz:'Aeroporto do Mundo. Sete países em frente. Favor não alimentar os chefes.'},
  {id:'acordao',x:8,y:2,n:'Acordão',bicho:'acordao',modo:'final',depois:'viloes'},
  {id:'harpia1',x:3,y:4,n:'Harpia',bicho:'harpia',lenda:64,depois:'acordao',diz:'A Harpia desce em silêncio, e a sombra dela cobre o palácio inteiro. Ela abaixa a cabeça para você. Só um pouco.'}
];
const ZONAS_BRASILIA=[{x0:2,y0:3,x1:4,y1:5,lv:[54,58],sobe:1,b:['guaralume','tamanduque','seriemim','garrotim'],raro:'mulabrasa',n:2},{x0:14,y0:3,x1:16,y1:5,lv:[54,58],sobe:1,b:['ararajo','capibrejo','ipezim','jacarumbo'],raro:'jaguareu',n:2},{x0:2,y0:9,x1:4,y1:11,lv:[53,56],sobe:1,b:['mandacarim','chimarrim','bugim','preguim'],raro:'murucuta',n:2},{x0:14,y0:13,x1:17,y1:16,lv:[53,56],sobe:1,b:['calanguim','crioulim','beijim','saporim'],raro:'boitara',n:3}];
const ZONAS_PAMPA=[{x0:1,y0:3,x1:6,y1:7,lv:[41,45],sobe:1,b:['crioulim','tuquim','chimarrim','garrotim'],raro:'guaralume',n:4},{x0:12,y0:3,x1:17,y1:7,lv:[41,45],sobe:1,b:['chimarrim','crioulim','tuquim','seriemim'],raro:'murucuta',n:4},{x0:1,y0:10,x1:6,y1:14,lv:[40,43],sobe:1,b:['tuquim','chimarrim','capibrejo'],raro:'jacarumbo',n:3},{x0:13,y0:12,x1:17,y1:16,lv:[40,43],sobe:1,b:['crioulim','tuquim','piranhim'],raro:'mulabrasa',n:3}];
// cores: grama, trilha, água [base, claro, escuro], copa das árvores
// ---------- Curumim x o Mundo: Estados Unidos ----------
const GENTE_EUA=[
  {id:'doleiro9',doleiro:1,x:2,y:20,n:'Doleiro',cor:['#f4efe0','#f6f1e4','#c98f62']},
  {id:'agiota9',agiota:1,x:14,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'aero_eua',aero:1,x:14,y:20,n:'Comissária Zulmira',cor:['#2a6fb8','#ffb02a','#a8683c']},
  {id:'betty',cura:1,x:5,y:20,n:'Dona Betty',cor:['#5ac8c0','#fff6ec','#e8b48c'],diz:'Dona Betty: Café! Um litro e meio, tamanho pequeno. Pronto, querido, todos com a vida cheia. E acordados até quinta.'},
  {id:'suzy',loja:1,x:9,y:19,n:'Suzy do Refil',cor:['#e8483a','#fff6ec','#c98f62']},
  {id:'joe',ferreiro:1,x:12,y:15,n:'Joe Bigorna',cor:['#4a4a5a','#a8683c','#c08d62']},
  {id:'hank',x:12,y:9,n:'Hank',cor:['#3a6fc4','#f0c860','#e0a880'],time:[['bisonte',62],['aguia',62]],pr:1300,diz:'Bem-vindo ao meu quintal! Ele termina naquela montanha. Se pisar na grama, lute. Se não pisar, lute também.',fim:'Aqui tudo é grande. O quintal, o hambúrguer e a distância até o banheiro.'},
  {id:'donna',x:5,y:7,n:'Donna Hashi',cor:['#c23a7a','#fff0d0','#8a5a3a'],time:[['copo',63],['aguia',63],['bisonte',63]],pr:1400,diz:'O preço na placa é cinco. No caixa vira sete. Com a gorjeta, nove. Vamos lutar, que é a única coisa sem taxa.',fim:'O Donão cobra tarifa até da sombra. Se pagar vinte por cento, ele amansa. Se não pagar, ele grita SANÇÃO e bate mais forte.'},
  {id:'billy',x:11,y:7,n:'Billy Trovoada',cor:['#8a5028','#e8783a','#d8a078'],time:[['aguia',65],['copo',65],['bisonte',65],['murucuta',65]],pr:1500,diz:'Eu corro ATRÁS de tornado. Minha mãe queria que eu fosse dentista. Prepare-se!',fim:'O Pássaro-Trovão só aparece para quem deixa o Donão sem bandeirinha.'},
  {id:'placa9',x:7,y:20,n:'Placa',placa:1,diz:'Estados Unidos. Mato alto: nível 61 ou mais, e cresce com o seu time. Os monstros daqui guardam metais. Preços não incluem imposto. Esta placa também não.'},
  {id:'gorjetao1',x:8,y:2,n:'Donão do Mundo',bicho:'donao',item:'sphone',time:[['donao',66]],pr:2600,diz:'Um Pé-Grande de chapéu enorme finca uma bandeirinha no chão, outra na pedra e uma terceira no seu ombro. "Meu. Meu. Meu também."',dica:'A cada 3 rodadas ele cobra uma tarifa, em vida. Pagar 20% faz ele bater mais fraco, e 25% ainda abre a guarda dele. Não pagar deixa ele 50% mais forte. Vá no nível 65 ou mais.',
    vitoria:['O globo rola pelo chão. Todas as bandeirinhas caem. Embaixo delas, o mundo continua o mesmo.','Donão do Mundo: Eu achei a escritura do planeta num leilão! Estava assinada por mim, com data de AMANHÃ. Achei normal.','Donão do Mundo: Dizem que existe um pó que muda ontem e amanhã. Se existe, é meu. Se não existe, também é meu.','Donão do Mundo: E foi Cuba que começou! Ou fui eu. Eu começo muita coisa, perco a conta.','Primeira pista do mundo! Ele deixa com você o Smart Phone. A capinha é de pelo.','Lá fora, uma nuvem abre os olhos. Tem alguém em cima do mato da esquerda.']},
  {id:'trovao1',x:4,y:2,n:'Pássaro-Trovão',bicho:'trovao',lenda:68,depois:'gorjetao1',diz:'O Pássaro-Trovão pousa, e o chão recebe a notícia. Ele não cobra tarifa. Ele não cobra nada.'}
];
const ZONAS_EUA=[{x0:1,y0:3,x1:6,y1:7,lv:[62,66],sobe:1,b:['bisonte','aguia','copo','guaralume'],raro:'mulabrasa',n:4},{x0:12,y0:3,x1:17,y1:7,lv:[62,66],sobe:1,b:['copo','pipoca','aguia','tuiuvento'],raro:'jaguareu',n:4},{x0:1,y0:10,x1:6,y1:14,lv:[61,63],sobe:1,b:['bisonte','copo'],raro:'aguia',n:3},{x0:12,y0:10,x1:17,y1:14,lv:[61,63],sobe:1,b:['pipoca','bisonte'],raro:'copo',n:3}];
const MAPAS={
  clareira:{nome:'Aldeia do Curumim',l:CLAREIRA,gente:GENTE_CLAREIRA,zonas:ZONAS_CLAREIRA,chefe:'chefe',norte:'amazonia',dia:'mata',noite:'noite',treinador:'Treinador da aldeia',
    grama:['#a8e858','#78c830','#3c8c20'],trilha:['#e8f8d8','#b8d0b0','#88a088'],agua:['#5868e0','#a8c0ff','#3848b0']},
  amazonia:{nome:'Amazônia',l:AMAZONIA,gente:GENTE_AMAZONIA,zonas:ZONAS_AMAZONIA,chefe:'boiuna',sul:'clareira',norte:'pantanal',dia:'amazonia',noite:'rio',treinador:'Treinador da Amazônia',
    grama:['#6cc85a','#3c9c48','#17603a'],trilha:['#e8c890','#cda066','#8f6a40'],agua:['#2f5f6a','#7fb8b0','#1c3f4c'],
    chegada:['Amazônia. As árvores tapam o céu, e o rio não faz barulho nenhum.','Araci: Você é o Curumim, da aldeia do sul! Fullnay mandou avisar pelo vento.','Araci: Aqui a cerca apareceu dentro da água. Quem pesca não volta com peixe, volta com medo. Descubra o que há no rio, lá no norte.']},
  pantanal:{nome:'Pantanal',l:PANTANAL,gente:GENTE_PANTANAL,zonas:ZONAS_PANTANAL,chefe:'minhocao',sul:'amazonia',norte:'cerrado',dia:'pantanal',noite:'brejo',treinador:'Treinador do Pantanal',
    grama:['#d4dc68','#a4bc40','#5c8230'],trilha:['#f4e2b8','#dcc088','#a48858'],agua:['#4a90b8','#b8e4f0','#2c5f84'],
    chegada:['Pantanal. O céu é tão grande que cabe duas vezes: uma em cima, outra na água.','Dona Zefa: Curumim, a sua fama veio de canoa. Aqui a cerca não anda: ela afunda, e leva o barranco junto.','Dona Zefa: Tem coisa grande debaixo do chão, lá no norte. Escute antes de pisar.']},
  cerrado:{nome:'Cerrado',l:CERRADO,gente:GENTE_CERRADO,zonas:ZONAS_CERRADO,chefe:'barao',sul:'pantanal',norte:'atlantica',dia:'cerrado',noite:'queimada',treinador:'Treinador do Cerrado',
    grama:['#ecd070','#c8a040','#8a6a28'],trilha:['#e8a070','#c87850','#8c4a30'],agua:['#4a98b8','#b8ecf0','#2c6480'],
    chegada:['Cerrado. As árvores são tortas de tanto resistir, e o chão é vermelho feito brasa.','Dona Cora: Você é quem o Minhocão deixou passar? Então chegou na hora. Ouviu esse barulho? É serra.','Dona Cora: O Barão derruba de dia e queima de noite. Diz que tem papel para isso. Descubra quem deu.']},
  atlantica:{nome:'Mata Atlântica',l:ATLANTICA,gente:GENTE_ATLANTICA,zonas:ZONAS_ATLANTICA,chefe:'cuca',sul:'cerrado',norte:'pampa',dia:'atlantica',noite:'covil',treinador:'Treinador da Mata Atlântica',
    grama:['#86d880','#48a464','#1c6248'],trilha:['#dccca4','#b4a47c','#746c4c'],agua:['#3a8ab0','#b0e8f0','#205878'],
    chegada:['Mata Atlântica. A neblina desce da serra, e o verde tem mais tons do que nomes.','Vó Nair: Fale baixo, Curumim. Metade da vila dorme e não acorda, e não é cansaço.','Vó Nair: Quando o povo dorme, a cerca anda. Alguém canta lá em cima. Vá, mas não preste atenção na letra.']},
  pampa:{nome:'Pampa',l:PAMPA,gente:GENTE_PAMPA,zonas:ZONAS_PAMPA,chefe:'teiniagua',sul:'atlantica',norte:'caatinga',dia:'pampa',noite:'jarau',treinador:'Treinador do Pampa',pedra:1,
    grama:['#cfe07a','#9cbc48','#5e8428'],trilha:['#f0dcb0','#d4b47c','#96784c'],agua:['#4a90c8','#c4ecf8','#2c5c8c'],
    chegada:['Pampa. O campo é tão aberto que dá para ver o vento chegando.','Dona Eulália: Te achega, Curumim! O Quero-quero avisou faz meia hora que tu vinhas.','Dona Eulália: Os bichos daqui guardam pedras preciosas. Com a pedra certa, um monstro na forma final desperta.','Dona Eulália: E repara no cerro do Jarau, lá no norte. A luz vermelha voltou. Quem cercou a coxilha fez trato com ela.']},
  caatinga:{nome:'Caatinga',l:CAATINGA,gente:GENTE_CAATINGA,zonas:ZONAS_CAATINGA,chefe:'lampiao',sul:'pampa',norte:'brasilia',dia:'caatinga',noite:'cangaco',treinador:'Treinador da Caatinga',pedra:1,
    grama:['#e8d490','#c8ac60','#8a7034'],trilha:['#f4dcb0','#dcb884','#a8804c'],agua:['#5aa0b0','#c4ecec','#38707c'],
    chegada:['Caatinga. O sol bate no chão e volta. Tudo parece seco, e tudo está vivo, esperando.','Dona Severina: Entre, menino, que esse sol não pede licença. O senhor é o tal do Curumim?','Dona Severina: O açude secou de um dia para o outro. Não foi a seca, que essa a gente conhece pelo nome.','Dona Severina: De noite, no norte, tem luz azul e sanfona. Dizem que Lampião voltou, e que alguém pagou a passagem.']},
  brasilia:{nome:'Brasília',mundo:1,l:BRASILIA,gente:GENTE_BRASILIA,zonas:ZONAS_BRASILIA,chefe:'viloes',sul:'caatinga',dia:'brasilia',noite:'plenario',treinador:'Gente de Brasília',pedra:1,
    grama:['#b8dc78','#7cb850','#3f7a34'],trilha:['#f4e8dc','#dccab8','#a89884'],agua:['#3a78c8','#b0dcf8','#24508c'],
    chegada:['Brasília. Tudo é branco, largo e reto. O eco dos seus pés chega antes de você.','Dona Dirce: Ô, meu filho! De cocar no meio desse terno todo? Já gostei.','Dona Dirce: Os dois moram lá no fundo. Um chora na janela, o outro grita na varanda. Mas ninguém chega neles sem passar pelos três palácios.','Dona Dirce: Cada palácio tem uma prova, e nenhuma é justa. Foi por isso que eu parei de ir. Você vai.']},
  // daqui em diante é o Curumim x o Mundo. fora: dinheiro em BTC, metais no lugar de pedras, e o aeroporto leva de um país a outro
  eua:{nome:'Estados Unidos',fora:1,abre:'acordao',l:EUA,gente:GENTE_EUA,zonas:ZONAS_EUA,chefe:'gorjetao1',sul:'brasilia',dia:'eua',noite:'lanchonete',treinador:'Gente dos Estados Unidos',pedra:1,
    grama:['#e8d87a','#c4a848','#86702c'],trilha:['#c8ccd8','#a0a6b8','#6c7288'],agua:['#4a98d0','#c4ecf8','#2c6490'],
    chegada:['Estados Unidos. A estrada é reta, o céu é largo, e o copo pequeno tem um litro e meio.','Dona Betty: Bem-vindo, querido! Como vai? Não precisa responder, é só o jeito da gente dizer oi.','Dona Betty: Está todo mundo procurando uma coisa. Ninguém sabe o quê. Mas ela é NOSSA, isso todo mundo sabe.','Dona Betty: A gente aqui é boa praça. O problema é o Donão. Ele acordou e disse que o mundo é o quintal dele. Fincou bandeira até no meu bolo.','Seu dinheiro virou BTC. O Joe Bigorna, ali na praça, troca pedra preciosa por metal.']}
};
let MP=MAPAS.clareira,GENTE=MP.gente,ZONAS=MP.zonas,LIMA=MP.grama,CLARO=MP.trilha;
// um mapa abre quando o chefe do anterior cai
const abriu=(k,f)=>MAPAS[k].abre?!!f[MAPAS[k].abre]:!MAPAS[k].sul||!!f[MAPAS[MAPAS[k].sul].chefe];
const TODOS=Object.values(MAPAS).flatMap(m=>m.gente);
function usaMapa(k){const m=MAPAS[k]||MAPAS.clareira;if(m===MP)return;MP=m;GENTE=m.gente;ZONAS=m.zonas;LIMA=m.grama;CLARO=m.trilha;brilhos=[]}
// a passagem do norte só abre depois do chefe; a do sul está sempre aberta
const aberta=(m,y)=>y>9?!!m.sul:m.mundo?!!S?.f.acordao:!!m.norte&&!!S?.f[m.chefe];
const cel=(x,y)=>{const c=MP.l[y]?.[x]||'T';return c==='G'?aberta(MP,y)?'=':'T':c==='P'?aberta(MP,0)?'=':'~':c};
// quem está à vista: chefe some depois de vencido; lendário só aparece depois do chefe e até ser capturado
// na revanche do chefe o lendário do bioma se esconde: os dois juntos pareciam o mesmo bicho repetido
const aVista=g=>g.so&&!S?.f[g.so]?false:g.junto?!S?.f[g.junto]||!!S.bv?.[g.junto]:g.modo&&g.depois?!!S?.f[g.depois]&&(!S.f[g.id]||!!S.bv?.[g.id]):g.lenda?!!S?.f[g.depois]&&!S.bv?.[g.depois]&&!S.tem[g.bicho]&&!S.f[g.id]:!(g.bicho&&S?.f[g.id]&&!S.bv?.[g.id]);
let brilhos=[],chao=null;
const sorteia=a=>a[Math.random()*a.length|0];
function nasce(z){for(let i=0;i<60;i++){const x=z.x0+(Math.random()*(z.x1-z.x0)|0),y=z.y0+(Math.random()*(z.y1-z.y0)|0);if(cel(x,y)!==','||brilhos.some(b=>b.x===x&&b.y===y)||(S&&S.x===x&&S.y===y))continue;
  const r=Math.random(),forte=z.sobe&&S?Math.max(...S.time.map(c=>c.lv))-3:0,lv=Math.max(z.lv[0]+(Math.random()*(z.lv[1]-z.lv[0]+1)|0),forte+(Math.random()*3|0)),id=formaNoNivel(r<.05&&z.muito?z.muito:r<.17?z.raro:sorteia(z.b),lv);brilhos.push({x,y,px:x,py:y,z,id,lv,t:Math.random()*3000});return}}
function povoa(){brilhos=[];for(const z of ZONAS)for(let i=0;i<z.n;i++)nasce(z)}

function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
// chão em azulejos de 16x16 com poucas cores, como nos portáteis de 8 bits
function gramaTile(g,X,Y,r){for(let j=0;j<16;j++)for(let i=0;i<16;i++){g.fillStyle=(i+j)&1?LIMA[0]:LIMA[1];g.fillRect(X+i,Y+j,1,1)}g.fillStyle=LIMA[2];for(const[a,b]of[[1,3],[9,3],[5,11],[13,11]]){g.fillRect(X+a,Y+b,2,1);g.fillRect(X+(a+3)%16,Y+b-1,1,1)}}
function trilhaTile(g,X,Y,r){g.fillStyle=CLARO[0];g.fillRect(X,Y,16,16);for(let i=0;i<5;i++){g.fillStyle=CLARO[1+(r()<.35)];g.fillRect(X+r()*14|0,Y+r()*15|0,1+(r()<.4),1)}}
function pintaChao(){
  const c=document.createElement('canvas');c.width=MW*Q;c.height=MH*Q;const g=c.getContext('2d'),r=rng(91);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const X=x*Q,Y=y*Q,k=cel(x,y),tr='=HV'.includes(k)||(k==='.'&&'HV'.includes(cel(x,y-1)));
    if(!tr){gramaTile(g,X,Y,r);continue}trilhaTile(g,X,Y,r);
    g.fillStyle=LIMA[2];const v=(a,b)=>{const q=cel(x+a,y+b);return'=HV'.includes(q)||(q==='.'&&'HV'.includes(cel(x+a,y+b-1)))};
    for(let i=0;i<16;i+=2){if(!v(0,-1))g.fillRect(X+i,Y,1,1);if(!v(0,1))g.fillRect(X+i,Y+15,1,1);if(!v(-1,0))g.fillRect(X,Y+i,1,1);if(!v(1,0))g.fillRect(X+15,Y+i,1,1)}}
  return c}
function pintaAgua(f){
  const c=document.createElement('canvas');c.width=MW*Q;c.height=MH*Q;const g=c.getContext('2d'),r=rng(8);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(cel(x,y)!=='~')continue;const X=x*Q,Y=y*Q;g.fillStyle=MP.agua[0];g.fillRect(X,Y,Q,Q);
    for(let j=0;j<16;j+=4)for(let i=0;i<16;i++){const q=(i+j*2+f*4)%16;g.fillStyle=q<5?MP.agua[1]:q===7?MP.agua[2]:MP.agua[0];g.fillRect(X+i,Y+j+((i+f*4+j)%8<4?0:1),1,1)}
    for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]])if(cel(x+a,y+b)!=='~')for(let i=0;i<16;i++)for(let d=0;d<3;d++){const u=a?(a<0?d:15-d):i,w=b?(b<0?d:15-d):i;g.fillStyle=d===2?MP.agua[2]:['#68687c','#48485c','#8c8ca0'][(i*3+d*5+x)%3];g.fillRect(X+u,Y+w,1,1)}}
  return c}
const ANDA={fx:0,fy:0,t:1,dir:0};
