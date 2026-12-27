(() => {
 'use strict';
 const dock=document.querySelector('.weather-dock');
 const pause=document.querySelector('.rain-motion');
 const badge=document.querySelector('.weather-hd-badge');
 const link=document.createElement('a');link.href='#drop-image';link.textContent='Drop me an image';
 const navigation=document.querySelector('#navigation');
 if(pause){pause.classList.add('phone-pause');document.body.append(pause);}
 if(badge){badge.classList.add('phone-hd');document.body.append(badge);}
 if(link&&navigation){
  link.id='image-drop-phone-link';link.className='info-link';
  const item=document.createElement('div');item.className='phone-image-drop-menu';item.append(link);navigation.append(item);
  link.addEventListener('click',()=>document.querySelector('#menu-close')?.click());
  const sync=()=>{if(location.hash==='#drop-image')link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');};
  window.addEventListener('hashchange',sync);sync();
 }
 document.querySelector('#portfolio-visitor-counter')?.remove();
 dock?.remove();
})();
