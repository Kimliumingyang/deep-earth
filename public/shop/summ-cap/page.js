const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const views=['angle','front','side','embroidery','adjuster'],viewNames=['Three-quarter view','Front view','Side view','Side embroidery','Rear adjustment'];
const asset=v=>'assets/'+v+'.png';
let selectedView=0,photoIndex=0,count=0;
const main=$('#main-image-button'),lens=$('.magnifier-lens'),photo=$('#photo-dialog'),bag=$('#bag-dialog');
function selectView(i){selectedView=i;const img=$('#main-image');img.src=asset(views[i]);img.alt='Black Summ Cap — '+viewNames[i];$('#view-label').textContent=viewNames[i];lens.classList.remove('visible');$$('.thumbnail').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',String(j===i));});}
$$('.thumbnail').forEach((b,i)=>b.onclick=()=>selectView(i));
main.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const img=$('#main-image'),r=main.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(!img.naturalWidth)return;
 const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale,ox=(r.width-w)/2,oy=(r.height-h)/2,z=2.6,rad=lens.offsetWidth/2;
 lens.style.left=x+'px';lens.style.top=y+'px';lens.style.backgroundImage='url("'+img.src+'")';lens.style.backgroundSize=(w*z)+'px '+(h*z)+'px';lens.style.backgroundPosition=(rad-(x-ox)*z)+'px '+(rad-(y-oy)*z)+'px';lens.classList.add('visible');
});
main.addEventListener('pointerleave',()=>lens.classList.remove('visible'));
function showPhoto(){$('#photo-full').src=asset(views[photoIndex]);$('#photo-full').alt='Black Summ Cap — '+viewNames[photoIndex];$('#photo-position').textContent=(photoIndex+1)+' / '+views.length;}
main.onclick=()=>{photoIndex=selectedView;showPhoto();photo.showModal();};
$('#prev-photo').onclick=()=>{photoIndex=(photoIndex+views.length-1)%views.length;showPhoto()};
$('#next-photo').onclick=()=>{photoIndex=(photoIndex+1)%views.length;showPhoto()};
photo.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')$('#prev-photo').click();if(e.key==='ArrowRight')$('#next-photo').click();});
$$('dialog').forEach(d=>{d.querySelectorAll('.close,.dialog-done').forEach(b=>b.onclick=()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
function refreshBag(){$('#bag-count').textContent=count;$('#bag-heading-count').textContent='('+count+')';$('#subtotal').textContent='NZD $'+(count*39).toFixed(2);const content=$('#bag-content');content.replaceChildren();if(count===0){const p=document.createElement('p');p.textContent='Your bag is empty.';content.append(p);return;}const line=document.createElement('div');line.className='bag-line';const img=document.createElement('img');img.src=asset('angle');img.alt='Black Summ Cap';const desc=document.createElement('div'),name=document.createElement('strong'),fit=document.createElement('p'),price=document.createElement('p');name.textContent='Summ | Cap';fit.textContent='Black / Adjustable · Qty '+count;price.textContent='NZD $'+(count*39).toFixed(2);desc.append(name,fit,price);const rem=document.createElement('button');rem.textContent='Remove';rem.onclick=()=>{count=0;refreshBag()};line.append(img,desc,rem);content.append(line);}
$('#add').onclick=()=>{count++;refreshBag();bag.showModal()};
$('.bag-button').onclick=()=>{refreshBag();bag.showModal()};
$('.menu-toggle').onclick=()=>{const open=$('#nav').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(open));};
$$('#nav a').forEach(a=>a.onclick=()=>{$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');});
