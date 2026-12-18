/* Seyatix: efectos 3D e interacción compartidos */
(function(){
const PX={};
const reduce=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeBack=x=>{x=Math.max(0,Math.min(1,x));const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const easeOut=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};

/* ---------- Materiales realistas ---------- */
function rcube(T,size,depth,rad){const h=size/2-rad,sh=new T.Shape();
  sh.moveTo(-h,-h-rad);sh.lineTo(h,-h-rad);sh.quadraticCurveTo(h+rad,-h-rad,h+rad,-h);sh.lineTo(h+rad,h);sh.quadraticCurveTo(h+rad,h+rad,h,h+rad);
  sh.lineTo(-h,h+rad);sh.quadraticCurveTo(-h-rad,h+rad,-h-rad,h);sh.lineTo(-h-rad,-h);sh.quadraticCurveTo(-h-rad,-h-rad,-h,-h-rad);
  const g=new T.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:true,bevelThickness:rad*0.8,bevelSize:rad*0.8,bevelSegments:5,curveSegments:8});g.center();g.computeVertexNormals();return g;}
function gloss(T,o){const M=T.MeshPhysicalMaterial||T.MeshStandardMaterial;return new M(Object.assign({roughness:0.25,metalness:0,clearcoat:1,clearcoatRoughness:0.08},o));}
function ground(T,y,size,op){const g=new T.Mesh(new T.PlaneGeometry(size,size),new T.ShadowMaterial({opacity:op}));g.rotation.x=-Math.PI/2;g.position.y=y;g.receiveShadow=true;return g;}
function shadowLight(T,x,y,z,i,span){const l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(1024,1024);
  const c=l.shadow.camera;c.left=-span;c.right=span;c.top=span;c.bottom=-span;c.near=0.5;c.far=40;l.shadow.radius=6;l.shadow.bias=-0.0005;return l;}
function castAll(o){o.traverse(m=>{if(m.isMesh&&!(m.material&&m.material.isShadowMaterial)&&!(m.material&&m.material.transparent)){m.castShadow=true;m.receiveShadow=true;}});}

/* ---------- Escenas (no dependen del navegador) ---------- */
PX.logoScene=function(T){
  const scene=new T.Scene();
  const cam=new T.PerspectiveCamera(32,1,0.1,100);cam.position.set(0,0,17);
  scene.add(new T.HemisphereLight(0xfff4dc,0x2a1d08,0.4));
  const key=shadowLight(T,4,9,8,1.7,7);key.color.set(0xfff1d6);scene.add(key);
  const rim=new T.PointLight(0xf7d98a,1.3,40);rim.position.set(-6,-4,6);scene.add(rim);
  const root=new T.Group();scene.add(root);
  const logo=new T.Group();root.add(logo);
  const P=["01112","10000","10000","01110","00001","00001","11110"];
  const box=rcube(T,0.9,0.62,0.12);
  const white=gloss(T,{color:0xc9a03a,metalness:0.85,roughness:0.26,clearcoatRoughness:0.05});
  const gold=gloss(T,{color:0xfff1c9,metalness:0.35,roughness:0.12,emissive:0x3a2a08});
  const cubes=[];let k=0;
  P.forEach((row,r)=>[...row].forEach((v,c)=>{if(v==='0')return;
    const m=new T.Mesh(box,v==='2'?gold:white);
    const to=new T.Vector3((c-2)*1,(3-r)*1,0);
    const from=new T.Vector3((Math.random()-.5)*18,(Math.random()-.5)*14,6+Math.random()*8);
    m.position.copy(from);m.userData={to,from,d:k*0.06,spin:new T.Vector3(Math.random()*6,Math.random()*6,0)};
    logo.add(m);cubes.push(m);k++;}));
  root.add(ground(T,-4.2,40,0.28));
  const bits=[];const mats=[gloss(T,{color:0x0e0b07,metalness:0.6,roughness:0.15}),gold,white];
  for(let i=0;i<22;i++){const s=0.18+Math.random()*0.32;const m=new T.Mesh(box,mats[i%3]);m.scale.setScalar(s/0.9);
    const a=Math.random()*Math.PI*2,rad=4.2+Math.random()*2.6;
    m.userData={a,rad,y:(Math.random()-.5)*7,sp:0.12+Math.random()*0.25,ph:Math.random()*6};root.add(m);bits.push(m);}
  const st={tx:0,ty:0,rx:0,ry:0,vy:0};
  function update(t,dt){
    cubes.forEach(m=>{const u=m.userData;const p=easeBack((t-0.2-u.d)/0.9);
      m.position.lerpVectors(u.from,u.to,p);
      m.rotation.set(u.spin.x*(1-Math.min(p,1)),u.spin.y*(1-Math.min(p,1)),0);
      if(p>=1)m.position.z=Math.sin(t*1.6+u.to.x+u.to.y)*0.12;});
    bits.forEach(m=>{const u=m.userData;const a=u.a+t*u.sp;m.position.set(Math.cos(a)*u.rad,u.y+Math.sin(t+u.ph)*0.4,Math.sin(a)*u.rad*0.6-1);m.rotation.x=t*u.sp*2;m.rotation.y=t*u.sp*3;});
    st.ry+= (st.tx*0.6 + Math.sin(t*0.5)*0.25 - st.ry)*Math.min(1,dt*4); st.rx+=(st.ty*0.35-st.rx)*Math.min(1,dt*4);
    st.vy*=Math.pow(0.04,dt); logo.rotation.y+=st.vy*dt;
    if(Math.abs(st.vy)<0.05) logo.rotation.y+=(0-logo.rotation.y)*Math.min(1,dt*1.5);
    root.rotation.y=st.ry;root.rotation.x=st.rx;
  }
  castAll(root);
  return {scene,cam,update,st,fit:(a)=>{cam.position.z=a<0.8?21:17;}};
};

PX.cupScene=function(T){
  const scene=new T.Scene();
  const cam=new T.PerspectiveCamera(30,1,0.1,100);cam.position.set(0,4.6,10.4);cam.lookAt(0,0.9,0);
  scene.add(new T.HemisphereLight(0xfff3e0,0x2b1d16,0.35));
  const key=shadowLight(T,-4,9,6,1.5,5);key.color.set(0xffe6c0);scene.add(key);
  const warm=new T.PointLight(0xe0a22e,1.0,30);warm.position.set(4,1,4);scene.add(warm);
  const root=new T.Group();scene.add(root);
  const cream=gloss(T,{color:0xf7f1e8,roughness:0.18,side:T.DoubleSide});
  const pts=[];const prof=[[0,0],[1.05,0],[1.15,0.08],[1.2,0.3],[1.38,1.4],[1.5,2.2],[1.55,2.32],[1.46,2.32],[1.38,2.2],[1.25,1.4],[1.08,0.35],[0,0.3]];
  prof.forEach(p=>pts.push(new T.Vector2(p[0],p[1])));
  const cup=new T.Mesh(new T.LatheGeometry(pts,64),cream);root.add(cup);
  const handle=new T.Mesh(new T.TorusGeometry(0.52,0.14,24,64),cream);handle.position.set(1.72,1.25,0);handle.scale.set(1,1.15,1);root.add(handle);
  const coffee=new T.Mesh(new T.CircleGeometry(1.36,64),gloss(T,{color:0x3a1f14,roughness:0.08}));coffee.rotation.x=-Math.PI/2;coffee.position.y=2.0;root.add(coffee);
  const foam=new T.Mesh(new T.RingGeometry(0.2,0.55,48),new T.MeshStandardMaterial({color:0xc89b6d,roughness:0.6}));foam.rotation.x=-Math.PI/2;foam.position.y=2.01;root.add(foam);
  const saucer=new T.Mesh(new T.CylinderGeometry(2.3,1.7,0.22,64),cream);saucer.position.y=-0.12;root.add(saucer);
  const band=new T.Mesh(new T.CylinderGeometry(1.392,1.31,0.28,64,1,true),gloss(T,{color:0xc81b28,roughness:0.2,side:T.DoubleSide}));band.position.y=1.15;root.add(band);
  const beans=[];const bm=gloss(T,{color:0x4a2c1c,roughness:0.3,clearcoat:0.6});
  for(let i=0;i<7;i++){const b=new T.Mesh(new T.SphereGeometry(0.18,16,12),bm);b.scale.set(1,0.6,1.4);const a=i/7*Math.PI*2;b.userData={a,r:3.0+(i%2)*0.5,y:0.4+(i%3)*0.9};root.add(b);beans.push(b);}
  const steam=[];const sm=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.0,depthWrite:false});
  for(let i=0;i<40;i++){const s=new T.Mesh(new T.SphereGeometry(0.12,12,10),sm.clone());s.userData={o:Math.random()*3,x:(Math.random()-.5)*0.9,z:(Math.random()-.5)*0.9};root.add(s);steam.push(s);}
  castAll(root);scene.add(ground(T,-0.24,30,0.35));
  const st={tx:0,ty:0,rx:0,ry:0,vy:0,spin:-0.9};
  function update(t,dt){
    const pop=easeBack((t-0.1)/1.0);root.scale.setScalar(Math.max(0.001,pop));
    root.position.y=Math.max(0,Math.sin(t*1.2))*0.08;
    st.vy*=Math.pow(0.05,dt);st.spin+=(0.25+st.vy)*dt;
    st.rx+=(st.ty*0.3-st.rx)*Math.min(1,dt*4);
    root.rotation.y=st.spin+st.tx*0.5;root.rotation.x=st.rx;
    beans.forEach(b=>{const u=b.userData;const a=u.a+t*0.35;b.position.set(Math.cos(a)*u.r,u.y+Math.sin(t*1.5+u.a)*0.25,Math.sin(a)*u.r);b.rotation.set(t+u.a,t*0.7,0);});
    steam.forEach(s=>{const u=s.userData;const p=((t*0.45+u.o)%3)/3;s.position.set(u.x+Math.sin(t*2+u.o*3)*0.25*p,2.1+p*3.2,u.z);s.scale.setScalar(0.6+p*2.2);s.material.opacity=Math.sin(p*Math.PI)*0.06;});
  }
  return {scene,cam,update,st,fit:(a)=>{cam.position.z=a<0.8?14:12;}};
};

PX.poleScene=function(T,doc){
  const scene=new T.Scene();
  const cam=new T.PerspectiveCamera(30,1,0.1,100);cam.position.set(0,0.5,13);
  scene.add(new T.HemisphereLight(0xffffff,0x222222,0.3));
  const key=shadowLight(T,5,8,8,1.5,6);scene.add(key);
  const back=new T.PointLight(0xb3202a,1.2,30);back.position.set(-5,2,-3);scene.add(back);
  const spec=new T.PointLight(0xffffff,0.8,30);spec.position.set(3,4,6);scene.add(spec);
  const root=new T.Group();scene.add(root);
  let tex=null;
  if(doc){const c=doc.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,256,512);
    const cols=['#b3202a','#ffffff','#1f4e8c','#ffffff'];
    for(let i=-8;i<16;i++){g.fillStyle=cols[((i%4)+4)%4];g.beginPath();const y=i*64;g.moveTo(0,y);g.lineTo(256,y-128);g.lineTo(256,y-64);g.lineTo(0,y+64);g.closePath();g.fill();}
    tex=new T.CanvasTexture(c);if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,1.5);}
  const stripes=new T.Mesh(new T.CylinderGeometry(0.8,0.8,4.6,64,1,true),gloss(T,{map:tex,color:tex?0xffffff:0xb3202a,roughness:0.35,clearcoat:0.4}));root.add(stripes);
  const glass=new T.Mesh(new T.CylinderGeometry(0.92,0.92,4.7,64,1,true),gloss(T,{color:0xffffff,transparent:true,opacity:0.16,roughness:0.02,metalness:0.1,depthWrite:false}));root.add(glass);
  const chrome=new T.MeshStandardMaterial({color:0xf0f0f0,roughness:0.16,metalness:0.85});
  const dark=gloss(T,{color:0x151515,roughness:0.3,metalness:0.4});
  [[2.5,1],[-2.5,-1]].forEach(([y,s])=>{const cap=new T.Mesh(new T.CylinderGeometry(1.08,1.08,0.36,48),dark);cap.position.y=y;root.add(cap);
    const ring=new T.Mesh(new T.TorusGeometry(1.08,0.06,12,48),chrome);ring.rotation.x=Math.PI/2;ring.position.y=y-0.18*s;root.add(ring);
    const ball=new T.Mesh(new T.SphereGeometry(0.55,32,24),chrome);ball.position.y=y+0.55*s;root.add(ball);});
  const env=[];const em=[gloss(T,{color:0xb3202a}),gloss(T,{color:0x1f4e8c}),chrome];const rb=rcube(T,0.3,0.2,0.05);
  for(let i=0;i<12;i++){const m=new T.Mesh(rb,em[i%3]);m.userData={a:i/12*Math.PI*2,r:2.6+(i%3)*0.4,y:-2+(i%5)};root.add(m);env.push(m);}
  castAll(root);scene.add(ground(T,-3.4,30,0.3));
  const st={tx:0,ty:0,rx:0,vy:0,spin:0};
  function update(t,dt){
    const pop=easeBack((t-0.1)/1.0);root.scale.setScalar(Math.max(0.001,pop));
    if(tex)tex.offset.y=(t*0.35)%1;
    st.vy*=Math.pow(0.05,dt);st.spin+=st.vy*dt;
    st.rx+=(st.ty*0.25-st.rx)*Math.min(1,dt*4);
    root.rotation.y=st.spin+st.tx*0.5;root.rotation.x=st.rx;root.rotation.z=Math.sin(t*0.8)*0.06;
    env.forEach(m=>{const u=m.userData;const a=u.a+t*0.4;m.position.set(Math.cos(a)*u.r,u.y+Math.sin(t+u.a)*0.3,Math.sin(a)*u.r);m.rotation.set(t,t*1.3,0);});
  }
  return {scene,cam,update,st,fit:(a)=>{cam.position.z=a<0.8?16.5:14.5;}};
};

/* ---------- Montaje en la página ---------- */
PX.mount=function(canvas,build){
  const T=window.THREE;if(!T||!canvas)return false;
  const lite=document.documentElement.classList.contains('lite');let r;try{r=new T.WebGLRenderer({canvas,alpha:true,antialias:!lite,powerPreference:lite?'low-power':'default'});}catch(e){return false}
  if(!r.getContext())return false;
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,lite?1.5:2));
  if(T.sRGBEncoding)r.outputEncoding=T.sRGBEncoding;
  if(T.ACESFilmicToneMapping){r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;}
  r.shadowMap.enabled=!lite;r.shadowMap.type=T.PCFSoftShadowMap;
  const s=build(T,document);
  try{s.scene.environment=PX.studio(T,r);}catch(e){}
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;r.setSize(w,h,false);s.cam.aspect=w/h;s.cam.updateProjectionMatrix();s.fit&&s.fit(w/h);}
  size();if(window.ResizeObserver)new ResizeObserver(size).observe(canvas);else addEventListener('resize',size);
  let drag=false,lx=0;
  canvas.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;canvas.setPointerCapture&&canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
  addEventListener('pointermove',e=>{
    const b=canvas.getBoundingClientRect();
    s.st.tx=Math.max(-1,Math.min(1,(e.clientX-(b.left+b.width/2))/(b.width/2)));
    s.st.ty=Math.max(-1,Math.min(1,(e.clientY-(b.top+b.height/2))/(b.height/2)));
    if(drag){s.st.vy+=(e.clientX-lx)*0.08;lx=e.clientX;}});
  let visible=true,t=0,last=performance.now();
  if(window.IntersectionObserver)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){last=performance.now();loop();}}).observe(canvas);
  document.body.classList.add('has3d');
  if(reduce){s.update(5,0.016);r.render(s.scene,s.cam);return true;}
  let raf=0;
  function loop(){cancelAnimationFrame(raf);if(!visible)return;const n=performance.now();const dt=Math.min(0.05,(n-last)/1000);last=n;t+=dt;s.update(t,dt);r.render(s.scene,s.cam);raf=requestAnimationFrame(loop);}
  loop();return true;
};

/* Estudio de fotografía virtual para reflejos realistas */
PX.studio=function(T,r){
  const env=new T.Scene();
  const room=new T.Mesh(new T.BoxGeometry(20,12,20),new T.MeshBasicMaterial({color:0x8a8580,side:T.BackSide}));env.add(room);
  const panel=(w,h,x,y,z,ry,rx,k)=>{const m=new T.MeshBasicMaterial({color:0xffffff});m.color.setScalar(k);const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.set(rx||0,ry||0,0);env.add(p);};
  panel(8,3,0,5.9,0,0,Math.PI/2,6);
  panel(4,6,-9.9,1,0,Math.PI/2,0,3.5);
  panel(4,6,9.9,1,-3,-Math.PI/2,0,2.5);
  panel(10,3,0,2,-9.9,0,0,2.2);
  panel(6,4,0,1,9.9,Math.PI,0,2.0);
  const pm=new T.PMREMGenerator(r);const tx=pm.fromScene(env,0.04).texture;pm.dispose();return tx;
};

/* ---------- Tarjetas que se inclinan y aparición al hacer scroll ---------- */
PX.ui=function(){
  if(!reduce&&window.matchMedia&&matchMedia('(hover:hover)').matches){
    document.querySelectorAll('[data-tilt]').forEach(el=>{
      el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
        el.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`;
        el.style.setProperty('--gx',(x+.5)*100+'%');el.style.setProperty('--gy',(y+.5)*100+'%');});
      el.addEventListener('pointerleave',()=>{el.style.transform='';});});
  }
  const els=document.querySelectorAll('.rv');
  if(reduce||!window.IntersectionObserver){els.forEach(e=>e.classList.add('in'));return;}
  document.documentElement.classList.add('rvon');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:0.12});
  els.forEach(e=>io.observe(e));
};
if(typeof window!=='undefined')window.PX=PX;
if(typeof module!=='undefined')module.exports=PX;
})();
