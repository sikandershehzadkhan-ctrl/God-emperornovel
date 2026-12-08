import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
for(const [name,code] of [['source',source],['served bundle',served]]){
  assert.match(code,/id="readerDirectionSelect"/,name+' exposes chapter direction control');
  assert.match(code,/imperial_reader_direction:/,name+' persists direction per novel');
  assert.match(code,/content\.dir=direction===\'auto\'/,name+' applies explicit or automatic direction');
  assert.match(code,/progressSyncTimer=setTimeout\(syncReadingHistory,1400\)/,name+' debounces authenticated reading progress sync');
  assert.match(code,/addEventListener\('pagehide',syncReadingHistory\)/,name+' flushes progress when leaving the page');
  assert.match(code,/visibilityState==='hidden'\)syncReadingHistory\(\)/,name+' flushes progress when the tab is backgrounded');
  assert.match(code,/keepalive:true/,name+' allows the final history request to survive page navigation');
  assert.match(code,/localStorage\.setItem\('readerProgressChapter:'/ ,name+' retains local chapter progress');
}
assert.equal(source,served,'source and versioned served bundle must remain identical');
console.log('Imperial reader direction and progress-sync regression passed.');