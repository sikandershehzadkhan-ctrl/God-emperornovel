#!/usr/bin/env python3
"""Disposable SQLite rehearsal for the exact media migrations 0018 through 0023.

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
        CREATE TABLE novels (
            id INTEGER PRIMARY KEY,
            owner_user_id INTEGER
        );
        CREATE TABLE chapters (
            id INTEGER PRIMARY KEY,
            novel_id INTEGER NOT NULL,
            chapter_number INTEGER NOT NULL,
            title TEXT NOT NULL,
            publication_status TEXT NOT NULL DEFAULT 'draft'
        );
        INSERT INTO users(id, username, role)
        VALUES (7, 'fixture-author', 'author'),
               (8, 'independent-reviewer', 'admin'),
               (9, 'unreviewed-owner', 'author');
        INSERT INTO novels(id, owner_user_id) VALUES (12, 7);
        INSERT INTO chapters(id, novel_id, chapter_number, title, publication_status)
        VALUES (91, 12, 1, 'Existing chapter must survive', 'draft');
    """)

    before_users = db.execute("SELECT id, username, role FROM users").fetchall()
    before_chapters = db.execute(
        "SELECT id, novel_id, chapter_number, title FROM chapters"
    ).fetchall()

    media_migrations = [
        (MIGRATIONS / f"{number}_{name}.sql").read_text()
        for number, name in [
            ("0018", "media_asset_registry"),
            ("0019", "media_publication_gates"),
            ("0020", "comic_asset_owner_guards"),
            ("0021", "media_rights_review_audit"),
            ("0022", "media_storage_quotas"),
            ("0023", "comic_page_draft_guards"),
        ]
    ]

    # Apply the actual media migration chain exactly once. Migration 0021
    # contains ALTER TABLE ADD COLUMN and is intentionally not replayed:
    # D1's migration ledger, not SQL idempotency, prevents double application.
    for migration in media_migrations:
        db.executescript(migration)
    for migration in (media_migrations[0], media_migrations[1], media_migrations[2],
                      media_migrations[4], media_migrations[5]):
        db.executescript(migration)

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

    # A creator cannot approve their own asset. An independent reviewer must
    # leave an attributable immutable decision before approval is accepted.
    expect_integrity_error(
        db,
        "INSERT INTO media_asset_reviews(media_asset_id, reviewer_user_id, decision) VALUES (?, 7, 'approved')",
        (pending_id,),
    )
    db.execute(
        "INSERT INTO media_asset_reviews(media_asset_id, reviewer_user_id, decision, note) VALUES (?, 8, 'approved', 'Rights evidence checked')",
        (pending_id,),
    )
    db.execute(
        "UPDATE media_assets SET status='ready', rights_status='approved', reviewed_by_user_id=8 WHERE id=?",
        (pending_id,),
    )
    expect_integrity_error(
        db,
        "UPDATE media_asset_reviews SET note='rewritten' WHERE media_asset_id=?",
        (pending_id,),
    )
    expect_integrity_error(
        db,
        "DELETE FROM media_asset_reviews WHERE media_asset_id=?",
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

    # A page cannot be redirected to an unapproved asset or an asset owned
    # by someone other than the novel's owner.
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
    db.execute(
        "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes, status, rights_status) VALUES (9, 'fixture/wrong-owner.webp', 'image/webp', 1024, 'ready', 'approved')"
    )
    wrong_owner_id = db.execute(
        "SELECT id FROM media_assets WHERE object_key='fixture/wrong-owner.webp'"
    ).fetchone()[0]
    expect_integrity_error(
        db,
        "INSERT INTO comic_chapter_pages(chapter_id, media_asset_id, page_number) VALUES (91, ?, 2)",
        (wrong_owner_id,),
    )

    # Published chapters cannot have their comic-page composition changed.
    db.execute("UPDATE chapters SET publication_status='published' WHERE id=91")
    expect_integrity_error(
        db,
        "INSERT INTO comic_chapter_pages(chapter_id, media_asset_id, page_number) VALUES (91, ?, 2)",
        (pending_id,),
    )
    db.execute("UPDATE chapters SET publication_status='draft' WHERE id=91")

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

    # The per-creator storage quota is 100 MiB. Four 20 MiB assets fit
    # beside the small fixtures; a fifth would exceed the quota.
    for index in range(4):
        db.execute(
            "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes) VALUES (7, ?, 'image/webp', 20971520)",
            (f"fixture/quota-{index}.webp",),
        )
    expect_integrity_error(
        db,
        "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes) VALUES (7, 'fixture/quota-overflow.webp', 'image/webp', 20971520)",
    )
    quota_asset_id = db.execute(
        "SELECT id FROM media_assets WHERE object_key='fixture/quota-0.webp'"
    ).fetchone()[0]
    db.execute("UPDATE media_assets SET status='deleted' WHERE id=?", (quota_asset_id,))
    expect_integrity_error(
        db,
        "UPDATE media_assets SET status='ready' WHERE id=?",
        (quota_asset_id,),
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
    # Immutable rights history deliberately blocks automatic account
    # deletion for an owner/reviewer until an explicit retention disposition.
    expect_integrity_error(db, "DELETE FROM users WHERE id=7")
    expect_integrity_error(db, "DELETE FROM users WHERE id=8")

    # A separate owner with an unreviewed asset can be removed cleanly. The
    # reviewed asset above intentionally retains an immutable review FK and
    # therefore requires an explicit retention/disposition workflow.
    db.execute(
        "INSERT INTO media_assets(owner_user_id, object_key, mime_type, size_bytes) VALUES (9, 'fixture/unreviewed-owner.webp', 'image/webp', 1024)"
    )
    db.execute("DELETE FROM users WHERE id=9")
    assert db.execute(
        "SELECT COUNT(*) FROM media_assets WHERE owner_user_id=9"
    ).fetchone()[0] == 0

    db.close()
    print("PASS: media migrations 0018-0023 preserve sentinel rows and enforce rights,")
    print("      ownership, reviewer, draft-only, foreign-key, and uniqueness safeguards.")


if __name__ == "__main__":
    run()
