(() => {
const f=document.getElementById('website-booking-form');if(!f)return;
const fields=document.getElementById('website-booking-fields'),button=f.querySelector('[type=submit]'),status=document.getElementById('website-booking-status');
let token='',widget=null,busy=false,clientId=crypto.randomUUID();
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const maxBookingDate=()=>new Date(Date.parse(today()+'T00:00:00Z')+14*86400000).toISOString().slice(0,10);
const syncDateBounds=()=>{f.elements.date.min=today();f.elements.date.max=maxBookingDate()};
syncDateBounds();f.elements.date.value=today();
f.elements.date.addEventListener('focus',syncDateBounds);
const sync=()=>{button.disabled=busy||!token||fields.disabled};
const resetChallenge=()=>{token='';sync();if(widget!==null&&window.turnstile)window.turnstile.reset(widget)};
window.initWebBookingTurnstile=()=>{
 if(widget!==null)return;
 widget=window.turnstile.render('#website-booking-challenge',{sitekey:'0x4AAAAAAGUpMNKDTIg5WLeM',action:'website_booking',language:'en',theme:'dark',size:'flexible',callback:t=>{token=t;sync();if(status.dataset.challengeError){status.textContent='';delete status.dataset.challengeError}},'expired-callback':()=>{token='';sync()},'error-callback':()=>{token='';sync();status.dataset.challengeError='1';status.textContent='Security verification failed. Refresh the page or use Telegram.'}});
 fields.disabled=false;sync();
};
f.querySelectorAll('[data-count]').forEach(b=>b.addEventListener('click',()=>{f.elements.guests.value=String(Math.max(1,Math.min(20,(Number(f.elements.guests.value)||2)+Number(b.dataset.count))));clientId=crypto.randomUUID()}));
f.addEventListener('input',e=>{if(e.target.name==='phone')e.target.setCustomValidity('');if(e.target.name&&e.target.name!=='cf-turnstile-response')clientId=crypto.randomUUID()});
f.addEventListener('submit',async e=>{
 e.preventDefault();syncDateBounds();if(busy||!token||fields.disabled||!f.reportValidity())return;
 const phone=f.elements.phone.value.trim();if(!/^\+?[\d ()-]+$/.test(phone)||phone.replace(/\D/g,'').length<10||phone.replace(/\D/g,'').length>15){f.elements.phone.setCustomValidity('Please check your phone number.');f.elements.phone.reportValidity();return}
 const body={kind:'booking',date:f.elements.date.value,time:f.elements.time.value,guests:Number(f.elements.guests.value),name:f.elements.name.value.trim(),phone,consent:f.elements.consent.checked,clientId,token};
 if(!body.name||!body.consent){status.textContent='Please check your name and consent to data processing.';return}
 busy=true;fields.disabled=true;sync();status.textContent='Submitting your request…';
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),25000);
 try{const r=await fetch(f.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:controller.signal,body:JSON.stringify(body)});const d=await r.json();if(!r.ok||d.ok!==true)throw Error('Unable to submit your request. Please check the details or contact the restaurant.');f.reset();syncDateBounds();f.elements.date.value=today();clientId=crypto.randomUUID();status.textContent='Request submitted. Please wait for our team to confirm your reservation.'}
 catch(err){status.textContent=err.name==='AbortError'?'The response took too long. Retry this request or call the restaurant.':err.message==='Failed to fetch'?'Unable to reach the server. Try again or use Telegram.':(err.message||'Unable to submit your request. Please try again.')}
 finally{clearTimeout(timeout);busy=false;fields.disabled=false;resetChallenge()}
});
setTimeout(()=>{if(widget===null){status.dataset.challengeError='1';status.textContent='Security verification could not load. Use Telegram or call the restaurant.'}},12000);
})();
