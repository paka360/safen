# Deployment: Render (backend + database) and Vercel (website)

Screens and button names on these sites change. Follow the intent of each step if a label differs.

## Before you start
- A GitHub account, a Render account, a Vercel account.
- A Google AI (Gemini) API key and the model name you tested locally.
- The project folder on your computer.

## 1. Put the project on GitHub
In a terminal inside the project folder:
```
git init
git add .
git commit -m "SAFEN first release"
```
Create an empty **private** repository on github.com, then run the two commands GitHub shows (`git remote add origin ...` and `git push -u origin main`). Your `.env` files are ignored by git, so no secrets are uploaded. Check that no `.env` appears in the repository on github.com.

## 2. Backend and database on Render
1. On render.com choose **New**, then **Blueprint**, and select the repository. Render reads `render.yaml`.
2. Before confirming, open `render.yaml` and check the plan names against Render's current plans. Do not use a free database for the live site: free databases expire after 30 days.
3. Render asks for values marked secret: `GEMINI_API_KEY`, `GEMINI_MODEL`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` (at least 12 characters, a long unique password).
4. Wait for the first deploy. It runs the database migrations, creates the starter organisations and imports the legal drafts (all unreviewed and hidden).
5. Open `https://YOUR-API-NAME.onrender.com/api/health`. You should see `{"status":"ok"}`.

If the deploy fails with "Unsafe production settings", read the message: it names the setting to fix.

## 3. Website on Vercel
1. In `frontend/vercel.json`, replace `YOUR-API-NAME.onrender.com` with your Render address. Commit and push.
2. On vercel.com choose **Add New**, then **Project**, and import the repository.
3. Set **Root Directory** to `frontend`. The framework should be detected as Vite. No environment variables are needed.
4. Deploy, then open the address Vercel gives you. The homepage should load, and Emergency help should list organisations.
5. On Render, set `CORS_ORIGINS` to your Vercel address (no trailing slash) and let it redeploy.

## 4. First sign-in
1. Go to `https://YOUR-SITE/admin` and sign in with the bootstrap email and password.
2. **Immediately** delete `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in Render's environment settings.
3. The admin panel cannot create other staff accounts yet. To add your reviewer and editors, run this on your own computer with the live database's *external* connection string (from the database page on Render):
```
cd backend
DATABASE_URL="<external connection string>" python -m app.database.create_admin reviewer@example.com reviewer
```
It asks for a password. Roles: `editor`, `reviewer`, `admin`.

## 5. Custom domain, backups, monitoring
- Add your own domain in Vercel's domain settings. HTTPS is automatic.
- Confirm daily database backups are on for your Render database plan, and practise one restore.
- Set up an uptime monitor on `https://YOUR-SITE/api/health` that alerts a person by phone or email.

## Updating the site later
Push to GitHub. Both platforms redeploy. Reviewers' edits are safe: starter data is only created when missing.
