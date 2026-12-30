CREATE TABLE IF NOT EXISTS reading_progress (
  user_id INTEGER NOT NULL,
  novel_id INTEGER NOT NULL,
  chapter_id INTEGER NOT NULL,
  chapter_number INTEGER NOT NULL CHECK(chapter_number > 0),
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK(progress_percent BETWEEN 0 AND 100),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, novel_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (novel_id) REFERENCES novels(id) ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reading_progress_user_updated
  ON reading_progress(user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_reading_progress_chapter
  ON reading_progress(chapter_id, user_id);
