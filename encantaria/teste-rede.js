// Abre uma sala de mentira neste aparelho, pelos servidores de verdade, e mede a ida e volta de cada um
(async()=>{const l=document.getElementById('l'),p=t=>{const e=document.createElement('li');e.textContent=t;l.append(e)},dorme=ms=>new Promise(r=>setTimeout(r,ms));let bons=0;
  for(const r of REDES){const cod='T'+aoAcaso(4);let volta=[],t0=0;
    const h=await rede({cod,host:true,lista:[r],ouve:m=>h.manda({eco:m.n})}),c=await rede({cod,host:false,lista:[r],ouve:m=>volta.push(Date.now()-t0)});
    for(let i=0;i<60&&!(h.prontas()&&c.prontas());i++)await dorme(200);
    if(!(h.prontas()&&c.prontas()))p(`${r.n}: não conectou (${h.fios[0].erro})`);
    else{for(let i=0;i<10;i++){t0=Date.now();const n=volta.length;c.manda({n:i,x:'x'.repeat(2500)});for(let k=0;k<100&&volta.length===n;k++)await dorme(20)}
      const m=[...volta].sort((a,b)=>a-b)[volta.length>>1];p(`${r.n}: conectou em ${c.fios[0].ms} ms, ${volta.length} de 10 respostas, ida e volta em ${m} ms`);if(volta.length>7)bons++}
    h.fecha();c.fecha()}
  if(window.RTCPeerConnection){const pc=new RTCPeerConnection({iceServers:[{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],iceTransportPolicy:'relay'});let n=0;pc.onicecandidate=e=>{if(e.candidate)n++};pc.createDataChannel('x');await pc.setLocalDescription(await pc.createOffer());await dorme(8000);p(`Retransmissor antigo: ${n?'responde':'não responde'} (${n})`);pc.close()}
  document.getElementById('r').textContent=`Pronto: ${bons} de ${REDES.length} servidores funcionando.`})();
