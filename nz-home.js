/* NZ homepage enhancements. Other market layouts remain untouched. */
(() => {
 const root=document.documentElement;
 const header=document.querySelector('header');
 const hero=document.querySelector('main .hero');
 const picker=header?.querySelector('.market select');
 if(!header||!hero||!picker)return;
 const image=hero.querySelector('img');
 const originalImage=image.getAttribute('src');
 const nav=document.createElement('div');
 nav.className='nz-nav';nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Main navigation');
 nav.innerHTML='<a href="./shop/index.html">Product</a><a href="./shop/index.html#collections">Collections</a><a href="./blog/index.html">Journal</a><a href="./about/index.html">About us</a>';
 const collections=document.createElement('details');collections.className='nz-collections';
 collections.innerHTML='<summary>Collections</summary><div><a href="./shop/collections/aotearoa/index.html">Aotearoa</a><a href="./shop/collections/wave-après/index.html">Wave-après</a><a href="./shop/collections/mountain-side/index.html">MountainSide</a><a href="./shop/collections/accessories/index.html">Accessories</a></div>';
 nav.querySelectorAll('a')[1].replaceWith(collections);
 document.addEventListener('click',e=>{if(!collections.contains(e.target))collections.open=false});
 header.append(nav);
 const bag=document.createElement('button');
 bag.type='button';bag.className='nz-bag';bag.setAttribute('aria-label','Shopping bag');
 bag.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 8h16l1 14H3zM8.5 9V5.5a3.5 3.5 0 0 1 7 0V9"/></svg><span class="nz-bag-count" hidden></span>';
 header.insertBefore(bag,header.querySelector('#menu'));
 const copy=document.createElement('div');copy.className='nz-hero-copy';
 copy.innerHTML='<h1>BORN TO BE<br>WILD.</h1><a href="./shop/index.html">Shop now</a>';
 hero.append(copy);
 const dialog=document.createElement('dialog');dialog.className='nz-bag-dialog';
 document.body.append(dialog);
 const products=[
 ['Oasis | T-Shirt',39,'oasis-tshirt'],['Summ | Cap',39,'summ-cap'],['Aotearoa | Hoodie',105,'aotearoa-hoodie'],
 ['ASP | Twill Pleats Outdoor Unit',129,'asp-twill-pleats-outdoor-unit'],['Demure | Triple-Protection Softshell',189,'pureglow-lotion'],
 ['Soldier | Parachute Pants',73,'3-protection-parachute-pants'],['Shelter | Cashmere Hoodie',129,'cosmoseat'],['Onyx | Softshell Guide Pants',89,'onyx-softshell-guide-pants']
 ];
 let selected=[];
 try {selected=JSON.parse(localStorage.getItem('deep-earth.nz-bag')||'[]').filter(i=>Number.isInteger(i)&&products[i])}catch{}
 function render(){
  const count=bag.querySelector('span');count.hidden=!selected.length;count.textContent=selected.length;
  try{localStorage.setItem('deep-earth.nz-bag',JSON.stringify(selected))}catch{}
  const total=selected.reduce((sum,i)=>sum+products[i][1],0);
  const lines=selected.map((i,j)=>'<div class="bag-line"><span>'+products[i][0]+'<br>NZD $'+products[i][1]+'</span><button data-remove="'+j+'" aria-label="Remove '+products[i][0]+'">Remove</button></div>').join('');
  const body='Hi Deep Earth,\n\nPlease confirm availability and delivery for:\n'+selected.map(i=>products[i][0]+' — NZD $'+products[i][1]).join('\n')+'\nSubtotal: NZD $'+total+'\n\nSize / colour / delivery address:';
  dialog.innerHTML='<div class="bag-head"><h2>Shopping bag</h2><button data-close aria-label="Close">×</button></div>'+
   (lines||'<p>Your bag is empty.</p>')+(selected.length?'<p>Subtotal NZD $'+total+'</p><a class="bag-action" href="mailto:deepearthnz@gmail.com?subject=Deep%20Earth%20NZ%20enquiry&body='+encodeURIComponent(body).replace(/"/g,'%22')+'">Enquire by email</a>':'')+
   '<label for="nz-select">Add a product</label><select id="nz-select">'+products.map(([name,price],i)=>'<option value="'+i+'">'+name+' · NZD $'+price+'</option>').join('')+'</select><button class="bag-action" data-add>Add to bag</button><p>Confirm sizes, colours and delivery by email.</p>';
 }
 bag.onclick=()=>{render();dialog.showModal()};
 dialog.onclick=e=>{
  if(e.target===dialog||e.target.closest('[data-close]'))return dialog.close();
  const remove=e.target.closest('[data-remove]');
  if(remove){selected.splice(+remove.dataset.remove,1);render()}
  if(e.target.closest('[data-add]')){selected.push(+dialog.querySelector('select').value);render()}
 };
 function sync(){
  const enabled=picker.value==='NZ';
  root.toggleAttribute('data-nz-home',enabled);
  image.setAttribute('src',enabled?'./images/nz-hero.webp':originalImage);
  if(!enabled&&dialog.open)dialog.close();
 }
 picker.addEventListener('change',sync);
 window.addEventListener('pageshow',sync);
 render();sync();
})();
