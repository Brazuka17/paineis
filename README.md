# Painéis

App pessoal (PWA) com três painéis — **Financeiro**, **Radar de Mercado** e **Viagens & Milhas** — publicado em
https://brazuka17.github.io/paineis/.

## Como funciona
- O repositório contém **só código**. Nenhum dado pessoal fica aqui.
- Ao abrir, o app pede login Google (escopo `spreadsheets.readonly`, só leitura) e lê as planilhas direto do Google no navegador.
- O login só funciona para usuários de teste autorizados no projeto Google Cloud e só a partir de `https://brazuka17.github.io`.
- O token vale 1 hora e fica no próprio navegador. "Sair" revoga o token e apaga os dados guardados no aparelho.
- As rotinas diárias continuam gravando nas planilhas; o app apenas lê.

## Estrutura
- `financeiro/`, `mercado/`, `viagens/` — uma página e um manifesto por painel (cada um instala com ícone próprio).
- `core.js` — login, leitura do Sheets, formatos e gráficos. `modules/*.js` — cada painel.
- `config.js` — Client ID OAuth (público) e IDs das planilhas.
- `sw.js` — cache só dos arquivos do app; nunca dos dados.
