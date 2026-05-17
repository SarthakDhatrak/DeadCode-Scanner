"""GitHub REST API helper functions."""

import requests
import base64
from config import Config

API_BASE = Config.GITHUB_API_BASE

# File extensions to analyze
ANALYZABLE_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".java", ".go", ".rb",
    ".php", ".c", ".cpp", ".h", ".cs", ".rs", ".swift", ".kt",
    ".html", ".css", ".scss", ".sql", ".sh", ".yaml", ".yml",
    ".json", ".xml", ".md", ".txt", ".env", ".cfg", ".ini", ".toml",
}

# Max file size to fetch (100KB)
MAX_FILE_SIZE = 100_000

# Max total files to analyze
MAX_FILES = 150


def _headers(token):
    """Build authorization headers for GitHub API calls."""
    return {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json",
    }


def get_user_profile(token):
    """Fetch the authenticated user's GitHub profile."""
    resp = requests.get(f"{API_BASE}/user", headers=_headers(token))
    resp.raise_for_status()
    return resp.json()


def get_user_repos(token, per_page=30, page=1):
    """Fetch the authenticated user's repositories."""
    resp = requests.get(
        f"{API_BASE}/user/repos",
        headers=_headers(token),
        params={
            "sort": "updated",
            "per_page": per_page,
            "page": page,
            "type": "owner",
        },
    )
    resp.raise_for_status()
    repos = resp.json()
    return [
        {
            "id": r["id"],
            "name": r["name"],
            "full_name": r["full_name"],
            "description": r["description"],
            "language": r["language"],
            "stargazers_count": r["stargazers_count"],
            "forks_count": r["forks_count"],
            "updated_at": r["updated_at"],
            "html_url": r["html_url"],
            "private": r["private"],
        }
        for r in repos
    ]


def get_repo_info(owner, repo, token):
    """Fetch metadata about a specific repository."""
    resp = requests.get(
        f"{API_BASE}/repos/{owner}/{repo}",
        headers=_headers(token),
    )
    resp.raise_for_status()
    data = resp.json()
    return {
        "name": data["name"],
        "full_name": data["full_name"],
        "description": data.get("description", ""),
        "language": data.get("language", "Unknown"),
        "stargazers_count": data.get("stargazers_count", 0),
        "forks_count": data.get("forks_count", 0),
        "open_issues_count": data.get("open_issues_count", 0),
        "size": data.get("size", 0),
        "default_branch": data.get("default_branch", "main"),
        "created_at": data.get("created_at"),
        "updated_at": data.get("updated_at"),
    }


def get_repo_tree(owner, repo, token, branch="main"):
    """Fetch the complete file tree of a repository using Git Trees API."""
    resp = requests.get(
        f"{API_BASE}/repos/{owner}/{repo}/git/trees/{branch}",
        headers=_headers(token),
        params={"recursive": "1"},
    )
    if resp.status_code == 404:
        # Try 'master' branch as fallback
        resp = requests.get(
            f"{API_BASE}/repos/{owner}/{repo}/git/trees/master",
            headers=_headers(token),
            params={"recursive": "1"},
        )
    resp.raise_for_status()

    tree = resp.json().get("tree", [])
    files = []
    for item in tree:
        if item["type"] != "blob":
            continue
        path = item["path"]
        ext = "." + path.rsplit(".", 1)[-1] if "." in path else ""
        size = item.get("size", 0)

        if ext.lower() in ANALYZABLE_EXTENSIONS and size <= MAX_FILE_SIZE:
            files.append({
                "path": path,
                "size": size,
                "sha": item["sha"],
            })

    # Limit total files
    return files[:MAX_FILES]


def get_file_content(owner, repo, path, token):
    """Fetch raw content of a single file from the repository."""
    resp = requests.get(
        f"{API_BASE}/repos/{owner}/{repo}/contents/{path}",
        headers=_headers(token),
    )
    if resp.status_code != 200:
        return None

    data = resp.json()
    if data.get("encoding") == "base64" and data.get("content"):
        try:
            content = base64.b64decode(data["content"]).decode("utf-8", errors="replace")
            return content
        except Exception:
            return None
    return None


def fetch_repo_code(owner, repo, token):
    """
    Fetch the entire analyzable codebase of a repository.
    Returns a dict of {file_path: file_content}.
    """
    # Get repo info for default branch
    info = get_repo_info(owner, repo, token)
    branch = info.get("default_branch", "main")

    # Get file tree
    file_tree = get_repo_tree(owner, repo, token, branch)

    # Fetch each file's content
    codebase = {}
    for file_info in file_tree:
        content = get_file_content(owner, repo, file_info["path"], token)
        if content:
            codebase[file_info["path"]] = content

    return {
        "repo_info": info,
        "file_tree": [f["path"] for f in file_tree],
        "codebase": codebase,
        "total_files": len(codebase),
        "total_lines": sum(c.count("\n") + 1 for c in codebase.values()),
    }
