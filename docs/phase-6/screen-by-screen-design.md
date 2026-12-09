# Screen-by-Screen UI/UX Design Specification — Ilm-ul-Faraiz (`علم الفرائض`)

**Phase:** 6 (UI/UX Design Planning Only — Zero Code Changes)  
**Design System Reference:** [ui-design-system.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-6/ui-design-system.md)  
**Responsive Spec Reference:** [responsive-design-specification.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-6/responsive-design-specification.md)  
**Flow Sequence:** Welcome (`1`) → Deceased Details (`2`) → Interactive Family Tree (`3`) → Estate Details (`4`) → Review Details (`5`) → Calculation Transition (`6`) → Results Dashboard (`7`) ↔ Individual Heir Explanation (`8`) → Printable Report (`9`).

---

## Persistent Application Shell (Screens 2–8)

Across Screens 2–5 and 7–8 (omitted on Screen 1 Hero, Screen 6 Transition, and `@media print` Screen 9):
- **Top Plinth (`64px` desktop/iPad, `56px` mobile, `#1B2229`, `1px` bottom border `rgba(127,128,111,0.3)`):**
  - **Left:** Compact Brand Mark (`علم الفرائض` + `ILM-UL-FARAIZ`) returning to Welcome (with confirmation if a session is active).
  - **Center (Desktop/iPad Landscape) / Second Thin Rail (iPad Portrait/Mobile):** 4-Step Progress Breadcrumb: `1 Deceased` · `2 Family Tree` · `3 Estate` · `4 Review` (active step in `#F0D58A`, completed steps clickable).
  - **Right:** `[Methodology & Sources]` text button + `[Reset]` architectural action.
- **No persistent "provisional" ribbon.** Educational disclaimers live in the **Methodology & Sources** section (Section S below) and in contextual notices exactly where they matter (see Screens 5, 7, 9). Underlying safeguards (`BLOCK_AND_REFER_SCHOLAR`, `SafeguardNotice`, verification statuses) are unchanged and still surface wherever triggered.

---

## Section S: Methodology & Sources (Dedicated Information Section)

Reachable from the header on every screen, the Welcome footer, and every evidence link. Opens as a right-docked panel (Desktop/iPad Landscape) or full-height sheet (Portrait/Mobile), styled in `#1B2229` with Soft Ivory text.
- **How Calculations Work:** Plain-language overview of the pre-distribution order, family eligibility and exact-fraction arithmetic.
- **Jurisprudential Basis:** States that calculations follow the **Hanafi school** and lists the Qur'anic verses (`4:7, 4:11, 4:12, 4:176`), Hadith references and classical texts used (`ILF-*` rules).
- **Educational Notice:** Concise, calm statement that this is an educational tool whose rulings are pending formal review by a qualified scholar, and that complex or disputed estates should be referred to a Mufti. This replaces any provisional branding on primary screens (`ALL-FOUNDATION-01` content retained here verbatim in substance).
- **Verification Status & Open Questions:** Verification statuses and referral cases (`DHAWU-ARHAM-01`, `QATL-DETAILS-01`, etc.) explained without technical jargon.

---

## Screen 1: Welcome / Landing Screen *(Primary Entry)*

An elegant, spacious title folio that tells a first-time visitor in seconds what the platform does. Scrolling is acceptable and expected on shorter viewports; quality of spacing, typography and touch comfort take priority over fitting everything on one screen.

### 1.1 Public Brand Identity
- **Public name:** **`علم الفرائض`** with **`ILM-UL-FARAIZ`**. No other brand labels.
- **Removed from the interface:** "HANAFI JURISPRUDENCE ARCHIVE", "PROVISIONAL HANAFI ARCHIVE", "Hanafi School Exclusively", and "Hanafi" in the English subtitle. No "Provisional" wording anywhere on the Welcome Screen.
- The Hanafi basis is documented only in Methodology & Sources.

### 1.2 Header & Navigation Design
- **Height:** `72px` (Desktop/iPad), `60px` (Mobile), `#1B2229` with a `1px solid rgba(127,128,111,0.25)` bottom border.
- **Left:** Compact monogram square (`36×36px`, `1px solid #F0D58A`) holding a minimal eight-fold star, followed by the wordmark `ILM-UL-FARAIZ` (`Inter 600`, tracked uppercase `13px`, `#F5F1E6`). No descriptor tagline.
- **Right (Desktop / iPad):** `How It Works` (anchors to the intro section), `Sample Cases`, `Methodology & Sources` (`14px Inter 500`, `#F5F1E6`, hover `#F0D58A`, minimum `44px` touch height).
- **Mobile (`375px+`):** Single `Menu` button opening a full-width sheet with the same three links; the primary CTA remains directly in the hero.

### 1.3 Background & Geometric Pattern (Extremely Subtle)
- **Canvas:** Solid `#212932`; optional recessed `#1B2229` outer margin on large screens.
- **Eight-fold pattern:** `1px` vector lines in `#F0D58A` at **`3%` opacity maximum** (or `#7F806F` at `6%`), placed only in the outer margins, the header-to-hero edge, and as a faint single medallion beside the intro section. It fades to zero before any text column and is never placed behind the Arabic title, English identity, body copy or the CTA.
- **Hard rule:** if the pattern is perceptible at a glance next to the title or CTA, it is too strong. Under `prefers-contrast: more` and in print it is removed entirely.

### 1.4 Hero Block (All Breakpoints)
Centered column (`max-width: 760px`), generous vertical padding (`96px` top / `72px` bottom Desktop, `72px / 56px` iPad, `48px / 40px` Mobile):
1. **Arabic title:** **`علم الفرائض`** — `Amiri 700`, `56px` Desktop / `48px` iPad / `38px` Mobile, `#F5F1E6`, `dir="rtl" lang="ar"`, `letter-spacing: 0`.
2. **Divider:** `1px` `#F0D58A` rule (`160px`, `110px` on mobile) with a central `8px` star diamond.
3. **English identity:** **`ILM-UL-FARAIZ`** — `Playfair Display 600`, `40px / 34px / 26px`, `#F5F1E6`.
4. **Subtitle:** *"Understand how Islamic inheritance works — step by step."* — `Inter 400`, `18px / 17px / 15px`, `#A5A69D`, max two lines.
5. **Concise introduction (`max 3 lines`):** *"Build a family tree, enter the estate, and see who inherits what — with every ruling explained in plain language and linked to its source."* — `Inter 400`, `16px`, `#F5F1E6` at full strength, `lh: 1.7`.
6. **CTAs:** see 1.5.

### 1.5 Call-to-Action Design
- **Primary:** **`[ Begin Calculation  → ]`** — `#F0D58A` fill, `#1B2229` ink (`11.16 : 1`), `Inter 600 16px`, `2px` radius, `56px` height, `320px` wide on Desktop/iPad, `100%` on Mobile. Hover to `#F5F1E6` (`150ms`); focus ring `2px #F0D58A` with `2px` offset.
- **Secondary:** **`[ Explore a Sample Case ]`** — `#212932` fill, `1px solid #F0D58A`, `#F5F1E6` ink, `54px` height.
- **Returning visitor state:** a quiet inline strip offers `Resume your session` / `Start fresh` so no work is lost and kiosks can be reset cleanly.

### 1.6 "What You Can Do" Introduction Section
Directly below the hero, on `#1B2229` with a `1px` `rgba(127,128,111,0.3)` top hairline. Section heading **"What Ilm-ul-Faraiz does"** (`Playfair Display 500`, `26px`). Three equal cards, visitor-friendly language only (no technical terms):

| # | Card Title | Description (`15px Inter`, `#A5A69D`) |
| :-: | :--- | :--- |
| 01 | **Understand Family Relationships** | "Build your family tree and see which relatives are entitled to inherit — and why others are not." |
| 02 | **Explore Estate Distribution** | "Enter assets, debts and bequests and see what is left to divide among the heirs." |
| 03 | **See Transparent Calculations** | "Follow every step of the working, with each ruling explained and linked to its source." |

Card anatomy: small gold numeral (`Inter 600 12px`, tracked), title (`Inter 600 18px`, `#F5F1E6`), description, `1px solid rgba(127,128,111,0.32)` frame, `4px` radius, `24px–32px` padding. Cards are informational (non-interactive) so they never look like buttons. A closing line links to **How it works →** and **Methodology & Sources →**.

### 1.7 Desktop Layout Concept (`1280px` and `1440px+`)
```text
+-----------------------------------------------------------------------------+
| [✦] ILM-UL-FARAIZ                 How It Works  Sample Cases  Methodology   |
+-----------------------------------------------------------------------------+
|  ░ (3% gold pattern in outer margins only — fades before the text column) ░ |
|                                                                             |
|                              علم الفرائض                                     |
|                      ───────── ✦ ─────────                                  |
|                             ILM-UL-FARAIZ                                   |
|        Understand how Islamic inheritance works — step by step.             |
|                                                                             |
|   Build a family tree, enter the estate, and see who inherits what —        |
|   with every ruling explained in plain language and linked to its source.   |
|                                                                             |
|          [ Begin Calculation  → ]     [ Explore a Sample Case ]             |
|                                                                             |
+-----------------------------------------------------------------------------+
|                       What Ilm-ul-Faraiz does                               |
|  ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐          |
|  | 01                | | 02                | | 03                |          |
|  | Understand Family | | Explore Estate    | | See Transparent   |          |
|  | Relationships     | | Distribution      | | Calculations      |          |
|  | short description | | short description | | short description |          |
|  └───────────────────┘ └───────────────────┘ └───────────────────┘          |
+-----------------------------------------------------------------------------+
| ILM-UL-FARAIZ · علم الفرائض     Methodology & Sources · Sample Cases · Reset |
+-----------------------------------------------------------------------------+
```
Page scrolls naturally; the hero and the introduction section are separate, generously spaced bands.

### 1.8 iPad Layout Concepts (Scrolling Accepted)
- **Landscape (`1024×768` – `1194×834`):** Hero occupies the first screen with comfortable padding; the three cards sit in a `3-column` band below, reached by a natural scroll. Nothing is compressed to avoid scrolling. All touch targets `>= 52px`.
- **Portrait (`768×1024` – `834×1194`):** Single `640px` column. Hero, side-by-side CTAs (`54px`), then the three cards in a `3-column` row (or `1-column` full-width if descriptions would wrap beyond four lines), then footer.

### 1.9 Mobile Layout Concept (`375px+`)
Edge-to-edge `#212932`, `20px` padding, `56px` header with Menu button. Stack: Arabic title (`38px`) → rule → `ILM-UL-FARAIZ` (`26px`) → subtitle → introduction → full-width primary CTA (`52px`) → full-width secondary CTA (`50px`) → "What Ilm-ul-Faraiz does" with three stacked full-width cards (`1px` gold left accent, `20px` padding) → footer. No horizontal scroll.

### 1.10 Footer Design
Recessed `#1B2229` strip, `1px` top hairline `rgba(127,128,111,0.3)`, `13px Inter 400`, `#A5A69D`:
- **Left:** `ILM-UL-FARAIZ · علم الفرائض`
- **Right:** `Methodology & Sources` · `Sample Cases` · `Reset`
- **Line below (small):** *"An educational tool. See Methodology & Sources for how rulings are derived and verified."* — links to Section S. No "provisional" or school branding.

### 1.11 States
- *Default:* hero + introduction.
- *Returning session:* resume / start fresh strip.
- *Reduced motion / high contrast:* pattern removed, no entrance animation.

---

## Screen 2: Deceased Details Screen (`Step 1 of 4`)

### 2.1 Layout & Visual Hierarchy
- **Max Canvas Width:** `880px` centered in `#212932`.
- **Top Section:** Arabic micro-heading `بيانات المتوفى` (`Amiri 20px`, `#F0D58A`) + English Heading `About the Deceased` (`Playfair Display 34px`, `#F5F1E6`) + concise context note explaining how deceased sex configures surviving spouse slots (*Zawj* vs. *Zawjah*).
- **Primary Selector:** Two side-by-side architectural plinth cards (`grid-cols-2` on `>= 640px`, stacked `grid-cols-1` on mobile):
  - **Male Deceased (*Al-Muwarith*)**: Enables `Wife / Wives (0–4)` on the Family Tree.
  - **Female Deceased (*Al-Muwarithah*)**: Enables `Husband (0–1)` on the Family Tree.
- **Optional Reference Label:** Minimalist single-line archival input (`"Optional Estate Label (e.g., Exhibition Case #4)"` — local session only).
- **Expandable Special-Case Screening Accordion (`SpecialCaseFlags`):** Collapsed by default (`"Do any special jurisprudential conditions apply?"`), opening cleanly to expose 8 binary touch toggles (`Haml`, `Mafqud`, `Khuntha Mushkil`, `Talaq al-Farar`, `Gharqa / Hadma`, `Munasakhah`, `Homicide Boundary Dispute`, `Universal Waqf Bequest`).

### 2.2 Typography, Colours & Interactions
- Unselected gender card: `#1B2229` fill, `1px solid rgba(127,128,111,0.4)`, `#F5F1E6` title, `#A5A69D` explanatory subtext.
- Selected gender card: `#212932` fill, `2px solid #F0D58A` border, `rgba(240,213,138,0.06)` background tint, crisp top-right `#F0D58A` check badge (`18px`).
- Toggling any flag inside `SpecialCaseFlags` reveals an immediate inline `#1B2229` advisory card (`3px double #F0D58A` border) explaining why that queued/unverified rule will halt automatic numeric shares under `BLOCK_AND_REFER_SCHOLAR`.

### 2.3 Responsive Behaviour & States
- **Mobile (`375px+`):** Cards stack vertically (`min-height: 96px` each); sticky bottom navigation bar (`64px`, `#1B2229`) holds `[ ← Back ]` and `[ Build Family Tree → ]` (`52px` primary `#F0D58A` button).
- **Empty / Error State:** Primary CTA remains disabled (`#7F806F` outline, `#A5A69D` label) or prompts gently inline (`"Select Male or Female deceased to configure family lineage"`) until gender is chosen. Switching gender after spouses were entered opens an inline confirmation pill noting `Husband/Wife` will clear cleanly (`setDeceasedGender`).

---

## Screen 3: Interactive Family Tree Screen (`Step 2 of 4` — Signature Interaction)

This screen is the centerpiece of **Ilm-ul-Faraiz**. It never reverts to a stacked dropdown form; every selection occurs directly on the lineage diagram or mobile expandable genealogy branches, driving live `DynamicEligibilitySnapshot` evaluation on every tap.

### 3.1 Desktop (`1280px+`) & iPad Landscape (`1024px–1194px`) Layout
```text
+-------------------------------------------------------------------+--------------------------+
| LINEAGE CANVAS (~68%–70% Width, #212932, zero horizontal scroll)  | ELIGIBILITY INSPECTOR    |
|                                                                   | (~30%–32%, #1B2229)      |
|   [Maternal GM]  [Paternal GM]  [Paternal GF (Jadd)]              | Live Summary Pills:      |
|         \              |             /                            |  • 3 Eligible Heirs      |
|          +--------- [Mother] ---- [Father]                        |  • 2 Blocked (Hirman)    |
|                         |                                         |  • 1 Reduced (Nuqsan)    |
|   [Uterine Sibs] ── [ DECEASED ✦ ] ── [Wife / Husband]            | ──────────────────────── |
|   [Full Siblings]       |          ── [Nephews / Uncles ▾]        | Selected/Tapped Node     |
|   [Consang. Sibs]       |                                         | Explanation Card:        |
|                   [Son] + [Daughter]                              |  "Full Brother:          |
|                     |                                             |   Blocked by True        |
|               [Son's Son] + [Son's Daughter]                      |   Grandfather (Imam      |
|                                                                   |   Abu Hanifah mufta      |
|  [ + Advanced Branches: Dhawu al-Arham (Tier 6) & Tiers 7–9 ▾ ]   |   bihi — ILF-QUR-004)"   |
+-------------------------------------------------------------------+--------------------------+
| Bar: [ ← Deceased ]    [ Quick Presets ]        [ Next: Estate Ledger (Tarikah) → ]          |
+----------------------------------------------------------------------------------------------+
```

### 3.2 Tree Topology & Branch Organization
The **Deceased (*Al-Muwarith*)** node sits anchored at the visual center/heart of the lineage canvas inside a `1px` eight-fold `#F0D58A` medallion ring, radiating clean `1.5px` orthogonal hairline connectors into **6 distinct relationship branches**:
1. **Spousal Branch (Horizontal Right of Deceased):** `Husband (0–1)` or `Wife (0–4)` dynamically matched to deceased gender.
2. **Parents Branch (Directly Above Deceased):** `Father (Ab)` and `Mother (Umm)`.
3. **Grandparents Branch (Upper Ascendant Row above Parents):** `True Paternal Grandfather (Jadd Sahih, Depth 2/3+)`, `True Paternal Grandmother`, `True Maternal Grandmother`.
4. **Descendants Branch (Directly Below Deceased, Two Tiers):**
   - Generation 1: `Son (Ibn)`, `Daughter (Bint)`.
   - Generation 2+: `Son's Son (Ibn al-Ibn)`, `Son's Daughter (Bint al-Ibn)` with inline generational depth chip (`[Gen 2 ▾]` allowing `Depth 2`, `Depth 3`, or adding an additional depth row cleanly).
5. **Siblings Branch (Collateral Left of Deceased):** `Full Brother / Full Sister`, `Consanguine Brother / Consanguine Sister`, `Uterine Brother / Uterine Sister`.
6. **Extended Agnates & Subsidiary Tiers (Expandable Right-Lower / Drawer Branches):**
   - *Nephews & Uncles (Tier 2 Extended Asabah):* `Full Brother's Son`, `Consanguine Brother's Son`, `Full Paternal Uncle`, `Consanguine Paternal Uncle`, `Full/Consanguine Paternal Uncle's Son`.
   - *Distant Kindred & Subsidiary Tiers (Tiers 6–9 — Collapse/Expand Tray):* Sub-Classes 1–4 of *Dhawu al-Arham* (`daughters_child`, `maternal_grandfather`, `sisters_or_non_agnatic_siblings_child`, `maternal_uncle_aunt_or_paternal_aunt`), plus Tiers 7–9 (`mawla_al_muwalah`, `muqarr_lahu`, `universal_legatee`), clearly labeled with a `Scholarly Safeguard` micro-tag.

### 3.3 Node Anatomy, States & Impediments (*Mawani'*) Interaction
- Each node displays Arabic name (`Amiri 18–20px`), English name (`Inter 500`), transliteration, live count stepper `[ − ]  N  [ + ]` (`52×52px` buttons on iPad), and live eligibility badge (`Fard`, `Asabah`, `Reduced • Nuqsan`, `Blocked • Hirman`, `Barred • Mahrum`, `Scholar Review`).
- **Impediment (*Mawani'*) Sub-Trigger:** When `count > 0`, a subtle `[ ⚑ Impediments ]` micro-button opens a compact popover inside the inspector/sheet to set `Difference of Religion`, `Direct Homicide`, or `Disputed Homicide` (`QATL-DETAILS-01`), immediately reflecting `MAHRUM` (*ka'l-ma'dum*) dotted styling across the tree.
- **Tap-to-Inspect:** Tapping any node (especially a dashed **`Blocked • Hirman`** or **`Reduced • Nuqsan`** node) highlights its blocking/reducing relative(s) on the canvas (temporarily illuminating the connector between e.g. `True Grandfather` and `Full Brother` in solid `#F0D58A`) and updates the Inspector with the plain-English ruling, Arabic term, `ILF-*` ID, and primary evidence snippet.

### 3.4 Responsive Behaviour (iPad Portrait & Mobile `375px+`)
- **iPad Portrait (`768px–1023px`):**
  - Full-width compact connected SVG/CSS genealogy grid (`100%` width, zero horizontal scroll) occupies the viewport.
  - The persistent right-side Inspector becomes a **docked bottom summary bar (`68px`)** showing `X Eligible · Y Blocked · Z Safeguards` with tap-to-expand **Bottom Sheet (`48vh` height)** when inspecting why a node was blocked/reduced.
- **Mobile (`375px–767px`):**
  - **Deceased Root Plinth (`88px` sticky top card under header)** stays pinned with `8-fold` Warm Gold accent and live tally (`3 Eligible · 2 Blocked`).
  - Below it runs a continuous **vertical `#7F806F` lineage spine (`2px`)** feeding into **6 large touch-friendly expandable Branch Accordions** (`Spouse`, `Parents`, `Grandparents`, `Descendants`, `Siblings`, `Nephews, Uncles & Distant Kin`).
  - Branches default intelligently: `Spouse`, `Parents`, and `Descendants` expanded if populated or top-level; others expand cleanly on 1 tap, showing the full interactive Heir Cards (`48×48px` `-`/`+` touch buttons) and inline `Why blocked?` explanation drawers inside the card — zero horizontal scroll!

### 3.5 Empty, Selected, Loading & Safeguard States
- **Empty (`0` relatives selected):** Central Deceased node pulses gently (once under motion; static under reduced motion) inviting visitor: *"Tap [ + ] on any relative node to construct the family lineage."* Primary `Next` CTA shows `"Select at least 1 claimant"` or lets visitor know an empty tree routes to *Bayt al-Mal* safeguard review.
- **Safeguard Active (`hasBlockingSafeguard: true`):** Top-of-inspector / top-of-tree Warm Gold double-bordered callout summarizes active safeguard (`DHAWU-ARHAM-01`, `QATL-DETAILS-01`, `RADD-SPOUSE-TIERS-01`) while still preserving full tree interactivity.

---

## Screen 4: Estate Details Screen (*Tarikah* Pre-Distribution Ledger — `Step 3 of 4`)

Maps cleanly to `DetailedEstateInput` in `src/modules/estate-management/`.

### 4.1 Layout & Visual Hierarchy
- **Desktop / iPad Landscape:** Two-column workspace (`7fr` Ordered Legal Stages / `5fr` Live Sticky *Tarikah* Waterfall Summary in `#1B2229`).
- **iPad Portrait / Mobile:** Stacked ordered stage cards + sticky collapsible bottom *Tarikah* strip showing live `Net Distributable Tarikah` and `1/3 Wasiyyah Limit`.

### 4.2 Ordered Stage Cards
1. **Header Controls:** Currency selector (`USD, INR, PKR, GBP, EUR, SAR, AED` touch pills) + toggle for **Ratio-Only Educational Mode** (`Gross = 0` permitted when visitor only wants fractional *Fara'id* ratios without money).
2. **Stage 0 — Assets, Joint Ownership & Heritability (`ILF-TRM-011`):**
   - Repeatable asset rows (`Cash, Real Estate, Personal Property`), Gross Value input, toggle `Solely Owned (1/1)` vs. `Jointly Owned`.
   - Selecting `Jointly Owned` requires an explicit fractional share picker (`1/2`, `1/3`, `1/4`, `2/3`, `3/4`, or custom exact `a/b` numerator/denominator) — **never silently assumed**.
   - Category selector includes `Heritable Property (Mal)` vs. `Non-Heritable Lease/Usufruct (Manafi' / Ijarah)` showing live automatic exclusion.
3. **Stage 1 — Asset-Attached Real Rights (*Rahn* — `ILF-TRM-011`):**
   - Secured claims explicitly attached to a specific asset from Stage 0, visibly ordered **Stage 1 (Before Funeral)** with subtle gold badge explaining why encumbered *rahn* settles first from that pledged asset. Triggers inline `QUEUED_RAHN_DEFICIENCY_PRIORITY` / `QUEUED_COMPETING_RAHN_CLAIMS` warning if claims exceed that asset's deceased-owned value.
4. **Stage 2 — Moderate Funeral & Burial Expenses (*Tajhiz wa Takfin*):**
   - Numeric input accompanied by a short guidance note (*bi-la tabdhir wa la taqtir* — neither extravagant nor stingy).
5. **Stage 3 — Outstanding Debts (*Duyun al-'Ibad* — `ILF-TRM-011`, `ILF-HAD-011`):**
   - Debt category pills: `Human Debt`, `Unpaid Mahr (Dower)`, `Unbequeathed Huquq Allah (Lapses at 0)`, `Marad al-Mawt Acknowledgment (Safeguard)`.
   - Clear `#1B2229` advisory notice explaining why unpaid Zakah/Hajj/*kaffarat* lapse at death unless bequeathed.
6. **Stage 4 — Voluntary Bequests (*Wasiyyah* — `ILF-HAD-005`):**
   - Add bequest rows (`Fixed Amount` or `Fraction of Post-Debt Estate`), Beneficiary Type (`Non-Heir`, `Existing Heir`, `Bequeathed Huquq Allah`, `Charitable Waqf / Trust`), plus explicit **Heir Consent Mode** pills (`None`, `Pre-Death Consent Only [Invalid]`, `Unanimous Post-Mortem Adult Sane Consent`, `Partial / Disputed Consent`).
   - Live `1/3` Post-Debt Meter (`#F0D58A` fill inside `#1B2229` rail) displays exact `1/3` cap vs. requested *Wasiyyah*.

### 4.3 Error & Edge States
- Negative numbers, `0`-denominator fractions, missing joint ownership share, or *rahn* referencing non-heritable leases trigger crisp inline `DetailedEstateValidationError` messages beside the exact field (`1px solid #F0D58A` highlight + icon).
- Stage insolvency (`Gross <= Rahn + Funeral + Debts`) transitions the live waterfall smoothly to `Net Distributable Tarikah = 0.00` with explicit shortfall rows.

---

## Screen 5: Review Details Screen (`Step 4 of 4`)

### 5.1 Layout & Visual Hierarchy
- **Centered Folio (`max-width: 1080px`):** Two calm archival verification panels above a full-width Pre-Calculation Checklist & Primary Trigger.
- **Left Panel — Lineage & Eligibility Summary (`#1B2229` well):**
  - Deceased gender pill + count of **Eligible Heirs** (`Fard`, `Asabah`, `Dual`), **Reduced (`Nuqsan`)**, **Blocked (`Hirman`)**, and **Barred (`Mahrum`)**.
  - Compact read-only list of claimants with `[ Edit Family Tree ]` direct jump link.
- **Right Panel — *Tarikah* Ledger Summary (`#1B2229` well):**
  - Exact step-down ledger: `Gross Assets` − `Ownership & Non-Heritable Exclusions` − `Rahn` − `Funeral` − `Human Debts` − `Executable Wasiyyah` = **`Net Distributable Tarikah`** (`24px Inter 600 tabular-nums`, `#F0D58A`).
  - Includes `[ Edit Estate Details ]` direct jump link.
- **Pre-Flight Safeguard Plinth (Conditional):**
  - If `hasBlockingSafeguard` is `true` (on either Eligibility or Estate), renders an explicit Soft Ivory or Warm Gold double-bordered archival card naming every active safeguard (`DHAWU-ARHAM-01`, `QATL-DETAILS-01`, etc.) and clarifying that continuing will produce an official **`BLOCKED_SAFEGUARD` Scholar Referral Dossier** instead of guessed fractions.
- **Action Bar:** `[ ← Back to Estate ]` | Primary `[ Calculate Inheritance → ]` (`#F0D58A` fill, `#1B2229` ink, `56px` height).

---

## Screen 6: Calculation Transition Screen

### 6.1 Purpose & Anti-SaaS Treatment
Replaces generic spinners with a brief, dignified **`900ms–1,200ms`** juristic verification interlude (completely bypassed instantaneously when `prefers-reduced-motion: reduce` is enabled, and skippable via `[ Skip Animation ]` micro-link).

### 6.2 Layout & Choreography
- **Full-Screen `#1B2229` Backdrop:** Centered `128px` rotating/illuminating 8-fold `#F0D58A` geometric compass emblem (`strokeWidth: 1.25px`).
- **Four Sequential Verification Ticks (`18px Amiri` + `14px Inter`, `#F5F1E6` & `#F0D58A`):**
  1. *Verifying Tarikah pre-distribution deductions* (`تحقيق التركة والحقوق`)
  2. *Checking which relatives inherit and which are excluded* (`تحقيق الموانع والحجب`)
  3. *Deriving Asl al-Mas'alah & Tashih base* (`استخراج أصل المسألة والتصحيح`)
  4. *Attaching Qur'anic, Hadith and scholarly sources* (`ربط الأدلة الشرعية`)
- Cross-dissolves cleanly (`220ms`) directly into **Screen 7 (Results Dashboard)**.

---

## Screen 7: Results Dashboard

Must explicitly serve **three deterministic `CalculationResult` states**: `COMPLETED`, `BLOCKED_SAFEGUARD`, and `ZERO_NET_ESTATE`.

### 7.1 Layout & Visual Hierarchy (`COMPLETED` State)
1. **Results Toolbar (no provisional banner):** a discreet `Methodology & Sources` link + quick toolbar (`[ Printable Report (/report) ]`, `[ Edit Lineage ]`, `[ Reset Session ]`).
2. **Five Architectural Metric Plinths (`grid-cols-5` Desktop, `grid-cols-3 + 2` iPad Landscape, `2-col` Portrait/Mobile, `#1B2229`):**
   - **Net Distributable *Tarikah*** (`#F0D58A` `26px tabular-nums`)
   - **Base Denominator (*Asl al-Mas'alah*)** (e.g., `24` or `'24 → 27'`)
   - **Case Adjustment** (`Exact / 'Adilah`, `'Awl`, `Radd (Excl. Spouse)`, or `Pure Asabah`)
   - **Corrected Base (*Tashih*)** (`juzAlSahm` × base)
   - **Heirs vs. Excluded** (`e.g., 4 Inheriting · 2 Excluded`)
3. **Primary Distribution Matrix & Visual Charts (`7fr / 5fr` Desktop/iPad Landscape; stacked Portrait/Mobile):**
   - **Left — Heir Distribution Schedule (Table `>= 768px`, Structured Heir Cards `< 768px`):**
     - Columns: Heir (`Amiri` + English), Count, Capacity (*Fard / Asabah / Dual / Radd*), Exact Rational Fraction (`3/24`), *Siham* (`3 of 24`), Percentage (`12.50%`), Group Amount, Per-Person Amount, and `[ Explain → ]` button (opens Screen 8).
     - Footer row discloses any `remainderMinorUnits` (`1` sub-cent rounding unit) transparently without altering exact ratios.
   - **Right — Palette-Locked Recharts Visualizations (3 Tabs):**
     - *Share Donut / Pie Chart* (proportional heir group slices in `#F0D58A`, `#F5F1E6`, `#A5A69D`, `#7F806F`, and hatched `#212932/#F0D58A` — zero rainbow colors).
     - *Comparison Horizontal Bar Chart* (per-group vs. per-person clarity).
     - *Tarikah Waterfall Chart* (Gross Assets → Exclusions → *Rahn* → Funeral → Debts → *Wasiyyah* → Net Distributable *Tarikah*).
4. **Excluded & Reduced Relatives Panel (`MAHJUB_HIRMAN`, `MAHJUB_NUQSAN`, `MAHRUM`, `RESIDUE_EXHAUSTED`):**
   - Preserves every non-inheriting relative in clear `#1B2229` cards with Arabic term, blocking relative(s), plain-English reason, and `[ Full Evidence → ]` button opening Screen 8.
5. **Collapsible Calculation Proof Trace:**
   - Accordion listing numbered `CalculationStepTrace` entries from *Tarikah* through *Hijab*, *Asl*, *'Awl/Radd*, and *Tashih*, each badged with clickable `ILF-*` Rule IDs.

### 7.2 Alternative Results States
- **`BLOCKED_SAFEGUARD` State:** Numeric heir distribution table and charts are intentionally **withheld**. Renders a dignified `#1B2229` **Scholar Referral Dossier** (`3px double #F0D58A`) displaying triggered `SafeguardNotice` cards, affected *Tarikah* / eligibility context, relevant classical Hanafi disagreement notes (e.g., Abu Yusuf vs. Muhammad in *Dhawu al-Arham*), and `[ Print Scholar Consultation Summary ]` CTA.
- **`ZERO_NET_ESTATE` State:** Displays complete pre-distribution ledger proving *Rahn*, funeral expenses, and/or human debts consumed 100% of available assets, explains why `0` passes to *Fara'id* heirs, and preserves eligibility context.

---

## Screen 8: Individual Heir Explanation (Contextual Evidence & Ruling Drawer)

Triggered from any heir row in Screen 7 or any node in Screen 3 (`"Why?"`).

### 8.1 Layout & Presentation
- **Desktop & iPad Landscape:** Right-docked slide-over panel (`480px–540px` wide, `#1B2229` surface, `1.5px solid #F0D58A` left edge, `100vh` independent scroll).
- **iPad Portrait & Mobile:** Full-height bottom sheet / full-screen modal drawer with sticky close header (`52px` touch `[ × Close ]` button).

### 8.2 Content Hierarchy
1. **Heir Identity Header:** Arabic name (`Amiri 28px`, `#F0D58A`, RTL) + English Name + Transliteration + Status Badge (`ELIGIBLE_FARD`, `MAHJUB_HIRMAN`, etc.).
2. **Ruling & Arithmetic Verdict Box (`#212932` inner card, `1px solid rgba(240,213,138,0.35)`):**
   - Plain-English explanation of exact share derivation or exclusion/reduction rule (explicitly noting Hanafi *mufta bihi* positions such as True Grandfather blocking siblings, *Umariyyatayn*, or *Al-Mushtarakah*).
   - If blocked/reduced: clickable pill identifying the **Blocking / Reducing Relative(s)** (`blockedOrReducedBy`).
   - If calculated: Exact Fraction (`1/8` = `3/24`), *Siham*, and Monetary projection.
3. **Qur'anic Evidence Block:** Exact Uthmani Arabic script (`22px Amiri 400`, `lh: 2.05`, `dir="rtl"`, `#F5F1E6`) + Sahih International translation (`15px Inter`, `#A5A69D`) + Surah/Ayah badge (`Surah An-Nisa 4:11`, etc.).
4. **Prophetic Hadith Block:** Hadith Arabic *matn* + English translation + explicit collection, Sunnah.com number, and **authenticity grading badge** (e.g. *Sahih al-Bukhari 6735 — Sahih*; *Tirmidhi 2122 — Hasan*).
5. **Classical Hanafi References & Verification Status:**
   - Named texts (*Al-Mukhtasar al-Quduri*, *Al-Sirajiyyah*, *Al-Durr al-Mukhtar* / *Qurrat Uyun al-Akhyar*) + verbatim Phase 1 `VerificationStatus` pill (`SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)` or `PARTIALLY UNVERIFIED...`).

---

## Screen 9: Printable Inheritance Report (`/report`)

### 9.1 Dual Screen Preview & Archival A4 `@media print` Mode
- **On-Screen Preview (`/report`):** Shows a crisp A4-proportioned archival sheet (`Soft Ivory #F5F1E6` paper with `#212932` ink) framed inside a `#1B2229` toolbar header (`[ Print / Save as PDF ]`, `[ Back to Results ]`).
- **`@media print` Output (`@page { size: A4; margin: 16mm; }`):**
  - Strips all navigation chrome (`.no-print`), switching cleanly to `#FFFFFF` paper with `#212932` primary ink, `#F5F1E6` subtle table bands, and `#7F806F` hairline rules for crisp monochrome and color printing alike.
  - Native browser **HarfBuzz** shaping renders `علم الفرائض`, Uthmani Qur'anic verses (`Amiri`), and RTL/LTR mixed tables losslessly without broken Arabic diacritics.

### 9.2 Report Sections (Strict Archival Flow)
1. **Masthead (`علم الفرائض` / `ILM-UL-FARAIZ`):** Inheritance Report, generation timestamp and case label (no provisional banner).
2. **Section 1 — Deceased Profile & Pre-Distribution *Tarikah* Schedule:** Itemized Gross Estate, ownership exclusions, *Rahn*, Funeral Expenses, Human Debts, *Wasiyyah* (with `1/3` compliance note), and Net Distributable *Tarikah*.
3. **Section 2 — Final Distribution Schedule (or Scholar Referral Block):** Full heir table (`break-inside: avoid` per row) with Arabic/English labels, capacities, exact fractions, *Siham*, `%`, and monetary shares (or verbatim `SafeguardNotice`s if `BLOCKED_SAFEGUARD`).
4. **Section 3 — Excluded, Reduced & Impeded Claimants (*Hijab* & *Mawani'*):** Formal record of why each non-inheriting relative received `0` or reduced shares.
5. **Section 4 — Step-by-Step Arithmetic Trace & Primary Sources:** Numbered derivation steps and full Qur'anic/Hadith/Hanafi bibliography (`ILF-*` Rule IDs & verification statuses).
6. **Footer Attestation:** *"Generated by ILM-UL-FARAIZ, an educational tool. Methodology and sources are described in Methodology & Sources. Not a substitute for a formal fatwa in contested estates."* (Educational disclaimer lives here and in Section S, not in the masthead.)
