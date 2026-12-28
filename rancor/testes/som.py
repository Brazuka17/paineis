# som: arquivos, nomes, músicas certas em cada momento, volumes sem estourar
from base import *
import re,json
I=json.load(open(os.path.join(JOGO,'som1','indice.json')));nomes={re.sub(r'\d$','',k) for k in I['sfx']}|{'_vem'}|set(I['sfx'])|{'bate','quebra'};us=set()
for f in os.listdir(JOGO):
    if f.endswith('.js') and 'three' not in f:
        for m in re.finditer(r"SOM\.toca\(([^)]*)",open(os.path.join(JOGO,f)).read()):us|={x for x in re.findall(r"(?<![=!]=)'([a-z_]{3,})'",m.group(1))}
ok('todo efeito chamado existe',not[u for u in us if u not in nomes and u+'_' not in{n[:2]+'_' for n in nomes} and u not in('madeira','magia','flecha','agua','pedra')and not u.endswith('_')],[u for u in us if u not in nomes])
ok('todos os arquivos existem',all(os.path.getsize(os.path.join(JOGO,'som1',k+'.mp3'))>9000 for k in list(I['mus'])+['efeitos']))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.goto(U);g.wait_for_function('typeof S!=="undefined"&&S&&W');J=g.evaluate
    J("RAIO=3;SOM.liga();window.vv=setInterval(()=>SOM.passo(.12),120);0");
    def ate(e,t=20):
        f=time.time()+t
        while time.time()<f:
            if J(e):return True
            g.wait_for_timeout(150)
        return False
    ok('efeitos carregam',ate("SOM.estado().sfx"),J("SOM.estado().ctx"));ok('tema na capa',ate("SOM.estado().cam.some(c=>c[0]==='tema'&&c[2])"));print('   marca em',J("SOM.estado().zero"))
    J("""(()=>{const e=SOM.estado(),n=e.A.createScriptProcessor(4096,2,2);window.md={s:0,n:0,p:0,l:0};n.onaudioprocess=q=>{const a=q.inputBuffer.getChannelData(0),b=q.inputBuffer.getChannelData(1);for(let i=0;i<a.length;i++){const v=Math.max(Math.abs(a[i]),Math.abs(b[i]));md.s+=a[i]*a[i];md.n++;if(v>md.p)md.p=v;if(v>=.999)md.l++}};e.mestre.connect(n);n.connect(e.A.destination);window.med=()=>{const r=[+(10*Math.log10(md.s/md.n+1e-9)).toFixed(1),+md.p.toFixed(2),md.l];md.s=md.n=md.p=md.l=0;return r}})()""")
    def cena(nm,quer,s=3500,nao=()):
        r=ate(f"{json.dumps(quer)}.every(n=>SOM.estado().cam.some(c=>c[0]===n&&c[1]>0&&c[2]))",25);g.wait_for_timeout(1500);J("med()");g.wait_for_timeout(s);m=J("med()");tem=J("SOM.estado().cam.filter(c=>c[1]>0).map(c=>c[0])");ok(nm,r and not set(nao)&set(tem) and m[0]>-48 and m[2]<20,[m,tem])
    J("PARADO=1;window.FIXO=1;$('#ir').click();$('#tok')?.click();window.roda=(s)=>{for(let i=0;i<s*30;i++){passo(1/30);camera(1/30);cam.updateMatrixWorld();age(1/30);animaPart(1/30);hud(1/30);flutua(1/30)}};S.aviso=99;J.imune=1e9;relNasce=1e9;S.hora=.2;0")
    cena('de dia: música e pássaros',['dia','a_dia'],nao=['tema','noite']);J("S.hora=.7");cena('de noite',['noite','a_noite'],nao=['dia'])
    J("S.hora=.3;SOM.calado=performance.now()+2600");g.wait_for_timeout(700);J("med()");g.wait_for_timeout(1200);m=J("med()");ok('silêncio antes do Cerco',m[0]<-55,m)
    for po in['verdanos','rochanos','orcs','golens','demonios']:J(f"C={{onda:1,t:99,pausa:0,lado:0,povo:'{po}',nasceu:1}}");cena('Cerco: ritmo dos '+po,['cerco','r_'+po],2500,nao=['noite'])
    ok('música e ritmo na mesma batida',J("SOM.estado().cam.length>=2"));J("C=null;S.nv=9;entraF('verdanos');0");cena('dentro da Fenda',['fenda','a_fenda'],nao=['cerco']);J("FN.sala=4;J.z=FZ-88;roda(.2)");cena('Soberano',['chefe'],nao=['fenda']);J("voltaF()")
    J("C={onda:1,t:99,pausa:0,lado:0,povo:'orcs',nasceu:1};med()")
    for i in range(24):J("['acerta','crit','bomba','estilhaco','orc_ataque','orc_dor','tiro','golpe','raio'].forEach((n,i)=>SOM.toca(n,{x:J.x+i-4,z:J.z+2,gap:0}))");g.wait_for_timeout(130)
    m=J("med()");ok('pancadaria não estoura',m[2]<400 and m[1]<1.3,m);J("C=null;S.op.vM=0");ate("0",1);J("SOM.toca('sino')");J("S.op.som=0");g.wait_for_timeout(900);J("med()");g.wait_for_timeout(700);m=J("med()");ok('desligar cala tudo',m[0]<-60,m);J("S.op.som=1;S.op.vM=.6")
    J("window.ps=[];const o=SOM.toca;SOM.toca=(n,q)=>{ps.push(n);o(n,q)};K.fz=-1;roda(2);K.fz=0;0");ok('passos ao andar',J("ps.filter(n=>n.startsWith('p_')).length")>=3,J("[...new Set(ps)]"));J("ps.length=0;const e=nasceBicho('orc_soldado',J.x,J.y,J.z-2,3,{bravo:true});for(let i=0;i<9;i++)fere(e,1);fere(e,1e5);0");ok('orc geme e cai',J("ps.includes('orc_dor')&&ps.includes('orc_morte')"),J("[...new Set(ps)]"))
    J("abre('menu')");ok('três volumes no Menu',J("['ovM','ovE','ovA'].every(i=>document.getElementById(i))"));g.screenshot(path='/tmp/sm.png');J("S.op.vM=.25");ok('volume fica salvo',J("limpaS(JSON.parse(pacote0())).op.vM===.25"));ok('sem erros',not errs,errs[:4])
print('RESULTADO:',falhas or 'tudo certo')
