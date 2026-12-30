import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
assert.equal(source,served,'Editable app source and served runtime must remain identical');
const match=source.match(/function uniqueLatestStories\(trendingRows,latestRows\)\s*\{[\s\S]*?\}/);
assert.ok(match,'Homepage shelf de-duplication helper must exist');
const uniqueLatestStories=vm.runInNewContext(match[0]+'; uniqueLatestStories');
const shelfRowsMatch=source.match(/function homepageShelfRows\(result,key\)\s*\{[\s\S]*?\}/);
assert.ok(shelfRowsMatch,'Homepage discovery response helper must exist');
const homepageShelfRows=vm.runInNewContext(shelfRowsMatch[0]+'; homepageShelfRows');
assert.deepEqual(Array.from(homepageShelfRows({status:'fulfilled',value:{results:[{id:7}]}},'results'),row=>row.id),[7],'A successful shelf response must retain its own rows');
assert.equal(homepageShelfRows({status:'rejected',reason:new Error('catalog unavailable')},'results'),null,'A failed shelf response must be isolated as unavailable');
assert.equal(homepageShelfRows({status:'fulfilled',value:{authors:[]}},'results'),null,'An invalid response shape must not be mistaken for an empty catalog');
assert.ok(source.includes('Promise.allSettled(['),'Homepage discovery requests must settle independently instead of failing as one Promise.all group');
assert.ok(source.includes("featuredRows===null?unavailable"),'A featured-shelf failure must render its own fallback');
assert.ok(source.includes("newRows===null?unavailable"),'A new-releases failure must render its own fallback');
assert.ok(source.includes("authorRows===null?unavailable"),'A leaderboard failure must render a local author fallback');
assert.ok(source.includes("rows===null?unavailable"),'A leaderboard failure must render a local rankings fallback');
const trending=[{id:1,title:'Trending story'},{id:'2',title:'Second trending'}];
const latest=[{id:1,title:'Duplicate'},{id:3,title:'Fresh update'},{id:'2',title:'Second duplicate'},{id:4,title:'Another update'}];
assert.deepEqual(Array.from(uniqueLatestStories(trending,latest),x=>x.id),[3,4],'Latest shelf must exclude trending IDs while preserving order');
assert.deepEqual(Array.from(uniqueLatestStories([],latest),x=>x.id),[1,3,'2',4],'No trending stories must preserve all latest stories');
assert.deepEqual(Array.from(uniqueLatestStories([{id:1}],[{title:'Missing ID'}]),x=>x.title),['Missing ID'],'Rows without IDs must not be accidentally removed');
assert.ok(source.includes('const distinctLatestRows=uniqueLatestStories(trendRows,latestRows);'),'Homepage must compute a distinct latest shelf');
assert.ok(source.includes("renderHomeStories('#latest',distinctLatestRows"),'Homepage must render the de-duplicated latest shelf');
assert.ok(source.includes('Browse published stories ↗</a>'),"Empty latest shelf must provide a working path to the published catalog");
assert.ok(source.includes('href="/catalog?sort=updated"'),"Empty latest shelf CTA must open the updated catalog view");

const genreStyles=fs.readFileSync('public/homepage-redesign-17.25.css','utf8');
const entry=fs.readFileSync('public/index.html','utf8');
assert.ok(source.includes('id="homeGenreTitle"'),'Homepage must include the genre discovery shelf');
for(const genre of ['Fantasy','Romance','Action','Mystery','Science Fiction','Adventure']){
 assert.ok(source.includes('>'+genre+'</b>'),`Genre discovery must include ${genre}`);
}
assert.ok(source.includes('href="/genres">Browse all genres'),'Genre shelf must link to the full genre directory');
assert.ok(source.includes('href="/leaderboard">Explore the reader leaderboard'),'Genre discovery must expose the existing reader leaderboard');
assert.ok(genreStyles.includes('.homeGenreGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'),'Genre shelf must have a desktop grid layout');
assert.ok(genreStyles.includes('@media(max-width:760px){.homeGenreGrid{grid-template-columns:repeat(2,minmax(0,1fr))}'),'Genre shelf must adapt to tablet/mobile widths');
assert.ok(genreStyles.includes('@media(max-width:420px){.homeGenreGrid{grid-template-columns:1fr}'),'Genre shelf must adapt to narrow phones');
assert.ok(entry.includes('/homepage-redesign-17.25.css'),'Public entry point must load the homepage redesign stylesheet');
const navigationStyles=fs.readFileSync("public/style-17.24.0.css","utf8");
assert.ok(source.includes("document.querySelector('#imperialMenuClose')?.focus()"),"Opening the navigation drawer must move keyboard focus inside it");
assert.ok(source.includes("if(wasOpen)menuButton?.focus()"),"Closing the navigation drawer must restore focus to its trigger");
assert.ok(source.includes("e.key==='Tab'&&menuDrawer"),"The open navigation drawer must keep keyboard focus inside");
assert.ok(source.includes("if(e.key==='Escape')"),"The navigation drawer must close on Escape");
assert.ok(navigationStyles.includes(".mobileNav a{display:flex;flex:1 1 0;min-width:0;min-height:44px"),"Mobile navigation items must have responsive 44px minimum touch targets");
assert.ok(navigationStyles.includes("[dir=\"rtl\"] .menuDrawer{inset:0 0 0 auto;transform:translateX(105%)"),"The navigation drawer must open from the correct side in RTL languages");
assert.ok(navigationStyles.includes("env(safe-area-inset-bottom)"),"Mobile navigation must respect device safe-area insets");


assert.ok(source.includes('id="homeRecommendationTitle"'),'Homepage must include the personalized recommendation shelf');
assert.ok(source.includes("apiWithTimeout('/api/recommendations',{},10000)"),'Signed-in homepage must use the existing recommendations API');
assert.ok(source.includes("apiWithTimeout('/api/me',{},8000)"),'Recommendation shelf must determine authentication before requesting private recommendations');
assert.ok(source.includes('homeRecommendationGuest'),'Signed-out readers must receive sign-in and registration entry points');
assert.ok(source.includes('homeRecommendationEmpty'),'Empty and unavailable recommendation states must be handled');
assert.ok(genreStyles.includes('.homeRecommendationGrid,.homeRecommendationLoading{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'),'Recommendation cards must have a desktop grid');
assert.ok(genreStyles.includes('@media(max-width:440px){.homeRecommendationGrid,.homeRecommendationLoading{grid-template-columns:1fr}'),'Recommendation cards must adapt to narrow phones');

assert.ok(source.includes('id="homeFeaturedTitle"'),'Homepage must include the featured stories shelf');
assert.ok(source.includes("apiWithTimeout('/api/novels?sort=rating&limit=6',{},10000)"),'Featured stories must use the published catalog rating sort');
assert.ok(source.includes('id="homeAuthorsTitle"'),'Homepage must include a popular authors shelf');
assert.ok(source.includes("apiWithTimeout('/api/leaderboard?period=all',{},10000)"),'Popular authors must use the existing public leaderboard API');
assert.ok(source.includes('encodeURIComponent(String(author.author||\'\'))'),'Author catalog filters must encode author names safely');
assert.ok(source.includes('id="homeNewTitle"'),'Homepage must include new arrivals');
assert.ok(source.includes("apiWithTimeout('/api/novels?sort=newest&limit=6',{},10000)"),'New arrivals must use the published catalog newest sort');
assert.ok(source.includes('id="homeRankingsTitle"'),'Homepage must include a top stories ranking preview');
assert.ok(source.includes("rankedRows=homepageShelfRows(leaderResult,'novels')"),'Ranking preview must use the real novel list from the independently settled public leaderboard response');
assert.ok(source.includes("Number.isSafeInteger(Number(novel.id))&&Number(novel.id)>0"),'Ranking links must only use valid numeric novel identifiers');
assert.ok(source.includes("Number(novel.views||0).toLocaleString()"),'Ranking metrics must come from real leaderboard views');
assert.ok(source.includes("Number(novel.unlocks||0).toLocaleString()"),'Ranking preview must expose the actual unlock count used as its primary ranking signal');
assert.ok(source.includes("Choose a period. Rankings use real chapter unlocks, then views and ratings."),'Ranking explanation must disclose the actual ranking order and selectable periods');
assert.ok(source.includes("href=\"/leaderboard\""),'Ranking preview must link to the full leaderboard');
assert.ok(genreStyles.includes(".homeRankingRow{display:grid;grid-template-columns:42px minmax(0,1fr) 78px 78px 18px"),'Ranking preview must use a structured desktop row');
assert.ok(genreStyles.includes("@media(max-width:520px){.homeRankingRow{grid-template-columns:36px minmax(0,1fr) 58px 58px 12px;"),'Ranking preview must fit narrow phone screens');
assert.ok(source.includes('id="homeQuickFilterTitle"'),'Homepage must include quick discovery filters');
for(const filter of ['sort=views','sort=rating','sort=newest','status=ongoing','status=completed','kind=original','kind=fanfiction'])assert.ok(source.includes('/catalog?'+filter),`Quick filters must include ${filter}`);
assert.ok(genreStyles.includes('.homeDiscoveryCards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'),'Discovery story cards must use a desktop grid');
assert.ok(genreStyles.includes('.homeAuthorsGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))'),'Author cards must use a desktop grid');
assert.ok(genreStyles.includes('@media(max-width:440px){.homeDiscoveryCards,.homeAuthorsGrid{grid-template-columns:1fr}'),'Discovery shelves must adapt to narrow phones');


for(const slug of ['fantasy','romance','action','isekai','mystery','science-fiction','adventure']){
 assert.ok(source.includes('href="/catalog?genre='+slug+'"'),`Homepage genre shortcut must use the catalog's slug-based filter: ${slug}`);
}
assert.ok(!source.includes('href="/genres?genre='),'Homepage genre shortcuts must not send unsupported genre query parameters to the genre directory');
const routeRegistry=fs.readFileSync('src/route-registry.mjs','utf8');
const backend=fs.readFileSync('src/index.js','utf8');
const staticRoutes=new Set(Array.from(routeRegistry.matchAll(/"path": "([^"]+)"/g),match=>match[1]));
for(const path of ['/','/catalog','/genres','/library','/history','/leaderboard','/formats','/author','/trend-factory','/community','/tickets','/login','/register','/search']){
 assert.ok(staticRoutes.has(path),`Homepage destination ${path} must exist in the canonical route registry`);
}
assert.ok(routeRegistry.includes('"pattern": "^/format/[^/]+/?$"'),'Homepage format cards must resolve through the registered dynamic format route');
assert.ok(routeRegistry.includes('"pattern": "^/novel/\\\\d+/?$"'),'Novel cards must resolve through the registered dynamic novel route');
assert.ok(routeRegistry.includes('"pattern": "^/read/\\\\d+/\\\\d+/?$"'),'Continue-reading links must resolve through the registered reader route');
assert.ok(backend.includes('if(p==="/api/me")return json({user:u?'),'Homepage account gate must use the existing nullable current-user API');
assert.ok(backend.includes('if(p==="/api/history"&&m==="GET"){const e=need(u);if(e)return e;return json('),'Reading history must be authenticated and return the current user\'s own history');
assert.ok(backend.includes('if(p==="/api/library"&&m==="GET"){const e=need(u);if(e)return e;return json('),'Saved library must be authenticated and return the current user\'s own saved novels');
assert.ok(backend.includes('if(p==="/api/recommendations"&&m==="GET"){const e=need(u);if(e)return e;'),'Personal recommendations must be authenticated');
assert.ok(backend.includes('return json(rows.map(x=>({...toPublicNovel(x),reason:x.reason,score:x.score})))'),'Personal recommendations must return a normalized array when curated rows exist');
assert.ok(backend.includes("return json(fallback.map((x,i)=>({...toPublicNovel(x),reason:'Popular with Imperial readers',score:100-i})))"),'Personal recommendations must return normalized eligible fallback rows when curated picks are empty');
assert.ok(backend.includes('AND n.id NOT IN(SELECT novel_id FROM follows WHERE user_id=?) AND n.id NOT IN(SELECT novel_id FROM history WHERE user_id=?)'),'Curated and fallback recommendations must exclude novels the reader already follows or has in reading history');
assert.ok(backend.includes('.bind(u.id,u.id,u.id).all()).results'),'Curated recommendation exclusions must be scoped to the authenticated reader');


assert.ok(source.includes('data-period="weekly"')&&source.includes('data-period="monthly"')&&source.includes('data-period="all"'),'Homepage ranking preview must offer weekly, monthly and all-time periods');
assert.ok(source.includes('aria-pressed="true"'),'The default all-time ranking period must be exposed to assistive technology');
assert.ok(source.includes("apiWithTimeout('/api/leaderboard?period='+period,{},10000)"),'Changing the ranking period must fetch fresh results from the existing leaderboard API');
assert.ok(source.includes("rankingPeriodButtons.forEach(control=>control.setAttribute('aria-pressed',String(control===button)))"),'Ranking period controls must expose the selected state accessibly');
assert.ok(source.includes("rankings.setAttribute('aria-busy','true')"),'Ranking updates must expose their loading state');
assert.ok(source.includes("renderHomeRankings({status:'rejected',reason:error})"),'A failed period refresh must render a local unavailable state');
assert.ok(source.includes('All-time author activity across published, rights-cleared stories.'),'The author shelf must disclose that its aggregate remains all-time');
const rankingApi=backend.slice(backend.indexOf('if(p==="/api/leaderboard"'),backend.indexOf('if(p==="/api/tier-list"'));
assert.ok(rankingApi.includes("period==='weekly'?7:period==='monthly'?30:0"),'Leaderboard API must map controls to 7-day, 30-day and all-time windows');
assert.ok(rankingApi.includes('unlocked_at>=datetime'),'Time-bounded novel rankings must use actual unlock timestamps');


assert.ok(source.includes("Array.from(document.querySelectorAll('.homeRankPeriod'))"),'All ranking period controls must be selected for coordinated state updates');
assert.ok(source.includes('control.disabled=true'),'Ranking period controls must prevent overlapping requests');
assert.ok(source.includes('control.disabled=false'),'Ranking period controls must be re-enabled after a request');

console.log('Homepage regression passed: shelf de-duplication, genre navigation, responsive breakpoints, and served bundle parity.');
