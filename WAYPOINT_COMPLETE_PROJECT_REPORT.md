# Waypoint — Complete Full-Stack Project Report

> **AI-Powered Travel Itinerary Planner & Interactive Route Cockpit**
>
> A comprehensive, college-ready technical report covering the **entire Waypoint platform**: problem statement, system architecture, **React 19 Frontend**, **Django 6.1 REST Backend**, PostgreSQL database design, dual-AI orchestration (Gemini + Groq), interactive route mapping, security engineering, automated testing (64 tests), setup commands, limitations, and future roadmap.
>
> *No real API keys, tokens, or passwords are included in this document.*

---

## Table of Contents

1. [Project Abstract & Executive Summary](#1-project-abstract--executive-summary)
2. [Problem Statement & Objectives](#2-problem-statement--objectives)
3. [Key Features at a Glance](#3-key-features-at-a-glance)
4. [Full-Stack Technology Stack](#4-full-stack-technology-stack)
5. [End-to-End System Architecture](#5-end-to-end-system-architecture)
6. [Complete Repository Structure](#6-complete-repository-structure)
7. [Frontend Architecture (React 19 + Vite 8 + Tailwind v4)](#7-frontend-architecture-react-19--vite-8--tailwind-v4)
8. [Backend Architecture (Django 6.1 + DRF + PostgreSQL)](#8-backend-architecture-django-61--drf--postgresql)
9. [Database Design (ER Diagram & Models)](#9-database-design-er-diagram--models)
10. [API Reference & Standard Envelope](#10-api-reference--standard-envelope)
11. [Authentication & User System (Hybrid Password + Magic OTP)](#11-authentication--user-system-hybrid-password--magic-otp)
12. [AI Itinerary Generation Engine (Gemini + Groq Fallback)](#12-ai-itinerary-generation-engine-gemini--groq-fallback)
13. [Data Enrichment, Mapping & Media Pipeline](#13-data-enrichment-mapping--media-pipeline)
14. [Email Delivery System](#14-email-delivery-system)
15. [Security & Hardening Controls](#15-security--hardening-controls)
16. [Testing & Verification (64 Automated Tests)](#16-testing--verification-64-automated-tests)
17. [Setup, Run & Common Commands](#17-setup-run--common-commands)
18. [Known Limitations & Future Scope](#18-known-limitations--future-scope)
19. [Conclusion](#19-conclusion)

---

## 1. Project Abstract & Executive Summary

**Waypoint** is a full-stack, AI-powered travel planning web application that turns a simple trip request—*where you are leaving from, where you are going, how many days, how many travelers, budget, currency, travel style, and special notes*—into a **complete, interactive, day-by-day travel roadmap**.

Instead of juggling ten browser tabs for flights, hotels, restaurants, maps, and checklists, travelers get everything in one responsive workspace:

- **Chronological Full-Day Itineraries:** Minimum 4 curated activities and 3 meal picks per day, validated strictly on the backend.
- **Interactive Route Map:** Key-free **Leaflet** map with **Esri World Street Map** tiles linking every stop on the selected day (`From → To`) with live per-day travel distances, durations, mode switching (`Transit`, `Driving`, `Walking`), and direct Google Maps handoff.
- **Two Switchable Desktop Layouts:**
  - **Bento Grid Cockpit** (single-viewport glassmorphic dashboard with zero scrolling on desktop)
  - **Classic Editorial View** (long-form narrative layout with interactive donut budget chart, 3D flip boarding passes, and split timeline)
- **Dedicated Mobile Experience:** Floating frosted-glass top pills (`WAYPOINT` + combined `Bell | Profile` pill), 4-tab bottom navigation dock, iOS-style full-height saved-trip switcher sheet, and grouped mobile settings.
- **Resilient AI Backend:** **Google Gemini (`gemini-3.5-flash`)** primary with automatic model cascade (`gemini-3.5-flash` → `gemini-3.5-flash-lite` → `gemini-3.8-flash`) and **Groq (`llama-3.3-70b-versatile`)** fallback, strict Pydantic schema validation, Haversine distance calculations, IATA airport code fixing, and per-trip image deduplication.
- **Hybrid Authentication & Persistence:** Classic username/password login **and** passwordless 6-digit Magic Email OTP auto-signup with rotating JWTs, blacklisting, PostgreSQL persistence, Django Admin dashboard, and plain-text email roadmap delivery.

---

## 2. Problem Statement & Objectives

### Problem
Planning a multi-day trip manually is fragmented and time-consuming. Travelers typically bounce between flight aggregators, hotel sites, map apps, restaurant blogs, and note apps. Basic AI chatbots return walls of unverified text without structured budgets, interactive maps, booking links, or saved history.

### Objectives
1. **Single Unified Workspace:** Combine flights, stays, budget breakdown, interactive route mapping, dining picks, and booking checklists in one clean interface.
2. **Structured & Reliable AI Output:** Enforce strict Pydantic JSON schemas and completeness rules (exact day count, 4+ activities/day, 3+ dining picks/day) with multi-provider failover.
3. **Interactive & Responsive UI/UX:** Provide smooth glassmorphic design, Light & Dark modes, desktop Bento & Editorial layouts, and a native-feeling mobile interface.
4. **Production-Ready Engineering:** Implement thin-view/fat-service Django architecture, JWT rotation with blacklisting, rate limiting, prompt-injection isolation, and automated testing.

---

## 3. Key Features at a Glance

| Category | Features |
|---|---|
| **AI Trip Planning** | Origin/destination inputs, trip duration, traveler count, budget & currency selector (`USD`, `EUR`, `GBP`, `JPY`, `INR`, `CAD`, `AUD`), travel style presets, custom wishlist notes |
| **Dual Roadmap Layouts** | **Bento Grid Cockpit** (single-viewport 5-card dashboard) and **Classic Editorial View** (long-form hero, donut budget, 3D flip cards, split timeline) |
| **Interactive Route Map** | Leaflet + Esri World Street Map tiles (light/dark true-color pins), dashed full-day route line, solid Cobalt active leg, click-to-focus markers, live `km` & duration updates per day and travel mode |
| **Per-Day Timeline & Return Flights** | Selecting `Day 1..N` updates the timeline with that day's real stops; selecting the final day adds a clickable **Return Flight** card opening a **Return Flight Options** booking modal |
| **Ticket Deck & Flip Cards** | Stacked Apple-Wallet-style boarding pass & hotel cards with Cobalt→Sky header, multi-stop airport route parsing (`COK → AMS`), SVG barcode, 3D flip insider tips, and Google Flights links |
| **Live Budget Engine** | Real-time recalculation of total trip cost, flight share, stay total (`pricePerNight × nights`), dining, and transit whenever a traveler swaps flights or hotels |
| **Origin → Destination Hero Gallery** | Auto-cycling hero cover showing 1–2 **Origin** photos followed by 1–2 **Destination** photos with smooth 60fps `scale`/`opacity` transitions and clickable slide dots |
| **Unique Media Resolver** | Per-trip image deduplication, blocked stock-keyword filtering, activity keyword matching (check-in, spa, cycling, museums, canals), and diverse culinary fallback pools |
| **Auth & Saved Trips** | Passwordless 6-digit Magic OTP **and** username/email + password auth, saved trip history modal, guest trip support, and email roadmap dispatch |
| **Cross-Device UX** | Dedicated mobile top glass pills, bottom frosted dock, full-height iOS trip switcher sheet, mobile settings screen, and persistent Dark Obsidian / Ice White theme |

---

## 4. Full-Stack Technology Stack

### Frontend (`Waypoint/`)
| Layer | Package / Tool | Version | Purpose |
|---|---|---|---|
| UI Library | `react` / `react-dom` | `19.3.1` | Component-driven SPA UI |
| Build Tool | `vite` | `8.3.6` | Fast dev server, HMR, production bundling |
| Styling | `tailwindcss` + `@tailwindcss/vite` | `4.3.5` | Utility-first CSS, Dark mode, glassmorphism |
| UI Components | `antd` + `@ant-design/icons` | `6.7.1` / `6.3.4` | Theme ConfigProvider, toast messages, form primitives |
| Icons | `lucide-react` | `1.74.0` | Crisp geometric vector icons |
| Interactive Maps | `leaflet` | `1.9.4` | Interactive route map, polylines, markers, bounds zooming |
| Linting | `oxlint` | `1.90.0` | Ultra-fast JS/JSX linting |

### Backend (`Waypoint Backend/`)
| Layer | Package / Tool | Version | Purpose |
|---|---|---|---|
| Runtime | Python | `3.14.4` | Language runtime (inside `./venv`) |
| Web Framework | `Django` | `6.1.3` | Core web framework, ORM, Admin, Migrations |
| REST API | `djangorestframework` | `3.18.3` | API views, serializers, permissions, throttling |
| Auth Tokens | `djangorestframework-simplejwt` | `5.5.1` | JWT access/refresh tokens + rotation + blacklist |
| CORS | `django-cors-headers` | `4.9.0` | Cross-origin access for React frontend (`localhost:5173`) |
| Database | PostgreSQL + `psycopg[binary]` | `3.3.9` | Persistent relational + JSONB storage (`waypoint_db`) |
| DB Config | `dj-database-url` | `3.1.2` | Parses `DATABASE_URL` environment variable |
| Primary AI | `google-genai` | `3.5.0` | Google Gemini API + optional Google Search grounding |
| Secondary AI | `groq` | `1.7.0` | Groq LPU inference fallback (`llama-3.3-70b-versatile`) |
| Validation | `pydantic` | `2.14.3` | Strict JSON schema validation for AI outputs |
| Env Loading | `python-dotenv` | `1.2.4` | Loads `.env` configuration at startup |

---

## 5. End-to-End System Architecture

```mermaid
flowchart TB
    subgraph Client["Waypoint Frontend (React 19 + Vite 8 + Tailwind v4)"]
        UI["Pages & Layouts<br/>Overview · Planner · Roadmap · Settings"]
        Bento["Bento Cockpit<br/>Hero Slideshow · Timeline · Ticket Deck · Leaflet Map"]
        Editorial["Classic Editorial View<br/>Hero · Budget Donut · 3D Flip Cards · Timeline"]
        Mobile["Mobile Chrome<br/>Glass Top Pills · Bottom Dock · iOS Switcher"]
        AuthCtx["AuthContext (React Context)"]
        Services["apiClient.js · authApi.js · tripApi.js"]
        Photos["travelPhotos.js<br/>Origin→Dest Gallery & Unique Fallbacks"]
    end

    subgraph Backend["Waypoint Backend (Django 6.1 + DRF 3.18)"]
        Views["views.py (Thin HTTP Layer)"]
        Serializers["serializers.py (Input/Output Validation)"]
        Svc["services.py (Business Logic & AI Orchestration)"]
        Selectors["selectors.py (Read-Only DB Queries)"]
        Enrich["enrichment.py<br/>Haversine Distances · Hero Gallery · Dedup · IATA Fixes"]
        Schemas["schemas.py (Pydantic Validation)"]
        Core["core/ (Exceptions · Permissions · Envelope)"]
    end

    subgraph External["External Services & Storage"]
        PG[("PostgreSQL 18<br/>(waypoint_db)")]
        Gemini["Google Gemini<br/>(gemini-3.5-flash cascade)"]
        Groq["Groq LPU Fallback<br/>(llama-3.3-70b-versatile)"]
        SMTP["Gmail SMTP / Console Email"]
        Esri["Esri World Street Map Tiles<br/>(Leaflet, zero API key)"]
    end

    UI --> Bento & Editorial & Mobile
    Bento --> Esri
    Bento & Editorial --> Photos
    UI --> AuthCtx --> Services
    Services -- "REST JSON + Bearer JWT" --> Views
    Views --> Serializers & Svc & Selectors
    Svc --> Schemas & Enrich
    Svc --> Gemini & Groq & SMTP
    Svc & Selectors --> PG
    Views --> Core -- "{ success, data / error }" --> Services
```

### Clean Separation of Concerns
- **Frontend:** Separates API communication (`src/services/`), global auth state (`src/context/AuthContext.jsx`), reusable media helpers (`src/utils/travelPhotos.js`), responsive mobile shells (`src/components/mobile/`), and desktop roadmap workspaces (`src/components/roadmap/`).
- **Backend:** Strictly follows **Thin Views, Fat Services, Dedicated Selectors**:
  - `views.py` — parses request, calls service/selector, checks permissions, returns JSON envelope.
  - `serializers.py` — validates payloads and normalizes `camelCase` / `snake_case`.
  - `selectors.py` — read-only ORM queries & DB health ping.
  - `services.py` — business logic, atomic transactions, AI orchestration, retries, email formatting.
  - `schemas.py` — Pydantic models enforcing exact AI JSON output shape.
  - `enrichment.py` — pure deterministic post-processing (Haversine distances, IATA fixes, hero gallery, image dedup).
  - `core/` — shared exceptions, centralized error handler, permissions, response helpers.

---

## 6. Complete Repository Structure

```text
Waypoint/                          # React 19 Frontend
├── index.html
├── package.json
├── vite.config.js
├── BACKEND_INSTRUCTIONS.md        # Frontend-to-backend integration contract spec
├── WAYPOINT_COMPLETE_PROJECT_REPORT.md  # This complete college report
└── src/
    ├── main.jsx                   # React entrypoint
    ├── App.jsx                    # Root state, theme, currency, layout, tab routing, checklist
    ├── App.css / index.css        # Tailwind v4 styles, glassmorphism, animations, Leaflet tile filters
    ├── context/
    │   └── AuthContext.jsx        # Global JWT auth state, session hydration, modal counter
    ├── services/
    │   ├── apiClient.js           # Fetch wrapper, Bearer JWT injection, envelope unwrapping, 401 handler
    │   ├── authApi.js             # register, login, requestOTP, verifyOTP, getMe, localStorage helpers
    │   └── tripApi.js             # generateTrip, getSavedTrips, getTripDetail, emailRoadmap
    ├── utils/
    │   ├── travelPhotos.js        # Origin→Dest hero gallery, unique activity & dining photo resolvers
    │   └── toast.js               # Notification helper
    ├── data/
    │   └── sampleTokyoTrip.js     # Built-in interactive Tokyo demo roadmap
    ├── types/
    │   └── trip.ts                # Trip TypeScript shape documentation
    └── components/
        ├── Navbar.jsx             # Desktop floating pill navbar + clean username dropdown
        ├── BackgroundGradients.jsx # Light Ice-White & Dark Midnight-Ocean ambient canvas
        ├── Hero.jsx / ShowcaseSection.jsx / OverviewView.jsx / TabViews.jsx
        ├── TripPlannerView.jsx    # Trip generation form (origin, destination, days, budget, style, notes)
        ├── RoadmapView.jsx        # View switcher (empty / loading / Editorial / Bento / Mobile)
        ├── SettingsView.jsx       # Layout toggle, theme toggle, currency, checklist reset
        ├── LogoModal.jsx          # Branding modal
        ├── auth/
        │   └── AuthModal.jsx      # Magic OTP, Login, and Register modal
        ├── trips/
        │   └── SavedTripsModal.jsx # Saved trip history & instant switcher
        ├── mobile/
        │   ├── MobileTopBar.jsx   # Floating left WAYPOINT pill + right combined Bell | Profile pill
        │   ├── MobileBottomNav.jsx # 4-tab frosted glass dock + standalone search button
        │   ├── MobilePlanSwitcherModal.jsx # Full-height iOS sheet with 2-column cubed trip cards
        │   ├── MobileRoadmapView.jsx # Mobile-optimized roadmap experience
        │   └── MobileSettingsView.jsx # Profile card, level stepper, grouped preference rows
        └── roadmap/
            ├── RoadmapSkeleton.jsx # Thinking-robot loading screen (dynamic pending origin/dest/days)
            ├── RoadmapHeroBanner.jsx # Editorial hero header + dynamic destination badge
            ├── BudgetAllocationCard.jsx # Interactive SVG donut + segmented bar + KPI breakdown
            ├── ManualBookingGrid.jsx # 3D flip boarding passes & hotel cards (multi-stop safe)
            ├── DailyItineraryTimeline.jsx # Split timeline + Golden Hour Amber dining + checklist
            ├── EmailRoadmapModal.jsx # Email dispatch modal (autofills signed-in user)
            └── bento/
                ├── BentoRoadmapWorkspace.jsx # Single-viewport 5-card glass cockpit + modals
                ├── BentoTicketDeckCard.jsx # Apple-Wallet stacked flight/hotel passes + barcode
                ├── BentoRouteMapCard.jsx # Live Leaflet + Esri street map, polylines, per-day km
                └── BentoDetailModal.jsx # Reusable full-circle-close frosted modal shell
```

```text
Waypoint Backend/                  # Django 6.1 REST Backend
├── manage.py
├── requirements.txt
├── .env / .env.example            # Environment variables (.env is gitignored)
├── config/
│   ├── settings/
│   │   ├── base.py                # Core settings: DB, DRF throttling, JWT, CORS, Email, AI keys
│   │   ├── local.py               # Local dev overrides (DEBUG = True)
│   │   └── production.py          # Production hardening (HSTS, SSL, Secure cookies)
│   ├── urls.py                    # Root URL router (/admin/, /api/health/, /api/auth/, /api/trips/)
│   └── wsgi.py                    # WSGI entrypoint
├── core/
│   ├── exceptions.py              # Domain exceptions + custom_exception_handler
│   ├── permissions.py             # IsTripOwner object-level permission
│   └── responses.py               # success_response() / error_response() envelope helpers
├── accounts/
│   ├── admin.py                   # User & read-only EmailOTP admin views
│   ├── models.py                  # Custom User(AbstractUser) + EmailOTP
│   ├── selectors.py               # Read-only user & OTP queries
│   ├── serializers.py             # Register, Login, OTP, User serializers
│   ├── services.py                # Auth, anti-timing login, hashed OTP lifecycle, JWT issuance
│   ├── urls.py / views.py         # /api/auth/* routes with throttle scopes
│   └── tests.py                   # Auth, OTP, JWT blacklist, rate-limit tests
└── trips/
    ├── admin.py                   # TripPlan admin panel
    ├── enrichment.py              # Geocoding validation, Haversine metrics, heroGallery, dedup, IATA
    ├── models.py                  # TripPlan model with JSONField
    ├── schemas.py                 # Pydantic schemas for AI output validation
    ├── selectors.py               # Trip history/detail queries & DB health check
    ├── serializers.py             # camelCase/snake_case request & response serializers
    ├── services.py                # Prompts, Gemini/Groq orchestration, retries, email dispatcher
    ├── urls.py / views.py         # /api/trips/* routes
    └── tests.py                   # AI routing, completeness, enrichment, history, email tests
```

---

## 7. Frontend Architecture (React 19 + Vite 8 + Tailwind v4)

### 7.1 State & Persistence
- **`App.jsx`** manages global navigation (`overview`, `planner`, `roadmap`, `settings`), active `tripData`, `isLoadingTrip`, `pendingTripParams`, `generationPhaseIndex`, and `localStorage`-persisted preferences:
  - `waypoint_theme` (`'light'` | `'dark'`) — toggles `dark` class on `<html>` and syncs Ant Design's `ConfigProvider`.
  - `waypoint_roadmap_layout` (`'editorial'` | `'bento'`).
  - `waypoint_currency` (`'USD'` | `'EUR'` | `'GBP'` | `'JPY'` | `'INR'` | `'CAD'` | `'AUD'`).
  - `waypoint_manual_booking_checklist_v1` (shared live checklist synced across Bento, Editorial, and Settings).
- **`AuthContext.jsx`** hydrates sessions on startup via `GET /api/auth/me/`, tracks open modal count (`waypoint-modal-open` body class for floating navbar fade), and listens for `waypoint_auth_expired` events dispatched by `apiClient.js` on HTTP `401`.

### 7.2 API Client (`src/services/apiClient.js`)
- Base URL: `import.meta.env.VITE_API_URL || 'http://localhost:8000/api'`.
- Automatically attaches `Authorization: Bearer <waypoint_access_token>`.
- Unwraps the backend envelope (`{ success: true, data }` → returns `data`).
- Converts structured errors (`{ success: false, error: { code, message, details } }`) into typed `ApiError` instances.
- Clears stale credentials and triggers `waypoint_auth_expired` on `401`.

### 7.3 Key Frontend UI Modules
1. **Bento Grid Cockpit (`BentoRoadmapWorkspace.jsx`):**
   - Single-viewport desktop grid (`lg:h-[calc(100vh-118px)] lg:max-h-[700px]`, zero scroll) with 5 coordinated cards:
     1. **Origin → Destination Hero Slideshow:** Auto-crossfades 1–2 origin photos into 1–2 destination photos every `4.5s`, with smooth 60fps CSS `opacity, scale, transform` hover zoom (`cubic-bezier(0.22, 1, 0.36, 1)`), short city pill, and clickable dots.
     2. **Per-Day Itinerary Timeline:** Updates dynamically for `Day 1..N` showing that day's real chronological stops + featured dining pick (or clickable **Return Flight** card on the final day that opens the **Return Flight Options** modal).
     3. **Apple-Wallet Ticket Deck (`BentoTicketDeckCard.jsx`):** Stacked flight & hotel passes with Cobalt→Sky selected header, multi-stop route parsing (`parts[parts.length - 1]`), and SVG barcode.
     4. **Day Schedule Fanned Deck:** Interactive stacked stop cards with 3D flip insights and unique non-duplicate photos per stop.
     5. **Interactive Route Map (`BentoRouteMapCard.jsx`):** Live Leaflet + Esri World Street Map canvas with connected dashed full-day polylines, solid Cobalt active leg, true-color numbered markers (Cobalt/Amber), automatic `fitBounds` per day, live `km` & duration metrics, travel mode switcher, floating KPI strip, and Google Maps link.
2. **Classic Editorial View:**
   - **`RoadmapHeroBanner.jsx`:** Sharp architectural header, hairline-divided metadata strip, dynamic destination badge, Cobalt→Sky CTA.
   - **`BudgetAllocationCard.jsx`:** Interactive SVG donut (`strokeWidth="12"`), proportional horizontal segmented bar, and 2×2 KPI tiles.
   - **`ManualBookingGrid.jsx`:** 3D flip boarding passes and hotel cards with live budget recalculation.
   - **`DailyItineraryTimeline.jsx`:** Sticky day-selector bar, split timeline, Golden Hour Amber **Curated Dining**, and live **Booking Checklist** progress bar.
3. **Design System & Material Language:**
   - **Palette:** Cobalt (`#2563eb`) → Sky (`#0284c7`) primary, **Golden Hour Amber** (`#f59e0b`) accent for dining/ratings/highlights, muted Indigo (`#6366f1`) for transit.
   - **Glassmorphism:** Translucent frosted glass panels (`backdrop-blur-2xl backdrop-saturate-[180%]`) with crisp specular inner highlights and balanced light (`#e0f2fe → #f8fbff`) / dark midnight-ocean gradients.
   - **Typography:** Clean tabular numerals (`tabular-nums`) for prices, percentages, distances, times, and stop indices.

---

## 8. Backend Architecture (Django 6.1 + DRF + PostgreSQL)

The backend exposes a clean, versionable REST API with deterministic validation and failure resilience:

- **Request Lifecycle:** HTTP Request → CORS & Throttle Middleware → DRF View (`views.py`) → Input Serializer (`serializers.py`) → Service Layer (`services.py`) → External AI / Enrichment / PostgreSQL → Standard Envelope (`core/responses.py`).
- **Centralized Error Handling:** `core/exceptions.py` catches domain exceptions, DRF validation errors, throttle errors (`429`), auth errors (`401`/`403`), and unexpected errors (`500`), always returning consistent JSON.
- **Django Admin Panel:**
  - `accounts.User` — full `UserAdmin` searchable by username/email.
  - `accounts.EmailOTP` — read-only security audit view (add disabled).
  - `trips.TripPlan` — searchable trip table showing route, days, budget, owner, and full `itinerary_json`.

---

## 9. Database Design (ER Diagram & Models)

```mermaid
erDiagram
    USER ||--o{ TRIP_PLAN : "owns (optional for guest trips)"
    USER {
        bigint id PK
        string username UK
        string email UK
        string password "PBKDF2 hashed or unusable"
        bool is_staff
        bool is_superuser
        bool is_active
        datetime date_joined
    }
    EMAIL_OTP {
        bigint id PK
        string email "indexed"
        string code_hash "PBKDF2 hashed, never plaintext"
        datetime created_at
        datetime expires_at "+10 minutes"
        smallint attempts "max 5"
        bool is_used
    }
    TRIP_PLAN {
        bigint id PK
        bigint user_id FK "nullable (guest trips)"
        string origin
        string destination
        int days
        int members
        decimal budget "nullable"
        string currency "default USD"
        string travel_style
        text extra_notes
        json itinerary_json "validated TripItinerarySchema"
        datetime created_at
    }
```

### Additional Auth Tables
- **`token_blacklist` tables** (`rest_framework_simplejwt.token_blacklist`) store outstanding and blacklisted refresh tokens so rotated tokens cannot be replayed.

### Key Indexing Decisions
- `accounts.EmailOTP`: Composite index on `(email, is_used, expires_at)` for fast active-OTP lookups.
- `trips.TripPlan`: Composite index on `(user, -created_at)` for fast reverse-chronological trip history queries.

---

## 10. API Reference & Standard Envelope

**Local Backend Base URL:** `http://localhost:8000`

### Standard JSON Envelope
```json
// Success
{ "success": true, "data": { ... } }

// Error
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { ... }
  }
}
```

### Endpoint Summary
| Method | URL | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/api/health/` | Public | `300/min` | Pings PostgreSQL and reports connection health |
| `*` | `/admin/` | Admin | — | Django Admin dashboard |
| `POST` | `/api/auth/register/` | Public | `30/min` | Register with username, email & validated password |
| `POST` | `/api/auth/login/` | Public | `30/min` | Login via username/email + password (anti-timing safe) |
| `POST` | `/api/auth/request-otp/` | Public | `30/min` | Invalidates old OTPs, hashes & emails new 6-digit OTP |
| `POST` | `/api/auth/verify-otp/` | Public | `30/min` | Row-locked OTP verification (auto-creates new users) |
| `POST` | `/api/auth/token/refresh/` | Refresh JWT | `300/min` | Rotates refresh token & blacklists old token |
| `GET` | `/api/auth/me/` | Bearer JWT | `600/min` | Returns `{ id, username, email }` |
| `POST` | `/api/trips/generate/` | Optional JWT | `60/hour` | Generates, validates, enriches & saves a `TripPlan` |
| `GET` | `/api/trips/` | Bearer JWT | `600/min` | Lists saved trip summaries owned by current user |
| `GET` | `/api/trips/<id>/` | `IsTripOwner` | `300–600/min` | Full trip detail (owner or guest trip) |
| `POST` | `/api/trips/<id>/email-roadmap/` | `IsTripOwner` | `30/hour` | Emails formatted plain-text roadmap |

### Error Codes (`core/exceptions.py`)
| Code | HTTP | Meaning |
|---|---:|---|
| `VALIDATION_ERROR` | `400` | Bad request field / password validator failure |
| `USER_ALREADY_EXISTS` | `400` | Duplicate username or email |
| `INVALID_OTP` / `OTP_EXPIRED` / `OTP_MAX_ATTEMPTS_EXCEEDED` | `400` | Invalid, expired (>10m), or locked-out (5 tries) OTP |
| `OTP_NOT_FOUND` | `404` | No active unused OTP for that email |
| `NOT_AUTHENTICATED` / `AUTHENTICATION_FAILED` | `401` | Missing, invalid, or blacklisted JWT |
| `PERMISSION_DENIED` | `403` | Cross-user trip access denied |
| `TRIP_NOT_FOUND` | `404` | Trip ID does not exist |
| `RATE_LIMIT_EXCEEDED` | `429` | DRF throttle triggered (`Retry-After` header included) |
| `AI_SERVICE_ERROR` | `502` | Both primary and fallback AI providers failed |
| `INTERNAL_SERVER_ERROR` | `500` | Unexpected unhandled exception |

---

## 11. Authentication & User System (Hybrid Password + Magic OTP)

- **Access Token Lifetime:** `60 minutes` · **Refresh Token Lifetime:** `7 days`.
- **Rotation & Blacklisting:** Enabled (`ROTATE_REFRESH_TOKENS = True`, `BLACKLIST_AFTER_ROTATION = True`). Replaying an old refresh token returns `401 AUTHENTICATION_FAILED`.
- **Passwordless Magic OTP:**
  - Uses CSPRNG (`secrets.randbelow`) for 6-digit code generation.
  - Stored hashed with PBKDF2 (`make_password`), never plaintext.
  - Auto-creates new accounts with username `{email_prefix}_{4_char_hex}` and an unusable password.
  - Row-locked inside `transaction.atomic()` with `select_for_update()`. Failed attempt increments commit **before** raising `InvalidOTPError` so brute-force tracking cannot roll back.
- **Anti-Timing Login Protection:** Runs a dummy PBKDF2 hash when a login identifier is unknown so response timing matches real wrong-password checks.
- **Password Validators:** Enforces Django's similarity, minimum length (8), common password, and numeric-only validators on registration.

---

## 12. AI Itinerary Generation Engine (Gemini + Groq Fallback)

### Routing Strategy
- **Primary AI:** Google Gemini (`gemini-3.5-flash`) with automatic cascade:
  `gemini-3.5-flash` → `gemini-3.5-flash-lite` → `gemini-3.8-flash`
- **Secondary Fallback:** Groq (`llama-3.3-70b-versatile`, `max_tokens=8192`)
- **Long Trips (`days > 7`):** Always routed to Gemini first, with Groq as fallback.

```mermaid
flowchart TD
    Start["generate_trip_itinerary()"] --> Order["_select_provider_order(days)"]
    Order --> Primary["Primary: Gemini"]
    Primary --> StratA["Strategy A: Search Grounding + JSON Schema"]
    StratA -- "OK" --> Validate["Pydantic + Completeness Check<br/>(exact days, 4+ activities, 3+ meals)"]
    StratA -- "429 / Error" --> StratB["Strategy B: Structured JSON (no search)"]
    StratB -- "OK" --> Validate
    StratB -- "Error / 503" --> NextModel["Cascade Gemini Models:<br/>3.5-flash -> 3.5-flash-lite -> 3.8-flash"]
    NextModel -- "All fail" --> Fallback["Secondary: Groq (llama-3.3-70b-versatile)"]
    Fallback --> Validate
    Validate -- "Incomplete" --> Retry["Single Retry with Correction Prompt"]
    Retry -- "Pass" --> Enrich["post_process_itinerary()"]
    Validate -- "Pass" --> Enrich
    Fallback -- "Also fails" --> Err["Raise AIServiceError (502)"]
```

### Completeness & Prompt Safeguards
- **`MIN_ACTIVITIES_PER_DAY = 4`** (Morning, Midday, Afternoon, Evening).
- **`MIN_RESTAURANTS_PER_DAY = 3`** (Breakfast/Cafe, Lunch, Dinner).
- **Exact Day Count:** `len(itinerary.days) == expected_days`.
- **Prompt Injection Isolation:** Untrusted `extra_notes` strip closing XML tags and are wrapped inside `<traveler_notes>...</traveler_notes>`.
- **Groq JSON Stability:** Supplies a concrete JSON example instead of raw Pydantic `$defs` schema JSON.

---

## 13. Data Enrichment, Mapping & Media Pipeline

Both the backend (`trips/enrichment.py`) and frontend (`src/utils/travelPhotos.js`, `BentoRouteMapCard.jsx`) cooperate to guarantee crisp, accurate data:

### 13.1 Coordinates & Haversine Distance Calculation
- **Backend:** Validates `lat`/`lng` (finite, `-90..90`/`-180..180`, rejects `(0,0)`), then computes consecutive leg metrics:
  | Straight-Line Distance | Assigned Mode | Road Multiplier | Speed |
  |---|---|---|---|
  | `<= 1.5 km` | `walking` | `1.25×` | `4.8 km/h` |
  | `1.5 – 12.0 km` | `transit` | `1.40×` | `20.0 km/h` |
  | `> 12.0 km` | `driving` | `1.30×` | `32.0 km/h` |
- Populates `distanceFromPrevKm`, `durationFromPrevMin`, `travelModeFromPrev`, `totalDistanceKm`, and `estimatedTravelMinutes`.
- **Frontend Map:** Plots live pins on **Leaflet + Esri World Street Map** tiles with graceful city-center coordinate fallback when backend `lat`/`lng` are missing, automatically upgrading to exact GPS pins whenever Django returns them.

### 13.2 Origin → Destination Hero Gallery (`heroGallery`)
- Combines **1–2 Origin photos** followed by **1–2 Destination photos** (`url`, `label`, `title`, `type: "origin" | "destination"`).
- Deduplicates URLs and syncs backward-compatible `heroImage` to the primary destination photo.

### 13.3 Unique, Relevant Photography & Blocked Keywords
- Backend maintains a per-trip `used_image_urls` set so no two stops reuse the same URL, blocks irrelevant stock tags (`cardboard`, `boxes`, `warehouse`, `shipping`, `office`, `document`, `placeholder`), and enriches query templates for check-ins, transfers, dining, and landmarks.
- Frontend reinforces this with slot-indexed unique fallback pools (`ACTIVITY_UNIQUE_POOL` and `RESTAURANT_UNIQUE_POOL`) plus keyword matching for `check-in`, `spa`, `wellness`, `bike`, `canal`, `museum`, `pancake`, `farm-to-table`, etc.

### 13.4 Real IATA Airport Code Fixing
- Maps common regions/countries/cities to real airport codes (`Kerala → COK`, `Taiwan → TPE`, `Japan → HND`, `France → CDG`).
- Fixes fake 3-letter codes (`KER → COK`, `TAI → TPE`, `JAP → HND`, `SWI → ZRH`, `NET → AMS`, `KOR → ICN`, `THA → BKK`).
- Preserves multi-leg routes cleanly (e.g., `"COK → DXB → TPE"` instead of duplicating `"→ Taiwan"`).

---

## 14. Email Delivery System

Configured automatically in `config/settings/base.py`:
- **Production / Gmail SMTP:** Enabled when `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD` are set (`smtp.gmail.com:587`, TLS).
- **Local Dev:** Automatically switches to Django's console email backend, printing OTP codes and roadmaps to the terminal.
- `format_trip_email_content(trip)` generates a clean plain-text itinerary containing summary, budget breakdown, flight/hotel options with booking links, and day-by-day activities & dining picks.

---

## 15. Security & Hardening Controls

| Control | Implementation |
|---|---|
| **Rate Limiting** | `AnonRateThrottle` (`300/m`), `UserRateThrottle` (`600/m`), `ScopedRateThrottle` (`auth_login: 30/m`, `auth_register: 30/m`, `otp_request: 30/m`, `otp_verify: 30/m`, `trip_generate: 60/h`, `email_roadmap: 30/h`) |
| **Password Security** | Django `validate_password()` on registration + PBKDF2 hashing |
| **OTP Security** | CSPRNG generation, PBKDF2 hash storage, 10-min expiry, row-locked 5-attempt cap |
| **JWT Security** | 60-min access, 7-day refresh, rotation + DB blacklisting |
| **Anti-Enumeration** | Dummy PBKDF2 hash computed for nonexistent login identifiers |
| **Prompt Injection Defense** | `<traveler_notes>` XML sandboxing & closing-tag stripping |
| **Object-Level Auth** | `IsTripOwner` permission on trip detail & email endpoints |
| **Production Hardening** | `DEBUG=False`, strict `ALLOWED_HOSTS`, required `SECRET_KEY`, SSL redirect, 1-year HSTS, `HttpOnly`/`Secure`/`Lax` cookies, `X_FRAME_OPTIONS='DENY'`, `SECURE_CONTENT_TYPE_NOSNIFF=True` |
| **CORS Protection** | Explicitly scoped to `localhost:5173` / `127.0.0.1:5173` or `CORS_ALLOWED_ORIGINS` |

---

## 16. Testing & Verification (64 Automated Tests)

### Backend Test Suite
Latest result: **`Ran 64 tests in 10.069s — OK`** (`manage.py check` — `0 issues`).

| Test Class | Coverage |
|---|---|
| `accounts.tests.ClassicAuthTests` | Registration, duplicates, password policy, username/email login, invalid credentials |
| `accounts.tests.EmailOTPAuthTests` | Request, old-OTP invalidation, auto-signup, login, attempts, 5-try lockout, expiry, reuse |
| `accounts.tests.ProtectedMeEndpointTests` | `/api/auth/me/` auth enforcement |
| `accounts.tests.TokenRefreshAndBlacklistTests` | Refresh rotation + replay rejection |
| `accounts.tests.SecurityRateLimitTests` | `429 RATE_LIMIT_EXCEEDED` + `Retry-After` header |
| `trips.tests.HealthCheckTests` | `/api/health/` DB ping envelope |
| `trips.tests.AIProviderOrchestrationTests` | Gemini primary, Groq fallback, >7d routing, retry logic, completeness checks, booking URLs |
| `trips.tests.TripGenerationTests` | Validation, guest/auth generation, DB persistence, `502` mapping |
| `trips.tests.TripHistoryAndDetailTests` | User isolation, guest detail, cross-user `403`, missing `404` |
| `trips.tests.TripEmailRoadmapTests` | Auth/guest dispatch, missing email `400`, missing trip `404` |
| `trips.tests.ItineraryEnrichmentTests` | Haversine metrics, coord cleanup, `heroGallery`, image dedup, blocked keywords, IATA fixes |

### Frontend Verification
- **Production builds (`vite build`):** Consistently clean (`~430–470 ms`).
- **Linting (`oxlint`):** Verified across modified components.
- **End-to-End Playwright Checks:** Verified zero runtime errors (`PAGE_ERRORS: 0`), desktop Bento single-viewport fit (`1366×768`), Editorial view light/dark rendering, mobile floating glass pills (`393×852`), live Leaflet route map switching (`Day 1: 15.4 km` → `Day 2: 16.9 km` → `Day 4: 20.5 km`), Return Flight modal & outer-edge `X` hit target, and smooth CSS `scale` hover transitions.

---

## 17. Setup, Run & Common Commands

### Frontend (`Waypoint/`)
```bash
npm install
npm run dev      # Starts Vite dev server at http://localhost:5173/
npm run lint     # Runs oxlint
npm run build    # Creates optimized production bundle in dist/
```

### Backend (`Waypoint Backend/`)
```bash
# Start local development server
./venv/bin/python manage.py runserver 0.0.0.0:8000

# System & production security checks
./venv/bin/python manage.py check
SECRET_KEY="..." ALLOWED_HOSTS="api.example.com" ./venv/bin/python manage.py check --deploy --settings=config.settings.production

# Database migrations
./venv/bin/python manage.py makemigrations
./venv/bin/python manage.py migrate

# Run full automated test suite (64 tests)
./venv/bin/python manage.py test

# Quick API health check
curl -s http://localhost:8000/api/health/ | python3 -m json.tool
```

### Key Environment Variables (Backend `.env`)
| Variable | Default / Example | Purpose |
|---|---|---|
| `SECRET_KEY` | `<50+ random chars>` | Django signing key |
| `DEBUG` | `True` (local) / `False` (prod) | Debug mode |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/waypoint_db` | PostgreSQL URI |
| `AI_PROVIDER` | `gemini` | Primary AI provider |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | `gemini-3.5-flash` | Primary AI key & model |
| `GROQ_API_KEY` / `GROQ_MODEL` | `llama-3.3-70b-versatile` | Fallback AI key & model |
| `EMAIL_HOST` / `EMAIL_PORT` | `smtp.gmail.com` / `587` | SMTP server |
| `EMAIL_HOST_USER` / `EMAIL_HOST_PASSWORD` | *(blank = console)* | Email credentials |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend origins |

---

## 18. Known Limitations & Future Scope

1. **Live Media & Geocoding API Integration:** Currently `trips/enrichment.py` validates/deduplicates LLM-returned URLs & coordinates (backed by curated frontend fallbacks). Integrating live **Unsplash/Pexels** and **Google Places/Geocoding/Nominatim** APIs will guarantee real-time photos and exact street pins on every stop.
2. **Gemini Search Grounding Quota:** Strategy A (live web search grounding) can hit `429 RESOURCE_EXHAUSTED` on free-tier keys, falling back cleanly to Strategy B (structured JSON generation).
3. **Guest Trip Share Tokens:** Guest trips (`user=None`) currently use sequential integer IDs (`GET /api/trips/<id>/`). Replacing public lookup with a random UUID `share_token` will eliminate IDOR scraping risk in production.
4. **Unauthenticated Email Endpoint Hardening:** Currently rate-limited (`30/hour`). Before public launch, restrict to authenticated users or add CAPTCHA protection.
5. **Interactive Frontend Map Enhancements:** Adding true road-snapped routing polylines via OSRM/Mapbox Directions API will turn straight stop-to-stop segments into exact street-level turn-by-turn paths.
6. **Multi-User Collaboration & PDF Export:** Future versions can support shared editable itineraries, real-time expense splitting, and one-click downloadable PDF travel booklets.

---

## 19. Conclusion

**Waypoint** demonstrates a complete, modern full-stack software engineering architecture uniting an expressive, responsive **React 19 + Tailwind v4 + Leaflet** frontend with a resilient, security-hardened **Django 6.1 + DRF + PostgreSQL** backend and **dual-AI orchestration (Gemini + Groq)**. Every layer—from hybrid password/OTP JWT authentication and prompt-injection defenses to Pydantic schema validation, Haversine distance routing, and 64 automated backend tests—is cleanly structured, documented, and ready for academic review and production evolution.
