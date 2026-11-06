import {test} from 'node:test';import assert from 'node:assert/strict';import {lightMatch} from '../src/assets/logic.mjs';
test('limited light never returns an unsupported herb',()=>{assert.equal(lightMatch('sun','low'),false);assert.equal(lightMatch('partial','low'),false);});
test('partial shade shortlist excludes sun-demanding herbs',()=>{assert.equal(lightMatch('sun','partial'),false);assert.equal(lightMatch('partial','partial'),true);assert.equal(lightMatch('partial','sun'),true);});
test('all view preserves the complete directory',()=>{assert.ok(lightMatch('sun','all'));assert.ok(lightMatch('partial','all'));});
