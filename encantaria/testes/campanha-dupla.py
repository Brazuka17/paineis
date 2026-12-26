# a história inteira em dupla, todos os treinadores e chefes, com a ligação caindo a cada 6 segundos
from base import *
servidores();CAI=6;random.seed(int(os.environ.get('SEMENTE','5')))
try:
  with sync_playwright() as p:
    b=chrome(p);A=pag(b,'Rafa',9,['boitara3','jaguareu3']);B=pag(b,'Vini',9,['redemunho3'],45000,360,640);conecta(A,B);A.click('#anda');B.click('#anda');pronto(A,B)
    seq=A.evaluate("Object.keys(MAPAS).map(m=>[m,MAPAS[m].gente.filter(g=>g.time).map(g=>[g.id,!!g.bicho,Math.max(...g.time.map(t=>t[1]))])])")
    q=[0,0]
    def quedas(t):
        if CAI and time.time()-q[0]>CAI:
            q[0]=time.time();q[1]+=1;g=random.choice([A,B]);g.evaluate("SALA?.R?.fios.forEach(f=>f.derruba?.())")
    so=os.environ.get('SO','').split()
    for m,gs in seq:
        if so and m not in so:continue
        for g in(A,B):g.evaluate("m=>{if(S.m!==m){S.m=m;S.x=5;S.y=19;ANDA.t=1;brilhos=[];explora();MU.mapa=null}}",m)
        if so or m in('caatinga','brasilia'):
            for g in(A,B):g.evaluate("so=>{for(const k of['maraca','muiraquita','berrante','pequi','caldeirao','poncho'])S.len[k]=1;if(so){for(const k in LENDARIOS)S.len[k]=1;for(const q of['mecha','saiMecha','carta']){const f=TELA['__'+q]||(TELA['__'+q]=TELA[q]);window['__n'+q]=window['__n'+q]||0;TELA[q]=function(...a){window['__n'+q]++;return f.apply(TELA,a)}}}S.eq=listaItens(Object.keys(S.len));salva();SALA?.mandaEu?.()}",bool(so)) # quem chega aqui já tem os itens dos chefes
        A.wait_for_timeout(1200);pronto(A,B)
        for id,ch,lv in sorted(gs,key=lambda z:z[1]):
            for k,g in enumerate((A,B)):g.evaluate("([lv,k])=>{S.time.forEach((c,i)=>{const n=novo(formaNoNivel(BASES[(k*3+i)%BASES.length],lv),lv);if(!k&&ehFinal(n.id))n.pd=1;Object.assign(c,n);const t=BICHOS[c.id].t;if(lv>60)c.ct=[1,1,2,2,3].map(r=>t+r)});SALA?.mandaEu?.();salva()}",[lv+1,k])
            for g in(A,B):g.evaluate("id=>{for(const k of[].concat(GENTE.find(q=>q.id===id).precisa||[]))S.f[k]=1;salva()}",id) # as provas de antes do chefe são de cada um
            f=[False,False]
            for i in range(12):
                if i and i%3==0:
                    for g in(A,B):g.evaluate("()=>{S.time.forEach(c=>{c.lv=Math.min(NIVEL_MAX,c.lv+2);c.hp=vidaMax(c)});salva()}") # perdeu três vezes: treina um pouco
                w=[A,B][(i+hash(id))%2];o=B if w is A else A
                A.wait_for_function("SALA?.C?.vivo");B.wait_for_function("SALA?.C?.vivo");pronto(A,B);chama(w,id)
                try:w.click('[data-v=s]',timeout=8000)
                except Exception:roda([A,B],20);continue
                if not roda([A,B],150,on=quedas):raise Exception('travou em '+id)
                f=[x.evaluate("id=>!!S.f[id]",id) for x in(A,B)]
                if f[0]!=f[1]:ok('história igual nos dois',False,id)
                if all(f):break
            ok(f'{m}: {id}',all(f),f'nível {lv}, {i+1} tentativas')
    if not so or 'eua' in so:ok('na dupla, os dois ganham a nota fria de cada chefe do mundo',all(g.evaluate("so=>PAISES.filter(k=>k!=='centro'&&(!so.length||so.includes(k))).every(k=>S.dicas['nota'+k])",so) for g in(A,B)))
    if so:
        z=[g.evaluate('[__nmecha,__nsaiMecha,__ncarta]') for g in(A,B)];ok('Mecha e cartas aparecem iguais nos dois celulares',z[0][0]==z[1][0]>0 and z[0][1]>0 and z[0][2]>5 and abs(z[0][2]-z[1][2])<=2,z)
    ok('os dois têm os mesmos avanços',st(A)['f'].split(',').sort()==st(B)['f'].split(',').sort() and st(A)['len']==st(B)['len'],f"{q[1]} quedas")
    b.close()
except Exception as e:ok('teste chegou ao fim',False,str(e)[:300])
fim()
