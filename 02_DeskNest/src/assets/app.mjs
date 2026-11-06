import {parseWidth,fits} from './logic.mjs';
import {download} from './utils.mjs';
const width=document.querySelector('#width'), cards=[...document.querySelectorAll('.layout-card')], status=document.querySelector('#fit-status');
let selected='laptop';
function choose(key){
  selected=key;const card=cards.find(c=>c.dataset.layout===key);
  document.querySelector('#selected-title').textContent=card.querySelector('h3').textContent;
  document.querySelector('#selected-detail').textContent=card.querySelector('p:not(.kicker)').textContent;
  document.querySelectorAll('.choose-layout').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===key)));
}
function update(){
  const value=parseWidth(width.value);document.querySelector('#width-error').hidden=value!==null;width.setAttribute('aria-invalid',String(value===null));
  if(value===null){status.textContent='Enter a valid width to update the shortlist.';document.querySelector('#download-plan').disabled=true;return;}
  cards.forEach(card=>card.hidden=!fits(value,Number(card.dataset.width)));
  const visible=cards.filter(c=>!c.hidden);status.textContent=visible.length+' of 3 suggested layouts fit '+value+' cm.';
  document.querySelector('#no-layout').hidden=visible.length>0;
  document.querySelector('.selected-plan').hidden=visible.length===0;
  document.querySelector('#download-plan').disabled=visible.length===0;
  if(visible.length&&!visible.some(c=>c.dataset.layout===selected))choose(visible[0].dataset.layout);
}
width.addEventListener('input',update);
document.querySelectorAll('.choose-layout').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice)));
document.querySelector('#download-plan').addEventListener('click',()=>{
  const card=cards.find(c=>c.dataset.layout===selected);
  const checklist=[...card.querySelectorAll('li')].map(li=>'[ ] '+li.textContent).join('\n');
  download('desknest-checklist.txt','DeskNest — '+card.querySelector('h3').textContent+'\nAvailable width: '+width.value+' cm\n\n'+checklist+'\n\nMeasure devices, cables and clearance before buying. Layout suggestions are not product specifications.');
  document.querySelector('#download-status').textContent='Your checklist download is ready.';
});
update();
