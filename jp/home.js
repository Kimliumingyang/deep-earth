const slides=[...document.querySelectorAll('.slide')]
let current=0
function showSlide(n){
 current=(n+slides.length)%slides.length
 slides.forEach((a,i)=>a.hidden=i!==current)
 document.querySelector('#counter').textContent=String(current+1).padStart(2,'0')
}
document.querySelectorAll('.controls button').forEach((button,i)=>button.onclick=()=>showSlide(current+(i?1:-1)))
const slider=document.querySelector('.slides')
let start
slider.ontouchstart=e=>start=e.touches[0]
slider.ontouchend=e=>{
 if(!start)return
 const end=e.changedTouches[0], dx=start.clientX-end.clientX
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(start.clientY-end.clientY))showSlide(current+Math.sign(dx))
 start=null
}
const yenIndex=markets.findIndex(m=>m[0]==='JP')
document.querySelectorAll('[data-price]').forEach(el=>el.textContent='¥'+retail[el.dataset.price][yenIndex].toLocaleString('ja-JP'))
const filters=document.querySelectorAll('.filters button')
filters.forEach((b,i)=>b.onclick=()=>{
 filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)))
 document.querySelectorAll('[data-category]').forEach(a=>a.hidden=i!==0&&Number(a.dataset.category)!==i)
})
document.querySelector('nav').onclick=()=>document.querySelector('nav').classList.remove('open')
