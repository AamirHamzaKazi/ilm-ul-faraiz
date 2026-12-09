# UI Design System — Ilm-ul-Faraiz (`علم الفرائض`)

**Phase:** 6 (UI/UX Design Planning — No Application Code Modified)  
**Design Direction:** **Minimal Islamic Contemporary**  
**Primary Context:** Exhibition iPad Kiosk (`1024px`–`1194px`), Public Mobile (`375px+`), Tablet (`768px+`), Laptop (`1280px+`), and Desktop (`1440px+`).  
**Jurisprudential Basis (internal; surfaced only in Methodology & Sources):** calculations follow the Hanafi school per [docs/phase-1/](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/00-research-methodology.md); verification statuses and safeguards remain enforced. Not part of primary visual branding.

---

## 1. Visual Identity & Architectural Philosophy

### 1.1 Brand Lockup
- **Primary Arabic Identity:** `علم الفرائض` rendered strictly in **Amiri Bold (`700`)**, `dir="rtl"`, `lang="ar"`, with `letter-spacing: 0` so calligraphic joins and vowel marks stay intact.
- **English Identity:** `ILM-UL-FARAIZ` rendered in **Playfair Display (`600`)** at display scale or uppercase **Inter (`600`, tracked `0.22em`)** in compact navigation headers.
- **Architectural Divider:** Between Arabic and English titles sits a `1px` hairline rule in **Warm Gold (`#F0D58A`)** interrupted at center by an `8px` eight-fold geometric *Khatam* diamond star (`stroke-width: 1px`, `#F0D58A`).
- **Public name:** only `علم الفرائض` and `ILM-UL-FARAIZ`. No school, "archive" or "provisional" labels in the primary interface.
- **English Subtitle:** `"Understand how Islamic inheritance works — step by step."`

### 1.2 Exhibition Design Principles
1. **Museum Exhibition + Legal Monograph Ethos:** Every screen should feel like an interactive classical manuscript folio displayed on a calibrated dark-navy museum plinth — quiet, disciplined, spacious, and intellectually serious.
2. **Flat Architectural Depth (Zero SaaS Clutter):** Elevation is communicated strictly by tonal shifts between recessed **Deep Navy (`#1B2229`)**, primary **Midnight Navy (`#212932`)**, archival **Soft Ivory (`#F5F1E6`)**, and crisp `1px`–`1.5px` structural rules.
3. **Explicit Anti-Patterns (Forbidden):**
   - No multi-stop atmospheric gradients or radial glow blobs.
   - No glassmorphism (`backdrop-filter: blur`), frosted cards, or translucent neon borders.
   - No drop shadows (`box-shadow` omitted across UI cards and nodes).
   - No silhouette mosque/dome/lantern illustrations or decorative pseudo-Arabic swashes.
   - No conventional multi-column dropdown forms replacing the Interactive Family Tree.

---

## 2. Colour Palette, Semantic Tokens & Contrast Verification

### 2.1 Approved Palette Tokens (6 Core Colours Only)

| Token Name | CSS Variable | Hex | RGB | Visual Role & Balance (~70/20/10) |
| :--- | :--- | :--- | :--- | :--- |
| **Midnight Navy** | `--ilf-navy-midnight` | `#212932` | `33, 41, 50` | Primary viewport canvas (~50% of ~70% navy mass), elevated interactive tree nodes, open workspace surface. |
| **Deep Navy** | `--ilf-navy-deep` | `#1B2229` | `27, 34, 41` | Header/footer plinths, recessed summary wells, side-drawer wells, dark-text ink on Warm Gold buttons (~20% navy mass). |
| **Soft Ivory** | `--ilf-ivory-soft` | `#F5F1E6` | `245, 241, 230` | Primary reading ink, Uthmani Qur'anic script, Arabic titles, archival review cards & print preview surfaces (~20% visual mass). |
| **Warm Gold** | `--ilf-gold-warm` | `#F0D58A` | `240, 213, 138` | Primary CTAs, active tree node borders/titles, exact fraction highlights, deceased central halo, active stepper rings (~10% visual mass). |
| **Muted Grey** | `--ilf-grey-muted` | `#A5A69D` | `165, 166, 157` | Secondary descriptions, transliterations (*Zawj, Ab, Jadd Sahih*), axis labels, metadata footnotes, unselected node typography. |
| **Muted Olive** | `--ilf-olive-muted` | `#7F806F` | `127, 128, 111` | `1px–1.5px` structural hairlines, genealogy connector paths, dashed borders for *Mahjub*/*Mahrum* states, `4%–9%` geometric vector rules. |

### 2.2 Alpha-Derived Hairline Tokens (Derived Strictly from Approved Palette)

| Token Name | Value | Usage |
| :--- | :--- | :--- |
| `--ilf-line-subtle` | `rgba(245, 241, 230, 0.12)` | Dividers inside `#212932` / `#1B2229` cards and table row hairlines. |
| `--ilf-line-olive` | `rgba(127, 128, 111, 0.40)` | Default genealogy connectors and unselected card frames. |
| `--ilf-line-gold-soft` | `rgba(240, 213, 138, 0.28)` | Subtle section dividers, reduced (`MAHJUB_NUQSAN`) frames, focus halo rings. |
| `--ilf-surface-gold-tint` | `rgba(240, 213, 138, 0.08)` | Selected node fill wash and hovered chart row highlight. |
| `--ilf-surface-olive-tint` | `rgba(127, 128, 111, 0.12)` | Blocked (`MAHJUB_HIRMAN`) and `MAHRUM` muted background wash. |
| `--ilf-pattern-gold` | `rgba(240, 213, 138, 0.03)` | Extremely subtle `1px` stroke 8-fold pattern (3% max) in margins only; never behind title, body copy or CTA. |
| `--ilf-pattern-olive` | `rgba(127, 128, 111, 0.08)` | Subtle architectural grid / medallion stroke in tree canvas backdrop. |

### 2.3 Verified WCAG 2.1 Contrast Matrix

All primary text pairings achieve **WCAG AAA (>= 7:1)** or **AA (>= 4.5:1)**. **Muted Olive (`#7F806F`) is restricted strictly to non-text `1px–1.5px` structural graphics, borders, and `18px+` decorative architectural indicators — never body copy.**

| Foreground | Background | Contrast Ratio | WCAG Rating | Permitted Usage |
| :--- | :--- | :---: | :---: | :--- |
| `#F5F1E6` (Soft Ivory) | `#1B2229` (Deep Navy) | **14.23 : 1** | **AAA** | Primary body copy, Arabic headings, card titles on Deep Navy wells. |
| `#F5F1E6` (Soft Ivory) | `#212932` (Midnight Navy) | **13.03 : 1** | **AAA** | Primary body copy, Uthmani verses, Hadith translations on Midnight canvas. |
| `#212932` (Midnight Navy) | `#F5F1E6` (Soft Ivory) | **13.03 : 1** | **AAA** | Light archival callout sheets, Review cards, Printable Report ink. |
| `#1B2229` (Deep Navy) | `#F0D58A` (Warm Gold) | **11.16 : 1** | **AAA** | Primary CTA button text, active numeric pill ink, gold badge labels. |
| `#F0D58A` (Warm Gold) | `#1B2229` (Deep Navy) | **11.16 : 1** | **AAA** | Exact rational fractions, *Siham*, active step numbers, section overlines. |
| `#F0D58A` (Warm Gold) | `#212932` (Midnight Navy) | **10.22 : 1** | **AAA** | Active heir names, Arabic brand title, key summary figures. |
| `#A5A69D` (Muted Grey) | `#1B2229` (Deep Navy) | **6.53 : 1** | **AA+** | Transliterations, captions, step metadata, secondary explanations. |
| `#A5A69D` (Muted Grey) | `#212932` (Midnight Navy) | **5.98 : 1** | **AA** | Supporting descriptions, muted chart labels, unselected labels. |
| `#7F806F` (Muted Olive) | `#1B2229` | **3.99 : 1** | **UI 3:1+** | `1px–1.5px` structural borders, inactive connectors, architectural rules ONLY. |
| `#7F806F` (Muted Olive) | `#212932` | **3.66 : 1** | **UI 3:1+** | Inactive genealogy lines, geometric watermarks, non-text dividers ONLY. |

### 2.4 Non-Colour Accessibility Redundancy
Because only six harmonious tones are used (without bright red/green traffic lights), state communication **never relies on colour alone**:
- **Line Geometry:** Solid `1.5px` border (`ELIGIBLE_*`), Left Accent Double-Bar + `1px` border (`MAHJUB_NUQSAN`), `1.5px` Dashed Border (`MAHJUB_HIRMAN`), `1.5px` Dotted Border + Diagonal Corner Rule (`MAHRUM`), Double-Rule Frame (`SAFEGUARD_BLOCKED`).
- **Explicit Pill Badges + Lucide Icons:** `Check` (Eligible), `ArrowDownRight` (Reduced), `Ban` (Blocked), `ShieldAlert` (Barred *Mahrum*), `Scale` (Scholar Review), `Minus` (Unselected).

---

## 3. Typography System

### 3.1 Font Pairing & `next/font/google` Configuration
| Family | Weights | Subsets | Variable | Intended Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Amiri** | `400`, `700` | `arabic`, `latin` | `--font-arabic` | Arabic brand title (`علم الفرائض`), Uthmani Qur'anic verses (`4:7, 4:11, 4:12, 4:176`), Hadith *matns*, Arabic heir names (*Zawj, Ab, Jadd Sahih*), Arabic stage subtitles. |
| **Playfair Display** | `400`, `500`, `600` | `latin` | `--font-display` | `ILM-UL-FARAIZ` masthead lockup, screen titles (`H1`), ceremonial section headings (`H2`), archival report headings. |
| **Inter** | `400`, `500`, `600` | `latin` | `--font-sans` | Interface controls, body explanations, family-tree labels, tables, buttons, badges, quantitative numbers (`tabular-nums`). |

### 3.2 Responsive Type Scale

| Token Role | Font | Desktop (`1440px+`) & Laptop (`1280px`) | iPad (`768px–1194px`) | Mobile (`375px+`) | Line Height & Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Brand Arabic Hero** | Amiri `700` | `56px` (`3.5rem`) | `48px` (`3rem`) | `38px` (`2.375rem`) | `lh: 1.35`, `ls: 0` |
| **Display Title (`H1`)** | Playfair Display `600` | `40px` (`2.5rem`) | `34px` (`2.125rem`) | `28px` (`1.75rem`) | `lh: 1.15`, `ls: -0.015em` |
| **Section Heading (`H2`)** | Playfair Display `500` | `26px` (`1.625rem`) | `24px` (`1.5rem`) | `21px` (`1.3125rem`) | `lh: 1.25`, `ls: -0.01em` |
| **Quranic Uthmani Verse** | Amiri `400` | `24px` (`1.5rem`) | `22px` (`1.375rem`) | `20px` (`1.25rem`) | `lh: 2.05`, `ls: 0`, `dir="rtl"` |
| **Arabic Heir Node Label** | Amiri `700` | `20px` (`1.25rem`) | `19px` (`1.1875rem`) | `18px` (`1.125rem`) | `lh: 1.45`, `ls: 0`, `dir="rtl"` |
| **Body Primary** | Inter `400` | `16px` (`1rem`) | `16px` (`1rem`) | `15px` (`0.9375rem`) | `lh: 1.6`, `ls: 0` |
| **Quantitative / Fraction** | Inter `600` (`tabular-nums`) | `18px–28px` | `16px–24px` | `15px–22px` | `lh: 1.2`, `lining-nums tabular-nums` |
| **Overline / Rule ID Tag** | Inter `600` | `11px`–`12px` | `11px`–`12px` | `11px` | `lh: 1.3`, `ls: 0.14em` uppercase |

### 3.3 Mandatory Arabic Script Safeguards
1. Always set `dir="rtl"` and `lang="ar"` directly on the Arabic element (`<span dir="rtl" lang="ar" className="font-arabic">`) — never let surrounding LTR text reorder Arabic punctuation or brackets.
2. **Zero positive letter-spacing (`letter-spacing: 0`)** on `.font-arabic` so cursive ligatures never break.
3. Minimum line height `2.0` on Qur'anic verses (`Surah An-Nisa 4:7, 4:11, 4:12, 4:176`) so stacked Uthmani *maddah*, *shaddah*, *tanwin*, and small *alif khanjariyah* diacritics never clip vertically.
4. Arabic UI labels inside heir cards never shrink below `16px` (`18px` standard).

---

## 4. Subtle Islamic Geometric Pattern & Ornamentation

### 4.1 Eight-Fold *Khatam* Vector Grammar
- **Geometry:** Constructed from two concentric rotated squares (`0°` and `45°`) inside a `64×64` repeating tile connected by crisp `1px` orthogonal symmetry axes — zero curves, zero organic scrollwork, zero fills.
- **Line Weight:** `strokeWidth={1}` with `vectorEffect="non-scaling-stroke"`.
- **Opacity Discipline:**
  - Welcome Screen: `#F0D58A` at `3%` opacity maximum, outer margins only, fading to nothing before the text column; it must never compete with the Arabic title, English identity or primary CTA, and is removed under `prefers-contrast: more`.
  - Central **Deceased (*Al-Muwarith*)** Family Tree root node: Single concentric 8-fold octagram ring (`#F0D58A` at `28%` opacity) framing the central medallion.
  - Section dividers: `1px` horizontal rule (`rgba(240, 213, 138, 0.28)`) with one `10px` center star diamond.

---

## 5. Signature Components & State Specifications

### 5.1 Architectural Spacing & Grid Scale
- Base grid unit: `4px`. Spacing rhythm: `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`.
- Card internal padding: `16px` (compact tree node), `24px` (ledger/panel), `32px` (hero/summary plinth).
- Corner radii: `2px` (`buttons`, `badges`), `4px` (`cards`, `tree nodes`, `inputs`), `9999px` (only circular stepper `-`/`+` hit buttons if circular, or crisp `4px` square touch keys — `4px` architectural touch keys are preferred across the whole system for cohesion).

### 5.2 Genealogical Node Card — Visual State Matrix (`EligibilityStatus | 'UNSELECTED'`)

Every heir node in `src/modules/family-tree/` renders a uniform structural footprint containing:
1. Top row: Arabic name (`Amiri 18–20px`, RTL) + Rule/Status micro-pill (when selected).
2. Middle row: English name (`Inter 500`, Soft Ivory or Muted Grey) + Transliteration (`Inter 400`, `#A5A69D`, e.g. *Jadd Sahih*).
3. Bottom row: Touch-friendly `[ − ]  Count  [ + ]` stepper + optional `[Depth ▾]` / `[Impediment ⚑]` compact action trigger + `"Why?"` explanation affordance whenever excluded/reduced.

| State (`EligibilityStatus`) | Fill Surface | Border Treatment | Arabic / Title Ink | Status Pill Label | Line Connector Style |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`UNSELECTED`** (`count === 0`) | `#1B2229` | `1px solid rgba(127,128,111,0.35)` | `#A5A69D` (Grey) | Hidden / `0` muted | `1px solid rgba(127,128,111,0.28)` |
| **`ELIGIBLE_FARD`** | `#212932` + `rgba(240,213,138,0.06)` wash | `1.5px solid #F0D58A` | `#F5F1E6` (Ivory) | `Fard • Eligible` (`#1B2229` on `#F0D58A`) | `1.5px solid #F0D58A` |
| **`ELIGIBLE_ASABAH`** / **`ELIGIBLE_DUAL`** / **`ELIGIBLE_RADD`** | `#212932` + `rgba(240,213,138,0.08)` wash | `1.5px solid #F0D58A` | `#F5F1E6` (Ivory) | `Asabah` / `Fard + Asabah` / `Radd` (`#F0D58A` border) | `1.5px solid #F0D58A` |
| **`MAHJUB_NUQSAN`** (Reduced, Eligible) | `#212932` | `1.5px solid rgba(240,213,138,0.55)` + `4px` left `#F0D58A` bar | `#F5F1E6` (Ivory) | `Reduced • Nuqsan` (`#F0D58A` text on `#1B2229`) | `1.5px dashed #F0D58A` |
| **`MAHJUB_HIRMAN`** (Totally Blocked) | `#1B2229` + `rgba(127,128,111,0.10)` wash | `1.5px dashed #7F806F` | `#A5A69D` (Muted) | `Blocked • Hirman` (`#A5A69D` on `#212932`, `#7F806F` border) | `1.5px dashed #7F806F` |
| **`MAHRUM`** (Barred by Impediment) | `#1B2229` | `1.5px dotted #7F806F` + corner slash rule | `#A5A69D` (Muted) | `Barred • Mahrum` (`#F5F1E6` on `#212932`, dotted frame) | `1px dotted rgba(127,128,111,0.45)` (*ka'l-ma'dum*) |
| **`SAFEGUARD_BLOCKED`** | `#212932` | `3px double #F0D58A` | `#F0D58A` (Gold) | `Scholar Review` (`#1B2229` on `#F0D58A` with `Scale` icon) | `1.5px dotted #F0D58A` |
| **`RESIDUE_EXHAUSTED`** (Post-Calc `0` e.g. *Al-Mushtarakah*) | `#1B2229` | `1.5px dashed #A5A69D` | `#A5A69D` | `Residue 0` (`#A5A69D` pill) | `1.5px dashed #A5A69D` |

> **Critical Persistence Rule:** A node transitioning to `MAHJUB_HIRMAN`, `MAHRUM`, or `SAFEGUARD_BLOCKED` **never disappears or collapses to zero**. Its count stays clearly visible alongside a muted pill (`Blocked by Father`) and a tactile `1-tap` explanation trigger.

### 5.3 Touch-Friendly Count Stepper (`48px` Mobile / `52px` iPad)
- Stepper layout inside node footer: `[ − ]` (`52×52px` on iPad, `48×48px` on mobile, `36×36px` pointer on Desktop) | Count (`20px` `Inter 600` `tabular-nums`, `#F0D58A` when `> 0`) | `[ + ]`.
- Buttons use `#1B2229` background, `1px solid rgba(240,213,138,0.45)` when active, `#F5F1E6` icon stroke; disabled min/max state lowers border to `rgba(127,128,111,0.25)` with `#7F806F` icon stroke (`aria-disabled="true"`).
- Hitting `+` on a singleton (`father`, `mother`, `husband`, grandparents) toggles `0 -> 1` cleanly (`maxCount: 1`); `wife` enforces `0–4`; plural heirs enforce `0–50`.

### 5.4 Primary & Secondary Button Grammar
- **Primary CTA:** `#F0D58A` solid fill, `#1B2229` text (`16px` `Inter 600`), `52px` min height on touch viewports, `2px` crisp radius; hover shifts lightly to `#F5F1E6` background (`150ms` transition).
- **Secondary Architectural CTA:** `#212932` fill, `1px solid #F0D58A` border, `#F5F1E6` text (`52px` min height on touch).
- **Tertiary / Ghost Action:** Transparent fill, `#F0D58A` or `#A5A69D` text with subtle underline on hover.
- **Destructive / Reset Session Action:** `#1B2229` fill, `1px solid #7F806F` border, `#F5F1E6` text, guarded by inline two-step confirmation (`"Confirm Reset"`).

### 5.5 Recharts Palette Lock (`src/modules/results-visualization/`)
Charts strictly forbid rainbow colours. Series segments use:
1. Primary Heir Group 1: `#F0D58A` (Warm Gold)
2. Heir Group 2: `#F5F1E6` (Soft Ivory)
3. Heir Group 3: `#A5A69D` (Muted Grey)
4. Heir Group 4: `#7F806F` (Muted Olive)
5. Heir Group 5+: Alternating `#D6BC70` / `#D9D4C7` *or* crisp `#212932` fill with `#F0D58A` diagonal SVG hatch `<pattern>` (recommended so all fills stay strictly within the 6 exact hex tokens!).
- Gridlines: `1px` `rgba(127, 128, 111, 0.25)`; Tooltips: `#1B2229` surface, `1px solid #F0D58A`, `#F5F1E6` text (`tabular-nums`).

### 5.6 Framer Motion Choreography
- Curves: `cubic-bezier(0.22, 1, 0.36, 1)` (`180ms–260ms`).
- Only animate `opacity` and `transform` (`y`, `scale`) — never animate heavy layout reflows inside SVG trees except smooth status/border color fades (`180ms`).
- All transitions honor `@media (prefers-reduced-motion: reduce)` and Framer Motion `<MotionConfig reducedMotion="user">`.
