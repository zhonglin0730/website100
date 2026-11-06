import {test} from 'node:test';import assert from 'node:assert/strict';import {matches} from '../src/assets/logic.mjs';
const game={id:'sample',name:'A Sample Game',min:2,max:4,time:30,kind:'cards'},base={players:0,time:0,kind:'all',query:'',savedOnly:false,saved:[]};
test('player and time bounds are inclusive',()=>{assert.ok(matches(game,{...base,players:4,time:30}));assert.equal(matches(game,{...base,players:5}),false);assert.equal(matches(game,{...base,time:15}),false);});
test('search, category and saved filters combine',()=>{assert.ok(matches(game,{...base,query:' SAMPLE ',kind:'cards',savedOnly:true,saved:['sample']}));assert.equal(matches(game,{...base,savedOnly:true}),false);assert.equal(matches(game,{...base,kind:'party'}),false);});
