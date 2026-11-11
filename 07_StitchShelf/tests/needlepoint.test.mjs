import {test} from 'node:test';
import assert from 'node:assert/strict';
import {needlepointPatterns} from '../src/assets/needlepoint-patterns.mjs';
import {needlepointSvg,meshSize,stitchCount} from '../src/assets/needlepoint.mjs';
import {stitchDiagram,stitchPaths} from '../src/assets/stitch-diagrams.mjs';
import {fabricSize} from '../src/assets/logic.mjs';
test('seven separate, rectangular needlepoint designs use only their own mapped colours',()=>{
  assert.equal(needlepointPatterns.length,7);
  assert.equal(new Set(needlepointPatterns.map(p=>p.id)).size,7);
  assert.equal(new Set(needlepointPatterns.map(p=>JSON.stringify(p.palette))).size,7);
  assert.ok(new Set(needlepointPatterns.map(p=>p.width+'x'+p.height)).size>1);
  for(const p of needlepointPatterns){
    assert.match(p.id,/^[a-z]+(?:-[a-z]+)*$/);assert.ok(p.use);assert.ok(p.description);
    assert.equal(p.rows.length,p.height);assert.ok(p.rows.every(r=>r.length===p.width));
    assert.ok(p.palette.length>=4&&p.palette.length<=6);
    p.palette.forEach(c=>{assert.match(c.hex,/^#[\da-f]{6}$/i);assert.ok(c.name);});
    const cells=p.rows.join('');assert.ok([...cells].every(c=>/\d/.test(c)&&Number(c)<=p.palette.length));
    p.palette.forEach((_,i)=>assert.ok(cells.includes(String(i+1)),'Unused palette entry '+p.id));
    assert.ok(stitchCount(p)>0);assert.ok(cells.includes('0'));
    // No lone stitches disconnected even diagonally from the same colour.
    p.rows.forEach((row,y)=>[...row].forEach((colour,x)=>{
      if(colour==='0')return;
      assert.ok([-1,0,1].some(dy=>[-1,0,1].some(dx=>(dx||dy)&&p.rows[y+dy]?.[x+dx]===colour)),'Isolated colour stitch in '+p.id+' at '+x+','+y);
    }));
  }
});
test('mesh arithmetic retains precision and adds allowance on every side',()=>{
  const cases=[[26,13,2,5.08],[32,10,3.2,8.128],[24,18,4/3,3.3866666666666667]];
  for(const [stitches,mesh,inches,cm] of cases){
    const size=meshSize(stitches,stitches,mesh,4);
    assert.ok(Math.abs(size.widthIn-inches)<1e-12);assert.ok(Math.abs(size.heightIn-inches)<1e-12);
    assert.ok(Math.abs(size.width-cm)<1e-12);assert.ok(Math.abs(size.height-cm)<1e-12);
    assert.ok(Math.abs(size.cutWidth-(cm+8))<1e-12);
    assert.equal(size.cutHeight,fabricSize(stitches,stitches,mesh,4).cutHeight);
  }
  assert.equal(meshSize(24,18,18).width.toFixed(2),'3.39');
  assert.equal(meshSize(26,18,13,2.5).cutHeight,18/13*2.54+5);
});
test('charts include symbols, names, all colour keys, stitch counts and licence notes',()=>{
  for(const p of needlepointPatterns){
    const svg=needlepointSvg(p,true);
    assert.ok(svg.includes(p.name));assert.ok(svg.includes(p.width+' × '+p.height));
    assert.ok(svg.includes(stitchCount(p)+' tent stitches'));assert.ok(svg.includes('personal use'));
    assert.ok(svg.includes('colours are suggestions'));
    p.palette.forEach((c,i)=>assert.ok(svg.includes(String.fromCharCode(65+i)+' · '+c.name+' · '+c.hex)));
    assert.ok(!/undefined|NaN/.test(svg));
    const preview=needlepointSvg(p);assert.ok(preview.includes('tent-stitch preview'));
    assert.equal((preview.match(/stroke-width="7" stroke-linecap="round"/g)||[]).length,stitchCount(p));
    assert.ok(!preview.includes('l-16 16'));
  }
});
test('stitch diagrams have one-intersection fronts and distinguish reverse travel',()=>{
  for(const [kind,steps] of Object.entries(stitchPaths)){
    const svg=stitchDiagram(kind);assert.ok(svg.includes('<svg'));assert.ok(svg.includes('four-by-four'));
    assert.ok(svg.includes('Front'));assert.ok(svg.includes('Reverse'));assert.ok(!/undefined|NaN/.test(svg));
    steps.forEach(([x,y])=>{assert.ok(x>=0&&x<4&&y>=0&&y<4);});
    assert.equal(new Set(steps.map(([x,y])=>x+','+y)).size,steps.length);
  }
  const reverseSpans=kind=>stitchPaths[kind].slice(1).map((step,i)=>{
    const [x,y,r]=stitchPaths[kind][i],[nx,ny,nr]=step;
    return [nr?nx+1:nx,nr?ny:ny+1].map((v,j)=>v-[r?x:x+1,r?y+1:y][j]);
  });
  assert.deepEqual(reverseSpans('half-cross')[0],[0,1]);
  assert.deepEqual(reverseSpans('continental')[0],[-2,1]);
  const basket=reverseSpans('basketweave');assert.deepEqual(basket[1],[0,2]);assert.deepEqual(basket[3],[-2,0]);
  assert.throws(()=>stitchDiagram('unknown'));
});
test('separate stitch panels preserve desktop geometry and readable mobile labels',()=>{
  for(const [kind,steps] of Object.entries(stitchPaths)){
    const diagram=stitchDiagram(kind);
    assert.match(diagram,/role="group" aria-label="[^"]+ front stitch sequence and reverse thread travel"/);
    const panels=[...diagram.matchAll(/<svg ([^>]+)>([\s\S]*?)<\/svg>/g)];
    assert.equal(panels.length,2);
    const widths=panels.map(([,attributes,body],index)=>{
      assert.match(attributes,/role="img" aria-label="[^"]+ (?:front stitch sequence|reverse thread travel)"/);
      assert.ok(body.includes('<title>')&&body.includes('four-by-four canvas grid'));
      const [,x,y,width,height]=attributes.match(/viewBox="(\d+) (\d+) (\d+) (\d+)"/).map(Number);
      assert.equal(x,index?260:0);assert.equal(y,0);assert.equal(height,296);
      // 320/390/600 px viewports minus the site's 36 px gutters, 20 px figure padding and 2 px borders.
      for(const viewport of [320,390,600]){
        const scale=(viewport-58)/width;
        for(const [,fontSize] of body.matchAll(/font-size="(\d+)"/g)){
          assert.ok(Number(fontSize)*scale>=11,kind+' unreadable label at '+viewport+' px');
        }
      }
      return width;
    });
    assert.equal(widths[0]+widths[1],560,'desktop retains the original composition width');
    assert.equal((panels[0][2].match(/stroke-width="7" stroke-linecap="round"/g)||[]).length,steps.length);
    assert.equal((panels[1][2].match(/stroke-dasharray="5 3"/g)||[]).length,steps.length-1);
    assert.ok(!panels[0][2].includes('stroke-dasharray='),'reverse paths stay in the reverse panel');
    assert.ok(!panels[1][2].includes('text-anchor="middle"'),'stitch numbers stay in the front panel');
  }
});
