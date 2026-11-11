import {xml} from './utils.mjs';
export const palettes={garden:['#667b46','#a4ad65','#8b5a43'],berry:['#a54b6b','#d28ca2','#65405b'],coast:['#42758a','#79a8ae','#b97d4d']};
export function fabricSize(columns,rows,count,allowance){const width=columns/count*2.54,height=rows/count*2.54;return {width,height,cutWidth:width+2*allowance,cutHeight:height+2*allowance};}
export function stitchedBounds(rows,cell){
  let left=Infinity,top=Infinity,right=0,bottom=0;
  rows.forEach((row,y)=>[...row].forEach((value,x)=>{
    if(value==='0')return;
    left=Math.min(left,x*cell);top=Math.min(top,y*cell);
    right=Math.max(right,(x+1)*cell);bottom=Math.max(bottom,(y+1)*cell);
  }));
  if(left===Infinity)return {x:0,y:0,width:rows[0].length*cell,height:rows.length*cell};
  return {x:left,y:top,width:right-left,height:bottom-top};
}
export function motifSvg(pattern,palette='garden',chart=false){
  const colors=palettes[palette],n=pattern.rows.length,cell=24,offset=chart?48:0,size=n*cell,w=size+offset*2,h=chart?size+190:size;
  let body='';
  pattern.rows.forEach((row,y)=>[...row].forEach((v,x)=>{
    const px=offset+x*cell,py=offset+y*cell,k=Number(v);
    if(chart){body+='<rect x="'+px+'" y="'+py+'" width="'+cell+'" height="'+cell+'" fill="'+(k?colors[k-1]:'#fff')+'" fill-opacity="'+(k?'.18':'1')+'" stroke="#d3c7c5" stroke-width="0.6"/>';if(k)body+='<text x="'+(px+12)+'" y="'+(py+17)+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" fill="#342d32">'+['','A','B','C'][k]+'</text>';}
    else if(k)body+='<path d="M'+(px+4)+' '+(py+4)+'l16 16m0-16l-16 16" stroke="'+colors[k-1]+'" stroke-width="5" stroke-linecap="round"/>';
  }));
  if(!chart){
    const bounds=stitchedBounds(pattern.rows,cell);
    const safeRadius=size/2*0.9;
    const scale=2*safeRadius/Math.hypot(bounds.width,bounds.height);
    const centerX=bounds.x+bounds.width/2,centerY=bounds.y+bounds.height/2;
    body='<g transform="translate('+size/2+' '+size/2+') scale('+scale+') translate('+(-centerX)+' '+(-centerY)+')">'+body+'</g>';
  }
  if(chart){for(let i=0;i<n;i++){body+='<text x="'+(offset+i*cell+12)+'" y="34" text-anchor="middle" font-family="Arial" font-size="12">'+(i+1)+'</text><text x="30" y="'+(offset+i*cell+17)+'" text-anchor="end" font-family="Arial" font-size="12">'+(i+1)+'</text>';}
    body+='<text x="48" y="'+(size+83)+'" font-family="Georgia,serif" font-size="22" fill="#4b303d">'+xml(pattern.name)+'</text>';
    colors.forEach((color,i)=>body+='<rect x="'+(48+i*130)+'" y="'+(size+105)+'" width="16" height="16" fill="'+color+'"/><text x="'+(71+i*130)+'" y="'+(size+119)+'" font-family="Arial" font-size="13">'+['A','B','C'][i]+' '+color+'</text>');
    body+='<text x="48" y="'+(size+151)+'" font-family="Arial" font-size="11">StitchShelf · 16 × 16 · personal use · colours are suggestions</text>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+xml(pattern.name+(chart?' symbol chart':' cross-stitch motif'))+'">'+body+'</svg>';
}
