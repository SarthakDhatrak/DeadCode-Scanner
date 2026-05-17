"""Scan routes — trigger repo scans and check status."""

import re
import threading
from flask import Blueprint, request, session, jsonify
from models.database import create_scan, update_scan_status, update_scan_results, get_scan_by_id, get_user_scans
from utils.github_api import fetch_repo_code, get_user_repos, get_repo_info
from utils.analyzer import analyze_codebase
from utils.ai_engine import generate_verdict

scan_bp = Blueprint("scan", __name__, url_prefix="/api")


def _parse_repo_url(url):
    """Extract owner and repo name from a GitHub URL."""
    # Handle formats: https://github.com/owner/repo or owner/repo
    match = re.match(r"(?:https?://github\.com/)?([^/]+)/([^/.]+?)(?:\.git)?$", url.strip())
    if match:
        return match.group(1), match.group(2)
    return None, None


def _run_scan(scan_id, owner, repo, token):
    """Run the scan pipeline in a background thread."""
    try:
        # Step 1: Fetch code
        update_scan_status(scan_id, "fetching")
        codebase_data = fetch_repo_code(owner, repo, token)

        if not codebase_data.get("codebase"):
            from models.database import supabase
            supabase.table("scans").update({
                "status": "failed",
                "ai_summary": "Scan failed: No analyzable source files found in this repository. Verify it is not empty and contains files of supported languages (Python, JS, TS, Go, Java, Rust, etc.) smaller than 100KB."
            }).eq("id", scan_id).execute()
            return

        # Step 2: Run static analysis
        update_scan_status(scan_id, "analyzing")
        analysis_results = analyze_codebase(codebase_data)

        # Step 3: Get AI verdict
        update_scan_status(scan_id, "ai_review")
        repo_info = codebase_data.get("repo_info", {})
        verdict = generate_verdict(analysis_results, repo_info)

        # Step 4: Store results
        update_scan_results(scan_id, verdict)

    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        print(f"Scan failed for {owner}/{repo}:\n{tb}")
        from models.database import supabase
        supabase.table("scans").update({
            "status": "failed",
            "ai_summary": f"Scan failed: {str(e)}"
        }).eq("id", scan_id).execute()



@scan_bp.route("/scan", methods=["POST"])
def trigger_scan():
    """Trigger a new repository scan."""
    user = session.get("user")
    if not user:
        return jsonify({"error": "Not authenticated"}), 401

    data = request.get_json()
    repo_url = data.get("repo_url", "")

    owner, repo_name = _parse_repo_url(repo_url)
    if not owner or not repo_name:
        return jsonify({"error": "Invalid repository URL"}), 400

    # Create scan record
    scan = create_scan(
        user_id=user["id"],
        repo_owner=owner,
        repo_name=repo_name,
        repo_url=f"https://github.com/{owner}/{repo_name}",
    )

    if not scan:
        return jsonify({"error": "Failed to create scan"}), 500

    # Run scan in background thread
    thread = threading.Thread(
        target=_run_scan,
        args=(scan["id"], owner, repo_name, user["access_token"]),
    )
    thread.daemon = True
    thread.start()

    return jsonify({
        "scan_id": scan["id"],
        "status": "pending",
        "message": "Scan started! Poll /api/scan/<id> for status.",
    }), 202


@scan_bp.route("/scan/<scan_id>")
def get_scan(scan_id):
    """Get the status and results of a scan."""
    scan = get_scan_by_id(scan_id)
    if not scan:
        return jsonify({"error": "Scan not found"}), 404
    return jsonify(scan)


@scan_bp.route("/repos")
def list_repos():
    """List the authenticated user's GitHub repositories."""
    user = session.get("user")
    if not user:
        return jsonify({"error": "Not authenticated"}), 401

    page = request.args.get("page", 1, type=int)
    repos = get_user_repos(user["access_token"], per_page=30, page=page)
    return jsonify(repos)


@scan_bp.route("/my-scans")
def list_my_scans():
    """List all scans for the authenticated user."""
    user = session.get("user")
    if not user:
        return jsonify({"error": "Not authenticated"}), 401

    scans = get_user_scans(user["id"])
    return jsonify(scans)
