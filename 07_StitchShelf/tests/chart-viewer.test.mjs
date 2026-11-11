import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {initChartViewer} from '../src/assets/chart-viewer.mjs';
import {needlepointPatterns} from '../src/assets/needlepoint-patterns.mjs';

const load=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('every inline symbol chart has one SVG, an accessible viewer and a wired thumbnail',async()=>{
  for(const pattern of needlepointPatterns){
    const html=await load('dist/needlepoint/'+pattern.id+'/index.html');
    assert.match(html,/<button class="chart-open" type="button" data-chart-open aria-haspopup="dialog" aria-controls="chart-viewer" hidden><span>View full chart<\/span><\/button>/);
    assert.match(html,/<dialog class="chart-viewer" id="chart-viewer" data-chart-viewer aria-labelledby="chart-viewer-title" aria-modal="true">/);
    assert.ok(html.includes('<h2 id="chart-viewer-title">'+pattern.name+' symbol chart</h2>'));
    assert.match(html,/<button [^>]*data-chart-close aria-label="Close full chart" autofocus>Close chart<\/button>/);
    assert.match(html,/<div class="chart-viewer-scroll" tabindex="0" role="region" aria-label="Full-size symbol chart"><\/div>/);
    assert.match(html,/<script type="module" src="\/assets\/needlepoint-app.mjs"><\/script>/);
    const svg=html.match(/<div class="chart-scroll"[^>]*>(<svg[\s\S]*?<\/svg>)<\/div>/)[1];
    assert.equal(svg,await load('dist/assets/charts/'+pattern.id+'.svg'));
    assert.equal(html.split(svg).length-1,1,'Do not duplicate large chart markup');
    assert.ok(html.includes('href="/assets/charts/'+pattern.id+'.svg" download>Download SVG chart</a>'));
    assert.ok(!html.includes('Pinch to zoom'));
    assert.ok(!/user-scalable\s*=\s*no|maximum-scale/.test(html));
  }
  const app=await load('dist/assets/needlepoint-app.mjs');
  assert.match(app,/import \{initChartViewer\} from '\.\/chart-viewer.mjs'/);
  assert.ok(app.includes('initChartViewer(document,window)'));
  const css=await load('dist/assets/site.css');
  assert.match(css,/\.chart-viewer-scroll\{[^}]*overflow:auto;[^}]*-webkit-overflow-scrolling:touch/);
  assert.match(css,/\.chart-viewer-scroll>svg\{[^}]*width:auto;height:auto;max-width:none/);
  assert.match(css,/@media screen and \(max-width:600px\)\{[^\n]*\.chart-ready>\.chart-open\{display:block/);
  assert.match(css,/@media print\{\s*\.chart-viewer\{display:none!important\}/);
  assert.ok(!css.includes('touch-action:none'));
  // Cross-stitch currently renders stitched previews; its symbol SVG is download-only.
  const crossApp=await load('src/assets/app.mjs');
  assert.equal((crossApp.match(/motifSvg\(selected,palette.value,true\)/g)||[]).length,1);
  assert.match(crossApp,/download\([^\n]*motifSvg\(selected,palette.value,true\)/);
  async function checkInline(dir='src'){
    for(const entry of await readdir(new URL('../'+dir+'/',import.meta.url),{withFileTypes:true})){
      if(entry.isDirectory())await checkInline(dir+'/'+entry.name);
      else if(entry.name.endsWith('.html')){
        const html=await load(dir+'/'+entry.name);
        if(html.includes('class="chart-scroll"')){
          assert.ok(html.includes('data-chart-viewer'),'New static inline chart needs viewer wiring');
          assert.ok(html.includes('data-chart-open'),'New static inline chart needs a viewer trigger');
        }
      }
    }
  }
  await checkInline();
});

// Small event harness tests the production controller without adding a DOM dependency.
function setup({supported=true,mobile=true,canvas=false,allSizes=false}={}){
  let focused;
  const element=()=>{
    const el=new EventTarget();
    const classes=new Set();
    el.classList={add:value=>classes.add(value),remove:value=>classes.delete(value),contains:value=>classes.has(value)};
    el.focus=()=>{focused=el;};
    return el;
  };
  const dialog=element(),trigger=element(),thumbnail=element(),chart=element(),scroller=element(),close=element(),body=element(),hint={};
  const svg=canvas?{tagName:'CANVAS',cloneNode:()=>({removeAttribute:name=>{scroller.removed=name;},getContext:()=>({drawImage:source=>{scroller.copied=source;}})})}:{cloneNode:deep=>({deep})};
  trigger.hidden=true;dialog.open=false;body.style={top:'3px'};
  trigger.hasAttribute=name=>name==='data-chart-all-sizes'&&allSizes;
  trigger.closest=()=>thumbnail;
  thumbnail.querySelector=()=>chart;
  chart.querySelector=()=>svg;
  dialog.querySelector=selector=>selector==='.chart-viewer-scroll'?scroller:close;
  scroller.replaceChildren=(...children)=>{scroller.children=children;};
  scroller.scrollTop=200;scroller.scrollLeft=100;
  if(supported)dialog.showModal=()=>{dialog.open=true;};
  dialog.close=()=>{if(dialog.open){dialog.open=false;dialog.dispatchEvent(new Event('close'));}};
  const media=element();media.matches=mobile;
  const window={scrollX:0,scrollY:725,matchMedia:query=>{assert.equal(query,'(max-width:600px)');return media;},scrollTo:position=>{window.restored=position;}};
  const document={body,querySelector:selector=>({'[data-chart-viewer]':dialog,'[data-chart-open]':trigger,'.chart-zoom-hint':hint}[selector])};
  initChartViewer(document,window);
  const click=el=>el.dispatchEvent(new Event('click',{bubbles:true}));
  return {dialog,trigger,thumbnail,chart,scroller,close,body,hint,media,window,click,focused:()=>focused};
}

test('opening clones lazily at natural size, locks scrolling and focuses the close control',()=>{
  const h=setup();
  assert.equal(h.trigger.hidden,false);
  assert.equal(h.scroller.children,undefined);
  assert.equal(h.hint.textContent,'Tap the chart to open it full screen, or use Download SVG chart.');
  h.click(h.trigger);
  assert.equal(h.dialog.open,true);
  assert.deepEqual(h.scroller.children,[{deep:true}]);
  assert.equal(h.scroller.scrollTop,0);assert.equal(h.scroller.scrollLeft,0);
  assert.equal(h.body.classList.contains('chart-viewer-open'),true);
  assert.equal(h.body.style.top,'-725px');
  assert.equal(h.focused(),h.close);
});

test('close button, native Escape and backdrop restore focus, body styles and page position',()=>{
  for(const exit of ['button','escape','backdrop']){
    const h=setup();h.click(h.trigger);
    // An inside click or a drag from content onto the backdrop must not dismiss.
    h.dialog.dispatchEvent(new Event('click'));
    assert.equal(h.dialog.open,true);
    if(exit==='button')h.click(h.close);
    if(exit==='escape'){
      const cancel=new Event('cancel',{cancelable:true});
      h.dialog.dispatchEvent(cancel);
      assert.equal(cancel.defaultPrevented,false,'Let native Escape close the dialog');
      if(!cancel.defaultPrevented)h.dialog.close();
    }
    if(exit==='backdrop'){
      h.dialog.dispatchEvent(new Event('pointerdown'));
      h.click(h.dialog);
    }
    assert.equal(h.dialog.open,false,exit);
    assert.equal(h.focused(),h.trigger,exit);
    assert.equal(h.body.classList.contains('chart-viewer-open'),false,exit);
    assert.equal(h.body.style.top,'3px',exit);
    assert.deepEqual(h.window.restored,{left:0,top:725,behavior:'instant'});
    assert.deepEqual(h.scroller.children,[]);
    h.click(h.trigger);assert.equal(h.dialog.open,true,'Can reopen after '+exit);
    h.click(h.close);
  }
});

test('desktop is inert, resizing closes the viewer, unsupported dialogs keep the inline fallback',()=>{
  const desktop=setup({mobile:false});desktop.click(desktop.trigger);
  assert.equal(desktop.dialog.open,false);
  const h=setup();h.click(h.trigger);h.media.matches=false;h.media.dispatchEvent(new Event('change'));
  assert.equal(h.dialog.open,false);assert.equal(h.focused(),h.chart);
  assert.equal(h.body.classList.contains('chart-viewer-open'),false);
  const fallback=setup({supported:false});
  assert.equal(fallback.trigger.hidden,true);
  assert.equal(fallback.thumbnail.classList.contains('chart-ready'),false);
  assert.equal(fallback.hint.textContent,undefined);
});

test('photo canvas opens on desktop, copies pixels and preserves the shared close behavior',()=>{
  const h=setup({mobile:false,canvas:true,allSizes:true});
  h.click(h.trigger);
  assert.equal(h.dialog.open,true);
  assert.equal(h.scroller.copied.tagName,'CANVAS');
  assert.equal(h.scroller.removed,'id');
  h.media.dispatchEvent(new Event('change'));
  assert.equal(h.dialog.open,true);
  h.click(h.close);
  assert.equal(h.focused(),h.trigger);
  assert.equal(h.body.classList.contains('chart-viewer-open'),false);
});
