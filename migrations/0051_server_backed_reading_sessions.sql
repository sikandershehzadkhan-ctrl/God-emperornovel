-- Server-backed reader sessions and one-time chapter completion records.
-- This is schema only: it does not award XP or trust browser-reported time.
-- Requires 0050 so a later application layer can award XP idempotently.

CREATE TABLE IF NOT EXISTS reading_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  chapter_id INTEGER NOT NULL,
  token_hash TEXT NOT NULL UNIQUE
    CHECK (
      length(token_hash) = 64
      AND token_hash NOT GLOB '*[^0-9a-f]*'
    ),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'expired')),
  started_at INTEGER NOT NULL,
  last_heartbeat_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  required_active_seconds INTEGER NOT NULL
    CHECK (required_active_seconds BETWEEN 20 AND 1800),
  active_seconds INTEGER NOT NULL DEFAULT 0
    CHECK (active_seconds BETWEEN 0 AND 7200),
  max_progress_bp INTEGER NOT NULL DEFAULT 0
    CHECK (max_progress_bp BETWEEN 0 AND 10000),
  heartbeat_count INTEGER NOT NULL DEFAULT 0
    CHECK (heartbeat_count BETWEEN 0 AND 10000),
  completed_at INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
  CHECK (last_heartbeat_at >= started_at),
  CHECK (last_heartbeat_at <= expires_at),
  CHECK (expires_at > started_at),
  CHECK (active_seconds <= last_heartbeat_at - started_at),
  CHECK (completed_at IS NULL OR (completed_at >= started_at AND completed_at <= last_heartbeat_at AND completed_at <= expires_at)),
  CHECK ((status = 'completed' AND completed_at IS NOT NULL)
      OR (status <> 'completed' AND completed_at IS NULL))
);

-- New sessions must always begin active. Completion is possible only through
-- the guarded transition after heartbeat evidence has accumulated.
CREATE TRIGGER IF NOT EXISTS trg_reading_session_insert_state_guard
BEFORE INSERT ON reading_sessions
WHEN NEW.status <> 'active' OR NEW.completed_at IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'reading session must start active');
END;

-- A reader may have only one live session for a given chapter. Expired
-- sessions must be transitioned before a replacement is opened.
CREATE UNIQUE INDEX IF NOT EXISTS idx_reading_sessions_one_active
  ON reading_sessions(user_id, chapter_id)
  WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_reading_sessions_user_started
  ON reading_sessions(user_id, started_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_reading_sessions_expiry
  ON reading_sessions(status, expires_at);

CREATE INDEX IF NOT EXISTS idx_reading_sessions_chapter_started
  ON reading_sessions(chapter_id, started_at DESC);

CREATE TABLE IF NOT EXISTS reading_completions (
  user_id INTEGER NOT NULL,
  chapter_id INTEGER NOT NULL,
  source_session_id INTEGER NOT NULL UNIQUE,
  completed_at INTEGER NOT NULL,
  qualifying_seconds INTEGER NOT NULL
    CHECK (qualifying_seconds BETWEEN 20 AND 7200),
  progress_basis_points INTEGER NOT NULL
    CHECK (progress_basis_points BETWEEN 9000 AND 10000),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, chapter_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
  FOREIGN KEY (source_session_id) REFERENCES reading_sessions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reading_completions_user_completed
  ON reading_completions(user_id, completed_at DESC);

-- The server may complete a session only after the stored thresholds are met.
CREATE TRIGGER IF NOT EXISTS trg_reading_session_completion_guard
BEFORE UPDATE OF status, completed_at ON reading_sessions
WHEN NEW.status = 'completed'
 AND (
   OLD.status <> 'active'
   OR NEW.completed_at IS NULL
   OR NEW.active_seconds < NEW.required_active_seconds
   OR NEW.max_progress_bp < 9000
 )
BEGIN
  SELECT RAISE(ABORT, 'reading session has not met completion requirements');
END;

-- Session identity and server-derived duration requirements cannot be rewritten.
CREATE TRIGGER IF NOT EXISTS trg_reading_session_identity_guard
BEFORE UPDATE OF user_id, chapter_id, token_hash, started_at, expires_at, required_active_seconds ON reading_sessions
WHEN NEW.user_id <> OLD.user_id
  OR NEW.chapter_id <> OLD.chapter_id
  OR NEW.token_hash <> OLD.token_hash
  OR NEW.started_at <> OLD.started_at
  OR NEW.expires_at <> OLD.expires_at
  OR NEW.required_active_seconds <> OLD.required_active_seconds
BEGIN
  SELECT RAISE(ABORT, 'reading session identity is immutable');
END;

-- Heartbeat evidence is monotonic; clients cannot move progress or time backwards.
CREATE TRIGGER IF NOT EXISTS trg_reading_session_monotonic_guard
BEFORE UPDATE OF last_heartbeat_at, active_seconds, max_progress_bp, heartbeat_count ON reading_sessions
WHEN NEW.last_heartbeat_at < OLD.last_heartbeat_at
  OR NEW.active_seconds < OLD.active_seconds
  OR NEW.max_progress_bp < OLD.max_progress_bp
  OR NEW.heartbeat_count < OLD.heartbeat_count
BEGIN
  SELECT RAISE(ABORT, 'reading session evidence cannot move backwards');
END;

-- Once terminal, a session row is immutable. Cascading deletion remains available.
CREATE TRIGGER IF NOT EXISTS trg_reading_session_terminal_guard
BEFORE UPDATE ON reading_sessions
WHEN OLD.status <> 'active'
BEGIN
  SELECT RAISE(ABORT, 'reading session is terminal');
END;

-- Completion evidence is immutable after insertion.
CREATE TRIGGER IF NOT EXISTS trg_reading_completion_immutable_guard
BEFORE UPDATE ON reading_completions
BEGIN
  SELECT RAISE(ABORT, 'reading completion is immutable');
END;

-- Keep the one-time completion key even if a caller tries to delete a row or
-- delete its source session. Parent account/chapter deletion remains allowed:
-- their cascade removes the parent first, so at least one EXISTS check is false.
CREATE TRIGGER IF NOT EXISTS trg_reading_completion_delete_guard
BEFORE DELETE ON reading_completions
WHEN EXISTS (SELECT 1 FROM users WHERE id = OLD.user_id)
 AND EXISTS (SELECT 1 FROM chapters WHERE id = OLD.chapter_id)
BEGIN
  SELECT RAISE(ABORT, 'reading completion is immutable');
END;

-- A completion row must match its own completed, qualified session exactly.
CREATE TRIGGER IF NOT EXISTS trg_reading_completion_session_guard
BEFORE INSERT ON reading_completions
WHEN NOT EXISTS (
  SELECT 1
  FROM reading_sessions s
  WHERE s.id = NEW.source_session_id
    AND s.user_id = NEW.user_id
    AND s.chapter_id = NEW.chapter_id
    AND s.status = 'completed'
    AND s.completed_at = NEW.completed_at
    AND s.active_seconds >= s.required_active_seconds
    AND s.max_progress_bp >= 9000
    AND s.active_seconds = NEW.qualifying_seconds
    AND s.max_progress_bp = NEW.progress_basis_points
)
BEGIN
  SELECT RAISE(ABORT, 'reading completion requires a qualified matching session');
END;
