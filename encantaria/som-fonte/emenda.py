# acha, em cada música, o ponto do laço em que o fim e o começo mais se parecem
import subprocess,numpy as np,json,re,os
J='/home/claude/paineis/encantaria/';s=open(J+'som.js').read();D=json.loads(re.search(r'const DUR=(\{.*?\})',s)[1]);L={}
for f in sorted(os.listdir(J+'audio')):
    n=f[:-4]
    if n.replace('-q','') not in D:continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',J+'audio/'+f,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2);d=int(round(D[n.replace('-q','')]*48000))
    a0=int(.03*48000);a1=min(int(.21*48000),len(x)-d-100);e=np.abs(x[a0:a1]-x[a0+d:a1+d]).sum(1);w=np.convolve(e,np.ones(48)/48,'same')+e;i=int(np.argmin(w[48:-48]))+48+a0;L[n]=round(i/48000,6);print(n,L[n],'salto',np.abs(x[i+d-1]-x[i]).max().round(4),np.abs(x[i+d]-x[i]).max().round(4))
t='LACO='+json.dumps(L,separators=(',',':'));s=re.sub(r'LACO=\{.*?\}',t,s) if 'LACO=' in s else s.replace(',COM_CALOR=',','+t+',COM_CALOR=',1)
open(J+'som.js','w').write(s)
