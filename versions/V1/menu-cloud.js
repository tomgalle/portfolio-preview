(() => {
  'use strict';
  const cloud=document.createElement('div');cloud.className='menu-cloud';cloud.setAttribute('aria-hidden','true');
  const layers=[document.createElement('canvas'),document.createElement('canvas')];cloud.append(...layers);document.body.append(cloud);
  const sidebar=document.querySelector('#sidebar'),phone=matchMedia('(max-width:760px)');
  let timer=0,signature='';
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
  function hash(x,y,seed){const n=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453;return n-Math.floor(n);}
  function noise(x,y,seed){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return(hash(ix,iy,seed)*(1-u)+hash(ix+1,iy,seed)*u)*(1-v)+(hash(ix,iy+1,seed)*(1-u)+hash(ix+1,iy+1,seed)*u)*v;}
  function texture(canvas,width,height,seed,content){
    const scale=Math.min(.48,250/width,520/height);canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
    const ctx=canvas.getContext('2d'),image=ctx.createImageData(canvas.width,canvas.height),pixels=image.data;
    // Uneven banks and small wisps avoid tracing the rectangular menu silhouette.
    const shape=[[-90,-.03,1.18,115],[25,.14,.89,100],[70,.29,.90,95],[-50,.41,1.05,118],[25,.60,.80,105],[-90,.79,1.12,126],[-150,.99,1.20,100],[123,.46,.43,55]];
    const puffs=shape.map(([dx,t,r,ry],i)=>({x:content.center+dx+Math.sin(i*2.7+seed)*24,y:content.top+t*(content.bottom-content.top)+(hash(i,2,seed)-.5)*35,rx:content.radius*r,ry:ry*(.9+hash(i,1,seed)*.2)}));
    function field(x,y){let sum=0,peak=0;for(const p of puffs){const dx=(x-p.x)/p.rx,dy=(y-p.y)/p.ry,d=Math.exp(-2.2*(dx*dx+dy*dy));sum+=d;peak=Math.max(peak,d);}return peak+sum*.16;}
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
      const px=x/scale,py=y/scale;
      const n=noise(px*.014,py*.014,seed)*.45+noise(px*.032+9,py*.032,seed)*.35+noise(px*.071,py*.071,seed)*.20;
      const warpX=(noise(px*.009,py*.009,seed+7)-.5)*62,warpY=(noise(px*.009+4,py*.009,seed+11)-.5)*43;
      const f=field(px+warpX,py+warpY),alpha=smooth(.13,.82,f*(.47+n*.86))*.5992;
      // Small variations in density and underside lighting keep it in the same blue-white sky palette.
      const lower=clamp((field(px+warpX-13,py+warpY-17)-f)*.7),shade=clamp(.04+(1-n)*.18+lower*.28);
      const edge=smooth(0,30,px)*(1-smooth(width-38,width,px))*smooth(0,35,py)*(1-smooth(height-45,height,py));
      const i=(y*canvas.width+x)*4;pixels[i]=Math.round(255-75*shade);pixels[i+1]=Math.round(255-43*shade);pixels[i+2]=255;pixels[i+3]=Math.round(alpha*edge*255);
    }
    ctx.putImageData(image,0,0);
  }
  function render(){
    if(phone.matches||!document.body.classList.contains('image-rain-active'))return;
    const box=sidebar.getBoundingClientRect(),nav=document.querySelector('#navigation').getBoundingClientRect(),logo=sidebar.querySelector('.sidebar-heading').getBoundingClientRect();
    const left=box.left-220,top=Math.max(-130,logo.top-145),width=Math.min(box.width+410,innerWidth*.60),bottom=Math.min(innerHeight+140,Math.max(nav.bottom+165,logo.bottom+310)),height=Math.max(520,bottom-top);
    const key=[Math.round(left),Math.round(top),Math.round(width),Math.round(height),Math.round(nav.bottom)].join(',');if(key===signature)return;signature=key;
    cloud.style.left=left+'px';cloud.style.top=top+'px';cloud.style.width=width+'px';cloud.style.height=height+'px';
    const content={center:220+(box.width*.28),top:55,bottom:height-60,radius:box.width*.62+34};
    layers.forEach((canvas,i)=>texture(canvas,width,height,13+i*19,content));cloud.dataset.rendered='true';
  }
  function schedule(){clearTimeout(timer);if(!phone.matches&&document.body.classList.contains('image-rain-active'))timer=setTimeout(render,100);}
  window.addEventListener('resize',schedule,{passive:true});window.addEventListener('hashchange',schedule);phone.addEventListener('change',schedule);
  new ResizeObserver(schedule).observe(sidebar);new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.fonts.ready.then(schedule);schedule();
})();
