(()=>{
 const colors={
  ivory:['Ivory Orange','#1C1917','#C2410C','#F5F2EB','#1C1917','#C2410C'],
  ember:['Charcoal Orange','#27272A','#EA580C','#FFF7ED','#18181B','#B94208'],
  ocean:['Midnight Blue','#102442','#377DFF','#EEF5FF','#081529','#2156BE'],
  jade:['Deep Emerald','#0C3231','#0DA581','#EAFAF4','#071F20','#05725B'],
  violet:['Royal Violet','#25213D','#9263FF','#F6F2FF','#17142C','#683CC4'],
  rose:['Burgundy Rose','#3B1D2D','#EC567C','#FFF1F5','#25111F','#B72E56'],
  mocha:['Original Mocha','#1E140E','#A67C52','#FAF7F2','#1C1917','#875831']
 };
 const storage=(()=>{try{return window.sessionStorage}catch{return {getItem:()=>null,setItem:()=>{}}}})();
 const root=document.documentElement,params=new URLSearchParams(location.search);
 let selected=params.get('theme')||storage.getItem('zsTheme7')||'ivory';
 if(!Object.hasOwn(colors,selected))selected='ivory';
 const mark='<path fill="white" d="M10 11h44L43 22H10zM10 53l11-11h33v11zM10 39l14-14h16L26 39z"/><path fill="white" opacity=".6" d="M54 25 40 39H29l14-14z"/>';
 function apply(key){
  selected=key;
  const [name,base,accent,soft,ink,deep]=colors[key];
  root.dataset.palette=key;
  for(const [k,v] of Object.entries({base,accent,soft,ink,deep}))root.style.setProperty('--zs-'+k,v);
  storage.setItem('zsTheme7',key);
 }
 apply(selected);
 window.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-brand-initials]').forEach(el=>{
   el.innerHTML='<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 64 64">'+mark+'</svg>';
  });
  // Keep SVG animation styles isolated while inheriting the page palette.
  const illustration=document.querySelector('#contact .intro img');
  if(illustration){
   fetch(illustration.src).then(async response=>{
    if(!response.ok)return;
    const doc=new DOMParser().parseFromString(await response.text(),'image/svg+xml');
    if(doc.documentElement.localName!=='svg')return;
    const host=document.createElement('div');
    host.className='zsIllustration';
    host.setAttribute('role','img');
    host.setAttribute('aria-label',illustration.alt);
    host.attachShadow({mode:'open'}).append(document.importNode(doc.documentElement,true));
    illustration.replaceWith(host);
   }).catch(()=>{}); // The original local image remains if loading fails.
  }
  if(params.has('theme'))storage.setItem('zsCompare','yes');
  if(!storage.getItem('zsCompare'))return;
  const dock=document.createElement('aside');dock.id='zsThemes';
  dock.innerHTML='<button id="zsToggle" aria-expanded="false" aria-controls="zsOptions"><i></i> Themes</button><div id="zsOptions" hidden><strong>Choose a theme</strong></div>';
  document.body.appendChild(dock);
  const toggle=dock.querySelector('#zsToggle'),panel=dock.querySelector('#zsOptions');
  function show(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',open)}
  toggle.onclick=()=>show(panel.hidden);
  for(const [key,[name,base,accent,soft]] of Object.entries(colors)){
   const btn=document.createElement('button');btn.dataset.key=key;
   btn.innerHTML='<i style="background:linear-gradient(120deg,'+base+' 40%,'+accent+' 40% 75%,'+soft+' 75%)"></i>'+name;
   btn.onclick=()=>{
    apply(key); refresh();
    const path=new URL(location.href);path.searchParams.set('theme',key);history.replaceState(null,'',path);
    show(false);toggle.focus({preventScroll:true});
   };
   panel.append(btn);
  }
  function refresh(){panel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===selected))}
  refresh();
  document.addEventListener('click',e=>{if(!dock.contains(e.target))show(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')show(false)});
 });
})();
