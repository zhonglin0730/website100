import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const load = (page: string) => readFile(new URL(`../src/pages/${page}.astro`, import.meta.url), 'utf8');

test('privacy explains current status, possible advertising cookies, choices and consent', async () => {
  const privacy = await load('privacy');
  for (const text of [
    'Last updated: 11 November 2026.',
    'PrintReady does not currently show ads, but may in the future display third-party advertising, such as Google AdSense.',
    'Third-party vendors, including Google, may use cookies or similar technologies to serve ads based on your prior visits to this and other websites.',
    'You can opt out of personalised advertising via',
    'href="https://adssettings.google.com"',
    'href="https://policies.google.com/technologies/ads"',
    'Where required, a consent notice will be shown before such cookies are used.',
    'PrintReady currently uses no analytics or session-replay scripts.',
    'It does not send the file, filename, pixel data or print settings to a server.',
    'There is no account or saved file history.',
  ]) assert.ok(privacy.includes(text), text);
  assert.ok(!privacy.includes('target="_blank"'));
});

test('about, disclosure and the image FAQ retain truthful scoped privacy copy', async () => {
  for (const page of ['about', 'privacy', 'disclosure', 'tools/print-size']) {
    const source = await load(page);
    assert.doesNotMatch(source, /no advertising scripts|no account, cookies|analytics scripts or advertising scripts|no active affiliate links or advertisements|account, tracking script/i);
    if (page === 'about' || page === 'disclosure') {
      assert.ok(source.includes('PrintReady does not currently show ads, but may in the future display third-party advertising, such as Google AdSense.'));
      assert.ok(source.includes('href="/privacy/"'));
    }
  }
  const about = await load('about');
  assert.ok(about.includes('Your image is processed locally in your browser and is never uploaded.'));
  assert.ok(about.includes('PrintReady currently uses no analytics scripts.'));
  assert.ok((await load('tools/print-size')).includes('Your image is never uploaded. There is no account or saved file history.'));
});
