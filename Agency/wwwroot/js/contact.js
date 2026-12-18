const form=document.querySelector('#inquiry');
const {message,phone,service}=form.elements;
function validate(){
 const words=(message.value.match(/\S+/gu)||[]).length;
 const count=document.querySelector('#count');
 count.textContent=words+' / 500 words';
 count.classList.toggle('over',words>500);
 message.setCustomValidity(words>500?'Please shorten your message to 500 words.':words?'':'Please enter a message.');
 form.elements.namedItem('name').setCustomValidity(form.elements.namedItem('name').value.trim()?'':'Please enter your name.');
 phone.setCustomValidity(phone.value&&!/^\d{7,15}$/.test(phone.value.replace(/\D/g,''))?'Please enter 7 to 15 digits.':'');
}
form.oninput=validate;
form.onsubmit=async event=>{
 event.preventDefault();validate();if(!form.reportValidity())return;
 const submit=form.querySelector('button'),output=form.querySelector('output');
 submit.disabled=true;output.textContent='Saving your inquiry…';
 const data=Object.fromEntries(new FormData(form));
 function direct(ref){
  const subject=data.service+' inquiry'+(ref?' #'+ref:'');
  const body=[data.name,data.email,data.phone,data.message].filter(Boolean).join('\r\n');
  const email=document.createElement('a');
  email.href='mailto:'+SITE_CONFIG.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  email.textContent='Open email draft';
  const wa=document.createElement('a');
  wa.href='https://wa.me/'+SITE_CONFIG.whatsappNumber+'?text='+encodeURIComponent('Hi ZenvioraSolutions, '+subject+'\n'+data.message);
  wa.textContent='Chat on WhatsApp';wa.target='_blank';wa.rel='noopener noreferrer';
  output.append(document.createElement('br'),email,wa);
 }
 try{
 const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const result=await response.json();
 if(!response.ok){output.textContent=result.error;return}
 output.textContent='Inquiry #'+result.id+' saved. '+(result.queued?'Email notification queued.':'To notify ZenvioraSolutions now, open a draft below and press Send.');
 if(!result.queued)direct(result.id);
 form.reset();validate();
 }catch{output.textContent='Could not confirm receipt. Please send your message directly.';direct()}
 finally{submit.disabled=false}
};
const params = new URLSearchParams(location.search);
const requestedService = params.get('service');
const slug = requestedService === 'web' ? 'web-development' : requestedService;
const selectedService = Array.from(service.options).find(option => option.dataset.slug && option.dataset.slug === slug);
if (selectedService) {
 service.value = selectedService.value;
 const concept = params.get('concept');
 if (concept && !message.value) {
  message.value = 'I’m interested in ' + selectedService.value + '. Could we discuss the “' + concept.slice(0, 50) + '” concept for my business?';
  validate();
 }
}
