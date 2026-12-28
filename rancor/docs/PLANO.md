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
**v10, orcs:** corpo, deserto, totens, pacto e Código de Sangue. Torres e acampamentos.
**v11, Fendas:** primeira Fenda, Provação do nível 12, Sylgor e Brakk.
**v12, montarias:** cavalo, lobo e carneiro; depois javali e cervo.
**v13, golens e demônios:** obsidiana, Pacto Proibido, Malgor.
**v14, co-op para 4:** sala, tríade e votação de pacto.

## Onde a Bíblia e o jogo divergem
| Tema | Bíblia | Jogo hoje | Proposta |
|---|---|---|---|
| Sombra do sol | sem sombra projetada | ligada, desliga sozinha se pesar | manter como opção: as imagens de meta têm sombra |
| Nuvens | cúbicas suaves | volumosas | seguir as imagens |
| Forja, Épico | não citado | +8 | manter +8 |
| Pacto dos Anões | esquiva 10% pior | esquiva 10% pior | feito na v6 |
| Capitães | promove quem mata o jogador | promove quem derruba a muralha e foge | manter: patente Nemesis até 08/2036 |
| Soberano dos golens | Khaz-Mor | Vulkran, o Colosso das Profundezas | segue o padrão dos outros; Khaz-Mor lembra Warcraft |
| Nutrido | 100% de comida e água | acima de 50% | manter 50%: 100% duraria segundos |
| Arco das Cinzas Verdanas | nome antigo | não existe | Arco das Cinzas Élficas |
| Braseiro de Desafio | novo objeto | Sino do Cerco faz isso | manter o Sino, ou trocar o nome |

## Achados dos testadores que ficaram abertos
- Do dia 13 em diante falta degrau de material e de desafio: tratar junto com classes e Fendas.
- Água não enche buracos grandes; base cercada de água por 9 blocos ou mais perde sem luta.
- Construção: meia-laje, cerca, portão, telhado; balista e sino ainda são cubos; estandarte alto.
- Marreta na mão impede abrir baú e bancada (proposital, para poder consertá-los).
- Em pé, 4 avisos encostam no direcional em telas de 640x360.
