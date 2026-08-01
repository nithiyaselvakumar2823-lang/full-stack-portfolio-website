"""
Thin database layer built on Python's built-in sqlite3 module — no ORM,
no extra dependencies. Every function opens its own short-lived connection,
which keeps things simple and is safe for the size of this project.
"""

import os
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = os.environ.get("DATABASE_PATH", str(BASE_DIR / "portfolio.db"))
SCHEMA_PATH = BASE_DIR / "schema.sql"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create tables if they don't exist yet (safe to call on every startup)."""
    conn = get_connection()
    with conn:
        cur = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='projects'"
        )
        if cur.fetchone() is None:
            conn.executescript(SCHEMA_PATH.read_text())
    conn.close()


def reset_db():
    """Drop and recreate all tables. Used by seed_data.py."""
    conn = get_connection()
    with conn:
        conn.executescript(SCHEMA_PATH.read_text())
    conn.close()


# ---------------------------------------------------------------------------
# Projects
# ---------------------------------------------------------------------------
def row_to_project(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "slug": row["slug"],
        "summary": row["summary"],
        "description": row["description"],
        "tech_stack": [t.strip() for t in row["tech_stack"].split(",") if t.strip()],
        "category": row["category"],
        "github_url": row["github_url"],
        "live_url": row["live_url"],
        "featured": bool(row["featured"]),
    }


def list_projects(category=None):
    conn = get_connection()
    if category and category.lower() != "all":
        rows = conn.execute(
            "SELECT * FROM projects WHERE category = ? COLLATE NOCASE "
            "ORDER BY sort_order ASC, id DESC",
            (category,),
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM projects ORDER BY sort_order ASC, id DESC"
        ).fetchall()
    conn.close()
    return [row_to_project(r) for r in rows]


def get_project(slug):
    conn = get_connection()
    row = conn.execute("SELECT * FROM projects WHERE slug = ?", (slug,)).fetchone()
    conn.close()
    return row_to_project(row) if row else None


def insert_project(p):
    conn = get_connection()
    with conn:
        conn.execute(
            """INSERT INTO projects
               (title, slug, summary, description, tech_stack, category,
                github_url, live_url, featured, sort_order)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                p["title"], p["slug"], p["summary"], p["description"],
                p["tech_stack"], p.get("category", "Project"),
                p.get("github_url", ""), p.get("live_url", ""),
                int(p.get("featured", False)), p.get("sort_order", 0),
            ),
        )
    conn.close()


# ---------------------------------------------------------------------------
# Skills
# ---------------------------------------------------------------------------
def list_skills_grouped():
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM skills ORDER BY category ASC, sort_order ASC"
    ).fetchall()
    conn.close()

    grouped = {}
    for r in rows:
        grouped.setdefault(r["category"], []).append(
            {"id": r["id"], "name": r["name"], "category": r["category"], "level": r["level"]}
        )
    return grouped


def insert_skill(s):
    conn = get_connection()
    with conn:
        conn.execute(
            "INSERT INTO skills (name, category, level, sort_order) VALUES (?, ?, ?, ?)",
            (s["name"], s["category"], s.get("level", 3), s.get("sort_order", 0)),
        )
    conn.close()


# ---------------------------------------------------------------------------
# Contact messages
# ---------------------------------------------------------------------------
def insert_message(name, email, subject, body):
    conn = get_connection()
    with conn:
        conn.execute(
            "INSERT INTO messages (name, email, subject, body) VALUES (?, ?, ?, ?)",
            (name, email, subject, body),
        )
    conn.close()


def list_messages():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM messages ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]
