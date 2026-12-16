document.querySelector('.yen').textContent='¥'+retail.Summ[markets.findIndex(m=>m[0]==='JP')].toLocaleString('ja-JP')
const views=document.querySelectorAll('.switch button')
const look=document.querySelector('#look')
views.forEach((button,index)=>button.onclick=()=>{
 views.forEach(other=>other.setAttribute('aria-pressed',String(button===other)))
 look.src=index?'10.webp':'1.webp'
 look.alt=index?'ブラックの刺繍ロゴキャップ':'ブラックの刺繍ロゴキャップ着用例'
})
