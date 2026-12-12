document.querySelector('#menu').onclick=()=>document.querySelector('nav').classList.toggle('open')
document.querySelectorAll('.gallery button').forEach(button=>{
 button.onclick=()=>document.querySelector('.gallery>img').src=button.firstChild.src
})
const input=document.querySelector('input[type=search]')
if(input){
 input.oninput=()=>{
  document.querySelectorAll('.card').forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(input.value.trim().toLowerCase()))
  input.nextElementSibling.hidden=!!document.querySelector('.card:not([hidden])')
 }
 if(location.hash==='#search') input.focus()
}
document.querySelector('.search').href+='#search'
updateMarket()
