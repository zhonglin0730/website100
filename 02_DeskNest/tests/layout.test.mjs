import {test} from 'node:test';import assert from 'node:assert/strict';import {parseWidth,fits} from '../src/assets/logic.mjs';
test('width accepts the measurement boundaries and rejects empty or nonfinite input',()=>{assert.equal(parseWidth('60'),60);assert.equal(parseWidth('300'),300);for(const v of ['', 'abc','59','301','Infinity'])assert.equal(parseWidth(v),null);});
test('a desk plan is included at its actual minimum, not below it',()=>{assert.equal(fits(119,120),false);assert.equal(fits(120,120),true);assert.equal(fits(160,120),true);});
