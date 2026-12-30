const digitString = value => typeof value === "string" && /^[0-9]+$/.test(value.trim());

const positiveSafeInteger = value => {
  if (typeof value === "number") return Number.isSafeInteger(value) && value > 0;
  if (!digitString(value)) return false;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0;
};

const optionalPercent = input => {
  if (!Object.prototype.hasOwnProperty.call(input, "progress_percent")) return { ok: true, value: null };
  const value = input.progress_percent;
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 && value <= 100
    ? { ok: true, value }
    : { ok: false };
  if (!digitString(value)) return { ok: false };
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 && parsed <= 100
    ? { ok: true, value: parsed }
    : { ok: false };
};

export function validateReadingProgressInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false };
  if (!positiveSafeInteger(input.novel_id) || !positiveSafeInteger(input.chapter_number)) {
    return { ok: false };
  }
  const percentage = optionalPercent(input);
  if (!percentage.ok) return { ok: false };
  return {
    ok: true,
    novelId: Number(input.novel_id),
    chapterNumber: Number(input.chapter_number),
    progressPercent: percentage.value,
  };
}
