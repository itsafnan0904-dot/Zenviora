(()=>{
 const [slug,title,rows]=window.servicePreview;
 const shop=slug==='e-commerce-development';
 const bg=['#14493f','#433875','#245884','#873f36','#365367','#672c50','#2f5362','#4d453d'];
 const examples=['North','Studio','Arc','Cloud','Field','West','Peak','Ocean'];
 function preview([name,values],i){
  if(slug==='ai-agents')return '/image/AIAgents/agent'+i+'.svg';
  if(shop)return '/image/ECommerceDevelopment/'+values.split('|')[0]+'.jpg';
  return '/image/'+document.querySelector('#web').dataset.folder+'/'+slug+i+'.png';
 }
 window.serviceImages=rows.map(preview);
 window.crmDesigns=rows.map(([name,values,desc],i)=>[i,name,'Concept','','',desc]);
 window.serviceCard=i=>{
  const [name,values]=rows[i], [,product,price]=values.split('|');
  const img='<img src="'+window.serviceImages[i]+'" alt="'+name+'">';
  if(!shop)return '<div class="mock dashboard">'+img+'</div>';
  return '<div class="mock shopPreview">'+img+'<div><b>'+examples[i]+'　/　SHOP</b><strong>'+product+'</strong><span>$'+price+'</span><b>View details　↗</b></div></div>';
 };
})();
