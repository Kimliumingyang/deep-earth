const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const colours={grey:'Silver Grey',olive:'Olive Green'};
let colour='grey',selectedView=0,photoIndex=0,views=[],size='';
const main=$('#main-image-button'),lens=$('.magnifier-lens'),photo=$('#photo-dialog'),bag=$('#bag-dialog');
function getViews(){return colour==='grey'?[['assets/grey-front.webp','Jacket — front'],['assets/grey-pants.webp','Trousers — front'],['assets/grey-angle.webp','Jacket — three-quarter'],['assets/grey-hood.webp','Drawcord hood'],['assets/grey-zip.webp','Zip and eyelets']]:[['assets/olive-angle.webp','Jacket — three-quarter'],['/assets/products/asp-alt.webp','Complete set'],['assets/olive-hood.webp','Drawcord hood'],['assets/olive-toggle.webp','Cord lock'],['assets/olive-hem.webp','Adjustable trouser hem']];}
function selectView(i){selectedView=i;const img=$('#main-image');img.src=views[i][0];img.alt=colours[colour]+' ASP Outdoor Unit — '+views[i][1];$('#view-label').textContent=views[i][1];lens.classList.remove('visible');$$('.thumbnail').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',String(j===i));});}
function renderColour(c){colour=c;views=getViews();$('#colour-name').textContent=colours[c];$$('.swatch').forEach(b=>{const active=b.dataset.colour===c;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});const wrap=$('.gallery-thumbs');wrap.replaceChildren();views.forEach(([src,label],i)=>{const b=document.createElement('button');b.className='thumbnail';b.setAttribute('aria-label',label);const img=document.createElement('img');img.src=src;img.alt='';b.append(img);b.onclick=()=>selectView(i);wrap.append(b);});selectView(0);}
$$('.swatch').forEach(b=>b.onclick=()=>renderColour(b.dataset.colour));
renderColour('grey');
main.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const img=$('#main-image'),r=main.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(!img.naturalWidth)return;
 const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale,ox=(r.width-w)/2,oy=(r.height-h)/2,z=2.6,rad=lens.offsetWidth/2;
 lens.style.left=x+'px';lens.style.top=y+'px';lens.style.backgroundImage='url("'+img.src+'")';lens.style.backgroundSize=(w*z)+'px '+(h*z)+'px';lens.style.backgroundPosition=(rad-(x-ox)*z)+'px '+(rad-(y-oy)*z)+'px';lens.classList.add('visible');
});
main.addEventListener('pointerleave',()=>lens.classList.remove('visible'));
function showPhoto(){$('#photo-full').src=views[photoIndex][0];$('#photo-full').alt=colours[colour]+' ASP Outdoor Unit — '+views[photoIndex][1];$('#photo-position').textContent=(photoIndex+1)+' / '+views.length;}
main.onclick=()=>{photoIndex=selectedView;showPhoto();photo.showModal();};
$('#prev-photo').onclick=()=>{photoIndex=(photoIndex+views.length-1)%views.length;showPhoto()};
$('#next-photo').onclick=()=>{photoIndex=(photoIndex+1)%views.length;showPhoto()};
photo.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')$('#prev-photo').click();if(e.key==='ArrowRight')$('#next-photo').click();});
$$('dialog').forEach(d=>{d.querySelectorAll('.close,.dialog-done').forEach(b=>b.onclick=()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
$('.bag-button').onclick=()=>{$('#bag-heading-count').textContent='(0)';$('#bag-content').textContent='Your bag is empty.';bag.showModal();};
$('.menu-toggle').onclick=()=>{const open=$('#nav').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(open));};
$$('#nav a').forEach(a=>a.onclick=()=>{$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');});

$$('.sizes button').forEach(b=>b.onclick=()=>{size=b.dataset.size;$('#size-name').textContent=size;$$('.sizes button').forEach(x=>{x.classList.toggle('active', x===b);x.setAttribute('aria-pressed', String(x===b))});});
$('#size-guide').onclick=$('#fit-size-guide').onclick=()=>$('#size-dialog').showModal();
$('#enquire').onclick=()=>{const subject='Deep Earth enquiry — ASP | Twill Pleats Outdoor Unit';const body='Hi Deep Earth,\n\nI would like to enquire about the ASP two-piece set.\nColour: '+colours[colour]+'\nSize: '+(size||'Not selected')+'\n\nPlease confirm availability and delivery. Thank you.';location.href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);};
