// Enhance the existing inline chart; leave it usable without JavaScript.
export function initChartViewer(document,window){
  const dialog=document.querySelector('[data-chart-viewer]');
  if(!dialog||typeof dialog.showModal!=='function')return;
  const trigger=document.querySelector('[data-chart-open]');
  const allSizes=trigger.hasAttribute('data-chart-all-sizes');
  const thumbnail=trigger.closest('.chart-thumbnail');
  const chart=thumbnail.querySelector('.chart-scroll');
  const scroller=dialog.querySelector('.chart-viewer-scroll');
  const close=dialog.querySelector('[data-chart-close]');
  const mobile=window.matchMedia('(max-width:600px)');
  let scrollX,scrollY,previousTop;
  trigger.hidden=false;
  thumbnail.classList.add('chart-ready');
  document.querySelector('.chart-zoom-hint').textContent=allSizes?'Open the readable chart to see 22px squares. Scroll inside the viewer to follow the grid.':'Tap the chart to open it full screen, or use Download SVG chart.';
  trigger.addEventListener('click',()=>{
    if((!mobile.matches&&!allSizes)||dialog.open)return;
    const source=chart.querySelector('svg, canvas');
    if(!source)return;
    const copy=source.cloneNode(true);
    if(source.tagName==='CANVAS'){
      copy.removeAttribute('id');
      copy.getContext('2d').drawImage(source,0,0);
    }
    scroller.replaceChildren(copy);
    scrollX=window.scrollX;scrollY=window.scrollY;previousTop=document.body.style.top;
    dialog.showModal();
    document.body.style.top=-scrollY+'px';
    document.body.classList.add('chart-viewer-open');
    scroller.scrollLeft=0;scroller.scrollTop=0;
    close.focus({preventScroll:true});
  });
  close.addEventListener('click',()=>dialog.close());
  // The dialog's transparent outer gutter exposes a tappable backdrop.
  let backdropStart=false;
  dialog.addEventListener('pointerdown',event=>{backdropStart=event.target===dialog;});
  dialog.addEventListener('click',event=>{
    if(backdropStart&&event.target===dialog)dialog.close();
    backdropStart=false;
  });
  // Native Escape/cancel also dispatches close, keeping every exit consistent.
  dialog.addEventListener('close',()=>{
    document.body.classList.remove('chart-viewer-open');
    document.body.style.top=previousTop;
    window.scrollTo({left:scrollX,top:scrollY,behavior:'instant'});
    scroller.replaceChildren();
    (mobile.matches||allSizes?trigger:chart).focus({preventScroll:true});
  });
  mobile.addEventListener('change',()=>{if(!mobile.matches&&!allSizes&&dialog.open)dialog.close();});
}
