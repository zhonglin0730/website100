import {test} from 'node:test';import assert from 'node:assert/strict';import {exposure} from '../src/assets/logic.mjs';
test('one shutter stop doubles brightness',()=>{assert.equal(exposure(4,.008,100).stops,0);assert.equal(exposure(4,.016,100).stops,1);});
test('opening from f4 to f2 adds two stops, not one',()=>assert.equal(exposure(2,.008,100).stops,2));
test('half the shutter duration and double ISO preserve the model',()=>assert.equal(exposure(4,.004,200).multiplier,1));
test('smaller aperture reduces the modelled exposure',()=>assert.equal(exposure(8,.008,100).stops,-2));
