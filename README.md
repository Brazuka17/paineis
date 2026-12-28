# Painéis

App pessoal (PWA) com três painéis — **Financeiro**, **Radar de Mercado** e **Viagens & Milhas** — publicado em
https://brazuka17.github.io/paineis/.

## Como funciona
- O repositório contém **só código**. Nenhum dado pessoal fica aqui.
- Ao abrir, o app pede login Google (escopo `spreadsheets.readonly`, só leitura) e lê as planilhas direto do Google no navegador.
- O login só funciona para usuários de teste autorizados no projeto Google Cloud e só a partir de `https://brazuka17.github.io`.
- O token vale 1 hora e fica no próprio navegador. "Sair" revoga o token e apaga os dados guardados no aparelho.
- As planilhas da família são só lidas. O que é preenchido no app vai para uma planilha criada por ele (`drive.file`, pedido só na primeira gravação); a rotina diária leva cada entrada para a planilha final.
- O bloqueio por digital só esconde a tela neste aparelho: não cifra os dados guardados.

## Estrutura
- `financeiro/`, `mercado/`, `viagens/` — uma página e um manifesto por painel (cada um instala com ícone próprio).
- `tema.js` — tema claro/escuro, esconder valores e bloqueio. `extras.js` — caixa de entrada, Hoje, busca, menu e agenda.
- `core.js` — login, leitura do Sheets, formatos e gráficos. `modules/*.js` — cada painel.
- `config.js` — Client ID OAuth (público) e IDs das planilhas.
- `sw.js` — cache só dos arquivos do app; nunca dos dados.

## Curumim x Monstros (jogo)
Antes se chamava Encantaria; a pasta, os ícones, o cache e a chave do progresso mantêm o nome antigo de propósito, para ninguém perder o jogo salvo.
`encantaria/` é um jogo à parte, com manifesto, ícone e service worker próprios (cache `encantaria-*`). Não usa login, planilhas nem os arquivos dos painéis.
Balanceamento em `encantaria/dados.js`; regras de batalha (duplas) em `encantaria/batalha.js`; 3D em `encantaria/cena3d.js` (three.js r159 local). O código de SALVAR JOGO depende da ordem de `IDS` e `GOS` em `encantaria/jogo.js`: não reordene. A cada mudança, suba a `VERSION` em `encantaria/sw.js`.
Testes: `node encantaria/testes/regras.js` (60 mil lutas aleatórias) e `encantaria/testes/tela.py` (joga pela tela e confere modelos, vida e painel; precisa de Playwright). Rode os dois antes de publicar.

## Rancor (jogo)
Sobrevivência em mundo aberto de blocos com RPG, em `rancor/`. Página: https://brazuka17.github.io/paineis/rancor/
Progresso e cache usam só o prefixo `rancor-`, porque o endereço é dividido com os outros apps. A cada versão, subir o número em `rancor/sw.js`.
Testes: `node rancor/testes/regras.js`, `python3 rancor/testes/jogo.py` e `python3 rancor/testes/app.py`.
