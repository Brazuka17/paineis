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
// quem acha a caneta na mata. Não mora em mapa nenhum: vem até você
const DALVA={id:'dalva',n:'Dalva',cor:['#d868b8','#2f9aa6','#a8714a']};
const MW=18,MH=22,Q=16;
// NPCs: rastreadores desafiam quem fala com eles
const GENTE_CLAREIRA=[
  {id:'agiota1',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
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
const ZONAS_PANTANAL=[{x0:3,y0:4,x1:7,y1:8,lv:[21,24],sobe:1,b:['garrotim','quatim','tuiuvento','ararajo'],raro:'jaguareu',n:4},{x0:11,y0:4,x1:16,y1:8,lv:[21,24],sobe:1,b:['ariranim','garrotim','quatim','capibrejo'],raro:'tamanduque',n:4},{x0:1,y0:11,x1:6,y1:15,lv:[20,22],sobe:1,b:['quatim','ariranim','capibrejo','tuiuvento'],raro:'jacarumbo',n:3},{x0:14,y0:12,x1:17,y1:15,lv:[20,22],sobe:1,b:['garrotim','ariranim','quatim'],raro:'piranhim',n:2}];
const GENTE_CERRADO=[
  {id:'agiota4',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
  {id:'cora',cura:1,x:4,y:19,n:'Dona Cora',cor:['#ffc93a','#d8452b','#7a4c2c'],diz:'Dona Cora: Café coado no pano, do jeito que é bom. Pronto, todos com a vida cheia.'},
  {id:'zeca',loja:1,x:9,y:18,n:'Zeca Pequi',cor:['#358f45','#ffc93a','#8a5a3c']},
  {id:'dora',x:12,y:9,n:'Dora',cor:['#2f9aa6','#ffc93a','#8a5a3c'],time:[['seriemim',30],['pequinho',30]],pr:280,diz:'Aqui tinha sombra. Cadê? Só ouço motor. Se você aguenta o tranco, me mostre.',fim:'Contra o fogo, leve quem é de Fogo. Ele não sente o campo queimar.'},
  {id:'tiao',x:4,y:8,n:'Tião',cor:['#a4683a','#358f45','#6a4028'],time:[['cupinzim',31],['tamanduque',31],['guaralume',31]],pr:320,diz:'Os cupinzeiros acendem de noite para avisar os bichos: lá vem a serra.',fim:'Trinta metros de raiz para baixo. Por isso o Cerrado sempre volta.'},
  {id:'luzia',x:10,y:6,n:'Luzia',cor:['#7650b5','#f3e3b4','#a8714a'],time:[['pequinho',33],['seriemim',33],['cupinzim',33],['mulabrasa',33]],pr:380,diz:'Eu conto as árvores que faltam. Hoje perdi a conta. Prove que você não veio cortar.',fim:'O Barão está lá em cima, rindo com a máquina ligada. Desligue.'},
  {id:'placa4',x:7,y:18,n:'Placa',placa:1,diz:'Cerrado. Mato alto: nível 28 ou mais, e cresce com o seu time. Ao norte, cheiro de fumaça e barulho de motor.'},
  {id:'barao',x:7,y:2,n:'Barão da Serra Elétrica',bicho:'barao',item:'pequi',time:[['barao',35]],pr:700,diz:'Barão: Mais um moleque no meu pasto! Isso aqui não é mato, é futuro. FUTURO! Liga a serra!',dica:'Ele põe fogo no campo: no fim de cada rodada, todos do seu time perdem vida, menos quem é de Fogo. Vá no nível 34 ou mais.',
    vitoria:['O motor engasga, tosse e morre. Pela primeira vez em anos, dá para ouvir a seriema.','Barão: Eu só corto onde me mandam! A escritura chega pronta, com carimbo e tudo.','Barão: Quem assina? Dois. Um eu chamo de sócio, o outro também. Eles é que não sabem que eu sei.','Quarta pista! No bolso do Barão havia uma Semente de Pequi, a última. Agora é sua. Ele já fica equipado.','A noite cai e as estrelas do céu se juntam no formato de uma ave. Uma delas desce no mato da direita.']},
  {id:'ema1',x:13,y:4,n:'Ema Celeste',bicho:'emaceleste',lenda:36,depois:'barao',diz:'A Ema Celeste pisa sem amassar o capim. Tem um céu inteiro nas penas dela.'}
];
const ZONAS_CERRADO=[{x0:1,y0:3,x1:6,y1:7,lv:[28,31],sobe:1,b:['seriemim','cupinzim','guaralume','pequinho'],raro:'mulabrasa',n:4},{x0:11,y0:2,x1:16,y1:7,lv:[28,31],sobe:1,b:['pequinho','seriemim','cupinzim','tatuira'],raro:'quatim',n:4},{x0:1,y0:9,x1:5,y1:16,lv:[27,29],sobe:1,b:['cupinzim','tamanduque','seriemim'],raro:'jaguareu',n:3},{x0:14,y0:12,x1:17,y1:16,lv:[27,29],sobe:1,b:['pequinho','cupinzim','ararajo'],raro:'garrotim',n:2}];
const GENTE_ATLANTICA=[
  {id:'agiota5',agiota:1,x:15,y:16,n:'Agiota',cor:['#2a1a2e','#3a3a4c','#c08d62']},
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
const ZONAS_PAMPA=[{x0:1,y0:3,x1:6,y1:7,lv:[41,45],sobe:1,b:['crioulim','tuquim','chimarrim','garrotim'],raro:'guaralume',n:4},{x0:12,y0:3,x1:17,y1:7,lv:[41,45],sobe:1,b:['chimarrim','crioulim','tuquim','seriemim'],raro:'murucuta',n:4},{x0:1,y0:10,x1:6,y1:14,lv:[40,43],sobe:1,b:['tuquim','chimarrim','capibrejo'],raro:'jacarumbo',n:3},{x0:13,y0:12,x1:17,y1:16,lv:[40,43],sobe:1,b:['crioulim','tuquim','piranhim'],raro:'mulabrasa',n:3}];
// cores: grama, trilha, água [base, claro, escuro], copa das árvores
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
  pampa:{nome:'Pampa',l:PAMPA,gente:GENTE_PAMPA,zonas:ZONAS_PAMPA,chefe:'teiniagua',sul:'atlantica',dia:'pampa',noite:'jarau',treinador:'Treinador do Pampa',pedra:1,
    grama:['#cfe07a','#9cbc48','#5e8428'],trilha:['#f0dcb0','#d4b47c','#96784c'],agua:['#4a90c8','#c4ecf8','#2c5c8c'],
    chegada:['Pampa. O campo é tão aberto que dá para ver o vento chegando.','Dona Eulália: Te achega, Curumim! O Quero-quero avisou faz meia hora que tu vinhas.','Dona Eulália: Os bichos daqui guardam pedras preciosas. Com a pedra certa, um monstro na forma final desperta.','Dona Eulália: E repara no cerro do Jarau, lá no norte. A luz vermelha voltou. Quem cercou a coxilha fez trato com ela.']}
};
let MP=MAPAS.clareira,GENTE=MP.gente,ZONAS=MP.zonas,LIMA=MP.grama,CLARO=MP.trilha;
// um mapa abre quando o chefe do anterior cai
const abriu=(k,f)=>!MAPAS[k].sul||!!f[MAPAS[MAPAS[k].sul].chefe];
const TODOS=Object.values(MAPAS).flatMap(m=>m.gente);
function usaMapa(k){const m=MAPAS[k]||MAPAS.clareira;if(m===MP)return;MP=m;GENTE=m.gente;ZONAS=m.zonas;LIMA=m.grama;CLARO=m.trilha;brilhos=[]}
// a passagem do norte só abre depois do chefe; a do sul está sempre aberta
const aberta=(m,y)=>y>9?!!m.sul:!!m.norte&&!!S?.f[m.chefe];
const cel=(x,y)=>{const c=MP.l[y]?.[x]||'T';return c==='G'?aberta(MP,y)?'=':'T':c==='P'?aberta(MP,0)?'=':'~':c};
// quem está à vista: chefe some depois de vencido; lendário só aparece depois do chefe e até ser capturado
const aVista=g=>g.lenda?!!S?.f[g.depois]&&!S.tem[g.bicho]&&!S.f[g.id]:!(g.bicho&&S?.f[g.id]);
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
