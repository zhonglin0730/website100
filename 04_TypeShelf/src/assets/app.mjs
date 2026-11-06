import {fontCss,sampleText} from './logic.mjs';
const cards=[...document.querySelectorAll('.type-card')],specimen=document.querySelector('#specimen'),status=document.querySelector('#copy-status');
let selected=cards[0];
function choose(card){selected=card;specimen.className='specimen pair-'+card.dataset.pair;document.querySelector('#pair-title').textContent=card.querySelector('h3').textContent;document.querySelector('#css-output').textContent=fontCss(card.dataset.heading,card.dataset.body);cards.forEach(c=>c.querySelector('button').setAttribute('aria-pressed',String(c===card)));status.textContent='';}
document.querySelectorAll('.select-pair').forEach(b=>b.addEventListener('click',()=>choose(b.closest('.type-card'))));
document.querySelector('#sample-text').addEventListener('input',e=>document.querySelector('#specimen-heading').textContent=sampleText(e.target.value));
document.querySelector('#category').addEventListener('change',e=>{cards.forEach(c=>c.hidden=e.target.value!=='all'&&c.dataset.category!==e.target.value);document.querySelector('#filter-status').textContent=cards.filter(c=>!c.hidden).length+' pairings';});
document.querySelector('#copy-css').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(fontCss(selected.dataset.heading,selected.dataset.body));status.textContent='CSS copied. Paste it into your stylesheet.';}
  catch{document.querySelector('details').open=true;status.textContent='Clipboard access is unavailable. Copy the CSS from the expanded panel below.';}
});
choose(selected);
