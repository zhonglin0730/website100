import {validateTrip,packingList} from './logic.mjs';
import {readLocal,writeLocal,download} from './utils.mjs';
const KEY='carrylight-trip-v1', fallback={trip:{days:4,weather:'mild',laundry:'none'},checked:[]}, status=document.querySelector('#save-status');
const valid=s=>s&&validateTrip(s.trip)&&Array.isArray(s.checked)&&s.checked.every(x=>typeof x==='string');
let state=readLocal(KEY,valid,fallback);
function render(){
  const {trip,checked}=state,items=packingList(trip);
  document.querySelector('#days').value=trip.days;document.querySelector('#weather').value=trip.weather;document.querySelector('#laundry').value=trip.laundry;
  document.querySelector('#trip-summary').textContent=trip.days+' days · '+trip.weather+' weather · '+(trip.laundry==='none'?'no laundry planned':'wash every '+trip.laundry+' days');
  const parent=document.querySelector('#packing-list');parent.replaceChildren();
  for(const group of [...new Set(items.map(i=>i.group))]){
    const section=document.createElement('section');section.className='packing-group';const title=document.createElement('h4');title.textContent=group;section.append(title);
    for(const item of items.filter(i=>i.group===group)){
      const label=document.createElement('label');label.className='checkline';
      const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=checked.includes(item.id);checkbox.dataset.item=item.id;
      const text=document.createElement('span');text.textContent=item.label;const quantity=document.createElement('span');quantity.className='quantity';quantity.textContent='×'+item.quantity;
      label.append(checkbox,text,quantity);section.append(label);
    }parent.append(section);
  }
  progress();
}
function progress(){const items=packingList(state.trip);document.querySelector('#progress').textContent=items.filter(i=>state.checked.includes(i.id)).length+' / '+items.length+' packed';}
document.querySelector('#trip-form').addEventListener('submit',e=>{
  e.preventDefault();const trip={days:Number(document.querySelector('#days').value),weather:document.querySelector('#weather').value,laundry:document.querySelector('#laundry').value};
  const valid=validateTrip(trip);document.querySelector('#form-error').hidden=valid;if(!valid)return;
  state={trip,checked:[]};render();status.textContent='Checklist updated. Checkmarks have been cleared.';writeLocal(KEY,state,status);
});
document.querySelector('#packing-list').addEventListener('change',e=>{const id=e.target.dataset.item;if(!id)return;state.checked=e.target.checked?[...new Set([...state.checked,id])]:state.checked.filter(x=>x!==id);progress();status.textContent='Progress saved on this browser.';writeLocal(KEY,state,status);});
document.querySelector('#download').addEventListener('click',()=>{download('carrylight-packing-list.txt','CarryLight — '+document.querySelector('#trip-summary').textContent+'\n\n'+packingList(state.trip).map(i=>(state.checked.includes(i.id)?'[x] ':'[ ] ')+i.label+' ×'+i.quantity).join('\n')+'\n\nStarting suggestions only. Add personal requirements and check carrier rules.');status.textContent='Your packing list download is ready.';});
document.querySelector('#clear').addEventListener('click',()=>{state={trip:{days:4,weather:'mild',laundry:'none'},checked:[]};render();try{localStorage.removeItem(KEY);status.textContent='Saved trip cleared. A fresh four-day list is shown.';}catch{status.textContent='A fresh list is shown. Browser storage is unavailable.';}});
render();
