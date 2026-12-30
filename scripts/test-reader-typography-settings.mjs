import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [app, served, css, pkg] = await Promise.all([
  readFile(new URL("../public/app.js", import.meta.url), "utf8"),
  readFile(new URL("../public/app-17.24.0.js", import.meta.url), "utf8"),
  readFile(new URL("../public/reader-comfort.css", import.meta.url), "utf8"),
  readFile(new URL("../package.json", import.meta.url), "utf8").then(JSON.parse)
]);

assert.equal(app, served, "served reader bundle must match the canonical app source");
const start = app.indexOf("async function reader(){");
assert.notEqual(start, -1, "chapter reader renderer must exist");
const end = app.indexOf("\nasync function authPage(", start);
assert.notEqual(end, -1, "chapter reader renderer must have a clear boundary");
const reader = app.slice(start, end);
const plainTextStart = app.indexOf("function renderPlainTextChapter(raw){");
assert.notEqual(plainTextStart, -1, "legacy plain-text chapters must be rendered as paragraphs");
const plainTextEnd = app.indexOf("\nfunction renderChapterContent(", plainTextStart);
assert.notEqual(plainTextEnd, -1, "plain-text renderer must have a clear boundary");
const plainTextRenderer = app.slice(plainTextStart, plainTextEnd);
assert.ok(plainTextRenderer.includes("split(/\\r?\\n[ \\t]*\\r?\\n/)"), "blank lines must define separate paragraphs");
assert.ok(plainTextRenderer.includes("esc(paragraph).replace"), "plain-text paragraphs must be HTML escaped and preserve single line breaks");

assert.ok(reader.includes('id="readerFontSelect"'), "reader settings must expose a font-family selector");
assert.ok(reader.includes('id="readerParagraphSpacingSelect"'), "reader settings must expose paragraph spacing");
for (const label of ["Literary Serif", "Classic Serif", "Clean Sans"]) {
  assert.ok(reader.includes(label), "font selector must include " + label);
}
for (const label of ["Compact", "Comfortable", "Spacious"]) {
  assert.ok(reader.includes(label), "paragraph spacing selector must include " + label);
}
assert.ok(reader.includes("imperial_reader_font_family"), "font preference must persist locally");
assert.ok(reader.includes("imperial_reader_paragraph_spacing"), "paragraph spacing must persist locally");
assert.ok(reader.includes('if(d.unlocked)content.classList.add("readerTextContent")'), "typography styles must not affect locked-chapter UI");
assert.ok(reader.includes('fontSelect.value=readReaderPreference("imperial_reader_font_family",fontFamilyMap,"clean-sans")'), "Clean Sans must preserve the current reader baseline by default");
assert.ok(reader.includes("fontFamilyMap"), "font values must be selected from a fixed allowlist");
assert.ok(reader.includes("paragraphSpacingMap"), "spacing values must be selected from a fixed allowlist");
assert.ok(reader.includes("--reader-font-family"), "font choice must be applied through a reader content CSS variable");
assert.ok(reader.includes("--reader-paragraph-gap"), "paragraph spacing must be applied through a reader content CSS variable");
assert.ok(css.includes(".readerPage #readerContent.readerTextContent"), "font styling must be scoped to the chapter reader");
assert.ok(css.includes(".readerPage #readerContent.readerTextContent p+p"), "paragraph spacing must be scoped to consecutive reader paragraphs");
assert.ok(app.includes("const fallback=renderPlainTextChapter(raw)"), "legacy chapter text must flow through the paragraph renderer");
assert.ok(app.includes("renderRichTextChapter(raw)??fallback"), "rich-text chapter rendering must retain priority over safe plain-text fallback");
assert.ok(reader.includes("Noto Naskh Arabic"), "font stacks must include an Arabic-script system fallback");
assert.ok(pkg.scripts.build.includes("test-reader-typography-settings.mjs"), "typography regression test must run in the standard build");
console.log("Reader typography settings contract tests passed.");
