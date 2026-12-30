const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

function safeCover(value) {
  const url = String(value ?? '').trim();
  if (!url) return '';
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try { const parsed = new URL(url); return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : ''; }
  catch { return ''; }
}

export function renderPublicNovelPage(novel, chapters = [], origin = '') {
  if (!novel || !Number.isSafeInteger(Number(novel.id))) return '';
  const id = Number(novel.id);
  const title = escapeHtml(novel.title || 'Untitled novel');
  const author = escapeHtml(novel.author || 'Unknown author');
  const description = escapeHtml(novel.description || 'Discover this story on Imperial Novel.');
  const cover = safeCover(novel.cover_url);
  const chapterRows = Array.isArray(chapters) ? chapters : [];
  const chapterLinks = chapterRows.map((chapter) => {
    const number = Number(chapter.chapter_number);
    if (!Number.isSafeInteger(number) || number < 1) return '';
    const chapterTitle = escapeHtml(chapter.title || `Chapter ${number}`);
    const locked = Number(chapter.is_locked) === 1;
    const state = locked ? '<span class="publicNovelChapterState">Locked</span>' : '<span class="publicNovelChapterState">Free to read</span>';
    return `<li><a href="/read/${id}/${number}"><span>Chapter ${number}: ${chapterTitle}</span>${state}</a></li>`;
  }).filter(Boolean).join('');
  const coverMarkup = cover ? `<img src="${escapeHtml(cover)}" alt="${title} cover" width="220" height="300" loading="eager">` : '';
  const count = chapterRows.filter((chapter) => Number.isSafeInteger(Number(chapter.chapter_number)) && Number(chapter.chapter_number) > 0).length;
  const status = escapeHtml(novel.status || 'ongoing');
  const kind = escapeHtml(novel.kind || 'novel');
  const language = escapeHtml(novel.language || '');
  const base = String(origin || '').replace(/\/$/, '');
  return `<article class="publicNovelServerRendered" data-public-novel-id="${id}">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/catalog">Discover novels</a> / <span>${title}</span></nav>
    <header class="publicNovelHeader">${coverMarkup}<div><p>${kind} · ${status}${language ? ` · ${language}` : ''}</p>
      <h1>${title}</h1><p>by <span>${author}</span></p><p>${description}</p>
      <p>${count} published chapter${count === 1 ? '' : 's'}</p>
      ${count ? `<p><a href="/read/${id}/${Number(chapterRows.find((chapter) => Number(chapter.chapter_number) > 0)?.chapter_number || 1)}">Start reading</a></p>` : '<p>Chapters are coming soon.</p>'}
    </div></header>
    <section aria-labelledby="publicNovelChaptersHeading"><h2 id="publicNovelChaptersHeading">Chapters</h2>
      ${chapterLinks ? `<ol>${chapterLinks}</ol>` : '<p>No chapters have been published yet.</p>'}
    </section>
    <footer><a href="/catalog">Explore more stories</a></footer>
    ${base ? `<link rel="canonical" href="${escapeHtml(base)}/novel/${id}">` : ''}
  </article>`;
}