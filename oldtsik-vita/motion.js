'use strict';
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const control = document.querySelector('.motion-toggle');
  let paused = preference.matches;

  const canvas = document.querySelector('canvas.atmosphere');
  const context = canvas.getContext('2d');
  const sky = document.querySelector('.hero');
  const portrait = matchMedia('(max-width: 700px)');
  const tau = Math.PI * 2;
  const random = Math.random;
  let width, height, frame = 0, previous = 0, elapsed = 0;
  let cursorX = -1000, cursorY = -1000, cursorPower = 0;
  let density = 1, slowFrames = 0;
  const stars = [], comets = [];

  // Bake the halo and the fine rays once; no live shadow filters per particle.
  function makeSprite(color, rays) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = rays ? 96 : 48;
    const g = tile.getContext('2d');
    const r = tile.width / 2;
    const glow = g.createRadialGradient(r,r,0,r,r,r);
    glow.addColorStop(0,'#ffffff');
    glow.addColorStop(.095,'#edfcff');
    glow.addColorStop(.19,color + 'db');
    glow.addColorStop(.38,color + '58');
    glow.addColorStop(.7,color + '18');
    glow.addColorStop(1,color + '00');
    g.fillStyle = glow;
    g.fillRect(0,0,r*2,r*2);
    if (rays) {
      g.translate(r,r);
      g.fillStyle = '#f3ffff';
      g.beginPath();
      for (let i=0;i<8;i++) {
        const a = tau*i/8;
        const length = i%2 ? 2.4 : (i%4 ? r : r*.75);
        g.lineTo(Math.cos(a)*length,Math.sin(a)*length);
      }
      g.closePath(); g.fill();
    }
    return tile;
  }
  const colors = ['#63dfff','#91aaff','#d6a1ff','#ffcb88'];
  const halos = colors.map(c => makeSprite(c,false));
  const flares = colors.map(c => makeSprite(c,true));
  function stamp(tile,x,y,d,alpha) {
    context.globalAlpha = Math.min(1,Math.max(0,alpha));
    context.drawImage(tile,x-d/2,y-d/2,d,d);
  }
  function size() {
    width = Math.max(1,canvas.clientWidth);
    height = Math.max(1,canvas.clientHeight);
    const ratio = Math.min(devicePixelRatio || 1,1.5,Math.sqrt(2500000/(width*height)));
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    context.setTransform(ratio,0,0,ratio,0,0);
    const amount = portrait.matches ? 48 : 120;
    while (stars.length < amount) {
      const i = stars.length;
      // Three depth planes: distant dust, rising blue sparks and near stars.
      const z = i%19 === 0 ? 2 : i%3 === 0 ? 1 : 0;
      stars.push({x:random(),y:random(),z,phase:random()*tau,
        color:i%11===0 ? 3 : i%5===0 ? 2 : i%2,
        speed:(.65+random()*.8)*[7,16,28][z],
        diameter:[3+random()*4,6+random()*5,11+random()*10][z]});
    }
    stars.length = amount;
    comets.length = 0;
    const count = 1;
    for (let i=0;i<count;i++) {
      comets.push({age:-2,life:1.2+random()*.8,x:.35+random()*.8,y:random()*.77,angle:.32+random()*.38});
    }
    if (!paused && !document.hidden) paint(0);
  }
  function streak(x,y,dx,dy,alpha,col) {
    const tail = context.createLinearGradient(x,y,x+dx,y+dy);
    tail.addColorStop(0,'#ffffff');tail.addColorStop(.17,colors[col]);tail.addColorStop(1,colors[col]+'00');
    context.strokeStyle = tail;
    context.globalAlpha = alpha;
    context.lineWidth = 1.35;
    context.beginPath();context.moveTo(x,y);context.lineTo(x+dx,y+dy);context.stroke();
    stamp(flares[col],x,y,17,alpha);
  }
  function paint(dt) {
    elapsed += dt;
    const time = elapsed;
    const warm = sky.dataset.sky === '2' && scrollY < sky.offsetHeight;
    const scale = portrait.matches ? .76 : 1;
    context.clearRect(0,0,width,height);
    context.globalCompositeOperation = 'lighter';
    const wind = 5 + Math.sin(time*.45)*8;
    cursorPower *= Math.exp(-dt*1.9);
    for (let i=0;i<Math.floor(stars.length*density);i++) {
      const s = stars[i];
      const pulse = .5+.5*Math.sin(time*(.85+s.z*.36)+s.phase);
      s.y -= s.speed*dt/height;
      s.x += (wind + Math.sin(time*.65+s.phase)*9)*(s.z+1)*.46*dt/width;
      if (s.y < -.04) { s.y = 1.04; s.x=random(); }
      if (s.x > 1.04) s.x=-.04;
      if (s.x < -.04) s.x=1.04;
      let x=s.x*width, y=s.y*height;
      const dx=x-cursorX, dy=y-cursorY;
      const field=cursorPower*Math.max(0,1-(dx*dx+dy*dy)/42000);
      x+=dy*field*.45;y-=dx*field*.45;
      const d=s.diameter*scale*(.78+.48*pulse+.25*field);
      const color=warm && i%3 ? 3 : s.color;
      const alpha=.28+.48*pulse+.12*field;
      stamp(s.z===2 ? flares[color] : halos[color],x,y,d,alpha);
    }
    for (const c of comets) {
      c.age+=dt;
      if (c.age>c.life) { c.age=-(6+random()*6); c.x=.3+random()*.86; c.y=random()*.72; }
      if (c.age<0) continue;
      const k=c.age/c.life, travel=(.4+.15*k)*width*k;
      const x=c.x*width-travel, y=c.y*height+travel*c.angle;
      const tail=Math.min(width*.17,135)*Math.sin(k*Math.PI);
      if(tail>1) streak(x,y,tail,-tail*c.angle,.63*Math.sin(k*Math.PI),warm?3:0);
    }
    context.globalAlpha=1;
    context.globalCompositeOperation='source-over';
  }
  function draw(now) {
    frame=0;
    if (paused || document.hidden || !context) return;
    const interval=previous ? now-previous : 0;
    if (interval && interval<15) {run();return;}
    previous=now;
    // Reduce drawing load after sustained slow frames, never on a single hitch.
    slowFrames=interval>40 ? slowFrames+1 : Math.max(0,slowFrames-1);
    if(slowFrames>24){density=Math.max(.55,density-.15);slowFrames=0;}
    else if(interval>0 && interval<24) density=Math.min(1,density+.001);
    paint(Math.min(interval/1000,.05));
    run();
  }
  function run() {
    if(!frame && !paused && !document.hidden && context) frame=requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);frame=0;previous=0;
    if (paused || document.hidden) {
      context?.clearRect(0,0,width,height);
    } else run();
  }
  function apply() {
    document.body.classList.toggle('motion-paused',paused);
    control.setAttribute('aria-pressed',String(paused));
    control.setAttribute('aria-label',window.siteI18n.t(paused?'开启页面动效':'暂停页面动效'));
    control.textContent=window.siteI18n.t(paused?'开启动效':'暂停动效');
    sync();
  }
  new IntersectionObserver(([entry])=>{
    canvas.classList.toggle('reading',!entry.isIntersecting);
  },{ threshold:0 }).observe(sky);
  document.addEventListener('pointermove',event=>{
    if(paused || !finePointer.matches)return;
    cursorX=event.clientX;cursorY=event.clientY;cursorPower=1;
  },{passive:true});
  document.addEventListener('click',event=>{
    if(event.target.closest('.motion-toggle,dialog'))return;
  });
  control.addEventListener('click',()=>{paused=!paused;apply();});
  preference.addEventListener('change',()=>{paused=preference.matches;apply();});
  document.addEventListener('languagechange',apply);
  document.addEventListener('visibilitychange',sync);
  if(context){size();new ResizeObserver(size).observe(canvas);}
  document.querySelectorAll('[data-tilt]').forEach(el=>{
    let pointerFrame=0;
    el.addEventListener('pointermove',event=>{
      if(paused||!finePointer.matches||pointerFrame)return;
      const x=event.clientX,y=event.clientY;
      pointerFrame=requestAnimationFrame(()=>{const b=el.getBoundingClientRect();el.style.setProperty('--tilt-x',`${-(y-b.top-b.height/2)/b.height*7}deg`);el.style.setProperty('--tilt-y',`${(x-b.left-b.width/2)/b.width*9}deg`);el.style.setProperty('--shine-x',`${(x-b.left)/b.width*100}%`);pointerFrame=0;});
    });
    el.addEventListener('pointerleave',()=>{cancelAnimationFrame(pointerFrame);pointerFrame=0;el.style.setProperty('--tilt-x','0deg');el.style.setProperty('--tilt-y','0deg');});
  });
  const hero=document.querySelector('.hero');
  if(hero){let pointerFrame=0;hero.addEventListener('pointermove',e=>{if(paused||!finePointer.matches||pointerFrame)return;const x=e.clientX,y=e.clientY;pointerFrame=requestAnimationFrame(()=>{const b=hero.getBoundingClientRect();hero.style.setProperty('--parallax-x',`${(x-b.left-b.width/2)*.018}px`);hero.style.setProperty('--parallax-y',`${(y-b.top-b.height/2)*.012}px`);hero.style.setProperty('--pointer-x',`${(x-b.left)/b.width*100}%`);hero.style.setProperty('--pointer-y',`${(y-b.top)/b.height*100}%`);pointerFrame=0;});});hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--parallax-x','0px');hero.style.setProperty('--parallax-y','0px');});}
  let scrollFrame=0;
  function progress(){const range=document.documentElement.scrollHeight-innerHeight;document.querySelector('.reading-progress').style.transform=`scaleX(${range>0?scrollY/range:0})`;scrollFrame=0;}
  addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(progress);},{passive:true});addEventListener('resize',progress);progress();
  if(!preference.matches&&'IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('motion-visible');reveal.unobserve(e.target);}}),{threshold:.1});
    document.querySelectorAll('.project-layout,.measurements,.plates a,.section-heading,.instructions').forEach((el,i)=>{el.classList.add('motion-reveal');el.style.setProperty('--reveal-delay',`${i%2*90}ms`);reveal.observe(el);});
  }
  apply();
})();
