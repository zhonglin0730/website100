import {boards} from './boards.mjs';import {clues,solution,progress,dailyIndex} from './logic.mjs';import {readLocal,writeLocal} from './utils.mjs';
const select=document.querySelector('#puzzle-select'),grid=document.querySelector('#nonogram'),status=document.querySelector('#game-status'),storageStatus=document.querySelector('#storage-status');
let board,cells,history=[],mode=1,key,focusIndex=0;
function load(){
  const date=new Date(),daily=select.value==='daily';board=daily?boards[dailyIndex(date,boards.length)]:boards.find(b=>b.id===select.value);
  key='puzzlecove-v1-'+(daily?date.toISOString().slice(0,10):'practice')+'-'+board.id;
  cells=readLocal(key,v=>Array.isArray(v)&&v.length===25&&v.every(x=>[0,1,2].includes(x)),Array(25).fill(0));history=[];focusIndex=0;
  document.querySelector('#daily-label').textContent=daily?'Daily rotation · '+date.toISOString().slice(0,10)+' UTC':'Practice · '+board.name;
  document.querySelector('#board-description').textContent='Eight handcrafted boards. Daily rotation changes at 00:00 UTC. Progress stays in this browser.';
  status.textContent=progress(cells,solution(board)).complete?'This puzzle is complete. Enjoy the pause.':'Choose a square to begin.';storageStatus.textContent='';render();
}
function save(){writeLocal(key,cells,storageStatus);}
function render(){
  const data=clues(board.rows);grid.replaceChildren(document.createElement('span'));
  data.columns.forEach((values,x)=>{const clue=document.createElement('div');clue.className='col-clue';clue.setAttribute('aria-label','Column '+(x+1)+' clue: '+values.join(', '));values.forEach(v=>{const span=document.createElement('span');span.textContent=v;clue.append(span);});grid.append(clue);});
  for(let y=0;y<5;y++){const clue=document.createElement('div');clue.className='row-clue';clue.textContent=data.rows[y].join(' ');clue.setAttribute('aria-label','Row '+(y+1)+' clue: '+data.rows[y].join(', '));grid.append(clue);
    for(let x=0;x<5;x++){const i=y*5+x,b=document.createElement('button');b.type='button';b.className='cell';b.dataset.index=i;b.dataset.state=cells[i];b.tabIndex=i===focusIndex?0:-1;b.textContent=cells[i]===2?'×':'';b.setAttribute('aria-label','Row '+(y+1)+', column '+(x+1)+', '+['unmarked','filled','marked empty'][cells[i]]);grid.append(b);}
  }
  document.querySelector('#filled-count').textContent=cells.filter(x=>x===1).length+' filled';document.querySelector('#undo').disabled=history.length===0;
  document.querySelector('.game-card').dataset.solved=String(progress(cells,solution(board)).complete);
}
function commit(next,message){history.push([...cells]);cells=next;save();render();status.textContent=progress(cells,solution(board)).complete?'Solved. A little picture, a little pause.':message;}
grid.addEventListener('click',e=>{const b=e.target.closest('.cell');if(!b)return;focusIndex=Number(b.dataset.index);const next=[...cells];next[focusIndex]=next[focusIndex]===mode?0:mode;commit(next,'Progress saved on this browser.');grid.querySelector('[data-index="'+focusIndex+'"]').focus();});
grid.addEventListener('keydown',e=>{if(!e.target.matches('.cell'))return;const i=Number(e.target.dataset.index),x=i%5,y=Math.floor(i/5),moves={ArrowLeft:y*5+Math.max(0,x-1),ArrowRight:y*5+Math.min(4,x+1),ArrowUp:Math.max(0,y-1)*5+x,ArrowDown:Math.min(4,y+1)*5+x};if(e.key in moves){e.preventDefault();focusIndex=moves[e.key];grid.querySelectorAll('.cell').forEach(b=>b.tabIndex=Number(b.dataset.index)===focusIndex?0:-1);grid.querySelector('[data-index="'+focusIndex+'"]').focus();}});
document.querySelectorAll('[name=mark-mode]').forEach(r=>r.addEventListener('change',()=>mode=Number(r.value)));
select.addEventListener('change',load);
document.querySelector('#undo').addEventListener('click',()=>{if(!history.length)return;cells=history.pop();save();render();status.textContent='Last move undone.';});
document.querySelector('#restart').addEventListener('click',()=>{commit(Array(25).fill(0),'Puzzle restarted. Undo can restore the previous board.');});
document.querySelector('#hint').addEventListener('click',()=>{const answer=solution(board),i=cells.findIndex((c,i)=>answer[i]===1?c!==1:c===1||c===0);if(i<0){status.textContent='All cells are already resolved.';return;}const next=[...cells];next[i]=answer[i]===1?1:2;commit(next,'Hint: row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+' is '+(answer[i]?'filled.':'empty.'));});
document.querySelector('#check').addEventListener('click',()=>{const p=progress(cells,solution(board));status.textContent=p.complete?'Solved. A little picture, a little pause.':p.wrong?p.wrong+' marked '+(p.wrong===1?'cell needs':'cells need')+' another look.':'All marked cells agree so far. Keep going.';});
load();
