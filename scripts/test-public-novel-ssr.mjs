import assert from 'node:assert/strict';
import { renderPublicNovelPage } from '../src/public-novel-page.mjs';

const html = renderPublicNovelPage({
  id: 42, title: 'A <script>alert(1)</script> Story', author: 'Writer & Co.',
  description: 'A story with <unsafe> markup.', cover_url: 'javascript:alert(1)',
  status: 'ongoing', kind: 'original', language: 'English'
}, [
  { chapter_number: 1, title: 'The Beginning', is_locked: 0 },
  { chapter_number: 2, title: 'The Gate', is_locked: 1 }
]);

assert.match(html, /<h1>A &lt;script&gt;alert\(1\)&lt;\/script&gt; Story<\/h1>/);
assert.match(html, /Writer &amp; Co\./);
assert.match(html, /A story with &lt;unsafe&gt; markup\./);
assert.doesNotMatch(html, /javascript:alert/);
assert.match(html, /href="\/read\/42\/1"/);
assert.match(html, /href="\/read\/42\/2"/);
assert.match(html, /Locked/);
assert.match(html, /2 published chapters/);
assert.equal(renderPublicNovelPage(null, []), '');
assert.match(renderPublicNovelPage({ id: 7, title: 'Empty' }, []), /No chapters have been published yet/);
console.log('Public novel server-rendering tests passed.');