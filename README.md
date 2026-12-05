# Q-Pilot 2.0 — AI-Assisted Pharmaceutical Detailing Evaluation Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React-19.2-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack-Start%20%2F%20Router-ff4154)](https://tanstack.com/router)
[![Google Gemini API](https://img.shields.io/badge/Google%20Gemini-3.8%20Flash%20Multimodal-orange?logo=google&logoColor=white)](https://ai.google.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20PostgreSQL%20%2B%20Storage-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Node.js%20Test%20Runner-31%20Passed%20(100%25)-success)](tests/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel%20%2F%20Nitro-black?logo=vercel&logoColor=white)](https://vercel.com/)

> **Applied AI Engineering & Systems Portfolio Project**: An end-to-end evaluation system that transcribes pharmaceutical sales detailing pitches, matches clinical concepts against approved scientific rubrics, enforces deterministic compliance guardrails, and generates structured coaching analytics across four role-based consoles.

---

## ⚠️ Medical & Regulatory Compliance Disclaimer

**Q-Pilot is a training, practice, and educational evaluation aid for pharmaceutical field forces.**  
It is **not** an automated regulatory clearance tool, clinical trial adjudication system, or substitute for qualified medical, legal, scientific, or promotional compliance review. All product information, clinical claims, and scoring rubrics must be authored and approved by qualified human medical directors and regulatory affairs professionals prior to deployment.

---

## 1. Executive Summary

In life sciences commercialization, medical sales representatives (Territory Managers) must articulate complex clinical evidence, dosing regimens, and contraindications to physicians under strict regulatory frameworks. 

* **The Problem**: A single omitted safety warning or unapproved off-label claim can trigger severe regulatory sanctions (e.g., FDA warning letters, EMA penalties), legal liability, and patient safety hazards. Yet sales leadership typically relies on infrequent, subjective ride-alongs to assess pitch quality, leaving organizations with little visibility into field communication accuracy.
* **The Solution**: Q-Pilot provides an objective, repeatable AI detailing evaluation workflow. Representatives practice pitches via in-browser audio recording. The system processes the audio, extracts word-level transcripts with confidence scores, matches spoken content against structured clinical rubrics, applies a deterministic scoring algorithm, and delivers actionable coaching alongside manager review queues.
* **Why More Than a "Wrapper"**: Naive LLM prompts fail in pharmaceutical evaluation because LLM-generated numerical scores suffer from high variance, prompt drift, and hallucinated grading. Q-Pilot restricts generative AI to phonetic transcription, verbatim quotation extraction, and qualitative feedback synthesis, while delegating scoring, threshold gating, and compliance violation penalties to an auditable, deterministic application layer.

---

## 2. Product Workflow

The system supports an end-to-end operational lifecycle spanning four distinct user roles:

```mermaid
sequenceDiagram
    autonumber
    actor MM as Marketing Manager
    actor TM as Territory Manager
    participant App as Web Application (React 19)
    participant AI as Gemini Multimodal Engine
    participant DB as Supabase PostgreSQL
    actor SM as Sales Manager

    MM->>App: Publishes campaign, approved pitch, & rubric
    App->>DB: Stores campaign metadata & clinical rubrics
    TM->>App: Reviews brand learning materials
    TM->>App: Records practice detailing pitch (MediaRecorder)
    App->>AI: Streams audio payload + pharma vocabulary hints
    AI-->>App: Verbatim transcript, timestamps, & concept detections
    App->>App: Computes deterministic score & evaluates safety gates
    App->>DB: Persists attempt, transcript, and scorecard
    App-->>TM: Renders diagnostic scorecard & coaching points
    SM->>App: Reviews flagged scorecards & assigns coaching plans
    App->>DB: Updates supervisor review notes & status
```

---

## 3. Implemented Architecture

The live, implemented application runs on a modern full-stack TypeScript stack connected to cloud AI inference and persistent cloud storage.

```mermaid
flowchart TD
    subgraph Client["Client Tier (React 19 + TanStack Router + Tailwind CSS)"]
        TM["Territory Manager Console<br/>• Brand Learning<br/>• Audio Practice<br/>• Diagnostic Scorecards"]
        MM["Marketing Manager Console<br/>• Campaign Studio<br/>• Pitch Extraction<br/>• Vocabulary Lexicon"]
        SM["Sales Manager Console<br/>• Team Performance<br/>• Coaching Plans<br/>• Low Performer Alerts"]
        ADMIN["System Admin Console<br/>• User Management<br/>• Role Allocation<br/>• Territory Mapping"]
    end

    subgraph AudioEngine["Audio & Speech Processing Tier"]
        REC["Browser MediaRecorder<br/>(audio/webm; codecs=opus)"]
        FALLBACK["In-Memory Blob URL Fallback Engine<br/>(Resilient Playback on 404)"]
        STORAGE["Supabase Storage<br/>(Bucket: practice-audio)"]
    end

    subgraph Intelligence["Multimodal AI & Server Proxy Tier"]
        HINTS["Vocabulary Lexicon Builder<br/>(500 Clinical Tags + 8 Risk Tiers)"]
        PROXY["Nitro / Vite Server Proxy<br/>(/api/gemini/evaluate)"]
        GEMINI["Google Gemini REST API<br/>Primary: gemini-3.8-flash<br/>Fallbacks: gemini-3.5-transcribe, gemini-flash-latest"]
        PARSER["Concept Detection & Evidence<br/>+ Verbatim Transcript Turns"]
        DETERM["Deterministic Scoring Engine<br/>(35% Mand + 25% Sci + 20% Adh + 10% Input + 10% Close)"]
        GUARD["Compliance Guardrails<br/>• Accuracy & Adherence Gating (Strong / Good / Needs Focus)<br/>• Prohibited Claim Penalty (-25pts/claim)<br/>• Confidence Escalation (<70% Human Review)"]
    end

    subgraph Persistence["Data & Auth Tier (Supabase)"]
        DB_CATALOG["Catalog: campaigns, products, pitches, vocabulary_tags, rubrics"]
        DB_ATTEMPTS["Activity: practice_attempts, transcripts, assessment_results"]
        DB_USERS["AuthGuard & Profiles: Google OAuth + Email/Password (TM, MM, SM, ADMIN)"]
    end

    TM -->|Records Detailing Pitch| REC
    REC -->|Uploads Binary| STORAGE
    STORAGE -.->|On 404 Error| FALLBACK
    REC -->|Base64 Payload| PROXY
    HINTS -->|Pharma Terminology Hints| PROXY
    PROXY -->|Server x-goog-api-key| GEMINI
    GEMINI --> PARSER
    PARSER --> DETERM
    DETERM --> GUARD
    GUARD -->|Persist Attempt & Scorecard| DB_ATTEMPTS
    GUARD -->|Persist Breakdown Metrics| DB_ATTEMPTS
    SM -->|Audit Scorecards & Assign Coaching| DB_ATTEMPTS
    MM -->|Manage Campaigns & Pitches| DB_CATALOG
    ADMIN -->|Manage User Roles| DB_USERS
```

### Component Breakdown
1. **Frontend**: React 19 with TanStack Start / TanStack Router using strictly typed, file-based routing. UI primitives styled with Tailwind CSS v4 and Radix UI components.
2. **Authentication & Route Locking**: Supabase Auth (Google OAuth + Email/Password) paired with `AuthGuard` (`src/components/auth/AuthGuard.tsx`) locking all four role consoles and `/profile` behind registration/sign-in.
3. **Audio Processing**: Direct browser microphone capture using `MediaRecorder` encoding to `audio/webm; codecs=opus`. Includes an in-memory `URL.createObjectURL` fallback mechanism to guarantee local playback even if remote storage fails.
4. **Server-Side AI Proxy & Inference**: Node.js/Nitro proxy (`src/server/gemini-proxy.ts` & `src/server.ts`) calling Google Gemini REST API (`gemini-3.8-flash`, `gemini-3.5-transcribe`, `gemini-flash-latest`) with server-side `x-goog-api-key` headers.
5. **Data Persistence**: Supabase PostgreSQL housing tables for campaigns, products, pitches, 500 clinical vocabulary tags, rubrics, practice attempts, transcripts, and dimensional assessment scorecards.

---

## 4. Architecture Evolution: Local Inference vs. Cloud Multimodal AI

During system design, two distinct architectural approaches were evaluated:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        ARCHITECTURAL EVOLUTION & COMPARISON                            │
├───────────────────────────────────┬────────────────────────────────────────────────────┤
│ APPROACH A: PROPOSED LOCAL STACK  │ APPROACH B: IMPLEMENTED CLOUD STACK                │
│ (Local Whisper + BioBERT + Ollama)│ (Google Gemini Multimodal + Supabase)              │
├───────────────────────────────────┼────────────────────────────────────────────────────┤
│ • Status: Proposed / Evaluated    │ • Status: Implemented & Verified in Source Code    │
│ • Speech: Local faster-whisper    │ • Speech: Gemini native audio processing           │
│ • Eval: BioBERT / Sentence-Trans  │ • Eval: Gemini entity matching + App Math Engine   │
│ • Coaching: Ollama (Llama 3.1)    │ • Coaching: Gemini structured synthesis            │
│ • Hosting: Local GPU Workstation  │ • Hosting: Cloud Managed API (Google AI)           │
│ • Latency: ~6.0s - 8.5s           │ • Latency: ~1.8s - 2.5s                            │
│ • Data Egress: Zero (Air-gapped)  │ • Data Egress: Audio sent over TLS to Google AI    │
└───────────────────────────────────┴────────────────────────────────────────────────────┘
```

### Proposed Local Architecture Flow (Approach A)
```mermaid
flowchart TD
    AUDIO["Rep Detailing Audio (.webm)"] --> W["1. Local Whisper (Speech-to-Text)"]
    W --> TR["Turn-by-Turn Dialogue Transcript"]
    TR --> BERT["2. BioBERT / Sentence-Transformers (Deterministic Evaluation)"]
    
    subgraph Tasks["BERT Evaluation Tasks"]
        T1["Mandatory Message Coverage<br/>(Cosine Similarity > 0.85)"]
        T2["Prohibited Claim Detection<br/>(Classification)"]
        T3["Vocabulary Mapping<br/>('drop' -> 'BP reduction')"]
    end
    
    BERT --> Tasks
    Tasks --> OBJ["Objective Scores (Accuracy %, Adherence %)"]
    OBJ --> OLLAMA["3. Ollama (Llama 3.1 / Mistral / Qwen 2.5)"]
    
    subgraph Gen["Ollama Generative Tasks"]
        G1["Synthesize Strengths"]
        G2["Constructive Coaching"]
        G3["Readiness Verdict ('Ready for HCP calls')"]
    end
    
    OLLAMA --> Gen
    Gen --> JSON["Final JSON Scorecard (Saved to Supabase)"]
```

### Architectural Comparison Matrix

| Dimension | Approach A: Local Pipeline (Proposed) | Approach B: Cloud Multimodal (Implemented) |
| :--- | :--- | :--- |
| **Speech Processing** | Local `whisper` / `faster-whisper` container | Native Gemini audio ingestion (no intermediate ASR step) |
| **Clinical Evaluation** | Sentence-Transformers semantic similarity (cosine $> 0.85$) + BioBERT NER | Gemini concept matching constrained by prompt + pharma vocabulary hints |
| **Generative Coaching** | Local Ollama instance running Llama 3.1, Mistral, or Qwen 2.5 | Google Gemini structured JSON coaching synthesis |
| **Compute Requirements** | Dedicated GPU instance (min. 16GB VRAM for Whisper + 8B LLM) | Lightweight web server; inference offloaded to managed API |
| **Deployment Complexity** | High: CUDA drivers, Ollama daemon, model container orchestration | Low: Single client/server build, environment variable configuration |
| **Data Privacy & Egress** | Maximum: Audio and transcripts never leave customer boundary | Requires data processing agreement (DPA) with cloud provider |
| **Latency Profile** | Cascaded pipeline latency: 6.0s – 8.5s total | Direct multimodal inference: 1.8s – 2.5s total |
| **ASR Cascading Errors** | High: If Whisper mishears drug names, downstream BERT fails | Minimal: Gemini ingests raw acoustic data with domain vocabulary hints |

### Architecture Decision Record (ADR-001)

* **Status**: Accepted
* **Context**: The startup environment lacked dedicated local GPU infrastructure capable of running concurrent Whisper Large-v3 and Ollama Llama-3.1 inference with sub-3-second latency. Field testing required rapid prototyping, reliable execution across diverse developer laptops, and an immediate feedback loop for sales reps.
* **Decision**: Implement the cloud-hosted Multimodal AI pipeline (Approach B) using Google Gemini and Supabase for the MVP while preserving the deterministic evaluation schema in software.
* **Consequences**:
  * *Benefits*: Reduced round-trip evaluation latency by ~68%; bypassed local GPU configuration overhead; eliminated cascade ASR misspellings on complex brand names.
  * *Trade-offs*: Introduced dependency on external API availability and quotas; requires network connectivity; requires data protection agreements for enterprise healthcare compliance.
* **Future Options**: For enterprise hospital networks requiring air-gapped on-premise sovereignty, the modular service layer in `src/services/ai.ts` can be adapted to call a local microservice running Approach A without altering frontend scoring or database schemas.

---

## 5. AI Engineering Deep Dive

### 1. Multimodal Audio Ingestion (`src/services/ai.ts`)
* **Input**: Browser-recorded `Blob` (`audio/webm` or `audio/wav`).
* **Processing**: The binary blob is base64-encoded and passed directly in the Gemini `generateContent` request via the `inlineData` structure.
* **Pharma Vocabulary Injection**: Before sending, `buildVocabularyHints` inspects the active campaign catalog and dynamically extracts approved product names, active molecules, therapeutic indications, and common physician objections. These terms are prepended to the system prompt as phonetic and contextual anchors.
* **Negative Prompting Constraints**: The prompt explicitly enforces:
  ```text
  Negative constraints:
  - Do NOT invent conversation or doctor replies.
  - This is a ONE-WAY sales rep pitch.
  - Only transcribe and evaluate the speaker's actual voice audio.
  - If audio is silent or unintelligible, set transcript to empty.
  ```

### 2. Word Timestamps & Turn-by-Turn Representation
* **Output Schema**:
  ```json
  {
    "transcript": [
      {
        "id": "turn-1",
        "speaker": "Rep",
        "text": "Verbatim transcript string",
        "timestamp": "0:05",
        "confidence": 0.94
      }
    ]
  }
  ```
* **Purpose**: Allows sales managers in `/sales/reviews` to click directly on specific transcript timestamps to listen to relevant audio passages.

### 3. Concept Matching & Evidence Extraction
* Rather than asking the model for abstract opinions, the model must return structured evidence objects:
  ```json
  {
    "concept": "Cardiovascular risk reduction in T2D patients",
    "status": "met",
    "evidenceQuote": "proven to reduce CV death by thirty-eight percent",
    "confidence": 0.92,
    "category": "mandatory"
  }
  ```
* **Status Enum**: Strictly constrained to `"met"` | `"partially_met"` | `"missed"` | `"unsupported_claim"`.

### 4. Deterministic Application-Level Scoring
To prevent hallucinated scores, `calculateApplicationScores` (`src/services/ai.ts`) executes pure mathematical evaluation in TypeScript across 5 concept dimensions:
$$\text{Weighted Score} = (M \times 0.35) + (S \times 0.25) + (A \times 0.20) + (I \times 0.10) + (C \times 0.10) - (P \times 25)$$
Where $M$ = Mandatory Messages, $S$ = Scientific Accuracy, $A$ = Pitch Adherence, $I$ = Input Explanation, $C$ = Closing Ask, and $P$ = Prohibited claim count (clamped to $\ge 25$ when critical claims are present).

Component rollups and readiness status (`Strong` / `Good` / `Needs Focus`):
* **Accuracy** = $M \times 0.58 + S \times 0.42$
* **Adherence** = $A \times 0.50 + I \times 0.25 + C \times 0.25$
* **Strong (`ready`)**: `accuracy >= 90 && adherence >= 90` (with zero prohibited claims)
* **Good (`on_track`)**: `accuracy >= 80 && adherence >= 80` (with zero prohibited claims)
* **Needs Focus (`needs_focus`)**: Below 80 on either axis or any prohibited claim detected

### 5. Regulatory Compliance Safety Gates & Clinical Vocabulary Guardrails
* **500-Tag Pharma Lexicon (`src/data/vocabulary-tags.ts`)**: 500 clinical terms across 20+ therapy areas and 8 risk classifications (`No-risk`, `Caution`, `High-risk`, `AE flag`, `Block`, `Urgent PV flag`, `PV flag`, `PV/Quality flag`).
* **Accuracy & Adherence Gating**: Scores below 80% on either clinical accuracy or pitch adherence prevent a `Strong` / `Good` readiness classification.
* **Prohibited Claim Violation**: Any detected off-label or `Block`-tagged claim deducts 25 points per claim, caps rating at 50, forces `"needs_focus"`, and sets `requiresHumanReview = true`.
* **Low Confidence Escalation**: If transcription confidence is $<70\%$, the attempt is automatically routed to a human manager for manual verification.

---

## 6. Scoring & Evaluation Methodology

### Verification & Automated Testing

The repository includes 5 automated test suites (**31 passing tests total**) executed via the native Node.js test runner:

```bash
npm test
```

| Test Suite | Coverage Scope | Tests | Status |
| :--- | :--- | :---: | :---: |
| `tests/ai_pipeline.test.ts` | Vocabulary hint generation, negative prompt constraints, API key resolution | 3 | **PASS** |
| `tests/auth_security.test.ts` | 4-role isolation (TM/MM/SM/ADMIN), unauthenticated session lock, route protection | 7 | **PASS** |
| `tests/gemini_transcription.test.ts` | Verbatim transcript parsing, HTTP 404 model fallback, 400/403 auth handling, empty speech | 4 | **PASS** |
| `tests/scoring.test.ts` | Weight totals, Strong/Good/Needs Focus tiers, prohibited claims, paraphrasing, boundary math | 11 | **PASS** |
| `tests/vocabulary.test.ts` | 500 WhatsApp vocabulary tags, 8 risk tags, 20+ therapy areas, synonym search, guardrails | 6 | **PASS** |

### Recommended Future Validation Roadmap
The following evaluation initiatives are recommended prior to large-scale commercial deployment:
1. **Word Error Rate (WER) Benchmark**: Benchmark transcription WER against a labeled dataset of 500+ diverse clinical accents using standard clinical speech corpuses.
2. **Inter-Rater Reliability (Cohen's Kappa)**: Measure statistical agreement between Q-Pilot's automated rubric ratings and independent evaluations performed by certified medical sales directors.
3. **Adversarial Robustness**: Test against intentional boundary prompts and off-label entrapment queries.

---

## 7. Backend, Data Model & Authentication

Persistence and identity are implemented using Supabase PostgreSQL, Storage, and Auth. Core entities and their relational schema:

```
┌──────────────────┐       ┌──────────────────────┐       ┌────────────────────────┐
│    campaigns     │◄──────┤       products       │◄──────┤        pitches         │
│  (id, name,      │       │ (id, name, molecule, │       │ (id, product_id, title,│
│   status, dates) │       │  dosage, indications)│       │  structure, rubric_id) │
└────────┬─────────┘       └──────────────────────┘       └───────────┬────────────┘
         │                                                            │
         │                 ┌──────────────────────┐                   │
         └────────────────►│  practice_attempts   │◄──────────────────┘
                           │ (id, user_id, pitch, │
                           │  audio_url, status)  │
                           └──────────┬───────────┘
                                      │
            ┌─────────────────────────┴────────────────────────┐
            ▼                                                  ▼
┌──────────────────────┐                           ┌───────────────────────┐
│     transcripts      │                           │  assessment_results   │
│ (id, attempt_id,     │                           │ (id, attempt_id,      │
│  turns, confidence)  │                           │  scores, coaching,    │
└──────────────────────┘                           │  requires_review)     │
                                                   └───────────────────────┘
```

### Authentication & Role-Based Authorization
* **Console Access Lock (`AuthGuard`)**: All role consoles (`AppShell`, `ConsoleShell`, `SalesShell`) and `/profile` are gated behind authentication (`src/components/auth/AuthGuard.tsx`). Unauthenticated visitors are prompted to register or sign in before workspace data renders.
* **Google OAuth & Email Auth (`AuthModal` + `src/lib/auth.tsx`)**: Supports Supabase Email/Password sign-up/sign-in and Google OAuth, displaying the active signed-in profile and role-specific console launcher.
* **Four Role-Based Consoles**:
  * **Territory Manager (TM)**: Scoped to assigned regional products; access to brand training, audio detailing recorder, and personal diagnostic scorecards.
  * **Sales Manager (SM)**: Supervisory dashboard tracking regional readiness, low performer drill-downs, and coaching assignment workflows.
  * **Marketing Manager (MM)**: Content authoring hub for publishing approved pitches, managing campaigns, and configuring the 500-tag clinical vocabulary lexicon.
  * **System Administrator (ADMIN)**: Enterprise governance, user invitation workflows, security audit, and territory assignment mappings.

---

## 8. Reliability, Privacy & Security Engineering

* **Server-Side Gemini Proxy (`/api/gemini/evaluate`)**: Both Vite dev middleware (`vite.config.ts`) and Nitro production (`src/server.ts` → `src/server/gemini-proxy.ts`) route requests server-to-server using the `x-goog-api-key` header so `GEMINI_API_KEY` stays out of client-side payloads, with diagnostic attempt telemetry.
* **Model Fallback Chain**: In `src/server/gemini-proxy.ts`, Gemini requests dispatch cleanly through fallback tiers (`["gemini-3.5-transcribe", "gemini-3.8-flash", "gemini-flash-latest"]` for transcription tasks and `["gemini-3.8-flash", "gemini-flash-latest"]` for evaluation) without silently fabricating transcripts on API failures.
* **Resilient Audio Fallback**: If the remote Supabase storage bucket (`practice-audio` / `audio-recordings`) is unreachable or returns HTTP errors, the application captures the audio into an in-memory `URL.createObjectURL` blob so users never lose active recordings.
* **Negative Constraint Prompting**: Prompts explicitly forbid the LLM from hallucinating conversational replies, simulating doctor dialog, or inventing transcript lines on silent audio.

---

## 9. Setup & Local Development

### Prerequisites
* Node.js v22+
* npm or bun
* A Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/))
* A Supabase project instance ([Supabase](https://supabase.com/))

### 1. Clone & Install
```bash
git clone https://github.com/riteshdhobale/q-pilot-2.0.git
cd q-pilot-2.0
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in your keys:
```ini
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Google Gemini AI Configuration (server proxy prefers GEMINI_API_KEY)
GEMINI_API_KEY=your-gemini-api-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

### 3. Verify Health & Automated Tests
```bash
# Execute automated AI, auth, vocabulary & scoring test suites (31 tests)
npm test

# Run production SSR & client build (Vite + Nitro)
npm run build
```

### 4. Start Local Development Server
```bash
npm run dev
```

---

## 10. Repository Structure

```text
├── package.json                       # Dependencies, scripts, and Node.js test configuration
├── tsconfig.json                      # TypeScript 5.8 compiler options
├── vite.config.ts                     # Vite 8 + TanStack Start + Gemini dev proxy middleware
├── netlify.toml                       # Netlify build and deployment specification
├── tests/                             # Automated test suites (31 tests via node:test)
│   ├── ai_pipeline.test.ts            # Vocabulary injection & prompt constraint tests
│   ├── auth_security.test.ts          # Role isolation & AuthGuard session lock tests
│   ├── gemini_transcription.test.ts   # Proxy error handling, 404 fallback & transcript parsing
│   ├── scoring.test.ts                # 11 synthetic rubric & boundary scoring tests
│   └── vocabulary.test.ts             # 500 clinical vocabulary tag & guardrail tests
├── src/
│   ├── server.ts                      # Production SSR entry & /api/gemini/evaluate handler
│   ├── server/
│   │   └── gemini-proxy.ts            # Server-side Gemini REST dispatch & model fallbacks
│   ├── data/
│   │   └── vocabulary-tags.ts         # 500 curated clinical & pharmacovigilance vocabulary tags
│   ├── lib/
│   │   ├── auth.tsx                   # Supabase + Google OAuth context & role management
│   │   ├── supabase.ts                # Supabase client instantiation & env resolution
│   │   └── users.ts                   # Pure TypeScript role definitions & profile helpers
│   ├── services/
│   │   ├── ai.ts                      # Multimodal evaluation client & deterministic scoring
│   │   ├── practice.ts                # Practice attempt lifecycle & persistence
│   │   ├── qpilot.ts                  # Catalog data access & dashboard aggregations
│   │   └── storage.ts                 # Audio upload & in-memory Blob URL fallback handler
│   ├── types/
│   │   └── index.ts                   # Core domain models, rubrics, and scorecard interfaces
│   ├── components/
│   │   ├── auth/                      # AuthGuard route protection & AuthModal (Google/Email)
│   │   └── ...                        # Layout shells, audio player, charts & UI primitives
│   └── routes/                        # File-based TanStack routes
│       ├── index.tsx                  # Console launcher landing page
│       ├── campaigns.*                # TM detailing pitch library & brand learning
│       ├── practice.*                 # Audio detailing recording booth & submission
│       ├── results.*                  # Diagnostic scorecards, radar charts, & feedback
│       ├── marketing.*                # Marketing manager campaign studio & vocabulary lexicon
│       ├── sales.*                    # Sales manager command center, coaching, & reviews
│       └── admin.*                    # Administrator user, tenant & role management
└── supabase/
    └── migrations/                    # SQL migration scripts for schema & storage setup
```

---

## 11. Engineering Decisions & Lessons Learned

1. **Deterministic Scoring vs. LLM Grading**: LLMs excel at qualitative language tasks (extracting quotes, rephrasing, tone assessment) but perform poorly at consistent arithmetic and boundary scoring. Decoupling concept detection from scoring calculation produced a system that is 100% auditable and reproducible across repeated runs.
2. **Server-Side AI Proxy & Model Fallbacks**: Routing Gemini inference through `/api/gemini/evaluate` keeps `GEMINI_API_KEY` server-side while handling model alias fallbacks (`gemini-3.8-flash`, `gemini-3.5-transcribe`, `gemini-flash-latest`) transparently with structured diagnostics.
3. **Resilient Local Audio Playback**: In browser-based media recording, network storage uploads can fail due to bucket permissions or connectivity dropouts. Writing an in-memory fallback using `URL.createObjectURL` ensured users never lose their recorded practice session, even when remote storage writes fail.
4. **Isolating Pure Logic from React Frameworks**: Extracting pure scoring logic, vocabulary data, and user definitions into standalone TypeScript modules enabled running all 31 unit tests sub-second with the native `node:test` runner without DOM emulation overhead.

---

## 12. Engineering Leadership & Ownership

* **Lead AI & Systems Engineer**: **Ritesh Dhobale**  
  * GitHub: [@riteshdhobale](https://github.com/riteshdhobale)  
  * LinkedIn: [linkedin.com/in/ritesh-dhobale](https://linkedin.com/in/ritesh-dhobale)  
* **Architecture & Core Deliverables**:
  - End-to-end system design and full-stack TypeScript implementation across React 19 consoles, Nitro server proxy, Supabase schemas, and automated testing.
  - Engineered the server-proxied multimodal audio detailing pipeline with Google Gemini (`gemini-3.8-flash` / `gemini-3.5-transcribe`) and a 500-tag clinical vocabulary guardrail engine.
  - Implemented the deterministic mathematical scoring engine with regulatory safety gating (`Strong` / `Good` / `Needs Focus`) and human-in-the-loop review routing.
  - Built 4 responsive, authentication-locked enterprise consoles (`AuthGuard`, Google OAuth, Email Auth) across TanStack Start/Router and Tailwind CSS v4.
  - Designed and executed a 5-suite, 31-test automated verification suite passing at 100%.
