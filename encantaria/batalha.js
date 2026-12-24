// Regras da batalha. Não sabem nada de tela: tudo que aparece passa por "ui", então dá para simular sem navegador.
const rola=f=>1+Math.floor(Math.random()*f);
const rolaN=(n,f)=>{let s=0;for(let i=0;i<n;i++)s+=rola(f);return s};
const prof=lv=>2+Math.floor(lv/4);
const at=c=>BICHOS[c.id].at,tipo=l=>BICHOS[l.c.id].t;
const vidaMax=c=>Math.round((15+at(c)[3]*3+c.lv*3+(c.vi||0)*7)*(BICHOS[c.id].chefe?2.1:1));
const golpesDe=(id,lv)=>BICHOS[id].g.filter(g=>g[0]<=lv).map(g=>g[1]).slice(-4);
const novo=(id,lv)=>{const c={id,lv,xp:0,g:golpesDe(id,lv),da:0,dd:0,vi:0};
  if(BICHOS[id].chefe)c.da=c.dd=c.vi=1;else for(let n=6;n<=lv;n+=2){const o=['da','dd','vi'].filter(k=>c[k]<TREINOS[k].max);c[o[rola(o.length)-1]]++}
  c.hp=vidaMax(c);return c};
const dadoDef=c=>[0,4,6,8][c.dd||0];
const xpDe=(c,treinador)=>Math.round(c.lv*6*(BICHOS[c.id].chefe?3:treinador?1.5:1));
// Soma XP e devolve o que aconteceu: níveis, golpes aprendidos, treinos ganhos e evolução.
function ganhaXp(c,n){const ev=[];if(c.lv>=NIVEL_MAX)return ev;c.xp+=n;
  while(c.lv<NIVEL_MAX&&c.xp>=xpPara(c.lv)){c.xp-=xpPara(c.lv);const v=vidaMax(c);c.lv++;c.hp+=c.hp>0?vidaMax(c)-v:0;ev.push({t:'nivel',lv:c.lv});
    const e=BICHOS[c.id].ev;if(e&&c.lv>=e[1]){const v2=vidaMax(c),de=c.id;c.id=e[0];if(c.hp>0)c.hp+=vidaMax(c)-v2;ev.push({t:'evolui',de,para:c.id})}
    for(const[l,g]of BICHOS[c.id].g)if(l<=c.lv&&l>c.lv-1&&!c.g.includes(g))ev.push({t:'golpe',g});
    if(c.lv%2===0)ev.push({t:'treino'})}
  if(c.lv>=NIVEL_MAX)c.xp=0;return ev}
const xpPara=lv=>14+lv*lv;
const MAX_INSP=3,CUSTO_COMBO=2;

const lutador=(c,lado)=>({c,lado,cond:{},rec:{}});
const bAtq=(l,g)=>at(l.c)[0]+prof(l.c.lv)+(g?.h||0);
const bEsq=l=>at(l.c)[2]+prof(l.c.lv)-2+(l.cond.casca?4:0)-(l.cond.furia?2:0);
const bBlo=l=>at(l.c)[1]+prof(l.c.lv)+(l.cond.casca?4:0)-(l.cond.furia?2:0);
const danoFixo=l=>at(l.c)[0]+Math.floor(l.c.lv/2);
const cdRes=l=>8+prof(l.c.lv)+at(l.c)[0];
const BLO_OK=1/3,BLO_FALHA=3/4; // parte do dano que passa no bloqueio
// vantagens e desvantagens se cancelam
const sAtq=(a,b,insp)=>Math.sign((insp?1:0)+(a.cond.focado?1:0)+(b.cond.exposto?1:0)-(a.cond.enredado?1:0));
const sEsq=(l,insp)=>Math.sign((insp?1:0)-(l.cond.enredado?1:0));
const roll20=s=>{const a=rola(20),b=rola(20);return{a,b,s,v:s>0?Math.max(a,b):s<0?Math.min(a,b):a}};
// chance de tirar pelo menos n no d20 (1 sempre falha, 20 sempre passa)
const pMin=(n,s=0)=>{const p=(21-Math.max(2,Math.min(20,n)))/20;return s>0?1-(1-p)**2:s<0?p*p:p};
const dados=(l,g)=>[g.d[0]+(l.cond.furia?1:0),g.d[1]+2*(l.c.da||0)];
const mDef=l=>l.c.dd?(dadoDef(l.c)+1)/2:0;
const danoMedio=(a,b,g)=>{const[n,f]=dados(a,g);return(n*(f+1)/2+danoFixo(a))*efic(g.t,tipo(b))};
const passa=(a,b,g)=>{const e=10.5+sAtq(a,b)*3.3+bAtq(a,g);
  const esq=1-pMin(Math.ceil(e-bEsq(b)-mDef(b)),sEsq(b)),blo=BLO_FALHA-(BLO_FALHA-BLO_OK)*pMin(Math.ceil(e-bBlo(b)-mDef(b)));return Math.min(esq,blo)};
const cdEncantar=l=>Math.max(5,7+BICHOS[l.c.id].cd+Math.round(l.c.hp/vidaMax(l.c)*9)-(['queimando','enredado','exposto'].some(k=>l.cond[k])?2:0));
// melhor defesa para um ataque de total conhecido
const melhorDefesa=(b,tot,crit)=>{if(crit)return'blo';const e=1-pMin(Math.ceil(tot-bEsq(b)-mDef(b)),sEsq(b)),q=BLO_FALHA-(BLO_FALHA-BLO_OK)*pMin(Math.ceil(tot-bBlo(b)-mDef(b)));return e<=q?'esq':'blo'};

function valorGolpe(a,b,k){const g=GOLPES[k],f=a.c.hp/vidaMax(a.c);
  if(g.d){let v=passa(a,b,g)*danoMedio(a,b,g);if(v>=b.c.hp)v*=1.4;if(g.c&&!b.cond[g.c])v+=2.5;if(g.suga&&f<.7)v*=1.3;return v}
  if(g.s==='cura')return f<.5?14:0;
  return a.cond[g.s]||f<.35?0:5}
// O adversário decide no começo da rodada, e a intenção fica visível para o jogador.
function decide(a,b,esperto=1,combo){
  if(combo&&Math.random()<.8)return'combo';
  const l=a.c.g.filter(k=>!a.rec[k]).map(k=>[k,valorGolpe(a,b,k)*(1-esperto*.0-(1-esperto)*Math.random())*(.8+Math.random()*.4)]);
  return l.length?l.sort((x,y)=>y[1]-x[1])[0][0]:'mordida';
}

// op: {time, foes, selvagem, mochila, esperto, ui}. Devolve {fim:'venceu'|'perdeu'|'fugiu'|'encantou', alvo}
async function batalha(op){
  const{time,foes,ui}=op,meus=time.map(c=>lutador(c,0)),deles=foes.map(c=>lutador(c,1));
  const B={op,meus,deles,eu:meus.find(l=>l.c.hp>0),foe:deles[0],insp:[1,op.selvagem?0:1],rodada:0,plano:null,parts:new Set()};
  B.parts.add(B.eu.c);
  const inspira=async(l,m)=>{if(l.lado&&op.selvagem)return;if(B.insp[l.lado]<MAX_INSP){B.insp[l.lado]++;await ui.insp(B,l.lado,m)}};
  const gasta=async(l,n)=>{B.insp[l.lado]-=n;await ui.insp(B,l.lado)};
  const nome=l=>BICHOS[l.c.id].n+(l.lado&&op.selvagem?' selvagem':'');
  const fere=async(l,n,o)=>{l.c.hp=Math.max(0,l.c.hp-n);await ui.dano(B,l,n,o)};
  const cura=async(l,n)=>{n=Math.min(vidaMax(l.c)-l.c.hp,n);if(n>0&&l.c.hp>0){l.c.hp+=n;await ui.cura(B,l,n)}};
  const poe=async(l,c,n)=>{l.cond[c]=n;await ui.cond(B,l,c)};
  const outro=l=>l.lado?B.eu:B.foe;
  B.parceiros=l=>(l.lado?deles:meus).filter(p=>p!==l&&p.c.hp>0);
  const podeCombo=l=>B.insp[l.lado]>=CUSTO_COMBO&&B.parceiros(l).length>0;

  async function furia(b){
    if(b.c.hp>0&&BICHOS[b.c.id].chefe&&!b.cond.furia&&b.c.hp<vidaMax(b.c)/2){
      b.cond={};b.rec={};await poe(b,'furia',99);await ui.diz(`${nome(b)} entrou em fúria! Bate mais forte, mas abriu a guarda.`,B)}
  }
  // Ataque: d20 + ataque. O defensor vê o total e escolhe esquivar (tudo ou nada) ou bloquear (sempre reduz).
  async function usa(a,k,{insp,par}={}){
    const b=outro(a),cb=par&&comboDe(tipo(a),tipo(par));
    const g=cb?{n:cb.n,t:tipo(a),d:[1,8],h:2}:GOLPES[k];
    if(cb){await gasta(a,CUSTO_COMBO);await ui.combo(B,a,par,cb)}else await ui.diz(`${nome(a)} usa ${g.n}!`,B);
    if(insp)await gasta(a,1);
    if(g.r)a.rec[k]=1;
    if(!g.d){
      await ui.efeito(B,a,a,g);
      if(g.s==='cura')await cura(a,rolaN(2,8)+a.c.lv);else await poe(a,g.s,g.s==='focado'?3:2);
      return;
    }
    const r=roll20(sAtq(a,b,insp)),m=bAtq(a,g),tot=r.v+m,crit=r.v===20;
    await ui.rola(B,{l:a,r,m,tot,crit,falha:r.v===1,rot:'Ataque'});
    if(r.v===1){await ui.erra(B,a,b,g);await ui.diz(`1 natural! ${nome(a)} tropeçou e ficou exposto.`,B);await poe(a,'exposto',2);return inspira(a,'O azar inspira')}
    const soBloq=crit||!!cb;
    const df=b.lado?{m:melhorDefesa(b,tot,soBloq),insp:B.insp[1]===1&&Math.random()<.25}:await ui.defende(B,{a,b,g,tot,crit,soBloq,cb});
    if(df.insp)await gasta(b,1);
    const esq=df.m==='esq',q=roll20(esq?sEsq(b,df.insp):df.insp?1:0),dm=esq?bEsq(b):bBlo(b),ex=b.c.dd?rola(dadoDef(b.c)):0,dt=q.v+dm+ex,ok=q.v===20||(q.v!==1&&dt>=tot);
    await ui.rola(B,{l:b,r:q,m:dm,ex,exd:dadoDef(b.c),tot:dt,alvo:tot,ok,crit:q.v===20,rot:esq?'Esquiva':'Bloqueio',defesa:1});
    let passou=1;
    if(ok){passou=esq?0:BLO_OK;await inspira(b,esq?'Boa esquiva':'Bom bloqueio')}else if(!esq)passou=BLO_FALHA;
    if(crit)await inspira(a,'Crítico');
    if(!passou)await ui.erra(B,a,b,g);
    else{
      const[n,f]=dados(a,g),qd=crit?n*2:n;
      let x=efic(g.t,tipo(b)),bruto=rolaN(qd,f)+danoFixo(a),txt=`${qd}d${f}+${danoFixo(a)}`;
      if(cb){x=Math.max(x,efic(tipo(par),tipo(b)));bruto+=rolaN(...cb.d);txt+=` + ${cb.d.join('d')}`}
      const dn=Math.max(1,Math.floor(bruto*x*passou));
      await ui.efeito(B,a,b,g,crit||!!cb,par);
      await fere(b,dn,{x,crit,g,txt,bloq:!esq&&ok});
      if(g.suga||cb?.suga)await cura(a,Math.ceil(dn/2));
      await furia(b);
    }
    if(cb){
      if(b.c.hp>0)for(const c of cb.alvo||[])await poe(b,c,c==='exposto'?2:3);
      if(cb.eu)await poe(a,cb.eu,cb.eu==='focado'?3:2);
      if(cb.cura){await cura(a,rolaN(...cb.cura)+a.c.lv);await cura(par,rolaN(...cb.cura)+par.c.lv)}
    }else if(g.c&&passou&&!ok&&b.c.hp>0&&!b.cond[g.c]){
      const t=rola(20)+at(b.c)[4]+prof(b.c.lv),cd=cdRes(a);
      if(t<cd){await poe(b,g.c,g.c==='exposto'?2:3);await ui.diz(`${nome(b)} ficou ${COND[g.c].n.toLowerCase()}: ${COND[g.c].txt}.`,B)}
    }
    // 20 natural na defesa: contra-ataque imediato
    if(q.v===20&&b.c.hp>0){await ui.diz(`20 natural na defesa! ${nome(b)} contra-ataca.`,B);
      await ui.efeito(B,b,a,{t:tipo(b)});await fere(a,rola(8)+danoFixo(b),{x:1,g:{t:tipo(b)}});await furia(a)}
  }
  async function entra(l){B.eu=l;l.cond={};B.parts.add(l.c);await ui.entra(B,l)}
  // devolve o resultado se a batalha acabou
  async function quedas(){
    if(B.foe.c.hp<=0){
      await ui.cai(B,B.foe);await ui.xp?.(B,B.foe.c);
      const p=deles.find(l=>l.c.hp>0);if(!p)return'venceu';
      B.foe=p;B.plano=null;await ui.entra(B,p)}
    if(B.eu.c.hp<=0){
      await ui.cai(B,B.eu);if(!meus.some(l=>l.c.hp>0))return'perdeu';
      await entra(meus[await ui.troca(B,true)])}
    return null;
  }
  await ui.comeca(B);
  // iniciativa: d20 + agilidade, uma vez por batalha
  const ia=rola(20)+at(B.eu.c)[2],ib=rola(20)+at(B.foe.c)[2];B.primeiro=ia>=ib;await ui.inic(B,ia,ib);
  for(;;){
    B.rodada++;if(B.rodada>200)return{fim:'perdeu',B};
    if(!B.plano)B.plano=decide(B.foe,B.eu,op.esperto??1,podeCombo(B.foe));
    const a=await ui.escolhe(B);let fim=null;
    const minha=async()=>{
      if(a.t==='golpe')await usa(B.eu,a.k,{insp:a.insp});
      if(a.t==='combo')await usa(B.eu,null,{par:meus[a.i]});
      if(a.t==='enc'){
        if(a.insp)await gasta(B.eu,1);
        await ui.encanta(B);const r=roll20(a.insp?1:0),cd=cdEncantar(B.foe),m=prof(B.eu.c.lv),ok=r.v===20||(r.v!==1&&r.v+m>=cd);
        await ui.rola(B,{l:B.eu,r,m,tot:r.v+m,alvo:cd,ok,crit:r.v===20,rot:'Encanto'});
        if(ok){await ui.encantou(B);return'encantou'}
        await ui.diz(`${nome(B.foe)} balançou, mas não se deixou encantar.`,B)}
      return null};
    // trocar, item e fuga acontecem antes de qualquer golpe
    if(a.t==='troca')await entra(meus[a.i]);
    if(a.t==='item'){const l=meus[a.i];op.mochila[a.k]--;
      if(a.k==='garapa')await cura(l,rolaN(2,8)+8);
      if(a.k==='guarana'){for(const c of['queimando','enredado','exposto'])delete l.cond[c];await inspira(B.eu,'Guaraná')}
      if(a.k==='rapadura'){l.c.hp=Math.ceil(vidaMax(l.c)/2);await ui.cura(B,l,l.c.hp)}}
    if(a.t==='fuga'){const r=roll20(0),m=at(B.eu.c)[2],cd=8+at(B.foe.c)[2],ok=r.v+m>=cd;
      await ui.rola(B,{l:B.eu,r,m,tot:r.v+m,alvo:cd,ok,rot:'Fuga'});if(ok)return{fim:'fugiu',B};await ui.diz('Não deu para fugir!',B)}
    const dele=async()=>{const k=B.plano,f=B.foe;B.plano=null;
      if(k==='combo'){const ps=B.parceiros(f);if(ps.length)return usa(f,null,{par:ps[0]});return usa(f,decide(f,B.eu,1))}
      return usa(f,k,{insp:!podeCombo(f)&&B.insp[1]===3&&!!GOLPES[k].d})};
    for(const vez of B.primeiro?[0,1]:[1,0]){
      if(vez===0){fim=await minha();if(fim)return{fim,alvo:B.foe.c,B}}
      else{if(!B.plano)continue;await dele()}
      const f0=B.foe,e0=B.eu;fim=await quedas();if(fim)return{fim,B};
      if(f0!==B.foe||e0!==B.eu)break; // quem caiu perde o resto da rodada
    }
    for(const l of[B.eu,B.foe]){
      if(l.cond.queimando&&l.c.hp>0){await fere(l,rola(4)+Math.floor(l.c.lv/2),{x:1,fogo:1});await furia(l)}
      for(const k in l.rec)if(rola(6)>=5){delete l.rec[k];if(!l.lado&&l.c.hp>0)await ui.diz(`${GOLPES[k].n} recarregou!`,B)}
      for(const k in l.cond)if(--l.cond[k]<=0)delete l.cond[k];
    }
    fim=await quedas();if(fim)return{fim,B};
    await ui.atualiza(B);
  }
}
