Manya-Sutra (VFD) — Complete Engineering Suite, System Architecture & Operational Runbook

Part 1: System Architecture & Data Pipeline Topology

1.1 High-Level Architecture Diagram

The platform uses a decoupled three-tier architecture tailored for low-latency local execution, resilient data persistence, and cloud readiness (PostgreSQL / Supabase migration ready).

+---------------------------------------------------------------------------------------+
|                                    CLIENT BROWSER                                     |
|                                                                                       |
|   +-------------------------------------------------------------------------------+   |
|   |                          React 18 SPA (Vite + Tailwind)                       |   |
|   |                                                                               |   |
|   |   +--------------------+  +--------------------+  +-----------------------+   |   |
|   |   |   VIEW 0: STARTUP  |  |  VIEW 1: CATALOG   |  |   VIEW 2: ORDERS      |   |   |
|   |   | • Brand Story      |  | • Category Filters |  | • 7-Stage Tracker     |   |   |
|   |   | • Offers Carousel  |  | • Silhouette Cards |  | • Tax Invoice Modal   |   |   |
|   |   | • Phone Validator  |  | • Turnaround Badges|  | • Status Progression  |   |   |
|   |   +---------+----------+  +---------+----------+  +-----------+-----------+   |   |
|   |             |                       |                         |               |   |
|   |             +-----------------------+-------------------------+               |   |
|   |                                     |                                         |   |
|   |             +-----------------------v-------------------------+               |   |
|   |             |      MODAL OVERLAYS & SLIDE-OVERS               |               |   |
|   |             | • Assisted Measurement Selector (3 Modes)       |               |   |
|   |             | • Dynamic Quotation & Customization Modal       |               |   |
|   |             | • Digital Measurement Vault (Inches Grid)       |               |   |
|   |             +-----------------------+-------------------------+               |   |
|   +-------------------------------------|-----------------------------------------+   |
+-----------------------------------------|---------------------------------------------+
                                          | JSON over REST HTTP
                                          | Base URL: /api/v1
                                          v
+---------------------------------------------------------------------------------------+
|                             APPLICATION LAYER (FastAPI / Uvicorn)                     |
|                                                                                       |
|   +------------------+  +-------------------+  +------------------+  +------------+   |
|   |   CORS Handler   |  | Pydantic Schemas  |  | Routing Handlers |  | GST Pricing|   |
|   |  (Allow Origins) |  |   (Validation)    |  |  (CRUD Routes)   |  |   Engine   |   |
|   +------------------+  +-------------------+  +------------------+  +------------+   |
|                                                 |                                     |
|                      +--------------------------v--------------------------+          |
|                      |             SQLAlchemy 2.0 ORM Engine               |          |
|                      |    (Absolute Path Anchor: os.path.abspath(__file__))|          |
|                      +--------------------------+--------------------------+          |
+-------------------------------------------------|-------------------------------------+
                                                  | Native SQLite Connection
                                                  v
+---------------------------------------------------------------------------------------+
|                                PERSISTENCE LAYER (SQLite)                             |
|                                                                                       |
|                      +---------------------------------------------+                  |
|                      |           `backend/boutique.db`             |                  |
|                      |                                             |                  |
|                      | • users (Customer Profiles & Address)       |                  |
|                      | • measurement_profiles (10 Fit Parameters)  |                  |
|                      | • catalog_designs (Silhouettes & Base Fees) |                  |
|                      | • orders (Line Items, Status & GST Totals)  |                  |
|                      +---------------------------------------------+                  |
+---------------------------------------------------------------------------------------+


1.2 Entity-Relationship (ER) Schema Diagram

+------------------------------------+
|               users                |
+------------------------------------+
| PK  id               TEXT (UUID)   |<-------------+
|     full_name        TEXT          |              |
|     phone_number     TEXT (UNIQUE) |              |
|     email            TEXT (NULL)   |              |
|     address          TEXT (NULL)   |              |
|     marketing_opt_in BOOLEAN       |              |
|     created_at       DATETIME      |              |
+------------------------------------+              |
                 |                                  |
                 | 1:N                              | 1:N
                 v                                  |
+------------------------------------+              |
|        measurement_profiles        |              |
+------------------------------------+              |
| PK  id               TEXT (UUID)   |<-------+     |
| FK  user_id          TEXT          |        |     |
|     profile_name     TEXT          |        |     |
|     garment_type     TEXT          |        |     |
|     length           FLOAT (NULL)  |        |     |
|     bust             FLOAT (NULL)  |        |     |
|     waist            FLOAT (NULL)  |        |     |
|     hip              FLOAT (NULL)  |        |     |
|     shoulder         FLOAT (NULL)  |        |     |
|     arm_hole         FLOAT (NULL)  |        |     |
|     sleeve_length    FLOAT (NULL)  |        |     |
|     front_neck_depth FLOAT (NULL)  |        |     |
|     back_neck_depth  FLOAT (NULL)  |        |     |
|     special_notes    TEXT (NULL)   |        |     |
|     created_at       DATETIME      |        |     |
+------------------------------------+        |     |
                                              |     |
+------------------------------------+        |     |
|          catalog_designs           |        |     |
+------------------------------------+        |     |
| PK  id               TEXT (UUID)   |<-+     |     |
|     title            TEXT          |  |     |     |
|     description      TEXT (NULL)   |  |     |     |
|     category         TEXT          |  |     |     |
|     base_price       FLOAT         |  |     |     |
|     image_url        TEXT (NULL)   |  |     |     |
|     turnaround_days  INTEGER       |  |     |     |
|     is_active        BOOLEAN       |  |     |     |
+------------------------------------+  |     |     |
                                        |     |     |
                                        | 1:N | 1:N |
                                        |     |     |
                                 +------v-----v-----v-----------------+
                                 |               orders               |
                                 +------------------------------------+
                                 | PK  id                     TEXT    |
                                 | FK  user_id                TEXT    |
                                 | FK  design_id              TEXT    |
                                 | FK  measurement_profile_id TEXT    |
                                 |     status                 TEXT    |
                                 |     stitching_price        FLOAT   |
                                 |     total_amount           FLOAT   |
                                 |     customization_notes    TEXT    |
                                 |     created_at             DATETIME|
                                 +------------------------------------+


Part 2: Product Documentation & Design Specifications

2.1 The Customer Journey (Step-by-Step)

  [1. Brand Landing Portal]
              |
              | Customer inputs 10-digit Indian Mobile (^[6-9]\d{9}$)
              v
  [2. Direct Catalog Entry]
              |
              | Customer browses Blouse, Kurti, Lehenga, or Anarkali
              v
  [3. Customization & Measurement Strategy]
              |
              +---> Mode A: "Send a Sample Blouse" (Default) ---> Driver collects reference garment
              |
              +---> Mode B: "Book Stylist Home Visit"        ---> Consultant visits with swatches
              |
              +---> Mode C: "Digital Vault Profile"          ---> Customer selects saved measurements
              |
              v
  [4. Vendor Fair-Pricing Quotation]
              |
              | Customer selects optional add-ons (Lining, Latkans, Cancan)
              | Estimated subtotal calculated with 5% GST
              v
  [5. Order Placed in boutique.db]
              |
              | Delivery partner picks up raw cloth & sample blouse
              v
  [6. 7-Stage Milestone Order Tracker & Digital Invoice]
              |
              | Workshop cuts, stitches, and flags "Trial Ready" in 5 days


2.2 Mathematical Pricing & Quotation Formula

Note on Vendor Flexibility: The customer checkout acts as a Guaranteed Baseline Estimate. When fabric arrives at the studio, if the material requires hand-basting (e.g., organza, velvet) or dense zardozi pattern cutting, the master tailor confirms the final quotation in the system before cutting starts.

2.3 Comprehensive UI/UX Wireframe Blueprints

Screen 1: Brand Startup & Hero Gateway

+---------------------------------------------------------------------------------------+
| [O] Manya-Sutra (VFD)          Boutique Concierge: +91 98765 43210 (10 AM - 8 PM)      |
+---------------------------------------------------------------------------------------+
| [BANNER] FESTIVE RUSH: Flat 15% OFF on Bridal & Pattu Saree Blouse Stitching          |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   Flawless Indian Cuts,                          +--------------------------------+   |
|   Tailored by Master Artisans.                   |       Access Your Studio       |   |
|                                                  +--------------------------------+   |
|   No tape measurement headaches or               | [ Existing Client ] [ New ]    |   |
|   boutique queues. Send your best sample         |                                |   |
|   blouse with fabric pickup.                     | Mobile Number                  |   |
|                                                  | [+91] [ 9876543210           ] |   |
|   [ 1. Sample Pickup ]                           |                                |   |
|   [ 2. Tailor Quote  ]                           | [  Enter Design Studio  ->   ] |   |
|   [ 3. 5-Day Trial   ]                           +--------------------------------+   |
|                                                                                       |
+---------------------------------------------------------------------------------------+


Screen 2: Catalog & Customization View

+---------------------------------------------------------------------------------------+
| [O] Manya-Sutra   [ Catalog ]  [ My Orders (3) ]             [ Ruler: Ananya ] [Exit] |
+---------------------------------------------------------------------------------------+
| [ All ]  [ Blouse ]  [ Kurti ]  [ Lehenga ]  [ Anarkali ]                             |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   +-----------------------+   +-----------------------+   +-----------------------+   |
|   | [IMAGE: Sweetheart]   |   | [IMAGE: Boat Neck]    |   | [IMAGE: Umbrella]     |   |
|   | (Blouse)   (5 Days)   |   | (Blouse)   (6 Days)   |   | (Lehenga)  (12 Days)  |   |
|   |                       |   |                       |   |                       |   |
|   | Princess Cut Blouse   |   | Deep Boat Neck Blouse |   | Flared Silk Lehenga   |   |
|   | Stitching From: ₹650  |   | Stitching From: ₹800  |   | Stitching From: ₹2200 |   |
|   | [ Customize & Stitch ]|   | [ Customize & Stitch ]|   | [ Customize & Stitch ]|   |
|   +-----------------------+   +-----------------------+   +-----------------------+   |
|                                                                                       |
+---------------------------------------------------------------------------------------+


Screen 3: Checkout Modal with Assisted Measurement Selector

+---------------------------------------------------------------------------------------+
| Custom Stitching Order & Tailor Consultation                                      [X] |
+---------------------------------------------------------------------------------------+
| Selected: Princess Cut Sweetheart Neck Blouse                     Estimated: ₹840.00  |
+---------------------------------------------------------------------------------------+
| HOW WOULD YOU LIKE TO PROVIDE MEASUREMENTS?                                           |
| (•) Send a Sample Blouse with Fabric (Recommended - Master Tailor duplicates fit)     |
| ( ) Book Master Stylist Home Visit   (Stylist takes 15+ body points at your home)     |
| ( ) Select from Digital Vault        (Use my saved "Silk Saree Fit" tape metrics)     |
+---------------------------------------------------------------------------------------+
| OPTIONAL FINISHING DETAILS:                                                           |
| [X] Attach Premium Cotton Lining (+₹150)                                              |
| [X] Designer Latkan / Tassels & Back Dori (+₹100)                                     |
| [ ] Cancan Net Padding for Flare (+₹350)                                              |
+---------------------------------------------------------------------------------------+
| CUSTOM CUT SPECIFICATIONS:                                                            |
| Neckline: [ Sweetheart front, deep U back with dori hooks                           ] |
| Notes:    [ Leave 2-inch margin inside for future alterations                       ] |
+---------------------------------------------------------------------------------------+
| [                     Confirm Booking & Schedule Pickup                             ] |
+---------------------------------------------------------------------------------------+


Part 3: Git Repository README.md

# Manya-Sutra (VFD) — Bespoke Indian Boutique & Custom Stitching Platform

A modern digital tailoring and boutique management platform designed specifically for the operational nuances of the Indian ethnic wear industry (Blouses, Kurtis, Lehengas, and Anarkalis). 

The platform bridges the trust deficit in custom tailoring through **Assisted Measurements** (sample blouse cloning and home stylist visits), **Dynamic Vendor Quotations**, a **Digital Fit Vault**, and real-time **Milestone Order Tracking**.

---

## 🚀 Key Highlights & Differentiators

* **The Human Element (Assisted Fitting):** Solves the self-measurement failure rate by letting clients send their best-fitting sample garment with fabric pickup or request an at-home stylist visit.
* **Dynamic Vendor Quotations:** Eliminates rigid add-on pricing. The platform generates an initial estimate, and the Master Tailor confirms the final itemized quote upon inspecting the fabric and embroidery intricacy.
* **Strict Indian Phone Validation:** Enforces exact 10-digit validation (`^[6-9]\d{9}$`) across FastAPI and React to prevent corrupt contact data.
* **Single Physical SQLite Store:** Absolute path resolution (`os.path.abspath`) guarantees backend and CLI synchronization.
* **Printable Digital Tax Invoices:** Auto-generates GST-compliant itemized invoices with unique invoice numbers (`MS-INV-XXXX`).

---

## 🛠️ Technology Stack

| Tier | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons | Responsive SPA, persistent sessions (`localStorage`), multi-view navigation |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, Pydantic v2 | High-performance RESTful API with automated OpenAPI documentation |
| **Database** | SQLite, SQLAlchemy 2.0 ORM | Relational data persistence with strict foreign keys (PostgreSQL-ready) |
| **Tools** | PowerShell, Git, VS Code SQLite Viewer | Local developer toolchain and database inspection routines |

---

## 📂 Repository File Tree

```text
vfd-boutique/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py         # SQLAlchemy engine with absolute path resolution
│   │   └── models.py           # Relational schema (Users, Measurements, Catalog, Orders)
│   ├── main.py                 # FastAPI application, Pydantic schemas, REST endpoints
│   ├── inspect_db.py           # CLI inspection script for verifying database records
│   ├── requirements.txt        # Python backend dependencies
│   └── boutique.db             # SQLite database file (auto-generated)
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Unified React application (Startup, Catalog, Vault, Orders)
│   │   ├── main.jsx            # React root mount
│   │   └── index.css           # Tailwind CSS directives
│   ├── package.json            # Node.js dependencies
│   ├── vite.config.js          # Vite build configuration
│   └── tailwind.config.js      # Tailwind configuration
├── docs/
│   ├── CHANGELOG.md            # Daily release notes and sprint logs
│   └── AGENT_SKILL_PROMPT.md   # Context handoff prompt for LLM assistants
└── README.md


⚙️ Local Development Setup

Prerequisites

Node.js (v18.0 or later)

Python (v3.10 or later)

Step 1: Clone the Repository

git clone https://github.com/your-username/vfd-boutique.git
cd vfd-boutique


Step 2: Backend Setup

cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install fastapi uvicorn sqlalchemy pydantic

# Run the FastAPI server
uvicorn main:app --reload --port 8000


API Swagger Documentation is available at: http://127.0.0.1:8000/docs

Step 3: Frontend Setup

Open a new terminal window:

cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev


Open your browser and navigate to: http://localhost:5173/ (or http://localhost:5174/)

📊 Database Verification Script

To verify database rows without third-party tools, run:

cd backend
python inspect_db.py



---

## Part 4: Technical Troubleshooting & Bug Resolution Playbook

| Symptom / Error | Root Cause | Permanent Architectural Fix |
| :--- | :--- | :--- |
| **Blank Screen on Login / Vault** | Uncaught `TypeError: currentUser.full_name.split(" ")` when `currentUser` is momentarily `null`. | Replaced all unsafe properties with optional chaining: `currentUser?.full_name ? currentUser.full_name.split(" ")[0] : "Vault"`. Initialized measurement arrays to `[]`. |
| **`405 Method Not Allowed` on Orders** | React called `GET /api/v1/orders?user_id=...`, but `main.py` only had `@app.post("/api/v1/orders")` and `@app.get("/api/v1/orders/user/{id}")`. | Added `@app.get("/api/v1/orders")` with optional `user_id` query parameters and backwards compatibility for path parameters. |
| **Orders Visible in UI but Not in DB** | Frontend caught errors silently and pushed simulated orders to local React state; backend rejected foreign keys for unseeded users or measurement IDs. | Created safe auto-seeding logic in `create_order` to create fallback user/measurement profiles if missing, ensuring every order commits to SQLite. |
| **Orders Stored in Wrong DB File** | Relative path (`sqlite:///./boutique.db`) created separate database files depending on the terminal's working directory. | Anchored the database URL to an absolute path: `DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "boutique.db")`. |
| **Mobile Number Retained on Logout** | React input states (`authPhone`, `authName`, `authEmail`) stayed in memory when setting `currentUser` to `null`. | Updated `handleLogout()` to explicitly reset all auth input variables to empty strings (`""`) and remove local storage items. |
| **Non-Indian / Short Phone Registration** | Loose input fields allowed users to type letters or 9-digit numbers. | Added regex standard `^[6-9]\d{9}$` in frontend input sanitizers and FastAPI's `UserCreate` Pydantic model (`Field(pattern=...)`). |

---

## Part 5: Daily Engineering Logs & Release Notes (`CHANGELOG.md`)

```markdown
# Engineering Changelog & Release Notes

## [v0.5.0] - Active Sprint (Dynamic Quotations & Assisted Measurement)
### Added
- **Startup Landing Experience (`View 0`):** Brand value propositions, trust badges (Free Alteration Guarantee, Master Tailor Consultation), and how-it-works overview.
- **Dynamic Seasonal Banner:** Rotating announcement ribbon cycling through active offers every 6 seconds.
- **Assisted Measurement Selector:** Modal selection between "Send Sample Blouse", "Request Stylist Home Visit", and "Saved Vault Profile".
- **Dynamic Vendor Quotations:** Customization add-on checklist with estimated pricing and vendor fair-pricing disclaimer.
- **Custom Styling Notes:** Structured text inputs for neckline specifications and fabric care instructions.

### Fixed
- **State Reset on Logout:** Updated `handleLogout` to reset input states (`authPhone`, `authName`, `authEmail`, `authAddress`), preventing credentials from sticking on screen.
- **API Method Mismatch (HTTP 405):** Added `@app.get("/api/v1/orders")` supporting query parameters to prevent routing errors during post-order refreshes.
- **Database Path Isolation:** Anchored `boutique.db` to an absolute path in `database.py`.

---

## [v0.4.0] - Digital Vault & Invoicing
### Added
- Digital Measurement Vault supporting blouse, kurti, lehenga, and anarkali dimensions.
- Milestone Order Tracker featuring 7-stage tailoring lifecycle.
- Printable Digital Tax Invoice modal with itemized labor, add-ons, and 5% GST computation.

### Fixed
- Decoupled SQLAlchemy relation lookups in `/bill` endpoint to avoid lazy-loading crashes in SQLite.
- Added client-side fallback invoice constructor to prevent blank modal screens.

---

## [v0.3.0] - Backend Core & Authentication
### Added
- FastAPI backend with Pydantic validation schemas.
- Phone-based registration and customer lookup endpoints (`/users`, `/users/by-phone/{phone}`).
- Interactive catalog endpoint with category filtering (`/catalog?category=...`).


Part 6: LLM Agent Context & Skill File (AGENT_SKILL_PROMPT.md)

# Agent Context & Persona: Manya-Sutra (VFD) Boutique Platform

You are the lead full-stack data and software engineer for **Manya-Sutra (VFD)**, a digital tailoring platform for Indian ethnic wear.

### Project Architecture & Stack
1. **Frontend:** React 18, Vite, Tailwind CSS (Rose/Slate palette), Lucide React icons.
2. **Backend:** Python FastAPI running on port 8000, Pydantic v2 validation models.
3. **Database:** SQLite with SQLAlchemy ORM, located at an absolute path: `backend/boutique.db`.
4. **Key API Base:** `http://127.0.0.1:8000/api/v1`.

### Business Logic Principles
1. **The Human Element in Fitting:**
   * Do NOT force customers to take their own tape measurements.
   * Provide 3 measurement options: "Send a Sample Blouse" (default), "Home Stylist Visit", or "Digital Vault Profile".
2. **Dynamic Vendor Pricing:**
   * Add-on prices (lining, tassels, cancan) are estimates.
   * Master tailors confirm quotes after inspecting fabrics.
3. **Data Integrity:**
   * Indian phone numbers must always match `^[6-9]\d{9}$` (10 digits).
4. **State Management:**
   * Authenticated sessions are persisted in `localStorage.getItem("boutique_user")`.
   * On logout, all authentication form fields must be reset to empty strings (`""`).

### Current Project State
* Frontend code is consolidated in `frontend/src/App.jsx`.
* Backend endpoints are in `backend/main.py`.
* Planned for future deployment: Firebase SMS OTP verification, JWT session tokens (`Authorization: Bearer <token>`), and IST timezone formatting.
