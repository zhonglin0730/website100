import {xml} from './utils.mjs';
// x/y are canvas cells. reverse=true enters at the upper-right hole.
export const stitchPaths={
  tent:[[1,1,false]],
  continental:[[2,1,false],[1,1,false],[0,1,false],[0,2,true],[1,2,true],[2,2,true]],
  basketweave:[[2,0,false],[1,0,false],[2,1,false],[2,2,false],[1,1,false],[0,0,false],[0,1,false],[1,2,false],[0,2,false]],
  'half-cross':[[0,1,false],[1,1,false],[2,1,false],[2,2,true],[1,2,true],[0,2,true]]
};
const names={tent:'Tent stitch',continental:'Continental',basketweave:'Basketweave','half-cross':'Half cross'};
export function stitchDiagram(kind){
  const steps=stitchPaths[kind];if(!steps)throw Error('Unknown stitch diagram');
  const gap=48,top=50,left=28,panel=260;
  const point=(x,y,p=0)=>[left+p*panel+x*gap,top+y*gap];
  const ends=([x,y,reverse],p=0)=>reverse?[point(x+1,y,p),point(x,y+1,p)]:[point(x,y+1,p),point(x+1,y,p)];
  const panels=['',''];
  for(let p=0;p<2;p++){
    panels[p]+='<rect x="'+(p*panel)+'" width="'+(p?300:260)+'" height="296" fill="#fffdfc"/>';
    panels[p]+='<text x="'+(left+p*panel)+'" y="24" font-family="Arial" font-size="15" fill="#4b303d">'+(p?'Reverse · travel between stitches':'Front · numbered stitch order')+'</text>';
    for(let i=0;i<=4;i++){
      const [x,y]=point(i,i,p);
      panels[p]+='<path d="M'+(left+p*panel)+' '+y+'h192M'+x+' '+top+'v192" stroke="#dfd0bc" stroke-width="5"/>';
      for(let j=0;j<=4;j++){const [hx,hy]=point(i,j,p);panels[p]+='<circle cx="'+hx+'" cy="'+hy+'" r="3" fill="#8b7e73"/>';}
    }
  }
  steps.forEach((step,i)=>{
    const [a,b]=ends(step);
    panels[0]+='<path d="M'+a.join(' ')+'L'+b.join(' ')+'" stroke="#88405d" stroke-width="7" stroke-linecap="round"/>';
    // A small arrow at the exit records the needle direction on the front.
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy),ux=dx/length,uy=dy/length;
    panels[0]+='<path d="M'+(b[0]-ux*12-uy*5)+' '+(b[1]-uy*12+ux*5)+'L'+b.join(' ')+'L'+(b[0]-ux*12+uy*5)+' '+(b[1]-uy*12-ux*5)+'" fill="none" stroke="#4b303d" stroke-width="2"/>';
    const cx=(a[0]+b[0])/2-11,cy=(a[1]+b[1])/2-10;
    panels[0]+='<circle cx="'+cx+'" cy="'+cy+'" r="10" fill="#fffdfc" stroke="#88405d"/><text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-family="Arial" font-size="12" fill="#4b303d">'+(i+1)+'</text>';
    if(i<steps.length-1){
      const from=ends(step,1)[1],to=ends(steps[i+1],1)[0];
      panels[1]+='<path d="M'+from.join(' ')+'L'+to.join(' ')+'" stroke="#4d6d80" stroke-width="3" stroke-dasharray="5 3"/>';
    }
  });
  if(kind==='tent')panels[1]+='<text x="288" y="274" font-family="Arial" font-size="13" fill="#4b303d">One stitch; no travel yet.</text>';
  // Keep the original 560-unit composition on desktop; each crop can fill a mobile row.
  return '<div class="stitch-panels" role="group" aria-label="'+xml(names[kind])+' front stitch sequence and reverse thread travel">'+panels.map((body,p)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(p?'260 0 300 296':'0 0 260 296')+'" width="'+(p?300:260)+'" height="296" role="img" aria-label="'+xml(names[kind])+(p?' reverse thread travel':' front stitch sequence')+'"><title>'+xml(names[kind])+' on a four-by-four canvas grid · '+(p?'Reverse':'Front')+'</title>'+body+'</svg>').join('')+'</div>';
}
