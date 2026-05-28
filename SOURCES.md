# Source Research: Real-World Data Formats

This document summarizes research into how SAP, utility, and corporate travel systems expose carbon-relevant data. The fabricated CSV files in this project are designed to mimic the quirks documented here.

---

## SAP Procurement (Fuel & Materials)

### Chosen Format: Flat File IDoc Export

I chose to model a **Flat File IDoc Export** generated via SAP's standard inbound/outbound processing (Transaction WE19 / WE02).

**Why this format over others:**
| Format | Pros | Cons |
|--------|------|------|
| **Flat file IDoc** | Simple CSV-like; common in middleware integrations | Requires manual mapping |
| BAPI (RFC call) | Structured, typed | Requires SAP RFC access |
| ALE/EDI IDoc | Production-standard XML | Heavy overhead for prototyping |
| Direct table extract (SE16N) | Exact internal data | Not a standard export path |

In enterprise environments, it is extremely common for facilities or procurement teams to export IDoc structures into flat text/CSV files for external tools (carbon platforms, waste trackers, etc.). This makes the flat file format the most realistic choice for an ESG ingestion tool.

### Real-World Messiness Modelled

| Quirk | Real Basis | How It Appears in Data |
|-------|------------|----------------------|
| **German column headers** | SAP ships with German as default language in many European instances | `DATUM`, `MENGE`, `EINHEIT`, `WERK` instead of Date, Quantity, Unit, Plant |
| **European date format** | `DD.MM.YYYY` is standard in Germany | `12.03.2024` instead of `2024-03-12` |
| **Semicolon delimiter** | German locale uses `;` in CSV (comma is decimal separator) | `E2EDP01;12.03.2024;DIESEL-001;500;L;1000` |
| **Segment headers** | Real IDocs use segment types like `E2EDP01` (document item) | All rows start with `E2EDP01` |
| **Enigmatic plant codes** | `WERK` is a 4-digit plant code meaningless without lookup | `1000`, `2020` |
| **Material with emission relevance** | Materials like diesel, petrol, natural gas have varying emission factors | `DIESEL-001`, `NATGAS-003` |
| **Piece-count units** | `ST` (Stück = pieces) is common for non-fuel items | Items in `ST` cannot be converted to fuel units — flagged for review |

### Sources Consulted
- SAP Help Portal: IDoc Interface / Electronic Data Interchange
- SAP Transaction WE19 documentation (inbound/outbound processing)
- Common SAP MM (Materials Management) export patterns for external carbon platforms

---

## Utility Bills (Electricity)

### Chosen Format: Portal CSV Export

I modelled a CSV export typical of what a facilities team would download from their utility provider's web portal (e.g., Schneider Electric EcoStruxure, Siemens Navigator, or a regional utility portal).

**Why this format:**
| Format | Pros | Cons |
|--------|------|------|
| **Portal CSV** | Widely available; no API key needed | Format varies per provider |
| **PDF bill** | Universal format | Requires OCR/scraping; no structured data |
| **Green Button API** | Standardized (NA) | US-only; not universal |
| **Meter API (smart meter)** | Real-time data | Requires technical integration |

The portal CSV is the most universal format — nearly every commercial utility provides a "Download Usage History" button. The PDF approach is significantly harder (PDF parsing is fragile) and the APIs require per-provider integration.

### Real-World Messiness Modelled

| Quirk | Real Basis | How It Appears in Data |
|-------|------------|----------------------|
| **Peak/off-peak breakdown** | Commercial tariffs split consumption by time-of-use | Separate `Peak_kWh` and `OffPeak_kWh` columns |
| **Multiple meter IDs** | Large facilities have submeters | `MTR-001` through `MTR-005` |
| **Consumption in different units** | Some bills show MWh, some show kWh | All normalized to kWh |
| **Date ranges vs. single dates** | Bills cover a period | `PeriodStart` and `PeriodEnd` columns |
| **Tariff type** | Standard vs. Time-of-Use vs. Peak/Off-Peak | `Tariff` column for reference |

### Sources Consulted
- Sample commercial utility bills from US and EU providers
- Schneider Electric EcoStruxure Power Reporting documentation
- UK BEIS greenhouse gas reporting guidelines (conversion factors)
- US EPA eGRID data on regional emission factors

---

## Corporate Travel (Concur/Navan)

### Chosen Format: Detailed Trip Export

I modelled the CSV export format that SAP Concur and Navan (formerly TripActions) provide to corporate administrators. Both platforms offer "Travel Extract" or "Trip Details" exports.

**Why this format:**
| Format | Pros | Cons |
|--------|------|------|
| **CSV Trip Export** | Available in both Concur & Navan | Column names differ between platforms |
| **REST API** | Structured JSON | Requires OAuth setup; rate-limited |
| **Corporate card feed** | Captures all spend | No trip detail (flight numbers, distances) |

The CSV export is the most practical for an ESG tool because corporate travel admins can generate it with one click from the reporting dashboard. API access requires OAuth app registration, which is a multi-week process at most companies.

### Real-World Messiness Modelled

| Quirk | Real Basis | How It Appears in Data |
|-------|------------|----------------------|
| **Missing distances** | Concur does not always provide flight distances | Some rows have empty `Distance` — flagged for review |
| **Mixed transport modes** | Single trip may include flight + taxi + hotel | Separate rows per segment with `Type` column |
| **Currency variation** | International travel in multiple currencies | All costs in USD for simplicity |
| **Employee names** | GDPR requires anonymization | First name + last initial: `Alice M.` |
| **Purpose codes** | Free-text fields with inconsistent values | `Client meeting`, `Conference`, `Internal training` |
| **Unit mixing** | Some distances in KM, some in MI | Unit column for conversion |

### Sources Consulted
- SAP Concur: Travel Extract documentation (Cognos report output format)
- Navan (TripActions): Admin Dashboard Export documentation
- UK BEIS: Business travel emission factors (flight distance bands)
- ICAO: Carbon Emissions Calculator methodology (short/medium/long haul thresholds)

---

## Data Generation Methodology

The fabricated data files were generated using Python scripts in `scripts/`:

| File | Rows | Key Messiness Features |
|------|------|----------------------|
| `sap_procurement_export.csv` | 75 | German headers, semicolons, EU dates, ST units |
| `utility_bills.csv` | 60 | Peak/off-peak, meter IDs, date ranges |
| `corporate_travel.csv` | 80 | Missing distances, mixed units, mixed transport modes |

Each script uses `random` to introduce realistic variation rather than templated repetition.
