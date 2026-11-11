import {xml} from './utils.mjs';
import {fabricSize,stitchedBounds} from './logic.mjs';
export function meshSize(columns,rows,mesh,allowance=0){
  return {...fabricSize(columns,rows,mesh,allowance),widthIn:columns/mesh,heightIn:rows/mesh};
}
export const stitchCount=pattern=>pattern.rows.reduce((sum,row)=>sum+[...row].filter(v=>v!=='0').length,0);
export function needlepointSvg(pattern,chart=false){
  const cell=22,offset=chart?44:12,gridWidth=pattern.width*cell,gridHeight=pattern.height*cell;
  const cells=stitchedBounds(pattern.rows,cell);
  // Round caps on the 8.5-unit outline extend 1.25 units past a cell edge.
  const bounds={x:cells.x-1.25,y:cells.y-1.25,width:cells.width+2.5,height:cells.height+2.5};
  // Eight percent of the final canvas, with at least two whole cells per side.
  const margin=Math.max(2*cell,Math.max(bounds.width,bounds.height)*0.08/0.84);
  const width=chart?Math.max(gridWidth+offset*2,600):bounds.width+2*margin;
  const height=chart?gridHeight+offset+100+pattern.palette.length*25:bounds.height+2*margin;
  let body='<rect width="'+width+'" height="'+height+'" fill="'+(chart?'#fff':'#f7eddf')+'"/>';
  if(!chart){
    let grid='';
    const firstX=((margin-bounds.x+11)%cell+cell)%cell;
    const firstY=((margin-bounds.y+11)%cell+cell)%cell;
    for(let x=firstX;x<width;x+=cell)grid+='M'+x+' 0v'+height;
    for(let y=firstY;y<height;y+=cell)grid+='M0 '+y+'h'+width;
    body+='<path d="'+grid+'" fill="none" stroke="#dfd0bc" stroke-width="1"/>';
  }
  pattern.rows.forEach((row,y)=>[...row].forEach((v,x)=>{
    const px=(chart?offset:margin-bounds.x)+x*cell,py=(chart?offset:margin-bounds.y)+y*cell,index=Number(v);
    if(chart){
      body+='<rect x="'+px+'" y="'+py+'" width="22" height="22" fill="white" stroke="#b9b0a7" stroke-width="'+(x%5===0||y%5===0?1:0.5)+'"/>';
      if(index)body+='<text x="'+(px+11)+'" y="'+(py+16)+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" fill="#302831">'+String.fromCharCode(64+index)+'</text>';
    }else{
      if(index)body+='<path d="M'+(px+3)+' '+(py+19)+'l16-16" fill="none" stroke="#716354" stroke-opacity="0.65" stroke-width="8.5" stroke-linecap="round"/><path d="M'+(px+3)+' '+(py+19)+'l16-16" stroke="'+pattern.palette[index-1].hex+'" stroke-width="7" stroke-linecap="round"/>';
    }
  }));
  if(chart){
    for(let x=0;x<pattern.width;x++)body+='<text x="'+(offset+x*cell+11)+'" y="32" text-anchor="middle" font-family="Arial" font-size="11">'+(x+1)+'</text>';
    for(let y=0;y<pattern.height;y++)body+='<text x="32" y="'+(offset+y*cell+15)+'" text-anchor="end" font-family="Arial" font-size="11">'+(y+1)+'</text>';
    const top=offset+gridHeight+30;
    body+='<text x="44" y="'+top+'" font-family="Georgia,serif" font-size="22">'+xml(pattern.name)+'</text>';
    body+='<text x="44" y="'+(top+24)+'" font-family="Arial" font-size="13">'+pattern.width+' × '+pattern.height+' stitches · '+stitchCount(pattern)+' tent stitches · 0 / blank = unstitched</text>';
    pattern.palette.forEach((colour,i)=>body+='<rect x="44" y="'+(top+38+i*25)+'" width="16" height="16" fill="'+colour.hex+'"/><text x="70" y="'+(top+51+i*25)+'" font-family="Arial" font-size="14">'+String.fromCharCode(65+i)+' · '+xml(colour.name)+' · '+colour.hex+'</text>');
    body+='<text x="44" y="'+(height-14)+'" font-family="Arial" font-size="12">StitchShelf · personal use · colours are suggestions</text>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'" role="img" aria-label="'+xml(pattern.name+(chart?' symbol chart with colour legend':' tent-stitch preview'))+'">'+body+'</svg>';
}
