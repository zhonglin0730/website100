import assert from 'node:assert/strict';
export function checkScripts(html,label='page'){
  for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
    const type=script[1].match(/(?:^|\s)type\s*=\s*["']([^"']*)["']/i)?.[1];
    const external=/(?:^|\s)src\s*=/i.test(script[1]);
    if(type==='application/ld+json'){
      assert.ok(!external,'JSON-LD must be embedded data: '+label);
      JSON.parse(script[2]);
    }else{
      assert.ok(external,'Executable inline script: '+label);
      assert.equal(script[2].trim(),'','Inline content in external script: '+label);
    }
  }
  assert.ok(!/\son[a-z]+\s*=/i.test(html),'Inline event handler: '+label);
}
