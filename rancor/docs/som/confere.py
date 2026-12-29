import sys,json,subprocess,numpy as np
sys.path.insert(0,'.');import inst as I
def le(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','32000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
print('atraso do ataque (ms até metade do volume)')
for nm in 'HAR TRP TRS TBN VLN VLA VCL CTB VLs VCs CBs FLA'.split():
    o=[]
    for l in getattr(I,nm).n.values():
        for f in l[:2]:x=I.ler(f);e=np.sqrt(np.convolve(x[:32000]**2,np.ones(320)/320,'same'));o.append(np.argmax(e>e.max()*.5)/32)
    print(nm,round(np.median(o)),'max',round(max(o)),end=' | ')
print('\nafinação: desvio médio dos picos da grade de semitons (cents)')
R='/home/claude/teste1/'
for k in('tema','dia','dia2','noite','cerco','chefe'):
    for s in('som1','som2'):
        x=le((R if s=='som2'else'/tmp/velho/')+s+'/'+k+'.mp3');d=[];w=[];N=32768
        for i in range(0,len(x)-N,N//2):
            X=np.abs(np.fft.rfft(x[i:i+N]*np.hanning(N)));f=np.fft.rfftfreq(N,1/32000);X[(f<150)|(f>1500)]=0
            for _ in range(8):
                j=int(X.argmax());
                if X[j]<=0:break
                a,b,c=X[j-1],X[j],X[j+1];p=(j+.5*(a-c)/(a-2*b+c+1e-9))*32000/N;m=69+12*np.log2(p/440);d.append(abs(m-round(m))*100);w.append(b);X[max(0,j-12):j+13]=0
        print(k,s,round(np.average(d,weights=w),1),end=' | ')
print('\nefeitos: tom (0 ruído, 1 nota pura) e volume, antes -> depois')
def med(s):
    R=globals()['R']if s=='som2'else'/tmp/velho/';J=json.load(open(R+s+'/indice.json'))['sfx'];x=le(R+s+'/efeitos.mp3');z=np.argmax(np.abs(x[:8000]))/32000;o={}
    for k,(a,d)in J.items():
        y=x[int((z+a)*32000):int((z+a+d)*32000)];X=np.abs(np.fft.rfft(y*np.hanning(len(y)),32768))**2;f=np.fft.rfftfreq(32768,1/32000);X[f<200]=0;j=X.argmax();t=X[np.abs(f-f[j])<f[j]*.015].sum()/X.sum();e=np.abs(y);o[k]=(t,20*np.log10(np.sqrt(np.convolve(y**2,np.ones(1600)/1600,'same').max())+1e-9),np.argmax(e>e.max()*.3)/32)
    return o
A,B=med('som1'),med('som2')
for k in B:
    if k[-1:]in'123' and k[:-1]+'0'in B:continue
    print(f'{k}: tom {A[k][0]:.2f}->{B[k][0]:.2f} vol {A[k][1]:.0f}->{B[k][1]:.0f} ini {B[k][2]:.0f}ms',end=' | ')
