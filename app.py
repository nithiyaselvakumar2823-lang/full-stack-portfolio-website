import os
import re

from flask import Flask, render_template, request, jsonify, abort

import database as db

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-change-me")

    with app.app_context():
        db.init_db()

    register_page_routes(app)
    register_api_routes(app)

    return app


def register_page_routes(app):
    @app.route("/")
    def home():
        return render_template("index.html")

    @app.route("/health")
    def health():
        return jsonify(status="ok")


def register_api_routes(app):
    # ---------- Projects ----------
    @app.route("/api/projects", methods=["GET"])
    def list_projects():
        category = request.args.get("category")
        return jsonify(db.list_projects(category=category))

    @app.route("/api/projects/<slug>", methods=["GET"])
    def get_project(slug):
        project = db.get_project(slug)
        if not project:
            abort(404)
        return jsonify(project)

    # ---------- Skills ----------
    @app.route("/api/skills", methods=["GET"])
    def list_skills():
        return jsonify(db.list_skills_grouped())

    # ---------- Contact ----------
    @app.route("/api/contact", methods=["POST"])
    def contact():
        data = request.get_json(silent=True) or request.form

        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip()
        subject = (data.get("subject") or "").strip()
        body = (data.get("body") or data.get("message") or "").strip()

        errors = {}
        if not name:
            errors["name"] = "Name is required."
        if not email or not EMAIL_RE.match(email):
            errors["email"] = "A valid email is required."
        if not body:
            errors["body"] = "Message can't be empty."

        if errors:
            return jsonify(ok=False, errors=errors), 400

        db.insert_message(name, email, subject, body)
        return jsonify(ok=True, message="Thanks! Your message has been received."), 201


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
