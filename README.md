# Parth Bhuskade · Portfolio

This Flask site serves a full-screen portfolio menu, an indexed catalog of projects, a profile, and a contact form. The interface uses local CSS, JavaScript, images and fonts. There is no frontend build step.

## Run locally

From this folder with Python 3.11 or newer on Windows, run the following in PowerShell.

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m flask --app app run --host 127.0.0.1 --port 5097
```

Open [the local site](http://127.0.0.1:5097/). For hosting, the WSGI entry point is `app:app`.

## Navigation

- On the home screen, use the arrow keys and Enter or select a row with a mouse or touch.
- Press **3** or use the scene switch in the top corner to choose Night City or Afterlife. Press **R** for the résumé.
- Hover over a project or use the up and down arrows to preview it. Click or press Enter to select it. The filled diamond marks your selection while you preview another project.
- On a phone, tap a row to open it and use **Project list** to go back. Previous and next arrows move between projects. **Copy link** shares the current project’s address.
- Press **Esc** to dismiss Settings, leave a selection, or return to the main menu. Text fields keep their native keyboard behavior.
- Settings saves the scene, menu sounds, contrast and reduced motion on the device. The system reduced motion setting takes priority. Fullscreen is available in browsers that support it.

## Content and services

Edit `project_catalog.py` for projects and `templates/about.html` for the bio and skills. Replace `static/resume.pdf` to update the résumé.

The site reads the following variables from the environment or a local, untracked `.env` file.

| Variable | Purpose |
| --- | --- |
| `DISCORD_WEBHOOK_URL` | Required for contact form delivery. When unavailable, the site preserves the message and shows a direct email address. |
| `SECRET_KEY` | Set a private value in production. |
| `GITHUB_USERNAME` | Defaults to park-bit. |
| `GITHUB_TOKEN` | Optional GitHub API token for public profile data. The app has offline fallback values. |

The included artwork adapts the supplied visual references for this portfolio. Fonts are self-hosted with the accompanying licenses in `static/fonts`. The flight-path globe uses the existing Natural Earth data. No audio files or third-party scripts are loaded by the menu.
