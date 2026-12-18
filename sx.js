/* ===== capas de profundidad ===== */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const L=[...document.querySelectorAll('.depth i')].map(el=>{const cs=getComputedStyle(el);return{el,d:parseFloat(el.style.getPropertyValue('--d'))||.3,y:parseFloat(el.style.getPropertyValue('--y'))||.5,r:Math.random()*360,vr:(Math.random()-.5)*.25,ph:Math.random()*6.28,px:el.classList.contains('px')};});
  const lite=document.documentElement.classList.contains('lite');let fr=0;
  const H2=lite?[]:[...document.querySelectorAll('h2[data-split]')];
  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;},{passive:true});
  function f(t){if(lite&&(fr++&1)){requestAnimationFrame(f);return;}
    const vh0=innerHeight,hk=H2.map(h=>{const b=h.getBoundingClientRect();return (b.bottom<-200||b.top>vh0+200)?null:(b.top+b.height/2-vh0/2)/vh0;});
    mx+=(tx-mx)*.06;my+=(ty-my)*.06;const vh=innerHeight,span=vh+320,sy=scrollY;
    L.forEach(o=>{let y=(o.y*vh-sy*o.d*.9)%span;if(y<0)y+=span;y-=160;const x=-mx*90*o.d,yy=y-my*60*o.d+Math.sin(t/1600+o.ph)*14*o.d;
      o.r+=o.vr;o.el.style.transform=`translate3d(${x}px,${yy}px,0)`+(o.px?` rotate(${o.r}deg) rotateX(${o.r*.7}deg)`:` scale(${.85+o.d*.3})`);});
    H2.forEach((h,i)=>{const k=hk[i];if(k===null)return;h.style.setProperty('--py',(k*-34).toFixed(1)+'px');});
    requestAnimationFrame(f);}
  requestAnimationFrame(f);
})();
/* ===== reels de muestra en carrusel 3D ===== */
(function(){
  const tr=document.querySelector('#reels .rtrack');if(!tr)return;
  const cards=[...tr.querySelectorAll('.rcard')],vids=cards.map(c=>c.querySelector('video')),dots=document.querySelector('#reels .rdots');
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;let act=-1,vis=false,sound=false;
  cards.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Ver reel '+(i+1)+': '+c.querySelector('.cap b').textContent);b.onclick=()=>go(i);dots.appendChild(b);});
  const db=[...dots.children];
  function go(i,inst){i=Math.max(0,Math.min(cards.length-1,i));const c=cards[i];tr.scrollTo({left:c.offsetLeft-(tr.clientWidth-c.offsetWidth)/2,behavior:inst?'auto':'smooth'});}
  function play(){vids.forEach((v,i)=>{if(i===act&&vis){v.muted=!sound;const p=v.play();if(p&&p.catch)p.catch(()=>{});}else{v.pause();v.muted=true;}});
    cards.forEach((c,i)=>{const s=c.querySelector('.snd');s.classList.toggle('muted',!(i===act&&sound));s.setAttribute('aria-label',(i===act&&sound)?'Quitar sonido':'Activar sonido');});}
  function upd(){const r=tr.getBoundingClientRect(),cx=r.left+r.width/2;let best=0,bd=1e9;const gap=parseFloat(getComputedStyle(tr).columnGap)||30;
    const D=cards.map(c=>{const b=c.getBoundingClientRect();return (b.left+b.width/2-cx)/(c.offsetWidth+gap);});
    cards.forEach((c,i)=>{const d=D[i];const a=Math.min(Math.abs(d),2.2);
      if(!red){c.style.transform=`translateZ(${(-a*170).toFixed(1)}px) rotateY(${(Math.max(-2.2,Math.min(2.2,d))*-26).toFixed(1)}deg) scale(${(1-a*.05).toFixed(3)})`;}
      c.style.opacity=(1-a*.28).toFixed(2);c.style.zIndex=String(20-Math.round(a*5));if(Math.abs(d)<bd){bd=Math.abs(d);best=i;}});
    if(best!==act){act=best;cards.forEach((c,i)=>c.classList.toggle('on',i===act));db.forEach((b,i)=>{b.classList.toggle('on',i===act);b.setAttribute('aria-selected',i===act);});play();}}
  let raf=0;tr.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;upd();});},{passive:true});addEventListener('resize',()=>{upd();});
  cards.forEach((c,i)=>{c.addEventListener('click',e=>{if(e.target.closest('.snd'))return;if(i!==act){go(i);return;}const v=vids[i];if(v.paused){v.play().catch(()=>{});}else v.pause();});
    c.querySelector('.snd').addEventListener('click',e=>{e.stopPropagation();if(i!==act){go(i);}sound=!(sound&&i===act);if(i!==act)return;play();});});
  document.querySelector('#reels .rnav.p').onclick=()=>go(act-1);document.querySelector('#reels .rnav.n').onclick=()=>go(act+1);
  new IntersectionObserver(es=>{es.forEach(e=>{vis=e.isIntersecting;play();});},{threshold:.35}).observe(tr);
  requestAnimationFrame(()=>{go(2,true);upd();});
})();
/* ===== asistente Seyatix (guiado, sin costo) ===== */
(function(){
  const R=document.getElementById('sxa');if(!R)return;
  const fab=R.querySelector('.fab'),msgs=R.querySelector('.msgs'),opts=R.querySelector('.opts'),form=R.querySelector('form'),inp=form.querySelector('input');
  const WA='https://wa.me/522721724890?text=';const DEM='https://seyatix.github.io/demos/';
  const NEG=[['cafe','Cafetería'],['rest','Restaurante'],['barber','Barbería o salón'],['tienda','Tienda'],['gym','Gimnasio'],['consul','Consultorio'],['otro','Otro']];
  const NAME={cafe:'cafetería',rest:'restaurante',barber:'barbería o salón',tienda:'tienda',gym:'gimnasio',consul:'consultorio',otro:'negocio'};
  const APPWHY={cafe:'Para tu cafetería: menú digital, pedidos para llevar o tarjeta de sellos.',rest:'Para tu restaurante: menú digital y pedidos que te llegan a WhatsApp.',barber:'Para tu barbería o salón: citas en línea sin llamadas ni mensajes de ida y vuelta.',tienda:'Para tu tienda: catálogo con existencias y pedidos a WhatsApp.',gym:'Para tu gimnasio: horarios, inscripciones y recordatorios.',consul:'Para tu consultorio: citas en línea y recordatorios a tus pacientes.',otro:'La armamos según lo que necesite tu negocio.'};
  const PK={
    maps:{t:'Paquete Presencia (Web + Maps)',p:'$4,500 – $8,500',n:'Pago único + mantenimiento opcional',c:'var(--em)',l:['Landing page de 1 a 3 secciones','Botón directo a tu WhatsApp','Tu negocio en Google y Google Maps'],w:'Lo más rápido para que te encuentren cuando te buscan cerca.'},
    web:{t:'Web de Negocio Completa',p:'$9,000 – $18,000',n:'Pago único',c:'var(--sa)',l:['Servicios, galería, contacto y reseñas','SEO local para salir en búsquedas de tu zona','Formulario de contacto'],w:'Para mostrar todo tu negocio con calma y con buena imagen.'},
    app:{t:'App Web a medida',p:'$15,000 – $40,000+',n:'50% de anticipo y 50% al entregar',c:'var(--am)',l:['Sistema de citas, pedidos o cotizador','Catálogo o menú digital editable','Panel de clientes']},
    reels:{t:'Paquete Reels',p:'$3,500 – $7,500 al mes',n:'Iguala mensual, 4 a 8 reels',c:'var(--ru)',l:['Guion corto con humor que se comparte','Edición dinámica y subtítulos','Listo en 48 horas'],w:'Abajo en la página puedes ver 5 reels de muestra.'},
    todo:{t:'Negocio Completo',p:'$7,500 – $13,000',n:'Pago único, sin mensualidades obligatorias',c:'#f3d98b',l:['Web sencilla','Alta en Google Maps','4 reels de lanzamiento'],w:'El combo para arrancar en internet de una vez.'},
    big:{t:'Sistemas a la medida',p:'$60,000 – $120,000',n:'Por etapas. Desarrollo empresarial desde $250,000 tras un diagnóstico',c:'var(--sa)',l:['Inventario, ventas, sucursales o lo que uses','Usuarios y permisos','Se construye y se paga por etapas'],w:'Primero platicamos para entender tu operación.'}
  };
  const GOALS=[['maps','Que me encuentren en Google'],['web','Una página completa'],['app','Recibir pedidos o citas'],['reels','Crecer en redes con reels'],['todo','Un poco de todo'],['big','Un sistema grande']];
  const FAQ={
    tiempo:'Un reel queda en <b>48 horas</b> y una página en <b>3 a 5 días</b>. Las apps y sistemas dependen de lo que lleven; te damos la fecha antes de empezar.',
    pago:'En páginas y reels primero ves tu <b>muestra gratis</b> y pagas solo si te gusta. En la App Web a medida es <b>50% de anticipo y 50% al entregar</b>. Los sistemas grandes se pagan por etapas.',
    fotos:'No hace falta tener fotos ni videos. Grabas con tu celular como puedas y nosotros lo editamos para que se vea profesional.',
    sirve:'Sí. Lo hacemos para cualquier giro: comida, belleza, salud, tiendas, servicios o lo que vendas.',
    cambios:'Sí. Con el mantenimiento opcional, los cambios de precios, fotos y horarios van incluidos. Sin mantenimiento, cada cambio se cotiza aparte.',
    precios:'Así van los precios: <b>Presencia</b> $4,500 – $8,500 · <b>Web Completa</b> $9,000 – $18,000 · <b>App Web</b> $15,000 – $40,000+ · <b>Reels</b> $3,500 – $7,500 al mes · <b>Combo Negocio Completo</b> $7,500 – $13,000.'
  };
  const S={neg:null,goal:null,last:''};
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function add(html,cls){const d=document.createElement('div');d.className='m '+cls;d.innerHTML=html;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;}
  function me(t){add(esc(t),'me');}
  function bot(html,then){opts.innerHTML='';const ty=document.createElement('div');ty.className='typing';ty.innerHTML='<i></i><i></i><i></i>';msgs.appendChild(ty);msgs.scrollTop=msgs.scrollHeight;
    setTimeout(()=>{ty.remove();if(typeof html==='function')html();else add(html,'bot');if(then)then();},Math.min(1100,380+String(html).length*4));}
  function btns(list){opts.innerHTML='';list.forEach(b=>{let el;if(b.href){el=document.createElement('a');el.href=b.href;if(/^https?:/.test(b.href)){el.target='_blank';el.rel='noopener';}else el.addEventListener('click',()=>close());}else{el=document.createElement('button');el.type='button';el.onclick=()=>{if(b.say)me(b.label);b.go();};}
    el.textContent=b.label;if(b.pri)el.className='pri';opts.appendChild(el);});}
  function ask1(){bot('¡Hola! Soy el asistente de Seyatix. Te ayudo a encontrar lo que tu negocio necesita y cuánto cuesta. <b>¿Qué tipo de negocio tienes?</b>',()=>btns(NEG.map(([k,l])=>({label:l,say:1,go:()=>{S.neg=k;ask2();}}))));}
  function ask2(){bot('¡Va! ¿Qué te gustaría lograr primero con tu '+NAME[S.neg]+'?',()=>btns(GOALS.map(([k,l])=>({label:l,say:1,go:()=>{S.goal=k;rec();}}))));}
  function waText(){const p=PK[S.goal];return 'Hola Seyatix, '+(S.neg&&S.neg!=='otro'?'tengo '+(S.neg==='rest'||S.neg==='gym'||S.neg==='consul'?'un ':'una ')+NAME[S.neg]+' y ':'')+'me interesa '+p.t+' ('+p.p+'). ¿Me mandan una muestra gratis?';}
  function rec(){const p=PK[S.goal];const why=S.goal==='app'?APPWHY[S.neg||'otro']:p.w;
    bot(()=>{add('Te recomiendo esto:','bot');const d=document.createElement('div');d.className='rec';d.style.setProperty('--c',p.c);
      d.innerHTML='<div class="t">'+p.t+'</div><div class="p">'+p.p+'</div><ul>'+p.l.map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="why">'+why+'</div><div style="color:#8f8571;font-size:12.5px;margin-top:6px">'+p.n+'</div>';msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;},
      ()=>btns([{label:'Mandar por WhatsApp',pri:1,href:WA+encodeURIComponent(waText())},{label:'Ver reels de muestra',href:'#reels'},{label:'Ver demos',href:DEM},{label:'Tengo una pregunta',say:1,go:qs},{label:'Empezar de nuevo',go:restart}]));}
  function qs(){bot('Claro, ¿qué quieres saber?',()=>btns([{label:'¿Cuánto tardan?',say:1,go:()=>ans('tiempo')},{label:'¿Cómo pago?',say:1,go:()=>ans('pago')},{label:'¿Necesito fotos?',say:1,go:()=>ans('fotos')},{label:'Precios',say:1,go:()=>ans('precios')},{label:'Hablar con una persona',href:WA+encodeURIComponent('Hola Seyatix, tengo una pregunta sobre sus servicios.')}]));}
  function after(){const b=[{label:'Otra pregunta',go:qs},{label:'Hablar con una persona',href:WA+encodeURIComponent('Hola Seyatix, tengo una pregunta'+(S.last?': '+S.last:'.'))}];if(S.goal)b.unshift({label:'Mandar mi cotización',pri:1,href:WA+encodeURIComponent(waText())});else b.unshift({label:'Ver qué me conviene',pri:1,go:()=>{S.neg?ask2():ask1();}});btns(b);}
  function ans(k){bot(FAQ[k],after);}
  function restart(){msgs.innerHTML='';S.neg=S.goal=null;ask1();}
  const KW=[[/precio|cuest|cobr|cu[aá]nto (sale|es)|costo|tarifa/,()=>ans('precios')],[/tard|tiempo|cu[aá]ndo|d[ií]as|r[aá]pido|entrega/,()=>ans('tiempo')],[/pag|anticipo|tarjeta|transfer|efectivo/,()=>ans('pago')],[/foto|video|grab/,()=>ans('fotos')],[/cambi|actualiz|horario|mantenim/,()=>ans('cambios')],[/sirve|mi giro|cualquier/,()=>ans('sirve')],
    [/reel|tiktok|instagram|redes|facebook/,()=>{S.goal='reels';rec();}],[/google|maps|encuentr|buscar/,()=>{S.goal='maps';rec();}],[/app|pedido|cita|reserv|men[uú]|cat[aá]logo/,()=>{S.goal='app';rec();}],[/sistema|inventario|sucursal|empresa/,()=>{S.goal='big';rec();}],[/p[aá]gina|web|sitio/,()=>{S.goal='web';rec();}],
    [/demo|ejemplo|muestra/,()=>bot('Puedes ver 9 demos funcionando y 5 reels de muestra. Y la muestra de tu negocio te la hacemos gratis.',()=>btns([{label:'Ver demos',href:DEM},{label:'Ver reels',href:'#reels'},{label:'Pedir mi muestra gratis',pri:1,href:WA+encodeURIComponent('Hola Seyatix, quiero una muestra gratis.')}]))],
    [/^(hola|buenas|buenos|hey|qu[eé] tal)/,()=>bot('¡Hola! ¿Qué tipo de negocio tienes?',()=>btns(NEG.map(([k,l])=>({label:l,say:1,go:()=>{S.neg=k;ask2();}}))))],[/gracias/,()=>bot('¡Con gusto! Aquí estoy si necesitas algo más.',after)]];
  form.addEventListener('submit',e=>{e.preventDefault();const t=inp.value.trim();if(!t)return;inp.value='';me(t);S.last=t;const n=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const hit=KW.find(([re])=>re.test(t.toLowerCase())||re.test(n));if(hit){hit[1]();return;}
    bot('Esa pregunta mejor te la contesta una persona del equipo. Te la mando lista por WhatsApp:',()=>btns([{label:'Enviar mi pregunta',pri:1,href:WA+encodeURIComponent('Hola Seyatix, tengo una pregunta: '+t)},{label:'Ver opciones',go:qs}]));});
  let started=false;
  function open(){R.classList.add('open');R.classList.remove('hinted');fab.setAttribute('aria-expanded','true');if(!started){started=true;ask1();}setTimeout(()=>{if(matchMedia('(hover:hover)').matches)inp.focus({preventScroll:true});},350);}
  function close(){R.classList.remove('open');fab.setAttribute('aria-expanded','false');}
  fab.addEventListener('click',()=>R.classList.contains('open')?close():open());R.querySelector('.hd .x').addEventListener('click',close);
  addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  setTimeout(()=>{if(!started)R.classList.add('hinted');setTimeout(()=>R.classList.remove('hinted'),7000);},6000);
})();

/* ===== Giros: ¿Tienes una cafetería? Mira esto ===== */
(function(){
  var sec=document.getElementById('giros'); if(!sec) return;
  var WA='https://wa.me/522721724890?text=';
  var G=[
    {k:'cafeteria',n:'Cafetería',a:'una cafetería',c:'var(--sa)',reel:'ad-cafeteria',demo:'demos/grano-lento/',
     t:'Que tus clientes vuelvan por su café',
     l:['Menú digital con QR y fotos que se antojan','Tarjeta de sellos en el celular: al décimo café, uno gratis','Pedidos para llevar que te llegan a WhatsApp','Reels con humor que la gente comparte'],
     p:'Negocio Completo',$:'$7,500 – $13,000 pago único'},
    {k:'restaurante',n:'Restaurante',a:'un restaurante',c:'var(--ru)',reel:'ad-restaurante',demo:'demos/sazon-47/',
     t:'Mesas llenas y menos “¿ya mero?”',
     l:['Menú QR en cada mesa, fácil de cambiar','Página con fotos, horario y ubicación en Google Maps','Pedidos para llevar directo a tu WhatsApp','Reels que antojan a toda la ciudad'],
     p:'Web de Negocio Completa',$:'$9,000 – $18,000 pago único'},
    {k:'barberia',n:'Barbería o salón',a:'una barbería',c:'var(--em)',reel:'ad-barberia',demo:'demos/ferro/',
     t:'Agenda llena sin contestar mensajes todo el día',
     l:['App de citas: servicio, barbero, día y hora','Recordatorio para que no te dejen plantado','Galería de cortes para que elijan antes de llegar','Reels de antes y después'],
     p:'App Web a medida',$:'$15,000 – $40,000+'},
    {k:'gym',n:'Gimnasio',a:'un gimnasio',c:'var(--am)',reel:'ad-gimnasio',demo:'demos/ferrox/',
     t:'Que tus socios no dejen de ir',
     l:['App con racha de asistencia y retos del mes','Planes y precios claros para inscribirse','Recordatorio cuando un socio deja de ir','Reels motivadores para atraer gente nueva'],
     p:'App Web a medida',$:'$15,000 – $40,000+'},
    {k:'floreria',n:'Florería',a:'una florería',c:'#e889b5',reel:'ad-floreria',demo:'demos/brotea-pedidos/',
     t:'Que te pidan flores aunque ya hayas cerrado',
     l:['Catálogo de ramos con precio y foto','Pedidos con entrega el mismo día por WhatsApp','Recordatorio de fechas especiales para tus clientes','Reels para San Valentín, 10 de mayo y aniversarios'],
     p:'App Web a medida',$:'$15,000 – $40,000+'},
    {k:'hotel',n:'Hotel',a:'un hotel',c:'#6fc3d8',reel:'ad-hotel',demo:'demos/casa-neblina/',
     t:'Reservas directas, sin pagar comisión',
     l:['Página con habitaciones, fotos y precios','Botón para apartar por WhatsApp','Ficha en Google Maps con reseñas','Reels de tus vistas y tus cuartos'],
     p:'Web de Negocio Completa',$:'$9,000 – $18,000 pago único'},
    {k:'autos',n:'Taller o autolavado',a:'un taller o autolavado',c:'#9aa7b8',reel:'ad-autos',demo:'demos/kroma/',
     t:'Que te encuentren cuando buscan en Google',
     l:['Página con servicios y precios','Que salgas en Google Maps cuando buscan cerca','Botón para agendar o cotizar por WhatsApp','Reels de antes y después de cada carro'],
     p:'Paquete Presencia (Web + Maps)',$:'$4,500 – $8,500 pago único'}
  ];
  var tabs=sec.querySelector('.gtabs'),panel=sec.querySelector('.gpanel'),phone=sec.querySelector('.gphone'),
      vid=phone.querySelector('video'),ifr=phone.querySelector('iframe'),snd=phone.querySelector('.snd'),
      sw=phone.querySelectorAll('.gsw button'),info=sec.querySelector('.ginfo'),
      cur=0,view='reel',seen=false;
  G.forEach(function(g,i){
    var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.style.setProperty('--c',g.c);
    b.innerHTML='<i aria-hidden="true"></i>'+g.n;b.addEventListener('click',function(){set(i,true)});tabs.appendChild(b);
  });
  function play(){ if(view==='reel'&&seen&&!vid.hidden){var p=vid.play();if(p&&p.catch)p.catch(function(){});} }
  function setView(v){
    view=v; sw.forEach(function(b){b.classList.toggle('on',b.dataset.v===v)});
    phone.classList.toggle('web',v==='web');
    if(v==='web'){ vid.pause(); var g=G[cur]; if(ifr.getAttribute('data-k')!==g.k){ifr.src=g.demo;ifr.setAttribute('data-k',g.k);} }
    else play();
  }
  function set(i,user){
    cur=i;var g=G[i];
    tabs.querySelectorAll('button').forEach(function(b,j){b.classList.toggle('on',j===i);b.setAttribute('aria-selected',j===i)});
    panel.style.setProperty('--c',g.c);
    info.classList.remove('gswap');void info.offsetWidth;info.classList.add('gswap');
    info.querySelector('.gq').textContent='¿Tienes '+g.a+'? Mira esto';
    info.querySelector('.gt').textContent=g.t;
    info.querySelector('.gl').innerHTML=g.l.map(function(x){return '<li>'+x+'</li>'}).join('');
    info.querySelector('.gpk b').textContent=g.p;
    info.querySelector('.gpk em').textContent=g.$;
    var wa=info.querySelector('.gwa');wa.textContent='Lo quiero para mi '+g.n.toLowerCase().replace(' o salón','').replace('taller o autolavado','negocio');
    wa.href=WA+encodeURIComponent('Hola Seyatix, tengo '+g.a+' y me interesa '+g.p+' ('+g.$+'). ¿Me mandan una muestra gratis?');
    var dm=info.querySelector('.gdemo');dm.href=g.demo;
    sw[0].hidden=!g.reel;
    if(g.reel){vid.hidden=false;vid.poster='reels/'+g.reel+'.jpg';vid.src='reels/'+g.reel+'.mp4';vid.muted=true;snd.classList.add('muted');snd.setAttribute('aria-label','Activar sonido');}
    else{vid.pause();vid.hidden=true;vid.removeAttribute('src');}
    ifr.removeAttribute('data-k');
    setView(g.reel?(user&&view==='web'?'web':'reel'):'web');
  }
  sw.forEach(function(b){b.addEventListener('click',function(){setView(b.dataset.v)})});
  snd.addEventListener('click',function(){vid.muted=!vid.muted;snd.classList.toggle('muted',vid.muted);snd.setAttribute('aria-label',vid.muted?'Activar sonido':'Quitar sonido');if(!vid.muted)play();});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){seen=e.isIntersecting;if(seen)play();else vid.pause();})},{threshold:.3}).observe(phone);
  } else { seen=true; }
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!rm&&window.matchMedia&&matchMedia('(pointer:fine)').matches){
    panel.addEventListener('mousemove',function(e){var r=phone.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;
      phone.querySelector('.ph').style.setProperty('--gy',(x*14).toFixed(2)+'deg');phone.querySelector('.ph').style.setProperty('--gx',(-y*10).toFixed(2)+'deg');});
    panel.addEventListener('mouseleave',function(){var p=phone.querySelector('.ph');p.style.setProperty('--gy','0deg');p.style.setProperty('--gx','0deg');});
  }
  set(0,false);
})();
