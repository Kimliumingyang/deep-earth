const data={navy:{name:'Navy',theme:'The Coast',copy:'A rocky coastline beneath a pink sky. The openness of the ocean, the stillness of a horizon and the freedom of stepping beyond the everyday.'},sage:{name:'Sage',theme:'The Pasture',copy:'Sheep grazing beneath autumn trees. A quiet palette drawn from the changing colours of the land, reflecting the rhythm of rural life and a sense of harmony with nature.'},sand:{name:'Sand',theme:'First Light',copy:'A hot-air balloon rising above a gathering of people. A moment of curiosity, shared joy and the possibility of a new day.'}};
let colour='navy',size=null,photoIndex=0,bag=[];
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),views=['front','back','editorial','product','artwork'],viewNames=['Front view','Back view','Studio portrait','Original garment — front','Original garment — back'];
let selectedView=0;
const asset=(c,v)=>'assets/'+c+'-'+v+'.webp';
function selectView(i){selectedView=i;const v=views[i],img=$('#main-image');img.src=asset(colour,v);img.alt=data[colour].name+' Aotearoa hoodie — '+viewNames[i];$('#main-image-button').classList.toggle('original',i>=3);$('#view-label').textContent=viewNames[i];$('.magnifier-lens').classList.remove('visible');$$('.thumbnail').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',String(j===i));});}
function setColour(c){colour=c;const d=data[c];$('#colour-name').textContent=d.name;$('#colour-story').textContent=d.theme;$('#product-colour-story').textContent={navy:'The Coast — a quiet coastal landscape beneath a pink sky.',sage:'The Pasture — sheep grazing among the changing colours of autumn.',sand:'First Light — a rising hot-air balloon and the warmth of a shared moment.'}[c];$('#story-title').textContent=d.theme+'.';$('#story-description').textContent=d.copy;$$('.thumbnail').forEach((b,i)=>b.querySelector('img').src=asset(c,views[i]));selectView(0);for(const [id,v] of [['artwork','artwork'],['detail-front','product'],['detail-back','artwork'],['detail-hem','product'],['fit-portrait','editorial']]){const img=document.getElementById(id);img.src=asset(c,v);if(id==='artwork')img.alt='Original '+d.name+' hoodie back print';if(id==='fit-portrait')img.alt=d.name+' hoodie relaxed studio styling';}$$('.swatch').forEach(b=>{const a=b.dataset.colour===c;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));});$$('.colour-card').forEach(b=>b.classList.toggle('active',b.dataset.selectColour===c));}
$$('.swatch').forEach(b=>b.onclick=()=>setColour(b.dataset.colour));
$$('.thumbnail').forEach((b,i)=>b.onclick=()=>selectView(i));
$$('[data-select-colour]').forEach(b=>b.onclick=()=>{setColour(b.dataset.selectColour);document.getElementById('product').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
const mainImageButton=$('#main-image-button'),lens=$('.magnifier-lens');
mainImageButton.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const img=$('#main-image'),r=mainImageButton.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(!img.naturalWidth)return;
 const contain=selectedView>=3,scale=(contain?Math.min:Math.max)(r.width/img.naturalWidth,r.height/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale,ox=(r.width-w)/2,oy=(r.height-h)/2,z=2.6,rad=lens.offsetWidth/2;
 lens.style.left=x+'px';lens.style.top=y+'px';lens.style.backgroundImage='url("'+img.src+'")';lens.style.backgroundSize=(w*z)+'px '+(h*z)+'px';lens.style.backgroundPosition=(rad-(x-ox)*z)+'px '+(rad-(y-oy)*z)+'px';lens.classList.add('visible');
});
mainImageButton.addEventListener('pointerleave',()=>lens.classList.remove('visible'));
$$('.sizes button').forEach(b=>b.onclick=()=>{size=b.dataset.size;$('#size-name').textContent=size;$$('.sizes button').forEach(x=>{const a=x===b;x.classList.toggle('active',a);x.setAttribute('aria-pressed',String(a));});$('#purchase-message').textContent='Select your options and add to your bag.';});
const photo=$('#photo-dialog');
function showPhoto(){const v=views[photoIndex];$('#photo-full').src='assets/'+colour+'-'+v+'.webp';$('#photo-full').alt=data[colour].name+' hoodie '+v;$('#photo-position').textContent=(photoIndex+1)+' / '+views.length;}
mainImageButton.onclick=()=>{photoIndex=selectedView;showPhoto();photo.showModal();};
$('#prev-photo').onclick=()=>{photoIndex=(photoIndex+views.length-1)%views.length;showPhoto()};
$('#next-photo').onclick=()=>{photoIndex=(photoIndex+1)%views.length;showPhoto()};
photo.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')$('#prev-photo').click();if(e.key==='ArrowRight')$('#next-photo').click();});
$('#size-guide').onclick=$('#fit-size-guide').onclick=()=>$('#size-dialog').showModal();
$$('dialog').forEach(d=>{d.querySelectorAll('.close,.dialog-done').forEach(b=>b.onclick=()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
const bagDialog=$('#bag-dialog');
function refreshBag(){const count=bag.reduce((s,i)=>s+i.qty,0);$('#bag-count').textContent=count;$('#bag-heading-count').textContent='('+count+')';$('#subtotal').textContent='NZD $'+(count*105).toFixed(2);const content=$('#bag-content');content.replaceChildren();if(!bag.length){const p=document.createElement('p');p.textContent='Your bag is empty.';content.append(p);}bag.forEach((i,index)=>{const line=document.createElement('div');line.className='bag-line';const img=document.createElement('img');img.src='assets/'+i.colour+'-product.webp';img.alt=data[i.colour].name+' hoodie';const desc=document.createElement('div');const name=document.createElement('strong');name.textContent='Aotearoa Hoodie';const details=document.createElement('p');details.textContent=data[i.colour].name+' / '+i.size+' · Qty '+i.qty;const price=document.createElement('p');price.textContent='NZD $'+(i.qty*105).toFixed(2);desc.append(name,details,price);const rem=document.createElement('button');rem.textContent='Remove';rem.onclick=()=>{bag.splice(index,1);refreshBag()};line.append(img,desc,rem);content.append(line);});}
$('#add').onclick=()=>{if(!size){$('#purchase-message').textContent='Please select a size first.';$('.sizes button').focus();return;}const existing=bag.find(i=>i.colour===colour&&i.size===size);if(existing)existing.qty++;else bag.push({colour,size,qty:1});refreshBag();bagDialog.showModal();};
$('.bag-button').onclick=()=>{refreshBag();bagDialog.showModal();};
$('.menu-toggle').onclick=()=>{const open=$('#nav').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(open));};
$$('#nav a').forEach(a=>a.onclick=()=>{$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');});

