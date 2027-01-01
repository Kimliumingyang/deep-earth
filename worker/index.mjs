const catalog = {
 'aotearoa-hoodie': {name:'Aotearoa | Hoodie',price:10500,colours:{navy:'Navy',sage:'Sage',sand:'Sand'},sizes:['S','M','L']},
 '3-protection-parachute-pants': {name:'Soldier | Triple-Protection Parachute Pants',price:7300,colours:{black:'Obsidian Black',white:'Quartz White'},sizes:['S','M','L','XL']},
 'summ-cap': {name:'Summ | Cap',price:3900,colours:{black:'Black'},sizes:['One size']}
};
const mode=env=>env.PAYPAL_MODE==='live'?'live':'sandbox';
const base=env=>mode(env)==='live'?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';
const destinations=['NZ','MX','JP','AU','US','CA','GB'];
const countries=()=>Object.fromEntries(destinations.map(code=>[code,0]));
const session=req=>{const cookie=req.headers.get('Cookie')||'';return cookie.match(/(?:^|;\s*)de_checkout=([a-f0-9-]{36})(?:;|$)/i)?.[1]||null;};
const sessionCookie=id=>'de_checkout='+id+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400';
const money=n=>(n/100).toFixed(2);
const json=(data,status=200,cookie)=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...(cookie?{'Set-Cookie':sessionCookie(cookie)}:{})}});
const ready=env=>Boolean(env.PAYPAL_CLIENT_ID&&env.PAYPAL_CLIENT_SECRET&&env.DB&&(mode(env)==='sandbox'||env.PAYPAL_LIVE_ENABLED==='true'));
export function quote(cart,country='NZ',rates=countries()){
 if(!Object.hasOwn(rates,country))throw Error('Delivery is unavailable for this destination.');
 if(!Array.isArray(cart)||!cart.length||cart.length>30)throw Error('Invalid shopping bag.');
 const seen=new Set();
 const items=cart.map(i=>{
  const p=i&&Object.hasOwn(catalog,i.product)&&catalog[i.product];
  if(!p||!Object.hasOwn(p.colours,i.colour)||!p.sizes.includes(i.size)||!Number.isInteger(i.qty)||i.qty<1||i.qty>99)throw Error('Invalid shopping bag.');
  const sku=[i.product,i.colour,i.size].join(':');
  if(seen.has(sku))throw Error('Duplicate item.');seen.add(sku);
  return {name:p.name+' / '+p.colours[i.colour]+' / '+i.size,sku,quantity:String(i.qty),unit_amount:{currency_code:'NZD',value:money(p.price)},category:'PHYSICAL_GOODS'};
 });
 const sub=cart.reduce((n,i)=>n+catalog[i.product].price*i.qty,0), shipping=rates[country];
 return {items,amount:{currency_code:'NZD',value:money(sub+shipping),breakdown:{item_total:{currency_code:'NZD',value:money(sub)},shipping:{currency_code:'NZD',value:money(shipping)}}}};
}
async function token(env){
 const r=await fetch(base(env)+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+btoa(env.PAYPAL_CLIENT_ID+':'+env.PAYPAL_CLIENT_SECRET),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});
 if(!r.ok)throw Error('PayPal authentication failed.');
 return (await r.json()).access_token;
}
async function paypal(env,access,path,method='GET',body,requestId){
 const headers={Authorization:'Bearer '+access,'Content-Type':'application/json'};
 if(requestId)headers['PayPal-Request-Id']=requestId;
 const r=await fetch(base(env)+path,{method,headers,...(body?{body:JSON.stringify(body)}:{})});
 if(!r.ok)throw Error('PayPal request failed.');
 return r.json();
}
const equal=(amount,value)=>amount?.currency_code==='NZD'&&amount.value===value;
const validOrderId=id=>typeof id==='string'&&/^[A-Z0-9]{10,30}$/.test(id);
// Stripe runs independently from PayPal. Never enable live payments with a test key.
const stripeMode=env=>env.STRIPE_MODE==='live'?'live':'test';
const stripeReady=env=>Boolean(env.DB&&env.STRIPE_SECRET_KEY&&(stripeMode(env)==='test'?/^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY):env.STRIPE_LIVE_ENABLED==='true'&&/^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY)));
async function stripeApi(env,path,params){
 const r=await fetch('https://api.stripe.com/v1/'+path,{method:params?'POST':'GET',headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,...(params?{'Content-Type':'application/x-www-form-urlencoded'}:{})},...(params?{body:params.toString()}:{})});
 if(!r.ok){let code='unknown';try{const e=(await r.json()).error;code=String(e?.code||e?.type||'unknown').replace(/[^a-zA-Z0-9_]/g,'').slice(0,80)}catch{};throw Error('Stripe API '+r.status+' '+code);}
 return r.json();
}
const stripeId=id=>typeof id==='string'&&/^cs_(test|live)_[A-Za-z0-9]{15,200}$/.test(id);
async function stripeHandler(req,env,url){
 if(req.method==='GET'&&url.pathname==='/api/stripe/status')return json({ready:stripeReady(env),mode:stripeMode(env)});
 if(req.method!=='POST')return json({error:'Method not allowed.'},405);
 if(req.headers.get('Origin')!==url.origin)return json({error:'Invalid origin.'},403);
 if(!stripeReady(env))return json({error:'Card checkout is not configured.'},503);
 if(Number(req.headers.get('Content-Length'))>30000)return json({error:'Request too large.'},413);
 const currentSession=session(req),guestId=currentSession||crypto.randomUUID(),owner='guest:'+guestId;
 try {
  const raw=await req.text();if(raw.length>30000)return json({error:'Request too large.'},413);
  const data=JSON.parse(raw);
  if(url.pathname==='/api/stripe/create'){
   let q;try{q=quote(data.cart,data.country,countries(env))}catch(e){return json({error:e.message},400)}
   const p=new URLSearchParams({mode:'payment',success_url:url.origin+'/checkout/?stripe_session={CHECKOUT_SESSION_ID}',cancel_url:url.origin+'/checkout/?stripe_cancelled=1','allowed_payment_method_types[0]':'card','shipping_address_collection[allowed_countries][0]':data.country,'shipping_options[0][shipping_rate_data][type]':'fixed_amount','shipping_options[0][shipping_rate_data][display_name]':'Free shipping','shipping_options[0][shipping_rate_data][fixed_amount][amount]':'0','shipping_options[0][shipping_rate_data][fixed_amount][currency]':'nzd','metadata[destination]':data.country});
   q.items.forEach((item,i)=>{const k='line_items['+i+']';p.set(k+'[price_data][currency]','nzd');p.set(k+'[price_data][product_data][name]',item.name);p.set(k+'[price_data][unit_amount]',String(Math.round(Number(item.unit_amount.value)*100)));p.set(k+'[quantity]',item.quantity)});
   const total=Math.round(Number(q.amount.value)*100),cs=await stripeApi(env,'checkout/sessions',p);
   if(!stripeId(cs.id)||cs.livemode!==(stripeMode(env)==='live')||cs.amount_total!==total||cs.currency!=='nzd'||!cs.url||new URL(cs.url).origin!=='https://checkout.stripe.com')throw Error('Invalid Checkout Session.');
   await env.DB.prepare('INSERT INTO stripe_orders (id,owner,total,cart,destination,payment_mode,state) VALUES (?,?,?,?,?,?,?)').bind(cs.id,owner,total,JSON.stringify(data.cart),data.country,stripeMode(env),'CREATED').run();
   return json({id:cs.id,approval:cs.url},200,guestId);
  }
  if(url.pathname==='/api/stripe/confirm'){
   if(!currentSession||!stripeId(data.id))return json({error:'Checkout session not found.'},401);
   const row=await env.DB.prepare('SELECT * FROM stripe_orders WHERE id=? AND owner=?').bind(data.id,owner).first();
   if(!row||row.payment_mode!==stripeMode(env))return json({error:'Order not found.'},404);
   if(row.state==='COMPLETED')return json({paid:true,id:row.id});
   const cs=await stripeApi(env,'checkout/sessions/'+row.id);
   const shipping=cs.collected_information?.shipping_details||cs.shipping_details;
   if(cs.status!=='complete'||cs.payment_status!=='paid'||cs.amount_total!==row.total||cs.currency!=='nzd'||cs.livemode!==(stripeMode(env)==='live')||shipping?.address?.country!==row.destination)return json({error:'Payment or delivery destination has not been confirmed. Check your Stripe payment before retrying.'},409);
   await env.DB.prepare('UPDATE stripe_orders SET state=?,shipping=?,customer_email=? WHERE id=? AND owner=?').bind('COMPLETED',JSON.stringify(shipping),cs.customer_details?.email||null,row.id,owner).run();
   return json({paid:true,id:row.id});
  }
  return json({error:'Not found.'},404);
 }catch(e){console.error('Stripe Checkout error:',String(e?.message||'unknown').replace(/(?:sk|rk|pk)_(?:test|live)_[A-Za-z0-9_]+/g,'[redacted]').slice(0,200));return json({error:'Stripe could not complete this request. Please try again or check your payment status.'},502)}
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/api/stripe/'))return stripeHandler(req,env,url);
 if(!url.pathname.startsWith('/api/paypal/')){
  if(!env.ASSETS)return new Response('Static asset service unavailable.',{status:503});
  return env.ASSETS.fetch(req);
 }
 if(req.method==='GET'&&url.pathname==='/api/paypal/status'){
  const status={ready:ready(env),mode:mode(env),countries:Object.keys(countries(env))};
  if(url.searchParams.get('verify')==='1'&&mode(env)==='live'&&env.PAYPAL_LIVE_ENABLED!=='true'){
   try{status.authenticated=Boolean(env.PAYPAL_CLIENT_ID&&env.PAYPAL_CLIENT_SECRET&&await token(env));status.orderStorage=Boolean(await env.DB.prepare('SELECT COUNT(*) AS count FROM paypal_orders').first());}catch{status.authenticated=status.authenticated??false;status.orderStorage=status.orderStorage??false;}
  }
  return json(status);
 }
 if(req.method!=='POST')return json({error:'Method not allowed.'},405);
 if(req.headers.get('Origin')!==url.origin)return json({error:'Invalid origin.'},403);
 const currentSession=session(req);
 const guestId=currentSession||crypto.randomUUID();
 const user='guest:'+guestId;
 if(Number(req.headers.get('Content-Length'))>30000)return json({error:'Request too large.'},413);
 try{
  const raw=await req.text();if(raw.length>30000)return json({error:'Request too large.'},413);
  const data=JSON.parse(raw);
  if(url.pathname==='/api/paypal/quote'){try{return json(quote(data.cart,data.country,countries(env)).amount)}catch(e){return json({error:e.message},400)}}
  if(!ready(env))return json({error:'PayPal checkout is not configured.'},503);
  if(url.pathname==='/api/paypal/create'){
   let q;try{q=quote(data.cart,data.country,countries(env))}catch(e){return json({error:e.message},400)}
   const addr=data.address||{};
   const field=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max;
   if(!field(addr.name,2,100)||!field(addr.line1,2,300)||!field(addr.city,2,120)||!field(addr.postcode,1,60)||!field(addr.region||'',0,120)||!field(addr.line2||'',0,300))return json({error:'Please enter a complete delivery address.'},400);
   const shipping={name:{full_name:addr.name.trim()},address:{address_line_1:addr.line1.trim(),...(addr.line2?.trim()?{address_line_2:addr.line2.trim()}:{}),admin_area_2:addr.city.trim(),...(addr.region?.trim()?{admin_area_1:addr.region.trim()}:{}),postal_code:addr.postcode.trim(),country_code:data.country}};
   const access=await token(env), attempt=crypto.randomUUID();
   const order=await paypal(env,access,'/v2/checkout/orders','POST',{
     intent:'CAPTURE',purchase_units:[{reference_id:'DEEP-EARTH',...q,shipping}],
     payment_source:{paypal:{experience_context:{brand_name:'Deep Earth',shipping_preference:'SET_PROVIDED_ADDRESS',user_action:'PAY_NOW',return_url:url.origin+'/checkout/',cancel_url:url.origin+'/checkout/?cancelled=1'}}}
   },attempt);
   const approval=order.links?.find(l=>l.rel==='payer-action'||l.rel==='approve')?.href;
   if(!validOrderId(order.id)||!approval||new URL(approval).hostname!==(mode(env)==='live'?'www.paypal.com':'www.sandbox.paypal.com')||new URL(approval).protocol!=='https:')throw Error('Invalid approval.');
   await env.DB.prepare('INSERT INTO paypal_orders (id, owner, total, cart, state, capture_request, destination, payment_mode) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(order.id,user,q.amount.value,JSON.stringify(data.cart),'CREATED',crypto.randomUUID(),data.country,mode(env)).run();
   return json({id:order.id,approval},200,guestId);
  }
  if(url.pathname==='/api/paypal/capture'){
   if(!currentSession)return json({error:'Checkout session not found.'},401);
   if(!validOrderId(data.id))return json({error:'Invalid order.'},400);
   const row=await env.DB.prepare('SELECT * FROM paypal_orders WHERE id=? AND owner=?').bind(data.id,user).first();
   if(!row||row.payment_mode!==mode(env))return json({error:'Order not found.'},404);
   if(row.state==='COMPLETED')return json({paid:true,id:row.id});
   const access=await token(env);
   let order=await paypal(env,access,'/v2/checkout/orders/'+row.id);
   const unit=order.purchase_units?.[0];
   if(order.purchase_units?.length!==1||!equal(unit?.amount,row.total)||unit?.shipping?.address?.country_code!==row.destination)return json({error:'Delivery destination or order amount does not match. Payment has not been captured.'},409);
   if(order.status==='APPROVED')order=await paypal(env,access,'/v2/checkout/orders/'+row.id+'/capture','POST',{},row.capture_request);
   const capture=order.purchase_units?.[0]?.payments?.captures?.find(c=>c.status==='COMPLETED'&&equal(c.amount,row.total));
   if(order.status!=='COMPLETED'||!capture)return json({error:'Payment is not confirmed. Keep your shopping bag and check your PayPal account.'},409);
   await env.DB.prepare('UPDATE paypal_orders SET state=?, capture_id=? WHERE id=? AND owner=?').bind('COMPLETED',capture.id,row.id,user).run();
   return json({paid:true,id:row.id});
  }
  return json({error:'Not found.'},404);
 }catch{return json({error:'PayPal could not complete this request. Please try again or check your PayPal activity.'},502)}
}};
