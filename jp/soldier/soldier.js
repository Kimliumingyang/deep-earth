document.querySelector('.yen').textContent='¥'+retail.Soldier[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const measurements={S:[102,76,126,78],M:[104,80,130,80],L:[106,84,134,82],XL:[108,88,138,84]}
const look=document.querySelector('#look')
function updateInquiry(){
 const color=document.querySelector('.colors [aria-pressed=true]').textContent
 const size=document.querySelector('.choices [aria-pressed=true]')?.textContent
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(['Soldier #003',color,size].filter(Boolean).join(' / ')+' について')
}
for(const group of ['colors','choices']){
 const buttons=document.querySelectorAll('.'+group+' button')
 buttons.forEach((button,index)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  if(group==='colors'){
   look.src=index?'16.webp':'1.webp'
   look.alt=button.textContent+'のパラシュートパンツ着用例'
  }else{
   const [length,waist,hip,thigh]=measurements[button.textContent]
   document.querySelector('#measure').textContent='総丈 '+length+'　ウエスト '+waist+'　ヒップ '+hip+'　もも周り '+thigh+' cm'
  }
  updateInquiry()
 })
}
updateInquiry()
