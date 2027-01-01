/* DEEP EARTH: preview cart. No personal or payment information is stored. */
(()=>{
'use strict';
const KEY='deep-earth.shopping-bag.v1';
const catalog={
 'aotearoa-hoodie':{name:'Aotearoa | Hoodie',price:10500,variants:{navy:['Navy','navy-product.webp'],sage:['Sage','sage-product.webp'],sand:['Sand','sand-product.webp']},sizes:['S','M','L']},
 '3-protection-parachute-pants':{name:'Soldier | Triple-Protection Parachute Pants',price:7300,variants:{black:['Obsidian Black','black-front.webp'],white:['Quartz White','white-front.webp']},sizes:['S','M','L','XL']},
 'summ-cap':{name:'Summ | Cap',price:3900,variants:{black:['Black','front.png']},sizes:['One size']}
};
const money=c=>'NZD $'+(c/100).toFixed(2);
const valid=i=>i&&Object.hasOwn(catalog,i.product)&&Object.hasOwn(catalog[i.product].variants,i.colour)&&catalog[i.product].sizes.includes(i.size)&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<=99;
let volatile=[];
function read(){try{let a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(valid):[]}catch(e){return volatile.filter(valid)}}
function write(a){volatile=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}render();window.dispatchEvent(new Event('deep-earth:cart-change'))}
function same(a,b){return a.product===b.product&&a.colour===b.colour&&a.size===b.size}
function add(i){if(!valid(i))return;const a=read(),existing=a.find(x=>same(x,i));if(existing)existing.qty=Math.min(99,existing.qty+1);else a.push(i);write(a)}
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
function change(i,op){const a=read(),item=a.find(x=>same(x,i));if(!item)return;if(op==='remove')a.splice(a.indexOf(item),1);else item.qty=Math.min(99,item.qty+(op==='plus'?1:-1));write(a.filter(valid))}
function control(text,label,action){const b=el('button','',text);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',action);return b}
function lines(node,a){node.replaceChildren();if(!a.length){node.append(el('p','de-bag-empty','Your bag is empty.'));return}
 for(const i of a){const p=catalog[i.product],v=p.variants[i.colour],line=el('div','de-bag-line'),img=el('img'),detail=el('div','de-bag-detail'),name=el('a','de-bag-name',p.name);img.src='/shop/'+i.product+'/assets/'+v[1];img.alt=v[0]+' '+p.name;name.href='/shop/'+i.product+'/';detail.append(name,el('span','de-bag-variant',v[0]+' / '+i.size),el('span','de-bag-price',money(p.price*i.qty)));const controls=el('div','de-bag-controls'),qty=el('div','de-bag-qty');qty.append(control('−','Decrease quantity',()=>change(i,'minus')),el('span','',String(i.qty)),control('+','Increase quantity',()=>change(i,'plus')));const remove=control('Remove','Remove '+p.name,()=>change(i,'remove'));remove.className='de-bag-remove';controls.append(qty,remove);detail.append(controls);line.append(img,detail);node.append(line)}
}
function summary(node,a){let subtotal=a.reduce((n,i)=>n+catalog[i.product].price*i.qty,0);let delivery=0;node.replaceChildren();for(const [label,value,cls] of [['Subtotal',money(subtotal),''],['Delivery',subtotal===0?'—':'Free shipping',''],['Total',money(subtotal+delivery),'total']]){const row=el('div','de-bag-summary-row '+cls);row.append(el('span','',label),el('strong','',value));node.append(row)}}
function render(){const a=read(),count=a.reduce((n,i)=>n+i.qty,0);document.querySelectorAll('[data-cart-lines]').forEach(x=>lines(x,a));document.querySelectorAll('[data-cart-summary]').forEach(x=>summary(x,a));document.querySelectorAll('[data-cart-look]').forEach(x=>renderLook(x,a));document.querySelectorAll('[data-cart-complete]').forEach(x=>renderComplete(x,a));document.querySelectorAll('[data-cart-total-count]').forEach(x=>x.textContent='('+count+')');document.querySelectorAll('[data-checkout-link]').forEach(x=>{x.setAttribute('aria-disabled',String(!count));if(!count)x.setAttribute('tabindex','-1');else x.removeAttribute('tabindex')});
 document.querySelectorAll('.bag-button').forEach(b=>{let c=b.querySelector('#bag-count,.de-cart-count');if(!c){c=el('span','de-cart-count');b.append(c)}c.textContent=String(count);b.setAttribute('aria-label','Open shopping bag, '+count+' items')});
}
// Existing campaign photographs are styling references, not generated try-ons.
const HOOD='aotearoa-hoodie', PANTS='3-protection-parachute-pants', CAP='summ-cap';
const photo=(product,file)=>'/shop/'+product+'/assets/'+file;
let activeLook='';
function looksFor(items){
 const has=(p,c)=>items.some(i=>i.product===p&&(!c||i.colour===c));
 const looks=[];
 for(const c of ['navy','sage','sand'])if(has(HOOD,c)){
  const light=c==='navy'&&has(PANTS,'white'), v=catalog[HOOD].variants[c][0];
  const file=light?'campaign-into-the-unknown.webp':c==='sand'?'campaign-first-light.webp':c+'-editorial.webp';
  looks.push({id:'hood-'+c,src:photo(HOOD,file),title:v+' layers',caption:v+' Aotearoa hoodie with '+(light?'light':'dark')+' trousers. Trouser style may differ from your selection.'});
 }
 const black=has(PANTS,'black'),white=has(PANTS,'white');
 if(black||white)looks.push({id:'soldier-'+black+'-'+white,src:photo(PANTS,black&&white?'campaign-duo.webp':black?'campaign-seated.webp':'campaign-movement.webp'),title:black&&white?'Two tones, one silhouette':black?'Obsidian Black':'Quartz White',caption:black&&white?'Soldier pants in both selected colours.':black?'Obsidian Black Soldier pants in motion.':'Quartz White Soldier pants in a streetwear look.'});
 if(has(CAP))looks.push({id:'cap',src:'/assets/collections/mountainside.webp',title:'Black cap styling',caption:'A black cap styled outdoors; the cap in the photograph may differ from your selected Summ Cap.'});
 return looks;
}
function renderLook(node,items){
 const looks=looksFor(items);node.replaceChildren();node.hidden=!looks.length;if(!looks.length)return;
 const selected=looks.find(l=>l.id===activeLook)||looks[0];activeLook=selected.id;
 const title=el('h2','','Your look'),intro=el('p','de-look-intro','Styling inspiration from our campaign archive.');
 const figure=el('figure','de-look-figure'),img=el('img');img.src=selected.src;img.alt=selected.caption;img.decoding='async';
 const caption=el('figcaption');caption.append(el('strong','',selected.title),el('span','',selected.caption));figure.append(img,caption);
 node.append(title,intro,figure);
 if(looks.length>1){const options=el('div','de-look-options');options.setAttribute('aria-label','Choose a styling reference');
 for(const l of looks){const b=control(l.title,'View '+l.title,()=>{activeLook=l.id;renderLook(node,items);node.querySelector('[aria-pressed=true]')?.focus()});b.setAttribute('aria-pressed',String(l.id===selected.id));options.append(b)}node.append(options)}
 const picks=el('div','de-look-picks');const unique=items.filter((i,n)=>items.findIndex(x=>x.product===i.product&&x.colour===i.colour)===n);
 for(const i of unique){const p=catalog[i.product],v=p.variants[i.colour],tile=el('div','de-look-pick'),thumb=el('img');thumb.src=photo(i.product,v[1]);thumb.alt='';tile.append(thumb,el('span','',p.name.split(' | ')[0]+' · '+v[0]));picks.append(tile)}
 node.append(el('h3','','Selected pieces'),picks,el('p','de-look-note','Campaign reference only. Your exact combination, fit and accessories may differ.'));
}
// Recommend only products supported by the current purchasable catalogue.
const completeChoices=new Map();
function complements(items){
 if(!items.length)return [];
 const has=p=>items.some(i=>i.product===p),hasColour=(p,c)=>items.some(i=>i.product===p&&i.colour===c);
 return [
  {product:HOOD,colour:hasColour(PANTS,'white')?'navy':'sage'},
  {product:PANTS,colour:hasColour(HOOD,'navy')?'white':'black'},
  {product:CAP,colour:'black'}
 ].filter(r=>!has(r.product));
}
function renderComplete(node,items){
 const status=document.querySelector('[data-complete-status]');if(status){status.hidden=true;status.textContent=''}
 const recommendations=complements(items);node.replaceChildren();node.hidden=!recommendations.length;
 if(!recommendations.length)return;
 node.append(el('h2','','Complete the look'),el('p','de-complete-intro','Pair your selection with these pieces.'));
 const grid=el('div','de-complete-grid');
 for(const r of recommendations){
  const product=r.product,p=catalog[product],choice=completeChoices.get(product)||{colour:r.colour,size:''};
  const form=el('form','de-complete-card');form.setAttribute('aria-label','Add '+p.name+' to your bag');
  const link=el('a','de-complete-image'),img=el('img');link.href='/shop/'+product+'/';img.loading='lazy';link.append(img);
  const name=el('a','de-complete-name',p.name);name.href=link.href;
  const price=el('span','de-complete-price',money(p.price));
  form.append(link,name,price);
  function selectField(label,values,current,onchange,placeholder){
   const field=el('label','de-complete-field'),select=el('select');field.append(el('span','',label),select);
   if(placeholder){const blank=el('option','',placeholder);blank.value='';blank.disabled=true;select.append(blank);select.required=true}
   for(const [value,title] of values){const opt=el('option','',title);opt.value=value;select.append(opt)}
   select.value=current;select.addEventListener('change',()=>{onchange(select.value);completeChoices.set(product,choice)});form.append(field);return select;
  }
  function updatePhoto(){const v=p.variants[choice.colour];img.src=photo(product,v[1]);img.alt=v[0]+' '+p.name}
  if(Object.keys(p.variants).length>1)selectField('Colour',Object.entries(p.variants).map(([key,v])=>[key,v[0]]),choice.colour,c=>{choice.colour=c;updatePhoto()});
  else form.append(el('span','de-complete-fixed',p.variants[choice.colour][0]));
  if(p.sizes.length===1){choice.size=p.sizes[0];form.append(el('span','de-complete-fixed',choice.size))}
  else selectField('Size',p.sizes.map(x=>[x,x]),choice.size,v=>{choice.size=v},'Select size');
  updatePhoto();
  const button=el('button','de-complete-add','Add to bag');button.type='submit';button.setAttribute('aria-label','Add '+p.name+' to bag');form.append(button);
  form.addEventListener('submit',e=>{
   e.preventDefault();const item={product,colour:choice.colour,size:choice.size,qty:1};if(!valid(item))return;
   completeChoices.delete(product);add(item);
   const status=document.querySelector('[data-complete-status]');
   if(status){status.hidden=false;status.textContent=p.name+' · '+p.variants[item.colour][0]+' / '+item.size+' added to your bag.';status.focus({preventScroll:true})}
  });
  grid.append(form);
 }
 node.append(grid);
}
function openBag(){if(!document.querySelector('[data-commerce-page="bag"]'))location.assign('/bag/');else window.scrollTo({top:0,behavior:'smooth'});}
function animateAdd(item,button){
 const bag=document.querySelector('.bag-button');if(!bag)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const r=bag.getBoundingClientRect();let target=bag,proxy;
 if(r.bottom<0||r.top<0||r.top>=innerHeight||!r.width){
  proxy=el('a','de-fly-bag');proxy.href='/bag/';proxy.setAttribute('aria-label',bag.getAttribute('aria-label')||'Open shopping bag');
  const icon=el('span','de-proxy-icon');icon.setAttribute('aria-hidden','true');proxy.append(icon,el('span','',String(read().reduce((n,i)=>n+i.qty,0))));document.body.append(proxy);target=proxy;
 }
 const cleanup=()=>{if(proxy)setTimeout(()=>proxy.remove(),1400)};
 const pulse=()=>{if(!reduced&&target.animate)target.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:300});cleanup()};
 if(reduced||!target.animate){cleanup();return}
 const p=catalog[item.product],v=p.variants[item.colour],fly=el('img','de-fly-product');fly.src=photo(item.product,v[1]);fly.alt='';fly.setAttribute('aria-hidden','true');
 const hero=document.querySelector('#main-image'),hr=hero?.getBoundingClientRect(),br=button.getBoundingClientRect(),t=target.getBoundingClientRect();
 const from=hr&&hr.bottom>20&&hr.top<innerHeight-20?hr:br;
 const x=Math.max(45,Math.min(innerWidth-45,from.left+from.width/2)),y=Math.max(45,Math.min(innerHeight-45,from.top+from.height/2));
 fly.style.left=(x-45)+'px';fly.style.top=(y-45)+'px';document.body.append(fly);
 const dx=t.left+t.width/2-x,dy=t.top+t.height/2-y;
 const a=fly.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.25+'px,'+(dy*.58-30)+'px) scale(.72)',opacity:1,offset:.48},{transform:'translate('+dx+'px,'+dy+'px) scale(.18)',opacity:.1}],{duration:660,easing:'cubic-bezier(.25,.65,.35,1)',fill:'forwards'});
 a.onfinish=()=>{fly.remove();pulse()};a.oncancel=()=>{fly.remove();cleanup()};
}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.matches('.bag-button')){e.preventDefault();e.stopImmediatePropagation();openBag();return}if(b.id!=='add'||b.disabled)return;const product=location.pathname.split('/').filter(Boolean)[1];if(!Object.hasOwn(catalog,product))return;e.preventDefault();e.stopImmediatePropagation();const p=catalog[product],colour=document.querySelector('.swatch[aria-pressed=true]')?.dataset.colour||'black',size=p.sizes[0]==='One size'?'One size':document.querySelector('[data-size][aria-pressed=true]')?.dataset.size;if(!size){const msg=document.querySelector('#purchase-message');if(msg)msg.textContent='Please select a size first.';document.querySelector('[data-size]')?.focus();return}const item={product,colour,size,qty:1};if(!valid(item))return;add(item);const msg=document.querySelector('#purchase-message');if(msg)msg.textContent='Added to your bag.';animateAdd(item,b)},true);
window.addEventListener('storage',e=>{if(e.key===KEY)render()});window.addEventListener('pageshow',()=>{render();window.dispatchEvent(new Event('deep-earth:cart-change'))});render();
})();
