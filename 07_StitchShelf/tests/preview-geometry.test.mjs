import {test} from 'node:test';
import assert from 'node:assert/strict';
import {patterns} from '../src/assets/patterns.mjs';
import {motifSvg,palettes} from '../src/assets/logic.mjs';
import {needlepointPatterns} from '../src/assets/needlepoint-patterns.mjs';
import {needlepointSvg} from '../src/assets/needlepoint.mjs';

const epsilon=1e-8;
const viewBox=svg=>svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
function boundsOf(rectangles){
  const left=Math.min(...rectangles.map(r=>r.left));
  const top=Math.min(...rectangles.map(r=>r.top));
  const right=Math.max(...rectangles.map(r=>r.right));
  const bottom=Math.max(...rectangles.map(r=>r.bottom));
  return {left,top,right,bottom,centerX:(left+right)/2,centerY:(top+bottom)/2};
}

test('all six motif previews center their stitched cells inside the hoop safe circle',()=>{
  for(const pattern of patterns){
    for(const palette of Object.keys(palettes)){
      const svg=motifSvg(pattern,palette);
      const [, ,width,height]=viewBox(svg);
      const transform=svg.match(/transform="translate\(([^ ]+) ([^)]+)\) scale\(([^)]+)\) translate\(([^ ]+) ([^)]+)\)"/);
      assert.ok(transform,pattern.id+' must place the stitches with a preview transform');
      const [tx,ty,scale,originX,originY]=transform.slice(1).map(Number);
      const paths=[...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)l16 16m0-16l-16 16"/g)];
      assert.equal(paths.length,[...pattern.rows.join('')].filter(v=>v!=='0').length);
      // Derive full stitched-cell extents from the paths actually emitted by motifSvg.
      const rectangles=paths.map(([,x,y])=>({
        left:tx+(Number(x)-4+originX)*scale,
        top:ty+(Number(y)-4+originY)*scale,
        right:tx+(Number(x)+20+originX)*scale,
        bottom:ty+(Number(y)+20+originY)*scale
      }));
      const bbox=boundsOf(rectangles),radius=Math.min(width,height)/2*0.9;
      assert.ok(Math.abs(bbox.centerX-width/2)<=12*scale+epsilon,pattern.id+' horizontal center');
      assert.ok(Math.abs(bbox.centerY-height/2)<=12*scale+epsilon,pattern.id+' vertical center');
      for(const x of [bbox.left,bbox.right]){
        for(const y of [bbox.top,bbox.bottom]){
          assert.ok(Math.hypot(x-width/2,y-height/2)<=radius+epsilon,pattern.id+' corner outside safe circle');
        }
      }
      assert.ok(!motifSvg(pattern,palette,true).includes('transform='),'chart retains original coordinates');
    }
  }
});

test('all seven needlepoint previews center visible stitches and retain safe canvas margins',()=>{
  for(const pattern of needlepointPatterns){
    const svg=needlepointSvg(pattern);
    const [,,width,height]=viewBox(svg);
    const outlines=[...svg.matchAll(/<path d="M([\d.]+) ([\d.]+)l16-16" fill="none" stroke="#[\da-f]+" stroke-opacity="[\d.]+" stroke-width="([\d.]+)"/g)];
    assert.equal(outlines.length,[...pattern.rows.join('')].filter(v=>v!=='0').length);
    // Include the round caps, so the safety check covers the visible dark outlines.
    const bbox=boundsOf(outlines.map(([,x,y,stroke])=>({
      left:Number(x)-Number(stroke)/2,
      top:Number(y)-16-Number(stroke)/2,
      right:Number(x)+16+Number(stroke)/2,
      bottom:Number(y)+Number(stroke)/2
    })));
    assert.ok(Math.abs(bbox.centerX-width/2)<=11+epsilon,pattern.id+' horizontal center');
    assert.ok(Math.abs(bbox.centerY-height/2)<=11+epsilon,pattern.id+' vertical center');
    const safeMargin=Math.max(44,Math.max(width,height)*0.08);
    for(const margin of [bbox.left,bbox.top,width-bbox.right,height-bbox.bottom]){
      assert.ok(margin+epsilon>=safeMargin,pattern.id+' insufficient margin');
    }
    assert.match(svg,/<path d="M[^\"]+" fill="none" stroke="#dfd0bc"/,'canvas grid covers the preview');
    const chart=needlepointSvg(pattern,true);
    assert.ok(!chart.includes('stroke-opacity='),'preview outlines stay out of charts');
    assert.match(chart,/<rect x="44" y="44" width="22" height="22"/,'chart starts at the original grid origin');
  }
});
