if($('#write')){
 const form=$('#post'), fields=form.elements, cards=[...document.querySelectorAll('.story')];
 const topics=new Set(cards.map(c=>c.querySelector('b').textContent));
 for(const name of topics){
  $('#topics').add(new Option(name,name));
  $('#categories').append(new Option(name,name));
 }
 $('#find').oninput=$('#topics').onchange=()=>{
  for(const card of cards)card.hidden=!!(($('#topics').value&&card.querySelector('b').textContent!==$('#topics').value)||!card.textContent.toLowerCase().includes($('#find').value.trim().toLowerCase()));
  $('#empty').hidden=cards.some(c=>!c.hidden);
 };
 const draftKey='aa-article-draft';
 const status=form.querySelector('output');
 let generated='';
 function update(){
  if(!fields.slug.value||fields.slug.value===generated){
   generated=fields.title.value.toLowerCase().slice(0,110).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
   fields.slug.value=generated;
  }
  const n=(fields.body.value.match(/\S+/g)||[]).length;
  $('#estimate').textContent=n+' words · '+Math.max(1,Math.ceil(n/200))+' min read';
 }
 try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem(draftKey)||'{}')))if(k!=='key'&&fields[k])fields[k].value=v}catch{}
 update();
 form.oninput=()=>{status.textContent='';update()};
 $('#write').onclick=()=>$('#editor').showModal();
 $('#dismiss').onclick=()=>$('#editor').close();
 $('#editor').onclose=()=>fields.key.value='';
 function payload(){const d=Object.fromEntries(new FormData(form));delete d.key;return d}
 $('#draft').onclick=()=>{
  try{localStorage.setItem(draftKey,JSON.stringify(payload()));status.textContent='Draft saved on this device.'}
  catch{status.textContent='Browser storage unavailable. Copy your text before leaving.'}
 };
 form.onsubmit=async ev=>{
  ev.preventDefault();
  const button=form.querySelector('[type=submit]');
  button.disabled=true;
  try{
   const response=await fetch('/api/blog',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+fields.key.value.trim()},body:JSON.stringify(payload())});
   const result=await response.json();
   if(!response.ok){status.textContent=result.error;return}
   try{localStorage.removeItem(draftKey)}catch{}
   location.assign(result.path);
  }catch{status.textContent='Could not confirm publication. Check the blog before retrying.'}
  finally{button.disabled=false}
 };
}
