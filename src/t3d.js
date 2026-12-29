/* ================= 3D : moteur, cylindre, salle, personnages, cartes, jetons ================= */
const HAS3D=(()=>{try{if(typeof THREE==='undefined')return false;const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeOut=t=>1-Math.pow(1-t,3);
const T3={on:false,g:null,tw:[],t:0,wheels:[],build:null,snd:true,voice:true,cam:'seat',autoCam:true};
function cvTex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=o.aniso||8;
  if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(o.rep[0],o.rep[1])}return t}
const MS=o=>new THREE.MeshStandardMaterial(o);
const rnd=(a,b)=>a+Math.random()*(b-a);
function tween(dur,fn,done,delay=0){const tw={t0:T3.t+delay,dur:Math.max(.001,dur),fn,done};T3.tw.push(tw);return tw}
function runTweens(){const now=T3.t;T3.tw=T3.tw.filter(w=>{if(now<w.t0)return true;const p=Math.min(1,(now-w.t0)/w.dur);w.fn(p);if(p>=1){w.done&&w.done();return false}return true})}
/* ---------- textures ---------- */
const TX={};
function woodTex(base,seed=1){return cvTex(512,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;
  for(let i=0;i<180;i++){x.strokeStyle=`rgba(${10+r()*30|0},${4+r()*12|0},0,${.08+r()*.22})`;x.lineWidth=.5+r()*3;x.beginPath();const y=r()*h;x.moveTo(0,y);for(let k=1;k<=16;k++)x.lineTo(k*w/16,y+Math.sin(k*.7+i)*4+r()*3);x.stroke()}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,220,170,.06)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(255,220,170,.05)');x.fillStyle=g;x.fillRect(0,0,w,h)},{rep:[2,2]})}
function noiseTex(base,amp=14,rep=[4,4]){return cvTex(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*amp;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0)},{rep})}
function carpetTex(){return cvTex(512,512,(x,w,h)=>{x.fillStyle='#4a0f17';x.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const cx=i*128+64,cy=j*128+64;x.strokeStyle='#b8862f';x.lineWidth=3;x.beginPath();for(let k=0;k<8;k++){const a=k*TAU/8;x.moveTo(cx,cy);x.quadraticCurveTo(cx+Math.cos(a+.4)*40,cy+Math.sin(a+.4)*40,cx+Math.cos(a)*52,cy+Math.sin(a)*52)}x.stroke();
    x.fillStyle='#1e3d5c';x.beginPath();x.arc(cx,cy,10,0,TAU);x.fill();x.fillStyle='#d7a74a';x.beginPath();x.arc(cx+64,cy+64,6,0,TAU);x.fill()}
  const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*18;d.data[i]+=n;d.data[i+1]+=n*.6;d.data[i+2]+=n*.6}x.putImageData(d,0,0)},{rep:[14,14]})}
function wallTex(){return cvTex(512,512,(x,w,h)=>{x.fillStyle='#3a0d12';x.fillRect(0,0,w,h);x.strokeStyle='rgba(214,170,80,.22)';x.lineWidth=2;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const cx=i*128+64,cy=j*128+64;x.beginPath();x.ellipse(cx,cy,30,48,0,0,TAU);x.stroke();x.beginPath();x.moveTo(cx,cy-48);x.lineTo(cx,cy+48);x.stroke()}
  x.fillStyle='rgba(214,170,80,.55)';x.fillRect(0,0,w,6);x.fillRect(0,h-6,w,6)},{rep:[10,2]})}
/* ---------- environnement pour les reflets ---------- */
const ENVS=new WeakMap();
function envMap(renderer){if(ENVS.has(renderer))return ENVS.get(renderer);const s=new THREE.Scene(),box=new THREE.Mesh(new THREE.BoxGeometry(20,10,20),new THREE.MeshBasicMaterial({color:0x2a1408,side:THREE.BackSide}));s.add(box);
  const em=(c,i)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)});
  [[0,4.9,0,6,6,0xfff0d0,5],[-9.9,2,0,.1,3,0xffc070,2.4],[9.9,2,3,.1,3,0xff9a50,2],[0,2,-9.9,8,1.5,0xffd8a0,2],[4,2,9.9,4,1.5,0x80a0ff,1.2]].forEach(([x,y,z,a,b,c,i])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(a,.1),b,Math.max(.1,a===.1?6:.1)),em(c,i));m.position.set(x,y,z);s.add(m)});
  const pm=new THREE.PMREMGenerator(renderer),e=pm.fromScene(s,.04).texture;pm.dispose();ENVS.set(renderer,e);return e}

/* ---------- cylindre de roulette ---------- */
function ringTex(inner,outer,draw){const W=1024;return cvTex(W,W,(x)=>{const c=W/2,S=c;draw(x,c,S,inner/outer)})}
function makeWheel(){const G=new THREE.Group(),rot=new THREE.Group();G.add(rot);
  const wood=MS({map:woodTex('#5b2d12',3),roughness:.38,metalness:.05}),track=MS({map:woodTex('#2c1409',7),roughness:.22,metalness:.1}),apron=MS({map:woodTex('#7a4a22',5),roughness:.5});
  const gold=MS({color:0xd9b45a,metalness:1,roughness:.2}),silver=MS({color:0xe6e6e6,metalness:1,roughness:.18});
  const lathe=(pts,m,seg=128)=>{const me=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg),m);m.side=THREE.DoubleSide;me.receiveShadow=true;return me};
  G.add(lathe([[1.2,-.08],[1.36,-.08],[1.39,.05],[1.39,.17],[1.36,.24],[1.3,.26],[1.21,.25]],wood));
  G.add(lathe([[1.21,.25],[1.195,.21],[1.185,.155]],track));
  G.add(lathe([[1.185,.155],[1.1,.132],[.94,.08],[.935,.07]],apron));
  for(let k=0;k<8;k++){const d=new THREE.Mesh(new THREE.OctahedronGeometry(.05,0),gold);const a=k*TAU/8+.2;d.position.set(Math.cos(a)*1.06,.125,-Math.sin(a)*1.06);d.scale.set(k%2?.5:1.3,.35,k%2?1.3:.5);d.rotation.y=a;G.add(d)}
  const step=TAU/37;
  const numT=ringTex(.8,.94,(x,c,S,ri)=>{WHEEL.forEach((n,i)=>{const a=i*step;x.beginPath();x.arc(c,c,S,-(a+step/2),-(a-step/2));x.arc(c,c,S*ri,-(a-step/2),-(a+step/2),true);x.closePath();
      x.fillStyle=n===0?'#13824a':REDS.has(n)?'#b8121d':'#141417';x.fill();x.strokeStyle='#e8cf8a';x.lineWidth=3;x.stroke();
      const rm=S*(ri+1)/2;x.save();x.translate(c+Math.cos(-a)*rm,c+Math.sin(-a)*rm);x.rotate(-a+Math.PI/2);x.fillStyle='#fff';x.font='bold 38px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),0,2);x.restore()})});
  const numR=new THREE.Mesh(new THREE.RingGeometry(.8,.94,148,1),MS({map:numT,roughness:.35,metalness:.05}));numR.rotation.x=-Math.PI/2;numR.position.y=.072;rot.add(numR);
  const pocT=ringTex(.62,.8,(x,c,S,ri)=>{WHEEL.forEach((n,i)=>{const a=i*step;x.beginPath();x.arc(c,c,S,-(a+step/2),-(a-step/2));x.arc(c,c,S*ri,-(a-step/2),-(a+step/2),true);x.closePath();
      x.fillStyle=n===0?'#0e5e36':REDS.has(n)?'#7d0c14':'#0b0b0d';x.fill()})});
  const pocR=new THREE.Mesh(new THREE.RingGeometry(.62,.8,148,1),MS({map:pocT,roughness:.6}));pocR.rotation.x=-Math.PI/2;pocR.position.y=.036;pocR.receiveShadow=true;rot.add(pocR);
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.036,148,1,true),silver);wall.position.y=.054;rot.add(wall);
  const fretG=new THREE.BoxGeometry(.18,.034,.007);for(let i=0;i<37;i++){const a=i*step+step/2,f=new THREE.Mesh(fretG,silver);f.position.set(Math.cos(a)*.71,.053,-Math.sin(a)*.71);f.rotation.y=a;f.castShadow=true;rot.add(f)}
  rot.add(lathe([[.625,.036],[.6,.06],[.42,.1],[.22,.14],[.12,.155],[0,.156]],MS({map:woodTex('#4a250e',9),roughness:.3})));
  const tur=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,.07,32),gold);tur.position.y=.19;rot.add(tur);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,.2,16),gold);sp.position.y=.3;rot.add(sp);
  for(let k=0;k<4;k++){const ar=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.52,10),gold);ar.rotation.z=Math.PI/2;ar.rotation.y=k*Math.PI/4;ar.position.y=.245;
    rot.add(ar);for(const sg2 of [-1,1]){const b=new THREE.Mesh(new THREE.SphereGeometry(.026,16,12),gold);const a=k*Math.PI/4;b.position.set(Math.cos(a)*.26*sg2,.245,-Math.sin(a)*.26*sg2);rot.add(b)}}
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.045,20,14),gold);knob.position.y=.41;rot.add(knob);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.032,24,18),new THREE.MeshPhysicalMaterial({color:0xfdfdfa,roughness:.15,clearcoat:1,clearcoatRoughness:.1}));ball.castShadow=true;G.add(ball);
  const W={G,rot,ball,th:0,boost:0,tb:0,mode:'rest',psi:0,n:0,K:0,T:4,t0:0,lastB:0,onLand:null};
  W.setBall=(r,y,phi)=>ball.position.set(Math.cos(phi)*r,y,-Math.sin(phi)*r);
  W.idle=()=>{W.mode='track';W.phi=0};
  W.spin=(n,dur,onLand)=>{W.n=n;W.T=Math.max(1.5,dur/1000);W.t0=T3.t;W.mode='spin';W.K=TAU*(W.T>5?6.5:4.5)+rnd(0,TAU*.5);W.boost=2.4;W.tb=T3.t;W.onLand=onLand;W.lastB=0;sfx.roll(W.T*.7)};
  W.update=(dt)=>{W.th+=(.32+W.boost*Math.exp(-(T3.t-W.tb)/5))*dt;rot.rotation.y=W.th;
    if(W.mode==='rest'){const a=WHEEL.indexOf(W.n)*step;W.setBall(.71,.068,W.th+a);return}
    if(W.mode==='track'){W.phi=(W.phi||0)-.9*dt;W.setBall(1.15,.19,W.phi);return}
    const s=Math.min(1,(T3.t-W.t0)/W.T),aN=WHEEL.indexOf(W.n)*step;let r=1.15,y=.19,dp=0;
    if(s<.55){}else if(s<.7){const u=(s-.55)/.15;r=lerp(1.15,.9,ease(u));y=.075+(Math.min(1.18,Math.max(.94,r))-.94)/(.24)*.08+.032}
    else if(s<.93){const u=(s-.7)/.23,b=Math.abs(Math.sin(u*Math.PI*3.5))*(1-u);r=lerp(.88,.71,u)+.07*b;y=.068+.075*b*(1-u*.5);dp=.22*Math.sin(u*Math.PI*5)*(1-u);
      const k=Math.floor(u*3.5);if(k>W.lastB){W.lastB=k;sfx.tick(.5*(1-u)+.2)}}
    else{r=.71;y=.068}
    W.psi=aN+W.K*Math.pow(1-s,3)+dp;W.setBall(r,y,W.th+W.psi);
    if(s>=1){W.mode='rest';sfx.tick(.25);const f=W.onLand;W.onLand=null;f&&f()}};
  W.n=WHEEL[Math.floor(Math.random()*37)];return W}

/* ---------- petite scène du cylindre (vue normale) ---------- */
const WV={};
function initWheelView(){if(!HAS3D||WV.r)return false;const box=$('.wheelbox'),svg=$('#wheel');if(!box||!svg)return false;
  try{const cv=document.createElement('canvas');cv.id='wheel3d';cv.setAttribute('aria-label','Cylindre de roulette en 3D');svg.after(cv);
    const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
    const s=new THREE.Scene();s.environment=envMap(r);const cam=new THREE.PerspectiveCamera(32,1,.1,50);cam.position.set(0,3.25,2.35);cam.lookAt(0,-.05,.12);
    s.add(new THREE.HemisphereLight(0xfff2dc,0x2a1408,.7));const dl=new THREE.DirectionalLight(0xffeccc,2.6);dl.position.set(1.5,4,1.2);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);dl.shadow.camera.left=dl.shadow.camera.bottom=-1.6;dl.shadow.camera.right=dl.shadow.camera.top=1.6;dl.shadow.bias=-.0005;s.add(dl);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(1.7,48),new THREE.MeshBasicMaterial({map:cvTex(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,w*.3,w/2,w/2,w/2);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false}));
    sh.rotation.x=-Math.PI/2;sh.position.y=-.09;s.add(sh);
    const w=makeWheel();s.add(w.G);T3.wheels.push(w);Object.assign(WV,{r,s,cam,w,cv});svg.style.display='none';
    const rs=()=>{const W=cv.clientWidth||400;r.setSize(W,W,false)};rs();addEventListener('resize',rs);WV.rs=rs;return true}
  catch(e){console.warn('3D indisponible',e);const c=$('#wheel3d');c&&c.remove();$('#wheel').style.display='';return false}}

/* ---------- jetons ---------- */
const CHIPC={1:'#e6e6e6',5:'#c0392b',10:'#1f6fd1',25:'#1d8a4e',100:'#1b1b1b',500:'#7d3cbf'};
const chipMats={};
function chipMat(col){if(chipMats[col])return chipMats[col];const dark=col==='#e6e6e6'||col==='#ffffff';
  const top=cvTex(128,128,(x,w)=>{x.fillStyle=col;x.beginPath();x.arc(64,64,64,0,TAU);x.fill();x.fillStyle=dark?'#7a2a2a':'#fff';for(let k=0;k<8;k++){x.save();x.translate(64,64);x.rotate(k*TAU/8);x.fillRect(-6,-64,12,18);x.restore()}
    x.strokeStyle=dark?'#7a2a2a':'rgba(255,255,255,.85)';x.lineWidth=4;x.beginPath();x.arc(64,64,38,0,TAU);x.stroke();x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.arc(64,64,34,0,TAU);x.fill()});
  const side=cvTex(256,16,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);x.fillStyle=dark?'#7a2a2a':'#fff';for(let k=0;k<8;k++)x.fillRect(k*32+4,0,12,h)});
  const m=[MS({map:side,roughness:.45}),MS({map:top,roughness:.4}),MS({map:top,roughness:.4})];chipMats[col]=m;return m}
const CHIPG=()=>TX.chipG||(TX.chipG=new THREE.CylinderGeometry(.021,.021,.0048,28));
function chipsFor(amt){const out=[];let a=Math.round(amt);for(const v of [500,100,25,10,5,1]){while(a>=v&&out.length<14){out.push(v);a-=v}}if(!out.length)out.push(1);return out}
function chipStack(amt,col){const g=new THREE.Group();const L=col?Array(Math.min(12,Math.max(1,Math.round(Math.log2(Math.max(1,amt))*1.3)))).fill(0):chipsFor(amt);
  L.forEach((v,i)=>{const c=new THREE.Mesh(CHIPG(),chipMat(col||CHIPC[v]));c.position.y=.0024+i*.0049;c.rotation.y=rnd(0,TAU);c.castShadow=true;g.add(c)});g.userData.amt=amt;return g}
function decorStack(x,z,col,n,parent){const g=new THREE.Group();for(let i=0;i<n;i++){const c=new THREE.Mesh(CHIPG(),chipMat(col));c.position.y=.0024+i*.0049;g.add(c)}g.position.set(x,0,z);parent.add(g);return g}

/* ---------- cartes ---------- */
const CW=.072,CH=.1;
function cardFaceTex(c){const k=c.r+c.s;if(TX['c'+k])return TX['c'+k];const red=c.s==='♥'||c.s==='♦';
  const t=cvTex(256,356,(x,w,h)=>{x.fillStyle='#fbfaf3';x.beginPath();x.roundRect(0,0,w,h,22);x.fill();x.strokeStyle='#d6d2c0';x.lineWidth=4;x.stroke();
    x.fillStyle=red?'#c4161c':'#151515';x.textAlign='center';x.textBaseline='middle';
    const corner=()=>{x.font='bold 54px Georgia,serif';x.fillText(c.r,36,44);x.font='40px Georgia,serif';x.fillText(c.s,36,92)};corner();x.save();x.translate(w,h);x.rotate(Math.PI);corner();x.restore();
    if('JQK'.includes(c.r)){x.strokeStyle=red?'#c4161c':'#151515';x.lineWidth=5;x.strokeRect(62,72,132,212);x.font='bold 110px Georgia,serif';x.fillText(c.r,128,160);x.font='70px Georgia,serif';x.fillText(c.s,128,240)}
    else{x.font=(c.r==='A'?'150px':'120px')+' Georgia,serif';x.fillText(c.s,128,182)}});TX['c'+k]=t;return t}
function cardBackTex(){return TX.back||(TX.back=cvTex(256,356,(x,w,h)=>{x.fillStyle='#fbfaf3';x.beginPath();x.roundRect(0,0,w,h,22);x.fill();x.fillStyle='#8c1d23';x.beginPath();x.roundRect(14,14,w-28,h-28,14);x.fill();
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;for(let i=-h;i<w+h;i+=18){x.beginPath();x.moveTo(i,14);x.lineTo(i+h,h);x.stroke();x.beginPath();x.moveTo(i+h,14);x.lineTo(i,h);x.stroke()}
  x.strokeStyle='#e8c55e';x.lineWidth=5;x.strokeRect(30,30,w-60,h-60)}))}
function makeCard(c){const edge=MS({color:0xf2efe4,roughness:.6}),front=MS({map:cardFaceTex(c),roughness:.42}),back=MS({map:cardBackTex(),roughness:.45});
  const m=new THREE.Mesh(TX.cardG||(TX.cardG=new THREE.BoxGeometry(CW,CH,.0014)),[edge,edge,edge,edge,front,back]);m.castShadow=true;m.rotation.order='YXZ';return m}

/* ---------- personnages ---------- */
function makePerson(o){const g=new THREE.Group(),skin=MS({color:o.skin||0xe0b48f,roughness:.65}),shirt=MS({color:o.shirt,roughness:.75}),hairM=MS({color:o.hair||0x2a1a10,roughness:.85});
  const body=new THREE.Group();g.add(body);const hip=o.seated?.62:.98;body.position.y=hip;
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.3,6,16),o.vest?MS({color:o.vest,roughness:.55}):shirt);torso.position.y=.3;torso.scale.set(1.15,1,.72);torso.castShadow=true;body.add(torso);
  if(o.vest){const sh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,.2,12,1,true,-.5,1),MS({color:0xf4f4f0,roughness:.7}));sh.position.set(0,.42,.06);body.add(sh);
    const bow=new THREE.Group();for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.ConeGeometry(.025,.05,8),MS({color:o.bow||0x9b1020,roughness:.5}));w.rotation.z=s*Math.PI/2;w.position.x=s*.024;bow.add(w)}bow.position.set(0,.55,.105);body.add(bow)}
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.08,12),skin);neck.position.y=.58;body.add(neck);
  const head=new THREE.Group();head.position.y=.7;body.add(head);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.105,24,18),skin);hd.scale.set(.92,1.08,.98);hd.castShadow=true;head.add(hd);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.112,24,14,0,TAU,0,Math.PI*.55),hairM);hair.position.set(0,.02,-.012);hair.rotation.x=-.25;head.add(hair);
  if(o.female){const lh=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.16,4,10),hairM);lh.position.set(0,-.08,-.06);lh.scale.set(1.1,1,.6);head.add(lh)}
  const eyeM=MS({color:0x1a1410,roughness:.3});for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.012,10,8),eyeM);e.position.set(s*.036,.015,.094);head.add(e);
    const br=new THREE.Mesh(new THREE.BoxGeometry(.035,.007,.01),hairM);br.position.set(s*.037,.045,.096);br.rotation.z=-s*.12;head.add(br)}
  const mouth=new THREE.Mesh(new THREE.BoxGeometry(.04,.007,.01),MS({color:0x8a3a3a}));mouth.position.set(0,-.045,.097);head.add(mouth);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.012,.03,8),skin);nose.rotation.x=Math.PI/2;nose.position.set(0,-.01,.11);head.add(nose);
  const arm=(s)=>{const sh=new THREE.Group();sh.position.set(s*.2,.47,0);body.add(sh);const up=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.2,4,10),o.vest?MS({color:0xf4f4f0,roughness:.7}):shirt);up.position.y=-.13;up.castShadow=true;sh.add(up);
    const el=new THREE.Group();el.position.y=-.27;sh.add(el);const lo=new THREE.Mesh(new THREE.CapsuleGeometry(.04,.19,4,10),o.vest?MS({color:0xf4f4f0,roughness:.7}):shirt);lo.position.y=-.12;lo.castShadow=true;el.add(lo);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.042,12,10),skin);hand.position.y=-.25;el.add(hand);return{sh,el}};
  const L=arm(-1),R=arm(1);
  if(o.seated){const legM=MS({color:o.pants||0x1c1c24,roughness:.8});for(const s of [-1,1]){const th=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.3,4,10),legM);th.rotation.x=Math.PI/2;th.position.set(s*.09,-.02,.17);body.add(th);
      const sn=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.36,4,10),legM);sn.position.set(s*.09,-.25,.34);body.add(sn)}
    const stool=new THREE.Group(),sm=MS({color:0x4a1a1e,roughness:.6}),gm=MS({color:0xc9a24e,metalness:1,roughness:.3});
    const seat=new THREE.Mesh(new THREE.CylinderGeometry(.21,.2,.08,24),sm);seat.position.y=.56;seat.castShadow=true;stool.add(seat);
    const back=new THREE.Mesh(new THREE.BoxGeometry(.38,.32,.05),sm);back.position.set(0,.82,-.19);back.rotation.x=-.12;stool.add(back);
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.52,10),gm);leg.position.y=.27;stool.add(leg);const ft=new THREE.Mesh(new THREE.CylinderGeometry(.2,.22,.03,20),gm);ft.position.y=.015;stool.add(ft);
    const rg=new THREE.Mesh(new THREE.TorusGeometry(.16,.012,8,24),gm);rg.rotation.x=Math.PI/2;rg.position.y=.26;stool.add(rg);g.add(stool)}
  else{const legM=MS({color:o.pants||0x111116,roughness:.8});for(const s of [-1,1]){const lg=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.8,4,10),legM);lg.position.set(s*.09,.5,0);g.add(lg)}}
  const P={g,body,head,L,R,torso,ph:rnd(0,TAU),pose:'idle',tgtYaw:0,yaw:0,until:0,next:'idle',look:null};
  P.base='idle';P.setPose=(p,dur=0,next)=>{P.pose=p;P.until=dur?T3.t+dur:0;P.next=next||P.base};
  const POSES={idle:{l:[-.75,0,.18],r:[-.75,0,-.18],le:[-.95,0,0],re:[-.95,0,0],lean:0,hp:0},
    reach:{l:[-.75,0,.18],r:[-1.45,0,-.1],le:[-.95,0,0],re:[-.25,0,0],lean:.18,hp:.25},
    reach2:{l:[-1.4,0,.1],r:[-1.4,0,-.1],le:[-.25,0,0],re:[-.25,0,0],lean:.2,hp:.2},
    cheer:{l:[-2.9,0,.35],r:[-2.9,0,-.35],le:[-.4,0,0],re:[-.4,0,0],lean:-.08,hp:-.25},
    sad:{l:[-.4,0,.1],r:[-.4,0,-.1],le:[-.6,0,0],re:[-.6,0,0],lean:.12,hp:.45},
    think:{l:[-.75,0,.18],r:[-1.9,0,-.55],le:[-.95,0,0],re:[-2.2,0,0],lean:.05,hp:.1},
    rest:{l:[-.55,0,.22],r:[-.55,0,-.22],le:[-1.05,0,.25],re:[-1.05,0,-.25],lean:.06,hp:.15},
    stand:{l:[-.1,0,.12],r:[-.1,0,-.12],le:[-.2,0,0],re:[-.2,0,0],lean:0,hp:0},
    deal:{l:[-.9,0,.2],r:[-1.25,0,-.15],le:[-.7,0,0],re:[-.35,0,0],lean:.12,hp:.3}};
  P.update=(dt)=>{if(P.until&&T3.t>P.until){P.pose=P.next;P.until=0}
    const q=POSES[P.pose]||POSES.idle,k=1-Math.exp(-dt*7),ap=(o,t)=>{o.rotation.x=lerp(o.rotation.x,t[0],k);o.rotation.y=lerp(o.rotation.y,t[1],k);o.rotation.z=lerp(o.rotation.z,t[2],k)};
    ap(L.sh,q.l);ap(R.sh,q.r);ap(L.el,q.le);ap(R.el,q.re);body.rotation.x=lerp(body.rotation.x,q.lean,k);
    P.yaw=lerp(P.yaw,P.tgtYaw,k*.6);body.rotation.y=P.yaw*.5;head.rotation.y=lerp(head.rotation.y,P.yaw*.6+Math.sin(T3.t*.4+P.ph)*.08,k);
    head.rotation.x=lerp(head.rotation.x,q.hp+Math.sin(T3.t*.7+P.ph)*.03,k);torso.scale.y=1+Math.sin(T3.t*1.6+P.ph)*.012};
  P.lookAt=(wx,wz)=>{const p=new THREE.Vector3();g.getWorldPosition(p);const a=Math.atan2(wx-p.x,wz-p.z)-g.rotation.y;P.tgtYaw=Math.atan2(Math.sin(a),Math.cos(a))};
  (T3.build||[]).push(P);return P}

/* ---------- son (WebAudio, synthétisé) ---------- */
const sfx=(()=>{let ctx=null,amb=null,master=null;const ok=()=>T3.on&&T3.snd&&ctx;
  const init=()=>{if(ctx)return;try{ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.8;master.connect(ctx.destination)}catch(e){ctx=null}};
  const noiseBuf=(sec,brown)=>{const b=ctx.createBuffer(1,ctx.sampleRate*sec,ctx.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}return b};
  const burst=(f,q,dur,vol,type='bandpass')=>{if(!ok())return;const s=ctx.createBufferSource();s.buffer=noiseBuf(dur,false);const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ctx.createGain();
    g.gain.setValueAtTime(vol,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);s.connect(fl);fl.connect(g);g.connect(master);s.start()};
  const tone=(f,dur,vol,type='sine',t=0)=>{if(!ok())return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;const t0=ctx.currentTime+t;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+dur+.05)};
  let chimeT=null;
  return{init,
    ambience(on){init();if(!ctx)return;if(on&&T3.snd){if(ctx.state==='suspended')ctx.resume();if(amb)return;const s=ctx.createBufferSource();s.buffer=noiseBuf(6,true);s.loop=true;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=520;
        const g=ctx.createGain();g.gain.value=.18;const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.13;lg.gain.value=.06;lfo.connect(lg);lg.connect(g.gain);lfo.start();s.connect(f);f.connect(g);g.connect(master);s.start();amb={s,lfo};
        const chime=()=>{if(!ok()){chimeT=setTimeout(chime,5000);return}const base=[523,659,784,1047][Math.floor(Math.random()*4)];[0,.09,.18].forEach((d,i)=>tone(base*[1,1.25,1.5][i],.5,.018,'triangle',d));chimeT=setTimeout(chime,rnd(4000,11000))};chimeT=setTimeout(chime,2500)}
      else if(amb){amb.s.stop();amb.lfo.stop();amb=null;clearTimeout(chimeT)}},
    card(){burst(3200,.8,.09,.35,'bandpass')},
    chip(){tone(rnd(2600,3400),.05,.09,'triangle');tone(rnd(1800,2300),.06,.06,'triangle',.03)},
    tick(v=.4){burst(4200,4,.03,v,'bandpass');tone(rnd(1500,2200),.03,v*.15,'square')},
    roll(sec){if(!ok())return;const s=ctx.createBufferSource();s.buffer=noiseBuf(sec+.3,false);const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=6;f.frequency.setValueAtTime(1500,ctx.currentTime);f.frequency.linearRampToValueAtTime(600,ctx.currentTime+sec);
      const g=ctx.createGain();g.gain.setValueAtTime(.001,ctx.currentTime);g.gain.linearRampToValueAtTime(.35,ctx.currentTime+.3);g.gain.linearRampToValueAtTime(.12,ctx.currentTime+sec);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+sec+.3);s.connect(f);f.connect(g);g.connect(master);s.start()},
    win(){[0,.1,.2,.32].forEach((d,i)=>tone([660,784,988,1319][i],.4,.06,'triangle',d))},
    say(t){if(!T3.on||!T3.voice||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=1.02;u.pitch=.95;
      const v=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}}})();
