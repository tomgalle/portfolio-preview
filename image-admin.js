(() => {
 'use strict';
 const api=window.IMAGE_DROP_API_BASE,storageKey='tomgalle-image-owner-session-v1';
 const $=selector=>document.querySelector(selector),status=$('#status'),login=$('#sign-in'),manager=$('#manager'),form=$('#code-form'),send=$('#send-code'),gallery=$('#images'),more=$('#more');
 let session=null,cursor=null,images=[],busy=false;
 const message=(text,error=false)=>{status.textContent=text;status.classList.toggle('error',error);};
 function reset(){session=null;sessionStorage.removeItem(storageKey);login.hidden=false;manager.hidden=true;gallery.replaceChildren();images=[];cursor=null;}
 async function request(path,body,authenticated=true){
  const response=await fetch(api+path,{method:body===undefined?'GET':'POST',cache:'no-store',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(authenticated&&session?{Authorization:'Bearer '+session.access_token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const data=await response.json();if(!response.ok){if(authenticated&&response.status===401)reset();throw Error(data.error||'That request could not be completed.');}return data;
 }
 function signedIn(){login.hidden=true;manager.hidden=false;}
 function render(){
  gallery.replaceChildren();
  for(const entry of images){
   const figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption'),date=document.createElement('time'),button=document.createElement('button');
   image.src=api+entry.url;image.alt=entry.filename||'Uploaded image';image.loading='lazy';image.decoding='async';caption.textContent=entry.filename||'Uploaded image';date.dateTime=entry.created_at;date.textContent=new Date(entry.created_at).toLocaleDateString();caption.append(date);
   button.type='button';button.textContent='Delete image';button.addEventListener('click',async()=>{
    if(!confirm('Delete this image from the website? This cannot be undone.'))return;
    button.disabled=true;message('Deleting image…');
    try{await request('/admin/images/'+encodeURIComponent(entry.id)+'/delete',{});images=images.filter(i=>i.id!==entry.id);render();message('Image deleted. It has been removed from the public gallery.');}catch(e){message(e.message,true);button.disabled=false;}
   });figure.append(image,caption,button);gallery.append(figure);
  }
  more.hidden=!cursor;$('#empty').hidden=images.length>0||!!cursor;
 }
 async function load(resetList=false){
  if(busy)return;busy=true;more.disabled=true;
  try{const data=await request('/admin/images'+(!resetList&&cursor?'?cursor='+encodeURIComponent(cursor):''));signedIn();const known=new Set(resetList?[]:images.map(i=>i.id));images=resetList?data.images:[...images,...data.images.filter(i=>!known.has(i.id))];cursor=data.nextCursor||null;render();message('');}catch(e){message(e.message,true);}finally{busy=false;more.disabled=false;}
 }
 if(!api){message('Image management is not connected yet.',true);send.disabled=true;return;}
 send.addEventListener('click',async()=>{
  send.disabled=true;message('Sending your sign-in code…');
  try{await request('/admin/sign-in',{},false);form.hidden=false;message('Check your owner email for the code.');$('#code').focus();setTimeout(()=>{send.disabled=false;},60000);}catch(e){message(e.message,true);send.disabled=false;}
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();const button=form.querySelector('button');button.disabled=true;message('Signing in…');
  try{session=await request('/admin/verify-code',{code:$('#code').value.trim()},false);sessionStorage.setItem(storageKey,JSON.stringify(session));$('#code').value='';signedIn();await load(true);}catch(e){message(e.message,true);}finally{button.disabled=false;}
 });
 $('#sign-out').addEventListener('click',async()=>{try{await request('/admin/sign-out',{});reset();message('Signed out.');}catch(e){message(e.message,true);}});
 $('#refresh').addEventListener('click',()=>load(true));more.addEventListener('click',()=>load(false));
 try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(saved?.access_token&&Date.parse(saved.expires_at)>Date.now())session=saved;else reset();}catch{reset();}
 if(session){signedIn();load(true);}
})();
