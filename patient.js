const $=q=>document.querySelector(q);
const localPreview=document.body.hasAttribute('data-preview');
const closedDates=new Set([]); // Add confirmed full-day closures as YYYY-MM-DD (Ahmedabad).
function ist(now=new Date()){
 const d=new Date(now.getTime()+330*60000);
 return {date:d.toISOString().slice(0,10),minutes:d.getUTCHours()*60+d.getUTCMinutes()};
}
function day(date,n=0){return new Date(Date.parse(date+'T00:00:00Z')+86400000*n)}
function closed(date){return !day(date).getUTCDay()||closedDates.has(date)}
function schedule({date,minutes}){
 if(!closed(date)){
 if(minutes<660)return ['Opens at 11 am',false];
 if(minutes<840)return ['Open until 2 pm',true];
 if(minutes<1020)return ['Reopens at 5 pm',false];
 if(minutes<1200)return ['Open until 8 pm',true];
 }
 let n=1;while(closed(day(date,n).toISOString().slice(0,10)))n++;
 const label=n===1?'tomorrow':day(date,n).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});
 return ['Closed today. Opens '+label+' at 11 am',false];
}
function refresh(){
 const [text,open]=schedule(ist());
 document.querySelectorAll('.now').forEach(e=>{e.textContent=text;e.classList.toggle('on',open)});
 if($('#bf-date'))$('#bf-date').min=ist().date;
}
function review(title,body){
 const dialog=$('#review');dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=body;dialog.showModal();
}
function booking(){
 const form=$('#bookForm'); if(!form)return;
 const doc=$('#bf-doctor'),date=$('#bf-date'),slot=$('#bf-slot');
 const nirmal=()=>doc.selectedIndex===1;
 if(new URLSearchParams(location.search).get('doctor')==='nirmal')doc.selectedIndex=1;
 function validate(){
  const t=ist(), d=date.value, today=d===t.date;
  date.min=t.date;
  const error=!d?'':d<t.date?'Please choose today or a future date.':closed(d)?'The clinic is closed on this date. Choose another day.':today&&t.minutes>=1200?'Today’s sessions have ended. Choose another day.':'';
  date.setCustomValidity(error);
  slot.options[1].disabled=today&&t.minutes>=840;
  if(slot.selectedIndex===1&&slot.options[1].disabled)slot.selectedIndex=0;
  slot.disabled=!!error||nirmal();
  $('#date-note').textContent=error||(!nirmal()&&today&&t.minutes>=840?'Only the evening session remains today.':'');
 }
 function recipient(){
  $('#recipient').textContent=nirmal()?'Dr. Nirmal Shah · +91 70968 79606 · By appointment. Please confirm a time before visiting.':'Clinic desk · +91 91738 94667 · Walk-ins also welcome during clinic hours.';
  slot.parentElement.hidden=nirmal();
  slot.selectedIndex=0;
  validate();
 }
 doc.onchange=recipient;recipient();
 date.oninput=date.onchange=validate;
 form.onsubmit=e=>{
  e.preventDefault();
  const original=slot.selectedIndex;validate();
  if(!form.reportValidity()||original!==slot.selectedIndex)return;
  const number=doc.selectedOptions[0].dataset.whatsapp;
  const msg=['Hello, I’d like to request an appointment with '+(nirmal()?'Dr. Nirmal Shah':'Dr. Sahaj Shah')+'.',
    date.value?day(date.value).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'',
    nirmal()?'':slot.value,'Please confirm availability.'].filter(Boolean).join('\n');
  if(localPreview)return review('WhatsApp draft','To +'+number+'\n\n'+msg+'\n\nPreview only. Nothing has been sent.');
  window.open('https://wa.me/'+number+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');
 };
}
function language(code){
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===code)));
 document.querySelectorAll('.translation').forEach(s=>s.hidden=s.lang!==code);
}
function initialize(){
 refresh();booking();
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>language(b.dataset.lang));
 language(['gu','hi'].includes(location.hash.slice(1))?location.hash.slice(1):'en');
 const search=$('#search');
 if(search)search.oninput=()=>{let n=0;document.querySelectorAll('.faq-item').forEach(item=>{item.hidden=!item.textContent.toLowerCase().includes(search.value.trim().toLowerCase());if(!item.hidden)n++});$('#count').textContent=n?n+' questions':'No matches. Try “parking” or “hours”.'};
}
setInterval(refresh,30000);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pageshow',refresh);
if(!localPreview){initialize();window.addEventListener('hashchange',()=>language(location.hash.slice(1)))}
