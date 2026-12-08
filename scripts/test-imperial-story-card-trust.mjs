import assert from 'node:assert/strict';
import fs from 'node:fs';

const app=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
const css=fs.readFileSync('public/imperial-homepage-system.css','utf8');
for(const [name,source] of [['source app',app],['served app bundle',served]]){
 const start=source.indexOf('function card(n)');
 const end=source.indexOf('function chapterRow(',start);
 assert.ok(start>=0&&end>start,name+' must define the story-card renderer');
 const card=source.slice(start,end);
 for(const label of ['Original','Public domain','Licensed','Authorized']){
  assert.ok(card.includes(label),name+' must visibly distinguish '+label+' rights');
 }
 assert.ok(card.includes('storyRightsBadge')&&card.includes('storyFormatBadge'),name+' must render rights and format labels');
 assert.ok(card.includes("||'Status unavailable'")&&!card.includes('Rights reviewed'),name+' must not imply rights verification when a public status is missing');
 assert.ok(card.includes('Number.isSafeInteger(id)')&&card.includes('id<1'),name+' must reject unsafe novel IDs before building links');
 assert.ok(card.includes('Number.isFinite(chapterValue)'),name+' must normalize missing or malformed chapter counts');
 assert.ok(card.includes('esc(title)')&&card.includes('esc(rights)')&&card.includes('esc(format)'),name+' must escape public catalog text');
}
assert.ok(css.includes('.homePage .homeStoryGrid .storyRightsBadge'),'Homepage must style the public rights label');
assert.ok(css.includes('.homePage .homeStoryGrid .storyFormatBadge'),'Homepage must style the format label');
console.log('Imperial story-card trust regression passed: rights labels, format labels, safe novel links, normalized chapter counts and escaped catalog text.');
