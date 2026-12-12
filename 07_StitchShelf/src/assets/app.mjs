import {patterns} from './patterns.mjs';import {fabricSize,motifSvg} from './logic.mjs';import {download} from './utils.mjs';
let selected=patterns[0];const palette=document.querySelector('#palette'),count=document.querySelector('#count'),allowance=document.querySelector('#allowance'),status=document.querySelector('#chart-status');
function render(){
  document.querySelector('#pattern-preview').innerHTML=motifSvg(selected,palette.value);
  document.querySelector('#pattern-name').textContent=selected.name;document.querySelector('#pattern-description').textContent=selected.description;
  document.querySelectorAll('[data-pattern]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pattern===selected.id)));
  const margin=Number(allowance.value),valid=allowance.value!==''&&Number.isFinite(margin)&&margin>=1&&margin<=15;
  document.querySelector('#size-error').hidden=valid;allowance.setAttribute('aria-invalid',String(!valid));
  if(valid){const size=fabricSize(16,16,Number(count.value),margin);document.querySelector('#size-result').textContent='Stitched: '+size.width.toFixed(1)+' × '+size.height.toFixed(1)+' cm. Cut fabric: '+size.cutWidth.toFixed(1)+' × '+size.cutHeight.toFixed(1)+' cm, including '+margin+' cm on every side.';}
  else document.querySelector('#size-result').textContent='Enter a valid allowance to see the fabric size.';
}
document.querySelectorAll('[data-thumb]').forEach(t=>t.innerHTML=motifSvg(patterns.find(p=>p.id===t.dataset.thumb)));
document.querySelectorAll('[data-pattern]').forEach(b=>b.addEventListener('click',()=>{selected=patterns.find(p=>p.id===b.dataset.pattern);render();document.querySelector('#hoop').focus();status.textContent='Palette suggestions are not manufacturer thread codes.';}));
palette.addEventListener('change',render);count.addEventListener('change',render);allowance.addEventListener('input',render);
document.querySelector('#download-chart').addEventListener('click',()=>{download('stitchshelf-'+selected.id+'-'+palette.value+'.svg',motifSvg(selected,palette.value,true),'image/svg+xml;charset=utf-8');status.textContent='Your symbol chart download is ready. A, B and C match the colour legend.';});render();
