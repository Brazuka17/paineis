# servidor local e celular simulado
import subprocess,sys,os,time,socket,atexit
from playwright.sync_api import sync_playwright
JOGO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PORTA=int(os.environ.get('PORTA','8900'))
while True:
    with socket.socket() as z:
        if z.connect_ex(('127.0.0.1',PORTA)):break
    PORTA+=1
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORTA),'--bind','127.0.0.1','-d',JOGO],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);atexit.register(srv.kill);time.sleep(.6);U=f'http://127.0.0.1:{PORTA}/index.html'
falhas=[];errs=[]
def ok(n,v,x=''):
    print(('  ok    ' if v else '  FALHA ')+n,x,flush=True)
    if not v:falhas.append(n)
# esvaziar a mochila nos testes zera também o dinheiro, que mora em S.din
ZERA="""{const f=Array.prototype.fill;Array.prototype.fill=function(v,...a){try{if(v===null&&S&&this===S.inv)S.din=0}catch{}return f.call(this,v,...a)}}"""
def pag(p,w=411,h=803,dpr=1.5,toque=True):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=toque,is_mobile=toque);g=c.new_page();g.add_init_script('Element.prototype.requestFullscreen=undefined');g.add_init_script(ZERA);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);g.goto(U);g.wait_for_function('typeof S!=="undefined"&&S&&W');return g
# para o laço e avança o jogo por passos, desenhando só o quadro que será fotografado
PARA="window.PARADO=1;window.FIXO=1;window.roda=(s)=>{for(let i=0;i<s*30;i++){passo(1/30);camera(1/30);cam.updateMatrixWorld();age(1/30);animaPart(1/30);hud(1/30);flutua(1/30)}};window.monta=()=>{while(atualizaMundo(W,J.x,J.z,400));};window.quad=()=>{ant=performance.now()-16;desenha(performance.now())}"
