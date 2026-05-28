# Decisions Log

This document captures every significant decision made during development, the alternatives considered, and the rationale for the chosen approach.

---

## 1. Single EmissionRecord Table vs. Separate Tables Per Source Type

**Decision:** Use one `emission_records` table with a `source_type` discriminator.

**Alternatives considered:**
- Separate tables: `sap_records`, `utility_records`, `travel_records`
- Class-table inheritance with Django multi-table inheritance

**Rationale:** A single table is dramatically simpler to query, filter, and paginate for the analyst dashboard. The analyst wants to see all records in one view, filter by status/source/scope, and perform bulk actions. With separate tables, every dashboard query would require UNIONs or complex joins. Source-specific quirks are preserved in `raw_payload` (JSONField), so no information is lost. The tradeoff is that we lose database-level type safety on source-specific fields, but JSON validation in the ingestion layer mitigates this.

**What I'd ask the PM:** "Do you anticipate source-specific fields that will need their own database constraints or indexes? If so, we should consider a hybrid model with shared + extension tables."

---

## 2. JSONField for Raw Payload vs. Separate Raw-Data Table

**Decision:** Store raw payload directly on `EmissionRecord` as a JSONField.

**Alternatives considered:**
- A separate `raw_imports` table with a FK to the record
- A text/blob field for the original file row

**Rationale:** Having `raw_payload` on the same row ensures atomicity — you can never have a normalized record without its raw source. A separate table would require two writes per record, increasing the chance of inconsistency. JSONField also allows indexing into specific keys if needed later.

---

## 3. SQLite for Development / PostgreSQL for Production

**Decision:** Support both via environment variable (`USE_SQLITE=True`).

**Rationale:** SQLite makes local development zero-config. PostgreSQL is required for production (Render/Railway) to ensure data persistence across restarts. The codebase uses only ORM features common to both, so switching is seamless.

**What I'd ask the PM:** "Is there a budget for managed PostgreSQL, or should we optimize for the cheapest possible deployment? This affects whether we use features like PostGIS for geospatial queries."

---

## 4. Session Authentication vs. Token Authentication

**Decision:** Django session authentication with CSRF tokens.

**Alternatives considered:**
- JWT (JSON Web Tokens)
- DRF TokenAuthentication

**Rationale:** This is an internal analyst tool, not a public API. Session auth is simpler (no token refresh logic, no storage on the client), and CSRF protection is handled by Django's middleware. JWT would be over-engineered for this use case. The frontend runs on the same domain (or proxied in development), so CORS is straightforward.

---

## 5. Pure CSS vs. Tailwind/Component Library

**Decision:** Pure CSS with CSS custom properties.

**Alternatives considered:**
- Tailwind CSS
- Material UI / Ant Design

**Rationale:** The assignment explicitly values understanding of your code over quantity. A component library like MUI would add 100KB+ of JavaScript and abstract away the styling logic, making it harder to explain decisions in an interview. Pure CSS is more maintainable for a small app, produces no runtime overhead, and lets me demonstrate understanding of layout (CSS Grid), theming (custom properties), and responsive design.

---

## 6. Emission Factors Hardcoded vs. Database-Driven

**Decision:** Hardcoded dictionary in `normalization.py`.

**Alternatives considered:**
- Database table for emission factors
- Configuration file (YAML/JSON)

**Rationale:** For a prototype with a fixed set of materials, a hardcoded dictionary is the simplest implementation that works. A database table would be the right choice for production (allowing admins to update factors without a deploy), but it adds complexity to the initial build.

---

## 7. Semicolons as SAP CSV Delimiter

**Decision:** Hardcode `;` delimiter for SAP, auto-detect vs `,` for utility.

**Rationale:** SAP flat file exports commonly use semicolons (German locale default). Utility bills from US providers use commas. Rather than building a generic delimiter detector (which would be fragile), I hardcode the SAP path and auto-detect for utility. This is documented in `SOURCES.md`.

---

## 8. No Async Processing for Ingestion

**Decision:** Synchronous processing in the API request.

**Alternatives considered:**
- Celery / Redis task queue
- Threading

**Rationale:** For a prototype handling ~100 rows, synchronous processing completes in under a second. Adding Celery would require Redis, a worker process, and significantly more deployment complexity. The `PARTIAL` job status already handles the case where some rows fail.

**What I'd ask the PM:** "What's the expected maximum file size? If clients upload 100K+ row files, we'll need async processing with progress bars."

---

## 9. Facility Resolution via Dual Identifier Strategy

**Decision:** `Facility` model has both `sap_plant_code` and `utility_account_number` fields.

**Rationale:** SAP plant codes (like `1000`) and utility account numbers (like `MTR-001`) come from completely different systems. A generic `external_id` field would lose the semantics of which system a facility came from. If a physical location has both an SAP code and a utility meter, it gets one `Facility` row with both fields populated.

---

## Ambiguities Encountered

1. **Scope classification for hotel stays:** Hotel emissions could be Scope 3 (business travel) or Scope 2 (if the company owns the hotel). I assumed corporate travel → Scope 3, which is the most common interpretation.

2. **Missing distances in travel data:** Some rows have no distance. I chose to flag these automatically rather than estimate from origin/destination (which would require a routing API).

3. **Unit "ST" (Stück/Pieces) in SAP data:** Pieces cannot be converted to a mass/volume unit for carbon calculations. I flag these rows for manual review rather than discarding them.

4. **Date format ambiguity:** European `DD.MM.YYYY` vs US `MM/DD/YYYY`. I attempt multiple parse formats in order of likelihood, with a fallback to ISO format.

5. **Hotels with nights vs. cost:** I use the number of nights as the activity metric for hotels. If only cost is available, I use cost as a proxy (flagged for review).
