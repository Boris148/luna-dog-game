// ===== 3D VIEW (three.js) =====
// Presentation only: the game logic, controls and rules in index.html are unchanged.
// World (x,y) in the 2D game maps to three.js (x, height, y). Pets/cats/owner stay as
// their real pictures, shown as upright billboards that always face the camera, in a 3D
// park (ground, trees, fence, house, hydrant, clouds) with lighting and shadows.
let S3=null,R3OK=null;
const SPS=1.6,SCW=128,SCH=144,SOX=64,SOY=100;// sprite canvas: 1 world unit = 1.6px, entity origin at (64,100)

function r3(){if(R3OK!==null)return R3OK;try{init3();R3OK=true}catch(e){console.warn('3D view off:',e);R3OK=false}return R3OK}

function init3(){const T=THREE;
  const rd=new T.WebGLRenderer({canvas:$('g3'),antialias:true});
  rd.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  rd.outputColorSpace=T.SRGBColorSpace;
  rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;
  const sc=new T.Scene();
  const cm=new T.PerspectiveCamera(50,1,10,8000);
  const hemi=new T.HemisphereLight(0xffffff,0x556644,1.5);sc.add(hemi);
  const sun=new T.DirectionalLight(0xffffff,1.9);
  sun.position.set(wW/2-700,1100,wH/2-600);sun.target.position.set(wW/2,0,wH/2);sc.add(sun);sc.add(sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-1500,right:1500,top:1500,bottom:-1500,near:10,far:3500});sun.shadow.bias=-.0008;
  // Ground (painted from the 2D park art) + outer field so there is no void past the fence
  const gcv=document.createElement('canvas');gcv.width=wW;gcv.height=wH;
  const gtx=new T.CanvasTexture(gcv);gtx.colorSpace=T.SRGBColorSpace;gtx.anisotropy=rd.capabilities.getMaxAnisotropy();
  const gnd=new T.Mesh(new T.PlaneGeometry(wW,wH),new T.MeshLambertMaterial({map:gtx}));
  gnd.rotation.x=-Math.PI/2;gnd.position.set(wW/2,0,wH/2);gnd.receiveShadow=true;sc.add(gnd);
  const out=new T.Mesh(new T.PlaneGeometry(12000,12000),new T.MeshLambertMaterial({color:0x335522}));
  out.rotation.x=-Math.PI/2;out.position.set(wW/2,-2,wH/2);out.receiveShadow=true;sc.add(out);
  const skc=document.createElement('canvas');skc.width=256;skc.height=256;
  const sktx=new T.CanvasTexture(skc);sktx.colorSpace=T.SRGBColorSpace;sc.background=sktx;
  const wg=new T.Group();sc.add(wg);// trees, fence, props (rebuilt per world/theme)
  const cg=new T.Group();sc.add(cg);// clouds
  const G={cyl:new T.CylinderGeometry(1,1.25,1,8),sph:new T.IcosahedronGeometry(1,1),cone:new T.ConeGeometry(1,1,8),box:new T.BoxGeometry(1,1,1),cir:new T.CircleGeometry(1,20)};
  const shM=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.26,depthWrite:false});
  S3={T,rd,sc,cm,hemi,sun,gcv,gtx,gnd,out,skc,sktx,wg,cg,G,shM,key:'',trees:null,sp:[],sh:[],dyn:[],cache:{},cx:null,cz:null,w:0,h:0,cl:[]};
}

// --- build world for current theme/layout ---
function lam(c,o){return new S3.T.MeshLambertMaterial(Object.assign({color:c,flatShading:true},o||{}))}
function mesh(g,m,x,y,z,sx,sy,sz){const e=new S3.T.Mesh(g,m);e.position.set(x,y,z);e.scale.set(sx,sy,sz);e.castShadow=true;e.receiveShadow=true;S3.wg.add(e);return e}
function bld3(th){const {T,G,wg}=S3;
  wg.children.forEach(c=>{if(c.isInstancedMesh)c.dispose()});wg.clear();
  paintGround(th);paintSky(th);
  S3.out.material.color.set(th.g2);
  const night=th.stars;S3.hemi.intensity=night?.85:1.5;S3.sun.intensity=night?.75:1.9;
  S3.sun.color.set(th.k==='lava'?0xffa070:th.k==='sunset'?0xffc890:night?0xa8b8ff:0xffffff);
  S3.sc.fog=new T.Fog(th.sky2,1500,4200);
  const trunk=lam(0x5C3A1E),tg=lam(th.treeG),td=lam(th.treeD);
  trees.forEach(t=>{const s=t.s*1.45,x=t.x,z=t.y+4;
    if(t.tp==='oak'){mesh(G.cyl,trunk,x,s*.3,z,4.5,s*.6,4.5);
      mesh(G.sph,td,x-s*.18,s*.7,z+s*.05,s*.3,s*.28,s*.3);mesh(G.sph,td,x+s*.17,s*.76,z-s*.06,s*.27,s*.26,s*.27);
      mesh(G.sph,tg,x,s*.86,z,s*.36,s*.33,s*.36)}
    else{mesh(G.cyl,trunk,x,s*.17,z,3.5,s*.34,3.5);mesh(G.cone,td,x,s*.5,z,s*.3,s*.6,s*.3);mesh(G.cone,tg,x,s*.88,z,s*.22,s*.45,s*.22)}});
  // Fence: posts + two rails all the way round
  const fm=lam(th.fence),ps=[];
  for(let x=12;x<=wW-12;x+=40){ps.push([x,12],[x,wH-12])}for(let y=52;y<wH-12;y+=40){ps.push([12,y],[wW-12,y])}
  const im=new T.InstancedMesh(G.box,fm,ps.length),m4=new T.Matrix4();
  ps.forEach((p,i)=>{m4.compose(new T.Vector3(p[0],12,p[1]),new T.Quaternion(),new T.Vector3(6,24,6));im.setMatrixAt(i,m4)});
  im.castShadow=im.receiveShadow=true;wg.add(im);
  for(const h of [9,18]){mesh(G.box,fm,wW/2,h,12,wW-24,3,3);mesh(G.box,fm,wW/2,h,wH-12,wW-24,3,3);mesh(G.box,fm,12,h,wH/2,3,3,wH-24);mesh(G.box,fm,wW-12,h,wH/2,3,3,wH-24)}
  // Props
  pks.forEach(o=>{
    if(o.tp==='house'){mesh(G.box,lam(0xB07040),o.x,13,o.y,40,26,30);const r=mesh(G.cone,lam(0x7A4020),o.x,36,o.y,32,20,26);r.geometry=new T.ConeGeometry(1,1,4);r.rotation.y=Math.PI/4;
      mesh(G.box,lam(0x3A1810),o.x,8,o.y+15.2,12,16,1)}
    else if(o.tp==='hyd'){const rm=lam(0xD83030);mesh(G.cyl,rm,o.x,10,o.y,6,20,6);mesh(G.sph,rm,o.x,21,o.y,6,5,6);mesh(G.cyl,lam(0xA02020),o.x,13,o.y,9,3,3).rotation.z=Math.PI/2}
    else if(o.tp==='play'){const pm=lam(0xE94560),bm=lam(0x3A7BD5),ym=lam(0xFFD460);
      mesh(G.box,ym,o.x-20,14,o.y-8,4,28,4);mesh(G.box,ym,o.x+20,14,o.y-8,4,28,4);mesh(G.box,pm,o.x,28,o.y-8,46,4,4);// swing frame
      const sl=mesh(G.box,bm,o.x+8,10,o.y+10,12,2,34);sl.rotation.x=.55}});
  S3.rd.shadowMap.needsUpdate=true;
}
function paintGround(th){const g=S3.gcv.getContext('2d'),o=ctx;ctx=g;ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle=th.g1;ctx.fillRect(0,0,wW,wH);ctx.fillStyle=th.g2;
  for(let x=0;x<wW;x+=60)for(let y=0;y<wH;y+=60)if((Math.floor(x/60)+Math.floor(y/60))%2===0)ctx.fillRect(x,y,60,60);
  ctx.fillStyle=th.g3;ctx.globalAlpha=.3;for(let i=0;i<600;i++){const gx=(i*73.7)%wW,gy=(i*91.3+i*i*.37)%wH;ctx.fillRect(gx,gy,3+Math.sin(i)*2,8+Math.cos(i)*4)}ctx.globalAlpha=1;
  ctx.fillStyle=th.path;ctx.fillRect(wW/2-22,30,44,wH-60);ctx.fillRect(30,wH/2-22,wW-60,44);
  ctx.strokeStyle='rgba(0,0,0,0.12)';ctx.lineWidth=2;ctx.strokeRect(wW/2-22,30,44,wH-60);ctx.strokeRect(30,wH/2-22,wW-60,44);
  ctx.fillStyle='rgba(0,0,0,0.05)';for(let y=30;y<wH-30;y+=20)ctx.fillRect(wW/2-22,y,44,2);for(let x=30;x<wW-30;x+=20)ctx.fillRect(x,wH/2-22,2,44);
  decor.forEach(d=>{if(d.tp==='flower'){ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(d.x,d.y,d.s,0,6.28);ctx.fill();ctx.fillStyle='#FFD700';ctx.beginPath();ctx.arc(d.x,d.y,d.s*.3,0,6.28);ctx.fill()}
    else if(d.tp==='bush'){ctx.fillStyle=th.treeG;ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(d.x,d.y,d.s+4,0,6.28);ctx.fill();ctx.globalAlpha=1}
    else{ctx.fillStyle='#888';ctx.beginPath();ctx.ellipse(d.x,d.y,d.s+2,d.s,0,0,6.28);ctx.fill()}});
  pks.forEach(p=>{if(p.tp==='pond'||p.tp==='play')dPO(p)});
  ctx=o;S3.gtx.needsUpdate=true}
function paintSky(th){const g=S3.skc.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,th.sky1);gr.addColorStop(1,th.sky2);g.fillStyle=gr;g.fillRect(0,0,256,256);
  if(th.stars){g.fillStyle='#fff';for(let i=0;i<90;i++){g.globalAlpha=.3+(i%5)*.14;g.fillRect((i*137.5)%256,(i*97.3)%200,1.2,1.2)}g.globalAlpha=1}
  S3.sktx.needsUpdate=true}

// --- sprites ---
function sprCv(){const c=document.createElement('canvas');c.width=SCW;c.height=SCH;const t=new S3.T.CanvasTexture(c);t.colorSpace=S3.T.SRGBColorSpace;return {c,t}}
function paint(c,fn,ex,ey){const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,SCW,SCH);g.setTransform(SPS,0,0,SPS,SOX-ex*SPS,SOY-ey*SPS);const o=ctx;ctx=g;try{fn()}finally{ctx=o;ctx.globalAlpha=1}}
function dynT(i,fn,ex,ey){let d=S3.dyn[i];if(!d)d=S3.dyn[i]=sprCv();paint(d.c,fn,ex,ey);d.t.needsUpdate=true;return d.t}
function cacT(k,fn){let d=S3.cache[k];if(!d){d=S3.cache[k]=sprCv();paint(d.c,fn,0,0);d.t.needsUpdate=true}return d.t}
let spN=0,shN=0;
function putS(tex,x,z,h,shR){const T=S3.T;let s=S3.sp[spN++];
  if(!s){s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.04,depthWrite:false}));s.center.set(.5,1-SOY/SCH);s.scale.set(SCW/SPS,SCH/SPS,1);S3.sc.add(s);S3.sp.push(s)}
  s.material.map=tex;s.position.set(x,h,z);s.visible=true;
  if(shR){let m=S3.sh[shN++];if(!m){m=new T.Mesh(S3.G.cir,S3.shM);m.rotation.x=-Math.PI/2;S3.sc.add(m);S3.sh.push(m)}m.position.set(x,1.2,z+2);m.scale.set(shR,shR*.8,1);m.visible=true}}

function w2s(x,y,h){if(!S3)return {x:x-cam.x,y:y-cam.y};const v=new S3.T.Vector3(x,h||0,y).project(S3.cm);return {x:(v.x+1)/2*W,y:(1-v.y)/2*H}}

function draw3D(){const th=gT(),T=S3.T;G3=true;
  const c3=$('g3');if(c3.style.display!=='block')c3.style.display='block';
  if(S3.w!==W||S3.h!==H){S3.rd.setSize(W,H,false);c3.style.width=W+'px';c3.style.height=H+'px';S3.cm.aspect=W/H;S3.cm.updateProjectionMatrix();S3.w=W;S3.h=H}
  const key=th.k;if(key!==S3.key||trees!==S3.trees||pks!==S3.pks){S3.key=key;S3.trees=trees;S3.pks=pks;bld3(th);S3.cx=null}
  // Camera: follows the pet from behind and above (screen up = world north, so controls feel the same)
  const tx=Math.max(150,Math.min(wW-150,D.x)),tz=Math.max(120,Math.min(wH-60,D.y));
  if(S3.cx===null||Math.hypot(tx-S3.cx,tz-S3.cz)>500){S3.cx=tx;S3.cz=tz}
  S3.cx+=(tx-S3.cx)*.1;S3.cz+=(tz-S3.cz)*.1;
  const asp=W/H,vf=50*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*asp);
  let dd=Math.max(520,Math.min(1250,W*.95))/2/Math.tan(hf/2);dd=Math.max(480,Math.min(1350,dd));
  const el=52*Math.PI/180,sx=skT>0?(Math.random()-.5)*skT*.9:0,sy=skT>0?(Math.random()-.5)*skT*.9:0;
  S3.cm.position.set(S3.cx+sx,dd*Math.sin(el)+sy,S3.cz+dd*Math.cos(el));S3.cm.lookAt(S3.cx+sx,0,S3.cz-20);
  // Clouds
  const cc=th.k==='space'?0x8a5ad8:th.k==='lava'?0x6a2a10:0xffffff,co=th.stars?.35:.85;
  while(S3.cl.length<clouds.length){const g=new T.Group(),m=new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.85,flatShading:true});
    for(const q of [[0,0,0,.5],[.32,4,-2,.36],[-.28,-2,3,.3],[.1,8,5,.28]]){const e=new T.Mesh(S3.G.sph,m);e.userData.q=q;g.add(e)}S3.cg.add(g);S3.cl.push(g)}
  S3.cl.forEach((g,i)=>{const c=clouds[i];g.visible=!!c;if(!c)return;g.children[0].material.color.set(cc);g.children[0].material.opacity=co;
    g.children.forEach(e=>{const q=e.userData.q;e.position.set(q[0]*c.sz*1.6,q[1],q[2]*c.sz*.2);e.scale.setScalar(c.sz*q[3]*1.6)});
    g.position.set(c.x-200,150+(c.y-15)*1.2,-260-(c.y-15)*5)});
  // Billboards
  spN=0;shN=0;
  bowls.forEach(b=>putS(cacT('bw'+b.k+(b.cd>0?0:1),()=>dBw({x:0,y:0,k:b.k,cd:b.cd})),b.x,b.y,8,10));
  items.forEach(it=>putS(cacT('it'+it.type+(it.abil||'')+(it.gold?'g':''),()=>dIt({x:0,y:0,bob:0,sp:1.57,type:it.type,abil:it.abil,gold:it.gold})),it.x,it.y,12+Math.sin(it.bob)*4,8));
  sqs.forEach(s=>{if(s.caught)return;putS(cacT('sq'+(s.dir<0?'l':'r')+(s.flee?1:0)+(s.chase&&boss?1:0),()=>dSq({x:0,y:0,dir:s.dir,flee:s.flee,chase:s.chase})),s.x,s.y,14,10)});
  cats.forEach((c,i)=>putS(dynT(2+i,()=>dCat(c),c.x,c.y),c.x,c.y,16,13));
  wks.forEach(w=>putS(cacT('wk'+w.n,()=>dWk({x:0,y:0,n:w.n})),w.x,w.y,10,9));
  putS(dynT(0,dDog,D.x,D.y),D.x,D.y,16,15);
  putS(dynT(1,dOwn,O.x,O.y),O.x,O.y,16,13);
  for(let i=spN;i<S3.sp.length;i++)S3.sp[i].visible=false;for(let i=shN;i<S3.sh.length;i++)S3.sh[i].visible=false;
  S3.rd.render(S3.sc,S3.cm);
  // 2D overlay: sparkles, floating score text, danger tint
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
  fx.forEach(p=>{const q=w2s(p.x,p.y,22);ctx.globalAlpha=Math.min(1,p.l/15);ctx.fillStyle=p.c;ctx.fillRect(q.x-p.s/2,q.y-p.s/2,p.s,p.s)});ctx.globalAlpha=1;
  ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';
  fts.forEach(f=>{const q=w2s(f.x,f.y,36);ctx.globalAlpha=Math.min(1,f.l/20);ctx.strokeText(f.t,q.x,q.y);ctx.fillStyle=f.c;ctx.fillText(f.t,q.x,q.y)});ctx.globalAlpha=1;ctx.textAlign='left';
  if(boss){ctx.fillStyle=`rgba(255,0,0,${.04+Math.sin(Date.now()/300)*.03})`;ctx.fillRect(0,0,W,H)}
  else{const od=Math.hypot(O.x-D.x,O.y-D.y);if(od<180&&!((aFx.ghost||0)>0)){ctx.fillStyle=`rgba(255,0,0,${(1-od/180)*.12})`;ctx.fillRect(0,0,W,H)}}
}
