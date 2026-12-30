import assert from 'node:assert/strict';
import { renderPublicCatalogPage } from '../src/public-novel-page.mjs';

const html = renderPublicCatalogPage({
  total: 26, page: 2, total_pages: 2,
  filters: { q: '<script>', genre: 'fantasy', status: 'ongoing', sort: 'rating' },
  genres: [{ slug: 'fantasy', name: 'Fantasy & Magic' }],
  results: [{ id: 12, title: 'A <script>alert(1)</script> Tale', author: 'A & B',
    description: 'A <b>dangerous</b> synopsis', cover_url: 'javascript:alert(1)',
    status: 'ongoing', chapter_count: 9, rating: 8.5 }]
});

assert.match(html, /Discover your next world/);
assert.match(html, /26 published stories/);
assert.match(html, /A &lt;script&gt;alert\(1\)&lt;\/script&gt; Tale/);
assert.match(html, /A &amp; B/);
assert.match(html, /A &lt;b&gt;dangerous&lt;\/b&gt; synopsis/);
assert.doesNotMatch(html, /javascript:alert/);
assert.match(html, /href="\/novel\/12"/);
assert.match(html, /9 chapters/);
assert.match(html, /Rating 8.5/);
assert.match(html, /value="fantasy" selected/);
assert.match(html, /href="\/catalog\?q=%3Cscript%3E&amp;genre=fantasy&amp;status=ongoing&amp;sort=rating"/);
assert.match(renderPublicCatalogPage({ results: [], total: 0, page: 1, total_pages: 1 }), /No published stories match these filters/);
assert.match(renderPublicCatalogPage({ results: [], total: 0, page: 1, total_pages: 1 }), /0 published stories/);
console.log('Public catalogue server-rendering tests passed.');