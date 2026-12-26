(() => {
 'use strict';
 const dock=document.querySelector('.weather-dock'),actions=document.querySelector('#portfolio-footer-actions');
 if(!dock||!actions)return;
 dock.setAttribute('aria-label','Stocks and website controls');
 const stock=document.createElement('a');stock.className='phone-stock';stock.id='phone-stock';stock.target='_blank';stock.rel='noopener noreferrer';stock.textContent='$CROX';stock.href='https://finance.yahoo.com/quote/CROX/';stock.setAttribute('aria-live','off');dock.prepend(stock);
 const pause=document.querySelector('.rain-motion');
 if(pause){pause.classList.add('phone-pause');document.body.append(pause);}
 let entries=[],index=0;
 function paint(){
  const entry=entries[index];if(!entry)return;
  stock.textContent='$'+entry.symbol;stock.href='https://finance.yahoo.com/quote/'+encodeURIComponent(entry.symbol)+'/';stock.title=(entry.brand||entry.name||entry.symbol)+' · View stock quote';stock.setAttribute('aria-label','View '+entry.symbol+' stock quote');
 }
 fetch('media/v2-cultural-stocks.json').then(r=>{if(!r.ok)throw Error('Stocks unavailable');return r.json();}).then(data=>{entries=(data.entries||[]).filter(s=>['CROX','GME','RDDT','MNST','WEN','RBLX','NXH','BB','NOK','KOSS'].includes(s.symbol));paint();}).catch(()=>{});
 setInterval(()=>{if(document.hidden||!entries.length)return;index=(index+1)%entries.length;paint();},4000);
})();
