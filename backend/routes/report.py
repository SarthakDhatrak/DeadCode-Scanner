"""Public report routes — no authentication required."""

from flask import Blueprint, jsonify
from models.database import get_report

report_bp = Blueprint("report", __name__, url_prefix="/api")


@report_bp.route("/report/<owner>/<repo>")
def get_public_report(owner, repo):
    """
    Fetch the latest public report for a repository.
    This endpoint is public — no authentication required.
    Used for shareable report URLs.
    """
    report = get_report(owner, repo)
    if not report:
        return jsonify({"error": "Report not found"}), 404

    # Strip sensitive data before returning
    report.pop("user_id", None)
    if "users" in report and report["users"]:
        report["author"] = {
            "username": report["users"].get("username"),
            "avatar_url": report["users"].get("avatar_url"),
        }
    report.pop("users", None)

    return jsonify(report)
