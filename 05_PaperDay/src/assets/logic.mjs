import {xml} from './utils.mjs';
export const templates=['weekly','daily','habits','meals','reading','project'];
export function pageDimensions(format){return format==='letter'?{width:1000,height:1294,physical:'width="8.5in" height="11in"'}:{width:1000,height:1414,physical:'width="210mm" height="297mm"'};}
export function titleLines(title){
  let remaining=(title.trim()||'A little room for today').replace(/\s+/g,' ').slice(0,64);
  const lines=[];
  while(remaining.length>24){
    const wordBreak=remaining.lastIndexOf(' ',24);
    const minimumBreak=remaining.length-(2-lines.length)*24;
    const cut=wordBreak>0&&wordBreak>=minimumBreak?wordBreak:24;
    lines.push(remaining.slice(0,cut));remaining=remaining.slice(cut).trimStart();
  }
  if(remaining)lines.push(remaining);
  return lines;
}
export function makeSheet(type,title,format){
  const {width:w,height:h,physical}=pageDimensions(format),bottom=h-100;
  const line=(x,y,x2,y2,color='#cdd6e3')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="1.7"/>';
  const text=(x,y,value,size=21)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" fill="#34496a">'+xml(value)+'</text>';
  const box=(x,y,width,height)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="4" fill="none" stroke="#cdd6e3" stroke-width="1.7"/>';
  const ruled=(x,y,width,count,gap=45)=>Array.from({length:count},(_,i)=>line(x,y+i*gap,x+width,y+i*gap)).join('');
  let content='';
  if(type==='weekly'){
    const days=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'],rh=(bottom-245)/7;
    days.forEach((d,i)=>{const y=245+i*rh;content+=text(65,y+30,d,17)+line(220,y,220,y+rh)+line(65,y+rh,935,y+rh);});
  }else if(type==='daily'){
    content=text(65,270,'THE IMPORTANT THING',18)+box(65,290,870,120)+text(65,460,'NEXT ACTIONS',18)+text(560,460,'A LITTLE ROOM FOR NOTES',18)+line(520,480,520,bottom)+ruled(90,520,390,Math.floor((bottom-520)/60),60)+ruled(560,520,375,Math.floor((bottom-520)/60),60);
    for(let y=500;y<bottom-60;y+=60)content+=box(65,y,16,16);
  }else if(type==='habits'){
    const x=65,y=285,step=(870-290)/7,rowH=(bottom-y)/10;
    content+=text(65,260,'SMALL ACTION',18);
    ['M','T','W','T','F','S','S'].forEach((d,i)=>content+=text(385+i*step,260,d,18));
    for(let i=0;i<=10;i++)content+=line(x,y+i*rowH,935,y+i*rowH);
    for(let i=0;i<=7;i++)content+=line(355+i*step,y,355+i*step,bottom);
  }else if(type==='meals'){
    const rowH=(bottom-300)/7;['BREAKFAST','LUNCH','DINNER'].forEach((d,i)=>content+=text(240+i*240,270,d,17));
    ['MON','TUE','WED','THU','FRI','SAT','SUN'].forEach((d,i)=>content+=text(65,335+i*rowH,d,18)+line(65,300+i*rowH,935,300+i*rowH));
    content+=line(65,bottom,935,bottom);[200,445,690].forEach(x=>content+=line(x,300,x,bottom));
  }else if(type==='reading'){
    content=text(65,270,'BOOK / AUTHOR',18)+line(65,320,935,320)+text(65,390,'A PASSAGE TO KEEP',18)+box(65,415,870,200)+text(65,680,'WHAT I AM THINKING ABOUT',18)+ruled(65,735,870,Math.floor((bottom-735)/65),65);
  }else{
    content=text(65,270,'THE OUTCOME',18)+box(65,290,870,130)+text(65,480,'THE VERY NEXT STEP',18)+box(65,500,870,115)+text(65,680,'MILESTONES & NOTES',18)+ruled(65,735,870,Math.floor((bottom-735)/65),65);
  }
  const heading=titleLines(title).map((t,i)=>text(65,105+i*44,t,36)).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" '+physical+' viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+xml(type+' planner: '+title)+'"><rect width="'+w+'" height="'+h+'" fill="white"/>'+text(65,48,'PAPERDAY / '+type.toUpperCase(),15)+heading+line(65,220,935,220,'#3b5da6')+content+text(65,h-45,'paperday · a little room for ordinary days',14)+'</svg>';
}
