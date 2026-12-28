// Tudo que se ajusta para balancear o jogo: blocos, itens, raridades, receitas, povos, feras e missões.
const ALT=64,MAR=20; // altura do mundo e nível da água
// s sólido, o tapa a luz, d dureza em segundos na mão, f ferramenta, t nível mínimo, cai item, x desenho em cruz, l luz, rb golpes que aguenta dos povos, up reforço [bloco, item, qtd], tex [topo, lado, baixo]
const DEF={ar:{n:'Ar'},grama:{n:'Grama',s:1,o:1,d:.7,cai:'terra',rb:3,tex:['grama','gramal','terra']},terra:{n:'Terra',s:1,o:1,d:.6,cai:'terra',rb:3,tex:['terra']},
  pedra:{n:'Pedra',s:1,o:1,d:4,f:'picareta',t:1,cai:'pedra',rb:40,tex:['pedra']},areia:{n:'Areia',s:1,o:1,d:.6,cai:'areia',rb:2,tex:['areia']},
  tronco:{n:'Tronco',s:1,o:1,d:1.8,f:'machado',cai:'tronco',rb:18,up:['tijolo','tijolo',1],tex:['troncot','tronco','troncot']},folhas:{n:'Folhas',s:1,d:.35,cai:'folhas',rb:1,tex:['folhas']},
  tabua:{n:'Tábua',s:1,o:1,d:1.4,f:'machado',cai:'tabua',rb:14,up:['tijolo','tijolo',1],tex:['tabua']},
  mcarvao:{n:'Minério de carvão',s:1,o:1,d:4.5,f:'picareta',t:1,cai:'carvao',xp:2,rb:14,tex:['mcarvao']},mferro:{n:'Minério de ferro',s:1,o:1,d:6,f:'picareta',t:2,cai:'ferrob',xp:4,rb:16,tex:['mferro']},
  mcristal:{n:'Minério de cristal',s:1,o:1,d:9,f:'picareta',t:3,cai:'cristal',xp:10,rb:20,tex:['mcristal']},mestelar:{n:'Minério estelar',s:1,o:1,d:14,f:'picareta',t:4,cai:'estelar',xp:25,rb:30,tex:['mestelar']},
  agua:{n:'Água',agua:1,tex:['agua']},tocha:{n:'Tocha',x:1,l:13,d:.1,cai:'tocha',tex:['tocha']},
  bancada:{n:'Bancada',s:1,o:1,d:1.4,f:'machado',cai:'bancada',usa:1,rb:6,tex:['bancadat','bancada','tabua']},fornalha:{n:'Fornalha',s:1,o:1,d:3.5,f:'picareta',t:1,l:7,cai:'fornalha',usa:1,rb:14,tex:['tijolo','tijolo','tijolo','fornalha']},
  espinho:{n:'Espinhos',x:1,d:.6,cai:'espinho',tex:['espinho']},rede:{n:'Rede de dormir',s:1,d:.6,cai:'rede',usa:1,h:.25,rb:3,tex:['rede','redel','tabua']},vidro:{n:'Vidro',s:1,d:.5,cai:'vidro',rb:1,tex:['vidro']},
  tijolo:{n:'Tijolo de pedra',s:1,o:1,d:5,f:'picareta',t:1,cai:'tijolo',rb:260,up:['blindado','ferro',1],tex:['tijolo']},altar:{n:'Altar selado',s:1,o:1,l:9,d:0,usa:1,tex:['altart','altar','altar']},
  base:{n:'Rocha-mãe',s:1,o:1,d:0,tex:['base']},neve:{n:'Neve',s:1,o:1,d:.6,cai:'terra',rb:3,tex:['neve','nevel','terra']},cacto:{n:'Cacto',s:1,d:.7,cai:'cacto',rb:2,tex:['cactot','cacto','cactot']},
  capim:{n:'Capim',x:1,d:.05,cai:'fibra',tex:['capim']},flor:{n:'Flor',x:1,d:.05,cai:'fibra',tex:['flor']},
  fogueira:{n:'Fogueira',x:1,l:12,d:.4,cai:'fogueira',usa:1,tex:['fogueira']},bau:{n:'Baú',s:1,o:1,d:1.2,f:'machado',cai:'bau',usa:1,rb:8,tex:['baut','bau','baut']},
  estandarte:{n:'Estandarte',x:1,l:6,d:.6,cai:'estandarte',rb:150,tex:['estandarte']},blindado:{n:'Tijolo blindado',s:1,o:1,d:8,f:'picareta',t:2,cai:'blindado',rb:750,tex:['blindado']},sino:{n:'Sino do Cerco',s:1,d:1.2,f:'machado',cai:'sino',usa:1,rb:20,tex:['tabua','sino','tabua']},gramac:{n:'Grama do campo',s:1,o:1,d:.7,cai:'terra',rb:3,tex:['gramac','gramacl','terra']}};
const BL=Object.values(DEF),B={};Object.keys(DEF).forEach((k,i)=>B[k]=i);

const NIVEIS=['madeira','pedra','ferro','cristal','estelar'],MAT=[['de madeira',1,'#a9743f'],['de pedra',3,'#9a9a9a'],['de ferro',7,'#e6e2da'],['de cristal',14,'#5fe0e6'],['estelar',24,'#ffcf4a']],MATV=[['de folhas',1,'#b79a4c'],['de couro',3,'#a8683a'],['de ferro',7,'#cfd3da'],['de cristal',14,'#6fb3bd'],['estelar',24,'#cfa84e']];
// b bloco, c fome, a sede, ic desenho, m cor, fer ferramenta, eq espaço de equipamento
const IT={terra:{n:'Terra',b:B.terra},pedra:{n:'Pedra',b:B.pedra},areia:{n:'Areia',b:B.areia},tronco:{n:'Tronco',b:B.tronco},folhas:{n:'Folhas',b:B.folhas},tabua:{n:'Tábua',b:B.tabua},cacto:{n:'Cacto',b:B.cacto,t:'Coma para matar um pouco da sede: use sem mirar num bloco.',c:3,a:14},
  tocha:{n:'Tocha',b:B.tocha,t:'Ilumina. Selecionada na barra, clareia em volta de você.'},bancada:{n:'Bancada',b:B.bancada,t:'Perto dela, aparecem receitas novas.'},fornalha:{n:'Fornalha',b:B.fornalha,t:'Derrete minério.'},fogueira:{n:'Fogueira',b:B.fogueira,t:'Assa carne e ferve água.'},
  espinho:{n:'Espinhos',b:B.espinho,t:'Fere e atrasa o inimigo que pisa. Não fere você.'},rede:{n:'Rede de dormir',b:B.rede,t:'Pula a noite e marca onde você renasce.'},vidro:{n:'Vidro',b:B.vidro},
  tijolo:{n:'Tijolo de pedra',b:B.tijolo,t:'Aguenta 6 vezes mais golpes que a tábua.'},blindado:{n:'Tijolo blindado',b:B.blindado,t:'O mais resistente contra o Cerco.'},bau:{n:'Baú',b:B.bau,t:'Guarda 24 pilhas.'},
  estandarte:{n:'Estandarte',b:B.estandarte,t:'Marca sua base. No Cerco, os povos tentam derrubá-lo: proteja-o.'},
  sino:{n:'Sino do Cerco',b:B.sino,t:'Toque quando a base estiver pronta: o Cerco vem na hora e paga 10 insígnias a mais.'},
  mao:{n:'Mão',ic:'mao',m:'#d9a37c',oculto:1},
  marreta:{n:'Marreta de obra',ic:'marreta',m:'#9a9a9a',t:'Use num bloco para reforçar: tábua vira tijolo (1 tijolo), tijolo vira blindado (1 ferro). Também conserta.'},
  graveto:{n:'Graveto',ic:'graveto'},carvao:{n:'Carvão',ic:'pepita',m:'#5c5c68'},ferrob:{n:'Ferro bruto',ic:'pepita',m:'#d8a27a',t:'Derreta na fornalha.'},ferro:{n:'Barra de ferro',ic:'barra',m:'#e6e2da'},
  cristal:{n:'Cristal',ic:'gema',m:'#5fe0e6'},estelar:{n:'Metal estelar',ic:'gema',m:'#ffcf4a'},couro:{n:'Couro',ic:'couro',m:'#a8683a'},fibra:{n:'Fibra',ic:'fibra',t:'Vem do capim e das flores.'},
  insignia:{n:'Insígnia',ic:'insignia',m:'#e0a63a',t:'Dos guerreiros vencidos. Paga a Forja.'},flecha:{n:'Flecha',ic:'flecha'},bandagem:{n:'Bandagem',ic:'bandagem',cura:35,t:'Cura 35 e tira o veneno.'},
  goiaba:{n:'Goiaba',ic:'fruta',c:14,a:8,t:'Cai das folhas.'},carne:{n:'Carne crua',ic:'carne',m:'#e2766f',c:8,t:'Melhor assar.'},assada:{n:'Carne assada',ic:'carne',m:'#9a5a2c',c:42,forca:120,t:'Mata a fome e dá +15% de dano por 2 minutos.'},
  cuia:{n:'Cuia vazia',ic:'cuia',m:'#8a5a30',t:'Use mirando na água para encher.'},suja:{n:'Água suja',ic:'cuiac',m:'#6f8f5a',a:30,suja:1,volta:'cuia',t:'Envenena um pouco. Ferva na fogueira.'},limpa:{n:'Água fervida',ic:'cuiac',m:'#4aa8e8',a:60,volta:'cuia'}};
NIVEIS.forEach((m,i)=>{for(const f of['picareta','machado'])IT[f+'_'+m]={n:(f==='picareta'?'Picareta ':'Machado ')+MAT[i][0],ic:f,m:MAT[i][2],fer:f,nv:i+1,vel:[2,3.6,5.5,9,16][i]}});

// Equipamento. A força vem do nível do item (nv); a raridade dá atributos sorteados. g gênero para o nome
const EQ={espada:{n:'Espada',eq:'arma',dano:1,cd:.42,alc:3.4,alvos:3,t:'Rápida, acerta até 3'},martelo:{n:'Martelo',g:'m',eq:'arma',dano:2.05,cd:.85,alc:3.4,alvos:4,tonto:.3,t:'Lento e forte; pode atordoar'},adaga:{n:'Adaga',eq:'arma',dano:.6,cd:.23,alc:2.9,alvos:1,crit:.12,costas:2,t:'Muito rápida; dobro pelas costas'},
  arco:{n:'Arco',g:'m',eq:'arma',dano:1.15,cd:.6,tiro:'flecha',t:'De longe; gasta flechas'},cajado:{n:'Cajado',g:'m',eq:'arma',dano:1.05,cd:.62,tiro:'magia',gela:.18,t:'Magia que atravessa escudos e às vezes congela'},
  escudo:{n:'Escudo',g:'m',eq:'sec',def:.3,bloq:.2,t:'20% de chance de bloquear'},elmo:{n:'Elmo',g:'m',eq:'elmo',def:.25,v:1},peitoral:{n:'Peitoral',g:'m',eq:'peito',def:.5,v:1,t:'Mais defesa'},tunica:{n:'Túnica',eq:'peito',def:.28,magia:.15,v:1,t:'+15% de dano com cajado'},botas:{n:'Botas',g:'p',eq:'botas',def:.15,v:1},amuleto:{n:'Amuleto',g:'m',eq:'amuleto',t:'Só atributos'}};
for(const k in EQ)IT[k]={...EQ[k],ic:k};
const ESPACOS=[['arma','Arma'],['sec','Mão esquerda'],['elmo','Cabeça'],['peito','Corpo'],['botas','Pés'],['amuleto','Amuleto']];
const RAR=[{n:'Comum',c:'#b9b9b9',at:[0,0],x:1,p:60},{n:'Incomum',c:'#5fcf5a',at:[1,1],x:1.08,p:25},{n:'Raro',c:'#4f9bff',at:[2,3],x:1.16,p:11},{n:'Épico',c:'#c06bff',at:[4,4],x:1.28,p:3.5},{n:'Lendário',c:'#ff9a2e',at:[4,4],x:1.45,p:.5}];
// atributo: nome, mínimo, máximo, cresce com o nível, sufixo
const ATR={dano:['de dano',4,10,0,'%'],vida:['de vida',6,14,1,''],defesa:['de defesa',2,5,1,''],crit:['de chance crítica',2,6,0,'%'],vel:['de velocidade',2,5,0,'%'],roubo:['do dano vira vida',1,3,0,'%'],colheita:['de velocidade ao minerar',6,15,0,'%'],regen:['de vida por segundo',.2,.6,1,''],sorte:['de chance de achar itens',4,10,0,'%']};
const LEND={espada:['Trovoada','A cada 5 golpes, um raio acerta todos em volta'],martelo:['Terremoto','Todo golpe atordoa quem estiver perto do alvo'],adaga:['Sussurro','Pelas costas, dano 4 vezes maior; estilhaçar recarrega a esquiva'],arco:['Revoada','Dispara 3 flechas pelo preço de uma'],cajado:['Trindade','A magia se divide em três'],escudo:['Revide','Devolve ao atacante o dano bloqueado, em dobro'],
  elmo:['Olho da Noite','Você enxerga no escuro'],peitoral:['Montanha Viva','Nenhum golpe tira mais de 25% da sua vida'],tunica:['Último Inverno','Com menos de 25% de vida, congela todos em volta: aproveite para estilhaçar'],botas:['Passo de Vento','Pulo duplo, sem dano de queda'],amuleto:['Fênix','Escapa da morte com metade da vida (a cada 2 min)']};

// [resultado, quantidade, ingredientes, estação, nível do equipamento]
const RECEITAS=[['tabua',4,{tronco:1}],['graveto',4,{tabua:2}],['bancada',1,{tabua:4}],['tocha',2,{graveto:2,fibra:1}],['tocha',4,{graveto:1,carvao:1}],['fogueira',1,{tronco:2,graveto:2}],['cuia',1,{tabua:2}],['bandagem',2,{fibra:4}],['estandarte',1,{tabua:3,fibra:3}],
  ['assada',1,{carne:1},'fogueira'],['limpa',1,{suja:1},'fogueira'],
  ...NIVEIS.flatMap((m,i)=>{const mt=['tabua','pedra','ferro','cristal','estelar'][i];return[['picareta_'+m,1,{[mt]:3,graveto:2},'bancada'],['machado_'+m,1,{[mt]:3,graveto:2},'bancada']]}),
  ['marreta',1,{pedra:2,graveto:2},'bancada'],['tijolo',4,{pedra:4},'bancada'],['fornalha',1,{pedra:8},'bancada'],['bau',1,{tabua:6},'bancada'],['sino',1,{ferro:2,tabua:3},'bancada'],['espinho',4,{graveto:4,pedra:1},'bancada'],['rede',1,{fibra:6,tabua:2},'bancada'],['flecha',8,{graveto:2,pedra:1},'bancada'],
  ['ferro',1,{ferrob:1,carvao:1},'fornalha'],['vidro',2,{areia:2,carvao:1},'fornalha'],
  ...MAT.flatMap(([,nv],i)=>{const m=['tabua','pedra','ferro','cristal','estelar'][i];return[['espada',1,{[m]:3,graveto:1},'bancada',nv],['adaga',1,{[m]:2,graveto:1},'bancada',nv],['martelo',1,{[m]:5,graveto:2},'bancada',nv],['arco',1,{[m]:2,graveto:2,fibra:3},'bancada',nv],['cajado',1,{[m]:2,graveto:2,...(i<1?{fibra:4}:{insignia:1+i})},'bancada',nv],['escudo',1,{[m]:4},'bancada',nv]]}),
  ...MATV.flatMap(([,nv],i)=>{const m=['folhas','couro','ferro','cristal','estelar'][i],q=i<1?3:1;return[['elmo',1,{[m]:2*q+1,...(i<1?{fibra:2}:{})},'bancada',nv],['peitoral',1,{[m]:4*q,fibra:2},'bancada',nv],['tunica',1,{[m]:2*q,fibra:6},'bancada',nv],['botas',1,{[m]:2*q,fibra:1},'bancada',nv]]}),
  ['amuleto',1,{insignia:4,fibra:2},'bancada',3],['amuleto',1,{insignia:8,cristal:2},'bancada',14]];

// hp, d dano, v velocidade, xp, w e h tamanho; papel: soldado, atirador, especialista, comandante
const BICHO={lobo:{n:'Lobo',hp:18,d:7,v:3.9,xp:7,w:.7,h:.9,fera:1,cai:[['couro',1,.6],['carne',1,.6]]},javali:{n:'Javali',hp:26,d:12,v:2.6,xp:9,w:.9,h:.95,fera:1,calmo:1,corre:1,cai:[['carne',2,1],['couro',1,.7]]},escorpiao:{n:'Escorpião-gigante',hp:20,d:7,v:2.8,xp:9,w:1,h:.7,fera:1,veneno:4,cai:[['fibra',1,.3],['insignia',1,.25]]},
  capivara:{n:'Capivara',hp:12,d:0,v:1.3,xp:2,w:.8,h:.9,manso:1,cai:[['carne',2,1],['couro',1,.75]]},
  ver_soldado:{n:'Lâmina Verdana',povo:'verdanos',hp:22,d:8,v:3.3,xp:11,w:.6,h:1.8,some:1,cai:[['insignia',1,.7],['fibra',1,.5]]},ver_atirador:{n:'Zarabatana Verdana',povo:'verdanos',hp:16,d:5,v:2.8,xp:12,w:.6,h:1.8,longe:11,veneno:5,some:1,cai:[['insignia',1,.7],['flecha',4,.5]]},
  ver_especialista:{n:'Raizeiro Verdano',povo:'verdanos',hp:20,d:6,v:2.6,xp:15,w:.6,h:1.8,longe:9,prende:2,cai:[['insignia',2,.8],['fibra',3,.8]]},ver_comandante:{n:'Matriarca Verdana',povo:'verdanos',papel:'comandante',hp:120,d:13,v:3,xp:70,w:.8,h:2.2,longe:12,veneno:8,cai:[['insignia',5,1]]},
  roc_soldado:{n:'Escudeiro Rochano',povo:'rochanos',hp:32,d:10,v:2.1,xp:13,w:.8,h:2,escudo:1,cai:[['insignia',1,.7],['pedra',3,.6]]},roc_atirador:{n:'Fundeiro Rochano',povo:'rochanos',hp:24,d:9,v:2,xp:13,w:.8,h:2,longe:12,pedra:1,cai:[['insignia',1,.7],['ferrob',1,.4]]},
  roc_especialista:{n:'Aríete Rochano',povo:'rochanos',hp:50,d:12,v:1.8,xp:22,w:1,h:2.1,obra:6,cai:[['insignia',2,1],['ferrob',2,.6]]},roc_comandante:{n:'Mestre de Pedra',povo:'rochanos',papel:'comandante',hp:190,d:18,v:2.2,xp:90,w:1.1,h:2.6,escudo:1,obra:3,cai:[['insignia',6,1],['ferro',2,1]]}};
const POVOS={verdanos:{n:'Verdanos',p:'ver',c:'#4f9a3a',dica:'Somem na mata, atiram veneno e prendem com raízes, e seus lobos pulam muros baixos. Leve bandagem e faça paredes de 4 blocos.'},rochanos:{n:'Rochanos',p:'roc',c:'#8f9bb0',dica:'Lentos e de escudo. O Aríete derruba tábua num instante: reforce com tijolo. Cajado atravessa escudo.'}};
const DIAS_CERCO=5,CERCO1=3,FORJA_MAX=[2,4,6,8,10],DIA_SEG=480;

// r: receita que o toque na missão abre
const MISSOES=[{t:'Mire numa árvore e segure o botão grande até ela cair',v:S=>S.c.tronco>=4,p:[4,S=>S.c.tronco],xp:8},{t:'Toque aqui, escolha Criar e faça tábuas',v:S=>S.c['+tabua'],xp:6,r:'tabua'},{t:'Crie uma bancada, escolha ela na barra e ponha no chão com o botão ao lado do grande',v:S=>S.c['pos'+B.bancada],xp:10,r:'bancada'},
  {t:'Perto da bancada, crie uma picareta e uma espada',v:S=>S.c.picareta&&S.c.arma,xp:14,r:'espada'},{t:'Quebre capim para juntar fibra e faça tochas',v:S=>S.c['+tocha'],xp:8,r:'tocha'},{t:'Guarde 2 troncos, faça uma fogueira e asse carne perto dela. Capivaras dão carne',v:S=>S.c['+assada'],xp:15,r:'fogueira'},{t:'Crie uma cuia, encha na água (parte baixa do terreno) e ferva perto da fogueira',v:S=>S.c['+limpa'],xp:12,r:'cuia'},
  {t:'Quebre pedra com a picareta e crie uma espada de pedra na bancada',v:S=>S.c.nv3,xp:18,r:'espada'},{t:'Finque um estandarte e levante muros em volta: é a sua base',v:S=>S.c['pos'+B.estandarte],xp:25,r:'estandarte'},{t:'Vença 3 inimigos: lobos vêm à noite, javalis andam longe do início',v:S=>S.c.mortos>=3,p:[3,S=>S.c.mortos],xp:20},{t:'À noite, use a rede de dormir até de manhã. Ela vira o seu lar',v:S=>S.c.dormiu,xp:20,r:'rede'},
  {t:'Cave abaixo da grama até achar ferro (pontos laranja) e derreta com carvão na fornalha',v:S=>S.c['+ferro']>=3,p:[3,S=>S.c['+ferro']],xp:40,r:'ferro'},{t:'Reforce 8 blocos do muro com a marreta de obra',v:S=>S.c.reforco>=8,p:[8,S=>S.c.reforco],xp:30,r:'marreta'},{t:'Resista ao primeiro Cerco, na noite do dia 3 (ou toque o Sino)',v:S=>S.c.cercos>=1,xp:80},{t:'Crie uma arma ou armadura de ferro',v:S=>S.c.nv7,xp:50,r:'espada'},{t:'Melhore peças na Forja',v:S=>S.c.forja>=3,p:[3,S=>S.c.forja],xp:60},{t:'Vista uma peça Rara ou melhor',v:S=>S.c.raro,xp:60},
  {t:'Derrube o comandante de um Cerco: o prêmio é Épico',v:S=>S.c.comandante>=1,xp:120},{t:'Resista a 3 Cercos',v:S=>S.c.cercos>=3,p:[3,S=>S.c.cercos],xp:200},{t:'Fim da etapa 1. Classes, Fendas e os líderes dos povos vêm na próxima',v:()=>false,xp:0}];
