import hashlib
import re
import secrets
import threading
import time
from collections import defaultdict, deque
from datetime import timedelta
from functools import wraps

from flask import abort, current_app, redirect, render_template, request, session, url_for
from flask_login import current_user

from .models import AdminAccess, Token, db, now

# ---------- rate limiting (per IP, in memory; fine for a single web process) ----------
_hits = defaultdict(deque)
_lock = threading.Lock()


def rate_limit(key, limit, per_seconds):
    def deco(fn):
        @wraps(fn)
        def wrapper(*a, **kw):
            if request.method == "POST" and not current_app.config.get("TESTING"):
                ip = request.headers.get("X-Forwarded-For", request.remote_addr or "?").split(",")[0].strip()
                k = f"{key}:{ip}"
                t = time.time()
                with _lock:
                    q = _hits[k]
                    while q and q[0] < t - per_seconds:
                        q.popleft()
                    if len(q) >= limit:
                        return render_template("error.html", title="Too many tries",
                                               message="Please wait a few minutes and try again."), 429
                    q.append(t)
            return fn(*a, **kw)
        return wrapper
    return deco


# ---------- access control ----------
def portal_required(fn):
    """Logged in and finished onboarding."""
    @wraps(fn)
    def wrapper(*a, **kw):
        if not current_user.is_authenticated:
            return redirect(url_for("auth.login", next=request.path))
        if not current_user.onboarded:
            return redirect(url_for("portal.onboarding"))
        if not current_user.approved_at and not current_user.is_admin:
            return redirect(url_for("auth.pending"))
        # Saving on every page cost extra database trips per click; once every 15 minutes is enough
        seen = current_user.last_active_at
        if not seen or now() - seen > timedelta(minutes=15):
            current_user.last_active_at = now()
            db.session.commit()
        return fn(*a, **kw)
    return wrapper


def is_primary_admin():
    email = current_app.config.get("ADMIN_LOGIN_EMAIL", "")
    email = email.strip().strip("\"'").strip().lower()
    return bool(email and current_user.is_authenticated and current_user.is_admin
                and current_user.email.lower() == email)


def admin_required(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        if not current_user.is_authenticated:
            return redirect(url_for("auth.login", next=request.path))
        if not current_user.is_admin:
            abort(404)
        db.session.add(AdminAccess(user_id=current_user.id, path=request.full_path[:300]))
        db.session.commit()
        return fn(*a, **kw)
    return wrapper


def owned_or_404(obj, user_id):
    if obj is None or (obj.user_id != user_id and not is_primary_admin()):
        abort(404)
    return obj


def has_full_question_bank(user):
    return bool(user.is_admin or user.invite_code)


# ---------- invite codes ----------
CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # no 0/O or 1/I, so codes are easy to read out


def new_invite_code():
    return "DM-" + "".join(secrets.choice(CODE_CHARS) for _ in range(6))


def clean_code(raw):
    return (raw or "").strip().upper()[:32]


CUSTOM_CODE_RE = re.compile(r"^[A-Z0-9][A-Z0-9_-]{2,31}$")


def valid_custom_code(code):
    """A code an admin types in, e.g. BATH-100 or MARIAM100: 3 to 32 letters, numbers, - or _ (no spaces)."""
    return bool(CUSTOM_CODE_RE.match(code or ""))


def redeem_invite(user, raw):
    """Approve the user if the code is valid and has uses left. Returns True on success. Caller commits."""
    from .models import InviteCode
    code = clean_code(raw)
    if not code or user.invite_code:
        return False
    used = (InviteCode.query.filter(InviteCode.code == code, InviteCode.revoked_at.is_(None),
                                    InviteCode.uses < InviteCode.max_uses)
            .update({InviteCode.uses: InviteCode.uses + 1}, synchronize_session=False))
    if used != 1:
        return False
    user.approved_at = user.approved_at or now()
    user.invite_code = code
    return True


# ---------- tokens ----------
def make_token(user, kind, hours):
    raw = secrets.token_urlsafe(32)
    db.session.add(Token(user_id=user.id, kind=kind, token_hash=hashlib.sha256(raw.encode()).hexdigest(),
                         expires_at=now() + timedelta(hours=hours)))
    return raw


def use_token(raw, kind):
    h = hashlib.sha256((raw or "").encode()).hexdigest()
    t = Token.query.filter_by(token_hash=h, kind=kind).first()
    if not t or t.used_at or t.expires_at < now():
        return None
    t.used_at = now()
    return t.user


# ---------- acquisition ----------
UTM_KEYS = ("utm_source", "utm_medium", "utm_campaign", "ref")


def capture_acquisition():
    for k in UTM_KEYS:
        v = request.args.get(k)
        if v:
            session[f"acq_{k}"] = v[:120]
