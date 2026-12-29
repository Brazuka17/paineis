# mede quanto cada efeito "soa como nota": energia presa em poucos picos estreitos e firmes, acima de 150 Hz
import numpy as np
def nota(x,SR=44100):
    N=4096;H=1024;x=np.asarray(x,float);x=np.concatenate([x,np.zeros(N)]);w=np.hanning(N);F=np.array([np.abs(np.fft.rfft(x[i:i+N]*w))**2 for i in range(0,max(1,len(x)-N),H)]);f=np.fft.rfftfreq(N,1/SR);b=(f>150)&(f<7000);F=F[:,b];fr=f[b];E=F.sum(1);on=E>E.max()*.02;F=F[on];S=(F/(F.sum(1,keepdims=True)+1e-12)).mean(0);r=0;pk=[];T=S.copy()
    for _ in range(4):
        i=int(T.argmax());a,z=max(0,i-2),i+3;r+=T[a:z].sum();pk.append(int(fr[i]));T[a:z]=0
    return r,pk
def canta(x,SR):# segundos em que a mesma nota aguda se mantém e domina o som
    N=2048;H=320;x=np.concatenate([np.asarray(x,float),np.zeros(N)]);w=np.hanning(N);f=np.fft.rfftfreq(N,1/SR);b=np.nonzero((f>380)&(f<7000))[0];F=np.array([np.abs(np.fft.rfft(x[i:i+N]*w))**2 for i in range(0,max(1,len(x)-N),H)]);T=F[:,f>120].sum(1);on=T>T.max()*.02;m=c=0;u=-9
    for i in range(len(F)):
        j=b[F[i,b].argmax()];ok=on[i]and F[i,j-2:j+3].sum()>.3*T[i];c=c+1 if ok and abs(j-u)<=1 else(1 if ok else 0);u=j;m=max(m,c)
    return m*H/SR
if __name__=='__main__':
    import secos;E=secos.pack();SR=secos.SR
    for v,k,d in sorted(((canta(x,SR),k,len(x)/SR)for k,x in E.items()),reverse=True)[:34]:print(f'{v:.2f}s {k:12s} de {d:.2f}s')
