# Architecture

```
Phone browser ──▶ Vercel (React site, static files)
                    │  /api/* is forwarded, so the browser only ever talks to one address
                    ▼
                  Render (FastAPI) ──▶ PostgreSQL (Render)
                    │
                    └──▶ Google Gemini (only for assistant replies)
```

## Key decisions
| Decision | Why |
|---|---|
| Vercel forwards `/api` to Render | Browsers treat two different domains as separate sites and block their login cookies (Safari especially). Same-origin keeps staff sign-in working on every browser and removes the need for CORS. |
| Content lives in the database | A reviewer fixes a phone number in the admin panel; nobody redeploys. |
| Review gate | Contacts are hidden until a reviewer verifies them. Editing a verified organisation removes its verification. An editor's change to a published article returns it to draft. |
| Assistant answers only from published articles and verified organisations | If search finds nothing relevant, a fixed reply is shown and the AI is not called. |
| Postgres full-text search, no vectors | One database, simple to run. Matches words, not meaning, so the article `keywords` and summaries matter. |
| Chats are not stored | The browser sends the last few messages each time. The server keeps nothing. Error logs record only the error type and the path. |
| Offline | A service worker keeps the site shell and the browser keeps the last list of organisations and articles. Pages always load fresh when online. |
| Seeding never overwrites | `seed` and `import_legal` only create missing rows, so redeploying never undoes reviewers' edits. |

## Safety limits (all configurable in `.env`)
API requests per visitor address per minute, assistant messages per address per 10 minutes, assistant messages per day for the whole site, request size, reply length. Visitor addresses are approximate: many phones on one mobile network can share an address.
