import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const catalog=JSON.parse(await readFile(path.join(root,'data/episodes.json'),'utf8'));
const pii=/(?<![A-Za-z])Lin(?![A-Za-z])|(?<![ァ-ヶ])リン(?![ァ-ヶ])|Hangzhou|杭州|こうしゅう|(?<!\d)2005(?!\d)|(?<!\d)2015(?!\d)|(?<!\d)2020(?!\d)|(?<!\d)2026(?!\d)|twenty years|二十年|tech director|technical director|online finance|payment API|payment service|payment retry|payment callback|支付回调|billing module|billing change|課金|(?<![A-Za-z])N2(?![A-Za-z])|marathon|マラソン|1216|(?<![A-Za-z])(?:ToB|ToG)(?![A-Za-z])|房间号是 502|部屋番号（へやばんごう）は502|(?<![A-Za-z])family(?![A-Za-z])|家族/;
const slugs=new Set(catalog.episodes.map(e=>e.slug));

test('catalog holds 300 English and 300 Japanese publishable episodes',()=>{
  assert.equal(catalog.episodes.length,600);
  assert.equal(catalog.episodes.filter(e=>e.language==='en').length,300);
  assert.equal(catalog.episodes.filter(e=>e.language==='ja').length,300);
});

test('every published episode has a matching audio file, and unpublished ones do not',async()=>{
  const published=catalog.episodes.filter(e=>e.published);
  assert.ok(published.length>=2);
  for(const episode of catalog.episodes){
    const file=path.join(root,'src/assets/audio',episode.slug+'.mp3');
    if(episode.published){
      assert.equal(episode.audio,'/assets/audio/'+episode.slug+'.mp3');
      assert.ok(episode.duration_sec>10, episode.slug+' duration');
      const info=await stat(file);
      assert.ok(info.size>10_000, episode.slug+' file size');
    }else{
      assert.equal(episode.audio,null);
      assert.equal(episode.duration_sec,null);
    }
  }
});

test('the two phase-1 sample episodes remain published with their original audio files',async()=>{
  const bySlug=Object.fromEntries(catalog.episodes.map(e=>[e.slug,e]));
  for(const [slug,expected] of [
    ['en-travel-ask-lunch-recommendation',25.7],
    ['ja-travel-charge-transit-ic-card',29.7]
  ]){
    const episode=bySlug[slug];
    assert.ok(episode && episode.published, slug);
    assert.equal(episode.audio,'/assets/audio/'+slug+'.mp3');
    assert.equal(episode.duration_sec,expected);
    const info=await stat(path.join(root,'src/assets/audio',slug+'.mp3'));
    assert.ok(info.size>10_000);
  }
});

test('publishable records have the required fields and no personal identifiers',()=>{
  const seen=new Set();
  for(const episode of catalog.episodes){
    assert.equal(episode.id,episode.slug);
    assert.match(episode.slug,/^(en|ja)-(workplace|interview|travel|daily)-[a-z0-9-]+$/);
    assert.ok(['en','ja'].includes(episode.language));
    assert.ok(['workplace','interview','travel','daily'].includes(episode.category));
    assert.ok(episode.title_zh);
    assert.ok(episode.title_source);
    assert.ok(episode.scene.length>20);
    assert.ok(episode.script_source.length>40);
    assert.ok(episode.translation_zh.length>20);
    assert.ok(episode.key_phrases.length>=3);
    assert.ok(episode.key_phrases.every(k=>k.phrase && k.meaning_zh && k.alternative));
    assert.ok(episode.counterpart_lines.length>=2&&episode.counterpart_lines.length<=4);
    assert.ok(['A2','B1','B2'].includes(episode.level));
    assert.ok(episode.word_count>10);
    assert.equal(seen.has(episode.slug),false);
    seen.add(episode.slug);
    assert.equal(episode.related_slugs.length,3);
    for(const related of episode.related_slugs){
      assert.notEqual(related,episode.slug);
      assert.ok(slugs.has(related), episode.slug+' related missing '+related);
    }
    assert.ok(!/<ruby|<\/rt>/i.test(episode.script_source));
    const blob=JSON.stringify(episode);
    assert.equal(pii.test(blob),false,'leftover identifier in '+episode.slug+': '+(blob.match(pii)||[]).join(','));
  }
});
