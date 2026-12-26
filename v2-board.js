(() => {
 const nav=document.querySelector('#navigation');
 const links=[...nav.querySelectorAll('.project-list a')];
 const board=document.createElement('aside'); board.className='v2-picture-board'; board.setAttribute('aria-label','Project pictures');
 const grid=document.createElement('div');grid.className='v2-picture-grid';board.append(grid);document.body.append(board);
 const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.classList.add('v2-hover-arrows');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(ns,'path');const defs=document.createElementNS(ns,'defs');
 const marker=document.createElementNS(ns,'marker');marker.id='v2-line-arrowhead';
 for(const [key,value]of Object.entries({viewBox:'0 0 12 12',refX:'10',refY:'6',markerWidth:'12',markerHeight:'12',orient:'auto',markerUnits:'userSpaceOnUse'}))marker.setAttribute(key,value);
 const head=document.createElementNS(ns,'path');head.setAttribute('d','M 2 2 L 10 6 L 2 10');head.setAttribute('class','v2-arrowhead');marker.append(head);defs.append(marker);svg.append(defs,path);path.setAttribute('marker-end','url(#v2-line-arrowhead)');document.body.append(svg);
 let selected=null,frame,pointsToPicture=true,gesture=null;
 const cards=new Map();
 function shuffle(items){ for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
 function decorateFeedTile(tile,asset){if(asset.src.includes('4a3dd5f424542c96'))tile.classList.add('v2-app-store-preview');}
 // Different crops and exports of these photographs share one visual identity.
 const feedAliases={
  'assets/f2de8065a5f08c47':'assets/c925a54c450fe4ea',
  'assets/f9112c35469a23b8':'assets/95d0f4457c0e431e'
 };
 function feedKey(src){const key=src.split(/[?#]/)[0].replace(/(?:-\d+)?\.(?:webp|jpe?g|png|gif)$/i,'');return feedAliases[key]||key;}
 function uniqueFeed(){
  const seen=new Set();
  return (window.V2_FEED||window.PORTFOLIO.feed).filter(asset=>{const key=feedKey(asset.src);if(seen.has(key))return false;seen.add(key);return true;});
 }
 // A fresh arrangement each visit, stable while browsing this page.
 const shuffled=shuffle(links.map((link,index)=>({link,index})));
 for(const {link,index} of shuffled){
  const source=link.querySelector('.index-thumbnail');if(!source)continue;
  const card=document.createElement('a');card.href=link.getAttribute('href');card.className='v2-board-picture';card.setAttribute('aria-label',link.querySelector('.index-project-title').textContent);
  card.style.setProperty('--tilt',((index*13%11)-5)+'deg');card.style.setProperty('--nudge',((index*7%13)-6)+'px');
  const img=source.cloneNode();
  const [categoryId,projectId]=card.hash.slice(1).split('/');
  card.dataset.projectId=projectId;
  const project=window.PORTFOLIO.categories.find(c=>c.id===categoryId)?.projects.find(p=>p.id===projectId);
  const squarePreviews={
   'gift-a-stranger':['assets/6612c882506185ca-1672.webp','cover','#eaf1f7'],
   'drake-weather':['assets/e13a50e51cce24fb-1448.webp','contain','#89bfe5'],
   'comic-sans-destroyer':['assets/bc3456f3429810b2-1600.webp','contain','#000'],
   'maily-app':['media/square-thumbnails/maily-arms-square-v2.png','cover','#e8f7fd'],
   'bieber-art-map':['media/square-thumbnails/bieber-graffiti-original.png','cover','#000'],
   'super-important-tweet':['assets/06d7ab7a396b13f1-1448.webp','contain','#e4f2ff'],
   'touch-interfaces':['assets/f6ab676bfe243dd3-750.webp','cover','#fff'],
   'call-trump':['assets/6ba6392565392895.gif','contain','#fff0f4'],
   'twofourtysixpm':['assets/0b8ff29a2a01f62d-1600.webp','contain','#101010'],
   'monoupload':['media/square-thumbnails/monoupload-square-v2.png','cover','#ffc66d'],
   'iq-font':['assets/199942ada813f8dd-960.webp','cover','#777']
  };
  const preview=squarePreviews[projectId];
  const asset=preview?{src:preview[0]}:project?.cover||project?.images?.[0];
  if(preview){img.src=preview[0];img.removeAttribute('srcset');img.removeAttribute('sizes');card.dataset.squarePreview=projectId;card.style.background=preview[2];img.style.setProperty('object-fit',preview[1],'important');}
  if(asset?.srcset){img.srcset=asset.srcset;img.sizes='(max-width:600px) 29vw, (max-width:1000px) 22vw, 17vw';}
  img.loading='eager';card.append(img);
  if(projectId==='bieber-art-map'){const title=document.createElement('span');title.className='v2-bieber-title';title.setAttribute('aria-hidden','true');title.append(document.createTextNode('Bieber'),document.createElement('br'),document.createTextNode('Art Map'));card.append(title);}
  grid.append(card);cards.set(link,card);
  card.addEventListener('pointerenter',()=>activate(link,false));card.addEventListener('pointerleave',clear);
  card.addEventListener('focus',()=>activate(link,false));card.addEventListener('blur',clear);
  link.addEventListener('pointerenter',()=>activate(link,true));link.addEventListener('pointerleave',clear);
  link.addEventListener('focus',()=>activate(link,true));link.addEventListener('blur',clear);
 }
 let lastColumns=0,archiveMode=false;
 function fillGrid(){
  if(typeof archiveMode!=='undefined'&&archiveMode)return;
  const cols=innerWidth>=2240?5:innerWidth>1000?4:innerWidth>600?3:2;
  if(cols===lastColumns)return;lastColumns=cols;
  grid.querySelectorAll('.v2-grid-filler').forEach(e=>e.remove());
  const needed=(cols-grid.children.length%cols)%cols;
  const used=new Set([...grid.querySelectorAll('img')].map(img=>feedKey(img.getAttribute('src'))));
  const feed=shuffle(uniqueFeed());
  for(const asset of feed){
   if(grid.querySelectorAll('.v2-grid-filler').length>=needed)break;
   if(used.has(feedKey(asset.src)))continue;
   used.add(feedKey(asset.src));
   const tile=document.createElement('div');tile.className='v2-board-picture v2-grid-filler';tile.setAttribute('aria-hidden','true');
   const img=new Image();img.src=asset.src;img.alt='';img.loading='eager';
   if(asset.srcset){img.srcset=asset.srcset;img.sizes='20vw';}
   decorateFeedTile(tile,asset);tile.append(img);grid.insertBefore(tile,grid.children[Math.floor(Math.random()*(grid.children.length+1))]||null);
  }
 }
 fillGrid();shuffle([...grid.children]).forEach(tile=>grid.append(tile));window.addEventListener('resize',fillGrid);
 const workTiles=[...grid.children];
 function archiveGrid(){
  const feed=shuffle(uniqueFeed());
  const cols=innerWidth>=2240?5:innerWidth>1000?4:innerWidth>600?3:2;
  const count=Math.ceil(cards.size/cols)*cols;
  const tiles=feed.slice(0,count).map(asset=>{const tile=document.createElement('div');tile.className='v2-board-picture';const img=new Image();img.src=asset.src;img.alt='Visual work by Tom Galle';img.loading='lazy';if(asset.srcset){img.srcset=asset.srcset;img.sizes='(max-width:600px) 29vw, 17vw';}decorateFeedTile(tile,asset);tile.append(img);return tile;});
  grid.replaceChildren(...tiles);board.scrollTop=0;
 }
 window.addEventListener('v2archivechange',event=>{clear();archiveMode=event.detail.archive;if(archiveMode)archiveGrid();else{grid.replaceChildren(...workTiles);lastColumns=0;fillGrid();board.scrollTop=0;}});
 function draw(){
  frame=null;if(window.V2_MODE!=='work'||archiveMode||!selected||!document.body.classList.contains('v2-home')){svg.style.display='none';return;}
  const card=cards.get(selected);const title=selected.querySelector('.index-project-title');const a=title.getBoundingClientRect(),b=card.getBoundingClientRect();
  let x=a.right+13,y=(a.top+a.bottom)/2,ex=b.left+12,ey=(b.top+b.bottom)/2;
  if(!pointsToPicture){[x,ex]=[ex,x];[y,ey]=[ey,y];}
  const dx=ex-x,dy=ey-y,L=Math.max(1,Math.hypot(dx,dy)),ux=dx/L,uy=dy/L,px=-uy,py=ux;
  const g=gesture||{sign:1,radius:36,position:.5,style:0,wiggle:45};
  const sign=g.sign;
  const radius=Math.min(g.radius,Math.max(20,L*.15)),cx=x+dx*g.position,cy=y+dy*g.position;
  const point=(along,across)=>`${cx+ux*along+px*across} ${cy+uy*along+py*across}`;
  const endx=ex,endy=ey;
  const at=(t,off)=>`${x+dx*t+px*off} ${y+dy*t+py*off}`;
  const finish=`${endx-ux*45} ${endy-uy*45}, ${endx} ${endy}`;
  let curve;
  if(g.style===0){
   curve=`M ${x} ${y} C ${at(.12,sign*g.wiggle)}, ${point(-radius*2,-sign*radius)}, ${point(-radius,0)} C ${point(0,sign*radius*2.7)}, ${point(radius*1.6,sign*radius*2.3)}, ${point(radius,0)} C ${point(radius*.4,-sign*radius*2)}, ${point(-radius,-sign*radius*1.7)}, ${point(-radius*.4,0)} C ${point(radius,sign*radius)}, ${finish}`;
  }else if(g.style===1){
   curve=`M ${x} ${y} C ${at(.08,-sign*g.wiggle)}, ${at(.18,sign*g.wiggle*1.4)}, ${at(.3,0)} S ${at(.38,-sign*g.wiggle*1.8)}, ${at(.5,0)} S ${at(.62,sign*g.wiggle*1.7)}, ${at(.72,0)} S ${finish}`;
  }else if(g.style===2){
   curve=`M ${x} ${y} C ${at(.18,sign*g.wiggle*1.6)}, ${at(.4,sign*g.wiggle*1.6)}, ${at(.49,0)} C ${at(.6,-sign*radius*2.5)}, ${at(.27,-sign*radius*2.5)}, ${at(.36,0)} C ${at(.46,sign*radius*2)}, ${at(.75,-sign*g.wiggle)}, ${at(.82,0)} C ${at(.88,sign*25)}, ${finish}`;
  }else{
   curve=`M ${x} ${y} C ${at(.08,sign*g.wiggle)}, ${at(.23,-sign*g.wiggle*1.8)}, ${at(.34,0)} C ${at(.43,sign*radius*3)}, ${at(.57,sign*radius*3)}, ${at(.52,0)} C ${at(.46,-sign*radius*2.1)}, ${at(.33,-sign*radius*2.1)}, ${at(.43,0)} S ${at(.7,sign*g.wiggle)}, ${at(.77,0)} S ${finish}`;
  }
  svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);svg.style.display='block';
  path.setAttribute('d',curve);


 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
 function activate(link,fromTitle){if(archiveMode||window.V2_MODE!=='work')return;clear();selected=link;pointsToPicture=fromTitle;gesture={sign:Math.random()<.5?-1:1,radius:24+Math.random()*40,position:.32+Math.random()*.32,style:Math.floor(Math.random()*4),wiggle:35+Math.random()*55};const card=cards.get(link);card.classList.add('is-linked');link.classList.add('is-linked');if(fromTitle)card.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});else link.scrollIntoView({block:'nearest',behavior:'instant'});schedule();}
 function clear(){if(selected){cards.get(selected)?.classList.remove('is-linked');selected.classList.remove('is-linked');}selected=null;svg.style.display='none';}
 board.addEventListener('scroll',schedule);document.querySelector('#sidebar').addEventListener('scroll',schedule);window.addEventListener('resize',schedule);window.addEventListener('hashchange',clear);
})();
