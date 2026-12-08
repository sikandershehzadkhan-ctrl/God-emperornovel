import assert from 'node:assert/strict';
import fs from 'node:fs';

const app=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
const html=fs.readFileSync('public/index.html','utf8');
const sw=fs.readFileSync('public/sw.js','utf8');
const css=fs.readFileSync('public/imperial-theme-system.css','utf8');

assert.equal(app,served,'Editable app source and served runtime must remain identical');
for(const theme of ['light','dark','midnight','sepia','imperial','cosmic']){
 assert.ok(app.includes('<option value="'+theme+'"'), 'Settings must expose '+theme+' as a site theme');
 assert.ok(css.includes('data-imperial-theme="'+theme+'"'), 'Theme stylesheet must define '+theme);
 assert.ok(app.includes("'"+theme+"'"), 'Theme controller must recognize '+theme);
}
assert.ok(app.includes("document.documentElement.dataset.imperialTheme=chosen"),'Selected site theme must be represented separately from legacy light/dark compatibility');
assert.ok(app.includes("document.documentElement.dataset.theme=darkFamily?'dark':'light'"),'Legacy components must retain compatible light/dark theme mapping');
assert.ok(app.includes("applyImperialTheme($('#setSiteTheme').value)"),'Settings must apply the selected theme immediately');
assert.ok(html.includes('/imperial-theme-system.css'),'Public HTML must load the six-theme stylesheet');
assert.ok(sw.includes('/imperial-theme-system.css'),'Service worker must precache the six-theme stylesheet');
assert.ok(css.includes('prefers-reduced-motion:reduce'),'Theme system must preserve reduced-motion preferences');
assert.ok(!css.includes('html[data-imperial-theme] .readerBox'),'Site themes must not override the reader-specific canvas theme');
console.log('Imperial six-theme system regression passed: six site themes, compatibility mapping, live settings, stylesheet delivery and reduced motion.');
