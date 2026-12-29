/* ================= Mode table 3D : salle, tables, croupier, bots, interface ================= */
const TS={sc:{}};
const BJSEAT_BETA=[20,43.33,66.67,90,113.33,136.67,160].map(d=>d*Math.PI/180),BJR=1.25,BJC=new THREE.Vector3(0,.8,-.45);
const RSEATS=[[.55,-1.18],[1.3,-1.18],[2.2,-.42],[2.2,.42],[1.75,1.2]];
const SKIN=[0xf0c9a5,0x8d5a3b,0xe0b48f,0xc68c62,0xf2d2b6],HAIRC=[0x2a1a10,0x111111,0x8a5a2b,0x3a2414,0xc9a05a];

/* ---------- salle ---------- */
function slotScreenTex(i){return cvTex(256,192,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,['#2a0a4a','#08304a','#3a1a00','#00302a'][i%4]);g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,h);
  const sy=['7','🍒','BAR','★','7','♦'];x.font='bold 46px Georgia,serif';x.textAlign='center';x.textBaseline='middle';for(let k=0;k<3;k++){x.fillStyle='#fff8e0';x.fillRect(18+k*78,48,66,92);x.fillStyle=['#c4161c','#1f6fd1','#c99a10'][(i+k)%3];x.fillText(sy[(i*3+k)%6],51+k*78,96)}
  x.fillStyle='#ffd34d';x.font='bold 22px Inter,sans-serif';x.fillText('JACKPOT',w/2,24);x.fillText(String(10000+i*1337),w/2,170)})}
function buildRoom(sc){const s=sc.scene;s.background=new THREE.Color(0x0a0403);s.fog=new THREE.Fog(0x0d0504,5,15);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),MS({map:carpetTex(),roughness:.95}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;s.add(floor);
  const wm=MS({map:wallTex(),roughness:.85});[[0,2,-7.5,0],[-8,2,0,Math.PI/2],[8,2,0,-Math.PI/2],[0,2,7,Math.PI]].forEach(([x,y,z,r])=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(16,4),wm);w.position.set(x,y,z);w.rotation.y=r;s.add(w)});
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(16,15),MS({color:0x140806,roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.y=4;s.add(ceil);
  const dot=new THREE.MeshBasicMaterial({color:0xffe2a8});for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const d=new THREE.Mesh(new THREE.CircleGeometry(.06,12),dot);d.rotation.x=Math.PI/2;d.position.set(i*2.1,3.98,j*2);s.add(d)}
  s.add(new THREE.HemisphereLight(0xffd9a8,0x1a0806,.55));
  sc.slots=[];const body=MS({color:0x1a1a22,metalness:.6,roughness:.35}),chrome=MS({color:0xcfcfd6,metalness:1,roughness:.15});
  const row=(x0,z,dir,n,rotY)=>{for(let i=0;i<n;i++){const g=new THREE.Group(),k=sc.slots.length;const b=new THREE.Mesh(new THREE.BoxGeometry(.7,1.55,.6),body);b.position.y=.78;g.add(b);
      const tr=new THREE.Mesh(new THREE.BoxGeometry(.72,.06,.62),chrome);tr.position.y=1.56;g.add(tr);
      const scM=new THREE.MeshStandardMaterial({map:slotScreenTex(k),emissive:0xffffff,emissiveMap:null,emissiveIntensity:.9,roughness:.3});scM.emissiveMap=scM.map;
      const scr=new THREE.Mesh(new THREE.PlaneGeometry(.56,.42),scM);scr.position.set(0,1.15,.302);g.add(scr);
      const topM=new THREE.MeshStandardMaterial({color:0x000000,emissive:new THREE.Color().setHSL(k*.13%1,.9,.55),emissiveIntensity:2});const tl=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.2,16),topM);tl.position.y=1.72;g.add(tl);
      const pan=new THREE.Mesh(new THREE.BoxGeometry(.66,.05,.25),chrome);pan.position.set(0,.82,.38);pan.rotation.x=.3;g.add(pan);
      g.position.set(x0+dir[0]*i*.85,0,z+dir[1]*i*.85);g.rotation.y=rotY;s.add(g);sc.slots.push({scM,topM,k})}};
  row(-5.6,-6.9,[1,0],14,0);row(-7.4,-5.2,[0,1],9,Math.PI/2);row(7.4,-5.2,[0,1],9,-Math.PI/2);
  [[-4.6,-3.8,0xffb070],[4.6,-3.8,0xff9050],[0,-6,0xffd0a0],[-5.5,2.5,0xff8a6a],[5.5,2.5,0xa0b0ff]].forEach(([x,z,c])=>{const p=new THREE.PointLight(c,9,8,2);p.position.set(x,2.6,z);s.add(p)});
  /* tables du fond */
  const felt=MS({color:0x0f5a3a,roughness:.9}),wood=MS({map:woodTex('#4a220d',2),roughness:.5});
  [[-4.2,-3.4],[4.4,-3.2],[-4.8,3.4]].forEach(([x,z],i)=>{const t=new THREE.Group();const top=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.1,40),wood);top.scale.z=.6;top.position.y=.76;t.add(top);
    const f=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.02,40),felt);f.scale.z=.6;f.position.y=.82;t.add(f);const lg=new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,.72,16),wood);lg.position.y=.36;t.add(lg);
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,.25,24,1,true),new THREE.MeshStandardMaterial({color:0x0c3a24,emissive:0xffc070,emissiveIntensity:.25,side:THREE.DoubleSide}));lamp.position.y=2.3;t.add(lamp);
    const pl=new THREE.PointLight(0xffd59a,6,4,2);pl.position.y=2;t.add(pl);t.position.set(x,0,z);s.add(t);
    T3.build=sc.extra;for(let k=0;k<2;k++){const p=makePerson({seated:true,shirt:[0x334455,0x553322,0x224433,0x442244][(i+k)%4],skin:SKIN[(i+k*2)%5],hair:HAIRC[(i*2+k)%5],female:(i+k)%2===0});
      const a=k*1.6+i;p.g.position.set(x+Math.cos(a)*1.25,0,z+Math.sin(a)*.85);p.g.rotation.y=Math.atan2(x-p.g.position.x,z-p.g.position.z);s.add(p.g)}});
  sc.extra.forEach(p=>p.setPose('idle'))}
function tableLamp(sc,x,z,w){const s=sc.scene,g=new THREE.Group();
  const shade=new THREE.Mesh(new THREE.CylinderGeometry(w*.3,w*.55,.32,40,1,true),new THREE.MeshStandardMaterial({color:0x0b3d26,roughness:.5,side:THREE.DoubleSide,emissive:0x3a2a10,emissiveIntensity:.25}));shade.scale.z=.55;g.add(shade);
  const trim=new THREE.Mesh(new THREE.TorusGeometry(w*.55,.012,8,48),MS({color:0xd9b45a,metalness:1,roughness:.25}));trim.rotation.x=Math.PI/2;trim.scale.y=.55;trim.position.y=-.16;g.add(trim);
  const glow=new THREE.Mesh(new THREE.CircleGeometry(w*.53,40),new THREE.MeshBasicMaterial({color:0xfff0cc}));glow.rotation.x=Math.PI/2;glow.scale.y=.55;glow.position.y=-.14;g.add(glow);
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,1.2,6),MS({color:0x222222}));rod.position.y=.75;g.add(rod);g.position.set(x,2.25,z);s.add(g);
  const sp=new THREE.SpotLight(0xffe7c2,17,7,.95,.6,1.6);sp.position.set(x,2.05,z);sp.target.position.set(x,.8,z);sp.castShadow=true;sp.shadow.mapSize.set(1536,1536);sp.shadow.bias=-.0004;sp.shadow.radius=3;s.add(sp);s.add(sp.target);
  const fill=new THREE.PointLight(0xffd8a0,1.6,5,2);fill.position.set(x,1.7,z+1.6);s.add(fill)}

/* ---------- tapis de roulette ---------- */
const RFW=2.4,RFH=1.2,RFX=.32;
function rouletteFelt(){const W=2048,H=1024,cells=[];const add=(k,x0,y0,x1,y1)=>cells.push({k,x0,y0,x1,y1});
  add('0',120,130,260,610);for(let n=1;n<=36;n++){const col=Math.ceil(n/3)-1,row=n%3===0?0:n%3===2?1:2;add(String(n),260+col*120,130+row*160,380+col*120,290+row*160)}
  ['c3','c2','c1'].forEach((k,i)=>add(k,1700,130+i*160,1840,290+i*160));['d1','d2','d3'].forEach((k,i)=>add(k,260+i*480,610,740+i*480,750));
  ['manque','pair','rouge','noir','impair','passe'].forEach((k,i)=>add(k,260+i*240,750,500+i*240,890));
  const tex=cvTex(W,H,(x)=>{x.fillStyle='#0d5e3b';x.fillRect(0,0,W,H);const d=x.getImageData(0,0,W,H);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*10;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0);
    const rg=x.createRadialGradient(W/2,H/2,100,W/2,H/2,W*.6);rg.addColorStop(0,'rgba(255,255,255,.05)');rg.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=rg;x.fillRect(0,0,W,H);
    x.textAlign='center';x.textBaseline='middle';
    for(const c of cells){const n=+c.k,isN=/^\d+$/.test(c.k);x.lineWidth=5;x.strokeStyle='#f2ead2';
      if(isN&&n>0){x.fillStyle=REDS.has(n)?'#9a0c15':'#121214';x.fillRect(c.x0+10,c.y0+10,c.x1-c.x0-20,c.y1-c.y0-20)}
      if(c.k==='0'){x.fillStyle='#10824b';x.beginPath();x.moveTo(c.x1,c.y0);x.lineTo(c.x0+40,c.y0);x.lineTo(c.x0,(c.y0+c.y1)/2);x.lineTo(c.x0+40,c.y1);x.lineTo(c.x1,c.y1);x.closePath();x.fill();x.stroke()}
      else x.strokeRect(c.x0,c.y0,c.x1-c.x0,c.y1-c.y0);
      x.fillStyle='#f6efd8';const cx=(c.x0+c.x1)/2,cy=(c.y0+c.y1)/2;
      if(isN){x.save();x.translate(cx,cy);x.rotate(-Math.PI/2);x.font='bold 64px Georgia,serif';x.fillText(c.k,0,4);x.restore()}
      else if(c.k==='rouge'||c.k==='noir'){x.fillStyle=c.k==='rouge'?'#c4161c':'#111';x.beginPath();x.moveTo(cx-80,cy);x.lineTo(cx,cy-44);x.lineTo(cx+80,cy);x.lineTo(cx,cy+44);x.closePath();x.fill();x.strokeStyle='#f2ead2';x.lineWidth=3;x.stroke()}
      else{x.font='bold 46px Inter,sans-serif';x.fillText({c1:'2:1',c2:'2:1',c3:'2:1',d1:'1re 12',d2:'2e 12',d3:'3e 12',manque:'1 à 18',pair:'PAIR',impair:'IMPAIR',passe:'19 à 36'}[c.k],cx,cy+3)}}
    x.fillStyle='rgba(232,197,94,.85)';x.font='italic 600 58px Georgia,serif';x.fillText('Roulette anglaise',1000,990-30);x.font='34px Inter,sans-serif';x.fillStyle='rgba(242,234,210,.6)';x.fillText('Mise minimale 1 · maximale 1 000 par case',1000,60)});
  return{tex,cells,W,H}}
const fPx2W=(px,py,F)=>new THREE.Vector3(RFX+(px/F.W-.5)*RFW,.804,(py/F.H-.5)*RFH);
function betPosR(k,F){const d=betDef(k),cell=F.cells.find(c=>c.k===k);if(cell)return fPx2W((cell.x0+cell.x1)/2,(cell.y0+cell.y1)/2,F);
  const ps=d.nums.map(n=>F.cells.find(c=>c.k===String(n))).filter(Boolean);if(!ps.length)return fPx2W(1000,500,F);
  return fPx2W(ps.reduce((a,c)=>a+(c.x0+c.x1)/2,0)/ps.length,ps.reduce((a,c)=>a+(c.y0+c.y1)/2,0)/ps.length,F)}

/* ---------- construction des scènes ---------- */
function newScene(g){const sc={g,scene:new THREE.Scene(),people:[],extra:[],chips:new Map(),bots:[],cards:new Map(),busy:0,stacks:new Map()};sc.scene.environment=envMap(TS.r);return sc}
function buildRouletteScene(){const sc=newScene('r'),s=sc.scene;buildRoom(sc);T3.build=sc.people;
  const wood=MS({map:woodTex('#4a220d',4),roughness:.42}),leather=MS({color:0x2a120a,roughness:.55,metalness:.05});
  const slab=new THREE.Mesh(new THREE.BoxGeometry(3.9,.1,1.55),wood);slab.position.set(-.18,.75,0);slab.castShadow=slab.receiveShadow=true;s.add(slab);
  const base=new THREE.Mesh(new THREE.BoxGeometry(3.6,.7,1.2),MS({color:0x1c0c06,roughness:.6}));base.position.set(-.18,.35,0);s.add(base);
  const F=rouletteFelt();sc.F=F;const felt=new THREE.Mesh(new THREE.PlaneGeometry(RFW,RFH),MS({map:F.tex,roughness:.92}));felt.rotation.x=-Math.PI/2;felt.position.set(RFX,.802,0);felt.receiveShadow=true;s.add(felt);sc.felt=felt;
  const f2=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.4),MS({color:0x0c5435,roughness:.92}));f2.rotation.x=-Math.PI/2;f2.position.set(-1.45,.801,0);f2.receiveShadow=true;s.add(f2);
  for(const [x,z,l,r] of [[-.18,.8,3.95,0],[-.18,-.8,3.95,0],[1.82,0,1.6,Math.PI/2],[-2.15,0,1.6,Math.PI/2]]){const c=new THREE.Mesh(new THREE.CapsuleGeometry(.055,l,6,14),leather);c.rotation.z=Math.PI/2;c.rotation.y=r;c.position.set(x,.83,z);c.castShadow=true;s.add(c)}
  const hous=new THREE.Mesh(new THREE.CylinderGeometry(.52,.55,.06,48),wood);hous.position.set(-1.45,.83,0);s.add(hous);
  const w=makeWheel();w.G.scale.setScalar(.34);w.G.position.set(-1.45,.86,0);w.G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});s.add(w.G);T3.wheels.push(w);sc.wheel=w;
  const dol=new THREE.Group();const dg=new THREE.Mesh(new THREE.CylinderGeometry(.018,.024,.05,20),MS({color:0xd9b45a,metalness:1,roughness:.2}));dg.position.y=.025;dol.add(dg);
  const dt=new THREE.Mesh(new THREE.SphereGeometry(.022,16,12),new THREE.MeshPhysicalMaterial({color:0xffffff,transmission:.6,roughness:.05,thickness:.02}));dt.position.y=.06;dol.add(dt);dol.visible=false;s.add(dol);sc.dolly=dol;
  for(const [x,z,c] of [[-1.05,-.62,'#c0392b'],[-.98,-.62,'#1f6fd1'],[-.91,-.62,'#1d8a4e'],[-.84,-.62,'#1b1b1b']])decorStack(x,z,c,9,(()=>{const g=new THREE.Group();g.position.y=.802;s.add(g);return g})());
  tableLamp(sc,0,0,2.6);
  const cr=makePerson({vest:0x111111,shirt:0xffffff,skin:0xe8c2a0,hair:0x222222,bow:0x8a0f1a});cr.g.position.set(-.92,0,-1.02);s.add(cr.g);sc.dealer=cr;cr.base='rest';cr.setPose('rest');cr.lookAt(0,1.2);
  sc.seat={pos:new THREE.Vector3(.15,1.55,1.8),tgt:new THREE.Vector3(.02,.9,-.35)};sc.cams={seat:sc.seat,over:{pos:new THREE.Vector3(.2,3.1,2.2),tgt:new THREE.Vector3(-.1,.7,0)},wheel:{pos:new THREE.Vector3(-1.45,1.62,.62),tgt:new THREE.Vector3(-1.45,.84,-.03)}};sc.seatP={pos:new THREE.Vector3(.32,2,2.32),tgt:new THREE.Vector3(.32,.72,-.2)};
  return sc}
function bjFeltTex(R){return cvTex(2048,2048,(x,W)=>{x.fillStyle='#0d5e3b';x.fillRect(0,0,W,W);const c=W/2,S=W/2;
    const rg=x.createRadialGradient(c,c,100,c,c,S);rg.addColorStop(0,'rgba(255,255,255,.06)');rg.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=rg;x.fillRect(0,0,W,W);
    const arcText=(t,r,font,col,a0,a1)=>{x.save();x.font=font;x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';const n=t.length;for(let i=0;i<n;i++){const a=lerp(a0,a1,(i+.5)/n);x.save();x.translate(c+Math.cos(a)*r,c+Math.sin(a)*r);x.rotate(a-Math.PI/2);x.fillText(t[i],0,0);x.restore()}x.restore()};
    x.strokeStyle='rgba(232,197,94,.8)';x.lineWidth=5;x.beginPath();x.arc(c,c,S*.46,0,Math.PI);x.stroke();x.beginPath();x.arc(c,c,S*.36,0,Math.PI);x.stroke();
    arcText(`LE BLACKJACK PAIE ${R.bjPay===1.5?'3 POUR 2':R.bjPay===1.2?'6 POUR 5':'1 POUR 1'}`,S*.41,'bold 56px Georgia,serif','#e8c55e',Math.PI*.85,Math.PI*.15);
    arcText('ASSURANCE PAIE 2 POUR 1',S*.555,'600 42px Inter,sans-serif','rgba(242,234,210,.75)',Math.PI*.72,Math.PI*.28);
    arcText(R.h17?'Le croupier tire sur 17 souple':'Le croupier reste sur tous les 17',S*.3,'italic 40px Georgia,serif','rgba(242,234,210,.7)',Math.PI*.78,Math.PI*.22);
    BJSEAT_BETA.forEach((b,k)=>{const px=c+Math.cos(b)*S*.84,py=c+Math.sin(b)*S*.84;x.strokeStyle=k===3?'#e8c55e':'rgba(242,234,210,.85)';x.lineWidth=7;x.beginPath();x.arc(px,py,70,0,TAU);x.stroke()});
    x.fillStyle='rgba(232,197,94,.9)';x.font='italic 600 64px Georgia,serif';x.textAlign='center';x.fillText('Casino Lab',c,c+120)})}
const bjFeltK=R=>R.h17+'|'+R.bjPay;
function buildBJScene(){const sc=newScene('b'),s=sc.scene;buildRoom(sc);T3.build=sc.people;
  const wood=MS({map:woodTex('#4a220d',6),roughness:.42}),leather=MS({color:0x2a120a,roughness:.55});
  const top=new THREE.Mesh(new THREE.CylinderGeometry(BJR+.12,BJR+.12,.1,64,1,false,Math.PI/2,Math.PI),wood);top.position.set(0,.75,-.45);top.castShadow=top.receiveShadow=true;s.add(top);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(BJR-.15,BJR-.25,.7,48,1,false,Math.PI/2,Math.PI),MS({color:0x1c0c06,roughness:.6}));base.position.set(0,.35,-.45);s.add(base);
  const back=new THREE.Mesh(new THREE.BoxGeometry(2*BJR+.24,.1,.35),wood);back.position.set(0,.75,-.62);back.receiveShadow=true;s.add(back);
  const tex=bjFeltTex(BJ.rules);sc.feltK=bjFeltK(BJ.rules);
  const felt=new THREE.Mesh(new THREE.CircleGeometry(BJR,96,Math.PI,Math.PI),MS({map:tex,roughness:.92}));sc.felt=felt;felt.rotation.x=-Math.PI/2;felt.position.set(0,.802,-.45);felt.receiveShadow=true;s.add(felt);
  const rail=new THREE.Mesh(new THREE.TorusGeometry(BJR+.06,.06,14,80,Math.PI),leather);rail.rotation.x=Math.PI/2;rail.position.set(0,.83,-.45);rail.castShadow=true;s.add(rail);
  const shoe=new THREE.Group(),sm=MS({color:0x3a0c10,roughness:.4}),gm=MS({color:0xd9b45a,metalness:1,roughness:.25});const sb=new THREE.Mesh(new THREE.BoxGeometry(.14,.1,.26),sm);sb.position.y=.05;shoe.add(sb);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(.09,.06,.2),MS({map:cardBackTex()}));deck.position.set(0,.08,-.02);deck.rotation.x=-.25;shoe.add(deck);const lip=new THREE.Mesh(new THREE.BoxGeometry(.145,.012,.03),gm);lip.position.set(0,.02,.13);shoe.add(lip);
  shoe.position.set(.72,.8,-.62);shoe.rotation.y=-.5;s.add(shoe);sc.shoePos=new THREE.Vector3(.68,.86,-.5);
  const disc=new THREE.Mesh(new THREE.BoxGeometry(.13,.08,.16),sm);disc.position.set(-.72,.84,-.6);s.add(disc);sc.discPos=new THREE.Vector3(-.72,.9,-.6);
  const tray=new THREE.Mesh(new THREE.BoxGeometry(.6,.03,.14),MS({color:0x111111,roughness:.3,metalness:.4}));tray.position.set(0,.81,-.66);s.add(tray);sc.trayPos=new THREE.Vector3(0,.83,-.64);
  ['#e6e6e6','#c0392b','#1f6fd1','#1d8a4e','#1b1b1b','#7d3cbf'].forEach((col,i)=>{const g=new THREE.Group();g.position.set(-.25+i*.1,.825,-.66);s.add(g);for(let k=0;k<3;k++)decorStack((k-1)*.03,0,col,8+((i+k)%3)*2,g)});
  tableLamp(sc,0,-.15,2.6);
  const cr=makePerson({vest:0x111111,shirt:0xffffff,skin:0xc68c62,hair:0x111111,bow:0x8a0f1a,female:true});cr.g.position.set(0,0,-1.0);s.add(cr.g);sc.dealer=cr;cr.base='rest';cr.setPose('rest');
  sc.seat={pos:new THREE.Vector3(0,2.02,2.62),tgt:new THREE.Vector3(0,.82,-.3)};sc.cams={seat:sc.seat,over:{pos:new THREE.Vector3(0,3.2,1.5),tgt:new THREE.Vector3(0,.7,-.3)},deal:{pos:new THREE.Vector3(0,1.75,.75),tgt:new THREE.Vector3(0,.8,-.3)}};
  return sc}
/* bots assis */
function syncBots(sc){const T=BT[sc.g],sig=T.on?T.bots.map(b=>b.name+b.prof).join(','):'';if(sc.botSig===sig)return;sc.botSig=sig;
  for(const o of sc.bots){sc.scene.remove(o.P.g);const i=sc.people.indexOf(o.P);if(i>=0)sc.people.splice(i,1);o.lab.remove()}sc.bots=[];if(!T.on)return;
  T3.build=sc.people;T.bots.forEach((b,i)=>{const P=makePerson({seated:true,shirt:new THREE.Color(b.col).getHex(),skin:SKIN[i],hair:HAIRC[i],female:!!b.f,pants:0x1c1c24});
    let x,z,ry;if(sc.g==='r'){[x,z]=RSEATS[i];const tx=clamp(x,-.9,1.3);ry=Math.atan2(tx-x,0-z)}else{const be=BJSEAT_BETA[BJSEAT[i]],r=BJR+.42;x=BJC.x+Math.cos(be)*r;z=BJC.z+Math.sin(be)*r;ry=Math.atan2(BJC.x-x,BJC.z-z)}
    P.g.position.set(x,0,z);P.g.rotation.y=ry;sc.scene.add(P.g);
    const lab=document.createElement('div');lab.className='t3lab';lab.innerHTML=`<div class="t3bub" hidden></div><div class="t3nm"><span class="bav" style="background:${b.col}">${esc(b.name[0])}</span><b>${esc(b.name)}</b> <span class="t3st"></span></div>`;$('#t3labs').appendChild(lab);
    sc.bots.push({b,P,lab,bubT:0})})}
function botBubble(o,t,sec=7){const el=o.lab.querySelector('.t3bub');if(!t){el.hidden=true;return}el.textContent=t.length>170?t.slice(0,167)+'…':t;el.hidden=false;o.bubT=T3.t+sec}

/* ---------- overlay ---------- */
function t3Open(g){if(!HAS3D){alert('Votre navigateur ne permet pas l’affichage 3D (WebGL).');return}
  try{if(!TS.r){const cv=$('#t3cv');TS.r=new THREE.WebGLRenderer({canvas:cv,antialias:true});TS.r.setPixelRatio(Math.min(devicePixelRatio,1.75));TS.r.toneMapping=THREE.ACESFilmicToneMapping;TS.r.toneMappingExposure=1;TS.r.shadowMap.enabled=true;TS.r.shadowMap.type=THREE.PCFSoftShadowMap;
      TS.cam=new THREE.PerspectiveCamera(52,1,.05,60);addEventListener('resize',t3Resize);t3Input()}
    if(!TS.sc[g])TS.sc[g]=g==='r'?buildRouletteScene():buildBJScene()}catch(e){console.error(e);alert('Impossible de créer la scène 3D : '+e.message);return}
  T3.on=true;T3.g=g;TS.cur=TS.sc[g];$('#t3d').hidden=false;document.body.classList.add('t3open');$('#t3title').textContent=g==='r'?'Roulette anglaise':'Blackjack';
  T3.cam='seat';TS.yaw=0;TS.pitch=0;t3Resize();const c=TS.cur.cams.seat;TS.cpos=c.pos.clone();TS.ctgt=c.tgt.clone();t3Hud();syncBots(TS.cur);
  $('#t3cartep').hidden=!(g==='b'&&store.get('t3carte',false));TS.carteK='';$$('.t3lab').forEach(l=>l.hidden=true);TS.cur.bots.forEach(o=>o.lab.hidden=false);
  sfx.init();sfx.ambience(true);t3Btns();
  if(g==='r'){t3SyncR();t3Sub('Faites vos jeux');sfx.say('Faites vos jeux');TS.cur.dealer.setPose('rest')}else{t3SyncBJ(true)}}
function t3Close(){T3.on=false;$('#t3d').hidden=true;document.body.classList.remove('t3open');sfx.ambience(false);try{speechSynthesis.cancel()}catch(e){}if(T3.g==='r')rRender();else bjRender()}
function t3Resize(){if(!TS.r)return;const w=innerWidth,h=innerHeight;TS.r.setSize(w,h,false);TS.cam.aspect=w/h;const port=w<h,sc=TS.cur;TS.cam.fov=port?(T3.g==="r"?80:68):52;if(sc&&sc.seatP){if(!sc.seatL)sc.seatL={pos:sc.seat.pos.clone(),tgt:sc.seat.tgt.clone()};const S=port?sc.seatP:sc.seatL;sc.seat.pos.copy(S.pos);sc.seat.tgt.copy(S.tgt)}if(w<h)TS.cam.setViewOffset(w,h,0,h*(T3.g==="r"?.06:.13),w,h);else TS.cam.clearViewOffset();TS.cam.updateProjectionMatrix()}
function t3Sub(t,sec=3.2){const el=$('#t3sub');el.innerHTML=t;el.classList.add('on');clearTimeout(TS.subT);TS.subT=setTimeout(()=>el.classList.remove('on'),sec*1000)}
function t3Btns(){$('#t3snd').textContent=T3.snd?'Son : oui':'Son : non';$('#t3voice').textContent=T3.voice?'Voix : oui':'Voix : non';$('#t3cam').textContent={seat:'Vue : ma place',over:'Vue : d’ensemble',wheel:'Vue : cylindre',deal:'Vue : rapprochée'}[T3.cam];
  $('#t3auto').textContent=T3.autoCam?'Caméra auto : oui':'Caméra auto : non';$('#t3auto').hidden=T3.g!=='r';$('#t3carte').hidden=T3.g!=='b';$('#t3carte').classList.toggle('pri',!$('#t3cartep').hidden);if(T3.g!=='b')$('#t3cartep').hidden=true;$('#t3bots').textContent=BT[T3.g].on?'Bots : à table':'Inviter des bots'}
function t3SetCam(k){T3.cam=k;TS.yaw=0;TS.pitch=0;t3Btns()}
function t3Input(){const cv=$('#t3cv');let down=null;
  cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,yaw:TS.yaw,pitch:TS.pitch,m:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down.m=Math.max(down.m,Math.hypot(dx,dy));if(down.m>6){TS.yaw=clamp(down.yaw-dx*.004,-.9,.9);TS.pitch=clamp(down.pitch-dy*.003,-.35,.35)}});
  cv.addEventListener('pointerup',e=>{const d=down;down=null;if(d&&d.m<7)t3Tap(e)});
  cv.addEventListener('wheel',e=>{e.preventDefault();TS.zoom=clamp((TS.zoom||0)+e.deltaY*.0012,-.5,.6)},{passive:false});
  $('#t3x').onclick=t3Close;$('#t3snd').onclick=()=>{T3.snd=!T3.snd;store.set('t3snd',T3.snd);sfx.ambience(false);if(T3.snd)sfx.ambience(true);t3Btns()};
  $('#t3carte').onclick=()=>{const p=$('#t3cartep');p.hidden=!p.hidden;TS.carteK='';store.set('t3carte',!p.hidden);t3Btns();t3HudBJ()};$('#t3voice').onclick=()=>{T3.voice=!T3.voice;store.set('t3voice',T3.voice);t3Btns()};$('#t3auto').onclick=()=>{T3.autoCam=!T3.autoCam;store.set('t3auto',T3.autoCam);t3Btns()};
  $('#t3cam').onclick=()=>{const L=Object.keys(TS.cur.cams);t3SetCam(L[(L.indexOf(T3.cam)+1)%L.length])};
  $('#t3bots').onclick=()=>{const g=T3.g;if(!BT[g].on){btRead(g);btStart(g)}else{$('#t3botcfg').hidden=!$('#t3botcfg').hidden;return}syncBots(TS.cur);TS.cur.bots.forEach(o=>o.lab.hidden=false);t3Btns();g==='r'?t3SyncR():t3SyncBJ()};
  addEventListener('keydown',e=>{if(!T3.on)return;if(e.key==='Escape')t3Close();if(T3.g==='b'){const m={t:'bHit',r:'bStand',d:'bDbl',s:'bSplit',a:'bSurr'}[e.key.toLowerCase()];if(m){e.stopPropagation();t3Act(m)}}},true)}
function t3Tap(e){if(T3.g!=='r'||R0.spinning)return;const sc=TS.cur,r=new THREE.Raycaster(),m=new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);r.setFromCamera(m,TS.cam);
  const h=r.intersectObject(sc.felt)[0];if(!h||!h.uv)return;const px=h.uv.x*sc.F.W,py=(1-h.uv.y)*sc.F.H,c=sc.F.cells.find(c=>px>=c.x0&&px<=c.x1&&py>=c.y0&&py<=c.y1);
  if(!c)return;if(rAdd([{k:c.k,amt:R0.chip}]))sfx.chip();else t3Msg($('#rHint').textContent)}
function t3Msg(t){$('#t3msg').innerHTML=t}

/* ---------- caméra et boucle ---------- */
function camUpdate(dt){const sc=TS.cur,c=sc.cams[T3.cam]||sc.cams.seat,k=1-Math.exp(-dt*2.2);TS.cpos.lerp(c.pos,k);TS.ctgt.lerp(c.tgt,k);
  const d=new THREE.Vector3().subVectors(TS.ctgt,TS.cpos),zf=1+(TS.zoom||0)*(T3.cam==='seat'?.8:1);const p=TS.cpos.clone().addScaledVector(d,1-zf).add(new THREE.Vector3(0,Math.sin(T3.t*.9)*.004,0));
  TS.cam.position.copy(p);const dir=d.clone();dir.applyAxisAngle(new THREE.Vector3(0,1,0),TS.yaw);const right=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(0,1,0)).normalize();dir.applyAxisAngle(right,TS.pitch);TS.cam.lookAt(p.clone().add(dir))}
const _v=new THREE.Vector3();
function labelsUpdate(){const sc=TS.cur,W=innerWidth,H=innerHeight,pl=[];for(const o of sc.bots){o.P.head.getWorldPosition(_v);_v.y+=.22;_v.project(TS.cam);const vis=_v.z<1&&Math.abs(_v.x)<1.6&&_v.y>-1.2;if(vis){_v.x=clamp(_v.x,-.9,.9);_v.y=Math.min(_v.y,.8)}
    o.lab.style.display=vis?'':'none';if(vis)pl.push({o,x:(_v.x*.5+.5)*W,y:(-_v.y*.5+.5)*H,w:o.lab.offsetWidth||120,h:o.lab.offsetHeight||30});
    o.lab.querySelector('.t3st').textContent=fm(o.b.stack);if(o.bubT&&T3.t>o.bubT){o.bubT=0;botBubble(o,'')}}
  /* évite que les étiquettes et bulles se chevauchent */
  for(const L of pl)L.x=clamp(L.x,L.w/2+6,W-L.w/2-6);pl.sort((a,b)=>b.y-a.y);const done=[];for(const L of pl){let moved=true,n=0;while(moved&&n++<6){moved=false;for(const D of done)if(Math.abs(L.x-D.x)<(L.w+D.w)/2+4&&L.y>D.y-D.h-4&&L.y-L.h<D.y+4){L.y=D.y-D.h-6;moved=true}}
    L.y=Math.max(L.y,L.h+8);L.x=clamp(L.x,L.w/2+6,W-L.w/2-6);done.push(L);L.o.lab.style.transform=`translate(${L.x}px,${L.y}px) translate(-50%,-100%)`}
  for(const L of sc.hlabs||[]){_v.copy(L.p).project(TS.cam);L.el.style.transform=`translate(${(_v.x*.5+.5)*W}px,${(-_v.y*.5+.5)*H}px) translate(-50%,-50%)`}}
function ambUpdate(){const sc=TS.cur;if(!sc.slots)return;if(Math.random()<.05){const s=sc.slots[Math.floor(Math.random()*sc.slots.length)];s.scM.emissiveIntensity=rnd(.5,1.3);s.topM.emissive.setHSL(Math.random(),.9,.55)}
  for(const s of sc.slots)s.topM.emissiveIntensity=1.6+Math.sin(T3.t*3+s.k)*.8}
let t3Last=0,t3HudT=0;
function t3Loop(now){requestAnimationFrame(t3Loop);const dt=Math.min(.1,(now-(t3Last||now))/1000);t3Last=now;T3.t=now/1000;runTweens();
  for(const w of T3.wheels)w.update(dt);
  if(T3.on&&TS.cur){const sc=TS.cur;for(const p of sc.people)p.update(dt);for(const p of sc.extra)p.update(dt);camUpdate(dt);ambUpdate();TS.r.render(sc.scene,TS.cam);labelsUpdate();
    if(now-t3HudT>120){t3HudT=now;if(T3.g==='b')t3HudBJ()}}
  else if(WV.r&&WV.cv.offsetParent){WV.r.render(WV.s,WV.cam)}}

/* ---------- roulette : jetons, lancer, résultat ---------- */
function stackAt(sc,key,pos,amt,col){let st=sc.stacks.get(key);if(st&&st.userData.amt===amt&&st.userData.col===col)return st;if(st)sc.scene.remove(st);
  st=chipStack(amt,col);st.userData.col=col;st.position.copy(pos);sc.scene.add(st);sc.stacks.set(key,st);return st}
function ownerOff(i){if(!i)return new THREE.Vector3(0,0,0);const a=i*1.9;return new THREE.Vector3(Math.cos(a)*.022,0,Math.sin(a)*.018)}
function t3SyncR(){if(!(T3.on&&T3.g==='r'))return;const sc=TS.cur;if(!sc)return;syncBots(sc);if(sc.settling)return;const want=new Map();
  for(const [k,amt] of R0.bets)want.set('p|'+k,{k,amt,col:null,o:0});
  sc.bots.forEach((o,i)=>{if(o.b.shown)for(const x of o.b.bets)want.set(i+'|'+x.k,{k:x.k,amt:x.amt,col:o.b.col,o:i+1})});
  for(const [key,st] of sc.stacks)if(!want.has(key)){sc.scene.remove(st);sc.stacks.delete(key)}
  for(const [key,w] of want)stackAt(sc,key,betPosR(w.k,sc.F).add(ownerOff(w.o)),w.amt,w.col);
  $('#t3tot').textContent=fm(rTotal());$('#t3spin').disabled=R0.spinning;if(!R0.spinning)t3Msg(R0.bets.size?`Votre mise : ${fm(rTotal())}. Touchez « Lancer la bille » ou continuez à miser.`:'Touchez une case du tapis pour y poser le jeton choisi.')}
function t3Spin(n,dur){const sc=TS.sc.r;if(!(T3.on&&T3.g==='r'&&sc))return;sc.dolly.visible=false;
  sc.dealer.lookAt(-1.45,0);sc.dealer.setPose('reach',1.1);
  if(T3.autoCam)tween(.01,()=>{},()=>t3SetCam('wheel'),1.1);
  const T=BT.r;if(btLive('r')){sc.bots.forEach((o,i)=>{o.b.shown=false;if(!o.b.bets.length&&!o.b.th)return;tween(.01,()=>{},()=>{o.b.shown=true;if(o.b.bets.length){o.P.setPose('reach',.8);sfx.chip()}botBubble(o,o.b.th);t3SyncR()},.4+i*.55)})}
  tween(.01,()=>{},()=>{t3Sub('Les jeux sont faits… <b>Rien ne va plus</b>');sfx.say('Rien ne va plus')},dur/1000*.5);
  t3Msg('La bille tourne…');$('#t3spin').disabled=true}
function t3AfterR(n,bets){const sc=TS.sc.r;if(!(T3.on&&T3.g==='r'&&sc))return;const P=$('#rPartage').checked,col=n===0?'zéro':REDS.has(n)?'rouge':'noir';
  const words=n===0?'Zéro':`${n}, ${col}, ${n%2?'impair':'pair'} et ${n<=18?'manque':'passe'}`;t3Sub(`<b>${words}</b>`,4);sfx.say(words);
  sc.dolly.position.copy(betPosR(String(n),sc.F));sc.dolly.position.y=.804;sc.dolly.visible=true;
  const dealerP=new THREE.Vector3(-.9,.85,-.55);sc.settling=true;
  /* jetons : perdants vers le croupier, gagnants payés puis rendus */
  const seatOf=key=>{const o=key.split('|')[0];if(o==='p')return new THREE.Vector3(.05,.82,.95);const b=sc.bots[+o];if(!b)return dealerP;const p=new THREE.Vector3();b.P.g.getWorldPosition(p);return p.setY(.85)};
  let i=0;for(const [key,st] of sc.stacks){const k=key.slice(key.indexOf('|')+1),d=betDef(k),win=!!d.m[n],half=!win&&n===0&&P&&d.simple,amt=st.userData.amt;i++;
    const from=st.position.clone();
    if(win){const pay=chipStack(amt*d.pay,st.userData.col);pay.position.copy(dealerP);sc.scene.add(pay);const to=from.clone().add(new THREE.Vector3(.035,0,0));
      tween(.55,p=>{pay.position.lerpVectors(dealerP,to,easeOut(p));pay.position.y=to.y+Math.sin(p*Math.PI)*.12},()=>{sfx.chip();const dest=seatOf(key);
        tween(.6,p=>{st.position.lerpVectors(from,dest,ease(p));pay.position.lerpVectors(to,dest,ease(p))},()=>{sc.scene.remove(pay)},1.0)},1.4+i*.08)}
    else tween(.6,p=>{st.position.lerpVectors(from,half?seatOf(key):dealerP,ease(p));st.position.y=from.y+Math.sin(p*Math.PI)*.05},null,1.2+i*.05)}
  sc.dealer.setPose('reach2',1.6);
  const yn=bets.length?resolveR(bets,n,P):0;
  sc.bots.forEach(o=>{const v=o.b.lastNet;if(!o.b.bets.length)return;if(v>0){o.P.setPose('cheer',1.6)}else if(v<0)o.P.setPose('sad',1.8)});
  if(yn>0)sfx.win();
  tween(.01,()=>{},()=>{for(const [,st] of sc.stacks)sc.scene.remove(st);sc.stacks.clear();sc.settling=false;sc.bots.forEach(o=>o.b.shown=false);
    if(T3.autoCam&&T3.cam==='wheel')t3SetCam('seat');t3SyncR();
    t3Msg(`${nbHTML(n)} ${words}${bets.length?` · <span class="${cls(yn)}">${yn>=0?'gain':'perte'} ${sg(yn)}</span>`:''}${btLive('r')||BT.r.ended?` · ${btStatus('r')}`:''}`);
    tween(.01,()=>{},()=>{if(!R0.spinning){t3Sub('Faites vos jeux');sfx.say('Faites vos jeux')}},1.2)},3.4);
  $('#t3bank').textContent=`Capital ${fm(G.bank)}`}

/* ---------- blackjack : cartes animées ---------- */
function seatCardPos(k,hi,nh,j){const be=BJSEAT_BETA[k],dir=new THREE.Vector3(Math.cos(be),0,Math.sin(be)),tan=new THREE.Vector3(-Math.sin(be),0,Math.cos(be));
  const p=BJC.clone().addScaledVector(dir,.6*BJR).addScaledVector(tan,(hi-(nh-1)/2)*.17+j*.024).addScaledVector(dir,-j*.03);p.y=.804+j*.0016;return{p,yaw:Math.atan2(dir.x,dir.z)}}
function seatBetPos(k){const be=BJSEAT_BETA[k];return new THREE.Vector3(BJC.x+Math.cos(be)*.84*BJR,.804,BJC.z+Math.sin(be)*.84*BJR)}
function seatPerson(k){const be=BJSEAT_BETA[k];return new THREE.Vector3(BJC.x+Math.cos(be)*(BJR+.4),.9,BJC.z+Math.sin(be)*(BJR+.4))}
function dealerCardPos(i,n){return{p:new THREE.Vector3((i-(n-1)/2)*.082,.804+i*.001,-.24),yaw:0}}
function t3SyncBJ(first){if(!(T3.on&&T3.g==='b'))return;const sc=TS.cur;if(sc.feltK!==bjFeltK(BJ.rules)){sc.feltK=bjFeltK(BJ.rules);const m=sc.felt.material,o=m.map;m.map=bjFeltTex(BJ.rules);m.needsUpdate=true;o.dispose()}syncBots(sc);const want=[];
  const dn=BJ.dealer.length+(BJ.hole&&!BJ.holeShown&&BJ.phase!=='bet'?1:0);
  BJ.dealer.forEach((c,i)=>want.push({c,...dealerCardPos(i,dn),up:true,seat:-1,j:i}));
  if(BJ.hole&&!BJ.holeShown&&BJ.phase!=='bet')want.push({c:BJ.hole,...dealerCardPos(1,dn),up:false,seat:-1,j:1});
  BJ.hands.forEach((h,hi)=>h.cards.forEach((c,j)=>want.push({c,...seatCardPos(3,hi,BJ.hands.length,j),up:true,seat:3,j})));
  sc.bots.forEach((o,i)=>o.b.hands.forEach((h,hi)=>h.cards.forEach((c,j)=>want.push({c,...seatCardPos(BJSEAT[i],hi,o.b.hands.length,j),up:true,seat:BJSEAT[i],j,bot:o}))));
  const keep=new Set(want.map(w=>w.c));
  /* ramassage des cartes de la main précédente */
  let col=0;for(const [c,e] of sc.cards)if(!keep.has(c)){sc.cards.delete(c);const m=e.m,from=m.position.clone(),r0=m.rotation.x,st=Math.max(T3.t,sc.busy)-T3.t+col*.03;col++;
    tween(.45,p=>{m.position.lerpVectors(from,sc.discPos,ease(p));m.position.y+=Math.sin(p*Math.PI)*.08;m.rotation.x=lerp(r0,Math.PI/2,p)},()=>sc.scene.remove(m),st)}
  if(col){sc.busy=Math.max(T3.t,sc.busy)+.55;sc.dealer.setPose('reach2',.8)}
  const fresh=want.filter(w=>!sc.cards.has(w.c)),qd=BJ.qDeal||0,order=[2,1,0,3,4,5,6].reverse();
  const seatRank=s=>s<0?99:[0,1,2,3,4,5,6].indexOf(s);
  fresh.sort((a,b)=>{const ia=a.c.q<=qd,ib=b.c.q<=qd;if(ia&&ib){const pa=a.seat<0?(a.up?0:1):a.j,pb=b.seat<0?(b.up?0:1):b.j;return pa-pb||seatRank(a.seat)-seatRank(b.seat)}if(ia!==ib)return ia?-1:1;return a.c.q-b.c.q});
  for(const w of fresh){const m=makeCard(w.c);m.position.copy(sc.shoePos);m.rotation.set(Math.PI/2,-.5,0);sc.scene.add(m);const start=Math.max(T3.t,sc.busy);sc.busy=start+.34;const delay=start-T3.t;
    const ent={m,up:w.up,p:w.p.clone(),yaw:w.yaw};sc.cards.set(w.c,ent);m.visible=false;
    tween(.42,p=>{const e=easeOut(p);m.visible=true;m.position.lerpVectors(sc.shoePos,ent.p,e);m.position.y+=Math.sin(p*Math.PI)*.1;m.rotation.y=lerp(-.5,ent.yaw,e);m.rotation.x=ent.up?lerp(Math.PI/2,-Math.PI/2,Math.min(1,p*1.25)):Math.PI/2},null,delay);
    tween(.01,()=>{},()=>{sfx.card();const tp=w.seat<0?new THREE.Vector3(0,0,0):seatPerson(w.seat);sc.dealer.lookAt(tp.x,tp.z);sc.dealer.setPose('deal',.5);
      if(w.bot&&w.j>=2){w.bot.P.setPose('think',.5,'idle')}},delay)}
  /* déplacements (séparation) et retournement de la carte cachée */
  for(const w of want){const e=sc.cards.get(w.c);if(!e||fresh.includes(w))continue;if(e.up!==w.up||e.p.distanceTo(w.p)>.002){const m=e.m,from=m.position.clone(),fromY=m.rotation.y,fx=m.rotation.x,flip=e.up!==w.up;e.up=w.up;e.p=w.p.clone();e.yaw=w.yaw;
      const start=Math.max(T3.t,sc.busy),delay=start-T3.t;if(flip)sc.busy=start+.5;
      tween(flip?.45:.3,p=>{m.position.lerpVectors(from,e.p,ease(p));if(flip){m.position.y+=Math.sin(p*Math.PI)*.06;m.rotation.x=lerp(fx,-Math.PI/2,ease(p))}m.rotation.y=lerp(fromY,e.yaw,p)},null,delay);if(flip)tween(.01,()=>{},()=>{sfx.card();sc.dealer.setPose('deal',.5)},delay)}}
  /* jetons misés */
  const bets=[];if(BJ.phase==='bet')bets.push([3,BJ.stake,null]);else if(BJ.hands.length&&!(BJ.phase==='done'&&sc.paid===BJ.q))bets.push([3,BJ.hands.reduce((s,h)=>s+h.bet,0),null]);
  sc.bots.forEach((o,i)=>{const a=o.b.hands.reduce((s,h)=>s+h.bet,0);if(a>0&&!(BJ.phase==='done'&&sc.paid===BJ.q))bets.push([BJSEAT[i],a,o.b.col])});
  if(!sc.settling){const seen=new Set();for(const [k,a,c] of bets){if(!(a>0))continue;const key='s'+k;seen.add(key);const before=sc.stacks.get(key);const st=stackAt(sc,key,seatBetPos(k),a,c);if(st!==before&&!first)sfx.chip()}
    for(const [key,st] of sc.stacks)if(!seen.has(key)){sc.scene.remove(st);sc.stacks.delete(key)}}
  if(BJ.phase==='done'&&sc.paid!==BJ.q&&BJ.hands.length){sc.paid=BJ.q;t3PayBJ(sc)}
  t3HudBJ();$('#t3bank').textContent=`Capital ${fm(G.bank)}${btCap('b')<Infinity?` · jetons de tournoi ${fm(btCap('b'))}`:''}`}
function t3PayBJ(sc){sc.settling=true;const delay=Math.max(T3.t,sc.busy)-T3.t+.35;
  const res=[[3,BJ.net,null,null]];sc.bots.forEach((o,i)=>{if(o.b.hands.length)res.push([BJSEAT[i],o.b.hNet,o.b.col,o])});
  tween(.01,()=>{},()=>{const dv=hv(vals(BJ.dealer)).t;const say=BJ.hands[0]&&/Blackjack !/.test(BJ.hands[0].res)?'Blackjack !':dv>21?'Le croupier saute':`Le croupier a ${dv}`;sfx.say(say);t3Sub(say,2.5);
    for(const [k,net,c,o] of res){const st=sc.stacks.get('s'+k);if(!st)continue;const from=st.position.clone(),seatP=seatPerson(k).setY(.86);
      if(net<0){tween(.6,p=>{st.position.lerpVectors(from,sc.trayPos,ease(p));st.position.y+=Math.sin(p*Math.PI)*.06},null,.1)}
      else{let pay=null;if(net>0){pay=chipStack(net,c);pay.position.copy(sc.trayPos);sc.scene.add(pay);const to=from.clone().add(new THREE.Vector3(.04,0,0));tween(.5,p=>{pay.position.lerpVectors(sc.trayPos,to,easeOut(p));pay.position.y+=Math.sin(p*Math.PI)*.1},()=>sfx.chip(),.1)}
        tween(.55,p=>{st.position.lerpVectors(from,seatP,ease(p));if(pay)pay.position.lerpVectors(from.clone().add(new THREE.Vector3(.04,0,0)),seatP,ease(p))},()=>{if(pay)sc.scene.remove(pay)},1.0)}
      if(o){botBubble(o,`${o.b.res} ${sg(net)}${o.b.th?' — '+o.b.th:''}`,6);o.P.setPose(net>0?'cheer':net<0?'sad':'idle',1.6)}}
    if(BJ.net>0)sfx.win();sc.dealer.setPose('reach2',1.2)},delay);
  tween(.01,()=>{},()=>{for(const [key,st] of sc.stacks)sc.scene.remove(st);sc.stacks.clear();sc.settling=false;t3HudBJ()},delay+2)}
const T3ACT=[['bHit','Tirer'],['bStand','Rester'],['bDbl','Doubler'],['bSplit','Séparer'],['bSurr','Abandonner'],['bIns','Assurance'],['bNoIns','Pas d’assurance']];
function t3Act(id){const sc=TS.cur;if(T3.t<sc.busy-.05)return;const b=$('#'+id);if(b&&!b.disabled&&!b.hidden)b.click()}
function t3Carte(busy){const p=$('#t3cartep');if(p.hidden)return;const R=BJ.rules,hl=busy?null:bjHL(BJ.phase,BJ.phase==='play'?bjOpts():{}),k=JSON.stringify([R,hl]);if(k===TS.carteK)return;TS.carteK=k;
  p.innerHTML=`<div class="bsfelt bsmini"><p class="bsrules">${bsRulesTxt(R)}</p>${bsGrid(R,{hl})}${hl?bjCarteNote(BJ.phase,bjOpts()):''}${bsLegend(R)}</div>`}
function t3HudBJ(){if(!(T3.on&&T3.g==='b'))return;const sc=TS.cur,busy=T3.t<sc.busy-.05;t3Carte(busy);
  for(const [id] of T3ACT){const o=$('#'+id),t=$('#t3'+id);if(!t)continue;t.hidden=o.hidden||(id!=='bIns'&&id!=='bNoIns'&&BJ.phase==='ins');t.disabled=o.disabled||busy;if((id==='bIns'||id==='bNoIns'))t.hidden=o.hidden}
  $('#t3deal').disabled=$('#bDeal').disabled||busy||sc.settling;$('#t3tot').textContent=fm(BJ.stake);
  const msg=busy?'Le croupier distribue…':BJ.phase==='play'?`Votre main : <b>${totTxt(BJ.hands[BJ.idx].cards)}</b> contre ${BJ.dealer[0].r} au croupier. ${$('#bAdvMode').value!=='off'?'Conseil : '+$('#bAdv').innerHTML:''}`:$('#bjMsg').innerHTML;
  if(TS.lastMsg!==msg){TS.lastMsg=msg;t3Msg(msg)}}

/* ---------- interface ---------- */
function t3Hud(){const g=T3.g,h=$('#t3hud');
  if(g==='r')h.innerHTML=`<div class="t3row"><div class="chips" id="t3chips">${chipsHTML(R0.chip)}</div><span class="t3tot">Mise <b id="t3tot">0</b></span></div>
   <div class="t3row"><button id="t3undo">Annuler</button><button id="t3clr">Effacer</button><button id="t3rebet">Rejouer</button><button id="t3dbl">Doubler</button><button id="t3spin" class="pri">Lancer la bille</button></div><div class="t3msg" id="t3msg"></div>`;
  else h.innerHTML=`<div class="t3row"><div class="chips" id="t3chips">${chipsHTML(BJ.chip)}</div><span class="t3tot">Mise <b id="t3tot">0</b></span><button id="t3clr">Effacer</button><button id="t3deal" class="pri">Distribuer</button></div>
   <div class="t3row" id="t3acts">${T3ACT.map(([id,l])=>`<button id="t3${id}">${l}</button>`).join('')}</div><div class="t3msg" id="t3msg"></div>`;
  $('#t3chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(g==='r'){R0.chip=+b.dataset.v;$('#t3chips').innerHTML=chipsHTML(R0.chip);$('#rChips').innerHTML=chipsHTML(R0.chip)}else{const o=$(`#bjChips .chip[data-v="${b.dataset.v}"]`);if(o)o.click();if(BJ.phase==='bet')sfx.chip()}};
  if(g==='r'){$('#t3undo').onclick=()=>$('#rUndo').click();$('#t3clr').onclick=()=>$('#rClear').click();$('#t3rebet').onclick=()=>{$('#rRebet').click();sfx.chip()};$('#t3dbl').onclick=()=>{$('#rDouble').click();sfx.chip()};
    $('#t3spin').onclick=()=>rSpin(false)}
  else{$('#t3clr').onclick=()=>$('#bClr').click();$('#t3deal').onclick=()=>{if(T3.t<TS.cur.busy||TS.cur.settling)return;$('#bDeal').click()};for(const [id] of T3ACT)$('#t3'+id).onclick=()=>t3Act(id)}
  $('#t3bank').textContent=`Capital ${fm(G.bank)}`;
  const bc=$('#t3botcfg');bc.hidden=true;bc.innerHTML=`<p class="note">Les réglages complets des bots (styles, adaptation, tournoi) sont dans le panneau « Adversaires » de la page. Ici, vous pouvez les faire partir ou relancer une partie.</p><div class="row"><button class="sm" id="t3bNew">Nouvelle partie</button><button class="sm" id="t3bOff">Faire partir les bots</button></div>`;
  $('#t3bNew').onclick=()=>{btStart(g);syncBots(TS.cur);TS.cur.bots.forEach(o=>o.lab.hidden=false);bc.hidden=true;t3Btns()};$('#t3bOff').onclick=()=>{btStop(g);syncBots(TS.cur);bc.hidden=true;t3Btns();g==='r'?t3SyncR():t3SyncBJ()}}
function initT3(){T3.snd=store.get('t3snd',true);T3.voice=store.get('t3voice',true);T3.autoCam=store.get('t3auto',true);
  const d=document.createElement('div');d.id='t3d';d.hidden=true;d.innerHTML=`<canvas id="t3cv" aria-label="Table de casino en 3D"></canvas><div id="t3labs"></div>
   <div class="t3top"><b id="t3title"></b><span id="t3bank" class="gold"></span><span class="t3sp"></span><div class="t3btns"><button id="t3cam" class="sm"></button><button id="t3auto" class="sm"></button><button id="t3bots" class="sm"></button><button id="t3carte" class="sm">Carte de stratégie</button><button id="t3snd" class="sm"></button><button id="t3voice" class="sm"></button><button id="t3x" class="sm pri">Quitter la table</button></div></div>
   <div id="t3botcfg" class="t3panel" hidden></div><div id="t3cartep" class="t3panel t3carte" hidden></div><div class="t3sub" id="t3sub"></div><div class="t3hud" id="t3hud"></div>`;document.body.appendChild(d);
  if(HAS3D){initWheelView();requestAnimationFrame(t3Loop)}
  for(const [id,g] of [['rT3','r'],['bT3','b']]){const b=$('#'+id);if(b){if(!HAS3D){b.disabled=true;b.title='La 3D (WebGL) n’est pas disponible dans ce navigateur.'}b.onclick=()=>t3Open(g)}}}
