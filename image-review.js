(() => {
 'use strict';
 const api=window.IMAGE_DROP_API_BASE||(['localhost','127.0.0.1'].includes(location.hostname)?`http://${location.hostname}:8782`:'');
 const values=new URLSearchParams(location.hash.slice(1)),id=values.get('id'),key=values.get('key');
 const status=document.querySelector('#status'),form=document.querySelector('#review'),image=document.querySelector('#preview'),note=document.querySelector('#note');
 const fail=message=>{status.textContent=message;status.classList.add('error');};
 if(!api){fail('This review page is not connected yet. Please try again later.');return;}
 if(!/^[a-f0-9-]{36}$/.test(id||'')||!/^\w{40,100}$/.test(key||'')){fail('This private review link is not valid.');return;}
 const url=api+'/review/'+encodeURIComponent(id)+'?key='+encodeURIComponent(key);
 function render(data){
  status.classList.remove('error');form.querySelectorAll('button').forEach(b=>b.disabled=false);
  const published=data.status==='approved',pending=data.status==='pending';
  document.querySelector('h1').textContent=published?'Image approved':pending?'Review this image':data.deleted?'Image deleted':'Image not published';
  status.textContent=published?'It is visible in the website feed.':pending?'':data.deleted?'It has been removed from the website and deleted.':'It will not appear on the website.';
  if(data.filename)document.querySelector('#filename').textContent=data.filename;
  form.hidden=!(pending||published);image.hidden=!(pending||published);note.hidden=!(pending||published);
  if(data.preview)image.src=api+data.preview;
  image.alt=published?'Published image':'Image waiting for review';
  form.querySelector('[value="approve"]').hidden=!pending;form.querySelector('[value="reject"]').hidden=!pending;form.querySelector('[value="delete"]').hidden=!published;
  note.textContent=published?'Keep this email link to delete the image later.':'The image stays private until you confirm your choice.';
 }
 async function load(){try{const response=await fetch(url,{cache:'no-store'}),data=await response.json();if(!response.ok)throw Error(data.error||'This image could not be loaded.');render(data);const intent=values.get('intent');if(data.status==='pending'&&(intent==='approve'||intent==='reject'))form.querySelector(`[value="${intent}"]`).focus();}catch(e){fail(e.message);}}
 form.addEventListener('submit',async event=>{
  event.preventDefault();const action=event.submitter?.value;if(!['approve','reject','delete'].includes(action))return;
  if(action==='delete'&&!window.confirm('Delete this image from the website? This cannot be undone.'))return;
  form.querySelectorAll('button').forEach(b=>b.disabled=true);status.classList.remove('error');status.textContent=action==='delete'?'Deleting image…':'Saving your choice…';
  try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action})}),data=await response.json();if(!response.ok)throw Error(data.error||'Your choice could not be saved.');render(data);}catch(e){fail(e.message);form.querySelectorAll('button').forEach(b=>b.disabled=false);}
 });
 load();
})();
