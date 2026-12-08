#!/usr/bin/env python3
"""Disposable SQLite rehearsal for the exact media migrations 0018 and 0019.

This is a local-only fixture. It never connects to Cloudflare or production D1.
It uses a deliberately minimal parent-table fixture and sentinel rows, then verifies
migration ordering, idempotency, rights gates, foreign keys, and data preservation.
"""
from pathlib import Path
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = ROOT / "migrations"


def expect_integrity_error(db, sql, params=()):
    try:
        db.execute(sql, params)
    except sqlite3.IntegrityError:
        return
    raise AssertionError(f"Expected an integrity failure for SQL: {sql}")


def run():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    assert db.execute("PRAGMA foreign_keys").fetchone()[0] == 1

    # Minimal parent-table fixture: preserve the sentinel IDs and rows.
    db.executescript("""
        CREATE TABLE users (
            id INTEGER PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            role TEXT NOT NULL DEFAULT 'user'
        );
        CREATE TABLE chapters (
            id INTEGER PRIMARY KEY,
            novel_id INTEGER NOT NULL,
            chapter_number INTEGER NOT NULL,
            title TEXT NOT NULL
        );
        INSERT INTO users(id, username, role)
        VALUES (7, 'fixture-author', 'author');
        INSERT INTO chapters(id, novel_id, chapter_number, title)
        VALUES (91, 12, 1, 'Existing chapter must survive');
    """)

    before_users = db.execute("SELECT id, username, role FROM users").fetchall()
    before_chapters = db.execute(
        "SELECT id, novel_id, chapter_number, title FROM chapters"
    ).fetchall()

    migration_0018 = (MIGRATIONS / "0018_media_asset_registry.sql").read_text()
    migration_0019 = (MIGRATIONS / "0019_media_publication_gates.sql").read_text()

    # Correct ordering and safe repeat application.
    db.executescript(migration_0018)
    db.executescript(migration_0019)
    db.executescript(migration_0018)
    db.executescript(migration_0019)

    assert db.execute("SELECT id, username, role FROM users").fetchall() == before_users
    assert db.execute(
        "SELECT id, novel_id, chapter_number, title FROM chapters"
    ).fetchall() == before_chapters

    # A pending/unreviewed asset cannot be attached to published comic content.
    db.execute("""
        INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes)
        VALUES (7, 'fixture/pending.webp', 'image/webp', 1024)
    """)
    pending_id = db.execute(
        "SELECT id FROM media_assets WHERE object_key='fixture/pending.webp'"
    ).fetchone()[0]
    # Registry-level metadata limits must reject malformed or oversized uploads.
    expect_integrity_error(db, "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes) VALUES (7, 'fixture/invalid.svg', 'image/svg+xml', 1024)")
    expect_integrity_error(db, "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes) VALUES (7, 'fixture/oversized.webp', 'image/webp', 20971521)")
    expect_integrity_error(db, "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes, sha256_hex) VALUES (7, 'fixture/bad-hash.webp', 'image/webp', 1024, 'not-a-sha256')")
    expect_integrity_error(db, "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes) VALUES (7, 'fixture/pending.webp', 'image/webp', 1024)")

    expect_integrity_error(
        db,
        "INSERT INTO comic_chapter_pages(chapter_id, media_asset_id, page_number) VALUES (91, ?, 1)",
        (pending_id,),
    )

    # Rights approval and completed processing are both required.
    db.execute(
        "UPDATE media_assets SET status='ready', rights_status='approved' WHERE id=?",
        (pending_id,),
    )
    db.execute(
        "INSERT INTO comic_chapter_pages(chapter_id, media_asset_id, page_number, alt_text) VALUES (91, ?, 1, 'Approved page')",
        (pending_id,),
    )
    page_id = db.execute(
        "SELECT id FROM comic_chapter_pages WHERE chapter_id=91 AND page_number=1"
    ).fetchone()[0]

    # A referenced asset cannot silently lose readiness or rights approval.
    expect_integrity_error(
        db, "UPDATE media_assets SET status='uploaded' WHERE id=?", (pending_id,)
    )
    expect_integrity_error(
        db, "UPDATE media_assets SET rights_status='withdrawn' WHERE id=?", (pending_id,)
    )

    # A page cannot be redirected to an unapproved asset.
    db.execute("""
        INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes,
                                 status, rights_status)
        VALUES (7, 'fixture/rejected.webp', 'image/webp', 1024, 'rejected', 'rejected')
    """)
    rejected_id = db.execute(
        "SELECT id FROM media_assets WHERE object_key='fixture/rejected.webp'"
    ).fetchone()[0]
    expect_integrity_error(
        db, "UPDATE comic_chapter_pages SET media_asset_id=? WHERE id=?",
        (rejected_id, page_id),
    )

    # Uniqueness and foreign-key boundaries remain enforced.
    expect_integrity_error(
        db,
        "INSERT INTO comic_chapter_pages(chapter_id, media_asset_id, page_number) VALUES (91, ?, 1)",
        (pending_id,),
    )
    expect_integrity_error(
        db,
        "INSERT INTO comic_chapter_pages(chapter_id, media_asset_id, page_number) VALUES (9999, ?, 2)",
        (pending_id,),
    )

    # Existing records remain intact after all attempted failures.
    assert db.execute("SELECT id, username, role FROM users").fetchall() == before_users
    assert db.execute(
        "SELECT id, novel_id, chapter_number, title FROM chapters"
    ).fetchall() == before_chapters
    assert db.execute(
        "SELECT COUNT(*) FROM comic_chapter_pages WHERE id=? AND chapter_id=91",
        (page_id,),
    ).fetchone()[0] == 1

    # Parent chapter deletion cascades its page mapping; then owner deletion
    # can cascade media metadata without violating RESTRICT.
    db.execute("DELETE FROM chapters WHERE id=91")
    assert db.execute(
        "SELECT COUNT(*) FROM comic_chapter_pages WHERE chapter_id=91"
    ).fetchone()[0] == 0
    db.execute("DELETE FROM users WHERE id=7")
    assert db.execute(
        "SELECT COUNT(*) FROM media_assets WHERE owner_user_id=7"
    ).fetchone()[0] == 0

    db.close()
    print("PASS: media migrations 0018-0019 survive repeat application, preserve existing rows,")
    print("      enforce approved-and-ready rights gates, and retain FK/uniqueness protections.")


if __name__ == "__main__":
    run()
