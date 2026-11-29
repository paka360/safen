# API reference

Generated from the running app. Public endpoints need no sign-in. `/api/admin/*` needs a staff session cookie and the header `X-Requested-With: safen` on anything that changes data.

| Method | Path | Access | What it does |
|---|---|---|---|
| GET | `/api/admin/articles` | Staff | List Articles |
| POST | `/api/admin/articles` | Staff | Create Article |
| GET | `/api/admin/articles/{art_id}` | Staff | Get Article |
| PUT | `/api/admin/articles/{art_id}` | Staff | Update Article |
| POST | `/api/admin/articles/{art_id}/publish` | Staff | Publish Article |
| POST | `/api/admin/articles/{art_id}/unpublish` | Staff | Unpublish Article |
| POST | `/api/admin/login` | Public | Login |
| POST | `/api/admin/logout` | Staff | Logout |
| GET | `/api/admin/me` | Staff | Me |
| GET | `/api/admin/organisations` | Staff | List Orgs |
| POST | `/api/admin/organisations` | Staff | Create Org |
| GET | `/api/admin/organisations/{org_id}` | Staff | Get Org |
| PUT | `/api/admin/organisations/{org_id}` | Staff | Update Org |
| POST | `/api/admin/organisations/{org_id}/unverify` | Staff | Unverify Org |
| POST | `/api/admin/organisations/{org_id}/verify` | Staff | Verify Org |
| GET | `/api/articles` | Public | Articles |
| GET | `/api/articles/{slug}` | Public | Article |
| GET | `/api/categories` | Public | Categories |
| POST | `/api/chat` | Public | Chat |
| GET | `/api/health` | Public | Health |
| GET | `/api/organisations` | Public | Organisations |
| GET | `/api/organisations/{slug}` | Public | Organisation |
