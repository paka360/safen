# SAFEN: Safety, Access, Freedom and Empowerment Network

Safety and support information for women in Ghana. Mobile-first, no accounts for visitors. React + Vite + Tailwind frontend, FastAPI + PostgreSQL backend, Gemini-powered assistant that answers only from reviewed content.

## Run it locally
Terminal 1:
```
docker compose up -d
cp .env.example backend/.env
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
python -m app.database.import_verified   # loads the verified directory and articles (runs once)
python -m app.database.create_admin you@example.com reviewer
uvicorn app.main:app --reload
```
Terminal 2:
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (staff sign-in at /admin). Tests: `cd backend && pytest` (they use a separate `<database>_test` database, created automatically, so your real data is never touched).

The content is in `backend/content/verified_content.json` (made from the reviewed workbook next to it). `import_verified --force` re-applies it and overwrites later admin edits to those items. Do not leave `PREVIEW_AS_REVIEWED` or `SHOW_UNREVIEWED` on: real content is now verified. To see why the assistant is not answering: `python -m app.database.assistant_check`.

## Documentation
- `documentation/deployment.md`: put it online
- `documentation/launch-checklist.md`: what must be true before announcing it
- `documentation/architecture.md`, `database.md`, `api.md`

## Rules the code enforces
Unverified contacts are hidden. Drafts are hidden. The assistant never uses drafts. Chats are never stored. Editing verified data removes verification. Production refuses to start with preview or draft-showing switches on.
