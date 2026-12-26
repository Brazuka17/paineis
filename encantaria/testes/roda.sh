#!/bin/sh
# ciclo completo de testes. Só publicar quando terminar sem falhas.
# precisa de: node, python3 com playwright, google-chrome e "npm i aedes ws" numa pasta apontada por NODE_PATH
cd "$(dirname "$0")"; n=0
t(){ echo "== $*"; "$@" > /tmp/teste.log 2>&1; r=$?; grep -E "FALHA|ERRO|TRAVOU|RESULTADO|PROBLEMA" /tmp/teste.log || tail -4 /tmp/teste.log; [ $r = 0 ] || { n=$((n+1)); cp /tmp/teste.log "/tmp/falhou-$n.log"; }; }
t python3 arquivos.py
t node regras.js
t python3 despertar.py
t python3 organiza.py
t python3 caneta.py
t python3 som.py
t python3 tela.py ${SEG:-60}
t python3 mapas.py
t python3 historia.py
t python3 mundo.py
t python3 fusao.py
t python3 leitura.py
t python3 graficos.py
t python3 conexao.py
t python3 dupla.py
t python3 campanha-dupla.py
echo "== grupos com falha: $n"; exit $n
