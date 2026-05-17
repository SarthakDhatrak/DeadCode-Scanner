"""GitHub OAuth authentication routes."""

from flask import Blueprint, redirect, request, session, jsonify
import requests
from config import Config
from models.database import upsert_user, get_user_by_github_id
from utils.github_api import get_user_profile

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")


@auth_bp.route("/login")
def login():
    """Redirect user to GitHub OAuth authorization page."""
    github_auth_url = (
        f"{Config.GITHUB_AUTH_URL}"
        f"?client_id={Config.GITHUB_CLIENT_ID}"
        f"&redirect_uri={request.host_url}auth/callback"
        f"&scope=repo,read:user"
    )
    return redirect(github_auth_url)


@auth_bp.route("/callback")
def callback():
    """Handle GitHub OAuth callback — exchange code for token."""
    code = request.args.get("code")
    if not code:
        return redirect(f"{Config.FRONTEND_URL}?error=no_code")

    # Exchange code for access token
    token_response = requests.post(
        Config.GITHUB_TOKEN_URL,
        headers={"Accept": "application/json"},
        data={
            "client_id": Config.GITHUB_CLIENT_ID,
            "client_secret": Config.GITHUB_CLIENT_SECRET,
            "code": code,
        },
    )
    token_data = token_response.json()
    access_token = token_data.get("access_token")

    if not access_token:
        return redirect(f"{Config.FRONTEND_URL}?error=token_failed")

    # Fetch user profile from GitHub
    try:
        profile = get_user_profile(access_token)
    except Exception as e:
        print(f"Failed to fetch GitHub profile: {e}")
        return redirect(f"{Config.FRONTEND_URL}?error=profile_failed")

    # Store/update user in Supabase
    user = upsert_user(
        github_id=profile["id"],
        username=profile["login"],
        avatar_url=profile.get("avatar_url", ""),
        access_token=access_token,
    )

    # Store user info in session
    session["user"] = {
        "id": user["id"] if user else None,
        "github_id": profile["id"],
        "username": profile["login"],
        "avatar_url": profile.get("avatar_url", ""),
        "access_token": access_token,
    }

    # Redirect to frontend dashboard
    return redirect(f"{Config.FRONTEND_URL}/dashboard")


@auth_bp.route("/me")
def me():
    """Return the currently authenticated user's info."""
    user = session.get("user")
    if not user:
        return jsonify({"error": "Not authenticated"}), 401
    return jsonify({
        "id": user.get("id"),
        "username": user.get("username"),
        "avatar_url": user.get("avatar_url"),
        "github_id": user.get("github_id"),
    })


@auth_bp.route("/logout", methods=["POST"])
def logout():
    """Clear the user session."""
    session.pop("user", None)
    return jsonify({"message": "Logged out successfully"})
