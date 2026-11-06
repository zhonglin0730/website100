import {test} from 'node:test';import assert from 'node:assert/strict';import {templates,makeSheet,pageDimensions,titleLines} from '../src/assets/logic.mjs';
test('all six exports have the chosen physical paper dimensions',()=>{for(const template of templates){assert.match(makeSheet(template,'My plan','a4'),/width="210mm" height="297mm"/);assert.match(makeSheet(template,'My plan','letter'),/width="8.5in" height="11in"/);}});
test('user titles are XML text, never executable SVG markup',()=>{const svg=makeSheet('weekly','<script>alert("x")</script>&','a4');assert.ok(!svg.includes('<script>'));assert.ok(svg.includes('&lt;script&gt;'));assert.ok(svg.includes('&amp;'));});
test('long titles stay within three printable lines without losing text',()=>{
  for(const title of ['W'.repeat(64),Array(4).fill('W'.repeat(15)).join(' '),'A quiet place for ordinary days and thoughtful little plans']){
    const lines=titleLines(title);assert.ok(lines.length<=3);assert.ok(lines.every(x=>x.length<=24));
    assert.equal(lines.join('').replaceAll(' ',''),title.replaceAll(' ',''));
  }
  assert.ok(pageDimensions('a4').height>pageDimensions('letter').height);
});
