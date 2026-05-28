# Trade-offs: Features Deliberately Not Built

Given the 4-day constraint, several features were intentionally scoped out. Each is documented below with the rationale and what would be needed to add it later.

---

## 1. User Roles & Permissions (RBAC)

**What was cut:** Different permission levels for analysts vs. managers vs. auditors. Currently, any authenticated user can approve, flag, or edit any record.

**Why:** Building proper Role-Based Access Control requires:
- Custom permission classes in DRF
- Group management UI
- Invitation/onboarding flows
- Testing matrix of 5+ role × action combinations

This is the single biggest security gap in the current prototype. In production, read-only auditors should not be able to approve records, and analysts should only see their tenant's data.

**How to add:** Django's built-in `django.contrib.auth` supports groups and permissions. I'd create four groups — `analyst`, `manager`, `auditor`, `admin` — and add DRF permission classes that check group membership per action (e.g., `IsAnalystOrReadOnly` for approve/flag).

---

## 2. Automated Unit Test Suite

**What was cut:** A comprehensive test suite covering normalization logic, API endpoints, and frontend components.

**Why:** Writing meaningful tests for the normalization logic (date parsing, unit conversion, emission factor application) would take 4–6 hours. For the API endpoints (upload + action flow), another 3–4 hours. While the assignment does not explicitly require tests, skipping them is a meaningful quality trade-off.

**Mitigation in place:** The normalization logic was manually verified by running `seed_data` against generated CSVs and checking the output. All 215 records were correctly categorized and normalized.

**How to add:** 
- Backend: `pytest` + `pytest-django` with fixtures for sample CSV content and factory boy for model instances
- Frontend: `vitest` + `@testing-library/react` for component tests
- Key test cases: European date parsing, unit conversion edge cases (ST → flagged), missing values in travel data, bulk approve/flag/reject

---

## 3. Real-Time Validation / Preview Before Ingestion

**What was cut:** A preview step where the analyst sees how the data will be normalized before accepting the upload. Currently, ingestion happens immediately on file upload.

**Why:** A preview step would require:
1. Parsing the file on the client side (or making a "dry run" API call)
2. Showing a diff view of original → normalized values
3. A confirmation step before committing to the database

The current flow is acceptable for a prototype because:
- Failed rows don't block successful ones (status = `PARTIAL`)
- All raw data is preserved in `raw_payload` — nothing is lost
- The analyst can flag/reject problematic rows after ingestion

**How to add:** An API endpoint `POST /api/records/preview/` that runs the normalization pipeline but doesn't save. Returns the normalized rows for client-side rendering in a preview table. The analyst confirms, then `POST /api/records/preview/confirm/` bulk-creates the records. This is the most valuable missing feature for a production system.

---

## Honorable Mention: Data Export (CSV/PDF Download)

Not listed as a top-3 trade-off, but worth noting: there is no export button. The analyst can view data in the dashboard but cannot download it for auditors. Adding `GET /api/records/export/?format=csv` with Django's `StreamingHttpResponse` would take ~2 hours and is arguably more valuable than tests for a data-heavy tool.
