document.querySelector('.yen').textContent='¥'+retail.Aotearoa[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const measurements={S:[64,148,56],M:[65.5,152,57],L:[67,156,58]}
const photos=[[14,25],[1,27],[22,26]]
const look=document.querySelector('#look')
let colorIndex=1, viewIndex=0
function renderSelection(){
 const color=document.querySelector('.colors [aria-pressed=true]').textContent
 const size=document.querySelector('.choices [aria-pressed=true]')?.textContent
 look.src=photos[colorIndex][viewIndex]+'.webp'
 look.alt=color+'のパーカー'+(viewIndex?'商品写真':'着用例')
 if(size){
  const [length,chest,sleeve]=measurements[size]
  document.querySelector('#measure').textContent='着丈（後ろ中心） '+length+'　胸囲 '+chest+'　袖丈 '+sleeve+' cm'
 }
 const subject=['Aotearoa #007',color,size].filter(Boolean).join(' / ')+' について'
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(subject)
}
for(const group of ['colors','choices','views']){
 const buttons=document.querySelectorAll('.'+group+' button')
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  if(group==='colors')colorIndex=i
  if(group==='views')viewIndex=i
  renderSelection()
 })
}
renderSelection()
