(()=>{
'use strict';
const key='deep-earth.shopping-bag.v1',pending='deep-earth.paypal.pending.v1',button=document.getElementById('paypal-pay'),status=document.getElementById('paypal-status'),form=document.getElementById('delivery-form'),country=document.getElementById('delivery-country'),quoteNode=document.getElementById('delivery-quote');
let enabled=false,busy=false,validQuote=false,seq=0,mode='sandbox';
function cart(){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function refresh(){button.disabled=!enabled||busy||!validQuote||!cart().length}
async function post(action,data){const r=await fetch('/api/paypal/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});let result;try{result=await r.json()}catch{throw Error('Checkout is temporarily unavailable. Please refresh and try again.')}if(!r.ok)throw Error(result.error||'PayPal request failed.');return result}
function row(label,value,total=false){let wrap=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');wrap.className='de-bag-summary-row'+(total?' total':'');a.textContent=label;b.textContent=value;wrap.append(a,b);return wrap}
async function updateQuote(){const version=++seq;validQuote=false;refresh();document.getElementById('delivery-origin').textContent=country.value==='JP'?'Dispatch from China.':'Dispatch from New Zealand.';if(!cart().length){quoteNode.replaceChildren(row('Total','NZD $0.00',true));return}quoteNode.textContent='Calculating delivery…';try{const q=await post('quote',{cart:cart(),country:country.value});if(version!==seq)return;quoteNode.replaceChildren(row('Subtotal','NZD $'+q.breakdown.item_total.value),row('Delivery',q.breakdown.shipping.value==='0.00'?'Free shipping · NZD $0.00':'NZD $'+q.breakdown.shipping.value),row('Total','NZD $'+q.value,true));validQuote=true}catch(e){if(version===seq)quoteNode.textContent=e.message}refresh()}
async function start(){if(!enabled||busy||!validQuote||!cart().length||!form.reportValidity())return;busy=true;refresh();const snapshot=cart(), fields=Object.fromEntries(new FormData(form));status.textContent='Preparing secure PayPal checkout…';try{const order=await post('create',{cart:snapshot,country:fields.country,address:fields});sessionStorage.setItem(pending,JSON.stringify({id:order.id,cart:snapshot,mode}));location.assign(order.approval)}catch(e){status.textContent=e.message;busy=false;refresh()}}
button.addEventListener('click',start);form.addEventListener('submit',e=>{e.preventDefault();start()});country.addEventListener('change',updateQuote);
window.addEventListener('deep-earth:cart-change',updateQuote);
window.addEventListener('storage',updateQuote);
(async()=>{
 const params=new URLSearchParams(location.search),id=params.get('token');
 try{const r=await fetch('/api/paypal/status',{cache:'no-store'}),data=await r.json();mode=data.mode;enabled=r.ok&&data.ready;
 const names=new Intl.DisplayNames(['en'],{type:'region'});country.replaceChildren(...data.countries.map(code=>{let op=document.createElement('option');op.value=code;op.textContent=names.of(code);return op}));country.value='NZ';
 document.getElementById('paypal-heading').textContent=mode==='sandbox'?'Sandbox checkout':'Secure checkout';
 if(!enabled){status.textContent='Online payments are not available yet.';await updateQuote();return}
 if(params.has('cancelled')){status.textContent='Checkout cancelled. Your shopping bag is unchanged.';history.replaceState(null,'','/checkout/');await updateQuote();return}
 if(id){busy=true;refresh();status.textContent='Confirming your PayPal payment…';const saved=JSON.parse(sessionStorage.getItem(pending)||'null');if(!saved||saved.id!==id||saved.mode!==mode)throw Error('Order session not found. Check your PayPal account before retrying.');const captured=await post('capture',{id});if(!captured.paid)throw Error('Payment not confirmed.');if(JSON.stringify(cart())===JSON.stringify(saved.cart)){localStorage.removeItem(key);window.dispatchEvent(new Event('pageshow'))}sessionStorage.removeItem(pending);history.replaceState(null,'','/checkout/');enabled=false;status.textContent=(mode==='sandbox'?'Test payment confirmed. No real money was collected. ':'Payment confirmed. Thank you for your order. ')+'Order '+captured.id+'.';}else status.textContent=mode==='sandbox'?'Use a PayPal sandbox buyer account. No real money will be collected.':'Pay securely on PayPal.';
 }catch(e){status.textContent='Checkout unavailable: '+e.message;enabled=false}
 busy=false;await updateQuote();
})();
})();
