export function runs(line){const result=[];let n=0;for(const v of line){if(Number(v)===1)n++;else if(n){result.push(n);n=0;}}if(n)result.push(n);return result.length?result:[0];}
export function clues(rows){return {rows:rows.map(r=>runs([...r])),columns:[...rows[0]].map((_,x)=>runs(rows.map(r=>r[x])))};}
export function solution(board){return board.rows.flatMap(r=>[...r].map(Number));}
export function progress(cells,answer){const wrong=cells.reduce((n,c,i)=>n+((c===1&&answer[i]===0)||(c===2&&answer[i]===1)?1:0),0);const complete=cells.every((c,i)=>(c===1)===(answer[i]===1));return {wrong,complete};}
export function dailyIndex(date,length){return Math.floor(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())/86400000)%length;}
export function countSolutions(board,limit=2){
  const c=clues(board.rows),n=board.rows.length,equal=(a,b)=>a.join(',')===b.join(',');
  const choices=c.rows.map(clue=>Array.from({length:2**n},(_,v)=>Array.from({length:n},(_,x)=>(v>>x)&1)).filter(row=>equal(runs(row),clue)));
  let count=0;
  function visit(grid){if(count>=limit)return;if(grid.length===n){if(c.columns.every((clue,x)=>equal(runs(grid.map(r=>r[x])),clue)))count++;return;}
    for(const row of choices[grid.length]){const next=[...grid,row];const viable=c.columns.every((clue,x)=>{
      const prefix=next.map(r=>r[x]);return Array.from({length:2**(n-prefix.length)},(_,v)=>[...prefix,...Array.from({length:n-prefix.length},(_,i)=>(v>>i)&1)]).some(col=>equal(runs(col),clue));
    });if(viable)visit(next);}
  }visit([]);return count;
}
