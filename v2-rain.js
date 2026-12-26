(() => {
 'use strict';
 const assetKey=asset=>asset.src.replace(/-\d+\.(webp|jpe?g|png)$/i,'');
 const assets=[...new Map((window.V2_FEED||window.PORTFOLIO.feed).map(asset=>[assetKey(asset),asset])).values()];
 const stage=document.createElement('div');stage.className='image-rain-stage';stage.setAttribute('aria-label','Photographs gently falling in 3D');
 const space=document.createElement('div');space.className='image-rain-space';stage.append(space);document.body.append(stage);
 const control=document.createElement('button');control.type='button';control.className='rain-motion';document.body.append(control);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduced.matches,active=false,frame=0,last=0,clock=0,mouse=0,width=0,height=0,menuEdge=0,bumps=0;
 let deck=[],cursor=0,cards=[];
 const rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const recent=[];
 function next(current){
  const used=new Set(cards.filter(card=>card!==current&&card.asset).map(card=>assetKey(card.asset)));
  for(let attempts=0;attempts<assets.length*3;attempts++){
   if(cursor>=deck.length){deck=[...assets];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}cursor=0;}
   const asset=deck[cursor++],key=assetKey(asset);
   if(used.has(key)||recent.includes(key))continue;
   recent.push(key);if(recent.length>Math.min(24,Math.floor(assets.length/3)))recent.shift();return asset;
  }
  return assets.find(asset=>!used.has(assetKey(asset)))||assets[0];
 }

 function fit(c){
  // Every face has the same apparent square size before its 3D tilt.
  const side=Math.min(250,Math.max(145,innerWidth*.18),innerHeight*.30);
  const perspective=innerWidth<=760?800:1050;
  const depthScale=perspective/(perspective-c.z);
  c.w=c.h=side/depthScale;
  c.node.style.width=c.w+'px';c.node.style.height=c.h+'px';
 }
 function appearance(c){const asset=next(c);c.asset=asset;c.sizeSeed=Math.random();c.img.src=asset.srcset?asset.srcset.split(',')[0].trim().split(' ')[0]:asset.src;c.img.alt='Visual work by Tom Galle';fit(c);}
 function zone(c){return c.fringe?{left:width*.04,right:width*.96}:{left:menuEdge,right:width*.955};}

 function projection(c){const perspective=innerWidth<=760?800:1050,z=c.z+Math.sin(clock*.25+c.phase)*24,s=perspective/(perspective-z);return{x:width/2+c.x*s,y:height*.42+(c.y+c.h/2-height*.42)*s,w:c.w*s,h:c.h*s,s,z};}
 function placeScreen(c,x,y){const s=projection(c).s;c.x=(x-width/2)/s;c.y=height*.42+(y-height*.42)/s-c.h/2;c.anchor=c.x;}
 function create(i){const node=document.createElement('div');node.className='rain-card';const front=document.createElement('div');front.className='rain-card-front';const img=new Image();img.decoding='async';front.append(img);const back=document.createElement('div');back.className='rain-card-back';back.setAttribute('aria-hidden','true');node.append(front,back);['top','bottom','left','right'].forEach(side=>{const edge=document.createElement('div');edge.className='rain-card-edge rain-card-edge--'+side;edge.setAttribute('aria-hidden','true');node.append(edge);});space.append(node);const c={node,img,w:200,h:200,y:0,x:0,anchor:0,z:[-320,-145,30][i%3]+rand(-28,28),phase:rand(0,Math.PI*2),phase2:rand(0,Math.PI*2),speed:rand(64,112),flutter:rand(.4,.7),tilt:rand(-6,6),vx:0,vy:0,wobble:0,spin:0,contactUntil:0,prevSway:0,fringe:i%7===0};appearance(c);return c;}
 function distribute(){const cols=Math.max(2,Math.round(Math.sqrt(cards.length*width/height))),rows=Math.ceil(cards.length/cols);cards.forEach((c,i)=>{const column=(i%cols)+(Math.floor(i/cols)%2?.18:0);const band=zone(c);const x=band.left+(column+.5+rand(-.16,.16))*(band.right-band.left)/cols;const y=(Math.floor(i/cols)+.5+rand(-.14,.14))*height/rows;placeScreen(c,clamp(x,c.w*.25,width-c.w*.25),y);c.prevSway=Math.sin(clock*c.flutter+c.phase)*(innerWidth<=760?18:35);});}
 function respawn(c){appearance(c);c.z=[-320,-145,30][Math.floor(Math.random()*3)]+rand(-28,28);fit(c);c.vx=0;c.vy=0;c.wobble=0;c.spin=0;const projected=projection(c);let bestX=width/2,best=-Infinity;const top=-projected.h*.6-40;for(let i=0;i<32;i++){const band=zone(c);const x=rand(Math.max(projected.w*.3,band.left),Math.max(projected.w*.3,Math.min(width-projected.w*.3,band.right)));let score=Infinity;cards.forEach(other=>{if(other===c)return;const q=projection(other);const dx=(x-q.x)/(projected.w*.5+q.w*.5+35),dy=(top-q.y)/(projected.h*.5+q.h*.5+35);score=Math.min(score,dx*dx+dy*dy);});if(score>best){best=score;bestX=x;}}placeScreen(c,bestX,top);c.prevSway=Math.sin(clock*c.flutter+c.phase)*(innerWidth<=760?18:35);}
 // Soft contact approximation for nearby panels: glide apart and briefly rock.
 function collide(a,b,dt,now){
  const dz=Math.abs(a.z-b.z),dx=a.x-b.x,dy=a.y+a.h/2-b.y-b.h/2;
  if(dz>185)return false;
  const rx=(a.w+b.w)*.40,ry=(a.h+b.h)*.39;
  const distance=Math.sqrt(dx*dx/(rx*rx)+dy*dy/(ry*ry));if(distance>=1)return false;
  const length=Math.hypot(dx,dy)||1,nx=length===1&&dx===0&&dy===0?1:dx/length,ny=dy/length;
  const overlap=(1-distance)*Math.min(rx,ry);
  const separation=Math.min(8,overlap*.65*dt);a.x+=nx*separation;b.x-=nx*separation;a.y+=ny*separation*.3;b.y-=ny*separation*.3;
  const approach=(a.vx-b.vx)*nx+(a.speed+a.vy-b.speed-b.vy)*ny;
  if(now<a.contactUntil||now<b.contactUntil||approach>8)return false;
  const impulse=clamp(-approach*.55+overlap*.4,18,85);
  a.vx+=nx*impulse;b.vx-=nx*impulse;a.vy+=ny*impulse*.5;b.vy-=ny*impulse*.5;
  a.spin+=clamp(nx*18-ny*8,-22,22);b.spin-=clamp(nx*18+ny*8,-22,22);
  a.contactUntil=now+.65;b.contactUntil=now+.65;return true;
 }
 function resize(){if(!active)return;const previousWidth=width,previousHeight=height;let created=false;width=stage.clientWidth;height=stage.clientHeight;menuEdge=width*.06;const baseline=Math.max(5,Math.min(15,Math.round(width*height/130000)));const count=Math.max(4,Math.round(baseline*.9-1e-6));if(cards.length!==count){space.replaceChildren();cards=Array.from({length:count},(_,i)=>create(i));created=true;}cards.forEach(fit);if(created||previousWidth!==width||Math.abs(previousHeight-height)>160)distribute();paint(0);}
 function physics(dt){
  cards.forEach(c=>{const sway=Math.sin(clock*c.flutter+c.phase)*(innerWidth<=760?18:35);c.x+=sway-c.prevSway;c.prevSway=sway;c.vx+=-(c.x-c.anchor)*.035*dt;c.x+=c.vx*dt;c.y+=(c.speed+c.vy)*dt;c.vx*=Math.exp(-1.3*dt);c.vy*=Math.exp(-2.2*dt);c.spin+=(-c.wobble*18-c.spin*5)*dt;c.wobble=clamp(c.wobble+c.spin*dt,-15,15);const p=projection(c);if(p.y-p.h*.5>height+65)respawn(c);else if(p.x<-p.w*.05||p.x>width+p.w*.05){c.vx+=(p.x<0?1:-1)*60*dt;}});
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
   const a=cards[i],b=cards[j];if(collide(a,b,dt,clock))bumps++;
   // Gentle projected spacing also keeps separate depth layers from bunching up.
   const p=projection(a),q=projection(b),dx=p.x-q.x,dy=p.y-q.y;
   const d=Math.hypot(dx/((p.w+q.w)*.5),dy/((p.h+q.h)*.5));
   if(d<.58){const push=(.58-d)*20*dt,direction=dx>=0?1:-1;a.vx+=direction*push;b.vx-=direction*push;}
  }
 }
 function paint(dt){if(dt)physics(dt);cards.forEach(c=>{const rx=Math.sin(clock*.6+c.phase)*24+Math.cos(clock*.26+c.phase2)*6;const ry=Math.sin(clock*.45+c.phase2)*42+mouse*3+c.wobble*.4;const rz=Math.sin(clock*.32+c.phase)*15+c.tilt+c.wobble;const z=projection(c).z;const x=c.x+mouse*z*.025-c.w/2;c.node.style.transform=`translate3d(${x.toFixed(2)}px,${c.y.toFixed(2)}px,${z.toFixed(2)}px) rotateZ(${rz.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;});stage.dataset.cards=cards.length;stage.dataset.clock=clock.toFixed(3);stage.dataset.collisions=bumps;}
 function tick(now){frame=0;if(!active||paused||document.hidden||menuHidden())return;let dt=Math.min(.05,(now-last)/1000||0)*.9;last=now;while(dt>0){const step=Math.min(dt,1/60);clock+=step;physics(step);dt-=step;}paint(0);frame=requestAnimationFrame(tick);}
 function menuHidden(){return innerWidth<=760&&document.body.classList.contains('menu-open');}
 function schedule(){cancelAnimationFrame(frame);frame=0;last=performance.now();if(active&&!paused&&!document.hidden&&!menuHidden())frame=requestAnimationFrame(tick);}
 function label(){control.textContent=paused?'Play':'Pause';control.setAttribute('aria-label',paused?'Resume image rain':'Pause image rain');control.setAttribute('aria-pressed',String(paused));stage.dataset.paused=String(paused);}
 function route(){active=document.body.classList.contains('v2-home')&&window.V2_MODE==='weather';stage.hidden=!active;control.hidden=!active;document.body.classList.toggle('image-rain-active',active);if(active)resize();label();schedule();}
 control.addEventListener('click',()=>{paused=!paused;label();schedule();window.dispatchEvent(new CustomEvent('portfolio-motionchange',{detail:{paused}}));});
 // Safari's visible viewport moves independently when its browser bars expand.
 const visibleViewport=window.visualViewport;let viewportHeight=0;
 function syncVisibleViewport(){
  const root=document.documentElement;
  if(innerWidth>760){root.style.removeProperty('--phone-viewport-height');root.style.removeProperty('--phone-viewport-top');return;}
  const h=visibleViewport?.height||innerHeight,top=visibleViewport?.offsetTop||0;
  root.style.setProperty('--phone-viewport-height',h+'px');root.style.setProperty('--phone-viewport-top',top+'px');
  if(Math.abs(h-viewportHeight)>1){viewportHeight=h;if(active)resize();}
 }
 visibleViewport?.addEventListener('resize',syncVisibleViewport,{passive:true});
 visibleViewport?.addEventListener('scroll',syncVisibleViewport,{passive:true});
 window.addEventListener('resize',syncVisibleViewport,{passive:true});
 window.addEventListener('pageshow',syncVisibleViewport);window.addEventListener('hashchange',syncVisibleViewport);
 syncVisibleViewport();
 if(window.ResizeObserver)new ResizeObserver(()=>{if(active)resize();}).observe(stage);
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
 window.addEventListener('v2displaychange',route);window.addEventListener('hashchange',route);window.addEventListener('resize',resize,{passive:true});window.addEventListener('pointermove',e=>{mouse=e.clientX/innerWidth-.5;},{passive:true});document.addEventListener('visibilitychange',schedule);window.addEventListener('pageshow',()=>{resize();schedule();});window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;});window.addEventListener('focus',schedule);reduced.addEventListener('change',()=>{paused=reduced.matches;label();schedule();});route();
})();
