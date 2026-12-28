// Rede das salas, vinda do Curumim x Monstros: servidores públicos de mensagens (MQTT sobre WebSocket), tudo cifrado com o código da sala.
// Em cima dela, cada par tenta uma ligação direta (WebRTC), mais rápida; se cair ou não der, volta sozinho para os servidores.
const REDES=[{n:'Shiftr',u:'wss://public.cloud.shiftr.io',us:'public',pw:'public'},{n:'Coreflux',u:'wss://iot.coreflux.cloud/mqtt'},
  {n:'Eclipse',u:'wss://mqtt.eclipseprojects.io/mqtt'},{n:'EMQX',u:'wss://broker.emqx.io:8084/mqtt'},{n:'HiveMQ',u:'wss://broker.hivemq.com:8884/mqtt'},{n:'Mosquitto',u:'wss://test.mosquitto.org:8081/mqtt'}];
const RT=new TextEncoder(),RD=new TextDecoder(),aoAcaso=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
// cliente MQTT 3.1.1 mínimo: conecta, assina um tópico, publica e religa sozinho
function mqtt({n,u,us,pw},topico,leu,mudou){
  const M={n,pronto:false,erro:'',t0:0,ms:0,pontos:0};let ws=null,buf=new Uint8Array(0),ping=null,limite=null,fim=false,falhas=0,volta=null;
  const txt=s=>{const b=RT.encode(s);return[b.length>>8,b.length&255,...b]},pac=(t,corpo)=>{const o=[t];let l=corpo.length;do{let b=l%128;l=l>>7;if(l)b|=128;o.push(b)}while(l);const r=new Uint8Array(o.length+corpo.length);r.set(o);r.set(corpo,o.length);return r};
  const cai=e=>{clearInterval(ping);clearTimeout(limite);const w=ws;ws=null;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch{}}if(M.pronto){M.pronto=false;mudou()}M.erro=e||M.erro;if(!fim){falhas++;clearTimeout(volta);volta=setTimeout(liga,Math.min(8000,500*2**Math.min(4,falhas)))}};
  function trata(t,c){
    if(t>>4===2){if(c[1]!==0)return cai('recusou '+c[1]);ws.send(pac(0x82,[0,1,...txt(topico),0]))}
    else if(t>>4===9){if(c[2]===128)return cai('não assinou');clearTimeout(limite);M.pronto=true;M.ms=Date.now()-M.t0;falhas=0;ping=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]))}catch{cai('ping')}},20000);mudou()}
    else if(t>>4===3){const l=c[0]<<8|c[1];leu(c.slice(2+l+((t>>1&3)?2:0)),M)}}
  function liga(){if(fim||ws)return;M.t0=Date.now();buf=new Uint8Array(0);try{ws=new WebSocket(u,'mqtt')}catch(e){return cai('bloqueado')}
    ws.binaryType='arraybuffer';limite=setTimeout(()=>cai('demorou'),12000);ws.onclose=()=>cai('fechou');ws.onerror=()=>cai('não abriu');
    ws.onopen=()=>ws.send(pac(0x10,[...txt('MQTT'),4,2|(us?0xC0:0),0,60,...txt('rnc'+aoAcaso(8)),...(us?[...txt(us),...txt(pw)]:[])]));
    ws.onmessage=e=>{const d=new Uint8Array(e.data),b=new Uint8Array(buf.length+d.length);b.set(buf);b.set(d,buf.length);buf=b;
      while(buf.length>1){let l=0,k=1,m=1,x;do{if(k>=buf.length)return;x=buf[k++];l+=(x&127)*m;m*=128}while(x&128);if(buf.length<k+l)return;const t=buf[0],c=buf.slice(k,k+l);buf=buf.slice(k+l);if(!ws)return;trata(t,c)}}}
  M.envia=(tp,b)=>{if(!M.pronto||ws.bufferedAmount>4e5)return false;const h=txt(tp),c=new Uint8Array(h.length+b.length);c.set(h);c.set(b,h.length);try{ws.send(pac(0x30,c));return true}catch{cai('envio');return false}};
  M.acorda=()=>{if(!fim&&(!ws||ws.readyState>1)){clearTimeout(volta);if(ws)cai('dormiu');clearTimeout(volta);falhas=0;liga()}};
  M.derruba=()=>cai('teste');M.fecha=()=>{fim=true;clearTimeout(volta);cai('')};liga();return M}

// um lado da sala: manda para o outro lado e entrega o que chega, sem repetição. manda() usa todos os servidores; ligeiro() só os dois que entregam primeiro
async function rede({cod,host,ouve,mudou=()=>{},lista=window.REDE_TESTE?.lista||REDES}){
  const base=await crypto.subtle.importKey('raw',RT.encode(cod),'PBKDF2',false,['deriveBits']),bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:RT.encode('rancor-oren'),iterations:60000},base,384));
  const chave=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),tp='rnc1/'+Array.from(bits.slice(32),b=>b.toString(16).padStart(2,'0')).join('')+'/',eu=host?'h':'c',outro=host?'c':'h',vistos=new Set();let fila=Promise.resolve(),chega=Promise.resolve(),fechada=false;
  const leu=(b,M)=>{chega=chega.then(async()=>{if(fechada||b.length<30||b.length>60000)return;let m;try{m=JSON.parse(RD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chave,b.slice(12))))}catch{return}
    if(!m||vistos.has(m.i))return;M.pontos=M.pontos*.97+1;vistos.add(m.i);if(vistos.size>900)vistos.delete(vistos.values().next().value);if(!fechada)ouve(m)})};
  const fios=lista.map(r=>mqtt(r,tp+eu,leu,()=>!fechada&&mudou()));
  const sai=(m,q)=>{const s=JSON.stringify({...m,i:aoAcaso(6)});fila=fila.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},chave,RT.encode(s))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);for(const f of q())f.envia(tp+outro,b)}).catch(()=>{});return fila};
  return{fios,prontas:()=>fios.filter(f=>f.pronto).length,total:fios.length,manda:m=>sai(m,()=>fios),ligeiro:m=>sai(m,()=>fios.filter(f=>f.pronto).sort((a,b)=>b.pontos-a.pontos).slice(0,2)),
    acorda(){for(const f of fios)f.acorda()},fecha(){fechada=true;fila.then(()=>setTimeout(()=>{for(const f of fios)f.fecha()},150))}}}

// canal: entrega tudo, em ordem, mesmo se a ligação cair e voltar
function canal(ouve,estado){
  const C={con:null,saida:[],env:0,rec:0,vivo:false,caiu:Date.now(),visto:0},cedo=new Map();
  const poe=(con,m)=>{try{con.send(m)}catch{}},reenvia=(n,idade,max=99)=>{C.saida=C.saida.filter(p=>p.n>n);const t=Date.now();for(const p of C.saida.slice(0,max))if(t-p.t>=idade){p.t=t;poe(C.con,{n:p.n,m:p.m})}};
  let aviso=null,pediu=0,volta=0;const confirma=()=>{aviso||=setTimeout(()=>{aviso=null;if(C.vivo)poe(C.con,{ok:C.rec})},250)};
  C.manda=m=>{const p={n:++C.env,m,t:Date.now()};C.saida.push(p);if(C.vivo)poe(C.con,{n:p.n,m})};
  C.cai=()=>{if(C.con)C.con=null;if(C.vivo){C.vivo=false;C.caiu=Date.now();estado(false)}};
  C.liga=con=>{C.con=con;C.vivo=false;C.visto=Date.now();poe(con,{oi:C.rec})};
  C.chega=d=>{if(!C.con||!d||typeof d!=='object')return;C.visto=Date.now();
    if('oi'in d){reenvia(d.oi,0);if(!C.vivo){C.vivo=true;poe(C.con,{oi:C.rec});estado(true)}return}
    if('ok'in d)return reenvia(d.ok,1500,12);
    if('nak'in d)return reenvia(d.nak,350,12);
    confirma();
    if(!(d.n>C.rec)||d.n>C.rec+900)return;cedo.set(d.n,d.m);while(cedo.has(C.rec+1)){const m=cedo.get(++C.rec);cedo.delete(C.rec);ouve(m)}
    if(cedo.size&&Date.now()-pediu>300){pediu=Date.now();poe(C.con,{nak:C.rec})}};
  C.pulso=setInterval(()=>{if(!C.con)return;if(C.vivo&&C.saida.length)reenvia(0,1400,12);if(volta++%4===0)poe(C.con,C.vivo?{ok:C.rec}:{oi:C.rec});if(Date.now()-C.visto>14000)C.cai()},500);
  C.fecha=()=>{clearInterval(C.pulso);estado=()=>{};ouve=()=>{};C.cai()};
  return C}

// par: um jogador do outro lado. manda() não perde nada; ligeiro() pode perder (posições)
const GELO=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
function par({R,id,inicia,ouve,ligeiro,estado}){
  const P={id,direta:false};let pc=null,dc=null,dl=null,tenta=null,fim=false,n=0;
  const L=m=>dc?.readyState==='open'?dc.send(JSON.stringify(m)):R.manda({k:'d',id,m});
  P.C=canal(m=>{if(m&&m.rtc)return sinal(m.rtc);ouve(m)},on=>{estado(on);if(on&&inicia)oferece(200)});
  P.liga=()=>P.C.liga({send:L});P.chega=m=>P.C.chega(m);P.manda=m=>P.C.manda(m);
  P.ligeiro=m=>{if(dl?.readyState==='open'){if(dl.bufferedAmount<60000)dl.send(JSON.stringify(m))}else if(P.C.vivo)R.ligeiro({k:'s',id,m})};
  const solta=()=>{const d=P.direta;P.direta=false;for(const q of[dc,dl])try{q&&(q.onclose=null,q.close())}catch{}try{pc?.close()}catch{}pc=dc=dl=null;if(d)estado(P.C.vivo)};
  const oferece=t=>{clearTimeout(tenta);if(fim||n>6||window.REDE_TESTE?.semRTC||typeof RTCPeerConnection==='undefined')return;tenta=setTimeout(async()=>{if(fim||P.direta||!P.C.vivo)return;n++;solta();try{novo();poeC(pc.createDataChannel('d',{ordered:true}));poeC(pc.createDataChannel('s',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await junta();P.C.manda({rtc:{t:'offer',s:pc.localDescription.sdp}});oferece(15000)}catch{solta()}},t)};
  const junta=()=>new Promise(r=>{if(!pc||pc.iceGatheringState==='complete')return r();const p=pc,t=setTimeout(r,1800);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);r()}})});
  function novo(){pc=new RTCPeerConnection({iceServers:window.REDE_TESTE?[]:GELO});const p=pc;p.ondatachannel=e=>poeC(e.channel);p.onconnectionstatechange=()=>{if(p===pc&&(p.connectionState==='failed'||p.connectionState==='closed')){solta();if(inicia)oferece(6000)}}}
  function poeC(q){const d=q.label==='d';if(d)dc=q;else dl=q;const ve=()=>{if(dc?.readyState==='open'&&dl?.readyState==='open'&&!P.direta){P.direta=true;n=0;clearTimeout(tenta);estado(true)}};q.onopen=ve;q.onclose=()=>{if(q===dc||q===dl){solta();if(inicia)oferece(3000)}};q.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}d?P.C.chega(m):ligeiro(m)};ve()}
  async function sinal(m){try{if(m.t==='offer'){solta();novo();await pc.setRemoteDescription({type:'offer',sdp:String(m.s)});await pc.setLocalDescription(await pc.createAnswer());await junta();P.C.manda({rtc:{t:'answer',s:pc.localDescription.sdp}})}else if(m.t==='answer'&&pc?.signalingState==='have-local-offer')await pc.setRemoteDescription({type:'answer',sdp:String(m.s)})}catch{solta()}}
  P.derruba=solta;P.fecha=()=>{fim=true;clearTimeout(tenta);P.C.fecha();solta()};return P}
