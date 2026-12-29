#!/bin/sh
# ciclo completo de testes. Só publicar quando os grupos terminarem sem falhas.
# uso: sh roda.sh [1|2|3]  (sem número, roda tudo). Grupos podem rodar juntos, cada um com a sua PORTA; o 3 usa a rede de teste e vai sozinho
# precisa de: node, python3 com playwright, google-chrome e "npm i aedes ws" numa pasta apontada por NODE_PATH
cd "$(dirname "$0")"; n=0; G=${1:-0}
t(){ g=$1; shift; [ $G = 0 ] || [ $G = $g ] || return 0; L=/tmp/teste-$G.log; echo "== $*"; "$@" > $L 2>&1; r=$?; grep -aE "FALHA|ERRO|TRAVOU|RESULTADO|PROBLEMA" $L || tail -4 $L; [ $r = 0 ] || { n=$((n+1)); cp $L "/tmp/falhou-$G-$n.log"; }; }
t 1 python3 arquivos.py
t 1 node regras.js
t 1 python3 despertar.py
t 1 python3 atualiza.py
t 1 python3 organiza.py
t 1 python3 caneta.py
t 1 python3 som.py
t 1 python3 tela.py ${SEG:-60}
t 1 python3 mapas.py
t 1 python3 graficos.py
t 2 python3 imigracao.py
t 2 python3 mundo.py
t 2 python3 fusao.py
t 2 python3 leitura.py
t 2 python3 ivan.py
t 2 python3 refino.py
t 2 python3 dinheiro.py
t 2 python3 eua.py
t 2 python3 paises.py
t 2 python3 historia.py
t 3 python3 conexao.py
t 3 python3 dupla.py
t 3 python3 dupla-pesadelo.py
t 3 env SO="eua centro" python3 campanha-dupla.py
t 3 python3 campanha-dupla.py
echo "== grupos com falha: $n"; exit $n
