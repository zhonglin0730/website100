import assert from 'node:assert/strict';
import test from 'node:test';
import { FRAMES, planFrame, recommendFrame } from '../src/lib/frame.ts';

const photo = {width:4032, height:3024};
const paper = {width:6, height:4};

test('landscape comparison matches all worked examples in the crop guide',()=>{
  for (const [width,height,x,y,ppi] of [[6,4,0,168,672],[7,5,0,72,576],[10,8,126,0,378]]) {
    const p = planFrame(photo,{width,height},'in','fill')!;
    assert.deepEqual([p.x,p.y,p.ppi], [x,y,ppi]);
    assert.deepEqual(p.output, {width:4032-2*x,height:3024-2*y});
    assert.ok(p.canExport);
  }
});

test('fit keeps all pixels, centers the photo on paper, and uses the image area for density',()=>{
  const fit = planFrame(photo,paper,'in','fit')!;
  assert.deepEqual(fit.output, {width:4536,height:3024});
  assert.ok(Math.abs(fit.marginX-1/3)<1e-8);
  assert.equal(fit.marginY,0);
  assert.equal(fit.loss,0);
  assert.equal(fit.ppi,756);
});

test('crop endpoints conserve all pixels, including odd remainders',()=>{
  const odd = {width:1001,height:1500};
  for (const [width,height] of FRAMES) {
    for (const position of [0,50,100]) {
      const fill = planFrame(odd,{width,height},'in','fill',position)!;
      const metric = planFrame(odd,{width:width*2.54,height:height*2.54},'cm','fill',position)!;
      assert.deepEqual(fill.output,metric.output);
      assert.ok(Math.abs(fill.ppi - metric.ppi) < 1e-7);
      assert.equal(fill.x,Math.round((odd.width-fill.kept.width)*position/100));
      assert.equal(fill.y,Math.round((odd.height-fill.kept.height)*position/100));
      assert.ok(fill.x+fill.kept.width<=odd.width && fill.y+fill.kept.height<=odd.height);
    }
  }
});

test('export limits apply after padding, without suppressing the preview',()=>{
  assert.equal(planFrame(photo,{width:1,height:120},'in','fit')?.canExport,false);
  assert.equal(planFrame({width:8000,height:4000},{width:1,height:1},'in','fit')?.canExport,false);
  assert.equal(planFrame({width:1,height:16000},paper,'in','fill'),null);
});

test('a matching ratio retains everything for both treatments',()=>{
  for (const mode of ['fill','fit'] as const) {
    const p=planFrame({width:2048,height:2560},{width:8,height:10},'in',mode)!;
    assert.deepEqual([p.ppi,p.loss,p.dx,p.dy],[256,0,0,0]);
  }
});

test('frame suggestions prioritize minimal crop, break ties by area and respect 300 PPI',()=>{
  const p = {width:2400,height:3000};
  const small = planFrame(p,{width:4,height:5},'in','fill');
  const large = planFrame(p,{width:8,height:10},'in','fill');
  const cut = planFrame(p,{width:5,height:7},'in','fill');
  const soft = planFrame(p,{width:16,height:20},'in','fill');
  assert.equal(recommendFrame([small,cut,soft]),small);
  assert.equal(recommendFrame([small,large,cut,soft]),large);
  assert.equal(recommendFrame([null,soft]),undefined);
});
