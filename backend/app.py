# Apply global SSL monkey-patch to bypass self-signed certificate/proxy failures
import ssl
import os
ssl._create_default_https_context = ssl._create_unverified_context
os.environ['CURL_CA_BUNDLE'] = ''
os.environ['REQUESTS_CA_BUNDLE'] = ''

import requests
original_request = requests.Session.request
def unverified_request(self, *args, **kwargs):
    kwargs['verify'] = False
    return original_request(self, *args, **kwargs)
requests.Session.request = unverified_request

import urllib3
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

try:
    import httpx
    original_client_init = httpx.Client.__init__
    def unverified_client_init(self, *args, **kwargs):
        kwargs['verify'] = False
        original_client_init(self, *args, **kwargs)
    httpx.Client.__init__ = unverified_client_init
    
    original_async_client_init = httpx.AsyncClient.__init__
    def unverified_async_client_init(self, *args, **kwargs):
        kwargs['verify'] = False
        original_async_client_init(self, *args, **kwargs)
    httpx.AsyncClient.__init__ = unverified_async_client_init
except ImportError:
    pass

from flask import Flask
from flask_cors import CORS
from config import Config
from routes.auth import auth_bp
from routes.scan import scan_bp
from routes.report import report_bp


def create_app():
    """Create and configure the Flask application."""
    app = Flask(__name__)
    app.secret_key = Config.SECRET_KEY

    # Configure session
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config["SESSION_COOKIE_SECURE"] = False  # Set True in production with HTTPS

    # Enable CORS for frontend
    CORS(
        app,
        origins=[Config.FRONTEND_URL],
        supports_credentials=True,
    )

    # Register route blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(scan_bp)
    app.register_blueprint(report_bp)

    # Health check endpoint
    @app.route("/")
    def health():
        return {"status": "ok", "service": "DeadCode Scanner API"}

    @app.route("/api/health")
    def api_health():
        return {"status": "ok", "service": "DeadCode Scanner API"}

    return app


# Create the app instance
app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5000)
