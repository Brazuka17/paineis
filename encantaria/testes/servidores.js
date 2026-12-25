// dois servidores de mensagens locais para testar a dupla sem internet (npm i aedes ws)
const{Aedes}=require('aedes'),{WebSocketServer,createWebSocketStream}=require('ws'),http=require('http');
(async()=>{for(const p of[9001,9002]){const a=await Aedes.createBroker();const s=http.createServer();new WebSocketServer({server:s,handleProtocols:()=>'mqtt'}).on('connection',(w,r)=>a.handle(createWebSocketStream(w),r));s.listen(p,'127.0.0.1')}console.log('no ar')})();process.on('uncaughtException',e=>console.log(e.message));
