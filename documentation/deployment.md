# Deployment, free version: Neon (database) + Render (backend) + Vercel (website)

Screens and button names on these sites change. Follow the intent of each step if a label differs.

## What is free, and the catch
| Service | Free plan | Catch |
|---|---|---|
| Neon (database) | Yes, no card | 0.5 GB storage. The database naps when idle, so the first request after a quiet spell is about a second slower. |
| Render (backend) | Yes | **The server sleeps after about 15 minutes without visits and takes 30-60 seconds to wake.** Step 5 below keeps it awake. Free instances have a monthly hour allowance. |
| Vercel (website) | Yes | The free "Hobby" plan is meant for personal, non-commercial use. Read Vercel's current terms to check your organisation qualifies. |
| Gemini (assistant) | Free tier | **Google's terms for free-tier use may let Google use submitted text to improve its products.** Women may type sensitive things. Read Google's current Gemini API terms before switching the assistant on, say so on the Privacy page, and move to a paid tier for a real launch. |

For a live site that people in danger rely on, plan to move to paid plans: the sleeping server and the free-tier limits are not good enough long term.

## Before you start
A GitHub account. Your project folder. Your Gemini API key and model name.

## 1. Put the project on GitHub
In a terminal inside the project folder:
```
git init
git add .
git commit -m "SAFEN first release"
git branch -M main
git remote add origin <address GitHub shows you>
git push -u origin main
```
Create the repository on github.com first, as **private** and empty. Afterwards check that no `.env` file appears in it.

## 2. Database on Neon
1. Go to neon.com and sign up with GitHub. No card is asked for the free plan.
2. Create a project (any name, pick the region nearest your visitors).
3. On the project's dashboard find the **Connection string** and copy it. It looks like `postgresql://user:password@host/dbname?sslmode=require`. Keep `?sslmode=require` at the end. Treat it like a password.

## 3. Backend on Render (free)
**Option A, from the blueprint file:** on render.com choose **New**, then **Blueprint**, pick the repository. Render reads `render.yaml` (free plan only).
**Option B, by hand:** choose **New**, then **Web Service**, pick the repository, and set:
| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Runtime | Python |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `sh start.sh` |
| Instance Type | **Free** |
| Health Check Path | `/api/health` |

Then add these environment variables:
| Name | Value |
|---|---|
| `DATABASE_URL` | the Neon connection string |
| `ENVIRONMENT` | `production` |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAMESITE` | `lax` |
| `JWT_SECRET` | a long random string, at least 32 characters |
| `PYTHON_VERSION` | `3.12.8` (confirm Render supports it) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | your values |
| `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` | your first admin (password at least 12 characters) |

Deploy. When it is live, open `https://YOUR-API-NAME.onrender.com/api/health`. You should see `{"status":"ok"}`. If Render asks for a card even for the Free type, stop and use a different backend host; do not add a paid plan by accident.

### What the first start loads
On its first start the backend loads the verified directory (21 organisations, 69 contacts) and 27 verified articles from `backend/content/verified_content.json`, marked verified and published. It does this **once**: later restarts and redeploys never overwrite edits made in the admin panel. The verification records name the source documents (directory of 28 November 2026, legal section of 30 November 2026), not a person. Have your reviewer re-verify any item in the admin panel to put their own name and date on it.

## 4. Website on Vercel
1. In `frontend/vercel.json`, replace `YOUR-API-NAME.onrender.com` with your Render address (no `https://`). Commit and push.
2. On vercel.com choose **Add New**, then **Project**, import the repository, set **Root Directory** to `frontend`, framework **Vite**, and deploy. No environment variables.
3. On Render, set `CORS_ORIGINS` to your Vercel address (no trailing slash).

## 5. Keep the free backend awake
1. Sign up at uptimerobot.com (free, no card).
2. Add a monitor of type **HTTP(s)**, URL `https://YOUR-API-NAME.onrender.com/api/health`, interval 5 minutes.
3. This stops the server falling asleep, so visitors don't wait a minute. It uses your free monthly instance hours, which are enough for one server.

## 6. First sign-in
Go to `https://YOUR-SITE/admin`, sign in with the bootstrap email and password, then **immediately delete** `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` on Render. To add your reviewer, run on your own computer:
```
cd backend
DATABASE_URL="<Neon connection string>" python -m app.database.create_admin reviewer@example.com reviewer
```

## Backups
Free Neon plans keep only a short history. Before the reviewer starts, decide how often to export the database (Neon's dashboard or `pg_dump`) and keep a copy off the platform.

## Updating later
Push to GitHub. Render and Vercel redeploy. Reviewers' edits are safe: starter data is only created when missing.
