(() => {
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
 const bar=make('aside','v2-topbar');bar.setAttribute('aria-label','Local weather, market ticker and archive');
 const ticker=make('div','v2-top-ticker');const track=make('div','v2-top-track');ticker.append(track);
 const controls=make('div','v2-show-controls');controls.setAttribute('aria-label','Show pictures');
 const work=make('button','v2-show-button','Work'),archive=make('button','v2-show-button','Archive'),weatherMode=make('button','v2-show-button','Weather');
 const refresh=make('button','v2-archive-refresh','↻');refresh.type='button';refresh.setAttribute('aria-label','Refresh archive pictures');refresh.title='Refresh archive pictures';
 work.type=archive.type=weatherMode.type='button';
 const showLabel=make('span','v2-show-label','Show:');
 const options=make('span','v2-show-options');
 const workOption=make('span','v2-show-option');workOption.append(work);
 const archiveOption=make('span','v2-show-option');archiveOption.append(make('span','v2-show-divider','/'),archive,refresh);
 const weatherOption=make('span','v2-show-option');weatherOption.append(make('span','v2-show-divider','/'),weatherMode);
 options.append(workOption,archiveOption,weatherOption);controls.append(showLabel,options);
 document.querySelector('#navigation .info-menu').append(controls);
 const badge=make('img','v2-top-hd');badge.src='media/ultra-hd-8k-gold-58.svg';badge.alt='8K Ultra HD';badge.width=150;badge.height=25;
 bar.append(ticker,badge);document.body.append(bar);
 const syncMode=mode=>{const home=['','#index'].includes(location.hash);work.setAttribute('aria-pressed',String(home&&mode==='work'));archive.setAttribute('aria-pressed',String(home&&mode==='archive'));weatherMode.setAttribute('aria-pressed',String(home&&mode==='weather'));};
 const choose=mode=>{window.V2_MODE=mode;syncMode(mode);document.body.classList.toggle('v2-weather',mode==='weather');document.body.classList.toggle('v2-archive',mode==='archive');if(!document.body.classList.contains('v2-home'))location.hash='index';window.dispatchEvent(new CustomEvent('v2archivechange',{detail:{archive:mode==='archive'}}));window.dispatchEvent(new CustomEvent('v2displaychange',{detail:{mode}}));};
 work.onclick=()=>choose('work');archive.onclick=()=>choose('archive');weatherMode.onclick=()=>choose('weather');refresh.onclick=()=>choose('archive');window.V2_MODE='work';syncMode('work');
 window.addEventListener('hashchange',()=>syncMode(window.V2_MODE));
 document.querySelectorAll('a[data-home-link]').forEach(logo=>logo.addEventListener('click',()=>choose('work')));

 let weather=null,stocks=[],city=Intl.DateTimeFormat().resolvedOptions().timeZone?.split('/').pop().replaceAll('_',' ')||'Local';
 const condition=code=>code===0?'Clear sky':code<4?'Cloudy':code<50?'Fog':code<70?'Rain':code<80?'Snow':code<95?'Showers':'Thunderstorms';
 function paint(){
  const run=make('div','v2-top-run');
  const location=make('span','v2-top-place',city+' · '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));run.append(location);
  if(weather)run.append(make('span','',Math.round(weather.temperature_2m)+'°C · '+condition(weather.weather_code)+' · Wind '+Math.round(weather.wind_speed_10m)+' km/h'));
  else run.append(make('span','',weather===false?'Weather unavailable':'Local weather loading…'));
  stocks.forEach(stock=>{const a=make('a','v2-top-stock','$'+stock.symbol+(Number.isFinite(stock.price)?' '+stock.price.toFixed(2)+' '+(stock.currency||''):''));a.href='https://finance.yahoo.com/quote/'+encodeURIComponent(stock.symbol)+'/';a.target='_blank';a.rel='noopener noreferrer';a.title=(stock.brand||stock.name?((stock.brand||stock.name)+' · '):'')+(stock.snapshotDate?'Saved market quote · '+stock.snapshotDate:'View '+stock.symbol+' on Yahoo Finance');if(Number.isFinite(stock.changePercent)){const change=make('span',stock.changePercent>=0?'v2-stock-up':'v2-stock-down',' '+(stock.changePercent>=0?'▲':'▼')+Math.abs(stock.changePercent).toFixed(2)+'%');a.append(change);}run.append(a);});
  // Make one full viewport of content before duplicating the seamless loop.
  track.replaceChildren(run);
  const originals=[...run.children];
  while(run.getBoundingClientRect().width<ticker.clientWidth&&originals.length){
   originals.forEach(item=>{const copy=item.cloneNode(true);copy.setAttribute('aria-hidden','true');if(copy.matches('a'))copy.tabIndex=-1;run.append(copy);});
  }
  const repeat=run.cloneNode(true);repeat.setAttribute('aria-hidden','true');repeat.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
  track.append(repeat);
 }
 async function loadWeather(){try{
  const geo=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:city,count:'1',language:'en',format:'json'}),{signal:AbortSignal.timeout(8000)}).then(r=>r.json());const place=geo.results?.[0];if(!place)throw Error('No timezone city');
  city=place.name+', '+place.country_code;
  const result=await fetch('https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:place.latitude,longitude:place.longitude,current:'temperature_2m,weather_code,wind_speed_10m',timezone:'auto'}),{signal:AbortSignal.timeout(8000)}).then(r=>r.json());weather=result.current||false;
 }catch{weather=false;}paint();}
 fetch('media/v2-cultural-stocks.json').then(r=>r.json()).then(data=>{stocks=data.entries.filter(s=>['CROX','GME','RDDT','MNST','WEN','RBLX','NXH','BB','NOK','KOSS'].includes(s.symbol)&&Number.isFinite(s.price)).map(s=>({...s,snapshotDate:data.retrievedAt?.slice(0,10)}));paint();}).catch(()=>{});
 new ResizeObserver(()=>paint()).observe(ticker);
 paint();loadWeather();setInterval(paint,60000);
})();
