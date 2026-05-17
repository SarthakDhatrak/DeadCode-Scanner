"""Static code analysis engine for detecting issues in codebases."""

import re
from collections import defaultdict


def analyze_codebase(codebase_data):
    """
    Run static analysis on the fetched codebase.
    Returns structured findings for each category.
    """
    codebase = codebase_data.get("codebase", {})
    file_tree = codebase_data.get("file_tree", [])

    findings = {
        "dead_code": _detect_dead_code(codebase),
        "security": _detect_security_issues(codebase),
        "tech_debt": _detect_tech_debt(codebase),
        "architecture": _detect_architecture_issues(codebase, file_tree),
    }

    # Calculate scores per category (higher = better)
    scores = {}
    for category, items in findings.items():
        critical = sum(1 for i in items if i["severity"] == "critical")
        warning = sum(1 for i in items if i["severity"] == "warning")
        info = sum(1 for i in items if i["severity"] == "info")
        # Deduct points: critical=-10, warning=-5, info=-2
        raw_score = max(0, 100 - (critical * 10) - (warning * 5) - (info * 2))
        scores[category] = raw_score

    return {
        "findings": findings,
        "scores": scores,
        "stats": {
            "total_files": codebase_data.get("total_files", 0),
            "total_lines": codebase_data.get("total_lines", 0),
            "languages": _detect_languages(file_tree),
        },
    }


def _detect_languages(file_tree):
    """Count file extensions to determine language distribution."""
    ext_count = defaultdict(int)
    ext_to_lang = {
        ".py": "Python", ".js": "JavaScript", ".jsx": "React JSX",
        ".ts": "TypeScript", ".tsx": "React TSX", ".java": "Java",
        ".go": "Go", ".rb": "Ruby", ".php": "PHP", ".c": "C",
        ".cpp": "C++", ".cs": "C#", ".rs": "Rust", ".swift": "Swift",
        ".kt": "Kotlin", ".html": "HTML", ".css": "CSS",
        ".scss": "SCSS", ".sql": "SQL", ".sh": "Shell",
    }
    for path in file_tree:
        ext = "." + path.rsplit(".", 1)[-1] if "." in path else ""
        lang = ext_to_lang.get(ext.lower())
        if lang:
            ext_count[lang] += 1
    return dict(ext_count)


def _detect_dead_code(codebase):
    """Detect dead/unused code patterns."""
    findings = []

    for path, content in codebase.items():
        lines = content.split("\n")

        # Detect commented-out code blocks (3+ consecutive comment lines)
        comment_streak = 0
        comment_start = 0
        for i, line in enumerate(lines):
            stripped = line.strip()
            is_comment = (
                stripped.startswith("#") or stripped.startswith("//")
                or stripped.startswith("/*") or stripped.startswith("*")
            )
            if is_comment and len(stripped) > 5:
                if comment_streak == 0:
                    comment_start = i + 1
                comment_streak += 1
            else:
                if comment_streak >= 5:
                    findings.append({
                        "file": path,
                        "line": comment_start,
                        "type": "commented_out_code",
                        "severity": "warning",
                        "message": f"Large commented-out block ({comment_streak} lines) — likely dead code",
                    })
                comment_streak = 0

        # Detect unused imports (Python)
        if path.endswith(".py"):
            imports = re.findall(r"^(?:from\s+\S+\s+)?import\s+(\w+)", content, re.MULTILINE)
            for imp in imports:
                # Check if the import name is used elsewhere in the file (beyond the import line)
                usage_count = len(re.findall(r"\b" + re.escape(imp) + r"\b", content))
                if usage_count <= 1:
                    findings.append({
                        "file": path,
                        "line": None,
                        "type": "unused_import",
                        "severity": "info",
                        "message": f"Import '{imp}' appears unused",
                    })

        # Detect unused imports (JavaScript/TypeScript)
        if path.endswith((".js", ".jsx", ".ts", ".tsx")):
            js_imports = re.findall(r"import\s+(?:{[^}]+}|\w+)\s+from", content)
            named_imports = re.findall(r"import\s+{([^}]+)}", content)
            for names in named_imports:
                for name in names.split(","):
                    name = name.strip().split(" as ")[-1].strip()
                    if name and len(re.findall(r"\b" + re.escape(name) + r"\b", content)) <= 1:
                        findings.append({
                            "file": path,
                            "line": None,
                            "type": "unused_import",
                            "severity": "info",
                            "message": f"Import '{name}' appears unused",
                        })

        # Detect TODO/FIXME that reference dead code
        for i, line in enumerate(lines):
            if re.search(r"(TODO|FIXME).*(?:remove|delete|dead|unused|deprecated)", line, re.IGNORECASE):
                findings.append({
                    "file": path,
                    "line": i + 1,
                    "type": "marked_for_removal",
                    "severity": "warning",
                    "message": f"Code marked for removal: {line.strip()[:80]}",
                })

    return findings


def _detect_security_issues(codebase):
    """Detect potential security vulnerabilities."""
    findings = []

    # Patterns that indicate security issues
    security_patterns = [
        # Hardcoded secrets
        (r"(?:api[_-]?key|secret|password|token|auth)\s*[:=]\s*['\"][A-Za-z0-9+/=]{8,}['\"]",
         "hardcoded_secret", "critical", "Possible hardcoded secret/API key"),
        # SQL injection
        (r"(?:execute|cursor\.execute|query)\s*\(\s*[f'\"].*%s.*['\"].*%",
         "sql_injection", "critical", "Possible SQL injection via string formatting"),
        (r"f['\"].*(?:SELECT|INSERT|UPDATE|DELETE).*{",
         "sql_injection", "critical", "Possible SQL injection via f-string"),
        # eval() usage
        (r"\beval\s*\(",
         "eval_usage", "critical", "Use of eval() — potential code injection"),
        # exec() usage
        (r"(?<!\.)\bexec\s*\(",
         "exec_usage", "warning", "Use of exec() — potential code injection"),
        # Insecure HTTP
        (r"http://(?!localhost|127\.0\.0\.1|0\.0\.0\.0)",
         "insecure_http", "warning", "Insecure HTTP URL (use HTTPS)"),
        # Debug mode in production
        (r"debug\s*=\s*True",
         "debug_mode", "warning", "Debug mode enabled — disable in production"),
        # Pickle usage
        (r"pickle\.loads?\(",
         "pickle_usage", "warning", "Pickle usage — can execute arbitrary code on untrusted data"),
        # Shell injection
        (r"os\.system\(|subprocess\.call\(.*shell\s*=\s*True",
         "shell_injection", "critical", "Potential shell injection vulnerability"),
        # Wildcard imports
        (r"from\s+\S+\s+import\s+\*",
         "wildcard_import", "info", "Wildcard import — can introduce unexpected names"),
    ]

    for path, content in codebase.items():
        # Skip .env files, test files, lock files from security scanning
        if any(skip in path for skip in [".env", "test_", "_test.", "lock", "node_modules"]):
            continue

        for pattern, issue_type, severity, message in security_patterns:
            matches = list(re.finditer(pattern, content, re.IGNORECASE))
            for match in matches:
                line_num = content[:match.start()].count("\n") + 1
                snippet = content.split("\n")[line_num - 1].strip()[:100]
                findings.append({
                    "file": path,
                    "line": line_num,
                    "type": issue_type,
                    "severity": severity,
                    "message": f"{message}: `{snippet}`",
                })

    return findings


def _detect_tech_debt(codebase):
    """Detect technical debt indicators."""
    findings = []

    for path, content in codebase.items():
        lines = content.split("\n")

        # TODO/FIXME/HACK/XXX comments
        for i, line in enumerate(lines):
            match = re.search(r"\b(TODO|FIXME|HACK|XXX|WORKAROUND)\b", line, re.IGNORECASE)
            if match:
                findings.append({
                    "file": path,
                    "line": i + 1,
                    "type": "debt_comment",
                    "severity": "info",
                    "message": f"{match.group(1).upper()}: {line.strip()[:80]}",
                })

        # Overly long functions (Python)
        if path.endswith(".py"):
            func_pattern = re.finditer(r"^(\s*)def\s+(\w+)\s*\(", content, re.MULTILINE)
            for match in func_pattern:
                indent = len(match.group(1))
                func_name = match.group(2)
                start_line = content[:match.start()].count("\n")
                # Count lines until next same-indent def or end
                func_lines = 0
                for line in lines[start_line + 1:]:
                    if line.strip() and not line.startswith(" " * (indent + 1)) and not line.strip().startswith("#"):
                        if re.match(r"^\s{0," + str(indent) + r"}\S", line):
                            break
                    func_lines += 1
                if func_lines > 50:
                    findings.append({
                        "file": path,
                        "line": start_line + 1,
                        "type": "long_function",
                        "severity": "warning",
                        "message": f"Function '{func_name}' is {func_lines} lines long (consider splitting)",
                    })

        # Deeply nested code (4+ levels)
        max_nesting = 0
        for i, line in enumerate(lines):
            if line.strip():
                indent = len(line) - len(line.lstrip())
                spaces_per_level = 4 if "    " in line else 2
                nesting = indent // max(spaces_per_level, 1)
                if nesting > max_nesting:
                    max_nesting = nesting
                if nesting >= 5:
                    findings.append({
                        "file": path,
                        "line": i + 1,
                        "type": "deep_nesting",
                        "severity": "warning",
                        "message": f"Deeply nested code ({nesting} levels) — hard to read/maintain",
                    })
                    break  # One per file

        # Very long lines (>120 chars)
        long_lines = sum(1 for line in lines if len(line) > 120)
        if long_lines > 10:
            findings.append({
                "file": path,
                "line": None,
                "type": "long_lines",
                "severity": "info",
                "message": f"{long_lines} lines exceed 120 characters",
            })

    return findings


def _detect_architecture_issues(codebase, file_tree):
    """Detect architecture/structural problems."""
    findings = []

    # God files (>500 lines)
    for path, content in codebase.items():
        line_count = content.count("\n") + 1
        if line_count > 500:
            findings.append({
                "file": path,
                "line": None,
                "type": "god_file",
                "severity": "warning",
                "message": f"File has {line_count} lines — consider splitting into smaller modules",
            })

    # Check for missing common files
    file_set = set(f.lower() for f in file_tree)
    important_files = {
        "readme.md": "No README.md found — add documentation",
        ".gitignore": "No .gitignore found — you may be tracking unnecessary files",
    }
    for filename, message in important_files.items():
        if filename not in file_set:
            findings.append({
                "file": filename,
                "line": None,
                "type": "missing_file",
                "severity": "warning",
                "message": message,
            })

    # Check for test files
    has_tests = any(
        "test" in f.lower() or "spec" in f.lower() or "__tests__" in f.lower()
        for f in file_tree
    )
    if not has_tests:
        findings.append({
            "file": "project",
            "line": None,
            "type": "no_tests",
            "severity": "critical",
            "message": "No test files found — your code is untested",
        })

    # Check for error handling (try/except or try/catch)
    total_funcs = 0
    funcs_with_error_handling = 0
    for path, content in codebase.items():
        if path.endswith((".py", ".js", ".jsx", ".ts", ".tsx", ".java")):
            total_funcs += len(re.findall(r"\bdef\s|\bfunction\s|\bconst\s+\w+\s*=\s*(?:async\s*)?\(", content))
            funcs_with_error_handling += len(re.findall(r"\btry\s*[:{]", content))

    if total_funcs > 5 and funcs_with_error_handling == 0:
        findings.append({
            "file": "project",
            "line": None,
            "type": "no_error_handling",
            "severity": "warning",
            "message": f"Found {total_funcs} functions but zero try/except or try/catch blocks",
        })

    # Duplicate file names (same filename in different dirs = potential confusion)
    from collections import Counter
    basenames = [f.rsplit("/", 1)[-1] for f in file_tree if "." in f]
    dupes = {name: count for name, count in Counter(basenames).items() if count > 2}
    for name, count in dupes.items():
        findings.append({
            "file": name,
            "line": None,
            "type": "duplicate_filenames",
            "severity": "info",
            "message": f"File name '{name}' appears {count} times in different directories",
        })

    return findings
