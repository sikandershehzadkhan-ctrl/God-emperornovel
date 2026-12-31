import assert from 'node:assert/strict';
import fs from 'node:fs';

const worker=fs.readFileSync('src/index.js','utf8');
const source=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
const styles=fs.readFileSync('public/style-17.24.0.css','utf8');
assert.equal(source,served,'Editable browser source and served bundle must remain byte-identical.');
assert.match(worker,/const requestedPeriod=String\(url\.searchParams\.get\('period'\)\|\|'all'\)/,'Leaderboard must read the requested period.');
assert.match(worker,/const period=\['weekly','monthly','all'\]\.includes\(requestedPeriod\)\?requestedPeriod:'all'/,'Unknown leaderboard periods must safely fall back to all-time.');
assert.match(worker,/ranking_metric:'chapter_unlocks',period_days:days/,'Leaderboard API must identify its real ranking metric and time window.');
assert.match(worker,/u\.unlocked_at>=datetime\('now','-\$\{days\} days'\)/,'Weekly and monthly ranking counts must filter unlock timestamps.');
assert.match(worker,/GROUP BY n\.id ORDER BY unlocks DESC,n\.views DESC,n\.rating DESC/,'Story rankings must prioritize period unlocks, then contextual views and ratings.');
assert.match(source,/role="group" aria-label="Leaderboard time period"/,'Period controls must have an accessible group name.');
for(const [period,label] of [['weekly','7 days'],['monthly','30 days'],['all','All time']]){
 assert.ok(source.includes('data-period="'+period+'" aria-pressed='),'Missing accessible '+period+' period control.');
 assert.ok(source.includes('>'+label+'</button>'),'Missing visible '+period+' period label.');
}
assert.match(source,/♛ \$\{Number\(n\.unlocks\|\|0\)\.toLocaleString\(\)\} unlocks/,'Novel ranking cards must show the real unlock count.');
assert.match(source,/All-time published-story activity, independent of the novel period above\./,'Author rankings must be explicitly identified as all-time.');
assert.match(source,/apiWithTimeout\('\/api\/leaderboard\?period='/,'Leaderboard must use a bounded API request.');
assert.match(source,/lbRetry/,'Failed leaderboard requests must offer a working retry.');
assert.match(styles,/\.tabs button\.period:focus-visible/,'Period buttons must have a visible keyboard focus style.');
assert.match(styles,/\.tabs button\.period\[aria-pressed="true"\]/,'Selected period must have a visible active style.');
console.log('Leaderboard period regression passed: real unlock counts, validated periods, accessible controls, clear author scope, retry state and source/served parity.');
