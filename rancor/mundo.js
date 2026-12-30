// O mundo: gerado por uma semente, em pedaços de 16x16. Só as mudanças do jogador são guardadas (e, no co-op, só elas viajam pela rede).
// gen 1: mundos criados até a v4, que continuam iguais. gen 2: picos altos, mesetas, pinheiros e capim.
// gen 3: deserto sem neve, mesetas em camadas com topo plano e encosta alta só de rocha.
// gen 4: pinheiros de agulha com neve, samambaia, arbusto seco e pedras soltas
// ---------- Fendas: um corredor de salas até a arena, longe do mundo comum ----------
const FX=8000,FZ=8000,FCH=24,FARE=103;
const zonaF=(x,z)=>{const a=Math.abs(x-FX),l=FZ-z;if(l>=-8&&l<=8&&a<=7)return 1;if(a<=2&&(l>8&&l<17||l>41&&l<50||l>74&&l<84))return 2;if(a<=12&&l>=17&&l<=41)return 3;if(a<=12&&l>=50&&l<=74)return 4;return Math.hypot(a,l-FARE)<=20.4?5:0};
const zonaF0=zonaF;
// as alas laterais das Masmorras: 7 é a passagem, 6 é a ala
const zonaM=(x,z)=>{const q=zonaF(x,z);if(q)return q;const a=Math.abs(x-FX),l=FZ-z;for(const c of[29,62]){if(a>12&&a<17&&Math.abs(l-c)<=2)return 7;if(a>=17&&a<=33&&Math.abs(l-c)<=9)return 6}return 0};
const TEMA={masc:{chao:['lajeb','lajeb','cinza','tijolo'],par:['tijolo','ossop','lajeb','ossop'],pil:'ossop',luz:'violeta',liq:'cinza',topo:'ossop',bl:'portac',sub:'basalto'},masg:{chao:['neve','tijolo','neve','pedra'],par:['neve','tijolo','mcristal','lajeb'],pil:'tijolo',luz:'mcristal',liq:'agua',topo:'neve',bl:'portag',sub:'pedra'},masb:{chao:['selob','basalto','cinza','selob'],par:['basalto','ferrod','magmac','selob'],pil:'ferrod',luz:'magmac',liq:'lava',topo:'basalto',bl:'portab',sub:'basalto'},verdanos:{chao:['tijolom','tijolom','pelfo','grama'],par:['tijolom','pelfo','viva','folhas'],pil:'viva',luz:'esmer',liq:'agua',topo:'folhas',bl:'fendav',sub:'terra'},rochanos:{chao:['lajeb','lajeb','forjaa','tijolo'],par:['forjaa','forjaa','engren','pilara'],pil:'pilara',luz:'circuito',liq:'lava',topo:'forjaa',bl:'fendar',sub:'basalto'},
  orcs:{chao:['arenito','arenito','areia','canion'],par:['canion','argila','arenito','ossop'],pil:'arenito',luz:'magmac',liq:'movedica',topo:'ossop',bl:'fendao',sub:'argila'},golens:{chao:['lajeb','selob','basalto','cinza'],par:['basalto','circuito','lajeb','magmac'],pil:'circuito',luz:'magmac',liq:'lava',topo:'basalto',bl:'fendag',sub:'basalto'},demonios:{chao:['abissal','abissal','ferrod','cinza'],par:['abissal','corrup','runav','ferrod'],pil:'ferrod',luz:'violeta',liq:'lava',topo:'corrup',bl:'fendad',sub:'abissal'}};
// os mesmos temas com o plano das Masmorras, para as Fendas Infinitas
for(const k of Object.keys(TEMA))TEMA['i_'+k]=TEMA[k];
function criaMundo(sem,gen=4,tipo=''){
  const h2=(x,z,k=0)=>{let h=Math.imul(x,374761393)^Math.imul(z,668265263)^Math.imul(sem+k*7919,1274126177);h=Math.imul(h^h>>>13,1103515245);h^=h>>>16;return(h>>>0)/4294967296},h3=(x,y,z,k)=>h2(x+y*7793,z-y*3571,k);
  const sv=t=>t*t*(3-2*t);
  const n2=(x,z,k)=>{const a=Math.floor(x),b=Math.floor(z),u=sv(x-a),v=sv(z-b),p=h2(a,b,k),q=h2(a+1,b,k),r=h2(a,b+1,k),s=h2(a+1,b+1,k);return p+(q-p)*u+(r-p+(p-q-r+s)*u)*v};
  const n3=(x,y,z,k)=>{const b=Math.floor(y),t=sv(y-b),lo=n2(x,z,k+b*31),hi=n2(x,z,k+(b+1)*31);return lo+(hi-lo)*t};
  const bruto=(x,z)=>{const c=n2(x/90,z/90,1)*.6+n2(x/38,z/38,2)*.3+n2(x/14,z/14,3)*.1,m=Math.max(0,n2(x/70,z/70,4)-.58)*2.4;return Math.floor(12+c*24+m*m*34)};
  const bioma=(x,z)=>{const t=n2(x/130,z/130,8),u=n2(x/110,z/110,9);return t>.62?'deserto':t<.34?'neve':u>.47?'mata':'campo'};
  const ang=h2(5,5,77)*6.283,ALTARES=[70,150,240].map((dist,i)=>{const a=ang+i*2.1,x=Math.round(Math.cos(a)*dist),z=Math.round(Math.sin(a)*dist);return{x,z,y:Math.min(44,Math.max(MAR+3,bruto(x,z)))}});
  const relevo=gen<2?bruto:(x,z)=>{const c=n2(x/90,z/90,1)*.6+n2(x/38,z/38,2)*.3+n2(x/14,z/14,3)*.1,m=Math.max(0,n2(x/78,z/78,4)-.52)*2.3;let h=12+c*24;
    if(m>0){const r=1-Math.abs(2*n2(x/30,z/30,15)-1),q=1-Math.abs(2*n2(x/12,z/12,16)-1);h+=m*(10+r*r*44+q*9)}
    // mesetas: paredes altas em degraus, só dentro do deserto
    const d=Math.min(1,Math.max(0,(n2(x/130,z/130,8)-.63)*22));if(d>0){const t=n2(x/26,z/26,14)+n2(x/9,z/9,17)*.08;if(t>.6)h+=d*(5+Math.min(3,Math.floor((t-.6)/.045))*4)}return Math.floor(h)};
  const altura=(x,z)=>{let h=relevo(x,z);for(const a of ALTARES){const d=Math.hypot(x-a.x,z-a.z);if(d<16)return a.y;if(d<24)h=Math.round(a.y+(h-a.y)*(d-16)/8)}return Math.min(gen<2?56:59,h)};
  const naArena=(x,z)=>ALTARES.some(a=>Math.hypot(x-a.x,z-a.z)<18);
  const P=new Map(),mud=new Map(),ch=(a,b)=>(a+32768)*65536+b+32768,ix=(x,y,z)=>(x*16+z)*ALT+y;
  function geraF(cx,cz){const mas=Object.hasOwn(MAS,tipo)||tipo[1]==='_',zonaF=mas?zonaM:zonaF0;const b=new Uint8Array(256*ALT),X=cx*16,Z=cz*16,t=TEMA[tipo];let topo=FCH+2;const sorte=(l,x,z,k)=>{const r=h2(x,z,k);return B[l[r<.4?0:r<.68?1:r<.88?2:3]]};
    for(let x=0;x<16;x++)for(let z=0;z<16;z++){const wx=X+x,wz=Z+z,a=wx-FX,l=FZ-wz,q=zonaF(wx,wz),o=ix(x,0,z);b[o]=B.base;let h=FCH;
      if(!q){let perto=0;for(let i=-2;i<3&&!perto;i++)for(let j=-2;j<3;j++)if(zonaF(wx+i,wz+j)){perto=1;break}h=FCH+(perto?7:9)+Math.floor(n2(wx/6,wz/6,5)*6);for(let y=1;y<=h;y++)b[o+y]=y<=FCH?B[t.sub]:perto?(y===h?B[t.topo]:(y-FCH)%4===0?B[t.par[0]]:sorte(t.par,wx>>1,wz>>1,y>>1)):B.pedra}
      else{for(let y=1;y<h;y++)b[o+y]=B[t.sub];const c=q===3?29:q===4?62:0,ab=Math.abs(a),ra=Math.hypot(a,l-FARE);b[o+h]=sorte(t.chao,wx>>1,wz>>1,7);
        const pilar=(n,luz)=>{for(let y=1;y<=n;y++)b[o+h+y]=B[t.pil];b[o+h+n+1]=B[luz?t.luz:t.topo];h+=n+1};
        if(c&&ab>=11&&Math.abs(l-c)<10&&!(mas&&Math.abs(l-c)<=2))b[o+h]=B[t.liq];if(q===6){const c2=l<45?29:62;if((ab===19||ab===31)&&Math.abs(l-c2)===7)pilar(4,1);else if(ab===25&&l===c2)b[o+h]=B[t.luz]}if(c&&ab===7&&(Math.abs(l-c)===7))pilar(4,1);if(q===1&&ab===6&&(l===-7||l===7))pilar(3,1);
        if(q===5){const g=Math.round(Math.atan2(a,l-FARE)/(Math.PI/6)),u=Math.round(Math.sin(g*Math.PI/6)*18),v=Math.round(Math.cos(g*Math.PI/6)*18);if(a===u&&l-FARE===v&&!(ab<4&&l<FARE))pilar(3,1);else if(ra<4.5&&ra>3.3)b[o+FCH]=B[t.luz];if(tipo==='rochanos')for(let k=0;k<6;k++){const e=k*Math.PI/3+.52;if(Math.abs(a-Math.round(Math.sin(e)*10))+Math.abs(l-FARE-Math.round(Math.cos(e)*10))<1){for(let y=1;y<=3;y++)b[o+FCH+y]=B.pilara;h=FCH+3}}if(tipo==='golens'||tipo==='demonios'||tipo==='masb'){if(ra>16.5&&ra<18.2&&h===FCH&&!(ab<4&&l<FARE))b[o+FCH]=B.lava}}
        if(q===1&&l===-6&&ab<3){for(let y=1;y<=4;y++)b[o+FCH+y]=ab===2?B[t.pil]:B[t.bl];b[o+FCH+5]=B[t.pil];h=FCH+5}
        if(q===2&&(l===42||l===75))for(let y=1;y<=5;y++){b[o+FCH+y]=B.selo;h=FCH+5}}
      if(h+1>topo)topo=h+1}
    const k=ch(cx,cz),mm=mud.get(k);if(mm)for(const[i,id]of mm){b[i]=id;const y=i%ALT;if(id&&y>topo)topo=y}const c={cx,cz,b,topo,luz:null};P.set(k,c);return c}
  function gera(cx,cz){if(tipo)return geraF(cx,cz);
    const b=new Uint8Array(256*ALT),X=cx*16,Z=cz*16;let topo=MAR+1;const poe=(x,y,z,id,so)=>{x-=X;z-=Z;if(x<0||z<0||x>15||z>15||y<1||y>=ALT-2)return;const i=ix(x,y,z);if(so&&b[i])return;b[i]=id;if(y>topo)topo=y};
    for(let x=0;x<16;x++)for(let z=0;z<16;z++){const wx=X+x,wz=Z+z,h=altura(wx,wz),rocha=gen>1&&(h>40||Math.max(altura(wx+1,wz),altura(wx-1,wz),altura(wx,wz+1),altura(wx,wz-1))-h>2),mes=gen>1&&n2(wx/26,wz/26,14)+n2(wx/9,wz/9,17)*.08>.585,bi=bioma(wx+Math.round((h2(wx,wz,60)-.5)*7),wz+Math.round((h2(wx,wz,61)-.5)*7)),ar=naArena(wx,wz),praia=h<=MAR+1;if(h>topo)topo=h;
      for(let y=0;y<=h;y++){let id=B.pedra;
        if(y===0)id=B.base;else if(ar&&y===h)id=(wx+wz)&1?B.tijolo:B.pedra;else if(gen>1&&bi==='deserto'&&mes&&y>MAR&&!ar&&!praia)id=gen>2?(y===h&&!rocha||(y+Math.floor(n2(wx/20,wz/20,63)*3))%6===0?B.areia:B.argila):y===h&&h2(wx,wz,62)<.35?B.areia:B.argila;else if(gen>2&&bi==='deserto'&&!ar&&!praia&&y>h-(rocha?9:4))id=rocha?B.argila:B.areia;else if(gen>2&&!ar&&!praia&&h>33&&y<h&&y>h-4)id=B.pedra;else if(rocha&&!ar&&!praia)id=y===h&&(h>50||bi==='neve'&&h>36)?B.neve:B.pedra;else if(y>h-4&&!ar)id=praia||bi==='deserto'?B.areia:y===h?(bi==='neve'||h>46?B.neve:bi==='campo'?B.gramac:B.grama):B.terra;
        else{ // grumos de minério: quanto mais fundo, melhor
          const g=h3(wx>>1,y>>1,wz>>1,20),f=h3(wx,y,wz,21);if(f<.62){if(y<48&&g<.022)id=B.mcarvao;else if(y<32&&g>.976)id=B.mferro;else if(y<15&&g>.4&&g<.414)id=B.mcristal;else if(y<10&&g>.6&&g<.622&&wx*wx+wz*wz>19600)id=B.mestelar}}
        if(y>1&&y<h+1&&!(praia&&y>h-5)&&!(ar&&y>h-6)){const a=n3(wx/15,y/10,wz/15,40)-.5,c=n3(wx/15,y/10,wz/15,400)-.5;if(a*a+c*c<.0042+(y<16?.0022:0)&&!(y>h-3&&n2(wx/40,wz/40,12)<.6))id=0}
        b[ix(x,y,z)]=id}
      for(let y=h+1;y<=MAR;y++)b[ix(x,y,z)]=B.agua;
      if(!ar&&!praia&&b[ix(x,h,z)]){const r=h2(wx,wz,30);if(bi==='deserto'){if(r<.006)for(let k=1;k<=2+(r*1e4%2|0);k++)poe(wx,h+k,wz,B.cacto);else if(gen>3&&r<.02)poe(wx,h+1,wz,B.seco)}else if(bi!=='neve'&&h<=46){if(rocha)continue;const cp=gen<2?.09:.05+.3*Math.max(0,n2(wx/9,wz/9,31)-.35);if(r<cp)b[ix(x,h+1,z)]=gen>3&&bi==='mata'&&h2(wx,wz,64)<.3?B.samambaia:B.capim;else if(r<cp+.012)b[ix(x,h+1,z)]=B.flor;else if(gen>3&&r<cp+.017)b[ix(x,h+1,z)]=B.pedrinha;if(h+1>topo)topo=h+1}}}
    // árvores: uma por célula de 6x6, sorteada pela semente; as que nascem no pedaço vizinho entram também
    const mg=gen<2?0:3;for(let gx=Math.floor((X-4-mg)/6);gx<=Math.floor((X+19+mg)/6);gx++)for(let gz=Math.floor((Z-4-mg)/6);gz<=Math.floor((Z+19+mg)/6);gz++){const wx=gx*6+1+(h2(gx,gz,50)*4|0),wz=gz*6+1+(h2(gx,gz,51)*4|0),bi=bioma(wx,wz),h=altura(wx,wz);
      if(h<=MAR+1||h>46||bi==='deserto'||naArena(wx,wz)||h2(gx,gz,52)>(bi==='mata'?.56:bi==='campo'?.13:.15))continue;if(gen>1){if(h>38||Math.abs(altura(wx+1,wz)-h)>2||Math.abs(altura(wx,wz+1)-h)>2)continue;const s=h2(gx,gz,54),v=h2(gx,gz,53);
        if(bi==='neve'||bi==='mata'&&s<.4){const t=7+(v*3|0);for(let y=3;y<=t+1;y++){const f=(y-3)%2,r=y>t-1?(y>t?0:1):Math.min(3,Math.ceil((t-y)/2.4)+(f?0:1));for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.abs(i)+Math.abs(j)<=r+(r>1?1:0))poe(wx+i,h+y,wz+j,gen>3?(bi==='neve'&&(y>t-1||(Math.abs(i)+Math.abs(j)>=r))?B.pinhon:B.pinho):B.folhas,1)}for(let y=1;y<=t;y++)poe(wx,h+y,wz,B.tronco)}
        else{const gr=s>.78&&bi==='mata',t=(gr?6:4)+(v*3|0),R=gr?3.3:2.5;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let y=-2;y<=2;y++)if(i*i+j*j+(y*1.35)**2<=R*R-h3(wx+i,h+y,wz+j,55)*1.6)poe(wx+i,h+t+y,wz+j,B.folhas,1);for(let y=1;y<=t;y++)poe(wx,h+y,wz,B.tronco)}continue}
      const t=4+(h2(gx,gz,53)*3|0),pin=bi==='neve';
      for(let y=pin?2:t-2;y<=t+1+(pin?1:0);y++){const r=pin?Math.max(0,Math.ceil((t+2-y)/2)):y>=t?1:2;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const q=Math.abs(i)===r&&Math.abs(j)===r&&r>0;if(q)continue;poe(wx+i,h+y,wz+j,B.folhas,1)}}
      for(let y=1;y<=t;y++)poe(wx,h+y,wz,B.tronco)}
    ALTARES.forEach(a=>{if(Math.abs(a.x-X-8)>24||Math.abs(a.z-Z-8)>24)return;poe(a.x,a.y+1,a.z,B.altar);for(let k=0;k<8;k++){const g=k*Math.PI/4+.39,x=a.x+Math.round(Math.cos(g)*11),z=a.z+Math.round(Math.sin(g)*11);for(let y=1;y<=4;y++)poe(x,a.y+y,z,B.tijolo)}});
    const k=ch(cx,cz),m=mud.get(k);if(m)for(const[i,id]of m){b[i]=id;const y=i%ALT;if(id&&y>topo)topo=y}
    const c={cx,cz,b,topo,luz:null};P.set(k,c);return c}
  const W={ed:new Map(),edN:0,eco:null,sem,gen,P,mud,ALTARES,altura,bioma,h2,n2,ch,ix,pega:(cx,cz)=>P.get(ch(cx,cz)),garante:(cx,cz)=>P.get(ch(cx,cz))||gera(cx,cz),
    le(x,y,z){if(y<0)return B.base;if(y>=ALT)return 0;const c=P.get(ch(x>>4,z>>4));return c?c.b[ix(x&15,y,z&15)]:B.base},
    poe(x,y,z,id){if(y<1||y>=ALT-2)return false;const c=P.get(ch(x>>4,z>>4));if(!c)return false;const i=ix(x&15,y,z&15),k=ch(x>>4,z>>4);c.b[i]=id;if(id&&y>c.topo)c.topo=y;let m=mud.get(k);if(!m)mud.set(k,m=new Map());m.set(i,id);W.ed.set(k,++W.edN);W.eco?.(x,y,z,id);W.eco2?.(x,y,z,id);return true},
    // mudança vinda de fora: vale mesmo se o pedaço ainda não existe aqui
    anota(x,y,z,id){const k=ch(x>>4,z>>4),i=ix(x&15,y,z&15);let m=mud.get(k);if(!m)mud.set(k,m=new Map());m.set(i,id);const c=P.get(k);if(c){c.b[i]=id;if(id&&y>c.topo)c.topo=y}},
    // pedaço pronto que veio do operário
    recebe(cx,cz,b,topo,luz){const k=ch(cx,cz),c=P.get(k);if(c){c.luz=c.luz||luz;return false}P.set(k,{cx,cz,b,topo,luz});return true},
    luz(x,y,z){if(y>=ALT)return[15,0];const c=P.get(ch(x>>4,z>>4));if(!c||!c.luz||y<0)return[15,0];const v=c.luz[ix(x&15,y,z&15)];return[v>>4,v&15]},
    salva(){const o={};for(const[k,m]of mud)if(m.size)o[k]=[...m].flat();return o},abre(o){for(const k in o){const m=new Map();for(let i=0;i<o[k].length;i+=2)m.set(o[k][i],o[k][i+1]);mud.set(+k,m)}},
    nasce(){if(W.ini)return W.ini;let ok=null;
      // começo acolhedor: chão firme, mata ou campo, e água a poucos passos
      const agua=(x,z)=>{for(const r of[8,14,20])for(let k=0;k<12;k++)if(altura(Math.round(x+Math.cos(k*.524)*r),Math.round(z+Math.sin(k*.524)*r))<MAR)return true;return false};
      for(let r=0;r<260;r++)for(let k=0;k<12;k++){const x=Math.round(Math.cos(k*.524+r)*r*3),z=Math.round(Math.sin(k*.524+r)*r*3),h=altura(x,z),b=bioma(x,z);if(h<=MAR+1||h>=40||b==='deserto'||b==='neve'||naArena(x,z))continue;if(gen>1){W.garante(x>>4,z>>4);if(!BL[W.le(x,h,z)].s||BL[W.le(x,h+1,z)].s||BL[W.le(x,h+2,z)].s)continue}const p={x:x+.5,y:h+1,z:z+.5};ok=ok||p;if(b==='mata'&&agua(x,z))return W.ini=p}return W.ini=ok||{x:.5,y:50,z:.5}},
    longe(x,z){const n=W.nasce();return Math.hypot(x-n.x,z-n.z)}};
  if(tipo){W.fenda=W.tipo=tipo;W.ALTARES=[];W.altura=(x,z)=>FCH;W.bioma=()=>'fenda';W.longe=()=>0;W.nasce=()=>({x:FX+.5,y:FCH+1,z:FZ+3.5})}
  return W}

// ---------- formas feitas de caixas: [x0,y0,z0,x1,y1,z1, textura, 1 = imagem inteira na face] ----------
const LIGA=id=>BL[id].o||id===B.palicada||id===B.cerca||id===B.portao||id===B.portaoa,PORT=id=>id===B.portao||id===B.portaoa;
const vira=l=>l.map(([a,b,c,d,e,f,t,u])=>[c,b,a,f,e,d,t,u]);
// v = vizinhos [x+, x-, z+, z-, cima]
const eixoX=v=>(LIGA(v[0])?1:0)+(LIGA(v[1])?1:0)>=(LIGA(v[2])?1:0)+(LIGA(v[3])?1:0);
const bandeira=(t,to)=>[[.08,0,.08,.92,.18,.92,0],[.2,.18,.2,.8,.62,.8,0],[.14,.62,.14,.86,.74,.86,0],[.44,.74,.44,.56,2.62,.56,1],[.02,2.4,.45,.98,2.49,.55,1],[-.04,2.37,.42,.04,2.52,.58,3],[.96,2.37,.42,1.04,2.52,.58,3],[.45,2.62,.45,.55,2.74,.55,3],[.4,2.72,.4,.6,2.8,.6,3],[.46,2.8,.46,.54,3.02,.54,3],[.12,1.16,.36,.88,2.41,.42,2,1]];
const FORMA={
  palicada:v=>{const X=eixoX(v),so=!LIGA(v[0])&&!LIGA(v[1])&&!LIGA(v[2])&&!LIGA(v[3]),faz=(de,ate)=>{const l=[];for(let i=de;i<ate;i++){const a=i*.25+.01,h=v[4]===B.palicada||BL[v[4]].o?1:.74+(i%2)*.06;l.push([a,0,.38,a+.23,h,.62,0]);if(h<1)l.push([a+.035,h,.415,a+.195,h+.12,.585,1],[a+.075,h+.12,.455,a+.155,h+.22,.545,1])}l.push([de*.25,.28,.345,ate*.25,.38,.655,2]);return l};if(X&&!LIGA(v[2])&&!LIGA(v[3]))return faz(0,4);if(!X&&!LIGA(v[0])&&!LIGA(v[1]))return vira(faz(0,4));return[...faz(LIGA(v[1])?0:1,LIGA(v[0])?4:3),...vira([...(LIGA(v[3])?faz(0,1):[]),...(LIGA(v[2])?faz(3,4):[])])]},
  cerca:v=>{const l=[[.39,0,.39,.61,1,.61,0]],q=(a,b)=>[[a,.32,.44,b,.47,.56,0],[a,.7,.44,b,.85,.56,0]],n=v.slice(0,4).map(LIGA);if(!n.some(Boolean))n[0]=n[1]=true;if(n[0])l.push(...q(.61,1));if(n[1])l.push(...q(0,.39));if(n[2])l.push(...vira(q(.61,1)));if(n[3])l.push(...vira(q(0,.39)));return l},
  portao:v=>{const l=[[0,0,.41,1,1,.59,0,1]];return eixoX(v)?l:vira(l)},
  portaoa:v=>{const X=eixoX(v),[p,q]=X?[v[0],v[1]]:[v[2],v[3]],l=[];if(!PORT(q))l.push([0,0,.5,.16,1,1.45,0,1]);if(!PORT(p))l.push([.84,0,.5,1,1,1.45,0,1]);return X?l:vira(l)},
  estandarte:()=>bandeira(),pacver:()=>bandeira(),pacroc:()=>bandeira(),pacorc:()=>bandeira(),pacgol:()=>bandeira(),pacdem:()=>bandeira(),
  totem:()=>[[.28,0,.28,.72,2.7,.72,0],[-.1,0,.4,.3,.3,.6,0],[.7,0,.4,1.1,.3,.6,0],[-.55,1.75,.38,1.55,1.98,.62,0],[.3,2.05,.14,.7,2.5,.3,1],[.36,1.88,.16,.64,2.06,.28,1],[.12,2.36,.18,.3,2.5,.32,1],[.04,2.46,.18,.16,2.82,.32,1],[.7,2.36,.18,.88,2.5,.32,1],[.84,2.46,.18,.96,2.82,.32,1],[.34,1.1,.2,.66,1.42,.3,1],[-.5,1.12,.46,-.12,1.75,.52,3,1],[1.12,1.12,.46,1.5,1.75,.52,3,1],[-.5,1.98,.36,-.2,2.14,.64,2],[1.2,1.98,.36,1.5,2.14,.64,2],[.24,.62,.24,.76,.72,.76,1]],
  sino:()=>[[0,0,0,1,.14,1,0],[.1,.14,.1,.9,.26,.9,0],[.1,.26,.42,.24,1.75,.58,1],[.76,.26,.42,.9,1.75,.58,1],[.02,1.72,.4,.98,1.88,.6,1],[.46,1.5,.46,.54,1.72,.54,3],[.36,1.3,.36,.64,1.52,.64,2],[.3,1.02,.3,.7,1.3,.7,2],[.25,.93,.25,.75,1.02,.75,2],[.46,.82,.46,.54,.93,.54,3]],
  balista:()=>[[.08,0,.08,.92,.14,.92,1],[.4,.14,.4,.6,.62,.6,1],[.38,.62,.02,.62,.78,1.05,0],[.46,.78,-.1,.54,.84,.95,2],[-.12,.66,.12,.38,.76,.24,1],[.62,.66,.12,1.12,.76,.24,1],[-.2,.62,.14,-.1,.8,.4,2],[1.1,.62,.14,1.2,.8,.4,2],[-.14,.7,.38,1.14,.72,.41,3],[.34,.56,.7,.66,.66,.86,2]]};
const DEG=[[0,0,1,.5],[0,0,.5,1],[0,.5,1,1],[.5,0,1,1]],base2=(x0,z0,x1,z1,t=0)=>[[0,0,0,1,.5,1,t],[x0,.5,z0,x1,1,z1,t]];
const rampa=(q,t=0)=>[0,1,2,3].map(i=>{const k=1-i*.25;return[q===3?1-k:0,i*.25,q===2?1-k:0,q===1?k:1,(i+1)*.25,q===0?k:1,t]});
Object.assign(FORMA,{meiat:()=>[[0,0,0,1,.5,1,0]],meiap:()=>[[0,0,0,1,.5,1,0]]});
[0,1,2,3].forEach(q=>{for(const k of['escadat','escadap'])FORMA[k+(q||'')]=()=>base2(...DEG[q]);for(const k of['telhadot','telhadop'])FORMA[k+(q||'')]=()=>rampa(q)});
const chamas=(t,h=.95)=>[[.08,0,.495,.92,h,.505,t,1],[.495,0,.08,.505,h,.92,t,1]];
Object.assign(FORMA,{janela:v=>{const l=[[0,0,.42,1,1,.58,0,1]];return eixoX(v)?l:vira(l)},
  lanterna:()=>[[.44,.78,.44,.56,1,.56,0],[.28,.68,.28,.72,.78,.72,0],[.3,.16,.3,.7,.68,.7,1],[.26,.06,.26,.74,.16,.74,0]],
  bancada:()=>[[0,.76,0,1,.94,1,0],[.06,0,.06,.22,.76,.22,1],[.78,0,.06,.94,.76,.22,1],[.06,0,.78,.22,.76,.94,1],[.78,0,.78,.94,.76,.94,1],[.1,.2,.1,.9,.28,.9,3],[.14,.94,.5,.62,.98,.62,2],[.66,.94,.2,.74,1.04,.6,1],[.6,.94,.14,.8,1.06,.26,2]],
  alquimia:()=>[[0,.7,0,1,.86,1,0],[.06,0,.06,.2,.7,.2,1],[.8,0,.06,.94,.7,.2,1],[.06,0,.8,.2,.7,.94,1],[.8,0,.8,.94,.7,.94,1],[.28,.92,.28,.72,1.26,.72,2],[.32,1.26,.32,.68,1.28,.68,3],[.08,.86,.1,.2,1.06,.22,3],[.8,.86,.76,.92,1.08,.88,4],[.82,.86,.1,.92,1.02,.2,4]],
  fornalha:()=>[[0,0,0,1,1,1,0],[.04,.02,-.02,.96,.98,0,1,1],[.04,.02,1,.96,.98,1.02,1,1],[-.02,.02,.04,0,.98,.96,1,1],[1,.02,.04,1.02,.98,.96,1,1],[.28,1,.28,.72,1.5,.72,2],[.22,1.5,.22,.78,1.62,.78,2]],
  fogueira:()=>[...[[.3,0,0],[.02,.0,.16],[.02,0,.6],[.3,0,.82],[.62,0,.78],[.8,0,.48],[.8,0,.14],[.56,0,.0]].map(([x,y,z])=>[x,y,z,x+.2,y+.16,z+.2,0]),...chamas(1)],
  fossofogo:()=>[[0,0,0,1,.14,.12,0],[0,0,.88,1,.14,1,0],[0,0,.12,.12,.14,.88,0],[.88,0,.12,1,.14,.88,0],[.12,0,.12,.88,.05,.88,1],...chamas(2,.7)],
  grelha:()=>[[0,0,0,1,.07,1,0]],mandibula:()=>[[.38,0,.38,.62,.07,.62,0],[.1,0,.46,.9,.05,.54,0],...[0,1,2,3,4].flatMap(i=>[[.1+i*.17,0,.08,.2+i*.17,.2,.14,0],[.1+i*.17,0,.86,.2+i*.17,.2,.92,0]]),[.06,0,.12,.12,.12,.88,0],[.88,0,.12,.94,.12,.88,0]],
  totemgelo:()=>[[.08,0,.08,.92,.22,.92,0],[.22,.22,.22,.78,1.3,.78,1],[.04,.82,.34,.22,1.12,.66,0],[.78,.82,.34,.96,1.12,.66,0],[.16,1.3,.16,.84,1.44,.84,0],[.36,1.44,.36,.64,2,.64,2],[.42,2,.42,.58,2.2,.58,2]]});
for(const k of['fendav','fendar','fendao','fendag','fendad','portac','portag','portab'])FORMA[k]=v=>{const l=[[0,0,.44,1,1,.56,0,1]];return eixoX(v)?l:vira(l)};
Object.assign(FORMA,{selo:v=>{const l=[[0,0,.35,1,1,.65,0]];return l},bauo:()=>[[.04,0,.14,.96,.72,.86,0,1],[0,.7,.1,1,.78,.9,1],[.1,.78,.2,.9,.92,.8,1]],
  carga:()=>[[.0,0,.04,.62,.6,.66,0],[-.02,0,.02,.06,.62,.08,1],[.56,0,.02,.64,.62,.08,1],[-.02,0,.62,.06,.62,.68,1],[.56,0,.62,.64,.62,.68,1],[-.02,.26,.02,.64,.34,.68,2],[.5,0,.5,1.02,.4,1.0,0],[.48,.16,.48,1.04,.22,1.02,2],[.7,0,.04,1,.34,.36,3],[.76,.34,.1,.94,.42,.28,1],[.1,.6,.14,.5,.92,.54,3],[.2,.92,.24,.4,1,.44,1]],tesouro:()=>[[.02,0,.12,.98,.6,.88,0,1],[.0,.6,.1,1,.66,.9,1],[.04,.66,.14,.96,.86,.86,0,1],[.12,.86,.24,.88,.96,.76,0],[.1,.0,.09,.2,.9,.91,1],[.8,0,.09,.9,.9,.91,1],[.42,.44,.84,.58,.7,.93,1],[-.18,0,.72,.0,.05,.9,1],[-.08,0,.94,.08,.05,1.1,1],[.94,0,.92,1.12,.05,1.08,1],[1.02,.05,.94,1.14,.1,1.06,1],[.3,0,1.0,.42,.05,1.12,1]],
  sanver:()=>[[.24,0,.24,.76,1.7,.76,0],[0,0,.3,1,.3,.7,0],[.3,0,0,.7,.3,1,0],[-.55,1.6,-.55,1.55,2.3,1.55,1],[-.2,2.3,-.2,1.2,2.8,1.2,1],[.36,.7,.14,.64,1.2,.24,2],[.36,.7,.76,.64,1.2,.86,2]],
  sanroc:()=>[[-.1,0,-.1,1.1,.3,1.1,0],[.25,.3,.3,.75,.7,.7,1],[-.05,.7,.2,1.05,1.1,.8,1],[-.35,.8,.36,-.05,1.02,.64,1],[.05,1.1,.3,.95,1.14,.7,3],[.42,1.14,.42,.58,1.9,.58,2],[.22,1.7,.34,.78,2.1,.66,2]],
  sanorc:()=>[[-.1,0,-.1,1.1,.35,1.1,0],[.02,.35,.05,.98,1.15,.95,1],[.14,.35,.95,.86,.62,1.12,1],[.14,.7,.93,.4,.96,.97,3],[.6,.7,.93,.86,.96,.97,3],[-.35,.8,.36,.02,1.0,.64,1],[.98,.8,.36,1.35,1,.64,1],[-.42,1,.4,-.22,1.7,.6,1],[1.22,1,.4,1.42,1.7,.6,1],[.3,1.15,.2,.7,1.3,.8,2]],
  sangol:()=>[[-.1,0,-.1,1.1,.3,1.1,0],[.12,.3,.12,.88,1.5,.88,1],[0,.62,.3,1,1.2,.7,2],[.3,.62,0,.7,1.2,1,2],[.3,1.5,.3,.7,1.95,.7,2]],
  sandem:()=>[[-.1,0,-.1,1.1,.3,1.1,0],[.3,.3,.3,.7,.8,.7,1],[-.1,.8,.3,1.1,2,.7,0],[.12,1,.22,.88,1.8,.78,2],[-.3,1.6,.4,-.1,2.5,.6,1],[1.1,1.6,.4,1.3,2.5,.6,1]],ruina:()=>[[-.1,0,-.1,1.1,.25,1.1,0],[.1,.25,.2,.5,.6,.6,1],[.6,.25,.5,.9,.45,.85,0]],
  monsyl:()=>[[0,0,0,1,.3,1,0],[.14,.3,.14,.86,.5,.86,2],[.3,.5,.3,.7,2.1,.7,1],[.1,1.3,.42,.32,1.5,.58,1],[.68,1.6,.42,.95,1.8,.58,1],[-.45,2,-.45,1.45,2.6,1.45,2],[-.15,2.6,-.15,1.15,3.05,1.15,2],[.62,1,.24,.76,1.2,.32,3],[.08,1.05,.44,.2,1.3,.56,3],[.8,1.35,.44,.92,1.6,.56,3]],
  monbra:()=>[[0,0,0,1,.35,1,0],[-.04,.35,-.04,1.04,.45,1.04,3],[.06,.45,.1,.94,1.5,.9,1],[.14,.55,.06,.86,1.25,.1,2,1],[.14,.55,.9,.86,1.25,.94,2,1],[.12,1.5,.3,.42,2.4,.7,0],[.58,1.5,.3,.88,2.4,.7,0],[.16,2.4,.34,.38,2.5,.66,4],[.62,2.4,.34,.84,2.5,.66,4]],
  monvul:()=>[[0,0,0,1,.35,1,0],[.1,.35,.1,.9,.6,.9,1],[.22,.9,.22,.78,1.9,.78,2],[.3,1,.18,.7,1.8,.82,3],[.02,.6,.42,.16,2.3,.58,1],[.84,.6,.42,.98,2.3,.58,1],[.02,2.3,.42,.98,2.45,.58,1],[.42,.6,.02,.58,2.3,.16,1],[.42,.6,.84,.58,2.3,.98,1]],
  monmal:()=>[[0,0,0,1,.4,1,0],[.12,.4,.12,.88,1.1,.88,1],[.2,1.1,.2,.8,1.16,.8,3],[-.1,.4,.38,.1,2.2,.62,1],[.9,.4,.38,1.1,2.2,.62,1],[.06,2.1,.44,.94,2.7,.56,2,1],[-.14,2.2,.4,.02,2.8,.6,3],[.98,2.2,.4,1.14,2.8,.6,3]],
  monzar:()=>[[0,0,0,1,.35,1,0],[.22,.35,.22,.78,3,.78,1],[.26,2.2,.1,.74,2.75,.24,2],[-.1,2.6,.4,.24,2.76,.6,2],[.76,2.6,.4,1.1,2.76,.6,2],[-.2,2.7,.42,-.06,3.1,.58,2],[1.06,2.7,.42,1.2,3.1,.58,2],[.28,1.1,.12,.72,1.5,.24,2],[-.2,1.7,.44,.22,1.8,.56,0],[.78,1.7,.44,1.2,1.8,.56,0],[-.16,.95,.47,.16,1.7,.53,3,1],[.84,.95,.47,1.16,1.7,.53,3,1]]});
Object.assign(FORMA,{
  trossos:()=>[[0,0,0,1,.35,1,0],[.12,.35,.12,.88,.45,.88,0],[.16,.62,.3,.84,1.2,.95,1],[.26,.5,-.12,.74,.86,.34,1],[.3,.42,-.06,.7,.52,.5,1],[.2,.86,.22,.38,1.02,.32,2],[.62,.86,.22,.8,1.02,.32,2],[.02,1.1,.6,.18,1.7,.76,1],[.82,1.1,.6,.98,1.7,.76,1],[-.06,1.6,.7,.1,2,.86,1],[.9,1.6,.7,1.06,2,.86,1]],
  trgelo:()=>[[0,0,0,1,.35,1,0],[.2,.35,.4,.8,.8,.7,0],[.36,.8,.46,.64,1.05,.64,2],[.02,.9,.46,.4,1.1,.64,1],[.6,.9,.46,.98,1.1,.64,1],[-.14,1.05,.46,.08,1.6,.64,1],[.92,1.05,.46,1.14,1.6,.64,1],[-.04,1.55,.46,.16,2,.64,1],[.84,1.55,.46,1.04,2,.64,1],[.1,1.95,.48,.26,2.35,.62,1],[.74,1.95,.48,.9,2.35,.62,1]],
  trbrasa:()=>[[0,0,0,1,.35,1,0],[.2,.35,.35,.8,.7,.9,1],[.14,.7,.3,.86,1.35,1,1],[.24,.9,-.14,.76,1.2,.34,1],[.26,.7,-.08,.74,.82,.34,1],[.3,.82,-.04,.7,.9,.34,2,1],[.18,1.1,.26,.36,1.24,.32,2],[.64,1.1,.26,.82,1.24,.32,2],[.1,1.3,.7,.26,1.85,.86,3],[.74,1.3,.7,.9,1.85,.86,3],[.42,1.35,.5,.58,1.55,1,3]],
  trrival:()=>[[.1,0,.1,.9,.25,.9,0],[.42,.25,.46,.58,1.2,.62,0],[.12,.85,.36,.88,1.75,.48,1],[.2,1.35,.33,.42,1.5,.37,3],[.58,1.35,.33,.8,1.5,.37,3],[.3,.98,.33,.7,1.06,.37,3],[.44,1.1,.3,.56,1.4,.37,1],[.12,1.72,.34,.88,1.86,.5,2],[.04,1.6,.38,.14,2.1,.48,2],[.86,1.6,.38,.96,2.1,.48,2],[.62,1.02,.31,.72,1.7,.36,3]],
  trcerco:()=>[[.05,0,.05,.95,.3,.95,0],[.44,.3,.44,.56,2.7,.56,1],[.02,2.4,.46,.98,2.5,.54,1],[.06,1.5,.48,.4,2.4,.52,2],[.4,1.15,.48,.62,2.4,.52,2],[.62,1.7,.48,.78,2.4,.52,2],[.78,1.35,.48,.94,2.4,.52,2],[-.1,.3,.62,.04,1.4,.7,3],[.96,.3,.62,1.1,1.4,.7,3],[.42,2.7,.42,.58,2.9,.58,3]],
  trtor:()=>[[0,0,0,1,.35,1,0],[.3,.75,.3,.7,1.45,.7,2],[.2,.95,.36,.8,1.3,.64,2],[.36,.95,.2,.64,1.3,.8,2],[.06,.35,.06,.18,1.9,.18,1],[.82,.35,.06,.94,1.9,.18,1],[.06,.35,.82,.18,1.9,.94,1],[.82,.35,.82,.94,1.9,.94,1],[.06,1.9,.06,.94,2.02,.94,1],[.42,1.45,.42,.58,1.9,.58,1]],
  trinf:()=>[[0,0,0,1,.3,1,0],[.2,.3,.2,.8,.42,.8,0],[.36,.7,.36,.64,.95,.64,2],[.22,.95,.22,.78,1.7,.78,1],[.32,1.7,.32,.68,2.05,.68,2],[.43,2.05,.43,.57,2.35,.57,2],[-.08,1.2,.4,.06,1.5,.6,2],[.94,1.2,.4,1.08,1.5,.6,2]],
  trpoder:()=>[[0,0,0,1,.35,1,0],[.1,.35,.2,.9,.8,.8,1],[.16,.8,.26,.84,.84,.74,2],[.1,.8,.72,.9,1.35,.84,1],[.34,.95,.4,.66,1.25,.62,2],[.42,1.25,.45,.58,1.5,.57,2],[-.02,.35,.12,.1,.92,.24,1],[.9,.35,.12,1.02,.92,.24,1]],
  trferas:()=>[[.12,0,.12,.88,.2,.88,0],[.4,.2,.4,.6,.85,.6,0],[-.02,.85,.12,1.02,.95,.88,1],[.02,.95,.16,.49,1.05,.84,2],[.51,.95,.16,.98,1.05,.84,2],[.47,.95,.12,.53,1.1,.88,3],[.7,1.05,.1,.76,1.08,.5,3]]});
const FORMAS=BL.map((b,i)=>b.cx?FORMA[Object.keys(B).find(k=>B[k]===i)]:null);

// Malha de um pedaço, com luz do céu e das tochas espalhada bloco a bloco, sombra nos cantos e só as faces visíveis
const criaMalha=(()=>{
  const M=13,S=16+2*M,SH=S*ALT,T=S*SH,bl=new Uint8Array(T),ce=new Uint8Array(T),to=new Uint8Array(T),fila=new Int32Array(1<<19),FM=(1<<19)-1,VZ=[SH,-SH,ALT,-ALT,1,-1];
  const pt=BL.map(b=>b.o||b.tapa?0:b.agua||b===BL[B.folhas]||b===BL[B.pinho]||b===BL[B.pinhon]?2:1); // quanto a luz perde ao entrar; 0 = não entra
  const F=[[SH,.72,[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],1],[-SH,.72,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],1],[ALT,.85,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],1],[-ALT,.85,[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],1],[1,1,[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],0],[-1,.55,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],2]];
  const UV=[[0,1],[1,1],[1,0],[0,0]],MX=90000,pos=new Float32Array(MX*3),uvl=new Uint8Array(MX*4),lz=new Uint8Array(MX*4),ind=new Uint32Array(MX*1.5);let nv=0,ni=0;
  const espalha=(L,a,z)=>{while(a!==z){const i=fila[a];a=a+1&FM;const l=L[i];if(l<2)continue;for(let d=0;d<6;d++){const j=i+VZ[d],p=pt[bl[j]];if(p&&L[j]<l-p){L[j]=l-p;fila[z]=j;z=z+1&FM}}}};
  return(W,cx,cz,camada)=>{
    let topo=0;const v=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=W.pega(cx+i,cz+j);if(!c)return null;v.push(c);if(c.topo>topo)topo=c.topo}
    const Y=Math.min(ALT-2,topo+2);
    for(let x=0;x<S;x++)for(let z=0;z<S;z++){const wx=x-M+16,wz=z-M+16,c=v[(wx>>4)*3+(wz>>4)],o=((wx&15)*16+(wz&15))*ALT;bl.set(c.b.subarray(o,o+ALT),(x*S+z)*ALT)}
    ce.fill(0);to.fill(0);let q=0;
    for(let x=0;x<S;x++)for(let z=0;z<S;z++){const o=(x*S+z)*ALT,borda=x===0||z===0||x===S-1||z===S-1;if(borda){bl.fill(B.base,o,o+ALT);continue}bl[o]=B.base;let l=15;for(let y=ALT-2;y>0;y--){const p=pt[bl[o+y]];if(!p)break;l-=p-1;if(l<1)break;ce[o+y]=l}bl[o+ALT-1]=B.base}
    for(let x=1;x<S-1;x++)for(let z=1;z<S-1;z++){const o=(x*S+z)*ALT;for(let y=1;y<=Y;y++){const i=o+y,l=ce[i],e=BL[bl[i]].l;if(l>1)for(let d=0;d<4;d++){const j=i+VZ[d];if(pt[bl[j]]&&ce[j]<l-1){fila[q++]=i;break}}}}
    espalha(ce,0,q&FM);q=0;for(let x=1;x<S-1;x++)for(let z=1;z<S-1;z++){const o=(x*S+z)*ALT;for(let y=1;y<=Y;y++){const e=BL[bl[o+y]].l;if(e){to[o+y]=e;fila[q++]=o+y}}}espalha(to,0,q);
    const meu=v[4];meu.luz=meu.luz||new Uint8Array(256*ALT);for(let x=0;x<16;x++)for(let z=0;z<16;z++){const o=((x+M)*S+z+M)*ALT,p=(x*16+z)*ALT;for(let y=0;y<ALT;y++)meu.luz[p+y]=ce[o+y]<<4|to[o+y]}
    const vert=(x,y,z,u,w,cam,a,b,c,fx=0)=>{pos[nv*3]=x;pos[nv*3+1]=y;pos[nv*3+2]=z;uvl[nv*4]=u*64;uvl[nv*4+1]=w*64;uvl[nv*4+2]=cam;lz[nv*4]=a;lz[nv*4+1]=b;lz[nv*4+2]=c;lz[nv*4+3]=fx;nv++};
    const partes=[];
    for(let passe=0;passe<2;passe++){nv=ni=0;
      for(let x=0;x<16;x++)for(let z=0;z<16;z++){const o=((x+M)*S+z+M)*ALT;for(let y=0;y<=Y;y++){const i=o+y,id=bl[i];if(!id||(id===B.agua)!==(passe===1)||nv>MX-40)continue;const d=BL[id];
        if(d.cx){let l0=ce[i],r0=to[i];if(d.o||d.tapa)for(const v of VZ){if(ce[i+v]>l0)l0=ce[i+v];if(to[i+v]>r0)r0=to[i+v]}const L=l0*17,R=d.l?Math.max(r0*17,150):r0*17;for(const[x0,y0,z0,x1,y1,z1,tx,tudo]of FORMAS[id]([bl[i+SH],bl[i-SH],bl[i+ALT],bl[i-ALT],bl[i+1]])){if(nv>MX-60)break;const lo=[x0,y0,z0],hi=[x1,y1,z1],cam=camada(id,tx);for(let f=0;f<6;f++){const[,som,cs]=F[f],n=nv,ej=tudo&&(x1-x0>z1-z0?f===2||f===3:f<2);for(let k=0;k<4;k++){const c=cs[k],p=[0,1,2].map(e=>c[e]?hi[e]:lo[e]);let u,w;if(ej){u=UV[k][0];w=UV[k][1]}else{const h=f<2?p[2]:p[0],q=f<4?1-p[1]:p[2],h0=Math.floor(f<2?z0:x0),q0=Math.floor(f<4?1-y1:z0);u=Math.min(1.99,h-h0);w=Math.min(1.99,q-q0)}vert(x+p[0],y+p[1],z+p[2],u,w,cam,L,R,255*som*(y0<.02&&f<4&&!c[1]?.78:.97))}ind[ni++]=n;ind[ni++]=n+1;ind[ni++]=n+2;ind[ni++]=n;ind[ni++]=n+2;ind[ni++]=n+3}}continue}
        if(d.x){const pl=id===B.capim||id===B.flor||id===B.samambaia||id===B.seco?255:128,cam=camada(id,1),a=ce[i]*17,b=d.l?255:to[i]*17;for(const[x0,z0,x1,z1]of[[.12,.12,.88,.88],[.88,.12,.12,.88]])for(let k=0;k<2;k++){const n=nv,A=k?[x1,z1,x0,z0]:[x0,z0,x1,z1];vert(x+A[0],y,z+A[1],0,1,cam,a,b,240,pl);vert(x+A[2],y,z+A[3],1,1,cam,a,b,240,pl);vert(x+A[2],y+1,z+A[3],1,0,cam,a,b,240,pl);vert(x+A[0],y+1,z+A[1],0,0,cam,a,b,240,pl);ind[ni++]=n;ind[ni++]=n+1;ind[ni++]=n+2;ind[ni++]=n;ind[ni++]=n+2;ind[ni++]=n+3}continue}
        /* do fundo do mundo só aparece o lado de cima */for(let f=y?0:4;f<(y?6:5);f++){const[dn,som,cs,lado]=F[f],j=i+dn,viz=bl[j];if(!d.h||f>3){if(BL[viz].o||(viz===id&&(d.agua||id===B.vidro)))continue}if(d.agua&&viz&&f!==4&&BL[viz].s)continue;if(d.h&&f===5&&BL[viz].o)continue;
          const n=nv,cam=id===B.folhas&&((x+cx*16)*7+y*13+(z+cz*16)*5)%3===0?camada(id,4):camada(id,f===2?3:lado),alt=d.h||(d.agua&&bl[i+1]!==B.agua?.88:1),A=[];
          for(let k=0;k<4;k++){const c=cs[k];let s1,s2;if(f<2){s1=c[1]?1:-1;s2=c[2]?ALT:-ALT}else if(f<4){s1=c[1]?1:-1;s2=c[0]?SH:-SH}else{s1=c[0]?SH:-SH;s2=c[2]?ALT:-ALT}
            const a=j+s1,b=j+s2,g=j+s1+s2,oa=BL[bl[a]].o?1:0,ob=BL[bl[b]].o?1:0,og=BL[bl[g]].o?1:0,ao=oa&&ob?0:3-oa-ob-og;
            let L=BL[bl[j]].o?ce[i]:ce[j],R=BL[bl[j]].o?to[i]:to[j],q=1;if(!oa){L+=ce[a];R+=to[a];q++}if(!ob){L+=ce[b];R+=to[b];q++}if(!og&&!(oa&&ob)){L+=ce[g];R+=to[g];q++}
            A.push(ao);vert(x+c[0],y+(c[1]?alt:0),z+c[2],UV[k][0],UV[k][1],cam,L/q*17,R/q*17,255*som*(d.agua?1:.55+.15*ao))}
          if(A[0]+A[2]>=A[1]+A[3]){ind[ni++]=n;ind[ni++]=n+1;ind[ni++]=n+2;ind[ni++]=n;ind[ni++]=n+2;ind[ni++]=n+3}else{ind[ni++]=n+1;ind[ni++]=n+2;ind[ni++]=n+3;ind[ni++]=n+1;ind[ni++]=n+3;ind[ni++]=n}}}}
      partes.push(ni?{pos:pos.slice(0,nv*3),uvl:uvl.slice(0,nv*4),lz:lz.slice(0,nv*4),ind:ind.slice(0,ni)}:null)}
    return{partes,topo:Y}}})();
