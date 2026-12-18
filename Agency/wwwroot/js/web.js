const crmPage=!!window.crmDesigns;
const concepts=window.crmDesigns || [
 ['trek','Northbound','Adventure travel','Beyond the<br>ordinary.','Explore trips','A trip planner with guided routes, seasonal departures and group bookings.'],
 ['home','Forma','Interior design','Quiet spaces.<br>Lasting design.','See spaces','An editorial project gallery with room collections and consultation requests.'],
 ['run','Pace®','Sports store','RUN<br>WILD.','Shop footwear','A footwear storefront with size selection, colour options and a streamlined checkout.'],
 ['stay','Casa Sol','Villa rentals','A place<br>in the sun.','Check availability','A villa booking site with date selection, photo tours and guest reviews.'],
 ['audio','Mono°','Product launch','Pure sound.','Discover M1','A focused product page with technical specifications, model comparisons and preorders.'],
 ['cafe','Roast & Co.','Coffee shop','Slow mornings.<br>Bold coffee.','Shop coffee','A coffee subscription store with roast profiles, delivery schedules and gift orders.'],
 ['coast','Waypoint','Road trips','The open road','Plan a route','A road trip guide with interactive itineraries and saved stops.'],
 ['dine','Olivé','Restaurant','At the table.','Book a table','A restaurant website with seasonal menus, table reservations and private dining inquiries.']
];
const hdSlug=window.servicePreview?.[0] || (crmPage?'crm':'web');
const folder={"crm": "CRM", "software-development": "SoftwareDevelopment", "saas-development": "SaaSDevelopment", "ai-agents": "AIAgents", "business-automation": "BusinessAutomation"};
const hdViews=Object.hasOwn(folder,hdSlug);
const originalImage=i=>'/image/'+folder[hdSlug]+'/'+hdSlug+i+'.jpg';
const previewImage=i=>originalImage(i).replace('.jpg','.webp');
const orbit=$('.orbit'), viewer=$('#viewer'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0, paused=reduced.matches, last=performance.now(),distance=0, timer, originCard;
function mock(i){
 const [file,brand,type,title,cta]=concepts[i];
 if(hdViews)return '<div class="mock dashboard"><img src="'+previewImage(i)+'" alt="'+brand+' interface concept'+'"></div>';
 if(window.serviceCard)return window.serviceCard(i);
 if(crmPage)return '<div class="mock dashboard"><img src="/image/WebDevelopment/'+file+'.jpg" alt="'+brand+'"></div>';
 return '<div class="mock '+file+'"><img src="/image/WebDevelopment/'+file+'.jpg" alt=""><div class="topline"><b>'+brand+'</b><span>Discover　　 Our story　　 Contact</span><i>☰</i></div><div class="headline">'+title+'</div><div class="pretend">'+cta+'　↗</div></div>';
}
function card(i){
 const el=document.createElement('button');
 el.setAttribute('aria-label','Preview '+concepts[i][1]);
 el.innerHTML=mock(i);
 el.onclick=()=>{originCard=el;index=i;clearTimeout(hoverTimer);viewer.showModal();draw();document.body.style.overflow='hidden'};
 return el;
}
document.querySelectorAll('.webScene').forEach((webScene,j)=>{
 const btn=webScene.appendChild(card(j+1));
 webScene.previousElementSibling.querySelector('button').onclick=()=>btn.click();
});
const choices=concepts.map(([file,name],i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<img alt="" src="'+(hdViews ? previewImage(i) : window.serviceImages?.[i] || '/image/WebDevelopment/'+file+'.jpg')+'">';
 btn.setAttribute('aria-label',name);
 btn.onclick=()=>{index=i;draw()};
 return $('#choices').appendChild(btn);
});
const credits=document.createElement('div');
if(hdViews){
 $('.overline').textContent='Design concepts • Sample data';
 credits.className='hdCredits';
 $('#choices').after(credits);
}
const panels=concepts.map((_,i)=>orbit.appendChild(card(i)));
function draw(auto=false){
 panels.forEach((el,i)=>{
  const n=(i-index+12)%8-4;
  el.style.setProperty('--offset',n);
  el.style.setProperty('--depth',Math.abs(n));
  el.style.zIndex=5-Math.abs(n);
  el.style.opacity=Math.abs(n)>2?0:1;
  el.inert=Math.abs(n)>1;
  el.tabIndex=n===0?0:-1;
 });
 const [file,name,type,title,cta,detail]=concepts[index];
 $('#caption').textContent='0'+(index+1)+'  /  08　 ·　'+(crmPage?name:type);
 choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',index===i));
 $('#large').innerHTML=mock(index);
 if(hdViews && viewer.open){
  const preview=$('#large img');
  const hd=new Image();
  hd.alt=preview.alt;
  hd.src=originalImage(index);
  hd.decode().then(()=>preview.replaceWith(hd)).catch(()=>{});
 }
 $('#viewer strong').textContent=name+'  /  '+type;
 $('#viewer p').textContent=detail;
 if(hdViews){
  credits.innerHTML='<a href="'+originalImage(index)+'" target="_blank" rel="noopener">Open HD ↗</a> · 2200 × 1280 · ZenvioraSolutions';
 }
 $('#viewer .project').href='/contact?service='+(window.servicePreview?.[0] || (crmPage?'crm':'web'))+'&concept='+encodeURIComponent(name)+'#inquiry';
 if(!auto) restartGuide();
}
const guide=$('.guide');
const cycle=3000, lead=900;
let hideGuide;
function restartGuide(immediate=false){
 clearTimeout(timer);
 clearTimeout(hideGuide);
 guide.classList.remove('demo');
 if(paused||viewer.open)return;
 if(immediate)demo();
 else timer=setTimeout(demo,cycle-lead);
}
function demo(){
 if(paused||viewer.open)return;
 guide.classList.add('demo');
 timer=setTimeout(()=>{
  if(paused||viewer.open)return;
  index=(index+concepts.length-1)%concepts.length;
  draw(true);
  hideGuide=setTimeout(()=>guide.classList.remove('demo'),750);
  timer=setTimeout(demo,cycle-lead);
 },lead);
}
function move(n){index=(index+n+8)%8;draw()}
document.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>move(+el.dataset.step));
function motion(){
 $('#motion').textContent=paused?'▷':'Ⅱ';
 $('#motion').setAttribute('aria-label',paused?'Play motion':'Pause motion');
 $('#web').classList.toggle('still',paused);
 draw();
}
$('#motion').onclick=()=>{paused=!paused;motion()};
$('#exitView').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{document.body.style.overflow='';originCard?.focus({preventScroll:true});restartGuide(true)};
document.addEventListener('keydown',e=>{
 if((viewer.open||scrollY<orbit.offsetHeight)&&['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowRight'?1:-1);
});
let hoverTimer,locked=0;
orbit.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||e.buttons||performance.now()<locked)return;
 const i=panels.indexOf(e.target.closest('button'));
 clearTimeout(hoverTimer);
 if(i===index){restartGuide();return}
 if(i>=0)hoverTimer=setTimeout(()=>{
  if(panels[i].matches(':hover')&&!viewer.open){locked=performance.now()+850;index=i;draw()}
 },170);
});
orbit.onpointerleave=()=>clearTimeout(hoverTimer);
for(const surface of [orbit,viewer]){
 let sum=0,previous=0,done=false,x,y,ignore=0;
 surface.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
  e.preventDefault();
  const now=performance.now();
  if(now-previous>160){sum=0;done=false}
  previous=now;
  sum+=e.deltaX*(e.deltaMode?16:1);
  if(!done&&Math.abs(sum)>30){done=true;clearTimeout(hoverTimer);locked=now+950;move(Math.sign(sum))}
 },{passive:false});
 surface.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 surface.ontouchcancel=()=>x=null;
 surface.ontouchend=e=>{
  if(x==null)return;
  const t=e.changedTouches[0],dx=t.clientX-x;
  if(Math.abs(dx)>Math.max(32,Math.abs(t.clientY-y))){ignore=performance.now()+400;move(dx<0?1:-1)}
  x=null;
 };
 surface.addEventListener('click',e=>{if(performance.now()<ignore){e.preventDefault();e.stopPropagation()}},true);
}
const bands=[...document.querySelectorAll('.ribbon')];
bands.forEach((band,j)=>{
 for(let k=0;k<4;k++)for(let i=0;i<4;i++){
  const el=card(i+j*4);el.tabIndex=k===0?0:-1;band.append(el);
 }
});
function animate(now){
 const elapsed=Math.min(55,now-last);last=now;
 if(!paused&&!viewer.open&&!$('.collection').matches(':hover')&&!$('.collection').matches(':focus-within'))distance+=elapsed*.022;
 bands.forEach((band,j)=>{
  const period=band.offsetWidth/4;
  const shift=(distance+(paused?0:scrollY*.43))%period;
  band.style.transform='translate3d('+(j?shift-period:-shift)+'px,0,0)';
 });
 orbit.style.setProperty('--roll',paused?0:Math.min(scrollY*.018,9));
 requestAnimationFrame(animate);
}
$('#web').addEventListener('pointerdown',e=>{
 if(reduced.matches||paused||viewer.open)return;
 const ring=document.createElement('div');ring.className='tapRing';
 ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';document.body.append(ring);
 ring.onanimationend=()=>ring.remove();
});
motion();restartGuide(true);requestAnimationFrame(animate);
