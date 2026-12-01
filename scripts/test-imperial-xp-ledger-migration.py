import sqlite3
from pathlib import Path

migration = Path("migrations/0050_imperial_user_xp_ledger.sql").read_text(encoding="utf-8")
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','author','moderator','admin')),
  tickets REAL NOT NULL DEFAULT 0,
  verified INTEGER NOT NULL DEFAULT 0,
  banned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)
""")
db.executescript(migration)

columns = {row[1]: row for row in db.execute("PRAGMA table_info(users)")}
assert "imperial_rank_visibility" in columns
assert columns["imperial_rank_visibility"][4] == "0", "rank visibility must default to private/off"

db.execute(
    "INSERT INTO users(username,email,password_hash) VALUES(?,?,?)",
    ("reader_one", "reader@example.test", "test-hash"),
)
user_id = db.execute("SELECT id FROM users WHERE username='reader_one'").fetchone()[0]
assert db.execute(
    "SELECT imperial_rank_visibility FROM users WHERE id=?", (user_id,)
).fetchone()[0] == 0

insert_award = """INSERT INTO imperial_xp_ledger(user_id,xp_delta,event_type,source_event_key)
                  VALUES(?,?,?,?)"""
db.execute(insert_award, (user_id, 100, "chapter_reading_milestone",
                          "chapter-completion:reader-1:chapter-9"))
assert db.execute(
    "SELECT SUM(xp_delta) FROM imperial_xp_ledger WHERE user_id=?", (user_id,)
).fetchone()[0] == 100

def must_reject(sql, params, label):
    try:
        db.execute(sql, params)
    except sqlite3.IntegrityError:
        return
    raise AssertionError("Expected database to reject " + label)

must_reject(insert_award, (user_id, 50, "chapter_reading_milestone",
                           "chapter-completion:reader-1:chapter-9"),
            "a duplicate idempotency key")
must_reject(insert_award, (user_id, 0, "chapter_reading_milestone", "zero-xp"),
            "zero XP")
must_reject(insert_award, (user_id, 10, "untrusted_client_award", "bad-event-type"),
            "an unsupported event type")
must_reject(insert_award, (9999, 10, "review_published", "unknown-user"),
            "an XP row for a nonexistent user")
must_reject("UPDATE users SET imperial_rank_visibility=2 WHERE id=?", (user_id,),
            "an invalid public-rank visibility value")

db.execute("UPDATE users SET imperial_rank_visibility=1 WHERE id=?", (user_id,))
assert db.execute(
    "SELECT imperial_rank_visibility FROM users WHERE id=?", (user_id,)
).fetchone()[0] == 1

must_reject("UPDATE imperial_xp_ledger SET xp_delta=999 WHERE user_id=?", (user_id,),
            "an in-place XP award rewrite")
must_reject("UPDATE imperial_xp_ledger SET source_event_key='rewritten' WHERE user_id=?", (user_id,),
            "an idempotency-key rewrite")

# Account deletion is the explicitly documented privacy/cascade exception.
db.execute("DELETE FROM users WHERE id=?", (user_id,))
assert db.execute("SELECT COUNT(*) FROM imperial_xp_ledger").fetchone()[0] == 0

indexes = {row[1] for row in db.execute("PRAGMA index_list(imperial_xp_ledger)")}
assert "idx_imperial_xp_user_time" in indexes
assert "idx_imperial_xp_time_user" in indexes
triggers = {row[0] for row in db.execute(
    "SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name='imperial_xp_ledger'"
)}
assert "imperial_xp_ledger_reject_update" in triggers
print("Imperial XP ledger tests passed: constraints, idempotency, append-only updates, privacy cascade, and indexes.")
