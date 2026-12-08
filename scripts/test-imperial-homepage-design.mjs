import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('public/index.html','utf8');
const sw=fs.readFileSync('public/sw.js','utf8');
const css=fs.readFileSync('public/imperial-homepage-system.css','utf8');
const theme=fs.readFileSync('public/imperial-theme-system.css','utf8');
const app=fs.readFileSync('public/app.js','utf8');

assert.ok(html.includes('/imperial-homepage-system.css'),'Public entry point must load the homepage design system');
assert.ok(sw.includes('/imperial-homepage-system.css'),'Service worker must precache the homepage design system');
for(const selector of ['.homeHeroUpgrade','.homeFormatGrid','.homeFormatCard','.homeStoryGrid','.nextFeatureDeck','.nextFeatureTile','.nextCreatorBand','.nextReaderPromise']){
 assert.ok(app.includes(selector.slice(1)),'Homepage runtime must contain '+selector);
 assert.ok(css.includes(selector),'Homepage design system must style '+selector);
}
for(const token of ['--in-theme-bg','--in-theme-panel','--in-theme-panel-2','--in-theme-text','--in-theme-muted','--in-theme-line','--in-theme-accent','--in-theme-accent-2','--in-theme-accent-soft']){
 assert.ok(theme.includes(token),'Shared six-theme system must define '+token);
 assert.ok(css.includes('var('+token+')'),'Homepage design must consume '+token);
}
assert.ok(css.includes('@media(max-width:980px)'),'Homepage must define tablet layout behavior');
assert.ok(css.includes('@media(max-width:720px)'),'Homepage must define compact mobile layout behavior');
assert.ok(css.includes('@media(max-width:480px)'),'Homepage must define narrow-phone layout behavior');
assert.ok(css.includes('prefers-reduced-motion:reduce'),'Homepage interactions must respect reduced-motion preferences');
assert.ok(!css.includes('readerArticle'),'Homepage layer must not alter reader typography or reading canvas');
console.log('Imperial homepage design-system regression passed: semantic theme tokens, live homepage sections, stylesheet delivery, responsive breakpoints and reduced motion.');
