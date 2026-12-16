document.querySelector('.yen').textContent='¥'+retail.ASP[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')+'（上下セット）'
const dimensions={
 jacket:{labels:['着丈','胸囲','肩幅','袖丈'],S:[68,124,52,57],M:[70,128,54,57.5],L:[72,132,56,58],XL:[74,136,58,58.5]},
 pants:{labels:['総丈','ウエスト','ヒップ'],S:[105,68,102],M:[107,72,106],L:[109,76,110],XL:[111,80,114]}
}
const look=document.querySelector('#look')
function renderSet(){
 const color=document.querySelector('.colors [aria-pressed=true]').textContent
 const compare=document.querySelector('.views button:last-child').getAttribute('aria-pressed')==='true'
 look.src=compare?'07.webp':color==='グレー'?'01.webp':'09.webp'
 look.alt=compare?'グレーとオリーブの着用比較':color+'の着用例'
 const request=['ASP 上下セット',color]
 for(const [id,table] of Object.entries(dimensions)){
  const group=document.getElementById(id)
  const size=group.querySelector('[aria-pressed=true]')?.textContent
  if(!size)continue
  group.querySelector('output').textContent=table.labels.map((label,i)=>label+' '+table[size][i]).join('　')+' cm'
  request.push(group.querySelector('legend').textContent+' '+size)
 }
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent(request.join(' / ')+' について')
}
document.querySelectorAll('.views,.colors,.choices').forEach(group=>{
 const buttons=group.querySelectorAll('button')
 buttons.forEach(button=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  if(group.classList.contains('colors')){
   document.querySelectorAll('.views button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)))
  }
  renderSet()
 })
})
renderSet()
