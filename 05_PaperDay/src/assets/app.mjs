import {makeSheet,templates} from './logic.mjs';import {download} from './utils.mjs';
let selected='weekly';const title=document.querySelector('#page-title'),format=document.querySelector('#paper-size'),sheet=document.querySelector('#sheet'),status=document.querySelector('#paper-status');
function render(){sheet.innerHTML=makeSheet(selected,title.value,format.value);status.textContent=(format.value==='a4'?'A4':'US Letter')+' · '+selected+' template · free for personal use.';}
document.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{if(!templates.includes(b.dataset.template))return;selected=b.dataset.template;document.querySelectorAll('[data-template]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
title.addEventListener('input',render);format.addEventListener('change',render);
document.querySelector('#download-svg').addEventListener('click',()=>{download('paperday-'+selected+'-'+format.value+'.svg',makeSheet(selected,title.value,format.value),'image/svg+xml;charset=utf-8');status.textContent='Your SVG download is ready.';});
document.querySelector('#print-sheet').addEventListener('click',()=>window.print());render();
