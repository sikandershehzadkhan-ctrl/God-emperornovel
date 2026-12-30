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
  </article>`;
}

function catalogQuery(filters = {}, page = 1) {
  const params = new URLSearchParams();
  for (const key of ['q', 'genre', 'status', 'kind', 'language', 'min_rating', 'sort']) {
    const value = String(filters[key] ?? '').trim();
    if (value) params.set(key, value);
  }
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/catalog?${query}` : '/catalog';
}

export function renderPublicCatalogPage({ results = [], total = 0, page = 1, total_pages = 1, filters = {}, genres = [] } = {}) {
  const rows = Array.isArray(results) ? results : [];
  const genreRows = Array.isArray(genres) ? genres : [];
  const selected = (key, value) => String(filters[key] ?? '') === String(value) ? ' selected' : '';
  const genreOptions = genreRows.map((genre) => {
    const slug = escapeHtml(genre.slug);
    const name = escapeHtml(genre.name);
    return `<option value="${slug}"${selected('genre', genre.slug)}>${name}</option>`;
  }).join('');
  const cards = rows.map((novel) => {
    const id = Number(novel.id);
    if (!Number.isSafeInteger(id) || id < 1) return '';
    const title = escapeHtml(novel.title || 'Untitled novel');
    const author = escapeHtml(novel.author || 'Unknown author');
    const synopsis = escapeHtml(novel.description || 'Open this story to discover more.');
    const cover = safeCover(novel.cover_url);
    const status = escapeHtml(novel.status || 'ongoing');
    const chapterCount = Number(novel.chapter_count);
    const rating = Number(novel.rating);
    const coverMarkup = cover
      ? `<img src="${escapeHtml(cover)}" alt="${title} cover" width="112" height="152" loading="lazy">`
      : '<span class="publicCatalogCoverFallback" aria-hidden="true">IN</span>';
    const chapterLabel = Number.isSafeInteger(chapterCount) && chapterCount >= 0
      ? `<span>${chapterCount} chapters</span>` : '';
    const ratingLabel = Number.isFinite(rating) && rating > 0
      ? `<span>Rating ${escapeHtml(rating)}</span>` : '';
    return `<article class="publicCatalogCard">
      <a class="publicCatalogCover" href="/novel/${id}" aria-label="Open ${title}">${coverMarkup}</a>
      <div class="publicCatalogCardBody"><h2><a href="/novel/${id}">${title}</a></h2>
      <p class="publicCatalogAuthor">by ${author}</p><p>${synopsis}</p>
      <p class="publicCatalogMeta"><span>${status}</span>${chapterLabel}${ratingLabel}</p></div>
    </article>`;
  }).filter(Boolean).join('');
  const pageNumber = Number(page);
  const pages = Number(total_pages);
  const previous = pageNumber > 1 ? `<a rel="prev" href="${escapeHtml(catalogQuery(filters, pageNumber - 1))}">Previous</a>` : '';
  const next = pageNumber < pages ? `<a rel="next" href="${escapeHtml(catalogQuery(filters, pageNumber + 1))}">Next</a>` : '';
  const count = Number(total);
  const summary = Number.isFinite(count) ? `${count} published stories` : 'Published stories';
  return `<section class="publicCatalogServerRendered" aria-labelledby="publicCatalogHeading">
    <header class="publicCatalogIntro"><p>IMPERIAL NOVEL · DISCOVERY</p><h1 id="publicCatalogHeading">Discover your next world</h1>
      <p>Explore published stories from Imperial Novel's catalogue.</p><p class="publicCatalogCount">${summary}</p></header>
    <form class="publicCatalogFilters" action="/catalog" method="get">
      <label>Search stories<input type="search" name="q" value="${escapeHtml(filters.q || '')}" maxlength="120" placeholder="Title, author or keyword"></label>
      <label>Genre<select name="genre"><option value="">All genres</option>${genreOptions}</select></label>
      <label>Status<select name="status"><option value="">Any status</option><option value="ongoing"${selected('status', 'ongoing')}>Ongoing</option><option value="completed"${selected('status', 'completed')}>Completed</option></select></label>
      <label>Sort by<select name="sort">
        <option value="updated"${selected('sort', 'updated')}>Recently updated</option>
        <option value="newest"${selected('sort', 'newest')}>Newest</option>
        <option value="views"${selected('sort', 'views')}>Most viewed</option>
        <option value="rating"${selected('sort', 'rating')}>Top rated</option>
        <option value="chapters"${selected('sort', 'chapters')}>Most chapters</option>
        <option value="trending"${selected('sort', 'trending')}>Trending</option>
      </select></label>
      <button type="submit">Apply filters</button>
    </form>
    <div class="publicCatalogResults" aria-live="polite">${cards || '<p class="publicCatalogEmpty">No published stories match these filters yet. Try a different search.</p>'}</div>
    <nav class="publicCatalogPagination" aria-label="Catalogue pages">${previous}<span>Page ${escapeHtml(pageNumber)} of ${escapeHtml(Math.max(1, pages))}</span>${next}</nav>
    <footer><a href="/genres">Browse all genres</a> · <a href="/search">Advanced search</a></footer>
  </section>`;
}
