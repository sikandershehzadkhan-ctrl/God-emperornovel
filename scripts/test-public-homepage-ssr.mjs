import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderPublicHomepagePage } from '../src/public-novel-page.mjs';

const html = renderPublicHomepagePage({
  recentlyUpdated: [{ id: 7, title: 'A <script>alert(1)</script> Empire', author: 'A & B',
    description: 'A <b>real</b> synopsis', cover_url: 'javascript:alert(1)', chapter_count: 4,
    status: 'ongoing', rating: 8.5 }],
  popular: [{ id: 8, title: 'The Popular Tale', author: 'Reader One', chapter_count: 12, views: 900 }],
  topRated: []
});
assert.match(html, /data-public-home-server-rendered="true"/);
assert.match(html, /Enter a world worth remembering/);
assert.match(html, /Recently updated/);
assert.match(html, /Popular stories/);
assert.match(html, /Top rated/);
assert.match(html, /A &lt;script&gt;alert\(1\)&lt;\/script&gt; Empire/);
assert.match(html, /A &amp; B/);
assert.match(html, /A &lt;b&gt;real&lt;\/b&gt; synopsis/);
assert.doesNotMatch(html, /javascript:alert/);
assert.match(html, /href="\/novel\/7"/);
assert.match(html, /href="\/novel\/8"/);
assert.match(html, /4 chapters/);
assert.match(html, /Rating 8.5/);
assert.match(html, /No eligible published stories in this shelf yet/);
assert.match(html, /action="\/catalog"/);
const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
assert.match(app, /if\(!root\.querySelector\('\[data-public-home-server-rendered\]'\)\)root\.innerHTML=/,
  'client boot must not replace server-rendered homepage with the loading fallback');
assert.match(app, /if\(root\.querySelector\('\[data-public-home-server-rendered\]'\)\)return;/,
  'homepage hydration must preserve server-rendered discovery markup');
console.log('Public homepage server-rendering and hydration tests passed.');
