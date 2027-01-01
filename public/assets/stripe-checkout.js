(()=>{
'use strict';
const key='deep-earth.shopping-bag.v1',pending='deep-earth.stripe.pending.v1';
const button=document.getElementById('stripe-pay'),section=document.getElementById('stripe-section'),status=document.getElementById('stripe-status'),country=document.getElementById('delivery-country');
let enabled=false,busy=false,mode='test';
function cart(){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function refresh(){button.disabled=!enabled||busy||!cart().length}
async function post(path,data){const r=await fetch('/api/stripe/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),j=await r.json();if(!r.ok)throw Error(j.error||'Stripe checkout failed.');return j}
button.addEventListener('click',async()=>{
 if(!enabled||busy||!cart().length)return;
 busy=true;refresh();status.textContent='Preparing Stripe Checkout…';
 try{const snapshot=cart(),order=await post('create',{cart:snapshot,country:country.value});sessionStorage.setItem(pending,JSON.stringify({id:order.id,cart:snapshot,mode}));location.assign(order.approval)}catch(e){status.textContent=e.message;busy=false;refresh()}
});
document.addEventListener('click',e=>{if(e.target.closest('[data-cart-lines] button'))setTimeout(refresh,0)});
window.addEventListener('storage',refresh);
(async()=>{
 const params=new URLSearchParams(location.search),id=params.get('stripe_session');
 try{const r=await fetch('/api/stripe/status',{cache:'no-store'}),j=await r.json();enabled=r.ok&&j.ready;mode=j.mode;
 if(!enabled)return;
 section.hidden=false;button.textContent=mode==='test'?'Pay by card (test only)':'Pay by card';
 status.textContent=(mode==='test'?'Test checkout only — no real money is collected. ':'')+'Visa, Mastercard, and eligible Apple Pay / Google Pay via Stripe. Enter your delivery address securely at Stripe.';
 if(params.has('stripe_cancelled')){status.textContent='Stripe checkout cancelled. Your bag is unchanged.';history.replaceState(null,'','/checkout/')}
 if(id){busy=true;refresh();status.textContent='Confirming Stripe payment…';const saved=JSON.parse(sessionStorage.getItem(pending)||'null');if(!saved||saved.id!==id||saved.mode!==mode)throw Error('Order session not found. Check your Stripe payment before retrying.');const result=await post('confirm',{id});if(!result.paid)throw Error('Payment is not confirmed.');if(JSON.stringify(cart())===JSON.stringify(saved.cart)){localStorage.removeItem(key);window.dispatchEvent(new Event('pageshow'))}sessionStorage.removeItem(pending);history.replaceState(null,'','/checkout/');enabled=false;status.textContent=mode==='test'?'Test payment confirmed. No real money collected.':'Payment confirmed. Thank you for your order.'}
 }catch(e){section.hidden=false;enabled=false;status.textContent=e.message}
 busy=false;refresh();
})();
})();
