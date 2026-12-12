import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games, styles} from '../scripts/catalogue.mjs';
import {nights} from '../scripts/nights.mjs';
import {matches, suggestions, exportText, sharedIds} from '../src/assets/logic.mjs';

const ids = games.map(g => g.id);
const byId = id => games.find(g => g.id === id);
const base = {players:0, time:0, age:0, kind:'all', query:'', savedOnly:false, saved:[]};

test('publisher facts are complete, with stable IDs for old bookmarks', () => {
  assert.ok(games.length >= 32);
  assert.equal(new Set(ids).size, games.length);
  for (const g of games) {
    assert.match(g.id, /^[a-z0-9-]+$/);
    assert.ok(styles[g.kind]);
    assert.ok(g.min > 0 && g.min <= g.max && g.time > 0 && g.age >= 5 && g.age <= 14);
    assert.equal(new URL(g.source).protocol, 'https:');
    for (const field of ['play','fit','caveat']) assert.ok(g[field].length >= 25);
  }
  for (const id of ['cascadia','kingdomino','sushi-go','codenames','point-salad','sushi-party','queendomino','cascadito']) assert.ok(ids.includes(id));
});

test('preserve the original eight counts × three durations × four styles as a reference matrix', () => {
  const totals = [0, 0, 0];
  for (let players = 1; players <= 8; players++) {
    for (const time of [15, 30, 45]) {
      for (const kind of Object.keys(styles)) {
        const count = games.filter(g => matches(g, {...base, players, time, kind})).length;
        totals[Math.min(count, 2)]++;
      }
    }
  }
  assert.ok(totals[0] <= 12 && totals[2] >= 68, JSON.stringify(totals));
  assert.equal(games.filter(g => matches(g, {...base, players:8, time:15})).length, 6);
});

test('edition-specific and maximum duration limits apply', () => {
  assert.ok(!matches(byId('cascadia'), {...base, players:5}));
  assert.ok(!matches(byId('cascadia-rolling'), {...base, players:8}));
  assert.ok(!matches(byId('cascadito'), {...base, time:30}));
  assert.ok(matches(byId('codenames'), {...base, players:12}));
  assert.ok(matches(byId('7-wonders-duel'), {...base, players:2}));
  assert.ok(!matches(byId('7-wonders-duel'), {...base, players:3}));
  assert.ok(matches(byId('happy-salmon'), {...base, time:15, players:8, age:6}));
  assert.ok(!matches(byId('happy-salmon'), {...base, age:5}));
  assert.ok(!matches(byId('codenames'), {...base, coop:true}));
  assert.ok(matches(byId('codenames-duet'), {...base, coop:true, query:'  CODENAMES DUET '}));
  assert.ok(matches(byId('times-up'), {...base, query:"time's up!"}));
});

test('empty-state alternatives keep age and head count intact when relaxing one constraint', () => {
  const suggestion = suggestions(games, {...base, kind:'spatial', players:8, time:15});
  assert.equal(suggestion.field,'kind');
  assert.ok(suggestion.count >= 5);
  const coop = suggestions(games, {...base, players:4, time:15, query:'fun facts'});
  assert.equal(coop.value,30);
  assert.equal(suggestions(games, {...base, players:8, time:15, age:5}),null);
});

test('shared lists discard unknown identifiers and never include unrelated data', () => {
  assert.deepEqual(sharedIds('#shortlist=bad,sushi-go,codenames,sushi-go', ids),['sushi-go','codenames']);
  assert.deepEqual(sharedIds('#shortlist=<img>', ids),[]);
  assert.equal(sharedIds('#notes',ids),null);
  assert.match(exportText([{name:'Test',stats:'3 · 15 min',play:'Cards',caveat:'Time',source:'https://a.test'}]), /Test\n3 · 15 min\nCards\nTime\nhttps:\/\/a.test/);
});

test('each guide compares three real games meeting its stated time and player count', () => {
  assert.equal(new Set(nights.map(n => n.slug)).size,nights.length);
  for (const night of nights) {
    assert.equal(new Set(night.picks.map(p => p[0])).size, 3);
    for (const [id, reason, explanation] of night.picks) {
      const game = byId(id);
      assert.ok(matches(game,{...base,players:night.players,time:night.time}));
      assert.ok(reason.length && explanation.length > 65);
      if (night.slug === 'cooperative-games') assert.ok(game.cooperative);
    }
  }
});
