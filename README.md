# Personal Portfolio — Full Stack

A full-stack portfolio site built from scratch:

- **Backend:** Flask, exposing a small JSON API
- **Database:** SQLite via Python's built-in `sqlite3` module — no ORM, no
  extra dependencies
- **Frontend:** Plain HTML, CSS, and JavaScript (no framework, no build
  step) — the page fetches from the API and renders itself in the browser
- **Deployment:** Render (`render.yaml` included)

## Project structure

```
portfolio/
├── app.py             # Flask app + page + API routes
├── database.py         # sqlite3 connection + queries (the "model" layer)
├── schema.sql            # Table definitions
├── seed_data.py            # Populates the DB with starter content
├── requirements.txt
├── render.yaml
├── templates/
│   ├── base.html
│   └── index.html
└── static/
    ├── css/style.css
    └── js/main.js
```

## How the pieces fit together

1. **`schema.sql`** defines three tables: `projects`, `skills`, `messages`.
2. **`database.py`** opens a `sqlite3` connection per request and runs plain
   SQL — this is the only file that talks to the database directly.
3. **`app.py`** is the Flask app. `/` renders the page shell; `/api/projects`,
   `/api/skills`, and `/api/contact` return/accept JSON.
4. **`static/js/main.js`** runs in the browser, calls those API endpoints
   with `fetch()`, and builds the DOM from the JSON it gets back — this is
   the "frontend talks to backend talks to database" loop the assignment
   is asking for.

## Run it locally

```bash
# 1. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Seed the database with starter projects/skills
python seed_data.py

# 4. Run the dev server
python app.py
```

Visit **http://localhost:5000** — the homepage fetches projects and skills
from `/api/projects` and `/api/skills` and renders them live. This also
creates a `portfolio.db` SQLite file in the project folder — that's your
whole database, viewable with any SQLite browser (e.g. "DB Browser for
SQLite").

## Editing your content

Open `seed_data.py`, edit the `PROJECTS` and `SKILLS` lists with your own
work, then re-run `python seed_data.py` (it wipes and re-inserts, so it's
safe to run again). For a real production site you'd eventually want an
admin form instead of editing this file, but this keeps things simple while
you're building.

## The API

| Method | Endpoint              | Description                                    |
|--------|------------------------|-------------------------------------------------|
| GET    | `/api/projects`        | List all projects (`?category=Lab` to filter)   |
| GET    | `/api/projects/<slug>` | Get one project                                 |
| GET    | `/api/skills`          | Skills grouped by category                      |
| POST   | `/api/contact`         | Submit the contact form → saved to `messages`   |

Try it while the dev server is running:

```bash
curl http://localhost:5000/api/projects
```

## Deploying to Render

1. Push this folder to a GitHub repo.
2. On [render.com](https://render.com), choose **New → Blueprint** and point
   it at the repo — it reads `render.yaml` automatically (build installs
   dependencies and seeds the database; start runs the app with `gunicorn`).
   Or use **New → Web Service** and paste those same commands manually.
3. That's it — no separate database service to configure. SQLite lives as a
   file next to the app.

   **One caveat:** Render's free-tier disk is not persistent across
   deploys/restarts, so the SQLite file resets each time (the build step
   re-seeds it automatically, so the site is never broken — but contact
   messages submitted between deploys won't survive one). This is completely
   fine for a portfolio demo. If you later want messages to persist
   long-term, the cleanest upgrade is a small managed Postgres instance —
   ask me when you're ready and I'll walk you through swapping `database.py`
   over.

## Next steps / ideas to extend this

- Add an admin route (protected by a login) to add projects without editing
  `seed_data.py` directly.
- Add a `/resume` route that serves a PDF from `static/`.
- Add pagination or search to `/api/projects` once you have more entries.
- Swap the contact form to also send you an email (e.g. via Flask-Mail).
