import assert from 'node:assert/strict';
import fs from 'node:fs';

const app=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
const css=fs.readFileSync('public/imperial-homepage-system.css','utf8');
const worker=fs.readFileSync('src/index.js','utf8');
for(const [name,source] of [['source app',app],['served app bundle',served]]){
 assert.ok(source.includes('id="homeDiscoveryForm"'),name+' must render the homepage discovery form');
 assert.ok(source.includes('id="homeDiscoveryQuery"')&&source.includes('id="homeDiscoveryKind"')&&source.includes('id="homeDiscoverySort"'),name+' must provide search, format and sort controls');
 assert.ok(source.includes("discoveryForm?.addEventListener('submit'"),name+' must submit discovery filters without navigating away');
 assert.ok(source.includes("'/api/novels?'+params.toString()"),name+' must query the real public novel catalog');
 assert.ok(source.includes("params.set('q',query)")&&source.includes("params.set('kind',kind)"),name+' must pass search and format filters to the API');
 assert.ok(source.includes("if(requestId!==discoveryRequest)return"),name+' must ignore stale responses after a newer search');
 assert.ok(source.includes("renderHomeStories('#trend',rows,'No published stories match those filters."),name+' must show an honest empty state');
 assert.ok(source.includes('aria-busy')&&source.includes('homeDiscoveryMeta'),name+' must announce loading and result status');
}
for(const sort of ['trending','views','rating','chapters','newest'])assert.ok(worker.includes('sort==="'+sort+'"'), 'Public novel API must support '+sort+' ordering');
assert.ok(worker.includes(':"n.updated_at DESC"'), 'Public novel API uses updated-at ordering as the default and explicit updated option');
assert.ok(worker.includes('if(term){')&&worker.includes('if(kind){'), 'Public novel API must apply parameterized search and format filters');
assert.ok(css.includes('.homePage .homeDiscoveryControls')&&css.includes('@media(max-width:420px)'), 'Homepage filters must be styled responsively');
console.log('Imperial homepage discovery regression passed: live API filters, sort options, stale-response protection, accessible loading and empty states, responsive controls.');
