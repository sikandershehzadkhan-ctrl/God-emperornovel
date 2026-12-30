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
  const hiddenFilters = ['tag', 'kind', 'language', 'author', 'min_rating'].map((key) => { const value = String(filters[key] ?? '').trim(); return value ? '<input type="hidden" name="' + key + '" value="' + escapeHtml(value) + '">' : ''; }).join('');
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
  return `<style>.publicCatalogServerRendered{max-width:1120px;margin:0 auto;padding:clamp(20px,4vw,48px);color:var(--text,#e8edef)}.publicCatalogIntro{margin-bottom:24px}.publicCatalogIntro>p:first-child{letter-spacing:.16em;font-size:.75rem;color:#b78ae2;font-weight:700}.publicCatalogIntro h1{font-size:clamp(2rem,5vw,3.4rem);line-height:1.08;margin:.35em 0}.publicCatalogCount,.publicCatalogMeta{color:var(--muted,#aab5bd)}.publicCatalogFilters{display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:12px;align-items:end;padding:16px;margin:20px 0 28px;border:1px solid rgba(183,138,226,.2);border-radius:16px;background:rgba(127,127,127,.06)}.publicCatalogFilters label{display:grid;gap:6px;font-size:.85rem}.publicCatalogFilters input,.publicCatalogFilters select{min-width:0;width:100%;padding:12px;border:1px solid rgba(150,160,180,.35);border-radius:10px;background:var(--surface,#151f24);color:inherit}.publicCatalogFilters button{padding:12px 18px;border:0;border-radius:10px;background:#6a0dad;color:white;font-weight:700}.publicCatalogResults{display:grid;gap:14px}.publicCatalogCard{display:grid;grid-template-columns:112px minmax(0,1fr);gap:18px;padding:14px;border:1px solid rgba(150,160,180,.2);border-radius:16px;background:rgba(127,127,127,.045)}.publicCatalogCover img,.publicCatalogCoverFallback{display:grid;width:112px;height:152px;object-fit:cover;border-radius:10px;background:#171324;color:#d6c0f1;place-items:center}.publicCatalogCard h2{margin:0 0 5px;font-size:1.15rem}.publicCatalogCard a{color:inherit;text-decoration:none}.publicCatalogCard a:hover{text-decoration:underline}.publicCatalogCard p{margin:6px 0;line-height:1.55}.publicCatalogAuthor,.publicCatalogMeta{font-size:.88rem}.publicCatalogMeta{display:flex;flex-wrap:wrap;gap:14px}.publicCatalogEmpty{padding:28px;border:1px dashed rgba(150,160,180,.4);border-radius:14px}.publicCatalogPagination{display:flex;justify-content:center;align-items:center;gap:22px;padding:26px 0}.publicCatalogPagination a,.publicCatalogServerRendered footer a{color:#c7a5f0}.publicCatalogServerRendered footer{text-align:center;padding:12px}.publicCatalogServerRendered a:focus-visible,.publicCatalogServerRendered button:focus-visible,.publicCatalogServerRendered input:focus-visible,.publicCatalogServerRendered select:focus-visible{outline:3px solid #9c7bff;outline-offset:3px}@media(max-width:760px){.publicCatalogFilters{grid-template-columns:1fr 1fr}.publicCatalogFilters label:first-child{grid-column:1/-1}.publicCatalogFilters button{grid-column:1/-1}.publicCatalogCard{gap:12px;padding:10px}.publicCatalogCover img,.publicCatalogCoverFallback{width:88px;height:124px}.publicCatalogCard{grid-template-columns:88px minmax(0,1fr)}}@media(prefers-reduced-motion:no-preference){.publicCatalogCard{transition:border-color .18s ease,transform .18s ease}.publicCatalogCard:hover{transform:translateY(-2px);border-color:rgba(183,138,226,.55)}}</style><section class="publicCatalogServerRendered" aria-labelledby="publicCatalogHeading">
    <header class="publicCatalogIntro"><p>IMPERIAL NOVEL · DISCOVERY</p><h1 id="publicCatalogHeading">Discover your next world</h1>
      <p>Explore published stories from Imperial Novel's catalogue.</p><p class="publicCatalogCount">${summary}</p></header>
    <form class="publicCatalogFilters" action="/catalog" method="get">${hiddenFilters}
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

export function renderPublicHomepagePage({ recentlyUpdated = [], popular = [], topRated = [] } = {}) {
  const shelf = (heading, rows, id) => {
    const cards = (Array.isArray(rows) ? rows : []).map((novel) => {
      const novelId = Number(novel.id);
      if (!Number.isSafeInteger(novelId) || novelId < 1) return '';
      const title = escapeHtml(novel.title || 'Untitled novel');
      const author = escapeHtml(novel.author || 'Unknown author');
      const cover = safeCover(novel.cover_url);
      const chapters = Number(novel.chapter_count);
      const rating = Number(novel.rating);
      const coverMarkup = cover ? '<img src="' + escapeHtml(cover) + '" alt="' + title + ' cover" width="112" height="152" loading="lazy">' : '<span class="imperialHomeCoverFallback" aria-hidden="true">IN</span>';
      const chapterLabel = Number.isSafeInteger(chapters) && chapters >= 0 ? '<span>' + chapters + ' chapters</span>' : '';
      const ratingLabel = Number.isFinite(rating) && rating > 0 ? '<span>Rating ' + escapeHtml(rating) + '</span>' : '';
      return '<article class="imperialHomeCard"><a class="imperialHomeCover" href="/novel/' + novelId + '" aria-label="Open ' + title + '">' + coverMarkup + '</a><div><h3><a href="/novel/' + novelId + '">' + title + '</a></h3><p class="imperialHomeAuthor">by ' + author + '</p><p>' + escapeHtml(novel.description || 'Open this story to discover its world.') + '</p><p class="imperialHomeMeta">' + escapeHtml(novel.status || 'ongoing') + (chapterLabel ? ' · ' + chapterLabel : '') + (ratingLabel ? ' · ' + ratingLabel : '') + '</p></div></article>';
    }).filter(Boolean).join('');
    return '<section class="imperialHomeShelf" aria-labelledby="' + id + '"><div class="imperialHomeShelfHeading"><h2 id="' + id + '">' + heading + '</h2><a href="/catalog">Explore library</a></div>' + (cards ? '<div class="imperialHomeGrid">' + cards + '</div>' : '<p class="imperialHomeEmpty">No eligible published stories in this shelf yet.</p>') + '</section>';
  };
  const style = '<style>.imperialHome{max-width:1180px;margin:0 auto;padding:clamp(20px,4vw,52px);color:var(--text,#e8edef)}.imperialHomeHero{padding:clamp(26px,6vw,68px);border:1px solid rgba(183,138,226,.22);border-radius:24px;background:radial-gradient(ellipse at 82% 0%,rgba(106,13,173,.2),transparent 52%),linear-gradient(135deg,rgba(15,82,186,.12),rgba(5,7,12,.12))}.imperialHomeEyebrow{letter-spacing:.18em;font-size:.75rem;font-weight:750;color:#c08aff}.imperialHomeHero h1{font-size:clamp(2.4rem,7vw,5rem);line-height:1.02;max-width:760px;margin:.25em 0}.imperialHomeHero p{max-width:650px;line-height:1.65;color:var(--muted,#aab5bd)}.imperialHomeSearch{display:flex;gap:10px;max-width:620px;margin-top:24px}.imperialHomeSearch input{flex:1;min-width:0;padding:14px 16px;border:1px solid rgba(150,160,180,.4);border-radius:12px;background:var(--surface,#151f24);color:inherit}.imperialHomeSearch button{padding:12px 20px;border:0;border-radius:12px;background:#6a0dad;color:white;font-weight:700}.imperialHomeShelf{margin-top:42px}.imperialHomeShelfHeading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px}.imperialHomeShelfHeading h2{font-size:clamp(1.35rem,3vw,1.8rem);margin:0}.imperialHomeShelfHeading a,.imperialHomeCard a{color:inherit;text-decoration:none}.imperialHomeShelfHeading a{color:#c7a5f0}.imperialHomeGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.imperialHomeCard{display:grid;grid-template-columns:100px minmax(0,1fr);gap:14px;padding:13px;border:1px solid rgba(150,160,180,.2);border-radius:16px;background:rgba(127,127,127,.045)}.imperialHomeCover img,.imperialHomeCoverFallback{display:grid;width:100px;height:136px;object-fit:cover;border-radius:10px;background:#171324;color:#d6c0f1;place-items:center}.imperialHomeCard h3{margin:0 0 5px;font-size:1.05rem}.imperialHomeCard p{margin:6px 0;line-height:1.5}.imperialHomeAuthor,.imperialHomeMeta,.imperialHomeEmpty{font-size:.88rem;color:var(--muted,#aab5bd)}.imperialHomeCard a:hover,.imperialHomeShelfHeading a:hover{text-decoration:underline}.imperialHome a:focus-visible,.imperialHome input:focus-visible,.imperialHome button:focus-visible{outline:3px solid #9c7bff;outline-offset:3px}@media(max-width:760px){.imperialHomeGrid{grid-template-columns:1fr}.imperialHomeCard{grid-template-columns:88px minmax(0,1fr);gap:12px;padding:10px}.imperialHomeCover img,.imperialHomeCoverFallback{width:88px;height:124px}.imperialHomeSearch{flex-direction:column}.imperialHomeSearch button{min-height:44px}}</style>';
  return style + '<div class="imperialHome" data-public-home-server-rendered="true"><section class="imperialHomeHero" aria-labelledby="imperialHomeTitle"><p class="imperialHomeEyebrow">IMPERIAL NOVEL · READ · CREATE · CONQUER</p><h1 id="imperialHomeTitle">Enter a world worth remembering.</h1><p>Discover original stories, follow new chapters and find your next universe in the Imperial Library.</p><form class="imperialHomeSearch" action="/catalog" method="get"><label class="sr-only" for="imperialHomeSearchInput">Search novels and authors</label><input id="imperialHomeSearchInput" type="search" name="q" maxlength="120" placeholder="Search titles, authors or worlds"><button type="submit">Explore stories</button></form></section>' + shelf('Recently updated', recentlyUpdated, 'imperialHomeRecentlyUpdated') + shelf('Popular stories', popular, 'imperialHomePopular') + shelf('Top rated', topRated, 'imperialHomeTopRated') + '<p><a href="/catalog">Explore the complete Imperial Library</a></p></div>';
}
