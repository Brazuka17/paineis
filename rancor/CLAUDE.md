# Rancor: guia para quem for mexer no jogo

Sobrevivência em mundo aberto de blocos, RPG de ação e saque de itens, para celular deitado e computador. Co-op para até 4 (ainda não feito). **Sem zumbis.**
Ciclo: coletar e construir, invadir Fendas, defender a base no Cerco, vencer Soberanos, evoluir. Frase da capa: "Construa de dia. Defenda à noite."

Fonte das regras: a nota "RANCOR — Bíblia de Design, Direção Visual e Engenharia", no Obsidian do Rafa. O andamento fica em `docs/PLANO.md`. As metas visuais ficam em `docs/art-refs/`.

## Mundo e povos
Nós somos os **Humanos**. Cinco raças rivais, uma por ato (nome interno entre parênteses, que os jogos salvos usam e não pode mudar):
1. Elfos (`verdanos`), mata, Sylgor. Altos, cerca de 2,1 blocos.
2. Anões (`rochanos`), montanha, Brakk. Baixos e largos, 1,4 bloco.
3. Orcs, deserto, Zarakh. Curvados e maciços, 2,3 blocos.
4. Golens, cavernas, Vulkran, o Colosso das Profundezas. 2,8 blocos.
5. Demônios, fim do jogo, Malgor, o Senhor da Fenda.

## Sete classes, escolhidas no nível 5
Guardião (dourado, tanque), Mago (ciano), Caçador (verde e âmbar), Curandeiro (branco e verde-limão), Ladino (cinza-azulado e amarelo), Necromante (roxo), Druida (musgo, casca e esmeralda). No nível 12, uma Provação dá uma habilidade de outra classe.
Combo assinatura, **Estilhaço**: gelo do Mago e golpe físico de Guardião ou Ladino.

Dados em `CLASSES` (`dados.js`), comportamento em `classes.js`, aparência em `VISCL` (`arte.js`). O dano das habilidades parte de `dps(S)`. Equilíbrio: `python3 testes/classes.py`.

## Padrão de nomes
- **Povos:** plural, pela raça: Elfos, Anões, Orcs, Golens, Demônios.
- **Soberanos:** nome inventado curto + aposto com artigo. Sylgor, a Raiz-Trono; Brakk, o Martelo de Basalto; Zarakh, o Tecelão de Areia; Vulkran, o Colosso das Profundezas; Malgor, o Senhor da Fenda.
- **Inimigos:** função + povo no singular: Arqueiro Elfo, Sapador Anão. Quem lidera o Cerco é sempre Comandante + povo.
- **Capitães:** nome próprio + apelido, sem artigo (Kolda, Papa-Tijolo). Decidido pelo Rafa em 28/12: não mudar.
- **Classes:** uma palavra. Passiva e habilidades: substantivo + de + substantivo (Nova de Gelo, Passo de Sombra) ou substantivo + adjetivo (Raio Arcano).
- **Lendários:** peça + de/do/da + ideia: Espada da Trovoada, Égide do Inverno Quebrado.
- **Estandartes e pactos:** "Estandarte dos Elfos", "Pacto com os Elfos".

## Visual
- Blocos e bonecos de arestas vivas, sempre com textura em pontos. Nada de plástico liso nem canto chanfrado.
- Paleta: verde `#3D612D`, madeira `#6E492A`, pedra `#5E6368`, ouro `#D9A436`.
- Dia quente de fim de tarde; noite azul-índigo e legível; fogo âmbar. Névoa nunca magenta.
- Brilho forte só em runas, magia, óleo em chamas e combos.

## Regras que não se quebram
- Bloco novo entra **no fim** de `DEF`, em `dados.js`: o mundo salvo guarda o número do bloco.
- Mudança na geração do mundo só com `gen` novo, para não alterar mundos existentes.
- `localStorage` e cache só com prefixo `rancor-`: o endereço é dividido com outros apps.
- A cada versão, subir `V` em `sw.js` e incluir ali todo arquivo novo.
- Tudo local: sem CDN e sem rede.
- Capitães nascem de quem derrubou a muralha e fugiu. Nunca promover o inimigo que matou o jogador, nem criar relação entre inimigos (sistema Nemesis, patente da Warner até 2036).
- Nomes, arte e itens próprios.

## Arquivos
`dados.js` números e textos, `mundo.js` geração e malha, `regras.js` itens e contas, `arte.js` texturas e bonecos, `motor.js` desenho, luz, céu e sons, `bichos.js` inimigos e Cerco, `pactos.js` alianças, `classes.js` as sete classes, `tela.js` HUD e painéis, `jogo.js` controles, câmera e laço.

## Antes de publicar
`node testes/regras.js`, `python3 testes/jogo.py`, `python3 testes/app.py`, e olhar fotos de verdade seguindo `testes/criticos.md`.
- Mundo: gen 1 a 4 estão publicados e congelados. Mudança na geração só com gen 5.
- `S.cv` guarda o Cerco inteiro (onda, vivos, dano nos blocos). Campo novo no save precisa entrar em `limpaS`.
- `testes/jogo.py` tem as rodadas 1 e 2 dos testadores: cada bug achado vira um teste.
- **Arte:** `texturas.js` e `arte-ui/` são gerados a partir das imagens do Rafa por um script fora do repositório (`prepara2.py`). Não editar à mão. Texturas de 64x64; `TEXG` blocos, `ROUPA` roupas e peles, `ARMAV` armas em volume, `RACHA` rachaduras, `ICOG` ícones, `ICOE` estados.
- **Formas:** bloco com `cx:1` é desenhado por caixas em `FORMA` (`mundo.js`); a textura de cada caixa é o índice em `tex`. A colisão continua sendo o bloco inteiro (`s:1`).
- **Efeitos:** `efeito(nome, x, y, z, tamanho)` em `motor.js`, com os 16 nomes de `EFN`.
- **Orcs (`orcs.js`):** chave interna `orcs`, prefixo `orc_`. Fúria e aura em `furiaOrc`; totem inimigo é um bicho (`totem:1`) sem `cerco`, então não conta na onda. Tempestade em `tempestade()`, sempre logo depois de `atualizaCeu`.
- **Acampamentos:** não fazem parte da geração. `acampa(cx,cz)` acha o lugar pela semente e `fincaAc` monta como mudança do mundo, então aparecem em mundo antigo. `S.ac[chave]`: -1 montado, dia em que foi saqueado, 1e9 lugar ocupado pelo jogador.
- **Povo novo:** entra em `POVOS`, `PACTOS`, `BICHO`, `VIS`, `NAMAO`, `COR_P`, nas receitas do estandarte e no aviso de som `<prefixo>_vem`. Todo povo tem uma fera ou máquina a partir do 2º Cerco.
- **Drive:** a pasta de referências é do Rafa e muda sempre. Ver o que há de novo antes de cada versão.
- **Colisão:** `COL` em `bichos.js` guarda caixas de meia altura (laje, escada, telhado). `ocupa`, `chaoEm` e `degrau` respeitam. Peça que gira ocupa 4 números de bloco seguidos (`giro`).
- **Fendas (`fendas.js`):** outro mundo (`criaMundo(sem,4,tipo)`), com `FN` guardando o de fora em `FN.W0`. `pacote()` sempre grava o mundo de fora. Lá dentro o relógio para, e só se quebra o que o jogador pôs e raiz viva. Chefes: `GOLPES`, `danoSob`, avisos no chão com `aviso()`. Portal: `localF` acha o lugar e `fincaF` monta como mudança do mundo.
- **Povos com `min`:** golens (4º Cerco) e demônios (6º). `TRIB` lista os pactos com tributo.
- **Equilíbrio:** `testes/chefes.py [povo]` põe um robô contra cada Soberano. Ele vence os três primeiros sempre; os dois últimos são de propósito mais duros.

## Co-op (v19, parte 1)
- `rede.js` (transporte, vindo do Curumim) e `coop.js` (jogo) carregam depois de `fendas.js`. `CO` é nulo fora de sala; `souC()` = visitante, `souH()` = anfitrião.
- Transporte: `rede` manda por 6 servidores públicos MQTT, cifrado com o código; `canal` entrega tudo em ordem; `par` tenta WebRTC e volta para os servidores se cair. Mensagem tem de caber em 60 KB: tudo que é lista passa por `lote`.
- O anfitrião manda no mundo, inimigos, Cerco e hora. O visitante simula o próprio personagem; os inimigos dele são cópias movidas por `ligeiroC`. Gravação do visitante: `pacoteC` (mundo dele + personagem atualizado).
- `cadaJ(f)` / `comJ(p,f)` trocam `J` pelo substituto (`J.remoto`) de cada jogador. Efeito que atinge o jogador deve usar `cadaJ` e `apanha`/`aplica`, nunca mexer em `S` direto. `geral(f)`: avisos e sons de f vão para a sala toda.
- Todo dano em inimigo passa por `fere`; todo estado, por `aplica`; toda morte, por `morreE`. Assim já funciona em rede.
- Mudou alguma mensagem: subir o primeiro número de `COV`. Nomes globais não podem repetir entre arquivos: `node testes/nomes.js`.
- Testes: `python3 testes/coop.py` (e `RTC=0`), com `testes/servidores.js` (aedes, ws). Página `teste-rede.html` testa a rede de verdade em qualquer aparelho. Nos testes, `RAIO` mínimo é 3: com 2 a névoa inverte e o chão some.

## Computador e duração do dia (v20)
- `toque` falso = computador: HUD com a classe `rato`, tecla desenhada em cada botão (CSS `::before`), mouse preso por `prendeRato`, controles em `tutorialPC` e `TECS`. Tecla nova: mudar `TECS`, o `keydown` de `jogo.js` e o CSS. Ctrl não é usado, porque Ctrl+W fecha a aba.
- A interface cresce com a janela pela variável `--z` (`tamanho`, em `motor.js`). Textos com "toque" viram "clique" em `pcT`. Teste: `python3 testes/pc.py`.
- `DIA_SEG` é variável (`ligaDia`): 15 minutos por padrão, 10 a 30 no Menu. O Cerco dura no máximo `CERCO_SEG`, seja qual for a noite. Fome e sede não dependem do dia.
- Missão: `misA` conta 30 s (`MIS_SEG`) e encolhe `#mis` para o selo `.cur`; o primeiro toque reabre, o segundo abre o painel.
- Mochila: `S.bol` (0 a 4) e `BOLSAS`; `S.inv` tem sempre `vagasDe(S.bol)` espaços. `VAGAS` é só o tamanho inicial.

## Co-op, parte 2 (v23)
- `grupo.js`, depois de `coop.js`. Combos: habilidade (dentro de `comHab`) marca o inimigo em `e.mk`; golpe de outra classe fecha em `hostToca`/`combina`. Tabela `COMBOS` por par de classes. Dano automático usa `SEMC++`/`SEMC--`, para não fechar combo; durante `pensa`, `CBX` bloqueia.
- Classe nova: pôr em `PAPEIS`, `VISH` e nos pares de `COMBOS`. A marca viaja em 3 bits: até 7 classes. Com mais, aumentar os bits em `estE` e `ligeiroC`.
- Cair em grupo: `J.caido`, 25 s, `levantado(p)`; sem ninguém de pé, volta ao renascer comum. Cerco: `reforca` (tropa) e `vidaCerco`. Votação: `propoe`, `VOTOS`, `cumpre`.
- Teste: `python3 testes/grupo.py` (e `RTC=0`).

## Fendas em grupo e aliados (v24)
- O grupo entra e sai junto: `propoeF`, `entraG`, `voltaG`. Mundo trocado em todos por `abreFenda(k,sem,nv)`; blocos levam `w` (0 fora, 1 Fenda) e `noMundo` aplica no lugar certo. Salas rodam só no anfitrião (`salasF`); avisos no chão e golpes em área passam por `aviso` e `pega`, que já mandam para todos.
- `S.fen` guarda dias do mundo do dono: `diasFen` converte ao entrar e ao gravar.
- Aliados no Cerco: `pactos.js`, `e.ali`, `pensaAli`, `TROPA_ALI` por nível de confiança. Dano é fração da vida do alvo: não desequilibra com o nível.
- Testes: `testes/fendag.py`.

## Som (v25, refeito na v37)
- (v42: a pasta agora é `som3/`, cache `rancor-som-3`; `docs/som/secos.py` refaz os sons de ação.) `som.js` + arquivos em `som2/`, gerados por `/home/claude/rancor-som2/grava.py` (cópia em `docs/som/`): `inst.py` (instrumentos da VSCO 2 CE, cada nota medida e afinada), `musica.py`, `efeitos.py` (gravações CC0). Fontes e licenças em `docs/som/CREDITOS.md`. As amostras ficam em `/home/claude/livre`, fora do repositório.
- **Regra:** material soa como material (criar, bater, pôr, pegar: sem nota). Nota só em recompensa e aviso, sempre em ré e no mesmo tom (`AFINA`). `FANF` abaixa a música enquanto toca.
- **Tema do Rancor:** ré mi fá lá sol (`TEMA`), na capa, no Cerco, em `missao`, `raro` e `vitoria`. Cadência das fanfarras: si bemol, dó, ré maior. Tudo composto para o jogo: nunca citar melodia de outro jogo.
- Cache próprio `rancor-som-2`, que atravessa versões: mudou algum arquivo já publicado, criar `som3/` e trocar `PASTA_S`, o cache, o `sw.js`, `testes/som.py` e `testes/app.py`.
- `SOM.toca(nome,{x,z,v,r})`: com posição, ouve de lado e longe. `alvo()` decide músicas e ambientes. Músicas do Cerco e `r_<povo>` têm o mesmo andamento e entram na mesma batida.
- Teste: `python3 testes/som.py`.

## Sem esquiva (v26)
- Removida a pedido do dono. Avisos dos Soberanos duram 22% mais, dano deles caiu 15%, e a saída é andar ou correr. Pacto dos Elfos nível 3 virou Passo leve; Anões cobram corrida mais lenta; Adaga do Sussurro cura ao estilhaçar.
- Capa (v27): classe `base` em `#capa` quando há `S.est`; a câmera gira em volta da base, nos dois formatos.


## Incursões (v29, `incursoes.js`)
- `forte(cx,cz)`: no máximo uma fortaleza por região de `CELF`=230 blocos, sempre no mesmo lugar para a semente. O lugar não pode depender do save (por isso usa `localF`, e não `S.pf`). Tamanhos: Posto (até 330 blocos do começo), Fortaleza (até 650) e Cidadela.
- `S.ft["cx,cz"]=[marcas, dia da última luta ou da queda, vezes que caiu, mortos (um bit por defensor), dia da ajuda dos aliados]`, ou -1 se havia obra. Marcas em `FM`. Volta mais forte 10 dias depois da queda.
- Inimigos da fortaleza têm `e.ac='f'+chave`; os da batalha têm também `e.bt`. Aliados chamados têm `e.lug` com a chave: nunca passar `poeAli` direto num `map`, porque o índice vira `lug`.
- O anfitrião decide em `acaoFt`; cada um recebe o próprio prêmio por `premia` e `premioFt` (mensagem `fp`). Visitante pede com `ft`.
- `S.rel` é a relíquia, em segundos de jogo, e entra em `soma()`. É pessoal.
- Portão fechado tem `fecha:1`: bloqueia a visão e o golpe, mas não a luz.
- Testes: `testes/incursao.py`, `testes/incgrupo.py` (também com `RTC=0`), `testes/incbot.py` (equilíbrio), `testes/fundo.py` (rocha-mãe).
- Arte: depois de `prepara2.py`, rodar `manopla.py`, `icones2.py` e `rocha.py` em /home/claude/rancor-arte.
- Antes de publicar uma versão grande: três revisores independentes (arte, novato, bugs) numa cópia. Na v29 eles acharam o que os testes não pegaram.


## Base e aliança, investidas (v30, `alianca.js`)
- `S.ob`: anel de defesas do povo do pacto. `l` é a lista de peças [dx,dy,dz,id], `x` as que o jogador tirou (não voltam). `obK` é o mapa posição -> bloco; `daObra()` só vale se o bloco lá for o da peça. Peça da obra nunca rende material.
- A obra só ocupa ar, mato, folha e água rasa. Tronco sem copa é parede do jogador (`ehArv`).
- Armadilha da obra fere 35% e se gasta (`forcaArm`): sem isso o Cerco se vencia parado.
- Investida é um Cerco com `C.inv` (1 a 4). Decidida por semente e dia (`temInv`), nunca na véspera nem no dia do Cerco, e só com alguém perto da base. Termina em `fimInv`.
- Aliados: `e.obr` obreiro, `e.lug` incursão, nenhum dos dois Cerco.

## Recuperar e passar o jogo (`salve.js`)
- Código curto de 6 letras usa a rede das salas com cod 'P'+código. Campo `i` é reservado por `rede()`: a parte vai em `a`.
- Antes de trocar de mundo, `guardaMundo()` copia o atual para `rancor-v1-antes`. Sem espaço, avisa e só troca no segundo toque.

## Vínculo (`vinculo.js`)
- `S.vi` = nível de força emprestado, `S.va` = nível do mais forte. Só em sala, não vai para o save. `nivE`, `comNiv` e `falta0` em regras.js aplicam em vida, dano e defesa. XP passa por `xpV`.

## Itens da classe
- `itemQualquer` só dá peça que serve à classe (`serveCl`). `refaz` converte por insígnias (`CUSTO_REF`), na aba Forja.

## Mão, chão e relógio (v31)
- `naMao`: a arma fica sempre na mão; item da barra aparece 1,6 s ao ser escolhido ou usado, ferramenta enquanto quebra.
- `chao.js`: itens largados (`larga1`, `CHAO`). O anfitrião decide quem pega (`lg`, `pgc`, `chp`, `chx`, `chg`). Somem em 15 minutos, no máximo 40.
- PC: Tab abre a mochila, E e F usam o que está perto, Q larga.
- `horaJ`: hora 0 do dia = 6h.

## v32 (28/12/2026): povos sobem de nível, Mercado, Cerco por rancor, níveis de incursão e Fenda
- `povos.js`: `S.gp` (força do povo), `nivelPv`, `ondaC`. `interC()` dá 5/4/3/2 dias entre Cercos pelo maior rancor (0/6/14/24); `adiantaC` roda a cada manhã e nunca marca para hoje. `numC()` = maior entre kCerco(dia) e `S.nc` (Cercos já ocorridos, somado só em `fimCerco`): `ondasC`, `parteC` e `ondaC` usam isso.
- `C.fila`: quem não cabe na tela espera e entra quando sobra vaga.
- Tributo: Anões pagam sozinhos quando há material; sem tributo eles não vêm (`C.ali=1`) e o pacto só acaba na 3ª falta. `avisoAli()` diz quem vem.
- Incursão: `lvInc(q)` = porte + vezes + S.nf/3; `nvFt`, `guarnicao` e `premioFt(...,lv)` seguem. `FT_VOLTA=5`. Fenda: `lvF(k)` = 1 + vitórias; `nvF(k)`; `maisF`; mensagem `fe:[k,sem,nv,lv]`.
- `mercado.js`: banca vira a cada 15 min jogados (`S.tj`, pessoal), não por dia do mundo. Peça criada (`s.c`) não vende.
- Código do jogo `T2.` (binário por trechos em `empacota`); `T1.` continua abrindo. O Menu não mostra mais o texto.

## v34 (28/12/2026): conjuntos, combo da classe e Masmorras (a v33 não foi publicada sozinha)
- `conjuntos.js`: `SETS` (21, três por classe), peça = item r 4 com `cj`. `temCj(k,n)`, `setSoma` (dentro de `soma`), `setDano`, `setVida`, `setEsp`, `luaM`. Efeitos: `poderHab(k)` depois da habilidade, `golpeu(e,d,tiro,tok)` depois do golpe, `caiuCj(e)` na queda, `vigiaCj(dt)`. Estado curto em `FXS` (não salva; `limpaClasses` zera). Espera nunca passa abaixo de 2,5 s com desconto. Toda peça: +6% dano, -3% dano recebido.
- Efeito de set usa sempre o `S` e o `J` locais: nunca ligar efeito em `fere` sem checar `!CBX&&!J.remoto`.
- Coleção `S.cs`, item `fragcj` (criar 12, subir 4, reciclar dá 4). Combo solo: `fechaSeq`, `seqGolpe`, `FINAL`. `golpeAli` para aliados do pacto.
- `masmorra.js`: `MAS` (em dados.js), `DEFF(k)`=FEN ou MAS, `emM()`. Mundo pelo `geraF` com `zonaM` (6 ala, 7 passagem). `FN.alas`, `FN.chv`; 2 chaves abrem o covil. Tipos de ala em `ALA_N`. Dragões em `DRG`/`golpeDrg`/`voaDrg`; modelo `dragao()` com `def.asa` (7 ossos, `MAXO=7`). Elites: `AFX`, `viraElite`. Masmorra i dá o set i da classe. Escama leva peça de conjunto do +10 ao +15.
- Mensagens novas: `ec` (escudo do grupo), `ma` (prêmio da ala), `rn` (runa tocada). `COV` 10. `S.pac.st` = Cerco sem tributo.
- Testes: conjuntos, masmorra, masgrupo.

## v36 (28/12/2026): Fendas Infinitas e a História
- `infinita.js`: `FN.inf` {n,p,t,T,s,pod,prova}. Tema `i_<chave>` (TEMA e INFD), mundo com `zonaM`. `SELOS` (até 3), `levaI`, `contaI`, `creditaI`, `premioI`. Lá dentro ninguém larga item nem soma rancor. `S.fi` pessoal; `ESS`/`essN` em conjuntos.js. Cair custa 20 s (`voltaI`).
- `historia.js`: `ATOS` (passos com t, l, v, i, f, p, b, nv), `S.hi` do mundo (CMUNDO): só o anfitrião avança; visitante manda `hm` (marca) e `hl` (solta). `HIS` lugares (entram em `DEFF` e `localF`), `fincaH`, `cenaH` (gente em cena, em `CENAH`, sem entrar em E), `fala`. `NS` = Noite Sem Amanhecer (hora presa em .75; `vigiaCerco` parado). `kH().ob` marca o Obelisco para ser limpo ao recarregar. Provação = Fenda Infinita com `prova`.
- `S.bp`: baú ganho e não aberto, pago por `pagaBau` assim que a pessoa está fora. `S.mal`: alas já premiadas no dia.
- Inimigo com `e.fen` não some por distância. `e.sc` não larga nada.
- Mensagens: `inq`, `iq`, `inp`, `lvt`, `hf`, `hp`, `hm`, `hl`, `hn`. `COV` 12.
- Testes: infinita, infgrupo, historia, histgrupo.

## v38 (28/12/2026): muralha dos aliados e portões
- `alianca.js`: `casaOb(c)` acha a casa inteira (ligada ao estandarte) e devolve o contorno `S.ob.b=[x0,z0,x1,z1]`. `planoOb` ergue o muro nele, com o topo na altura do piso da casa e alisado (`tp`), e um vão com `portao` por lado, no trecho mais plano. Obra sem `b` (antes da v38) é refeita sozinha por `refazOb`, e toda manhã o contorno é conferido. Limites: `OB_L` 26, `OB_MAX` 1500 peças. `igualOb`: portão aberto conta como peça em pé.
- `portoes.js` (antes de alianca.js): `vigiaPt` abre para jogador e aliado que chega e fecha depois; com inimigo perto só abre para quem encosta. `S.trv` = trancados (toque no portão). `completaP`: um portão fecha o vão inteiro. `S.op.pt` 0 = manual. Não vale perto de fortaleza (`ftL`) nem na Fenda. Mensagem `ptl`. `COV` 13.
- `preveC()` (povos.js): previsão do próximo Cerco, com as contas de verdade.
- O número da versão aparece no Menu (tela.js): mudar junto com `sw.js`. Teste: `portoes.py`.

## v39 (29/12/2026): runas de habilidade e Cerco mais forte
- `runas.js` (depois de classes.js): `RUNAH[classe][habilidade]` = três [nome, texto]; níveis em `RUN_NV`. `S.ru[classe]=[a,b]` (pessoal). `temR(k,n)` pergunta se a runa vale agora. O que muda a própria habilidade fica dentro de `HAB` (classes.js); o resto em `antesRuna`, `poderRuna`, `golpeRuna`, `drenaR` e `depoisR(tempo, fn)`. Runa nova não pode repetir efeito de conjunto. Troca bloqueada no Cerco e na Fenda. Teste: `runas.py` (uma verificação por runa).
- Cerco: `parteC` vai de 70% a 95% do nível do grupo, e o comandante vem `COM_NV` (3) níveis acima.
- Depois de publicar, conferir se a montagem do GitHub Pages terminou com success: ela já falhou com erro 500 (v38), e aí basta publicar de novo.

## v40 (29/12/2026): habilidade suprema
- `suprema.js` (depois de runas.js): `SUPREMA[classe]` = [nome, segundos, texto], nível `SU_NV` 18, carga `S.su` (0 a 100, pessoal) e valores em `CARGA`. `ganhaSu(n)` é chamado em `fechaSeq`, `mostraCombo`, `golpeAli` e `caiuCj`. Ligada: `J.sup` = {cl,t,tk,f}; enquanto dura não carrega. Golpe inicial em `usaSu` (dentro de `comHab`: marca para combo); golpes seguidos em `vigiaSu` com `SEMC` (não fecham combo).
- Alcance por `pertoS` (até 14 blocos de altura, para funcionar de cima da muralha). Caçador e Ladino não gastam sem alvo. Colosso = servo `tipo:'rei'`, encolhe para caber no teto.
- Tela: botão `#bh2` (tecla Z), faixa `#fxs`, bordas `#fxb`, anel no chão por `rodaSu`. A fatia da espera de toda habilidade fica em `.hab::after`; o `::before` é a tecla no PC. Ícones `arte-ui/<classe>2.webp` gerados por `/home/claude/rancor-arte/suprema.py`.
- Mensagens: `gr:{su:[classe,x,y,z]}` (anfitrião confere classe, nível e 6 s de intervalo) e `sg` (carga do golpe aliado). `COV` 14.
- Bicho manso e totem não contam para o combo da classe. Testes: `suprema.py`, `supgrupo.py`.

## v41 (29/12/2026): a Guerra e o espaço da arma
- `guerra.js` (depois de povos.js): tabuleiro de 4x4 regiões de `CELF` em volta da base. `S.gu` (CMUNDO, só o anfitrião muda): `o` donos que mudaram, `a` povo de quem a terra foi tomada, `g` guarda, `m` exércitos, `b` terra da base ('' se ela saiu do tabuleiro). Começa sozinha depois de `G_CERCOS` Cercos.
- `forte()` sempre passa por `comDono`: `q.pn` é o povo natural, `q.povo` quem manda agora. Terra do jogador: `minhaG(k)`; com a guarnição vencida: `minhaF(k)`. Mudança de dono só por `trocaDono`.
- Exército é um ponto no mapa (`posG`) até alguém chegar a 58 blocos; aí vira inimigos com `e.ac='g'+id` (`poeEx`), e `caiuG` desconta. Marcha .36 do dia e mais .24 no portão. Sem ninguém lá, `resolveG` sorteia por `chanceG`.
- Ritmo: ataque a você no máximo a cada 3 dias (5 depois da vitória), nunca no dia nem na véspera do Cerco. Terra conquistada já vem com guarda 1. `deltaG` põe ou tira gente do Cerco conforme as terras do povo.
- Soldados humanos: `e.hum`, `e.ali`, `e.lug`, sem `b.povo`. Bandeira no portão: `animaBan`.
- Tela: Mapa > Guerra (`P.dia===2`), `painelG` e `pintaG`. Ícones por `/home/claude/rancor-arte/guerra.py`. Mensagens `ga` (pedido) e `gp` (prêmio). `COV` 15. Testes: `guerra.py`, `gugrupo.py`.
- **Espaço da arma:** `J.sel===ARMA_S` (-1), último da barra, ao lado da mochila. Mostra `S.eq.arma` ou o punho; nada mais entra ali. Tecla 9. Teste: `arma.py`.

## v42 (29/12/2026): caravanas, som sem nota e socorro dos aliados
- **Som, regra do dono:** nenhum som de ação tem nota. Nota só em `nivel`, `raro`, `missao`, `vitoria`, `derrota`, `traicao`, `sino`, `trompa`, `<prefixo>_vem` e uivo. Conferir com `python3 mede.py` em `/home/claude/rancor-som2` (tempo em que uma nota aguda se mantém: ação deve ficar abaixo de 0,13 s). Impacto de magia por elemento: `somEl(p)` (`geloh`, `fogoh`, `seivah`, `magiah`). Novos: `pronto`, `suprema`, `moeda`.
- **Socorro (`pactos.js`, `vigiaSoc`):** bando de povo rival fora do Cerco chama o aliado. Perto da base (55 blocos) vem a tropa do nível; longe, menos, e só contra dois ou mais. `e.soc` = segundos sem perigo até ir embora. Obreiro (`e.obr`) também luta. Fortaleza e acampamento ficam fora (`hostilS`).
- **Caravanas (`caravana.js`):** `S.cr` (CMUNDO). Carroça `e.b.carro` nunca toma golpe (`fere` sai antes); quem anda é `pensaCar`, pelo ponto `posCv`. `ac`: `k`+id carroça, `c`+id guardas rivais, `r`+id assaltantes. Escolta: `e.hum` com `lug='c'+id`. Duas por dia, uma de cada vez; prêmio dividido em `pagaCv`. Pedido recusado volta a carga por `cx`. Mensagens `cv`, `cp`, `cx`. `COV` 16.
- Testes: `caravana.py`, `cvgrupo.py`, `socorro.py`.

## v43 (29/12/2026): recados, chamar aliados no PC e muro sem buraco
- `recados.js` (depois de tela.js): todo `cartaz`, `fala` e `avisa(…,1)` passa por `guardaRec` e fica em Mapa > Mensagens (`P.dia===3`), botão `#bmsg` ou tecla L. Guardado em `localStorage` `rancor-msg`, por mundo, fora do save.
- **Regra do dono:** mensagens nunca se cobrem. Tela alta (560 ou mais): a fala desce para baixo do cartaz (`arrumaRec`). Tela baixa (`telaBaixa`): uma por vez.
- Mouse preso não clica em botão da tela: toda ação nova do HUD precisa de tecla no PC e do selo com a letra. B chama os aliados (`chamaAliados`), Enter fecha a conversa, O abre o botão dela.
- Muro: `chaoOb` devolve `v[2]`=1 quando o chão é bloco do jogador, e o muro passa por cima. `faltaOb` dá até 3 voltas na mesma obra. `S.ob.v` 2 = desenho atual.
- `camera`: quem está colado na câmera fica invisível (`e.oc1`). Teste: `recados.py`.
- Golpe de perto sempre passa por `golpeLivre(a,b)` (parede, porta, vidro e cerca bloqueiam; muro de 1 bloco não). Vale para inimigo, aliado, servo e jogador. Teste: `parede.py`. Botão que não pode ser usado aparece apagado e com o motivo escrito (`negaProf`).
- `desvioFt(e,alvo)`: em volta de fortaleza, inimigo, aliado e soldado dão a volta na muralha e passam pelo portão sul. Portão na beira de penhasco (`penhasco`): o exército aparece no pátio. Quem trava por 7 s volta para o grupo.

## v44 (29/12/2026): pedras preciosas e montarias
- `gemas.js` (depois de arte.js): 6 pedras × 3 tamanhos, itens `gm_<pedra><1..3>`. Encaixe na própria peça, `s.gm=[…]`, até `encN(s)` (1,1,2,2,3 por raridade; amuleto 1). Entram em `soma` por `gemaSoma`. Na arma dão um atributo, nas outras peças outro. Tirar é de graça e devolve inteira. Peça que some passa por `soltaGm` (reciclar, vender). Cada povo larga a sua (`GEMAS[k][4]`); chefes, baús, Fendas e minérios também (`daGm`).
- `montaria.js` (depois de povos.js): 6 montarias (`MONTA`), `S.mo={t:{…},a}` pessoal, `J.mo` = montado agora. Cavalo por insígnias no nível 5; as outras por pacto confiança 2 ou Soberano vencido. Atacar, usar habilidade, cair, Fenda e urso desmontam (`desce`). Montado `J.h`=2,4. `veloMo` entra em `moveJ`; pulo em `pular`. Tombo por dano somado em `caiMo`. Tecla K, botão `#bmt`, aba `monta`.
- Co-op: 9º campo de `meuEst` = montaria do amigo; `COV` 17. Desenho em `poeMo` para todos; `tiraVis` limpa.
- Usar o estandarte da base abre o Mercado.
- Nos testes, `monta` é nome de função do AJ: a do jogo chama `sobeMo`.
- Testes: `gemas.py`, `mogrupo.py`.

## v45 e v46 (29/12/2026): trajes em três camadas (direção de arte do dono com o Gemini)
- As cores exatas vêm da nota do dono no Drive, "Paletas e Diretrizes dos 21 Conjuntos" (id 1VZHw2u25QHFx0fslBPTAoOZ8E4urXhvOh1ha6XifZf8). Não trocar sem ele pedir.
- `cores.js` (antes de arte.js): `CORES[conjunto]=[base 60%, tema 30%, detalhe 10%]`, `COR_LEND` para lendários sem conjunto, `corS(s)` devolve as três. **Regra:** nunca pintar tudo de uma cor só. A cor diz o tema (gelo e raio azuis; fogo e sangue vermelhos; mata e veneno verdes; luz linho e ouro; morte roxo e osso). 21 cores de tema diferentes, cobradas no teste.
- `pintaTraje` repinta a textura da classe (atlas 40) por máscara (`PARTE[classe]`: 0 base, 1 tema, 2 detalhe, 3 couro que fica) e gera uma camada pronta por conjunto em `roupasTex` (`RIDX['cj_'+k]`, `RIDX['le_'+classe]`). Sem custo por quadro.
- `trajes.js` (depois de recados.js): `fazBoneco`, `CABECA` (visor em T, capuzes, tiara, galhada), `PEITO` (ombreiras, manto com faixa, correias, folhas), `MAO_E` e `BRILHO`.
- **Escudo aparece só no Guardião.** O item é o mesmo (`escudo`), mas nome, ícone e modelo mudam pela classe (`CLN`, `CLI`): Orbe, Tomo, Lampião, Segunda adaga, Aljava, Totem. `IT.escudo.n` e `IT.elmo.n` são getters.
- Armas: `armaTom` mantém aço, osso, couro e madeira; só pedra, brilho e runa levam a cor. Ícones por classe feitos em /home/claude/rancor-arte/trajes.py.

## v48 (29/12/2026): oficina do Torin
- `oficina.js` (depois de mercado.js): `devolve` usa `materiaisDe` (retalhos, liga, núcleo, brasa por raridade; conjunto continua em `fragcj`, peça da bancada em material). Forja tem três telas por `P.of`: '' Melhorar, `desf` Desfazer (em qualquer lugar), `cria` Criar com o Torin (só com ele solto e a 45 blocos do estandarte).
- `TORIN`: quatro qualidades com material, insígnias e chances. Tipo escolhido, resto sorteado; atributo garantido por +6. Lendária: 20% de conjunto da classe. O teste cobra que criar e desfazer nunca dê lucro.
- `da` copia o item: para achar a peça na mochila depois, comparar `v.at===s.at`.
- Teste: `oficina.py`.

## v49 (29/12/2026)
- `vidaCh(s)`: material e peça Comum ou Incomum somem do chão em 5 min; peça Rara ou melhor e pedra preciosa, em 1 dia do jogo. Dormir conta. Piscam nos últimos 20 s. `#rumo` e `#grupo` não se cobrem.

## v50 (29/12/2026): dinheiro virtual e desfazer automático
- Insígnia é dinheiro: mora em `S.din` (PESSOAL, `COV` 18). `conta`, `tira`, `paga` e `da` tratam `'insignia'`; nada muda para quem chama. `juntaDin`/`juntaBaus` convertem pilhas antigas ao abrir. `hudDin` anima `#din`. No chão ela ainda é item (`largaDin`), para dar a um amigo.
- Nos testes, `S.inv.fill(null)` zera também o dinheiro (`ZERA` em base.py).
- `dinheiro.js` (depois de oficina.js): `autoDz(s)` dentro de `achou`: desfaz sozinho o que cai até a raridade de `S.op.rec` (0 a 4). **Regra do dono:** botão em lote e automático nunca pegam lendário nem conjunto, nem peça melhor que a vestida. Peça criada ou comprada chama `achou(s,1)` e fica.
- `botoesDz()`: um botão por raridade (Comum a Épico), na Mochila e em Forja > Desfazer.
- Exército aliado em marcha (`a.al`) agora existe no mundo: `marchaAli` cria a coluna (`e.mrc`=id do exército, `e.fil`=lugar na fila, `lugM`) a menos de 75 blocos de alguém e some a mais de 95. Luta com quem encontra e a marcha espera. Ao chegar com jogador na fortaleza, vale a investida de antes. Aliado morto diminui `a.n`.

## v51
- `poeEu` desenha você nos dois mapas (geral e Guerra), girando com `J.yaw`, sobre um disco escuro.

## v52
- `semBanner` (historia.js): sem estandarte fora do Cerco, o anfitrião ganha outro na mochila e um aviso de quem volta. Mercador, Torin, Lyra e Vael dependem só de `S.est`.

## v53
- Mercado > Construção vende vidro, tronco, areia, fibra e graveto. `ondeVem(i)` escreve na receita de onde vem o que falta (receita e aba do Mercado).

## v54
- `avisaNova`/`atualiza` (recados.js): versão nova com o jogo aberto avisa, mostra faixa no painel (`.nova`) e a tecla U salva e recarrega. Procura versão a cada 3 min.

## v55
- Provação da Técnica: o Diário ensina o combo (`comoCombo`, campo `x` do passo) e `#prv` mostra o próximo passo dentro da arena (`hudProva`).

## v56
- `poeFarol` (fendas.js): coluna de luz no destino seguido (`S.seg`), some a 9 blocos, em Fenda e no Cerco. Painel da Guerra diz distância, direção, a quantos blocos a guarnição nasce (r+30) e o lado do portão.

## v57
- `deposito.js`: `S.dep` (null ou {id:n}), do nível 100, por ativação. `conta`/`tira`/`da` (regras.js) olham `S.dep`; `REC` = o que vira número; `juntaDep` no hud (mudouInv) esvazia espaços >=8 e completa a barra a 99. `comDep` usa/larga por um espaço provisório. Item novo empilhável: decidir se entra em `DEP_G`. Teste deposito.py.

## v58
- Ato IV passo 2 `selos` (Câmara das Cinco Mãos: `m0-4`, `falsoH`, `acusaH`, `fal`, `g_selos`) e Ato V passos 1 e 2 `exped` (`e0-3`, depois `ec:1` com `ECOS`, `eco`). `S.hi.v=2`; `limpaHi` move saves antigos. Passo com `x` mostra pistas no Diário. Não usar índice fixo de passo: `naP(texto)`. COV 19.

## v59
- `pedreiro.js` (Mercado > Obras, `P.mk=pdr`): `anotaQb` (chamado em `quebraPov`) guarda em `S.qb` o que o inimigo derruba; `consertaB`, `reforcaB` criam `S.pdr` (fila de 5 em 5), `vigiaPdr` executa (chamado em vigiaH), para no Cerco. Só anfitrião; `qb`/`pdr` não vão em CMUNDO. `S.op.pdr` = conserto automático. Teste pedreiro.py.

## v60
- `dupla.js`: segunda classe (`S.c2`, `S.sl`, `S.sx`), níveis 30/60/100 (`C2_NV,C2_MIX,C2_FIM`), tecla Y, `DUPLAS`, `golpeFinal`. Habilidade se lê por `slotH/hk/temCl`, nunca por `S.cl` direto. `c2` é limpo logo depois de `cl` em `limpaS`.
- `tormento.js`: `S.tor` 0–10, `torV=1.6**n`, `torD=1.28**n`, não vale na Fenda Infinita; o anfitrião manda. Fenda Infinita aceita qualquer nível de 1 a 999.

## v61
- `poderes.js`: `LPOD` (35), `s.pw`, `S.pod` (livro), `aprendeP` ao desmontar, `gravaP` (15 ins. + 1 Brasa). Ganchos `antesP/poderP/espP/multP/danoP/golpeP/caiuP/comboP/apanhaP/vigiaP`.
- `eventos.js`: `S.ev`, 4 tipos, a cada 4–7 min; `evn`/`evp` no co-op. Aliado de evento tem `e.ev` e NÃO tem `e.lug`: usar `e.lug?.`.
- `comoter.js`: `COMO`, `fontesDe`, `botaoC`. Item novo precisa ter fonte (teste como.py cobra todos). COV 21.
- "Qual Cerco é este" é `numC()`, nunca `kCerco(S.dia)`: o rancor antecipa Cercos. Dentro de `fimCerco`/`premioC` o Cerco vencido é `numC()-1`. Bug visto pelo Rafa: Metal estelar trancado no 7º Cerco.
- Testes: poderes, como, dupla, evgrupo.

## v62
- `amigo(e)`: minifenda (`b.mini`) e inimigo da história (`e.hi`) nunca são amigos, nem com pacto; a regra do pacto virou `amigoP`. Bug visto pelo Rafa: com pacto dos Demônios, as três minifendas do Ato V eram invulneráveis.
- Servos: `servoT()` 180 s (Legião 300, Horda metade). `chamaServos` renova quem está de pé e completa até o teto. `vagaS` dá uma vaga a cada um nos flancos (atrás fica a câmera). `separaC(dt)` afasta servos, aliados e inimigos encostados; Soberano, totem e carroça não são empurrados; visitante só move os próprios servos.
- Rei Caído: 60 s em campo (`reiV()`); `J.sup` dele dura só 2 s para não travar montaria; a carga só volta a subir quando ele some.

## v63 (publicada junto na v65)
- `rivais.js`: comandante derrotado (`nasceRv` em morreE1) pode virar rival: `S.rvs` (CMUNDO) `{id,d,l,f}`. No máximo 1 por dia e 3 vivos; volta no dia seguinte como acontecimento `rival` (`S.ev.a.r`), sozinho ou por `desafiaR` (Mapa > Rivais, `P.dia=5`). `CIC` cicatriz = tipo do último golpe (`tipoRv`), que passa a ser a fraqueza (+30%). `LIC` lição escolhida pelo que o jogador mais usou (`e.uso`); `barraRv` dentro de `aplica`. 3ª queda depois de voltar é de vez.
- Entidade: `e.rv` (dados), `e.rvg` (guarda), nunca amigos nem com pacto. Rosto = placa fina da frente do corpo (`vesteRv`). Círculo no chão do mundo aberto: `avisoR` (mensagem `awr`).
- **Regra do dono:** derrubar o jogador não fortalece ninguém; `r.m` só muda a fala. Não criar hierarquia nem promoção entre inimigos (patente do sistema Nemesis).

## v64 (publicada junto na v65)
- `colecao.js` (Mapa > Coleção, `P.dia=6`, `P.cq` c/b/t): `S.bes` bestiário (10/50/200 = +2/5/10% de dano no tipo, `estudoB` em `fere`), `CONQ` conquistas (`S.cq` recebidas; prêmio só ao tocar em Receber, nada expira), `TROF` blocos-troféu (`S.trf`, +2% de experiência cada, até 26 blocos do estandarte).
- Conquista nova: linha em `CONQ` com valor lido de contador que já existe. Bicho novo entra sozinho no bestiário (`besL`), com retrato de `fotoB`.
- `icoForma` (arte.js): ícone em perspectiva para troféus e monumentos.

## v65
- `talentos.js` (Classe > Talentos, `P.cjt=3`): `S.tal` {id:0–5, k:chave}. 1 ponto a cada 4 níveis desde o 20 (`talP`), 3 caminhos, 1 chave por vez com 12 pontos no caminho, redistribuir grátis. Os efeitos entram onde o número nasce: `talDano` (setDano), `talVida`, `talSoma` (essSoma), `talEsp` (espera), `talCura`, `talPreco`, `talXP`, `talApanha`, `talSalva`, `talGolpe`, `talServo`. COV 24.
- Testes: rivais, rvgrupo, colecao, talentos.
- Maratona (`testes/maratona.py`): personagem de nível 137 joga sozinho em cada pacto (acontecimentos, rival até o fim, Cerco). Rodar antes de publicar: foi ela que achou o erro de `guardaG` com aliado sem `e.lug` (viajantes + Guerra ativa) e inimigos de acontecimento presos em caverna (`soltaEv`).

## v66
- `hordas.js`: Arena das Hordas (Mapa, ou Fendas e Arena). Usa a arena da Fenda Infinita: `FN.inf.hd` (`emHd()`), `salasI` desvia para `ondaH`. Onda w: nível = grupo + w - 1, vida ×1.085^w, golpe ×1.12^w (mais 5% por onda depois da 25); a cada 5 comandante, a cada 10 Soberano (`venceSob` não encerra); depois de 40 s a horda enfurece. Prêmio em `premioW`, na hora, para cada jogador (`hw`). Marcos pagam uma vez (`HD_MARCO`).
- **Regra do dono: nada se perde.** Sem perda de experiência; `hdUso(i)` anota poção, comida e flecha gastas, `hdDev()` devolve na saída (ou ao entrar de novo, se o jogo fechou no meio). Não se constrói lá dentro (`cabeF`), para não haver bloco duplicado.
- Bênçãos `BEN`/`HDB` são locais e só valem com `emHd()`; entram pelas funções de `talentos.js`. Testes: hordas, hdgrupo. COV 25.
- `seta(S,s)` compara de verdade (dano/s, vida e defesa com a peça vestida); quem quebra bônus de 4 ou 6 peças do conjunto da classe é sempre pior. Vale para a seta da mochila e para o Desfazer sozinho. Não voltar a usar `pesoItem` para isso.

## v67: atualização que chega a qualquer celular (30/12/2026)
- **O que houve:** o celular dele ficou parado numa versão entre a v31 e a v39. A instalação antiga era tudo ou nada (222 arquivos, 5 MB): um arquivo falhava e tudo recomeçava. E páginas anteriores à v54 não avisavam que havia versão nova.
- **Agora:** cada arquivo tem impressão (`H` em `sw.js`, escrita por `ferramentas/impressoes.py`, que `publica.sh` chama sozinho). Só baixa o que mudou, tenta de novo, continua de onde parou e reabre sozinho as páginas anteriores à v54.
- `versao.js`: **`VERSAO` tem de ser igual ao `V` do `sw.js`** (o teste `portoes` confere). Versão na capa e em Menu > Versão, porcentagem do download, "Procurar atualização" e "Baixar o jogo de novo" (baixa por cima, nunca apaga antes). `travaV()` é a única regra de "pode recarregar agora?".
- Todo arquivo novo do jogo entra em `ARQ` (sw.js) e depois roda `impressoes.py`.
- Celular: bênçãos da Arena no alto, longe dos poderes, e surgem depois do cartaz; um aviso por vez com painel aberto; espaços da mochila maiores em tela baixa.
- **Testes novos, obrigatórios antes de publicar:** `testes/atualiza.py` (de v38 e v66 até a atual, com falhas de rede, na luta, sem rede e com aparelho cheio) e `testes/celular.py` (seis tamanhos de tela). Versão grande passa também por um revisor separado, que não viu o trabalho. Na v67 ele achou dez problemas que os testes não pegavam.
- Nunca testado: aparelho real, iPhone, dois celulares em co-op.

## v68: teclas
- `teclas.js`: `toque` é variável e acompanha a mão (`mudaModo`): mouse ou tecla liga o modo PC (`body.pc`, `#hud.rato`), dedo volta ao celular. Selo de tecla é `<kbd>` (só aparece em `.pc`). **Nunca pôr selo em `.bt::before`**: é a moldura do botão, e o selo fica atrás do texto (foi o defeito da conversa até a v67).
- Conversa com escolha: 1 e 2 (O e Enter seguem valendo). Janelas: `botoesP()` numera de 1 a 9 os `.bt` à vista; `teclaP` ignora os primeiros 350 ms. I explica os efeitos.
- `testes/teclas.py` falha se algum botão do HUD ficar sem selo visível.
