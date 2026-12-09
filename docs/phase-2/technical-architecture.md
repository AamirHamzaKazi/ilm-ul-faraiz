# Technical Architecture — Ilm-ul-Faraiz (Phase 2)

**Baseline Constraint:** Governed strictly by the remediated Phase 1 knowledge base in [docs/phase-1/](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/00-research-methodology.md) (`00`–`06`, `16`–`19`).  
**Exhibition Constraint:** Client-side web application with **no authentication and no database**.  
**Research-Support Constraint:** Execution is scoped to the documented, implemented Hanafi cases. External scholar approval is not a universal runtime prerequisite; a case that reaches an unresolved or unsupported branch must be blocked with its specific research reference and no estimated shares.

---

## 1. Technology Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router)** | Static/client-first web application shell, routing (`/`, `/report`), font optimization (`next/font/google` for `Inter` + `Amiri` Arabic Uthmani). |
| **Language** | **TypeScript (`strict: true`)** | End-to-end type safety with `noUncheckedIndexedAccess` and pure domain modeling. |
| **Styling** | **Tailwind CSS v4** | Utility-first styling, responsive layout, RTL Arabic typography support, and `@media print` report rules. |
| **UI Primitives** | **shadcn/ui** (Radix UI + CVA + `clsx` + `tailwind-merge` + `lucide-react`) | Accessible dialogs, cards, badges, tabs, tooltips, form controls, and accordions. |
| **Visualization** | **Recharts** | Responsive SVG charts (Donut/Pie share breakdown, horizontal bar comparisons, estate waterfall bar). |
| **Animation** | **Framer Motion** | Subtle state transitions, step reveals, and tree node updates (respecting `prefers-reduced-motion`). |
| **Testing** | **Vitest** | Fast unit, property/invariant, golden Hanafi case-suite, and safeguard regression testing. |

---

## 2. Core Architectural Principles

1. **Strict Separation of UI and Jurisprudence Engine:**
   - All React components, Recharts views, and Framer Motion wrappers live in UI layers and **never** perform inheritance math or *Hijab* logic.
   - `src/domain/`, `src/lib/math/`, `src/modules/eligibility-engine/`, and `src/modules/faraiz-engine/` contain **zero** React, DOM, or browser APIs, allowing headless execution in Vitest and Node.
2. **Unidirectional Dependency Graph (DAG):**
   - Domain definitions (`src/domain/`) and rational math (`src/lib/math/`) sit at the bottom with zero inward dependencies on UI or modules.
   - The 7 feature modules under `src/modules/` expose clean barrel exports (`index.ts`) and do not import each other's internals.
   - Only `src/app/` (the application shell/orchestrator) composes the modules together.
3. **Exact Rational Arithmetic:**
   - No IEEE-754 floating-point arithmetic (`number` division) anywhere in share calculation, *Asl al-Mas'alah*, *'Awl*, *Radd*, or *Tashih*.
   - Currency conversion happens **only** at the final presentation boundary using integer minor-unit `BigInt` arithmetic.
4. **Evidence-Scoped Safeguards:**
   - Phase 1 verification labels remain provenance metadata; they are not a universal execution lock and are never upgraded by code or tests.
   - Source-backed, implemented cases may calculate provisionally without external sign-off. Unresolved cases (`DHAWU-ARHAM-01`, spouse-involved `Radd`, `WAQF-UNIVERSAL-LEGATEE-01`, `QATL-DETAILS-01`, `Haml`, `Mafqud`, `Khuntha`, `Talaq al-Farar`, `Gharqa/Hadma`, `Munasakhah`) are blocked with their exact reason and research references.
5. **Explainability by Construction:**
   - Every calculation step appends an immutable `CalculationStepTrace` entry citing `ILF-*` Rule IDs, enabling transparent inspection in the UI and PDF report.

---

## 3. Module Architecture & Dependency Boundaries

### Dependency Hierarchy

```text
                [ src/app/ (Orchestrator, Session, Print /report) ]
                 /      |        |          |          |        \
    [family-tree] [heir-selection] [estate-mgmt] [results-viz] [islamic-evidence]
                 \      |        |          |          /
             [ eligibility-engine ]   [ faraiz-engine ]
                        \                  /
                 [ src/domain/ ]  <--  [ src/lib/math/ ]
```

### The 7 Independent Modules (`src/modules/`)

| # | Module Directory | Responsibility | Allowed Imports |
| :---: | :--- | :--- | :--- |
| **1** | `src/modules/family-tree/` | Interactive generational tree data model, node status mapping, and SVG/UI visualization components. | `src/domain`, `src/components/ui`, `src/lib/utils` |
| **2** | `src/modules/heir-selection/` | Heir input state types, biological/Shariah cardinality validators, sample presets, and selector UI. | `src/domain`, `src/components/ui`, `src/lib/utils` |
| **3** | `src/modules/estate-management/` | *Tarikah* pre-distribution calculator contract (`Rahn -> Funeral -> Human Debts -> Wasiyyah <= 1/3 -> Net Tarikah`), *Huquq Allah* advisory, and estate input form UI. | `src/domain`, `src/lib/math`, `src/components/ui`, `src/lib/utils` |
| **4** | `src/modules/eligibility-engine/` | Pure TypeScript *Mawani'* (*Mahrum*) filter, *Hijab al-Hirman* & *Hijab al-Nuqsan* evaluator, ineligibility explanation builder, and safeguard gate detector. | `src/domain` |
| **5** | `src/modules/faraiz-engine/` | Independent pure TypeScript Hanafi calculation engine for supported Fard, Asabah, Awl, non-spouse Radd, the documented Umariyyatayn and Al-Mushtarakah patterns, and Tashih; exact minor-unit arithmetic and proof trace. | `src/domain`, `src/lib/math` |
| **6** | `src/modules/results-visualization/` | Dashboard cards, heir distribution table, Recharts visualizations, proof-trace viewer, and print/PDF view components. | `src/domain`, `src/components/ui`, `src/lib/utils` |
| **7** | `src/modules/islamic-evidence/` | Verified repository of Phase 1 Qur'anic Uthmani verses (`4:7, 4:11, 4:12, 4:176`), graded Hadiths (`ILF-HAD-001`–`012`), classical Hanafi citations, and contextual Evidence Drawer UI. | `src/domain`, `src/components/ui`, `src/lib/utils` |

> **Isolation Rule:** Sibling modules in `src/modules/` must **not** import from each other directly (e.g., `family-tree` does not import `heir-selection`; `faraiz-engine` does not import `islamic-evidence`). `src/app/` wires outputs of `estate-management` and `heir-selection` into `eligibility-engine` and `faraiz-engine`, then passes results to `family-tree`, `results-visualization`, and `islamic-evidence`.

---

## 4. Exact Rational Arithmetic Architecture (`src/lib/math/rational.ts`)

All share computations use an immutable `BigInt`-backed rational representation:

```ts
export interface Rational {
  readonly numerator: bigint;
  readonly denominator: bigint; // strictly > 0n, reduced by gcd(|num|, den)
}
```

- **Invariants:**
  - `denominator > 0n` always (constructor throws on `0n`).
  - Every `Rational` is normalized immediately via Euclidean `gcd(|numerator|, denominator)`.
- **Core Operations:**
  - `add`, `subtract`, `multiply`, `divide`, `compare`, `equals`, `isZero`, `sum`, `min`, `max`.
  - `gcd(a, b)` and `lcm(a, b)` over `bigint` to compute *Asl al-Mas'alah* and *Al-Nisab al-Arba'ah* (*mumathalah, mudakhalah, muwafaqah, mubayanah*) for *Tashih*.
  - `allocateMinorUnits(netMinorUnits: bigint, weights: readonly bigint[])`: Projects exact integer *Siham* into currency minor units (cents/paise/fils) via integer division (`(netMinorUnits * shareSiham) / totalSiham`) and explicitly surfaces any indivisible remainder (`remainderMinorUnits`) rather than silently mutating shares.

---

## 5. Centralized Domain Registries (`src/domain/`)

1. **`src/domain/verification.ts`:**
   - Defines `VerificationStatus` matching `00-research-methodology.md` Section 5 verbatim as research provenance, not as the runtime support gate:
     - `'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)'`
     - `'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)'`
     - `'UNVERIFIED'`
     - `'SCHOLARLY VERIFIED'` *(reserved — never assigned programmatically)*
   - Defines `OpenQuestionId` matching `17-open-questions-and-verification.md` and `SafeguardPolicy` (`'ALLOW_WITH_PROVISIONAL_NOTICE' | 'BLOCK_AND_REFER_SCHOLAR'`). Blocking policies apply only when the corresponding unresolved branch is reached.
2. **`src/domain/heirs.ts`:**
   - Single source of truth (`HEIR_DEFINITIONS`) keyed by `HeirId`: tier (`1`–`10`), category (*Ashab-ul-Furood*, *Asabah*, *Dhawu al-Arham*, subsidiary), gender, deceased-gender compatibility, `minCount`/`maxCount`, Arabic name, English name, generational depth, and primary `ILF-*` Rule IDs.
3. **`src/domain/rules.ts`:**
   - Single source of truth (`RULE_REGISTRY`) mapping every Phase 1 Rule ID (`ILF-FND-*`, `ILF-QUR-*`, `ILF-HAD-*`, `ILF-TRM-*`, `ILF-CLS-*`) to its title, verification status, school scope (`'SHARED_SUNNI' | 'HANAFI_SPECIFIC' | 'HANAFI_MUFTA_BIHI'`), safeguard policy, and open-question blocker links.
4. **`src/domain/types.ts`:**
   - Defines pure immutable contracts (`EstateInput`, `NetEstateBreakdown`, `HeirInputEntry`, `SpecialCaseFlags`, `EligibilityReport`, `EligibilityRecord`, `CalculationInput`, `CalculationResult`, `CalculationStepTrace`, `SafeguardNotice`, `HeirDistributionLine`).

---

## 6. Explainable Calculation Engine Contract

The calculation engine (`src/modules/faraiz-engine/`) exposes a single pure entry point:

```ts
export interface FaraizEngine {
  calculate(input: CalculationInput): CalculationResult;
}
```

`CalculationResult` returns a discriminated union:
- **`status: 'BLOCKED_SAFEGUARD'`:** Returns no shares and includes the exact unsupported/unresolved case, applicable rule IDs, and research references alongside `eligibilityReport`.
- **`status: 'ZERO_NET_ESTATE'`:** Returns pre-distribution *Tarikah* ledger showing why no distributable remainder exists (`Rahn`/Debts consumed estate), plus `trace`.
- **`status: 'COMPLETED'`:** Returns `netEstate`, `eligibilityReport`, `aslAlMasalah`, `adjustmentType` (`'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH'`), `adjustedBase`, `juzAlSahm`, `tashihBase`, `distributions: HeirDistributionLine[]`, `remainderMinorUnits`, `trace: CalculationStepTrace[]`, and `triggeredRuleIds: RuleId[]`.

---

## 7. PDF Report Generation Strategy

- **Selected Architecture (Native Printable View `/report` + `@media print` CSS):**
  - **Why:** Rendering complex **Uthmani Quranic Arabic with full harakat/tanwin/maddah diacritics** (`ٱلْوَٰلِدَانِ`, `مِنۢ بَعْدِ`, `ءَابَآؤُكُمْ`) and mixed RTL/LTR tables inside client-side JS PDF canvas libraries (such as `@react-pdf/renderer` / `pdfkit` / `jsPDF`) frequently suffers from broken Arabic glyph shaping, detached diacritics, or BiDi reversals unless heavily patched with custom font shaper pipelines.
  - A dedicated Next.js printable route (`/report`, or print-specific view state) rendered with `next/font/google` (`Amiri` + `Inter`) and `@media print` `@page` rules leverages the browser's native **HarfBuzz** text shaper and vector SVG output from Recharts—guaranteeing **100% lossless Uthmani Arabic, crisp tables, and reliable "Save as PDF"** without external backend services.
  - `@react-pdf/renderer` may be evaluated later as a secondary direct-download enhancement **only** if automated visual QA confirms lossless Uthmani diacritic rendering.

---

## 8. State & Session Architecture

- **No Database / No Authentication:** Zero backend API routes or user accounts.
- **Session Orchestrator (`src/app/`):**
  - Holds `AppSessionState` (`deceasedGender`, `estateInput`, `heirCounts`, `impedimentFlags`, `specialCaseFlags`, `lastResult`, `activePresetId`) via React `useReducer`.
  - Syncs serializable input state (using stringified numbers/minor-unit amounts, never raw `bigint` in JSON) to `window.sessionStorage` under a versioned key (`ilm_ul_faraiz_session_v1`).
  - Supports instant **Reset** and **Clear Session** actions.

---

## 9. Comprehensive Automated Testing Strategy (`Vitest`)

| Layer | Directory | Coverage Target |
| :---: | :--- | :--- |
| **1. Math Invariants** | `tests/unit/math/` | `Rational` normalization, `gcd`/`lcm`, zero-denominator guards, *Al-Nisab al-Arba'ah*, minor-unit projection & remainder conservation. |
| **2. Domain & Validation** | `tests/unit/domain/` | Heir cardinality bounds, deceased-sex spousal toggles, *Tarikah* pre-distribution sequence (*Rahn -> Funeral -> Debts -> Wasiyyah <= 1/3*). |
| **3. Eligibility & *Hijab*** | `tests/unit/eligibility/` | *Mahrum* (*ka'l-ma'dum*) vs. *Mahjub* (blocked siblings still reducing mother), Hanafi *mufta bihi* (grandfather blocking siblings), Son's Daughter & Consanguine Sister *Asabah* conditions. |
| **4. Classical Hanafi Golden Cases** | `tests/faraiz-cases/` | Exact Share, `'Awl` (`6->7,8,9,10`, `12->13,15,17`, `24->27` *Al-Minbariyyah*), *Radd* (excluding spouses), *Al-Mushtarakah* (Full Brother = `0`), *Umariyyatayn*, Daughter + Son's Daughter + Sister (`Bukhari 6736/6742`). |
| **5. Safeguard Regression** | `tests/integration/` | Ensures genuinely unresolved or unsupported cases (`DHAWU-ARHAM-01`, spouse-involved `Radd`, `Haml`, `Mafqud`, `Khuntha`, etc.) return `BLOCKED_SAFEGUARD` with no shares, while supported cases execute without external approval. |

---

## 10. Project Folder Structure

```text
c:\projects\ilm-ul-faraiz\
├── docs/
│   ├── phase-1/                       # Immutable Phase 1 baseline (00–06, 16–19)
│   └── phase-2/
│       ├── functional-requirements.md
│       └── technical-architecture.md
├── src/
│   ├── app/                           # Next.js App Router shell, fonts, print styles
│   ├── components/
│   │   └── ui/                        # shadcn/ui primitives (added during UI phase)
│   ├── domain/                        # Centralized types, verification, heirs, rules
│   ├── lib/
│   │   ├── math/                      # BigInt exact Rational arithmetic & Tashih helpers
│   │   └── utils.ts                   # cn() class helper
│   └── modules/                       # 7 strictly independent modules
│       ├── family-tree/
│       ├── heir-selection/
│       ├── estate-management/
│       ├── eligibility-engine/
│       ├── faraiz-engine/
│       ├── results-visualization/
│       └── islamic-evidence/
├── tests/
│   ├── unit/
│   ├── faraiz-cases/
│   └── integration/
├── components.json
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```
