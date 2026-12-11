from datetime import date
from functools import lru_cache
from pathlib import Path

from flask import Response, jsonify, redirect, render_template, request, session, url_for
from flask_login import current_user, login_required

from ..models import QBankTime, db, now, uid
from ..util import has_full_question_bank


@login_required
def question_profile():
    profile = current_user.profile
    if profile is None:
        return redirect(url_for("portal.questions"))

    current_year = date.today().year
    years = range(current_year - 5, current_year + 9)
    role_options = {
        "Investment banking": "IB / M&A",
        "M&A advisory": "IB / M&A",
        "Private equity": "Private equity",
        "Venture capital": "Venture capital",
        "Equity research": "Equity research",
        "Not sure yet": None,
    }
    if request.method == "POST":
        profile.university = request.form.get("university", "").strip()[:200] or None
        year = request.form.get("graduation_year", type=int)
        profile.graduation_year = year if year in years else None
        interests = request.form.getlist("interests")
        profile.roles = list(dict.fromkeys(
            role for label, role in role_options.items() if role and label in interests
        ))
        db.session.commit()
        return redirect(url_for("portal.questions"))
    return render_template("portal/question_profile.html", profile=profile, years=years,
                           role_options=role_options)


@login_required
def questions():
    session.setdefault("qb_vid", uid())
    return render_template("portal/questions.html", full_access=has_full_question_bank(current_user))


@lru_cache(maxsize=2)
def _question_bank_script(full_access):
    private = Path(__file__).with_name("private")
    script = (private / "qbank.js").read_text(encoding="utf-8")
    catalog_name = "questions-full.json" if full_access else "questions-starter.json"
    catalog = (private / catalog_name).read_text(encoding="utf-8")
    return script.replace("__QB_QUESTIONS__", catalog, 1)


@login_required
def questions_script():
    response = Response(_question_bank_script(has_full_question_bank(current_user)),
                        mimetype="text/javascript")
    response.headers["Cache-Control"] = "no-store, private"
    return response


@login_required
def questions_ping():
    """The question bank page reports the seconds it was open and in use (sent every ~30 s and when the tab is
    hidden or closed). Stored per visitor per day in QBankTime, and shown on the admin page."""
    vid = session.get("qb_vid")
    if not vid:
        return jsonify(ok=False), 400
    try:
        secs = int(float(request.form.get("s") or (request.get_json(silent=True) or {}).get("s") or 0))
    except (TypeError, ValueError):
        secs = 0
    t = now()
    today = t.date()
    row = QBankTime.query.filter_by(visitor_id=vid, day=today).first()
    if row and row.last_seen_at:
        # never count more time than has actually passed since the last check-in (plus a little slack)
        secs = min(secs, int((t - row.last_seen_at).total_seconds()) + 5)
    secs = max(0, min(secs, 120))
    if not row:
        row = QBankTime(visitor_id=vid, day=today, seconds=0)
        db.session.add(row)
    row.seconds += secs
    row.last_seen_at = t
    if current_user.is_authenticated:
        row.user_id = current_user.id
    db.session.commit()
    return jsonify(ok=True)


def register_routes(blueprint):
    """Register the original URLs and endpoint names on the shared portal."""
    blueprint.add_url_rule('/questions/profile', view_func=question_profile, methods=["GET", "POST"])
    blueprint.add_url_rule('/questions', view_func=questions, methods=["GET"])
    blueprint.add_url_rule('/questions/qbank.js', view_func=questions_script, methods=["GET"])
    blueprint.add_url_rule('/questions/ping', view_func=questions_ping, methods=["POST"])
