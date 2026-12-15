document.querySelector('.yen').textContent='¥'+retail.Demure[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const measurements={S:[70,126,57,75],M:[72,130,58,77.5],L:[74,134,59,81],XL:[76,138,60,83.5]}
const look=document.querySelector('#look')
function updateInquiry(){
 const color=document.querySelector('.colors [aria-pressed=true]').textContent
 const size=document.querySelector('.choices [aria-pressed=true]')?.textContent
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(['Demure #004',color,size].filter(Boolean).join(' / ')+' について')
}
for(const group of ['colors','choices']){
 const buttons=document.querySelectorAll('.'+group+' button')
 buttons.forEach((button,index)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  if(group==='colors'){
   look.src=index?'03.webp':'01.webp'
   look.alt=index?'オリーブのフードと襟元':'ホワイトの着用例'
  }else{
   const [length,chest,shoulder,sleeve]=measurements[button.textContent]
   document.querySelector('#measure').textContent='後中心丈 '+length+'　胸囲 '+chest+'　肩幅 '+shoulder+'　袖丈 '+sleeve+' cm'
  }
  updateInquiry()
 })
}
updateInquiry()
