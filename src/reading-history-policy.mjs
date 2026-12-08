const positiveSafeInteger = value => {
  if (typeof value === "number") return Number.isSafeInteger(value) && value > 0;
  if (typeof value !== "string" || !/^\\d+$/.test(value.trim())) return false;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0;
};

export function validateReadingHistoryInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false };
  if (!positiveSafeInteger(input.novel_id) || !positiveSafeInteger(input.chapter_number)) {
    return { ok: false };
  }
  return {
    ok: true,
    novelId: Number(input.novel_id),
    chapterNumber: Number(input.chapter_number),
  };
}
