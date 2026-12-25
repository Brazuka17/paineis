// Abre uma sala de mentira neste aparelho, pelos servidores de verdade, e mede a ida e volta de cada um
const EXTRAS=[{n:'Coreflux',u:'wss://iot.coreflux.cloud:443'},{n:'Coreflux2',u:'wss://iot.coreflux.cloud/mqtt'},{n:'Eclipse2',u:'wss://mqtt.eclipseprojects.io:443/mqtt'},{n:'MQTTcool',u:'wss://broker.mqtt.cool'},{n:'Mosq443',u:'wss://test.mosquitto.org/mqtt'},{n:'EMQX443',u:'wss://broker.emqx.io/mqtt'},{n:'HiveMQ443',u:'wss://broker.hivemq.com/mqtt'},{n:'Dashboard',u:'wss://broker.mqttdashboard.com/mqtt'}];
(async()=>{const l=document.getElementById('l'),p=t=>{const e=document.createElement('li');e.textContent=t;l.append(e)},dorme=ms=>new Promise(r=>setTimeout(r,ms));let bons=0;
  for(const r of location.hash==='#mais'?EXTRAS:REDES){const cod='T'+aoAcaso(4);let volta=[],t0=0;
    const h=await rede({cod,host:true,lista:[r],ouve:m=>h.manda({eco:m.n})}),c=await rede({cod,host:false,lista:[r],ouve:m=>volta.push(Date.now()-t0)});
    for(let i=0;i<60&&!(h.prontas()&&c.prontas());i++)await dorme(200);
    if(!(h.prontas()&&c.prontas()))p(`${r.n}: não conectou (${h.fios[0].erro})`);
    else{for(let i=0;i<10;i++){t0=Date.now();const n=volta.length;c.manda({n:i,x:'x'.repeat(2500)});for(let k=0;k<100&&volta.length===n;k++)await dorme(20)}
      const m=[...volta].sort((a,b)=>a-b)[volta.length>>1];p(`${r.n}: conectou em ${c.fios[0].ms} ms, ${volta.length} de 10 respostas, ida e volta em ${m} ms`);if(volta.length>7)bons++}
    h.fecha();c.fecha()}
  // a sala inteira, com todos os servidores juntos: porta, confirmação e 60 jogadas do tamanho das de uma luta
  {const cod='T'+aoAcaso(4);let Ch=null,Cc=null,R1,R2,n=0,t0=Date.now(),lig=0;const con=(R,id)=>({id,send:m=>R.manda({k:'d',id,m}),close(){}});
    R1=await rede({cod,host:true,ouve:m=>{if(m.k==='ola'&&!Ch){Ch=canal(q=>Ch.manda({eco:q.j}),()=>{});Ch.con0=con(R1,m.id);R1.manda({k:'sim',id:m.id});Ch.liga(Ch.con0)}if(m.k==='d')Ch?.chega(Ch.con0,m.m)}});
    R2=await rede({cod,host:false,ouve:m=>{if(!Cc&&m.id==='z'){Cc=canal(()=>n++,on=>{if(on&&!lig)lig=Date.now()-t0});Cc.con0=con(R2,'z');Cc.liga(Cc.con0)}if(m.k==='d')Cc?.chega(Cc.con0,m.m)}});
    for(let i=0;i<60&&!lig;i++){if(!Cc)R2.manda({k:'ola',id:'z'});await dorme(500)}
    if(!lig)p('Sala completa: não ligou');else{const t1=Date.now();for(let i=0;i<60;i++){Cc.manda({j:i,x:'x'.repeat(2500)});await dorme(60)}for(let i=0;i<150&&n<60;i++)await dorme(100);p(`Sala completa: ligou em ${(lig/1000).toFixed(1)} s, ${n} de 60 jogadas entregues em ${((Date.now()-t1)/1000).toFixed(1)} s, ${R2.prontas()} servidores no ar`)}
    Ch?.fecha();Cc?.fecha();R1.fecha();R2.fecha()}
  document.getElementById('r').textContent=`Pronto: ${bons} de ${REDES.length} servidores funcionando.`})();
