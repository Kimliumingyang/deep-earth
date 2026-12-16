document.querySelector('.yen').textContent='¥'+retail.Oasis[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const measurements={S:[68,124,56,22],M:[72,132,60,24],L:[76,140,64,26]}
const photos=[8,1,10]
const look=document.querySelector('#look')
let colorIndex=1, viewIndex=0
function renderSelection(){
 const color=document.querySelector('.colors [aria-pressed=true]').textContent
 const size=document.querySelector('.choices [aria-pressed=true]')?.textContent
 look.src=(viewIndex?11:photos[colorIndex])+'.webp'
 look.alt=viewIndex?'3色の比較':color+'のTシャツ着用例'
 if(size){
  const [length,chest,shoulder,sleeve]=measurements[size]
  document.querySelector('#measure').textContent='着丈（後ろ中心） '+length+'　胸囲 '+chest+'　肩幅 '+shoulder+'　袖丈 '+sleeve+' cm'
 }
 const subject=['Oasis #AAA',color,size].filter(Boolean).join(' / ')+' について'
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(subject)
}
for(const group of ['colors','choices','views']){
 const buttons=document.querySelectorAll('.'+group+' button')
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  if(group==='colors'){
   colorIndex=i
   viewIndex=0
   document.querySelectorAll('.views button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===0)))
  }
  if(group==='views')viewIndex=i
  renderSelection()
 })
}
renderSelection()
