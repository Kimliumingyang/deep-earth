document.querySelector('.yen').textContent='¥'+retail.Shelter[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const measurements={S:[72,124,52,66],M:[74,128,53,67],L:[76,132,54,68]}
const buttons=document.querySelectorAll('.choices button')
buttons.forEach(button=>button.onclick=()=>{
 const size=button.textContent
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 const [length,chest,shoulder,sleeve]=measurements[size]
 document.querySelector('#measure').textContent='後中心丈 '+length+'　胸囲 '+chest+'　肩幅 '+shoulder+'　袖丈 '+sleeve+' cm'
 document.querySelector('.inquire').href='mailto:deepearthnz@gmail.com?subject='+encodeURIComponent('Shelter #002 / グレー / '+size+'サイズについて')
})
