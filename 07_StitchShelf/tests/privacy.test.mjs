import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const load=page=>readFile(new URL('../src/'+page+'/index.html',import.meta.url),'utf8');

test('privacy explains current status, possible advertising cookies, choices and consent',async()=>{
  const privacy=await load('privacy');
  for(const text of [
    'Last updated: 11 November 2026.',
    'StitchShelf does not currently show ads, but may in the future display third-party advertising, such as Google AdSense.',
    'Third-party vendors, including Google, may use cookies or similar technologies to serve ads based on your prior visits to this and other websites.',
    'You can opt out of personalised advertising via',
    'href="https://adssettings.google.com"',
    'href="https://policies.google.com/technologies/ads"',
    'Where required, a consent notice will be shown before such cookies are used.',
    'StitchShelf currently uses no analytics or session-replay scripts.',
    'You can use StitchShelf without an account.',
  ])assert.ok(privacy.includes(text),text);
  assert.ok(!privacy.includes('target="_blank"'));
});

test('information copy and injected disclosure avoid absolute advertising promises',async()=>{
  for(const page of ['about','privacy','disclosure']){
    const source=await load(page);
    assert.doesNotMatch(source,/no advertising scripts|no advertisements|no advertising, analytics|no accounts or analytics scripts/i);
    if(page!=='privacy'){
      assert.ok(source.includes('StitchShelf does not currently show ads, but may in the future display third-party advertising, such as Google AdSense.'));
      assert.ok(source.includes('href="/privacy/"'));
    }
  }
  const build=await readFile(new URL('../scripts/build.mjs',import.meta.url),'utf8');
  assert.ok(build.includes('There are currently no commissioned links. Ordinary reference links are not paid recommendations.'));
  assert.ok(!build.includes('no commissioned links or paid placements'));
});
