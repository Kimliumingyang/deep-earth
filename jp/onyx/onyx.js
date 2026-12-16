document.querySelector('.yen').textContent='¥'+retail.Onyx[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const measurements={S:[102,76,126,78],M:[104,80,130,80],L:[106,84,134,82],XL:[108,88,138,84]}
const choices=document.querySelectorAll('.choices button')
function inquiry(size){
 const subject=['Onyx #005','ブラック',size].filter(Boolean).join(' / ')+' について'
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(subject)
}
choices.forEach(button=>button.onclick=()=>{
 choices.forEach(other=>other.setAttribute('aria-pressed',String(button===other)))
 const size=button.textContent
 const [length,waist,hip,thigh]=measurements[size]
 document.querySelector('#measure').textContent='総丈 '+length+'　ウエスト '+waist+'　ヒップ '+hip+'　もも周り '+thigh+' cm'
 inquiry(size)
})
inquiry()
