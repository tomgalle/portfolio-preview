(() => {
 'use strict';
 const api=window.IMAGE_DROP_API_BASE||(['localhost','127.0.0.1'].includes(location.hostname)?`http://${location.hostname}:8782`:'');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const badge=document.querySelector('.v2-top-hd, .weather-hd-badge');
 if(badge){const link=make('a','image-drop-footer-button','Drop me an image');link.href='#drop-image';link.id='image-drop-footer-link';badge.before(link);const sync=()=>{if(location.hash==='#drop-image')link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');};window.addEventListener('hashchange',sync);sync();}
 if(document.body.classList.contains('v2-index')){
  const controls=document.querySelector('#navigation .v2-show-controls');
  if(controls){
   const link=make('a','info-link image-drop-menu-link','Drop me an image');link.href='#drop-image';controls.after(link);
   const sync=()=>{if(location.hash==='#drop-image')link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');};
   window.addEventListener('hashchange',sync);sync();
  }
 }
 const footer=document.querySelector('.v2-topbar, .weather-dock');
 const counter=make('span','portfolio-visitor-counter');counter.id='portfolio-visitor-counter';
 counter.append(make('span','portfolio-visitor-label','Visitors'),make('span','portfolio-visitor-number','…'));
 counter.setAttribute('aria-label','Visitor count loading');
 if(footer){footer.querySelector('.weather-visitors')?.remove();const action=footer.querySelector('.image-drop-footer-button');const actions=make('div','portfolio-footer-actions');actions.id='portfolio-footer-actions';footer.insertBefore(actions,action||badge);const separator=make('span','portfolio-footer-separator','·');separator.setAttribute('aria-hidden','true');actions.append(separator,counter);if(action)actions.append(action);if(badge)actions.append(badge);}
 async function loadCounter(){
  const base=(window.PORTFOLIO_API_BASE||api||'').replace(/\/$/,'');
  if(!base){counter.querySelector('.portfolio-visitor-number').textContent='…';counter.title='Visitor counter awaiting connection';return;}
  try{
   let session=sessionStorage.getItem('portfolio-visitor-session');
   if(!session){session=crypto.randomUUID();sessionStorage.setItem('portfolio-visitor-session',session);}
   const response=await fetch(base+'/api/visits',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session}),signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw Error('Counter unavailable');
   const result=await response.json();if(!Number.isSafeInteger(result.count)||result.count<0)throw Error('Invalid count');
   counter.querySelector('.portfolio-visitor-number').textContent=String(result.count).padStart(5,'0');counter.setAttribute('aria-label','Visitors: '+result.count);counter.title=result.scope==='local-preview'?'Local preview visits, one per browser tab session':'Visitor count';
  }catch{counter.querySelector('.portfolio-visitor-number').textContent='…';counter.setAttribute('aria-label','Visitor count unavailable');counter.title='Visitor count unavailable';}
 }
 loadCounter();
 let cleanup=()=>{};
 function render(mount){
  cleanup();if(!mount)return;
  let busy=false,previewURL=null,timer=null,approved=[],galleryKey=null,disposed=false,queue=[],cursor=0,nextCursor=null,pageBusy=false,firstPageLoaded=false,galleryRevision=null;
  const heading=make('h1','','Drop me a random image.');
  const zone=make('label','image-drop-zone');zone.tabIndex=0;zone.setAttribute('role','button');zone.setAttribute('aria-label','Drop an image or choose a file');
  const input=make('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.tabIndex=-1;input.setAttribute('aria-label','Choose an image');
  const title=make('span','','Drag an image here');const choose=make('span','image-drop-choose','or choose a file');
  const help=make('span','image-drop-help','JPG, PNG or WebP · up to 10 MB');
  const guides=document.createElementNS('http://www.w3.org/2000/svg','svg');guides.classList.add('image-drop-guides');guides.setAttribute('viewBox','0 0 100 100');guides.setAttribute('preserveAspectRatio','none');guides.setAttribute('aria-hidden','true');
  for(const d of ['M 0 0 L 36 35','M 100 0 L 64 35','M 0 100 L 36 65','M 100 100 L 64 65']){const path=document.createElementNS(guides.namespaceURI,'path');path.setAttribute('d',d);guides.append(path);}
  zone.append(input,guides,title,choose,help);
  const status=make('p','image-drop-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const uploadPreview=make('img','image-drop-preview');uploadPreview.hidden=true;uploadPreview.alt='Your image, waiting for review';
  const section=make('section','image-drop-gallery-section');
  const top=make('div','image-drop-gallery-top');top.append(make('h2','','Some random images people have uploaded:'));
  const gallery=make('div','image-drop-gallery');gallery.setAttribute('aria-label','Approved image gallery');
  const sentinel=make('p','image-drop-sentinel');sentinel.setAttribute('role','status');
  section.append(top,gallery,sentinel);mount.replaceChildren(heading,zone,status,uploadPreview,section);
  function appendBatch(count=12){
   if(disposed)return;
   if(cursor>=queue.length&&nextCursor)loadNextPage();
   const images=queue.slice(cursor,cursor+count);cursor+=images.length;
   gallery.append(...images.map(asset=>{const figure=make('figure'),image=make('img');image.src=asset.url?api+asset.url:asset.src;image.alt=approved.length?'An image submitted and approved for this gallery':'An image from Tom Galle’s archive';image.loading='lazy';image.decoding='async';if(asset.width&&asset.height){image.width=asset.width;image.height=asset.height;}figure.append(image);return figure;}));
   sentinel.textContent=!approved.length?'':(cursor<queue.length||nextCursor)?'More images below…':'You’re all caught up. New images will appear here.';
   if(cursor<queue.length)requestAnimationFrame(()=>{const r=sentinel.getBoundingClientRect();if(r.top<innerHeight+500&&r.bottom>0)appendBatch();});
  }
  function paintGallery(){
   const key=approved.map(a=>a.id).join(',');if(key===galleryKey)return;
   galleryKey=key;const visible=Math.max(12,cursor);
   queue=[...approved];cursor=0;gallery.replaceChildren();appendBatch(visible);
  }

  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))appendBatch();},{rootMargin:'500px'});observer.observe(sentinel);
  async function loadNextPage(){
   if(pageBusy||!nextCursor||disposed)return;pageBusy=true;
   try{const response=await fetch(api+'/api/approved?cursor='+encodeURIComponent(nextCursor),{cache:'no-store'});if(!response.ok)return;const data=await response.json();if(disposed)return;if(data.revision!==galleryRevision){loadApproved();return;}const known=new Set(approved.map(a=>a.id));approved.push(...(data.images||[]).filter(a=>!known.has(a.id)));nextCursor=data.nextCursor||null;paintGallery();}
   catch{/* Keep the images already loaded. */}finally{pageBusy=false;}
  }
  async function loadApproved(){
   if(!api||disposed||document.hidden)return;
   try{
    const response=await fetch(api+'/api/approved',{cache:'no-store'});if(!response.ok)return;
    const data=await response.json();if(disposed)return;
    const fresh=data.images||[],freshIds=new Set(fresh.map(a=>a.id));
    const changed=galleryRevision!==null&&data.revision!==galleryRevision;
    if(changed||!data.nextCursor){approved=fresh;nextCursor=data.nextCursor||null;}
    else approved=[...fresh,...approved.filter(a=>!freshIds.has(a.id))];
    if(!firstPageLoaded){nextCursor=data.nextCursor||null;firstPageLoaded=true;}
    galleryRevision=data.revision;paintGallery();
   }catch{/* Keep the images already loaded while the service is offline. */}
  }

  async function uploadFile(file){
   const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
   try{const factor=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*factor));canvas.height=Math.max(1,Math.round(bitmap.height*factor));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);let blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.88));if(blob?.size>2*1024*1024)blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.72));if(!blob||blob.size>2*1024*1024)throw Error('Please choose a smaller image.');return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'});}
   finally{bitmap.close();}
  }
  function showStatus(text,error=false){status.textContent=text;status.classList.toggle('is-error',error);}
  async function submit(file){
   if(busy||!file)return;
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)){showStatus('Please choose a JPG, PNG or WebP image.',true);return;}
   if(file.size>10*1024*1024){showStatus('That image is too large. Please choose one under 10 MB.',true);return;}
   if(!api){showStatus('Image uploads are coming soon.',true);return;}
   busy=true;zone.classList.add('is-busy');zone.setAttribute('aria-busy','true');input.disabled=true;showStatus('Sending your image…');
   if(previewURL)URL.revokeObjectURL(previewURL);previewURL=URL.createObjectURL(file);uploadPreview.src=previewURL;uploadPreview.hidden=false;
   try{const normalized=await uploadFile(file);const response=await fetch(api+'/api/submissions',{method:'POST',headers:{'Content-Type':normalized.type,'X-File-Name':encodeURIComponent(normalized.name)},body:normalized});const data=await response.json();if(!response.ok)throw Error(data.error||'Your image could not be uploaded.');showStatus(data.status==='approved'?'That image is already in the gallery.':data.status==='rejected'?'That image was not selected for the gallery. You can try another.':'Thanks. Your image is waiting for approval.');if(data.status==='approved')loadApproved();}
   catch(error){showStatus(error.message==='Failed to fetch'?'The upload service is unavailable right now. Please try again.':error.message,true);}
   finally{busy=false;zone.classList.remove('is-busy');zone.removeAttribute('aria-busy');input.disabled=false;input.value='';}
  }
  input.addEventListener('change',()=>submit(input.files?.[0]));
  zone.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!busy)input.click();}});
  ['dragenter','dragover'].forEach(name=>zone.addEventListener(name,e=>{e.preventDefault();if(!busy)zone.classList.add('is-dragging');}));
  zone.addEventListener('dragleave',e=>{if(!zone.contains(e.relatedTarget))zone.classList.remove('is-dragging');});
  zone.addEventListener('drop',e=>{e.preventDefault();zone.classList.remove('is-dragging');submit(e.dataTransfer?.files?.[0]);});
  const onFocus=()=>loadApproved();window.addEventListener('focus',onFocus);document.addEventListener('visibilitychange',onFocus);
  paintGallery();loadApproved();timer=setInterval(loadApproved,3000);
  cleanup=()=>{disposed=true;observer.disconnect();clearInterval(timer);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onFocus);if(previewURL)URL.revokeObjectURL(previewURL);};
 }
 window.addEventListener('image-drop-render',e=>render(e.detail.mount));
 window.addEventListener('hashchange',()=>{if(location.hash!=='#drop-image')cleanup();});
 const existing=document.querySelector('[data-image-drop-mount]');if(existing)render(existing);
})();
