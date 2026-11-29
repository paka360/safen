# Database

Generated from the models. PostgreSQL, managed with Alembic migrations in `backend/migrations`.

Personal data: only `admin_users` (staff email and password hash). `feedback` stores text only, with no IP address or email. Chat messages are never stored.

## admin_users

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| email | VARCHAR | required, unique |
| password_hash | VARCHAR | required |
| role | VARCHAR | required |
| is_active | BOOLEAN | required |
| created_at | DATETIME | required |
| last_login_at | DATETIME |  |

## articles

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| slug | VARCHAR | required, unique |
| kind | VARCHAR | required |
| category | VARCHAR |  |
| title | VARCHAR | required |
| summary | TEXT |  |
| body | TEXT |  |
| status | VARCHAR | required |
| last_reviewed_at | DATE |  |
| reviewed_by | VARCHAR |  |
| search_vector | TSVECTOR | generated search column |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |

## content_sources

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| title | VARCHAR | required |
| publisher | VARCHAR |  |
| url | VARCHAR |  |
| document_type | VARCHAR |  |
| retrieved_at | DATE |  |
| last_reviewed_at | DATE |  |
| reviewed_by | VARCHAR |  |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |

## feedback

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| message | TEXT | required |
| page | VARCHAR |  |
| created_at | DATETIME | required |

## service_categories

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| slug | VARCHAR | required, unique |
| name | VARCHAR | required |
| icon | VARCHAR |  |

## chatbot_knowledge

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| source_id | INTEGER | references content_sources |
| article_id | INTEGER | references articles |
| topic | VARCHAR |  |
| chunk_text | TEXT | required |
| keywords | TEXT |  |
| search_vector | TSVECTOR | generated search column |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |

## health_resources

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| article_id | INTEGER | required, references articles |
| source_id | INTEGER | references content_sources |
| symptoms | TEXT |  |
| when_to_seek_care | TEXT |  |
| facility_notes | TEXT |  |

## legal_resources

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| article_id | INTEGER | required, references articles |
| source_id | INTEGER | references content_sources |
| act_name | VARCHAR | required |
| act_number | VARCHAR |  |
| section_refs | TEXT |  |

## organisations

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| slug | VARCHAR | required, unique |
| name | VARCHAR | required |
| category_id | INTEGER | references service_categories |
| description | TEXT |  |
| services | TEXT |  |
| address | VARCHAR |  |
| region | VARCHAR |  |
| website | VARCHAR |  |
| hours | VARCHAR |  |
| logo_url | VARCHAR |  |
| latitude | FLOAT |  |
| longitude | FLOAT |  |
| verified_at | DATE |  |
| verified_by | VARCHAR |  |
| review_status | VARCHAR | required |
| is_active | BOOLEAN | required |
| search_vector | TSVECTOR | generated search column |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |

## contacts

| Column | Type | Notes |
|---|---|---|
| id | INTEGER | primary key |
| organisation_id | INTEGER | required, references organisations |
| type | VARCHAR | required |
| value | VARCHAR | required |
| label | VARCHAR |  |
| is_emergency | BOOLEAN | required |
| verified_at | DATE |  |
| review_status | VARCHAR | required |
| created_at | DATETIME | required |
| updated_at | DATETIME | required |
