# DeadCode Scanner 🔮

[![Vite Build](https://img.shields.io/badge/Vite-v8.0.13-a855f7?style=flat-square)](https://vitejs.dev/)
[![Flask Core](https://img.shields.io/badge/Flask-v3.0.0-0f172a?style=flat-square)](https://flask.palletsprojects.com/)
[![AI Powered](https://img.shields.io/badge/AI-Gemini%202.0--Flash-ec4899?style=flat-square)](https://deepmind.google/technologies/gemini/)

> A premium, developer-first static scanner designed by hackers who have taste. Overhauled with a stunning, soft lavender-pink gradient cockpit, a pulsing glowing glass orb, horizontal recommendation cards, and custom AST diagnostic review panels.

---

## 🚀 Key Features

* **AST Syntax Diagnostics**: Maps public and private repository files dynamically using abstract syntax trees to locate vulnerabilities without executing code.
* **Vulnerability Radar**: Automatically flags critical SQL injections, child process injections (`exec()`), wildcard namespace imports, and exposed development keys.
* **Dead Code Sweep**: Pinpoints unused variables, orphaned function footprints, commented-out legacy blocks, and redundant import scopes.
* **AI Roaster Verdict**: Leverages the power of `gemini-2.0-flash` to analyze static audit results in context, generating a savage, constructively brutal verdict and letter grade.
* **Premium Symmetrical UI**: A stunning visual interface designed with a glowing pulsing glass orb, custom language tags, and high-performance glassmorphic cards.

---

## 🛠️ Tech Stack

* **Frontend**: React (Vite), Material UI (MUI), Custom CSS, and keyframe-pulsing gradients.
* **Backend**: Python 3.11+, Flask Web Engine, SQLite database, native AST syntax parsing rules.
* **AI Integration**: Google Gemini API (`gemini-2.0-flash`).

---

## 📦 Installation & Local Setup

DeadCode Scanner is structured into two main directories: `/backend` (Flask Server) and `/frontend` (Vite Client).

### 1. Backend Server Setup

Navigate into the backend directory, configure a virtual environment, and install dependencies:

```bash
# Navigate to backend
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

#### Database Initialization
Initialize the SQLite schema database structure:
```bash
sqlite3 scanner.db < schema.sql
```

#### Configure Environment Variables
Create a `.env` file inside `/backend` modeled after the template below. **Do not publish this file to version control.**

```env
# /backend/.env
FLASK_SECRET_KEY=your_super_secret_session_key
GEMINI_API_KEY=your_gemini_api_key_here

# GitHub OAuth Credentials (for scanning authenticated private repos)
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret

# Server Environment
FLASK_ENV=development
PORT=5000
```

#### Start Flask Server
```bash
python app.py
```
The backend server will launch and listen cleanly on `http://localhost:5000/`.

---

### 2. Frontend Client Setup

Navigate into the frontend directory, install npm packages, and start the Vite dev server:

```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Start local hot-reloaded dev server
npm run dev
```
The developer dashboard will launch and listen on **`http://localhost:5174/`** with instant hot-reloaded style sheets!

#### Production Compilation
To compile built assets for distribution or static hosting services (e.g. Vercel, Netlify):
```bash
npm run build
```

---

## 🔮 Diagnostic Scanning Categories

| Category | Indicator Icon | Targets Checked |
| :--- | :---: | :--- |
| **Security & Vulnerabilities** | 🔒 | Command injections (`exec()`), SQL queries, wildcard imports, leaked keys. |
| **Dead Code & Redundancy** | 🗑️ | Commented-out lines, unused helper variables, orphan imports. |
| **Architecture & Structure** | 🏗️ | Circular dependencies, callback depth levels, directory configurations. |
| **Tech Debt & God-Methods** | 🛠️ | Sizing limits, high cyclomatic complexity, debug consoles left active. |

---

## 🔒 Security Safeguards

* **Read-Only Scopes**: DeadCode Scanner only requests read-only authorization. We cannot mutate code, trigger pipelines, create pull requests, or push commits.
* **Credential Protection**: We strictly leverage localized session data storage. No environment API secrets are stored permanently on server nodes.

---

<p align="center">
  <sub>powered by <b><a href="https://github.com" style="color: #a855f7;">zuggu group</a></b></sub>
</p>
