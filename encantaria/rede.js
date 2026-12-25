// Mensageiro da dupla online. Os celulares não se ligam um no outro: cada um fala com servidores públicos de mensagens (MQTT sobre WebSocket),
// que repassam. Funciona em qualquer Wi-Fi ou operadora. Usa vários servidores ao mesmo tempo: basta um em comum estar no ar.
// Tudo vai cifrado com uma chave tirada do código da sala.
const REDES=[{n:'EMQX',u:'wss://broker.emqx.io:8084/mqtt'},{n:'HiveMQ',u:'wss://broker.hivemq.com:8884/mqtt'},{n:'Mosquitto',u:'wss://test.mosquitto.org:8081/mqtt'},{n:'Shiftr',u:'wss://public.cloud.shiftr.io',us:'public',pw:'public'}];
const RT=new TextEncoder(),RD=new TextDecoder(),aoAcaso=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
// cliente MQTT 3.1.1 mínimo: conecta, assina um tópico, publica e religa sozinho
function mqtt({n,u,us,pw},topico,leu,mudou){
  const M={n,pronto:false,erro:'',t0:0,ms:0};let ws=null,buf=new Uint8Array(0),ping=null,limite=null,fim=false,falhas=0,volta=null;
  const txt=s=>{const b=RT.encode(s);return[b.length>>8,b.length&255,...b]},pac=(t,corpo)=>{const o=[t];let l=corpo.length;do{let b=l%128;l=l>>7;if(l)b|=128;o.push(b)}while(l);const r=new Uint8Array(o.length+corpo.length);r.set(o);r.set(corpo,o.length);return r};
  const cai=e=>{clearInterval(ping);clearTimeout(limite);const w=ws;ws=null;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch{}}if(M.pronto){M.pronto=false;mudou()}M.erro=e||M.erro;if(!fim){falhas++;clearTimeout(volta);volta=setTimeout(liga,Math.min(8000,500*2**Math.min(4,falhas)))}};
  function trata(t,c){
    if(t>>4===2){if(c[1]!==0)return cai('recusou '+c[1]);ws.send(pac(0x82,[0,1,...txt(topico),0]))}
    else if(t>>4===9){if(c[2]===128)return cai('não assinou');clearTimeout(limite);M.pronto=true;M.ms=Date.now()-M.t0;falhas=0;ping=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]))}catch{cai('ping')}},20000);mudou()}
    else if(t>>4===3){const l=c[0]<<8|c[1];leu(c.slice(2+l+((t>>1&3)?2:0)))}}
  function liga(){if(fim||ws)return;M.t0=Date.now();buf=new Uint8Array(0);try{ws=new WebSocket(u,'mqtt')}catch(e){return cai('bloqueado')}
    ws.binaryType='arraybuffer';limite=setTimeout(()=>cai('demorou'),12000);ws.onclose=()=>cai('fechou');ws.onerror=()=>cai('não abriu');
    ws.onopen=()=>ws.send(pac(0x10,[...txt('MQTT'),4,2|(us?0xC0:0),0,60,...txt('cxm'+aoAcaso(8)),...(us?[...txt(us),...txt(pw)]:[])]));
    ws.onmessage=e=>{const d=new Uint8Array(e.data),b=new Uint8Array(buf.length+d.length);b.set(buf);b.set(d,buf.length);buf=b;
      while(buf.length>1){let l=0,k=1,m=1,x;do{if(k>=buf.length)return;x=buf[k++];l+=(x&127)*m;m*=128}while(x&128);if(buf.length<k+l)return;const t=buf[0],c=buf.slice(k,k+l);buf=buf.slice(k+l);if(!ws)return;trata(t,c)}}}
  M.envia=(tp,b)=>{if(!M.pronto)return false;const h=txt(tp),c=new Uint8Array(h.length+b.length);c.set(h);c.set(b,h.length);try{ws.send(pac(0x30,c));return true}catch{cai('envio');return false}};
  M.acorda=()=>{if(!fim&&(!ws||ws.readyState>1)){clearTimeout(volta);if(ws)cai('dormiu');clearTimeout(volta);falhas=0;liga()}};
  M.fecha=()=>{fim=true;clearTimeout(volta);cai('')};liga();return M}

// um lado da sala: manda para o outro lado e entrega o que chega, sem repetição
async function rede({cod,host,ouve,mudou=()=>{},lista=window.REDE_TESTE?.lista||REDES}){
  const base=await crypto.subtle.importKey('raw',RT.encode(cod),'PBKDF2',false,['deriveBits']),bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:RT.encode('curumim-x-monstros'),iterations:60000},base,384));
  const chave=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),tp='cxm1/'+Array.from(bits.slice(32),b=>b.toString(16).padStart(2,'0')).join('')+'/',eu=host?'h':'c',outro=host?'c':'h',vistos=new Set();let fila=Promise.resolve(),chega=Promise.resolve(),fechada=false;
  const leu=b=>{chega=chega.then(async()=>{if(fechada||b.length<30||b.length>60000)return;let m;try{m=JSON.parse(RD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},chave,b.slice(12))))}catch{return}
    if(!m||vistos.has(m.i))return;vistos.add(m.i);if(vistos.size>600)vistos.delete(vistos.values().next().value);if(!fechada)ouve(m)})};
  const fios=lista.map(r=>mqtt(r,tp+eu,leu,()=>!fechada&&mudou(R)));
  const R={fios,prontas:()=>fios.filter(f=>f.pronto).length,total:fios.length,
    manda(m){const s=JSON.stringify({...m,i:aoAcaso(6)});fila=fila.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},chave,RT.encode(s))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);for(const f of fios)f.envia(tp+outro,b)}).catch(()=>{});return fila},
    acorda(){for(const f of fios)f.acorda()},fecha(){fechada=true;fila.then(()=>setTimeout(()=>{for(const f of fios)f.fecha()},150))}};
  return R}
