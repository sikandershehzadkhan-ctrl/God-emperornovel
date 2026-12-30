const positiveSafeInteger = value => {
  if (typeof value === "number") return Number.isSafeInteger(value) && value > 0;
  if (typeof value !== "string" || !/^\\d+$/.test(value.trim())) return false;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0;
};

export function validateReaderProgressInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false };
  if (!positiveSafeInteger(input.novel_id) || !positiveSafeInteger(input.chapter_number)) return { ok: false };
  const raw = input.progress_percent;
  const progressPercent = typeof raw === "number" ? raw : typeof raw === "string" && /^\\d+$/.test(raw.trim()) ? Number(raw) : NaN;
  if (!Number.isSafeInteger(progressPercent) || progressPercent < 0 || progressPercent > 100) return { ok: false };
  return { ok: true, novelId: Number(input.novel_id), chapterNumber: Number(input.chapter_number), progressPercent };
}
