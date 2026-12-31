# Escreve em sw.js a impressão (sha-256, 12 letras) de cada arquivo guardado. Rodar antes de publicar: publica.sh já chama.
import re,json,hashlib,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..') if len(sys.argv)<2 else sys.argv[1]
f=os.path.join(R,'sw.js');t=open(f).read();arq=re.findall(r"'([^']*)'",re.search(r"ARQ=\[(.*?)\];",t,re.S)[1])
h={a:hashlib.sha256(open(os.path.join(R,'index.html' if a=='./' else a),'rb').read()).hexdigest()[:12] for a in arq}
t2=re.sub(r"^const H=\{.*\};$",lambda m:"const H="+json.dumps(h,separators=(',',':'))+";",t,count=1,flags=re.M);assert 'const H={"./"' in t2
open(f,'w').write(t2);print(len(h),'impressões')
