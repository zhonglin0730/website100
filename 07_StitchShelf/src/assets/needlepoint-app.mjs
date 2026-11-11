import {meshSize} from './needlepoint.mjs';
import {initChartViewer} from './chart-viewer.mjs';
initChartViewer(document,window);
const calculator=document.querySelector('[data-mesh-calculator]');
if(calculator){
  const mesh=calculator.querySelector('select'),margin=calculator.querySelector('input');
  const result=document.querySelector('#cut-size'),error=document.querySelector('#mesh-error');
  function update(){
    const allowance=Number(margin.value),valid=margin.value!==''&&Number.isFinite(allowance)&&allowance>=1&&allowance<=15;
    margin.setAttribute('aria-invalid',String(!valid));error.hidden=valid;
    if(!valid){result.textContent='Enter an allowance from 1 to 15 cm to calculate your cut canvas.';return;}
    const size=meshSize(Number(calculator.dataset.width),Number(calculator.dataset.height),Number(mesh.value),allowance);
    result.textContent='On '+mesh.value+'-mesh: '+size.widthIn.toFixed(2)+' × '+size.heightIn.toFixed(2)+' in ('+size.width.toFixed(2)+' × '+size.height.toFixed(2)+' cm) stitched. Cut canvas: '+size.cutWidth.toFixed(2)+' × '+size.cutHeight.toFixed(2)+' cm, including '+allowance+' cm on every side.';
  }
  calculator.hidden=false;mesh.addEventListener('change',update);margin.addEventListener('input',update);update();
}
