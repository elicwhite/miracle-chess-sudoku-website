#!/bin/bash
cd "$(dirname "$0")"
mapfile -t P < <(${PYTHON:-python3} -c "
import json;from customs import CUSTOM
skip={'g21db32fo4','v21z84ftei','by04qqkuna','y0vht5ywm4','o6x08u2omv','wftydghvy6','8df315rarb','329ytp25q2','luzxwziiq3'}
for o in json.load(open('../data/missing2.json')):
    if (not o['unk'] or o['pad'] in CUSTOM) and o['pad'] not in skip: print(o['pad'])")
n=${#P[@]}; echo $n puzzles
for k in 0 1 2 3; do a=(); for((i=k;i<n;i+=4)); do a+=("${P[$i]}"); done
 SP=1 N=1 W=1 LIM=25 timeout 115 ${PYTHON:-python3} build.py data/spf_$k.json "${a[@]}" > ../work/spf_$k.log 2>&1 & done; wait; cat ../work/spf_?.log
