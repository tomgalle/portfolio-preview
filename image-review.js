(() => {
 'use strict';
 const api=window.IMAGE_DROP_API_BASE||(['localhost','127.0.0.1'].includes(location.hostname)?`http://${location.hostname}:8782`:'');
 const values=new URLSearchParams(location.hash.slice(1)),id=values.get('id'),key=values.get('key');
 const status=document.querySelector('#status'),form=document.querySelector('#review'),image=document.querySelector('#preview'),note=document.querySelector('#note');
 const fail=message=>{status.textContent=message;status.classList.add('error');};
 if(!api){fail('This review page is not connected yet. Please try again later.');return;}
 if(!/^[a-f0-9-]{36}$/.test(id||'')||!/^\w{40,100}$/.test(key||'')){fail('This private review link is not valid.');return;}
 const url=api+'/review/'+encodeURIComponent(id)+'?key='+encodeURIComponent(key);
 function reviewed(state){form.hidden=true;image.hidden=true;note.hidden=true;document.querySelector('h1').textContent=state==='approved'?'Image approved':'Image rejected';status.textContent=state==='approved'?'It is now visible in the website feed.':'It will not appear on the website.';}
 async function load(){try{const response=await fetch(url,{cache:'no-store'}),data=await response.json();if(!response.ok)throw Error(data.error||'This image could not be loaded.');document.querySelector('#filename').textContent=data.filename||'';if(data.status!=='pending'){reviewed(data.status);return;}status.textContent='';image.src=api+data.preview;image.hidden=false;form.hidden=false;note.hidden=false;const intent=values.get('intent');if(intent==='approve'||intent==='reject')form.querySelector(`[value="${intent}"]`).focus();}catch(e){fail(e.message);}}
 form.addEventListener('submit',async event=>{event.preventDefault();const action=event.submitter?.value;if(!['approve','reject'].includes(action))return;form.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent='Saving your choice…';try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action})}),data=await response.json();if(!response.ok)throw Error(data.error||'Your choice could not be saved.');reviewed(data.status);}catch(e){fail(e.message);form.querySelectorAll('button').forEach(b=>b.disabled=false);}});
 load();
})();
