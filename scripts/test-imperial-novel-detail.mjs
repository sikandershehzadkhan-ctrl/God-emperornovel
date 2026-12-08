import assert from 'node:assert/strict';
import fs from 'node:fs';

const sources=[
 ['source app',fs.readFileSync('public/app.js','utf8')],
 ['served app bundle',fs.readFileSync('public/app-17.24.0.js','utf8')]
];
const worker=fs.readFileSync('src/index.js','utf8');
const css=fs.readFileSync('public/imperial-homepage-system.css','utf8');
for(const [name,source] of sources){
 const start=source.indexOf('async function novel(){');
 const end=source.indexOf('\nasync function loadCommunity',start);
 assert.ok(start>=0&&end>start,name+' must contain the novel detail route');
 const detail=source.slice(start,end);
 assert.ok(detail.includes("if(!/^\\d+$/.test(id)"),name+' must reject malformed story IDs');
 assert.ok(detail.includes("api('/api/novels/'+id)"),name+' must load the real story API');
 assert.ok(detail.includes('Array.isArray(n.chapters)'),name+' must safely normalize chapter data');
 assert.ok(detail.includes("rights_status"),name+' must display rights status');
 assert.ok(detail.includes('Rights status unavailable'),name+' must not invent a rights approval label');
 assert.ok(detail.includes('Publication & rights'),name+' must explain publication eligibility');
 assert.ok(detail.includes('n.language'),name+' must display language metadata');
 assert.ok(detail.includes('No published chapters are available yet.'),name+' must handle stories without chapters');
 assert.ok(detail.includes('Browse all'),name+' must expose the complete chapter archive when needed');
 assert.ok(detail.includes('await loadCommunity(id)'),name+' must retain real reader community integrations');
 assert.ok(detail.includes('Story unavailable'),name+' must show a recoverable API error state');
 assert.ok(detail.includes('esc('),name+' must escape untrusted story metadata with the shared HTML escaper');
}
assert.ok(worker.includes("n.publication_status='published' AND n.rights_status IN ('original','public_domain','licensed','authorized')"),'Story detail API must enforce published and rights-eligible work');
assert.ok(worker.includes("SELECT id,chapter_number,title,is_locked,ticket_cost FROM chapters WHERE novel_id=? AND publication_status='published'"),'Story detail API must expose only published chapter metadata');
assert.ok(css.includes('.novelDetailPage .novelDetailRightsNote')&&css.includes('@media(max-width:480px)'), 'Novel detail rights disclosure must be responsive');
console.log('Imperial novel detail regression passed: route validation, API-backed metadata, rights transparency, chapter empty/long states, community integration and mobile styling.');
