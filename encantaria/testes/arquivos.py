# o pacote publicado: versões iguais, tudo guardado para jogar sem internet, sintaxe
import re,os,sys,subprocess,glob
J=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));L=lambda f:open(os.path.join(J,f)).read();e=[]
sw=L('sw.js');fs=re.findall(r'"([^"]+)"',re.search(r'SHELL = \[(.*?)\]',sw,re.S).group(1));v=re.search(r'encantaria-v(\d+)',sw).group(1);d=re.search(r'VERSAO=(\d+)',L('dupla.js')).group(1)
if v!=d:e.append(f'versão do sw {v} e da dupla {d} diferentes')
e+=['falta '+f for f in fs if f!='./' and not os.path.exists(os.path.join(J,f))]
e+=['fora do cache '+f for f in re.findall(r'src="([^"]+)"',L('index.html')) if f not in fs]
for f in glob.glob(J+'/*.js'):
    if subprocess.run(['node','--check',f],capture_output=True).returncode:e.append('sintaxe '+f)
print('RESULTADO:',e or f'tudo certo (versão {v})');sys.exit(bool(e))
