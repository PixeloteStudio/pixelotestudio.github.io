/* Seyatix motion kit: fondo animado, revelados, texto, contadores, botones */
(function(){
const W=typeof window!=='undefined'?window:null;if(!W)return;
const reduce=!!(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const hover=!!(W.matchMedia&&matchMedia('(hover:hover)').matches);
const M={};
let probe=null;function css(n,f){if(!probe){probe=document.createElement('i');probe.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';document.body.appendChild(probe);}
  probe.style.color=f;probe.style.color='var('+n+','+f+')';return getComputedStyle(probe).color||f;}
function rgb(c){const d=document.createElement('canvas').getContext('2d');if(!d)return[128,128,128];d.fillStyle='#000';d.fillStyle=c;const s=d.fillStyle;
  if(s[0]==='#'){return[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];}
  const m=s.match(/[\d.]+/g)||[128,128,128];return[+m[0],+m[1],+m[2]];}

/* ---------- fondo animado ---------- */
M.bg=function(){
  const mode=document.body.dataset.bg||'studio';
  const cv=document.createElement('canvas');cv.id='bgfx';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  const ctx=cv.getContext('2d');if(!ctx)return;
  const lite=document.documentElement.classList.contains('lite');let fr=0,lw=0;let w=0,h=0,dpr=1,pal={},parts=[],mx=.5,my=.5,tmx=.5,tmy=.5,sy=0,t=0,run=true;
  function readPal(){pal={base:rgb(css('--bg0','#111')),a:rgb(css('--bgA','#e5232b')),b:rgb(css('--bgB','#ffb703')),c:rgb(css('--bgC','#5b2bff')),dot:rgb(css('--dot','#ffffff'))};const B=pal.base;pal.dark=(B[0]*.3+B[1]*.59+B[2]*.11)<110;}
  function size(){if(lite&&lw===innerWidth&&parts.length)return;lw=innerWidth;dpr=lite?1:Math.min(W.devicePixelRatio||1,1.5);w=innerWidth;h=lite?Math.max(innerHeight,(screen&&screen.height)||0):innerHeight;cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.round(Math.min(lite?16:70,w*h/16000));parts=[];for(let i=0;i<n;i++)parts.push(np(true));}
  function np(any){return{x:Math.random()*w,y:any?Math.random()*h:h+20,z:.3+Math.random()*.9,s:2+Math.random()*5,r:Math.random()*6.28,vr:(Math.random()-.5)*.02,ph:Math.random()*6.28,c:Math.random()};}
  const blobs=[{k:'a',x:.15,y:.2,r:.55,sx:.13,sy:.09,f:.00021},{k:'b',x:.85,y:.3,r:.45,sx:.1,sy:.14,f:.00017},{k:'c',x:.5,y:.85,r:.6,sx:.16,sy:.08,f:.00013},{k:'a',x:.9,y:.9,r:.4,sx:.08,sy:.12,f:.00025}];
  function frame(now){
    if(lite&&run&&(fr++&1)){requestAnimationFrame(frame);return;}
    t=now||0;mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
    const B=pal.base;ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgb(${B[0]},${B[1]},${B[2]})`;ctx.fillRect(0,0,w,h);
    const big=Math.max(w,h);
    ctx.globalCompositeOperation=pal.dark?'lighter':'source-over';
    blobs.forEach((b,i)=>{const C=pal[b.k];const x=(b.x+Math.sin(t*b.f+i)*b.sx+(mx-.5)*.06*(i%2?1:-1))*w;const y=(b.y+Math.cos(t*b.f*1.3+i*2)*b.sy+(my-.5)*.06)*h-sy*.08*(i+1)%h;
      const g=ctx.createRadialGradient(x,y,0,x,y,b.r*big);const al=pal.dark?.34:.30;
      g.addColorStop(0,`rgba(${C[0]},${C[1]},${C[2]},${al})`);g.addColorStop(1,`rgba(${C[0]},${C[1]},${C[2]},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);});
    ctx.globalCompositeOperation='source-over';
    // rayo de luz que barre
    const sw=((t*.00006)%1.6-.3)*w;const lg=ctx.createLinearGradient(sw-200,0,sw+200,h*.6);const D=pal.dot;
    lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,`rgba(${D[0]},${D[1]},${D[2]},${pal.dark?.05:.10})`);lg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=lg;ctx.fillRect(0,0,w,h);
    // partículas
    parts.forEach(p=>{p.y-=.25*p.z+(mode==='cafe'?.15:0);p.x+=Math.sin(t*.0006+p.ph)*.25*p.z;p.r+=p.vr;
      if(p.y<-30){Object.assign(p,np(false));}
      const px=p.x+(mx-.5)*40*p.z,py=(p.y-sy*.15*p.z)%(h+60);const yy=py<-30?py+h+60:py;
      const tw=.45+.55*Math.sin(t*.002+p.ph);const C=p.c<.5?pal.a:(p.c<.8?pal.b:pal.dot);
      ctx.save();ctx.translate(px,yy);ctx.rotate(p.r);ctx.globalAlpha=(pal.dark?.55:.45)*tw*p.z;ctx.fillStyle=`rgb(${C[0]},${C[1]},${C[2]})`;
      if(mode==='studio'){const s=p.s*1.4;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(-s/2,-s/2,s,s,s*.25);else ctx.rect(-s/2,-s/2,s,s);ctx.fill();}
      else if(mode==='cafe'){if(p.c<.55){ctx.beginPath();ctx.ellipse(0,0,p.s*1.1,p.s*.7,0,0,6.28);ctx.fill();ctx.globalAlpha*=.6;ctx.strokeStyle=`rgb(${B[0]},${B[1]},${B[2]})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-p.s*.8,0);ctx.quadraticCurveTo(0,p.s*.35,p.s*.8,0);ctx.stroke();}
        else{ctx.globalAlpha*=.5;ctx.beginPath();ctx.arc(0,0,p.s*1.6,0,6.28);ctx.fill();}}
      else{const s=p.s*.9;ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*.25,-s*.25);ctx.lineTo(s,0);ctx.lineTo(s*.25,s*.25);ctx.lineTo(0,s);ctx.lineTo(-s*.25,s*.25);ctx.lineTo(-s,0);ctx.lineTo(-s*.25,-s*.25);ctx.closePath();ctx.fill();}
      ctx.restore();});
    // hilos de vapor (café) o franjas (barbería)
    if(mode==='cafe'){ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.beginPath();const bx=w*(.2+k*.3);for(let y=h;y>-20;y-=12){const x=bx+Math.sin(y*.012+t*.0009+k*2)*30+Math.sin(y*.004+t*.0004)*40;y===h?ctx.moveTo(x,y):ctx.lineTo(x,y);}
      ctx.strokeStyle=`rgba(${D[0]},${D[1]},${D[2]},${pal.dark?.05:.12})`;ctx.stroke();}}
    if(mode==='barber'){ctx.save();ctx.globalAlpha=pal.dark?.045:.06;ctx.fillStyle=`rgb(${pal.a[0]},${pal.a[1]},${pal.a[2]})`;const off=(t*.02+sy*.2)%120;ctx.translate(-off,0);for(let x=-h;x<w+h+120;x+=120){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+40,0);ctx.lineTo(x+40-h*.6,h);ctx.lineTo(x-h*.6,h);ctx.fill();}ctx.restore();}
    if(run)requestAnimationFrame(frame);
  }
  readPal();size();
  addEventListener('resize',size);
  addEventListener('pointermove',e=>{tmx=e.clientX/w;tmy=e.clientY/h;},{passive:true});
  addEventListener('scroll',()=>{sy=scrollY;},{passive:true});
  if(W.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>setTimeout(readPal,50));
  new MutationObserver(()=>setTimeout(readPal,50)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  document.addEventListener('visibilitychange',()=>{const v=!document.hidden;if(v&&!run&&!reduce){run=true;requestAnimationFrame(frame);}else run=v&&!reduce;});
  if(reduce){run=false;frame(4000);}else requestAnimationFrame(frame);
};

/* ---------- texto letra por letra ---------- */
M.split=function(root){
  (root||document).querySelectorAll('[data-split]:not(.sdone)').forEach(el=>{
    let i=0;const walk=n=>{[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){const frag=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(wd=>{
          if(!wd)return;if(/^\s+$/.test(wd)){frag.appendChild(document.createTextNode(' '));return;}
          const ws=document.createElement('span');ws.className='sw';[...wd].forEach(ch=>{const s=document.createElement('span');s.className='sl';s.textContent=ch;s.style.setProperty('--i',i++);ws.appendChild(s);});frag.appendChild(ws);});
        c.replaceWith(frag);}
      else if(c.nodeType===1&&!c.classList.contains('sl'))walk(c);});};
    el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());walk(el);el.classList.add('sdone');
    el.querySelectorAll('.sw').forEach(s=>s.setAttribute('aria-hidden','true'));});
};

/* ---------- revelados, contadores, dibujos ---------- */
let io=null;
function count(el){const to=parseFloat(el.dataset.count),dur=1400,pre=el.dataset.pre||'',suf=el.dataset.suf||'',dec=+(el.dataset.dec||0),st=performance.now();
  const f=n=>{const k=Math.max(0,Math.min(1,(n-st)/dur)),e=1-Math.pow(1-k,3);el.textContent=pre+(to*e).toLocaleString('es-MX',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);}
M.observe=function(root){
  const r=root||document;
  r.querySelectorAll('[data-stagger]').forEach(p=>{[...p.children].forEach((c,i)=>{if(!c.classList.contains('rv')){c.classList.add('rv');if(p.dataset.stagger)c.dataset.rv=c.dataset.rv||p.dataset.stagger;}c.style.setProperty('--d',i);});});
  r.querySelectorAll('.draw').forEach(s=>s.querySelectorAll('path,line,circle,polyline').forEach(p=>{try{p.style.setProperty('--len',Math.ceil(p.getTotalLength()))}catch(e){}}));
  const els=r.querySelectorAll('.rv,[data-split],[data-count],.draw');
  if(reduce||!W.IntersectionObserver){els.forEach(e=>{e.classList.add('in');if(e.dataset.count)e.textContent=(e.dataset.pre||'')+(+e.dataset.count).toLocaleString('es-MX')+(e.dataset.suf||'');});return;}
  document.documentElement.classList.add('mo');
  io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const el=e.target;el.classList.add('in');if(el.dataset.count&&!el.dataset.cd){el.dataset.cd=1;count(el);}io.unobserve(el);}}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
  els.forEach(e=>{if(!e.classList.contains('in'))io.observe(e);});
};

/* ---------- interacción ---------- */
M.interact=function(){
  const prog=document.getElementById('prog');
  const par=[...document.querySelectorAll('[data-speed]')];
  let tick=false;const onScroll=()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.transform=`scaleX(${max>0?y/max:0})`;
    if(!reduce)par.forEach(el=>{el.style.transform=`translate3d(0,${(y*parseFloat(el.dataset.speed)).toFixed(1)}px,0)`;});
    document.body.classList.toggle('scrolled',y>30);});};
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  document.addEventListener('pointerdown',e=>{const b=e.target.closest('.rip');if(!b||reduce)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2;const i=document.createElement('i');i.className='rp';
    i.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.appendChild(i);setTimeout(()=>i.remove(),650);});
  if(!hover||reduce)return;
  document.querySelectorAll('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.22}px,${(e.clientY-r.top-r.height/2)*.3}px)`;});
    b.addEventListener('pointerleave',()=>{b.style.transform='';});});
  document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.spot');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px');},{passive:true});
  document.querySelectorAll('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
      el.style.transform=`perspective(900px) rotateY(${x*9}deg) rotateX(${-y*9}deg) translateY(-6px)`;el.style.setProperty('--gx',(x+.5)*100+'%');el.style.setProperty('--gy',(y+.5)*100+'%');});
    el.addEventListener('pointerleave',()=>{el.style.transform='';});});
};
M.bump=function(el){if(!el||reduce)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');};
M.type=function(){document.querySelectorAll('[data-type]').forEach(el=>{const words=el.dataset.type.split('|');if(reduce){el.textContent=words[0];return;}let wi=0,ci=0,del=false;
  const step=()=>{const wd=words[wi];el.textContent=wd.slice(0,ci);if(!del&&ci<wd.length){ci++;setTimeout(step,70);}else if(!del){del=true;setTimeout(step,1600);}else if(ci>0){ci--;setTimeout(step,35);}else{del=false;wi=(wi+1)%words.length;setTimeout(step,250);}};step();});};
M.init=function(){if(document.body.dataset.bg!=='none')M.bg();M.split();M.observe();M.interact();M.type();};
W.PXM=M;
})();
