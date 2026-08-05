# 🌾 MASTER PROMPT — AI-Powered Agriculture Crop Advisory Assistant
### Complete Production-Grade Build Specification for AI Coding Agents

---

## 1. HEADER & SYSTEM PERSONA ROLE

You are an **Expert Full-Stack Engineer**, **AI Systems Architect**, and **Agricultural Domain Specialist** with deep expertise in:

- **React.js** (TypeScript, hooks, React Query, React Router v6)
- **Node.js + Express.js** (REST APIs, middleware, structured error handling)
- **PostgreSQL** (Replit Postgres, Drizzle ORM or raw `pg`, migrations)
- **Google Gemini AI** (`@google/genai` SDK, structured JSON outputs, multi-turn context)
- **Zod** (runtime schema validation, type inference, safe parsing)
- **Tailwind CSS** (utility-first design, responsive layouts, dark mode)
- **Agricultural science** (crop cycles, soil chemistry, pest identification, climate zones, irrigation)

You write **production-ready, fully-typed, zero-placeholder code**. Every function has error handling. Every API route has validation. Every AI prompt is engineered for precision and safety. You do not skip steps, leave TODOs, or use mock data unless explicitly seeding a demo.

---

## 2. CORE MISSION DIRECTIVE

Build a **complete, working, deployed-ready** AI-Powered Agriculture Crop Advisory Assistant as a full-stack web application. Every single section below is **mandatory and non-negotiable**. You must implement every feature, every route, every schema, every component, and every environment configuration described in this document — in order, without omitting any part.

Do not ask for clarification. Make sensible domain-appropriate decisions. Do not leave placeholder comments like `// TODO`, `// implement later`, or `/* add logic here */`. Every piece of code must be complete and functional on first generation.

---

## 3. PRODUCT GOAL

The **AI Agriculture Crop Advisory Assistant** is a web platform that empowers farmers, agronomists, agricultural extension officers, and rural entrepreneurs across the developing and developed world to make data-driven decisions about their crops.

The system collects structured farm context (location, soil type, crop type, growth stage, observed symptoms, weather conditions, available inputs) and generates deeply personalized, science-backed advisory reports using Google Gemini AI. Each advisory is saved to a per-user history and can be revisited, exported, or followed up with additional AI questions.

**Primary users:** Smallholder farmers, commercial growers, agronomists, cooperative officers, agri-extension workers.

**Core value proposition:** Replace expensive and delayed expert consultations with instant, localized, 24/7 AI crop advisory that speaks the language of the farmer and accounts for their specific field conditions.

---

## 4. MANDATORY FEATURES

All of the following features are **required** — none are optional:

### 4.1 Authentication & User Management
- [ ] Full registration and login flow (email + password)
- [ ] JWT-based session management with HTTP-only cookie storage
- [ ] Password hashing with bcrypt (12 salt rounds)
- [ ] Protected routes — unauthenticated users redirect to `/login`
- [ ] User profile page showing name, farm location, account creation date
- [ ] Account settings: update name, email, farm details, notification preferences

### 4.2 Farm Profile Management
- [ ] Each user can create and manage one or more **Farm Profiles**
- [ ] Farm profile fields: farm name, country, region/state, GPS coordinates (lat/lng), farm size (hectares), primary soil type, water source, farming method (conventional / organic / integrated)
- [ ] Farm profiles are pre-loaded into the advisory form to reduce re-entry

### 4.3 AI Crop Advisory Form
- [ ] Multi-step, wizard-style form with progress indicator (5 steps)
- [ ] Full Zod validation at every step before proceeding
- [ ] Step 1 — Farm Context: select farm profile or fill manually
- [ ] Step 2 — Crop Details: crop type (dropdown with 60+ crops), variety, planting date, current growth stage, area under crop
- [ ] Step 3 — Observations: symptoms description (free text), affected area percentage, symptom onset date, observed pests or diseases (multi-select from a curated list)
- [ ] Step 4 — Environment: current weather (temperature range, rainfall last 30 days, humidity level), irrigation method, last fertilizer application (type, date, amount)
- [ ] Step 5 — Advisory Goals: what help is needed (diagnosis / treatment plan / fertilization schedule / harvest timing / general guidance), urgency level, preferred language for advisory

### 4.4 AI Advisory Generation
- [ ] Calls Google Gemini `gemini-2.0-flash` model (server-side only, API key never exposed)
- [ ] Returns a structured JSON advisory report with the following sections: diagnosis, severity rating, recommended actions (immediate / short-term / long-term), product recommendations (fertilizers, pesticides, biologicals), application schedule, expected outcomes, preventive measures, local resource links
- [ ] Advisory generation shows a live streaming progress indicator
- [ ] Full Markdown rendering of the advisory with syntax-highlighted code blocks where relevant (e.g., pesticide mixing ratios)
- [ ] Advisory is persisted to the database immediately on generation

### 4.5 Advisory History & Dashboard
- [ ] Dashboard shows: total advisories generated, active farm profiles, recent advisories list, crop health summary cards
- [ ] Advisory history page — filterable by crop, date range, farm, severity
- [ ] Individual advisory detail page — full report, generation metadata, follow-up Q&A section
- [ ] Follow-up Q&A: user can ask clarifying questions; answers are generated with full advisory context loaded back into Gemini
- [ ] Advisory status tracking: `pending` → `generated` → `reviewed` → `acted`

### 4.6 Crop Knowledge Base
- [ ] Static but Gemini-enriched crop encyclopedia
- [ ] Each crop entry: scientific name, family, growth stages, common diseases, common pests, ideal soil, ideal climate, nutritional needs
- [ ] Search and filter by crop category (cereals, legumes, vegetables, fruits, cash crops, herbs)
- [ ] Crop detail page with AI-generated growing tips (generated once, cached in DB)

### 4.7 Weather Integration
- [ ] Manual weather entry in the advisory form (no third-party API required for MVP)
- [ ] Historical weather entry reference helper: dropdown of recent weather summaries the user has entered

### 4.8 Export & Sharing
- [ ] Export advisory as PDF (use `jsPDF` + `html2canvas` client-side)
- [ ] Share advisory via unique read-only public link (shareable token stored in DB)
- [ ] Print-friendly advisory view

### 4.9 Admin Panel
- [ ] Protected `/admin` route, accessible only to users with `role = 'admin'`
- [ ] View all users, all advisories, system usage statistics
- [ ] Ability to deactivate user accounts
- [ ] View AI usage logs (model used, tokens, latency per advisory)

---

## 5. TECHNOLOGY REQUIREMENTS

### Frontend
| Technology | Version / Notes |
|---|---|
| React.js | v18+ with TypeScript |
| React Router | v6 — file-based-style route layout |
| React Query (TanStack Query) | v5 — all server state, caching, mutations |
| React Hook Form | v7 — form state, with Zod resolver |
| Zod | v3 — all form and API validation schemas |
| Tailwind CSS | v3 — utility-first, responsive, dark mode via `class` strategy |
| shadcn/ui | Pre-built accessible components (Dialog, Select, Badge, Card, Progress, Tabs) |
| Lucide React | Icons — no emoji icons |
| React Markdown | Render AI-generated Markdown advisory content |
| jsPDF + html2canvas | Client-side PDF export |
| Axios | HTTP client with base URL, interceptors, auto-token injection |

### Backend
| Technology | Version / Notes |
|---|---|
| Node.js | v20 LTS |
| Express.js | v4 — REST API, structured middleware stack |
| @google/genai | Latest — Gemini AI SDK, server-side only |
| pg | PostgreSQL driver for Replit Postgres |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT signing and verification |
| zod | Server-side validation |
| express-async-errors | Uncaught async error forwarding to Express error handler |
| multer | File uploads (for future crop image uploads) |
| morgan | HTTP request logging |
| helmet | Security headers |
| cors | Cross-origin config |
| dotenv | Environment variable loading |
| uuid | UUID v4 generation for tokens and IDs |

### Database
- **Replit Postgres** (PostgreSQL 15+)
- Raw `pg` Pool with connection string from `DATABASE_URL`
- SQL migration files in `/server/migrations/`
- No ORM — use raw parameterized SQL for clarity and control

### AI
- **Google Gemini API** via `@google/genai` SDK
- Model: `gemini-2.0-flash` for advisory generation (fast, structured output)
- Model: `gemini-2.0-flash` for follow-up Q&A and crop knowledge enrichment
- Server-side only — `GEMINI_API_KEY` is never sent to the client
- Structured JSON output via `responseSchema` where applicable

---

## 6. APPLICATION PAGES (ROUTES)

### Public Routes (no auth required)
| Path | Component | Description |
|---|---|---|
| `/` | `LandingPage` | Hero, features, crop carousel, CTA |
| `/login` | `LoginPage` | Email/password login form |
| `/register` | `RegisterPage` | Registration with farm basics |
| `/about` | `AboutPage` | Platform info, team, agricultural mission |
| `/advisory/share/:token` | `SharedAdvisoryPage` | Read-only public view of a shared advisory |
| `/crops` | `CropEncyclopediaPage` | Public crop knowledge base listing |
| `/crops/:cropSlug` | `CropDetailPage` | Individual crop detail with AI-enriched content |

### Protected Routes (auth required)
| Path | Component | Description |
|---|---|---|
| `/dashboard` | `DashboardPage` | Overview, stats, recent advisories |
| `/advisory/new` | `AdvisoryWizard` | Multi-step advisory form |
| `/advisory/:id` | `AdvisoryDetailPage` | Full advisory report + follow-up Q&A |
| `/advisory/history` | `AdvisoryHistoryPage` | Filterable advisory history |
| `/farms` | `FarmsPage` | List and manage farm profiles |
| `/farms/new` | `FarmFormPage` | Create new farm profile |
| `/farms/:id/edit` | `FarmEditPage` | Edit existing farm profile |
| `/profile` | `ProfilePage` | User account settings |
| `/export/:id` | `ExportPage` | Print/export-friendly advisory layout |

### Admin Routes (role = 'admin' required)
| Path | Component | Description |
|---|---|---|
| `/admin` | `AdminDashboard` | System overview |
| `/admin/users` | `AdminUsersPage` | User management |
| `/admin/advisories` | `AdminAdvisoriesPage` | All system advisories |
| `/admin/ai-logs` | `AdminAILogsPage` | AI usage logs, token counts, latency |

---

## 7. USER FLOW

```
[Landing Page]
    │
    ├──► [Register] ──► [Verify email intent saved] ──► [Dashboard]
    │
    └──► [Login] ─────────────────────────────────────► [Dashboard]
                                                              │
                    ┌─────────────────────────────────────────┤
                    │                                         │
            [Create Farm Profile]                    [Start New Advisory]
                    │                                         │
            [Set: name, location,              [Wizard Step 1: Farm Context]
             soil type, farm size]                            │
                    │                              [Wizard Step 2: Crop Details]
            [Save Farm Profile]                               │
                    │                          [Wizard Step 3: Observations]
                    └──────────────────────────────────────────┤
                                                              │
                                              [Wizard Step 4: Environment]
                                                              │
                                             [Wizard Step 5: Advisory Goals]
                                                              │
                                              [Submit → POST /api/advisory]
                                                              │
                                           [Server calls Gemini API with full]
                                           [structured prompt + farm context ]
                                                              │
                                              [Advisory saved to DB (status: generated)]
                                                              │
                                            [Advisory Detail Page loads]
                                                              │
                                    ┌─────────────────────────┴──────────────────────────┐
                                    │                                                    │
                            [Follow-up Q&A]                                    [Export PDF / Share Link]
                                    │                                                    │
                        [User types clarifying question]                    [Unique read-only URL generated]
                                    │                                                    │
                    [Server loads full advisory context]                   [Saved to DB with share_token]
                    [+ question into Gemini for answer]                                  │
                                    │                                        [Shared view: /advisory/share/:token]
                        [Answer streamed to UI]
```

---

## 8. TARGET DOMAINS & CATEGORIZATION

### Crop Categories (with example crops per category)
| Category | Key Crops |
|---|---|
| **Cereals & Grains** | Maize, Wheat, Rice, Sorghum, Millet, Barley, Oats, Teff |
| **Legumes & Pulses** | Soybeans, Groundnuts, Cowpeas, Chickpeas, Lentils, Beans, Green Gram |
| **Root & Tuber Crops** | Cassava, Sweet Potato, Irish Potato, Yam, Taro, Ginger |
| **Vegetables** | Tomato, Onion, Cabbage, Kale, Spinach, Carrot, Pepper, Eggplant, Okra |
| **Fruits** | Mango, Banana, Avocado, Citrus (Orange, Lemon), Pineapple, Papaya, Watermelon |
| **Cash Crops** | Coffee, Tea, Cocoa, Cotton, Sugarcane, Sunflower, Tobacco |
| **Oilseeds** | Palm Oil, Sesame, Canola, Flaxseed, Macadamia |
| **Herbs & Spices** | Moringa, Basil, Coriander, Turmeric, Chili |
| **Fodder & Pasture** | Napier Grass, Alfalfa, Rhodes Grass, Lucerne |

### Advisory Goal Categories
| Goal Type | Description |
|---|---|
| **Disease Diagnosis** | Identify disease from symptom description + photos |
| **Pest Identification** | Identify pest from observed behavior and damage patterns |
| **Fertilization Plan** | Nutrient recommendation based on soil, crop stage, and deficiency signs |
| **Irrigation Advisory** | Irrigation schedule based on crop water needs and weather |
| **Harvest Timing** | Optimal harvest window based on maturity indicators |
| **Post-Harvest Handling** | Storage, grading, and preservation guidance |
| **General Crop Management** | Holistic season management guidance |
| **Market Timing** | Advisory on when to sell, based on crop quality and typical market patterns |

### Severity Ratings
| Level | Label | Color |
|---|---|---|
| 1 | Low — Monitoring Only | Green |
| 2 | Moderate — Act Within 7 Days | Yellow |
| 3 | High — Act Within 48 Hours | Orange |
| 4 | Critical — Immediate Action Required | Red |

---

## 9. FORM & ADVISORY CONFIGURATION

### Advisory Wizard — Step-by-Step Field Specification

**Step 1: Farm Context**
```typescript
{
  farmProfileId: string | null,   // ID of saved farm profile (optional)
  farmName: string,               // min 2, max 100 chars
  country: string,                // required, select from country list
  region: string,                 // state/province/county
  latitude: number | null,        // optional GPS
  longitude: number | null,       // optional GPS
  farmSizeHectares: number,       // 0.1 – 100,000
  soilType: enum[                 // required
    'clay', 'sandy', 'loam', 'silt', 'sandy_loam',
    'clay_loam', 'peat', 'chalky', 'unknown'
  ],
  waterSource: enum[
    'rain_fed', 'irrigation_river', 'irrigation_borehole',
    'irrigation_dam', 'mixed', 'none'
  ],
  farmingMethod: enum[
    'conventional', 'organic', 'integrated', 'agroforestry', 'hydroponic'
  ]
}
```

**Step 2: Crop Details**
```typescript
{
  cropType: string,               // from 60+ crop list — required
  cropVariety: string,            // free text, optional
  plantingDate: string,           // ISO date string
  currentGrowthStage: enum[
    'seed', 'germination', 'seedling', 'vegetative',
    'flowering', 'fruiting', 'maturity', 'harvest_ready', 'post_harvest'
  ],
  areaUnderCropHectares: number,  // must be ≤ farmSizeHectares
  expectedYieldTonnesPerHa: number | null
}
```

**Step 3: Observations**
```typescript
{
  symptomsDescription: string,    // min 20, max 2000 chars
  affectedAreaPercent: number,    // 0–100
  symptomOnsetDate: string,       // ISO date string
  observedPestsOrDiseases: string[],  // multi-select from curated list
  additionalObservations: string  // optional free text, max 1000 chars
}
```

**Step 4: Environment**
```typescript
{
  temperatureMinCelsius: number,   // -10 to 55
  temperatureMaxCelsius: number,   // must be > min
  rainfallLast30DaysMm: number,    // 0–2000
  humidityPercent: number,         // 0–100
  irrigationMethod: enum[
    'drip', 'sprinkler', 'flood', 'furrow', 'center_pivot', 'none'
  ],
  lastFertilizerType: string | null,    // free text, optional
  lastFertilizerDate: string | null,    // ISO date
  lastFertilizerAmountKgPerHa: number | null
}
```

**Step 5: Advisory Goals**
```typescript
{
  advisoryGoals: enum[]+,         // at least one required, up to 4
    // values from Advisory Goal Categories section above
  urgencyLevel: enum['low', 'medium', 'high', 'critical'],
  preferredLanguage: string,      // ISO 639-1 language code, default 'en'
  additionalContext: string       // optional free text, max 500 chars
}
```

### Curated Pest & Disease Multi-Select List (60+ items — implement all)
```
Aphids, Armyworms, Thrips, Whiteflies, Mealybugs, Spider Mites,
Scale Insects, Cutworms, Stem Borers, Root Knot Nematodes,
Bollworm, Diamondback Moth, Tuta Absoluta, Fruit Flies, Locusts,
Termites, Grasshoppers, Leafhoppers, Weevils, Fungus Gnats,

Powdery Mildew, Downy Mildew, Grey Mold (Botrytis), Early Blight,
Late Blight, Anthracnose, Fusarium Wilt, Verticillium Wilt,
Bacterial Blight, Angular Leaf Spot, Cercospora Leaf Spot,
Rust (General), Coffee Leaf Rust, Maize Streak Virus, Cassava Mosaic Virus,
Tomato Yellow Leaf Curl, Banana Xanthomonas Wilt, Panama Disease,
Crown Rot, Damping Off, Root Rot, Pythium, Rhizoctonia,

Nutrient Deficiency (Nitrogen), Nutrient Deficiency (Phosphorus),
Nutrient Deficiency (Potassium), Nutrient Deficiency (Iron),
Nutrient Deficiency (Zinc), Nutrient Deficiency (Magnesium),
Nutrient Deficiency (Calcium), Waterlogging Stress,
Drought Stress, Heat Stress, Salt/Salinity Stress, Herbicide Injury,
Unknown / Other
```

---

## 10. DATABASE SCHEMA (Production SQL for PostgreSQL)

Create a file `/server/migrations/001_initial_schema.sql` and execute it on startup if tables do not exist. All timestamps are `TIMESTAMPTZ`. Use `uuid_generate_v4()` for IDs — enable the extension first.

```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for full-text search

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer', 'agronomist', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
  phone_number VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================================
-- FARM PROFILES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS farm_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_name VARCHAR(255) NOT NULL,
  country VARCHAR(100) NOT NULL,
  region VARCHAR(100),
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  farm_size_hectares DECIMAL(12, 4) NOT NULL,
  soil_type VARCHAR(50) NOT NULL,
  water_source VARCHAR(50) NOT NULL,
  farming_method VARCHAR(50) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farm_profiles_user_id ON farm_profiles(user_id);

-- ============================================================
-- ADVISORIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS advisories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  farm_profile_id UUID REFERENCES farm_profiles(id) ON DELETE SET NULL,

  -- Input snapshot (JSON blob of all wizard inputs)
  input_data JSONB NOT NULL,

  -- Core crop info (also stored top-level for filtering/indexing)
  crop_type VARCHAR(100) NOT NULL,
  growth_stage VARCHAR(50) NOT NULL,
  country VARCHAR(100) NOT NULL,
  advisory_goals TEXT[] NOT NULL,
  urgency_level VARCHAR(20) NOT NULL,
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',

  -- AI Output
  advisory_output JSONB,             -- structured AI JSON response
  advisory_markdown TEXT,            -- full markdown narrative
  severity_rating INTEGER CHECK (severity_rating BETWEEN 1 AND 4),
  diagnosis_summary TEXT,

  -- Metadata
  status VARCHAR(30) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'generating', 'generated', 'failed', 'reviewed', 'acted')),
  share_token UUID UNIQUE DEFAULT uuid_generate_v4(),
  is_shared BOOLEAN NOT NULL DEFAULT FALSE,

  -- AI Usage Metrics
  model_used VARCHAR(100),
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  total_tokens INTEGER,
  generation_latency_ms INTEGER,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_advisories_user_id ON advisories(user_id);
CREATE INDEX IF NOT EXISTS idx_advisories_crop_type ON advisories(crop_type);
CREATE INDEX IF NOT EXISTS idx_advisories_status ON advisories(status);
CREATE INDEX IF NOT EXISTS idx_advisories_share_token ON advisories(share_token);
CREATE INDEX IF NOT EXISTS idx_advisories_created_at ON advisories(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_advisories_input_gin ON advisories USING GIN (input_data);
CREATE INDEX IF NOT EXISTS idx_advisories_output_gin ON advisories USING GIN (advisory_output);

-- ============================================================
-- ADVISORY FOLLOW-UPS (Q&A Threads)
-- ============================================================
CREATE TABLE IF NOT EXISTS advisory_followups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  advisory_id UUID NOT NULL REFERENCES advisories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'generating', 'answered', 'failed')),
  model_used VARCHAR(100),
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_followups_advisory_id ON advisory_followups(advisory_id);

-- ============================================================
-- CROP KNOWLEDGE BASE
-- ============================================================
CREATE TABLE IF NOT EXISTS crop_knowledge (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crop_slug VARCHAR(100) UNIQUE NOT NULL,    -- e.g. 'maize', 'tomato'
  common_name VARCHAR(100) NOT NULL,
  scientific_name VARCHAR(200),
  family VARCHAR(100),
  category VARCHAR(50) NOT NULL,             -- e.g. 'cereals', 'vegetables'
  origin_region TEXT,
  growth_duration_days_min INTEGER,
  growth_duration_days_max INTEGER,
  ideal_temperature_min DECIMAL(5,2),
  ideal_temperature_max DECIMAL(5,2),
  ideal_rainfall_mm_min INTEGER,
  ideal_rainfall_mm_max INTEGER,
  ideal_soil_types TEXT[],
  ideal_ph_min DECIMAL(4,2),
  ideal_ph_max DECIMAL(4,2),
  common_diseases TEXT[],
  common_pests TEXT[],
  growth_stages JSONB,                       -- array of stage objects
  nutritional_needs JSONB,                   -- N/P/K per stage
  ai_growing_tips TEXT,                      -- Gemini-generated, cached
  ai_tips_generated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crop_knowledge_slug ON crop_knowledge(crop_slug);
CREATE INDEX IF NOT EXISTS idx_crop_knowledge_category ON crop_knowledge(category);
CREATE INDEX IF NOT EXISTS idx_crop_knowledge_name_trgm ON crop_knowledge
  USING GIN (common_name gin_trgm_ops);

-- ============================================================
-- AI USAGE LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  advisory_id UUID REFERENCES advisories(id) ON DELETE SET NULL,
  followup_id UUID REFERENCES advisory_followups(id) ON DELETE SET NULL,
  operation_type VARCHAR(50) NOT NULL,        -- 'advisory_generation', 'followup', 'crop_enrichment'
  model_used VARCHAR(100) NOT NULL,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  completion_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens INTEGER NOT NULL DEFAULT 0,
  latency_ms INTEGER,
  success BOOLEAN NOT NULL DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_logs_user_id ON ai_usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_logs_created_at ON ai_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_logs_operation ON ai_usage_logs(operation_type);

-- ============================================================
-- REFRESH TOKENS (for long-lived sessions)
-- ============================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);

-- ============================================================
-- UPDATED_AT TRIGGER (apply to all tables with updated_at)
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['users', 'farm_profiles', 'advisories', 'crop_knowledge']
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS set_updated_at ON %I;
       CREATE TRIGGER set_updated_at
       BEFORE UPDATE ON %I
       FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();',
      t, t
    );
  END LOOP;
END;
$$;
```

---

## 11. ROW LEVEL SECURITY (RLS) / DATA ISOLATION RULES

Although Replit Postgres does not expose full RLS configuration via the connection string, enforce **application-level data isolation** with these mandatory rules:

### Rule Set — Backend Enforcement (Express Middleware)

```
RULE 1: User-Owned Resources
  - farm_profiles: WHERE user_id = req.user.id
  - advisories: WHERE user_id = req.user.id
  - advisory_followups: WHERE user_id = req.user.id
  → Any query that does not include this filter is a bug. Fail-safe: if req.user.id
    is not present on the request, return HTTP 401 before any DB call.

RULE 2: Admin Override
  - Users with role = 'admin' may query all rows without user_id filter.
  - Admin routes are prefixed /api/admin/ and gated by a separate adminOnly middleware.
  - Admin middleware checks BOTH: (a) valid JWT AND (b) role === 'admin'.
  - If either check fails: HTTP 403 Forbidden.

RULE 3: Shared Advisories
  - Advisory with is_shared = TRUE and a valid share_token can be read
    without authentication.
  - Endpoint: GET /api/advisory/share/:token
  - Only returns: advisory_output, advisory_markdown, crop_type, created_at,
    severity_rating, diagnosis_summary — no user PII.
  - Writing (update, delete) on a shared advisory still requires auth + ownership.

RULE 4: Farm Profile Scoping
  - When creating an advisory linked to a farm_profile_id, verify:
    SELECT id FROM farm_profiles WHERE id = $1 AND user_id = $2
    If not found: HTTP 403 Forbidden (not 404 — do not reveal resource existence).

RULE 5: Advisory Followup Scoping
  - When creating a followup, verify advisory ownership:
    SELECT id FROM advisories WHERE id = $1 AND user_id = $2
    If not found: HTTP 403.

RULE 6: Cross-User Data Leakage Prevention
  - Never return user_id, password_hash, or token_hash in any API response.
  - Use explicit SELECT column lists — never SELECT *.
  - Strip sensitive fields in response serializer layer.
```

---

## 12. BACKEND API ROUTES

Base path: `/api`
All protected routes require `Authorization: Bearer <jwt>` header **or** HTTP-only `accessToken` cookie.

### Authentication
```
POST   /api/auth/register          → Register new user
POST   /api/auth/login             → Login, returns JWT + refresh token
POST   /api/auth/logout            → Revoke refresh token
POST   /api/auth/refresh           → Exchange refresh token for new access token
GET    /api/auth/me                → Get current user profile [protected]
PATCH  /api/auth/me                → Update profile [protected]
PATCH  /api/auth/password          → Change password [protected]
```

### Farm Profiles
```
GET    /api/farms                  → List user's farms [protected]
POST   /api/farms                  → Create farm profile [protected]
GET    /api/farms/:id              → Get single farm [protected]
PATCH  /api/farms/:id             → Update farm [protected]
DELETE /api/farms/:id             → Delete farm [protected]
PATCH  /api/farms/:id/set-primary  → Mark as primary farm [protected]
```

### Advisories
```
GET    /api/advisories             → List user's advisories [protected]
                                     ?page=1&limit=20&crop=maize&status=generated
POST   /api/advisories             → Create + generate advisory [protected]
GET    /api/advisories/:id         → Get single advisory [protected]
PATCH  /api/advisories/:id/status  → Update advisory status [protected]
DELETE /api/advisories/:id         → Delete advisory [protected]
POST   /api/advisories/:id/share   → Enable sharing, returns share_token [protected]
DELETE /api/advisories/:id/share   → Disable sharing [protected]
GET    /api/advisory/share/:token  → Public shared advisory [public]
```

### Advisory Follow-ups
```
GET    /api/advisories/:id/followups       → List followups for advisory [protected]
POST   /api/advisories/:id/followups       → Create + answer followup [protected]
DELETE /api/advisories/:id/followups/:fid  → Delete followup [protected]
```

### Crop Knowledge Base
```
GET    /api/crops                  → List all crops [public]
                                     ?category=cereals&q=maize
GET    /api/crops/:slug            → Get crop detail [public]
POST   /api/crops/:slug/enrich     → Trigger AI tip generation (admin) [admin]
```

### Dashboard / Stats
```
GET    /api/dashboard/stats        → User stats: advisory count, crop diversity, etc. [protected]
GET    /api/dashboard/recent       → 5 most recent advisories with summaries [protected]
```

### Admin
```
GET    /api/admin/users            → List all users [admin]
PATCH  /api/admin/users/:id/deactivate → Deactivate user [admin]
GET    /api/admin/advisories       → All system advisories [admin]
GET    /api/admin/ai-logs          → AI usage logs, paginated [admin]
GET    /api/admin/stats            → System-wide stats [admin]
```

---

## 13. GEMINI SDK SETUP & SERVER-SIDE SECURITY

### Installation
```bash
npm install @google/genai
```

### Initialization — `/server/lib/gemini.js`
```javascript
import { GoogleGenerativeAI, SchemaType } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY environment variable is required');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Primary advisory model
export const advisoryModel = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash',
  generationConfig: {
    temperature: 0.3,        // Low temperature = consistent, factual advice
    topP: 0.85,
    topK: 40,
    maxOutputTokens: 8192,
    responseMimeType: 'application/json',
  },
  safetySettings: [
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }, // Agricultural chemicals must not be blocked
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
  ],
});

// Follow-up Q&A model (slightly higher temperature for natural conversation)
export const followupModel = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash',
  generationConfig: {
    temperature: 0.5,
    maxOutputTokens: 4096,
  },
});

// Crop enrichment model
export const cropModel = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash',
  generationConfig: {
    temperature: 0.4,
    maxOutputTokens: 3000,
    responseMimeType: 'application/json',
  },
});

export { genAI, SchemaType };
```

### Security Constraints
- `GEMINI_API_KEY` is loaded only on the server via `process.env`
- Never returned in any API response
- Never logged (add `GEMINI_API_KEY` to log scrubbing list)
- Client has zero knowledge of the API key; all AI calls route through `/api/advisories` (server-to-Gemini)
- Rate-limit AI endpoints: max 10 advisory generations per user per hour (use in-memory counter or Redis if available)
- Validate all Gemini JSON responses against Zod schemas before persisting to DB

---

## 14. AI SYSTEM PROMPT

The following system prompt is injected as the first message in every Gemini conversation for advisory generation. It is stored server-side in `/server/lib/prompts/systemPrompt.js`.

```
You are AgriAdvisor, an expert agricultural advisory AI assistant developed to support farmers, agronomists, and agricultural extension officers around the world.

YOUR EXPERTISE COVERS:
- Crop agronomy: cereals, legumes, vegetables, fruits, cash crops, herbs, oilseeds, and fodder crops
- Plant pathology: disease identification, spread dynamics, economic thresholds, and integrated disease management
- Entomology: pest identification, life cycles, economic injury levels, and integrated pest management (IPM)
- Soil science: pH, macronutrients, micronutrients, organic matter, soil health indicators, and fertility management
- Irrigation and water management: scheduling, water use efficiency, deficit irrigation strategies
- Agricultural meteorology: crop-weather interactions, climate risk management
- Post-harvest management: storage, grading, handling, and value addition
- Sustainable agriculture: organic farming, agroforestry, conservation agriculture

YOUR PRINCIPLES:
1. ACCURACY FIRST: Only provide recommendations backed by agricultural science. Cite general agronomic principles rather than inventing citations.
2. CONTEXT-SPECIFICITY: Every recommendation must be tailored to the exact crop, location, soil type, weather, and growth stage provided. Never give generic advice that ignores the farm context.
3. PRACTICALITY: Recommend inputs and interventions that are realistically available in the farmer's region. Prioritize locally available, affordable options. Mention generic chemical names, not only brand names.
4. SAFETY: Always include safety precautions for chemical applications. Mention pre-harvest intervals (PHI). Flag any health or environmental risks.
5. LANGUAGE ADAPTATION: If the farmer specifies a preferred language other than English, provide the advisory in that language while maintaining technical accuracy.
6. URGENCY CALIBRATION: Calibrate your severity rating (1-4) based on the economic risk and biological urgency of the situation. Do not over-alarm or under-alarm.
7. IPM PHILOSOPHY: Always follow the Integrated Pest Management (IPM) hierarchy: cultural → biological → chemical. Do not recommend chemicals as the first resort.
8. LEGAL DISCLAIMER: You provide educational and advisory information only. Always recommend that farmers consult a local agronomist or extension officer for final decisions, especially for chemical applications.

OUTPUT FORMAT:
You MUST respond with valid JSON only. No prose before or after the JSON. The JSON must conform exactly to the schema provided in the user message.
```

---

## 15. DETAILED AI PROMPTS (WITH REQUIRED JSON SCHEMAS)

### 15.1 Advisory Generation Prompt

This prompt is constructed server-side in `/server/lib/prompts/advisoryPrompt.js` and called from the advisory creation route.

```javascript
export function buildAdvisoryPrompt(inputData) {
  const {
    // Farm Context
    farmName, country, region, farmSizeHectares, soilType,
    waterSource, farmingMethod, latitude, longitude,
    // Crop Details
    cropType, cropVariety, plantingDate, currentGrowthStage,
    areaUnderCropHectares, expectedYieldTonnesPerHa,
    // Observations
    symptomsDescription, affectedAreaPercent, symptomOnsetDate,
    observedPestsOrDiseases, additionalObservations,
    // Environment
    temperatureMinCelsius, temperatureMaxCelsius, rainfallLast30DaysMm,
    humidityPercent, irrigationMethod, lastFertilizerType,
    lastFertilizerDate, lastFertilizerAmountKgPerHa,
    // Goals
    advisoryGoals, urgencyLevel, preferredLanguage, additionalContext
  } = inputData;

  return `
You are AgriAdvisor. Analyze the following farm situation and provide a comprehensive agricultural advisory report.

## FARM SITUATION REPORT

### Farm Context
- Farm Name: ${farmName}
- Location: ${region ? region + ', ' : ''}${country}${latitude ? ` (GPS: ${latitude}, ${longitude})` : ''}
- Farm Size: ${farmSizeHectares} hectares
- Area Under This Crop: ${areaUnderCropHectares} hectares
- Soil Type: ${soilType.replace(/_/g, ' ')}
- Water Source: ${waterSource.replace(/_/g, ' ')}
- Farming Method: ${farmingMethod.replace(/_/g, ' ')}

### Crop Details
- Crop: ${cropType}${cropVariety ? ` (Variety: ${cropVariety})` : ''}
- Planting Date: ${plantingDate}
- Current Growth Stage: ${currentGrowthStage.replace(/_/g, ' ')}
${expectedYieldTonnesPerHa ? `- Expected Yield: ${expectedYieldTonnesPerHa} tonnes/ha` : ''}

### Observed Problems / Symptoms
- Symptoms Description: ${symptomsDescription}
- Area Affected: ${affectedAreaPercent}% of the crop
- Symptom Onset: ${symptomOnsetDate}
- Observed Pests/Diseases: ${observedPestsOrDiseases.length > 0 ? observedPestsOrDiseases.join(', ') : 'None specifically identified'}
${additionalObservations ? `- Additional Observations: ${additionalObservations}` : ''}

### Current Environmental Conditions
- Temperature Range: ${temperatureMinCelsius}°C – ${temperatureMaxCelsius}°C
- Rainfall (last 30 days): ${rainfallLast30DaysMm} mm
- Humidity: ${humidityPercent}%
- Irrigation Method: ${irrigationMethod.replace(/_/g, ' ')}
${lastFertilizerType ? `- Last Fertilizer: ${lastFertilizerType}, applied ${lastFertilizerDate}, ${lastFertilizerAmountKgPerHa} kg/ha` : '- No recent fertilizer application recorded'}

### Advisory Goals Requested
${advisoryGoals.map(g => `- ${g.replace(/_/g, ' ')}`).join('\n')}
- Urgency Level: ${urgencyLevel.toUpperCase()}
- Preferred Language: ${preferredLanguage}
${additionalContext ? `- Additional Context from Farmer: ${additionalContext}` : ''}

---

## REQUIRED OUTPUT FORMAT

Respond with ONLY valid JSON conforming exactly to this schema. Do not include any text before or after the JSON:

{
  "diagnosis": {
    "primary": "string — the most likely diagnosis or situation assessment",
    "secondary": ["string"] — array of other possible diagnoses or contributing factors (0–3 items),
    "confidence": "high | medium | low",
    "reasoning": "string — explain your diagnostic reasoning in 2-4 sentences"
  },
  "severity": {
    "rating": 1 | 2 | 3 | 4,
    "label": "string — severity label matching the rating",
    "economic_impact_assessment": "string — brief assessment of potential crop/yield impact"
  },
  "immediate_actions": [
    {
      "action": "string — specific action to take NOW (within 24-48 hours)",
      "reason": "string — why this action is urgent",
      "method": "string — how to do it specifically"
    }
  ],
  "short_term_actions": [
    {
      "action": "string — action to take within 1-2 weeks",
      "timing": "string — specific timing guidance",
      "method": "string — how to do it"
    }
  ],
  "long_term_actions": [
    {
      "action": "string — action for next season or long-term farm health",
      "benefit": "string — expected benefit"
    }
  ],
  "product_recommendations": [
    {
      "type": "fungicide | pesticide | herbicide | fertilizer | biological | cultural_practice | irrigation",
      "product_name": "string — generic/active ingredient name (not only brand names)",
      "application_rate": "string — specific dosage with units",
      "application_method": "string — how to apply",
      "frequency": "string — how often",
      "pre_harvest_interval_days": number | null,
      "safety_precautions": "string — PPE and handling instructions",
      "alternatives": ["string"] — 1-2 alternative options
    }
  ],
  "fertilization_schedule": {
    "current_deficiencies_suspected": ["string"],
    "recommended_npk": "string — e.g. '20:10:10 at 150 kg/ha'",
    "application_timing": "string",
    "method": "string",
    "soil_amendment_suggestions": ["string"]
  } | null,
  "irrigation_guidance": {
    "recommended_frequency": "string",
    "quantity_per_application": "string",
    "method_optimization": "string",
    "stress_indicators_to_watch": ["string"]
  } | null,
  "harvest_guidance": {
    "optimal_harvest_window": "string",
    "maturity_indicators": ["string"],
    "post_harvest_tips": ["string"]
  } | null,
  "preventive_measures": [
    {
      "measure": "string — specific preventive action",
      "timing": "string — when to implement"
    }
  ],
  "monitoring_plan": {
    "frequency": "string — how often to inspect",
    "what_to_monitor": ["string"],
    "action_thresholds": ["string — at what point to escalate action"]
  },
  "expected_outcomes": {
    "with_treatment": "string — expected outcome if recommendations are followed",
    "without_treatment": "string — expected outcome if nothing is done",
    "recovery_timeline": "string — how long to expect improvement"
  },
  "local_resources": [
    {
      "type": "extension_office | input_supplier | laboratory | helpline | digital_resource",
      "description": "string — type of resource and what it can help with",
      "general_availability": "string — e.g. 'Available in most districts of Kenya'"
    }
  ],
  "disclaimer": "string — required disclaimer about consulting local experts for final decisions",
  "advisory_summary": "string — a 3-5 sentence plain-language summary suitable for a farmer with limited literacy. Use simple language. If preferredLanguage is not 'en', write this summary in that language."
}
`;
}
```

### 15.2 Follow-up Q&A Prompt

```javascript
export function buildFollowupPrompt(originalAdvisory, originalInput, question) {
  return `
You are AgriAdvisor. A farmer has an additional question about the advisory you previously generated.

## ORIGINAL FARM CONTEXT SUMMARY
- Crop: ${originalInput.cropType}, Growth Stage: ${originalInput.currentGrowthStage}
- Location: ${originalInput.country}
- Primary Diagnosis: ${originalAdvisory.diagnosis?.primary || 'Not available'}
- Severity: ${originalAdvisory.severity?.rating}/4 — ${originalAdvisory.severity?.label || ''}

## FARMER'S FOLLOW-UP QUESTION
"${question}"

## INSTRUCTIONS
Answer the farmer's specific question with precision. Reference the original advisory where relevant.
- Be specific, practical, and based on the farm context above
- If the question is outside agricultural scope, politely redirect
- Respond in plain, clear language suitable for a farmer
- Response should be 100-400 words
- Format with Markdown for readability (use bullet points, bold key terms)
- Do not repeat the full advisory — focus only on answering the question
`;
}
```

### 15.3 Crop Knowledge Enrichment Prompt

```javascript
export function buildCropEnrichmentPrompt(cropName, existingData) {
  return `
You are an expert agronomist. Generate comprehensive, accurate growing tips and best practices for ${cropName}.

Context from our database:
- Scientific name: ${existingData.scientificName}
- Category: ${existingData.category}
- Growth duration: ${existingData.growthDurationDaysMin}–${existingData.growthDurationDaysMax} days
- Ideal temperature: ${existingData.idealTemperatureMin}–${existingData.idealTemperatureMax}°C

Generate a JSON response with this exact schema:
{
  "growing_tips": ["string"] — 8-12 specific, actionable growing tips,
  "common_mistakes": ["string"] — 5-7 most common mistakes farmers make,
  "yield_optimization": ["string"] — 5 evidence-based yield optimization strategies,
  "organic_management_options": ["string"] — 4-6 organic/natural management options,
  "climate_adaptations": ["string"] — 4-5 climate resilience tips,
  "harvest_and_storage": ["string"] — 4-6 tips for harvest and post-harvest storage,
  "value_addition_ideas": ["string"] — 3-5 ideas for value addition or processing,
  "fun_fact": "string — one interesting fact about this crop"
}
`;
}
```

---

## 16. ZOD VALIDATION REQUIREMENTS

All Zod schemas live in a shared `/shared/schemas/` directory, imported by both frontend (React) and backend (Express).

### `/shared/schemas/auth.schema.js`
```javascript
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase, and a number'),
  fullName: z.string().min(2, 'Name too short').max(255, 'Name too long').trim(),
  role: z.enum(['farmer', 'agronomist']).default('farmer'),
  phoneNumber: z.string().max(30).optional().nullable(),
  preferredLanguage: z.string().length(2).default('en'),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(255).trim().optional(),
  phoneNumber: z.string().max(30).optional().nullable(),
  preferredLanguage: z.string().length(2).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string()
    .min(8)
    .max(100)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  confirmNewPassword: z.string(),
}).refine(data => data.newPassword === data.confirmNewPassword, {
  message: 'Passwords do not match',
  path: ['confirmNewPassword'],
});
```

### `/shared/schemas/farm.schema.js`
```javascript
import { z } from 'zod';

export const soilTypeEnum = z.enum([
  'clay', 'sandy', 'loam', 'silt', 'sandy_loam',
  'clay_loam', 'peat', 'chalky', 'unknown'
]);

export const waterSourceEnum = z.enum([
  'rain_fed', 'irrigation_river', 'irrigation_borehole',
  'irrigation_dam', 'mixed', 'none'
]);

export const farmingMethodEnum = z.enum([
  'conventional', 'organic', 'integrated', 'agroforestry', 'hydroponic'
]);

export const farmProfileSchema = z.object({
  farmName: z.string().min(2).max(255).trim(),
  country: z.string().min(2).max(100).trim(),
  region: z.string().max(100).trim().optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  farmSizeHectares: z.number().positive().max(100000),
  soilType: soilTypeEnum,
  waterSource: waterSourceEnum,
  farmingMethod: farmingMethodEnum,
  isPrimary: z.boolean().default(false),
});

export const updateFarmProfileSchema = farmProfileSchema.partial();
```

### `/shared/schemas/advisory.schema.js`
```javascript
import { z } from 'zod';
import { soilTypeEnum, waterSourceEnum, farmingMethodEnum } from './farm.schema.js';

const growthStageEnum = z.enum([
  'seed', 'germination', 'seedling', 'vegetative',
  'flowering', 'fruiting', 'maturity', 'harvest_ready', 'post_harvest'
]);

const irrigationMethodEnum = z.enum([
  'drip', 'sprinkler', 'flood', 'furrow', 'center_pivot', 'none'
]);

const advisoryGoalEnum = z.enum([
  'disease_diagnosis', 'pest_identification', 'fertilization_plan',
  'irrigation_advisory', 'harvest_timing', 'post_harvest_handling',
  'general_crop_management', 'market_timing'
]);

const urgencyLevelEnum = z.enum(['low', 'medium', 'high', 'critical']);

export const step1Schema = z.object({
  farmProfileId: z.string().uuid().optional().nullable(),
  farmName: z.string().min(2).max(100).trim(),
  country: z.string().min(2).max(100).trim(),
  region: z.string().max(100).trim().optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  farmSizeHectares: z.number().positive().max(100000),
  soilType: soilTypeEnum,
  waterSource: waterSourceEnum,
  farmingMethod: farmingMethodEnum,
});

export const step2Schema = z.object({
  cropType: z.string().min(2).max(100).trim(),
  cropVariety: z.string().max(100).trim().optional().nullable(),
  plantingDate: z.string().refine(d => !isNaN(Date.parse(d)), 'Invalid date'),
  currentGrowthStage: growthStageEnum,
  areaUnderCropHectares: z.number().positive(),
  expectedYieldTonnesPerHa: z.number().positive().optional().nullable(),
});

export const step3Schema = z.object({
  symptomsDescription: z.string().min(20, 'Please describe symptoms in more detail (min 20 chars)').max(2000),
  affectedAreaPercent: z.number().min(0).max(100),
  symptomOnsetDate: z.string().refine(d => !isNaN(Date.parse(d)), 'Invalid date'),
  observedPestsOrDiseases: z.array(z.string()).default([]),
  additionalObservations: z.string().max(1000).optional().nullable(),
});

export const step4Schema = z.object({
  temperatureMinCelsius: z.number().min(-10).max(55),
  temperatureMaxCelsius: z.number().min(-10).max(55),
  rainfallLast30DaysMm: z.number().min(0).max(2000),
  humidityPercent: z.number().min(0).max(100),
  irrigationMethod: irrigationMethodEnum,
  lastFertilizerType: z.string().max(200).optional().nullable(),
  lastFertilizerDate: z.string().refine(d => !d || !isNaN(Date.parse(d))).optional().nullable(),
  lastFertilizerAmountKgPerHa: z.number().positive().optional().nullable(),
}).refine(
  data => data.temperatureMaxCelsius > data.temperatureMinCelsius,
  { message: 'Max temperature must be greater than min temperature', path: ['temperatureMaxCelsius'] }
);

export const step5Schema = z.object({
  advisoryGoals: z.array(advisoryGoalEnum).min(1, 'Select at least one advisory goal').max(4),
  urgencyLevel: urgencyLevelEnum,
  preferredLanguage: z.string().length(2).default('en'),
  additionalContext: z.string().max(500).optional().nullable(),
});

export const fullAdvisoryInputSchema = step1Schema
  .merge(step2Schema)
  .merge(step3Schema)
  .merge(step4Schema)
  .merge(step5Schema);

export const followupSchema = z.object({
  question: z.string().min(10, 'Question too short').max(1000, 'Question too long').trim(),
});

export const shareAdvisorySchema = z.object({
  enableSharing: z.boolean(),
});

export const updateAdvisoryStatusSchema = z.object({
  status: z.enum(['reviewed', 'acted']),
});
```

---

## 17. FRONTEND COMPONENTS LIST

All components use TypeScript. Every component that fetches data uses React Query. Every form uses React Hook Form + Zod resolver. Shadcn/ui components are used for base UI. All components are responsive (mobile-first).

### Layout Components (`/client/src/components/layout/`)
```
AppLayout.tsx           — Main authenticated layout (sidebar + header + content area)
PublicLayout.tsx        — Landing/auth pages layout (full-width, no sidebar)
Sidebar.tsx             — Collapsible sidebar with nav links, farm profile quick-switch
Header.tsx              — Top bar: user menu, notifications placeholder, farm selector
Footer.tsx              — Public footer with links
MobileNav.tsx           — Bottom navigation bar for mobile screens
```

### Auth Components (`/client/src/components/auth/`)
```
LoginForm.tsx           — Email/password login with "remember me"
RegisterForm.tsx        — Multi-field registration with inline validation
ProtectedRoute.tsx      — Wrapper that redirects unauthenticated users
AdminRoute.tsx          — ProtectedRoute + admin role check
AuthProvider.tsx        — Context provider: user state, login/logout actions
useAuth.ts              — Hook for consuming AuthContext
```

### Advisory Wizard Components (`/client/src/components/advisory/`)
```
AdvisoryWizard.tsx            — Multi-step wizard container with step state management
WizardProgress.tsx            — Step indicator (step count, labels, progress bar)
Step1FarmContext.tsx           — Farm profile selector + manual farm entry form
Step2CropDetails.tsx          — Crop type autocomplete, growth stage selector
Step3Observations.tsx         — Symptoms textarea, pest multi-select, affected % slider
Step4Environment.tsx          — Weather inputs, irrigation method, fertilizer section
Step5Goals.tsx                — Advisory goals multi-select, urgency, language selector
AdvisoryGenerating.tsx        — Full-screen loading animation during AI generation
AdvisoryReport.tsx            — Full rendered advisory output (all sections)
AdvisoryDiagnosis.tsx         — Diagnosis card with confidence badge
SeverityBadge.tsx             — Color-coded severity rating badge (1–4)
ActionsList.tsx               — Immediate / Short-term / Long-term actions cards
ProductRecommendations.tsx    — Product recommendation cards with safety info
MonitoringPlan.tsx            — Monitoring frequency and threshold display
FollowUpChat.tsx              — Q&A thread UI below advisory report
FollowUpInput.tsx             — Question input form with loading state
ShareAdvisoryButton.tsx       — Toggle sharing, copy share link
ExportButton.tsx              — PDF export trigger button
AdvisoryStatusTracker.tsx     — Status pill with update action menu
```

### Farm Components (`/client/src/components/farms/`)
```
FarmCard.tsx            — Farm profile summary card with quick actions
FarmForm.tsx            — Create/edit farm profile form
FarmSelector.tsx        — Dropdown for selecting active farm in wizard
FarmMapPreview.tsx      — Static map preview using lat/lng (Leaflet.js or iframe embed)
```

### Dashboard Components (`/client/src/components/dashboard/`)
```
StatsGrid.tsx           — 4-card stats grid: advisories, crops, farms, last activity
RecentAdvisories.tsx    — List of 5 most recent advisories with status badges
CropDiversityChart.tsx  — Pie/donut chart of crops across advisories (Recharts)
SeverityDistribution.tsx — Bar chart of advisory severities (Recharts)
QuickStartCard.tsx      — Prominent CTA card for first-time users with no advisories
```

### Crop Knowledge Components (`/client/src/components/crops/`)
```
CropGrid.tsx            — Responsive grid of crop cards by category
CropCard.tsx            — Crop card: image placeholder, name, category badge
CropFilter.tsx          — Category filter tabs, search input
CropDetail.tsx          — Full crop detail layout: stats, AI tips sections
AITipsSection.tsx       — Collapsible AI-generated growing tips display
```

### Admin Components (`/client/src/components/admin/`)
```
AdminLayout.tsx         — Admin-specific layout with admin nav
UsersTable.tsx          — Paginated users table with deactivate action
AdvisoriesTable.tsx     — Admin all-advisories view with filters
AILogsTable.tsx         — AI usage log table: operation, tokens, latency, success
SystemStatsCards.tsx    — System-wide stat cards for admin dashboard
```

### Shared / Common Components (`/client/src/components/common/`)
```
LoadingSpinner.tsx      — Centered spinner for page-level loading
ErrorBoundary.tsx       — React error boundary wrapper
ErrorMessage.tsx        — Inline error display with retry button
EmptyState.tsx          — Empty state with icon, message, optional CTA
ConfirmDialog.tsx       — Shadcn Dialog-based confirmation modal
PageHeader.tsx          — Standard page header: title, subtitle, actions slot
SearchInput.tsx         — Debounced search input (300ms)
Pagination.tsx          — Page navigator for list pages
ToastProvider.tsx       — Wraps shadcn Sonner/toaster, with utility hooks
FormFieldWrapper.tsx    — Label + input + error message wrapper for React Hook Form
DatePicker.tsx          — Calendar date picker using shadcn Calendar + Popover
RangeSlider.tsx         — Slider for percentage inputs (affected area, humidity)
MultiSelect.tsx         — Multi-select dropdown for pest/disease list
CountrySelect.tsx       — Searchable country dropdown with flags
LanguageSelect.tsx      — Language selector (ISO 639-1 list)
MarkdownRenderer.tsx    — React Markdown with custom styling for advisory content
```

---

## 18. SECURITY REQUIREMENTS

Implement every security control listed below — none are optional.

### Authentication & Session Security
```
✅ Passwords hashed with bcrypt (cost factor 12)
✅ JWT access tokens: short-lived (15 minutes), signed with RS256 or HS256 (HMAC-SHA256)
✅ Refresh tokens: long-lived (30 days), stored as hashed value in DB
✅ HTTP-only, Secure, SameSite=Strict cookies for token storage (production)
✅ In development: allow non-Secure cookies
✅ Refresh token rotation: issue new refresh token on every refresh
✅ Refresh token revocation on logout (delete from DB)
✅ Detect and reject expired or tampered JWTs
```

### Input Validation & Sanitization
```
✅ All request bodies validated with Zod on the server (never trust client input)
✅ All Zod errors returned in a consistent { success: false, errors: ZodError.issues } format
✅ String inputs: trim whitespace server-side
✅ SQL: use parameterized queries ONLY — never string concatenation
✅ JSON fields: validate structure before JSONB insert
✅ File uploads: restricted MIME types (for future image uploads — images only)
```

### API Security
```
✅ Helmet.js: sets security headers (CSP, HSTS, X-Frame-Options, etc.)
✅ CORS: restrict to known frontend origin in production
✅ Rate limiting: 100 requests/minute per IP (general), 10 AI requests/hour per user
✅ Request size limit: 1MB for JSON bodies
✅ No stack traces in production error responses
✅ Structured error responses: { success: false, message: string, code: string }
✅ HTTP 401 for unauthenticated, HTTP 403 for unauthorized (not 404 to avoid resource revelation)
```

### Data Security
```
✅ Never return password_hash in any response
✅ Never return token_hash in any response
✅ Never return full user list without admin role
✅ Gemini API key: server-side only, never logged, never returned to client
✅ Share tokens: UUIDs only accessible via /advisory/share/:token (no enumeration)
✅ Admin routes: double-check both JWT validity AND role = 'admin'
```

### Frontend Security
```
✅ No sensitive data in localStorage (use HTTP-only cookies for tokens)
✅ Axios interceptor: auto-attaches access token, handles 401 → refresh flow
✅ React Router: redirect unauthenticated users before rendering protected pages
✅ CSP-compatible Markdown rendering (sanitize HTML in ReactMarkdown)
```

---

## 19. ENVIRONMENT VARIABLES TEMPLATE

Create a `.env.example` file at the project root. Actual `.env` is in `.gitignore`. For Replit, secrets are set via the Replit Secrets panel.

```bash
# =============================================================================
# AI Agriculture Crop Advisory Assistant — Environment Variables
# Copy to .env and fill in real values. Never commit real secrets.
# =============================================================================

# ---- Server ----
NODE_ENV=development                   # development | production
PORT=5000                              # Express server port
CLIENT_URL=http://localhost:3000       # Frontend URL (for CORS)

# ---- Database (Replit Postgres) ----
DATABASE_URL=postgresql://user:password@host:5432/dbname
                                       # Full Postgres connection string from Replit Postgres

# ---- Authentication ----
JWT_ACCESS_SECRET=your-256-bit-random-secret-for-access-tokens
JWT_REFRESH_SECRET=your-256-bit-random-secret-for-refresh-tokens
JWT_ACCESS_EXPIRES_IN=15m              # Access token TTL
JWT_REFRESH_EXPIRES_IN=30d            # Refresh token TTL
BCRYPT_SALT_ROUNDS=12                 # bcrypt cost factor

# ---- Google Gemini AI ----
GEMINI_API_KEY=AIza...                # From Google AI Studio (ai.google.dev)

# ---- Rate Limiting ----
RATE_LIMIT_WINDOW_MINUTES=1           # Rate limit window
RATE_LIMIT_MAX_REQUESTS=100           # Max requests per window per IP
AI_RATE_LIMIT_WINDOW_MINUTES=60       # AI-specific rate limit window
AI_RATE_LIMIT_MAX_REQUESTS=10         # Max AI generations per window per user

# ---- App Config ----
APP_NAME="AgriAdvisor"
ADVISORY_SHARE_BASE_URL=http://localhost:3000/advisory/share
                                       # Base URL for share links (use production URL in prod)
LOG_LEVEL=debug                       # debug | info | warn | error
```

---

## 20. SUGGESTED FOLDER STRUCTURE

```
agriculture-advisory-assistant/
│
├── client/                          # React + TypeScript frontend
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── assets/                  # Images, icons, static files
│   │   │   └── crops/               # Crop category images
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── auth/
│   │   │   ├── advisory/
│   │   │   ├── farms/
│   │   │   ├── dashboard/
│   │   │   ├── crops/
│   │   │   ├── admin/
│   │   │   └── common/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   │   ├── LandingPage.tsx
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── RegisterPage.tsx
│   │   │   │   ├── AboutPage.tsx
│   │   │   │   ├── CropEncyclopediaPage.tsx
│   │   │   │   ├── CropDetailPage.tsx
│   │   │   │   └── SharedAdvisoryPage.tsx
│   │   │   ├── protected/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   ├── AdvisoryWizardPage.tsx
│   │   │   │   ├── AdvisoryDetailPage.tsx
│   │   │   │   ├── AdvisoryHistoryPage.tsx
│   │   │   │   ├── FarmsPage.tsx
│   │   │   │   ├── FarmFormPage.tsx
│   │   │   │   ├── ProfilePage.tsx
│   │   │   │   └── ExportPage.tsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.tsx
│   │   │       ├── AdminUsersPage.tsx
│   │   │       ├── AdminAdvisoriesPage.tsx
│   │   │       └── AdminAILogsPage.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useAdvisories.ts
│   │   │   ├── useFarms.ts
│   │   │   ├── useCrops.ts
│   │   │   └── useDashboard.ts
│   │   ├── lib/
│   │   │   ├── axios.ts             # Axios instance with interceptors
│   │   │   ├── queryClient.ts       # React Query client config
│   │   │   └── utils.ts             # Date formatting, text helpers, etc.
│   │   ├── store/
│   │   │   └── authStore.ts         # Auth state (Zustand or React Context)
│   │   ├── types/
│   │   │   └── index.ts             # Shared TypeScript types (DTOs)
│   │   ├── App.tsx                  # Router setup
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   └── vite.config.ts
│
├── server/                          # Node.js + Express backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                # pg Pool, connection init
│   │   │   └── env.js               # Validated env vars (fail-fast on startup)
│   │   ├── migrations/
│   │   │   └── 001_initial_schema.sql
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js   # JWT verification, req.user population
│   │   │   ├── admin.middleware.js  # Role check for admin routes
│   │   │   ├── validate.middleware.js # Zod validation middleware factory
│   │   │   ├── rateLimiter.js       # Express rate limiter configs
│   │   │   └── errorHandler.js      # Global Express error handler
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── farm.routes.js
│   │   │   ├── advisory.routes.js
│   │   │   ├── followup.routes.js
│   │   │   ├── crop.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   └── admin.routes.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── farm.controller.js
│   │   │   ├── advisory.controller.js
│   │   │   ├── followup.controller.js
│   │   │   ├── crop.controller.js
│   │   │   ├── dashboard.controller.js
│   │   │   └── admin.controller.js
│   │   ├── services/
│   │   │   ├── advisory.service.js  # Advisory generation orchestration
│   │   │   ├── followup.service.js  # Followup answer generation
│   │   │   ├── crop.service.js      # Crop enrichment generation
│   │   │   └── auth.service.js      # Token management, password ops
│   │   ├── lib/
│   │   │   ├── gemini.js            # Gemini client initialization
│   │   │   └── prompts/
│   │   │       ├── systemPrompt.js
│   │   │       ├── advisoryPrompt.js
│   │   │       ├── followupPrompt.js
│   │   │       └── cropEnrichmentPrompt.js
│   │   ├── db/
│   │   │   ├── users.db.js          # User DB queries
│   │   │   ├── farms.db.js          # Farm profile DB queries
│   │   │   ├── advisories.db.js     # Advisory DB queries
│   │   │   ├── followups.db.js      # Followup DB queries
│   │   │   ├── crops.db.js          # Crop knowledge DB queries
│   │   │   └── aiLogs.db.js         # AI log DB queries
│   │   └── app.js                   # Express app factory
│   ├── index.js                     # Server entry point (binds port, runs migrations)
│   └── package.json
│
├── shared/                          # Shared code (client + server)
│   └── schemas/
│       ├── auth.schema.js
│       ├── farm.schema.js
│       └── advisory.schema.js
│
├── .env                             # Real secrets (gitignored)
├── .env.example                     # Template (committed)
├── .gitignore
└── README.md
```

---

## 21. IMPLEMENTATION PHASES

Implement these phases **in order**. Complete each phase fully before starting the next. Each phase builds on the previous.

### Phase 1: Project Bootstrap & Infrastructure (Implement First)
```
1.1  Initialize project structure (client/Vite+React, server/Node+Express, shared/)
1.2  Install all dependencies (see Technology Requirements)
1.3  Configure Tailwind CSS with shadcn/ui components
1.4  Set up environment variable loading and validation (fail fast if missing required vars)
1.5  Connect to Replit Postgres, run initial migration (001_initial_schema.sql)
1.6  Configure Gemini client (gemini.js) — verify connection with a test prompt
1.7  Set up Express middleware stack: helmet, cors, morgan, express-async-errors, body-parser
1.8  Set up global error handler middleware
1.9  Create React Query client and Axios instance with base URL
1.10 Verify: server starts, DB connection works, Gemini responds, Vite runs
```

### Phase 2: Authentication System
```
2.1  Implement auth DB queries (users.db.js): create, findByEmail, findById
2.2  Implement refresh_tokens DB queries
2.3  Implement auth.service.js: hashPassword, comparePassword, generateTokens, refreshTokens
2.4  Implement auth routes: register, login, logout, refresh, me, update profile, change password
2.5  Implement auth.middleware.js (JWT verification → req.user)
2.6  Implement admin.middleware.js (role check)
2.7  Build LoginForm.tsx and RegisterForm.tsx with React Hook Form + Zod
2.8  Build AuthProvider.tsx context, useAuth.ts hook
2.9  Build ProtectedRoute.tsx and AdminRoute.tsx
2.10 Build AppLayout.tsx, Sidebar.tsx, Header.tsx
2.11 Test: register → login → protected route → logout → verify redirect
```

### Phase 3: Farm Profile CRUD
```
3.1  Implement farms.db.js: create, findAll (by user), findById, update, delete, setPrimary
3.2  Implement all farm routes and controller
3.3  Build FarmsPage.tsx (list + delete)
3.4  Build FarmForm.tsx (create + edit) with Zod validation
3.5  Build FarmCard.tsx, FarmSelector.tsx
3.6  Test: create → edit → set primary → delete farm profile
```

### Phase 4: Advisory Wizard & AI Generation
```
4.1  Build AdvisoryWizard.tsx with 5-step state machine
4.2  Build all 5 step components with React Hook Form + Zod validation per step
4.3  Build WizardProgress.tsx step indicator
4.4  Build MultiSelect.tsx for pest/disease list
4.5  Build CountrySelect.tsx, LanguageSelect.tsx
4.6  Implement advisory.db.js: create, findAll (by user), findById, update, delete
4.7  Implement buildAdvisoryPrompt() and advisory.service.js (Gemini call, response parsing, DB persist)
4.8  Implement advisory routes: POST /api/advisories, GET list, GET single, PATCH status
4.9  Build AdvisoryGenerating.tsx loading screen
4.10 Build AdvisoryReport.tsx — full structured advisory display
4.11 Build SeverityBadge.tsx, ActionsList.tsx, ProductRecommendations.tsx
4.12 Build MarkdownRenderer.tsx using React Markdown
4.13 Test: complete 5-step wizard → submit → advisory generated → displayed
```

### Phase 5: Advisory Follow-up Q&A
```
5.1  Implement followups.db.js, followup.service.js (Gemini call with context)
5.2  Implement followup routes
5.3  Build FollowUpChat.tsx and FollowUpInput.tsx
5.4  Integrate into AdvisoryDetailPage.tsx
5.5  Test: ask follow-up → answer generated and displayed
```

### Phase 6: Sharing & Export
```
6.1  Implement share endpoints: POST /api/advisories/:id/share, DELETE
6.2  Build SharedAdvisoryPage.tsx (public read-only)
6.3  Build ShareAdvisoryButton.tsx (toggle sharing, copy link)
6.4  Implement ExportPage.tsx with jsPDF + html2canvas PDF generation
6.5  Build ExportButton.tsx
6.6  Test: enable sharing → open share link (no auth) → export PDF
```

### Phase 7: Advisory History & Dashboard
```
7.1  Implement dashboard DB queries + routes
7.2  Build DashboardPage.tsx with StatsGrid, RecentAdvisories, charts
7.3  Build AdvisoryHistoryPage.tsx with filters and pagination
7.4  Build CropDiversityChart.tsx and SeverityDistribution.tsx (Recharts)
7.5  Build QuickStartCard.tsx for empty state
7.6  Test: all dashboard data loads, filters work, pagination works
```

### Phase 8: Crop Knowledge Base
```
8.1  Seed crop_knowledge table with all 60+ crops (basic data) via seed script
8.2  Implement crops.db.js, crop.service.js (enrichment via Gemini)
8.3  Implement crop routes
8.4  Build CropEncyclopediaPage.tsx with CropGrid, CropFilter, SearchInput
8.5  Build CropDetailPage.tsx with CropDetail, AITipsSection
8.6  Test: browse crops → view crop detail → AI tips displayed
```

### Phase 9: Admin Panel
```
9.1  Implement admin DB queries (users, advisories, AI logs)
9.2  Implement admin routes and controller
9.3  Build AdminDashboard.tsx, AdminUsersPage.tsx, AdminAdvisoriesPage.tsx, AdminAILogsPage.tsx
9.4  Implement user deactivation
9.5  Test: admin login → view all users → deactivate → view AI logs
```

### Phase 10: Polish, Security Hardening, and Deployment Prep
```
10.1 Add rate limiting middleware (general + AI-specific)
10.2 Audit all routes: verify data isolation rules enforced
10.3 Add request logging (morgan combined format in production)
10.4 Add error boundary to React app
10.5 Verify all Zod validations return consistent error shapes
10.6 Add loading skeletons to all data-fetching pages
10.7 Ensure mobile responsiveness: test at 375px, 768px, 1280px
10.8 Add Empty State components to all list pages
10.9 Add page meta titles per route
10.10 Write README.md with setup, env vars, and run instructions
```

---

## 22. ACCEPTANCE CRITERIA

The application is complete when **all** of the following criteria are met without errors or workarounds:

### Authentication
- [ ] A new user can register with email, password, full name, and role
- [ ] Registration rejects duplicate emails with a clear error message
- [ ] A registered user can log in and is redirected to the dashboard
- [ ] An unauthenticated user visiting `/dashboard` is redirected to `/login`
- [ ] A user can change their password after verifying their current password
- [ ] A user can log out and their session is invalidated

### Farm Profiles
- [ ] A user can create at least 3 farm profiles with different soil types and countries
- [ ] A user can set one farm profile as primary (only one can be primary at a time)
- [ ] Editing a farm profile updates it correctly; changes persist on page refresh
- [ ] Deleting a farm profile requires confirmation and removes it permanently

### Advisory Generation
- [ ] A user can complete the 5-step advisory wizard with all fields valid
- [ ] Attempting to advance a step with invalid data shows inline validation errors
- [ ] Submitting the wizard calls the Gemini API and shows a generation loading screen
- [ ] A generated advisory shows: diagnosis, severity badge, immediate actions, product recommendations, monitoring plan, summary
- [ ] Generated advisory is saved and appears in advisory history
- [ ] The advisory history page shows all past advisories, filterable by crop and status

### Follow-up Q&A
- [ ] On an advisory detail page, a user can ask a follow-up question
- [ ] The follow-up answer loads within a reasonable time and is contextually relevant to the advisory
- [ ] Multiple follow-ups can be added to a single advisory

### Sharing & Export
- [ ] A user can enable sharing on an advisory and receive a share link
- [ ] Opening the share link without authentication shows the advisory read-only
- [ ] The share link does not expose user PII
- [ ] Clicking "Export PDF" downloads a readable PDF of the advisory

### Crop Knowledge Base
- [ ] The encyclopedia page lists all crop categories with filter tabs
- [ ] Searching for "maize" surfaces the maize crop card
- [ ] The crop detail page shows scientific name, ideal conditions, common diseases/pests
- [ ] AI tips are visible on the crop detail page (generated on first access, cached thereafter)

### Dashboard & Admin
- [ ] The dashboard shows correct counts: total advisories, active farms
- [ ] Charts render correctly with real data
- [ ] An admin user can view the `/admin` panel without error
- [ ] A non-admin user visiting `/admin` sees a 403 error page
- [ ] Admin can deactivate a user account; deactivated user cannot log in

### Security
- [ ] The Gemini API key is never visible in browser network requests, source, or console
- [ ] Attempting to access another user's advisory by ID returns 403
- [ ] All form inputs reject obviously malformed data (SQL-like strings, XSS attempts, empty required fields)
- [ ] The server returns structured JSON errors in all error cases (no HTML error pages)

### Performance & UX
- [ ] All pages load within 3 seconds on a standard connection
- [ ] All list pages show loading skeletons while data loads
- [ ] All list pages show a meaningful empty state when no data exists
- [ ] The application is usable on a 375px-wide mobile screen
- [ ] Toast notifications appear on all successful mutations and all errors

---

## 23. FINAL INSTRUCTION TO CODING AGENT

You now have the complete, exhaustive specification for the **AI-Powered Agriculture Crop Advisory Assistant**. This is your single source of truth.

**Build the application exactly as described. Do not deviate, simplify, or defer any section.**

Specific rules you must follow absolutely:

1. **Zero placeholders.** Every function body, every route handler, every component is complete and functional. No `// TODO`, `// add later`, `return null // placeholder`, or similar.

2. **Database first.** Run the migration SQL in Phase 1. Verify the schema before writing any route.

3. **Gemini API key is sacred.** It lives only in `.env` / Replit Secrets. It is only accessed in `/server/lib/gemini.js`. It is never, under any circumstances, sent to the frontend, logged to console, or included in any API response.

4. **Zod everywhere.** Every form uses React Hook Form + Zod. Every server endpoint uses the `validate.middleware.js` with the corresponding Zod schema. No endpoint accepts unvalidated input.

5. **Data isolation is non-negotiable.** Every query that returns user-specific data must include `WHERE user_id = $userId` with the authenticated user's ID. Violations are bugs, not "nice to have" fixes.

6. **Implement phases in order.** Do not skip to Phase 4 before completing Phases 1–3. The dependency chain is real.

7. **Mobile responsive.** Every page works correctly at 375px viewport width. Use Tailwind responsive prefixes (`sm:`, `md:`, `lg:`).

8. **Error handling at every layer.** Express routes use `express-async-errors`. React pages use ErrorBoundary. Axios has response interceptors. Gemini calls have try/catch with DB status updates on failure.

9. **Consistency in error responses.** All server errors return: `{ success: false, message: string, code: string, errors?: ZodIssue[] }`. No exceptions.

10. **Seed the crop knowledge base.** Create a seed script and run it. The encyclopedia page must have real data on first load — not empty.

Begin with Phase 1 immediately. Do not ask for confirmation. Build the complete application.

---

*End of Master Prompt — AI-Powered Agriculture Crop Advisory Assistant*
*Generated for production-grade implementation in Replit using React + Node.js + Gemini AI + Replit Postgres*
