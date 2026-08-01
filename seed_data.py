"""
Run this once to populate the database with starter content:

    python seed_data.py

Edit the PROJECTS and SKILLS lists below to match your own work, then
re-run it any time (it wipes and re-inserts, so it's safe to repeat).
"""

import database as db

PROJECTS = [
    dict(
        title="AI Engineering Learning Assistant",
        slug="ai-learning-assistant",
        summary="A RAG-based chatbot that answers questions from a personal study corpus.",
        description=(
            "A retrieval-augmented generation chatbot built with the Anthropic API and "
            "ChromaDB for vector search. Documents are chunked and embedded, relevant "
            "passages are retrieved for each question, and Claude generates grounded "
            "answers. The interface is built with Streamlit for quick iteration."
        ),
        tech_stack="Python, Anthropic API, ChromaDB, Streamlit",
        category="Project",
        github_url="",
        live_url="",
        featured=True,
        sort_order=1,
    ),
    dict(
        title="Personal Portfolio Website",
        slug="portfolio-website",
        summary="This site — a full-stack portfolio built from scratch.",
        description=(
            "A Flask backend serves a JSON API for projects, skills, and a contact "
            "form, backed by SQLite. The frontend is vanilla HTML, CSS, and "
            "JavaScript that fetches from the API and renders everything "
            "client-side. Deployed on Render."
        ),
        tech_stack="Flask, SQLite, HTML, CSS, JavaScript",
        category="Project",
        github_url="",
        live_url="",
        featured=True,
        sort_order=2,
    ),
    dict(
        title="Zomato Management Case Study",
        slug="zomato-case-study",
        summary="A strategic case analysis presented as an animated slide deck.",
        description=(
            "A management coursework case study on Zomato, developed through several "
            "iterations: an initial PowerPoint, an interactive HTML slideshow for "
            "presenting, and a final polished deck with custom SVG icons and animation."
        ),
        tech_stack="PowerPoint, HTML, CSS, JavaScript",
        category="Coursework",
        github_url="",
        live_url="",
        featured=False,
        sort_order=3,
    ),
    dict(
        title="8051 Assembly Arithmetic Programs",
        slug="8051-arithmetic-programs",
        summary="Assembly language programs for a microprocessor lab.",
        description=(
            "Five 8051 assembly programs covering addition, subtraction, multiplication, "
            "and division, each written and documented as part of a microprocessor lab "
            "course."
        ),
        tech_stack="8051 Assembly",
        category="Lab",
        github_url="",
        live_url="",
        featured=False,
        sort_order=4,
    ),
    dict(
        title="C / C++ Problem Set Practice",
        slug="c-cpp-practice",
        summary="A wide range of SkillRack exercises across core C and C++ topics.",
        description=(
            "Practice programs spanning loops, arrays, pointers, functions, and "
            "object-oriented programming in C++ — classes, inheritance, virtual "
            "functions, operator overloading, and templates."
        ),
        tech_stack="C, C++",
        category="Coursework",
        github_url="",
        live_url="",
        featured=False,
        sort_order=5,
    ),
]

SKILLS = [
    # Languages
    dict(name="Python", category="Languages", level=4, sort_order=1),
    dict(name="C", category="Languages", level=4, sort_order=2),
    dict(name="C++", category="Languages", level=4, sort_order=3),
    dict(name="JavaScript", category="Languages", level=3, sort_order=4),
    dict(name="8051 Assembly", category="Languages", level=3, sort_order=5),
    # Tools & Frameworks
    dict(name="Flask", category="Tools & Frameworks", level=4, sort_order=1),
    dict(name="SQLite", category="Tools & Frameworks", level=3, sort_order=2),
    dict(name="Git", category="Tools & Frameworks", level=3, sort_order=3),
    dict(name="Streamlit", category="Tools & Frameworks", level=3, sort_order=4),
    dict(name="ChromaDB", category="Tools & Frameworks", level=3, sort_order=5),
    # Concepts
    dict(name="Data Structures", category="Concepts", level=4, sort_order=1),
    dict(name="Object-Oriented Programming", category="Concepts", level=4, sort_order=2),
    dict(name="Computer Networking", category="Concepts", level=3, sort_order=3),
    dict(name="Microcontrollers", category="Concepts", level=3, sort_order=4),
    dict(name="REST APIs", category="Concepts", level=3, sort_order=5),
]


def seed():
    db.reset_db()
    for p in PROJECTS:
        db.insert_project(p)
    for s in SKILLS:
        db.insert_skill(s)
    print(f"Seeded {len(PROJECTS)} projects and {len(SKILLS)} skills.")


if __name__ == "__main__":
    seed()
