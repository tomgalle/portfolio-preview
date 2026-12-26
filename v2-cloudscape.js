(() => {
  'use strict';
  const canvas=document.createElement('canvas');canvas.id='cloudscape';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const phone=matchMedia('(max-width:760px)');let latestWeather=null;
  let frame=0,last=0,active=false,program;
  const scene={cloud:0,night:0,wet:0,snow:0,fog:0,storm:0,wind:1,dusk:0};let target={...scene};
  const vertex=`attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.0,1.0);}`;
  const fragment=`precision highp float;
uniform vec2 u_resolution;uniform float u_time;uniform float u_cloud,u_night,u_wet,u_snow,u_fog,u_storm,u_wind,u_dusk;
float hash(vec3 p){p=fract(p*.3183099+vec3(.11,.23,.37));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float v=.5333*noise(p);p=p*2.03+vec3(7.1,2.4,1.8);v+=.2667*noise(p);p=p*2.01+vec3(3.2,8.3,1.1);v+=.1333*noise(p);p=p*2.02;v+=.0667*noise(p);return v;}
float density(vec3 p){p.x+=u_time*.018*u_wind;p.z+=u_time*.009*u_wind;float layer=smoothstep(.15,.7,p.y)*(1.0-smoothstep(1.7,2.4,p.y));return max(0.0,fbm(p*2.4)-mix(.67,.52,u_cloud))*8.0*layer*smoothstep(.06,.32,u_cloud);}
void main(){
 vec2 st=gl_FragCoord.xy/u_resolution;vec2 uv=st*2.0-1.0;float aspect=u_resolution.x/u_resolution.y;uv.x*=max(.72,aspect);float cloudAspect=mix(aspect,1.0,smoothstep(.75,1.0,aspect));
 vec3 sky=mix(vec3(.91,.95,1.0),vec3(.72,.83,.97),smoothstep(.0,1.0,st.y));
 sky=mix(sky,vec3(.78,.85,.94),u_cloud*.22+u_storm*.10);
 vec3 nightSky=mix(vec3(.91,.93,1.0),vec3(.62,.70,.90),smoothstep(.15,1.0,st.y));
 sky=mix(sky,nightSky,u_night*.65);
 // The selected city's sunset warms the horizon gradually, including twilight.
 vec3 evening=mix(vec3(.99,.83,.73),vec3(.91,.79,.86),smoothstep(.24,.65,st.y));
 evening=mix(evening,vec3(.67,.75,.90),smoothstep(.62,1.0,st.y));
 sky=mix(sky,evening,u_dusk*(.87-u_cloud*.30));
 float sun=exp(-dot((st-vec2(.78,.83))*vec2(1.0,1.3),(st-vec2(.78,.83))*vec2(1.0,1.3))*120.0);
 sky+=vec3(.13,.11,.07)*sun*(1.0-u_cloud)*(1.0-u_night);
 vec3 ro=vec3(.4,-.25,-3.0),rd=normalize(vec3(uv.x*.8,uv.y*mix(.45,.6,smoothstep(.55,1.1,aspect))+.56,1.35));
 vec3 accum=vec3(0);float opacity=0.0;float t=1.0;
 // Clear skies and the sunny phone background need no expensive volume march.
 if(u_cloud>.20){
 for(int i=0;i<34;i++){
   vec3 p=ro+rd*t;float d=density(p);
   if(d>.005){float lit=clamp(.86+(d-density(p+vec3(-.6,.65,-.3)))*1.5,.15,1.0);vec3 c=mix(vec3(.80,.86,.95),vec3(1.0,.997,.99),lit);c=mix(c,vec3(.71,.79,.90),u_night*.22);c*=1.0-u_storm*.035;float a=1.0-exp(-d*.31);accum+=(1.0-opacity)*a*c;opacity+=(1.0-opacity)*a;if(opacity>.98)break;}
   t+=.23;
 }
 }
 // Break the volume into smaller patches with a more distinct cloud edge.
 float edgeField=fbm(vec3(st.x*7.0*cloudAspect-u_time*.008*u_wind,st.y*5.0,u_time*.003));
 float cloudEdge=smoothstep(.43,.57,edgeField);
 opacity*=cloudEdge;accum*=cloudEdge;
 // Two light, slowly drifting cirrus strands remain in otherwise clear skies.
 float drift=u_time*.006*u_wind;
 vec2 a=vec2(fract(.23+drift)*1.8-.4,.73);
 vec2 b=vec2(fract(.72+drift*.67)*1.8-.4,.89);
 float grain=fbm(vec3(st.x*8.0*cloudAspect-u_time*.009,st.y*24.0,3.8));
 vec2 wa=(st-a+vec2(0.0,(grain-.5)*.035))/vec2(.14,.014);
 vec2 wb=(st-b+vec2(0.0,(grain-.5)*.026))/vec2(.11,.010);
 float cirrus=smoothstep(.08,.72,clamp(exp(-dot(wa,wa))+exp(-dot(wb,wb)),0.0,1.0));
 cirrus*=smoothstep(.30,.60,grain)*.42*(1.0-smoothstep(.2,.65,u_cloud));
 vec3 cirrusColor=mix(vec3(.99,.99,1.0),vec3(.78,.85,.94),u_night*.30);
 cirrusColor=mix(cirrusColor,vec3(1.0,.86,.77),u_dusk*.7);
 sky=mix(sky,cirrusColor,cirrus);
 accum=mix(accum,accum*vec3(1.06,.94,.88),u_dusk*.5);
 // Keep a blue opening through dense cloud cover rather than a grey blanket.
 vec3 color=sky*(1.0-opacity*.75)+accum*.75;
 color=mix(color,vec3(.90,.94,.98),u_fog*.55);
 // Sparse precipitation is folded into the same lightweight shader pass.
 vec2 rain=vec2(st.x*90.0+st.y*10.0,st.y*17.0+u_time*2.7);
 float seed=hash(vec3(floor(rain.x),0.0,2.0));
 float streak=(1.0-smoothstep(.018,.04,abs(fract(rain.x)-.5)))*(1.0-smoothstep(.0,.22,fract(rain.y+seed*10.0)))*step(.45,seed);
 color=mix(color,vec3(.92,.95,1.0),streak*u_wet*.25);
 // One quiet lightning pulse per 18-second cycle, inside the existing pass.
 float cycle=floor(u_time/18.0);
 float flashAt=3.0+hash(vec3(cycle,7.0,2.0))*9.0;
 float phase=mod(u_time,18.0)-flashAt;
 float flash=smoothstep(0.0,.10,phase)*(1.0-smoothstep(.10,.65,phase));
 color=mix(color,vec3(.97,.98,1.0),flash*u_storm*.085);
 vec2 flakes=vec2(st.x*45.0+sin(u_time*.3+st.y*6.0)*.35,st.y*25.0+u_time*.6);
 float snow=(1.0-smoothstep(.03,.10,length(fract(flakes)-.5)))*step(.5,hash(vec3(floor(flakes),3.0)));
 color=mix(color,vec3(1.0),snow*u_snow*.75);
 vec2 stars=st*vec2(180.0,110.0);
 float star=(1.0-smoothstep(.0,.12,length(fract(stars)-.5)))*step(.995,hash(vec3(floor(stars),5.0)));
 color+=vec3(star*u_night*(1.0-u_cloud)*.65);
 // Slightly richer colour, with perceived brightness held steady.
 float luminance=dot(color,vec3(.2126,.7152,.0722));
 color=clamp(mix(vec3(luminance),color,1.08),0.0,1.0);
 // A low, irregular veil dissolves the lower clouds into daylight-white.
 float wisp=fbm(vec3(st.x*4.0,st.y*5.0,u_time*.004));
 float white=1.0-smoothstep(.015,.36,st.y+(wisp-.5)*.07);
 color=mix(color,vec3(1.0),white);
 gl_FragColor=vec4(color,1.0);
}`;
  function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  if(gl){try{program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'a_position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);canvas.dataset.renderer='webgl';}catch(error){canvas.dataset.renderer='fallback';console.warn('Cloudscape shader unavailable',error);program=null;}}else canvas.dataset.renderer='fallback';
  const resolution=program?gl.getUniformLocation(program,'u_resolution'):null,time=program?gl.getUniformLocation(program,'u_time'):null;
  const weatherUniforms=program?Object.fromEntries(Object.keys(scene).map(k=>[k,gl.getUniformLocation(program,'u_'+k)])):{};
  function resize(){const bounds=canvas.getBoundingClientRect(),w=bounds.width||innerWidth,h=bounds.height||innerHeight;const scale=Math.min(.45,840/w,Math.sqrt(420000/(w*h)));canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));if(program){gl.viewport(0,0,canvas.width,canvas.height);draw(performance.now());}}
  let solar=null;
  function updateSunset(){
    if(phone.matches){target.dusk=0;canvas.dataset.sunset='0';return;}
    let warmth=0;
    if(solar?.sunset){
      // Open-Meteo's local ISO time has no offset. Compare in the same local clock.
      const stamp=Date.parse(solar.sunset+(/(?:Z|[+-]\d{2}:\d{2})$/.test(solar.sunset)?'':'Z'));
      const minutes=(Date.now()+solar.utcOffset*1000-stamp)/60000;
      if(Number.isFinite(minutes)&&Math.abs(minutes)<140)warmth=Math.exp(-Math.pow((minutes+18)/58,2));
    }
    target.dusk=warmth;
    canvas.dataset.sunset=warmth.toFixed(3);
  }
  function draw(now){if(!program||!active||document.hidden)return;gl.uniform2f(resolution,canvas.width,canvas.height);gl.uniform1f(time,motion.matches?0:now/1000);Object.keys(scene).forEach(k=>{scene[k]+=(target[k]-scene[k])*.20;gl.uniform1f(weatherUniforms[k],scene[k]);});gl.drawArrays(gl.TRIANGLES,0,6);canvas.dataset.drawn='true';}
  function tick(now){frame=0;if(!active||document.hidden)return;if(now-last>100){draw(now);last=now;}if(!motion.matches)frame=requestAnimationFrame(tick);}
  function update(){active=document.body.classList.contains('v2-home')&&window.V2_MODE==='weather';document.body.classList.toggle('cloud-feed',active);cancelAnimationFrame(frame);frame=0;if(active&&!document.hidden){draw(performance.now());if(!motion.matches)frame=requestAnimationFrame(tick);}}
  window.addEventListener('resize',resize,{passive:true});window.addEventListener('v2displaychange',()=>{resize();update();});window.addEventListener('hashchange',update);window.addEventListener('displaymodechange',update);document.addEventListener('visibilitychange',update);motion.addEventListener('change',update);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(frame);canvas.dataset.renderer='fallback';});canvas.addEventListener('webglcontextrestored',()=>location.reload());
  function applyWeather(){
    if(phone.matches){solar=null;target={cloud:.12,night:0,wet:0,snow:0,fog:0,storm:0,wind:.65,dusk:0};Object.assign(scene,target);canvas.dataset.weather='mobile-sunny';canvas.dataset.night='false';canvas.dataset.profile='default';canvas.dataset.sunset='0';}
    else if(latestWeather){const w=latestWeather;solar={sunset:w.sunset,utcOffset:w.utcOffset||0};target={cloud:w.kind==='clear'?0:Math.max(0,Math.min(.8,w.cloudCover/100)),night:w.isDay?0:1,wet:['rain','storm'].includes(w.kind)?1:0,snow:w.kind==='snow'?1:0,fog:w.kind==='fog'?1:0,storm:w.kind==='storm'?1:0,wind:Math.max(.5,Math.min(2,w.wind/25+.5)),dusk:0};updateSunset();if(motion.matches)Object.assign(scene,target);canvas.dataset.weather=w.kind;canvas.dataset.night=String(!w.isDay);canvas.dataset.profile='location';}
    else{target={cloud:0,night:0,wet:0,snow:0,fog:0,storm:0,wind:1,dusk:0};Object.assign(scene,target);canvas.dataset.profile='location';}
    draw(performance.now());
  }
  window.addEventListener('weatherchange',event=>{latestWeather=event.detail;applyWeather();});
  phone.addEventListener('change',()=>{applyWeather();update();});
  applyWeather();
  setInterval(()=>{if(active&&!document.hidden){updateSunset();if(motion.matches){Object.assign(scene,target);draw(performance.now());}}},30000);
  resize();update();
})();
