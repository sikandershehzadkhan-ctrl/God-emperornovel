export function normalizeCatalogMinRating(value) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(10, Math.max(0, parsed));
}

function finiteInteger(value, fallback, minimum = 0) {
  if (value === null || value === undefined || String(value).trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isSafeInteger(Math.floor(parsed))) return fallback;
  return Math.max(minimum, Math.floor(parsed));
}

export function normalizeCatalogPagination(pageValue, limitValue, totalValue) {
  const requestedPage = finiteInteger(pageValue, 1, 1);
  const limit = Math.min(50, Math.max(1, finiteInteger(limitValue, 24, 1)));
  const total = finiteInteger(totalValue, 0, 0);
  const totalPages = Math.ceil(total / limit);
  const page = totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

  return {
    page,
    limit,
    total,
    total_pages: totalPages,
    has_previous: page > 1,
    has_next: page < totalPages,
    offset: (page - 1) * limit
  };
}


const CATALOG_SORTS = new Set(["updated", "trending", "rating", "views", "chapters", "newest"]);

export function normalizeCatalogSort(value) {
  const sort = String(value ?? "").trim().toLowerCase();
  return CATALOG_SORTS.has(sort) ? sort : "updated";
}
