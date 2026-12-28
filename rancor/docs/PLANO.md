# Plano do Rancor

Atualizado em 28/12/2026, depois da v5.

## Medido na v5
Tela de 860 x 388, alcance de 5 pedaços, computador sem placa de vídeo.

| Item | Valor | Meta da Bíblia |
|---|---|---|
| Chamadas de desenho, cena calma, sem sombra | 87 | até 100 |
| Chamadas, cena calma, com sombra do sol | 173 | até 100 |
| Chamadas, 20 inimigos, sem sombra | 237 | até 100 |
| Chamadas, 20 inimigos, com sombra | 453 | até 100 |
| Montar a malha de um pedaço | 2,8 ms (pior 4,4) | fora do quadro |
| Gerar um pedaço | 1,2 ms (pior 1,6) | fora do quadro |
| Faces economizadas juntando blocos iguais, mantendo a luz suave | 13% | |
| Faces economizadas, sem a luz suave | 58% | |

Conclusões:
- O excesso vem dos **inimigos** (cerca de 7 chamadas cada, o dobro com sombra), não do terreno.
- *Web Workers* valem a pena: no celular, malha e geração devem custar mais do que aqui e causar trancos ao andar.
- *Greedy meshing* rende só 13%, porque a sombra de canto e a luz mudam de bloco para bloco. Fica para depois, se o celular pedir.
- *Texture atlas*: já usamos algo melhor, uma textura em camadas, com uma só troca e sem vazamento de borda.

## Já feito
Modo deitado, tela cheia, aviso para virar, HUD nos cantos, contorno, rachaduras, vibração, 1ª pessoa com mão, luz por face, sombra de canto, pactos com elfos e anões, capitães, silêncio antes do Cerco, Forja com teto por raridade, 3 lendários.

Os 4 bugs críticos da Bíblia (escudo, capa, faixa do Cerco, item na mão) estão corrigidos e têm teste automático.

## Próximas versões
**v6, desempenho e toque**
- [ ] Geração e malha em Web Worker, com buffers transferidos
- [ ] Um desenho por inimigo, em vez de 7
- [ ] Resolução limitada a 1,5 no celular; névoa de 45% a 95%
- [ ] Pausa de impacto: 45 ms no crítico, 75 ms no Estilhaço
- [ ] 100 ms de tolerância no pulo; tremor com opção de desligar
- [ ] Opacidade e tamanho dos botões nas opções
- [ ] Paleta conferida com `biomas`, `cerco-noturno` e `base-humana`
- [ ] Faixa "O Rancor dos Elfos chegou"

**v9, classes: feita.** Falta a habilidade emprestada do nível 12, que vem com a Provação, na v11.
**v10 e v11, feitas:** botão de uso por perto; visual novo com as imagens 17, 26 a 29, 36 a 43.
**v12, feita:** portão, paliçada, cerca, aríete, Lobo Alfa, quarta onda e obsidiana a partir do 3º Cerco; estandartes, sino e balista com forma própria; retratos e ícones de estado.
**v13, feita, orcs:** quatro guerreiros, Javali de Guerra, Totem de Fúria, tempestade de areia, pacto com Código de Sangue, machado de guerra que sangra, acampamentos no deserto, rostos do atlas 69, clima leve (75), ícone novo (66).
**v14, feita:** meia-laje, escada, telhado, janela, estações com forma própria, armadilhas, poções, botões de ocasião (Beber, Ferver, Comer), Organizar e Guardar os iguais.
**v15, feita:** Fendas (salas, selos, baú), Sylgor, Brakk e Zarakh, monumentos, mapa de Oren com Seguir, cervo, carneiro e urso, projéteis (107), lava e portais animados (106), tela de controles (110).
**v16, feita:** golens e demônios (Cerco, pacto, fogo na madeira, Minifendas), Vulkran, Malgor em três fases e os três finais.
**A fazer:** Provação do nível 12 (59), Torin, Lyra e Vael (30, 113), Fendas Infinitas com selos (70, 112), montarias (78, 99), conquistas (87, 100), bestiário (89), minimapa redondo (114), interiores (76), lendários novos (97).
**Por último:** co-op para 4 (88).
**Depois, sem data (o Rafa pediu para esperar), novas classes do Pack 6:** Bárbaro, Piromante, Paladino, Alquimista, Bardo e Samurai. Imagem em `docs/art-refs/novas-classes.jpg`.

## Onde a Bíblia e o jogo divergem
| Tema | Bíblia | Jogo hoje | Proposta |
|---|---|---|---|
| Sombra do sol | sem sombra projetada | ligada, desliga sozinha se pesar | manter como opção: as imagens de meta têm sombra |
| Nuvens | cúbicas suaves | volumosas | seguir as imagens |
| Forja, Épico | não citado | +8 | manter +8 |
| Pacto dos Anões | esquiva 10% pior | esquiva 10% pior | feito na v6 |
| Capitães | promove quem mata o jogador | promove quem derruba a muralha e foge | manter: patente Nemesis até 08/2036 |
| Soberano dos golens | Vulkran, o Colosso das Profundezas | Vulkran | igual; monumento Núcleo de Vulkran |
| Nutrido | 100% de comida e água | acima de 50% | manter 50%: 100% duraria segundos |
| Arco das Cinzas Verdanas | nome antigo | não existe | Arco das Cinzas Élficas |
| Braseiro de Desafio | novo objeto | Sino do Cerco faz isso | manter o Sino, ou trocar o nome |

## Achados dos testadores que ficaram abertos
- Obsidiana e quarta onda entraram na v12: medir de novo a curva do dia 13 em diante.
- Água não enche buracos grandes; base cercada de água por 9 blocos ou mais perde sem luta.
- Construção: faltam meia-laje, escada e telhado.
- Marreta na mão impede abrir baú e bancada (proposital, para poder consertá-los).
- Em pé, 4 avisos encostam no direcional em telas de 640x360.

## 28/12, v19 e v20
- Feito: co-op parte 1 (sala com código, até 4 no mesmo mundo), ícones do Pack 12, jogo no computador, dia de 15 minutos com opção no Menu.
- Co-op parte 2 (feita, v23): dificuldade do Cerco pelo número de jogadores, combos entre classes, reerguer amigo caído, voto do pacto.
- Co-op parte 3: Fendas em grupo.


## Ordem combinada em 28/12/2026
1. [x] Incursões (v29)  2. [x] Base e aliança, com invasões noturnas mais perigosas (v30)  3. [x] Masmorras e conjuntos (v34)  4. [ ] História no Diário (cinco atos)  5. [ ] Guerra  6. [ ] Comércio (Mercado por insígnias já na v32)
Próxima: v33 = Masmorras + 21 sets (2/4/6 peças, 3 por classe; tabela na nota do Obsidian) e combos também sozinho. Depois: Fenda Infinita, elites com poderes, extrair poder lendário, encantar. Pedir revisão também do que entrou por último na v32.
Sobras da revisão da v29: braço em primeira pessoa com cara de caixa, ícones pequenos de comida e água, botões de texto sem moldura de metal, mapa que some ao rolar a lista deitado.
