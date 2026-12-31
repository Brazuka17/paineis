# Do celular parado numa versão velha até esta: rede boa, rede ruim, no meio da partida e sem perder o progresso
import subprocess,shutil,os,sys,threading,http.server,random,time,re
from playwright.sync_api import sync_playwright
R='/tmp/upd_t/site';FALHA=0;N=[0,0]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def log_message(s,*a):pass
    def do_GET(s):
        N[0]+=1
        if FALHA and random.random()<FALHA and 'sw.js' not in s.path and not s.path.endswith('/'):
            N[1]+=1;s.connection.close();return
        try:super().do_GET()
        except Exception:pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8898),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
def poe(ref):
    shutil.rmtree(R,ignore_errors=True);os.makedirs(R)
    if ref.startswith('/'):shutil.copytree(ref,R+'/rancor',dirs_exist_ok=True)
    else:
        a=subprocess.Popen(['git','-C','/home/claude/paineis','archive',ref,'rancor'],stdout=subprocess.PIPE);subprocess.run(['tar','x','-C',R],stdin=a.stdout)

JOGO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));VN=re.search(r"rancor-v(\d+)",open(JOGO+'/sw.js').read())[1];falhas=[]
def ok(n,c,x=''):
    print('  ok   ' if c else '  FALHA',n,x);c or falhas.append(n)
subprocess.run([sys.executable,JOGO+'/ferramentas/impressoes.py',JOGO],check=True,stdout=-3)
def ver(g):
    try:return g.evaluate("(async()=>[(await caches.keys()).filter(k=>/^rancor-v/.test(k)).join(),typeof VERSAO==='undefined'?0:VERSAO,localStorage.getItem('rancor-v1')?.length>99])()")
    except Exception as e:return str(e)[:60]
def abre(g):
    try:g.reload()
    except Exception:pass
    g.wait_for_timeout(1500)
def extra(g):
    global FALHA
    J=g.evaluate
    J("window.FIXO=1;$('#ir').click();FN={};novaV=1;0");ok('  na luta, apagar a tela não recarrega e o botão explica',J("(()=>{window.MARCA=1;Object.defineProperty(document,'hidden',{value:true,configurable:true});try{document.dispatchEvent(new Event('visibilitychange',{bubbles:true}))}catch{}delete document.hidden;return travaV()})()").startswith('Termine'));g.wait_for_timeout(1200);ok('    continua na mesma página',J("window.MARCA===1"))
    J("FN=null;novaV=0;rodando=false;abreRec();0");J("UP.v=VERSAO+1;chegouV();0");g.wait_for_timeout(1000);ok('  recuperar aberto não é derrubado',J("window.MARCA===1&&!$('#rec').hidden&&novaV===1"));J("novaV=0;$('#rec').hidden=true;0")
    J("navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{rancor:'cheio',v:'rancor-v'+(VERSAO+1)}}));0");ok('  aparelho cheio: avisa e não insiste',J("UP.est==='cheio'&&/Falta espaço/.test($('#cver').textContent)"))
def caso(nome,velha,falha,jogando,max_ab):
    global FALHA
    FALHA=0;poe(velha)
    with sync_playwright() as p:
        c=p.chromium.launch_persistent_context('/tmp/upd_t/p'+str(random.random()),viewport={'width':780,'height':360},is_mobile=True,has_touch=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-first-run'])
        g=c.pages[0];g.goto('http://localhost:8898/rancor/');g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(2500);g.reload();g.wait_for_timeout(2000)
        g.evaluate("window.FIXO=1;$('#ir').click();S.nv=42;S.cl='necromante';da(S,'cristal',9);salvar();0");jogando or g.reload();g.wait_for_timeout(1500);poe(JOGO);FALHA=falha;N[0]=N[1]=0
        v=None
        if jogando:
            g.evaluate("rodando=true;navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>0);0")
            for _ in range(25):
                g.wait_for_timeout(1000);v=ver(g)
                if isinstance(v,list) and v[0]=='rancor-v'+VN:break
            g.wait_for_timeout(1500);v=ver(g);ab=0
            if int(velha!='4653678'):ok(nome+': não recarrega no meio da partida, só avisa',v[0]=='rancor-v'+VN and g.evaluate("novaV===1"),v);g.evaluate("salvar();location.reload()");g.wait_for_timeout(3000);v=ver(g)
        n=0
        while not(isinstance(v,list) and v[0]=='rancor-v'+VN and str(v[1])==VN) and n<max_ab:
            n+=1;abre(g)
            for _ in range(18):
                g.wait_for_timeout(1000);v=ver(g)
                if isinstance(v,list) and v[0]=='rancor-v'+VN:break
            g.wait_for_timeout(1500);v=ver(g)
        ok(f'{nome}: chega à versão {VN}',isinstance(v,list) and str(v[1])==VN,f'{v} aberturas={n} pedidos={N[0]} falhas={N[1]}')
        FALHA=0;ok('  progresso intacto',g.evaluate("S.nv===42&&S.cl==='necromante'&&conta(S,'cristal')>=9"))
        if nome=='v66':
            g.wait_for_timeout(2500);ok('  capa mostra a versão',VN in g.evaluate("$('#cver').textContent"),g.evaluate("$('#cver').textContent"));g.screenshot(path='/tmp/capav.png')
            ok('  procurar diz que é a mais nova',g.evaluate("procuraV()")=='igual');FALHA=1;g.evaluate("baixaTudo()");g.wait_for_timeout(8000);ok('  baixar de novo sem rede não apaga nada',g.evaluate("caches.open('rancor-v'+VERSAO).then(c=>c.keys()).then(k=>k.length)")>200 and g.evaluate("UP.est==='semrede'&&!refT"));FALHA=0
            g.evaluate("baixaTudo();0");g.wait_for_timeout(9000);v=ver(g);ok('  baixar de novo funciona e guarda o progresso',v[0]=='rancor-v'+VN and g.evaluate("S.nv===42"),v);c.set_offline(True);g.reload();g.wait_for_timeout(2500);ok('  e abre sem internet depois disso',g.evaluate("typeof S!=='undefined'&&S.nv===42"));c.set_offline(False);extra(g)
        c.close()
shutil.rmtree('/tmp/upd_t',ignore_errors=True);os.makedirs('/tmp/upd_t')
caso('v38 jogando','4653678',0,True,1);caso('v38, 2% falham','4653678',.02,False,1);caso('v38, 20% falham','4653678',.2,False,3)
caso('v66','820b308',0,False,1);caso('v66 jogando, 5% falham','820b308',.05,True,1)
print('RESULTADO:',falhas or 'tudo certo')
