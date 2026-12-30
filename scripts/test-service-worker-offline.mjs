import assert from 'node:assert/strict';
import fs from 'node:fs';

const worker=fs.readFileSync('public/sw.js','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const offline=fs.readFileSync('public/offline.html','utf8');
assert.ok(worker.includes(`const CACHE='imperial-novel-v${pkg.version}'`),'Service-worker cache key must remain aligned with the current release version');
assert.match(worker,new RegExp(`const CACHE='imperial-novel-v${pkg.version.replaceAll('.','\\\\.')}'`),'Service-worker cache key must remain aligned with the current release version');
assert.match(worker,/const CORE=\[[^\]]*'\/offline\.html'/s,'Offline fallback page must be precached during service-worker installation');
assert.match(worker,/if\(event\.request\.mode==='navigate'\)return \(await caches\.match\('\/offline\.html'\)\)\|\|Response\.error\(\)/,'Failed document navigations must receive the offline page');
assert.match(worker,/if\(event\.request\.method!=='GET'\|\|new URL\(event\.request\.url\)\.pathname\.startsWith\('\/api\/'\)\)return/,'API requests and non-GET requests must remain outside the offline document fallback');
assert.match(offline,/<meta name="robots" content="noindex,nofollow">/,'Offline fallback must not be indexed');
assert.match(offline,/Your story can wait\. Your progress is safe\./,'Offline fallback must explain the connection state clearly');
assert.match(offline,/location\.reload\(\)/,'Offline fallback must provide a working retry action');
console.log('PASS: service worker precaches the branded offline page and serves it for failed navigations without intercepting API requests.');
