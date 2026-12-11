from dotenv import load_dotenv
load_dotenv()

from flask import Blueprint, Flask
from flask_login import LoginManager
from flask_wtf.csrf import CSRFProtect

from defendme.config import Config
from defendme.models import User, db
from defendme.question_bank.routes import register_routes


def create_app(config_overrides=None):
    app = Flask(__name__, static_url_path="/product/static")
    app.config.from_object(Config)
    app.config.update(config_overrides or {})
    db.init_app(app)
    CSRFProtect(app)
    login = LoginManager(app)
    login.login_view = "auth.login"
    login.login_message = None

    @login.user_loader
    def load_user(user_id):
        user = db.session.get(User, user_id)
        return user if user and not user.deleted_at else None

    portal = Blueprint("portal", __name__, template_folder="defendme/question_bank/templates")
    register_routes(portal)
    app.register_blueprint(portal, url_prefix="/product")

    # These links use the same public origin. The website serves them through DefendMe.
    for path, endpoint in (
        ("/login", "auth.login"), ("/logout", "auth.logout"),
        ("/signup", "auth.signup"), ("/pending", "auth.pending"),
        ("/", "portal.dashboard"), ("/defend/new", "portal.defend_new"),
        ("/help", "portal.help"), ("/defences", "portal.defences"),
        ("/cases", "portal.cases"), ("/resources", "portal.resources"),
        ("/admin/", "admin.index"),
    ):
        app.add_url_rule("/product" + path, endpoint=endpoint, build_only=True)

    @app.get("/")
    def health():
        return "OK"

    @app.after_request
    def security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response

    return app


app = create_app()
