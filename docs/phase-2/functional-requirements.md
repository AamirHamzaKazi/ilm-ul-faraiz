# Functional Requirements — Ilm-ul-Faraiz (Phase 2)

**Baseline Source of Truth:** [docs/phase-1/](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/00-research-methodology.md) (`00`–`06`, `16`–`19`), treated as the **provisional Hanafi Fiqh baseline**. The project makes no claim of external certification or fatwa.  
**Exhibition Scope:** Client-side educational and analytical Islamic inheritance application following **Hanafi Fiqh exclusively**. No authentication or database is required for this initial exhibition release.  
**Safeguard Mandate:** Calculate only case paths explicitly supported by the documented Phase 1 sources and implemented rules. Block a specific case when it depends on an unresolved or unsupported condition; do not make scholar sign-off or a global verification flag a prerequisite for ordinary supported cases.

---

## 1. Complete Visitor Journey

1. **Landing & Provisional Hanafi Notice (`ALL-FOUNDATION-01`):**
   - Visitor arrives at a calm, authoritative exhibition interface displaying a persistent, non-dismissible **Educational Baseline** banner stating that rules follow Hanafi Fiqh as documented in Phase 1. It must not claim external certification or a *fatwa*; unresolved individual cases still block with a specific notice.
   - Visitor may start a fresh estate calculation or load a curated **Exhibition Sample Case** (e.g., Nuclear Family, *Al-Minbariyyah* `'Awl`, *Al-Mushtarakah*, *Radd* excluding spouse, Grandfather blocking siblings).
2. **Step A — Deceased Profile & Special-Case Screening:**
   - Visitor selects deceased sex (`male` or `female`), which dynamically configures spousal eligibility (`0–4` wives vs. `0–1` husband).
   - Optional expandable **Special Cases & Impediments Screening** alerts the visitor if conditions requiring scholar referral are present (*haml* / unborn fetus, *mafqud* / missing person, *khuntha mushkil*, *talaq al-farar*, simultaneous deaths, or disputed *qatl* / *ikhtilaf al-din* edge cases).
3. **Step B — Estate Information Inputs (*Tarikah*):**
   - Visitor enters currency, gross estate value, asset-attached real rights (*rahn*), moderate funeral expenses, unsecured human debts (*duyun al-'ibad*), and non-heir *wasiyyah* (with Hanafi `huquq Allah` advisory and `1/3` cap feedback).
   - Live net distributable *Tarikah* summary updates instantaneously.
4. **Step C — Dynamic Family Tree & Heir Selection:**
   - Visitor adds/removes surviving relatives either via the interactive **Family Tree** nodes or the structured **Heir Selection** controls, subject to strict Shariah/biological cardinality limits.
   - Live **Eligibility & Exclusion Engine** previews active sharers, active residuaries, *Mahjub Hirman*, *Mahjub Nuqsan*, *Mahrum*, and safeguard-flagged claimants in real time.
5. **Step D — Calculation Execution & Safeguard Check:**
   - Visitor triggers calculation. If an active condition is unresolved or unsupported (`DHAWU-ARHAM-01`, spouse-involved `Radd`, `WAQF-UNIVERSAL-LEGATEE-01`, `QATL-DETAILS-01`, or queued special cases), calculation halts with the exact rule and source reference instead of estimating shares.
   - Otherwise, the engine produces an exact rational distribution, *Asl al-Mas'alah*, *'Awl*/*Radd*/*Tashih* trace, and linked Islamic evidence.
6. **Step E — Results Dashboard, Charts & Evidence Exploration:**
   - Visitor inspects summary cards, heir distribution table (exact fractions, *Siham*, percentages, monetary shares), Recharts wealth visualizations, step-by-step calculation proof trace, and contextual Qur'anic/Hadith/Hanafi references.
7. **Step F — Print/PDF Report & Session Reset:**
   - Visitor exports a structured printable PDF report containing the complete distribution, exclusions, proof trace, and citations, or resets/clears session state cleanly.

---

## 2. Estate Information Inputs (*Tarikah* — `ILF-TRM-011`, `ILF-HAD-005`, `ILF-HAD-011`)

The Estate Management module must capture and validate the following inputs in strict Hanafi pre-distribution sequence:

| Order | Input Field | Validation & Rules | Hanafi Reference |
| :---: | :--- | :--- | :--- |
| **0** | **Display Currency** | Selector (e.g., `USD`, `INR`, `PKR`, `GBP`, `EUR`, `SAR`, `AED`) with minor-unit precision (`2` decimal places). | Operational |
| **1** | **Gross Estate (*Al-Mal al-Mawjud*)** | Non-negative monetary amount (`> 0` required to compute monetary shares; ratio-only calculation permitted if left blank/zero as optional educational mode). Must include Hanafi advisory noting **usufructs (*manafi'*) and leases (*ijarah*) terminate at death** and are excluded from *Tarikah*. | `ILF-TRM-011` |
| **2** | **Rights Attached to Specific Assets (*Huquq Muta'allaqah bi-'Ayn al-Tarikah*)** | Non-negative amount (e.g., *rahn* / pledged collateral). **Deducted FIRST, even before funeral expenses**, because encumbered property does not enter pure *Tarikah* until redeemed. If $\ge$ Gross Estate, remaining *Tarikah* = `0` and distribution halts with explanation. | `ILF-TRM-011` (`Al-Sirajiyyah`, `Al-Durr al-Mukhtar`) |
| **3** | **Moderate Funeral & Burial Expenses (*Tajhiz wa Takfin*)** | Non-negative amount from unencumbered estate, accompanied by Hanafi guidance (*bi-la tabdhir wa la taqtir* — neither extravagant nor stingy). | `ILF-TRM-011` |
| **4** | **Unsecured Human Debts (*Duyun al-'Ibad*)** | Non-negative amount (loans, unpaid purchase prices, unpaid *mahr* / dower). **Deducted before *Wasiyyah*** per `ILF-HAD-011` (*Tirmidhi* 2122). Displays explicit **Hanafi Advisory on *Huquq Allah***: unpaid Zakah, Hajj, and *kaffarat* lapse at death in Hanafi fiqh and are **not** forcibly deducted unless bequeathed (in which case they enter Step 5). | `ILF-TRM-011`, `ILF-HAD-011` |
| **5** | **Voluntary Bequest (*Wasiyyah*)** | Non-negative amount restricted to **non-heirs** (`ILF-HAD-005`). Includes toggle/disclosure for *post-mortem* adult heir consent: absent unanimous post-mortem consent of affected adult sane heirs, any bequest to a non-heir is automatically capped at **`1/3` of the estate remaining after Steps 2–4**, and bequests to existing heirs (`la wasiyyata li-warith`) are disallowed. | `ILF-HAD-005`, `ILF-QUR-002`, `ILF-QUR-003` |
| **6** | **Net Distributable *Tarikah*** | Read-only computed value: $\max(0, \text{Gross} - \text{Rahn} - \text{Funeral} - \text{HumanDebts} - \text{ExecutableWasiyyah})$. | `ILF-TRM-011` |

---

## 3. Male / Female Deceased Selection

- **Required Selection:** Binary biological sex selector for the deceased (`male` | `female`) matching classical *Fara'id* jurisprudence (`ILF-QUR-003`).
- **Dynamic Effects:**
  - Selecting **`male`** enables the **Wife / Wives (`Zawjah`)** input (`0–4`) and disables/hides the **Husband (`Zawj`)** slot.
  - Selecting **`female`** enables the **Husband (`Zawj`)** input (`0–1`) and disables/hides the **Wife / Wives (`Zawjah`)** slot.
  - Switching deceased sex when conflicting spousal data is entered prompts the user (or clears the opposing spouse slot cleanly with a visible notice) and updates the center node of the Family Tree.
  - Contextualizes Qur'anic references dynamically (`4:12` husband clauses vs. wife clauses; `4:176` brother/sister clauses).

---

## 4. Dynamic Family Tree

- **Visual Structure:** Interactive, responsive hierarchical tree centered on the **Deceased (*Al-Muwarith*)**, organized across clear generational tiers:
  - **Upper Ascendants:** True Paternal Grandfather (`Jadd Sahih`, father's father), True Paternal Grandmother (`Umm al-Ab`), True Maternal Grandmother (`Umm al-Umm`), plus False Ascendant awareness (`Abu al-Umm`, Tier 6).
  - **Parents:** Father (`Ab`), Mother (`Umm`).
  - **Nuclear & Collateral Row:** Deceased (center), Spouse(s) (`Zawj` or `Zawjah` x1–4), Full Siblings (`Shaqiq`/`Shaqiqah`), Consanguine Siblings (`li-Ab`), Uterine Siblings (`li-Umm`), Agnatic Nephews/Uncles (`Asabah` Tiers 3–4).
  - **Descendants:** Sons (`Ibn`), Daughters (`Bint`), Son's Sons (`Ibn al-Ibn`), Son's Daughters (`Bint al-Ibn`), plus Cognate Descendants (`Awlad al-Bint`, Tier 6).
- **Interactive Capabilities:**
  - Direct `+` / `-` count adjustments or node selection synced bidirectionally with the Heir Selection panel.
  - Live visual status pills on every active node:
    - **Active Fixed Sharer** (*Ashab-ul-Furood*)
    - **Active Residuary** (*Asabah*)
    - **Dual Capacity** (e.g., Father/Grandfather taking `1/6` + residue)
    - **Totally Excluded** (*Mahjub Hirman*)
    - **Partially Reduced** (*Mahjub Nuqsan*)
    - **Barred by Impediment** (*Mahrum*)
    - **Safeguard / Scholar Referral** (*Unverified / Queued Tier*)
  - Hover/click on any excluded or reduced node opens its ineligibility/reduction explanation.

---

## 5. All Potential Heir Categories (Mapped to `06-heir-classification.md`)

All heir categories map to the **10-tier classical Hanafi hierarchy** (`ILF-CLS-002` to `ILF-CLS-006`):

| Tier | Classical Hanafi Category | Included Heirs & Exhibition Scope |
| :---: | :--- | :--- |
| **Tier 1** | ***Ashab-ul-Furood*** (12 Quranic/Sunnah Sharers) | **4 Males:** Husband (`Zawj`), Father (`Ab`), True Grandfather (`Jadd Sahih`), Uterine Brother (`Akh li-Umm`). **8 Females:** Wife (`Zawjah`), Daughter (`Bint`), Son's Daughter (`Bint al-Ibn`), Mother (`Umm`), True Grandmother (`Jaddah Sahihah`: maternal & paternal), Full Sister (`Ukht Shaqiqah`), Consanguine Sister (`Ukht li-Ab`), Uterine Sister (`Ukht li-Umm`). |
| **Tier 2** | ***Asabah Nasabiyyah*** (Blood Residuaries) | **Direction 1 (*Bunuwwah*):** Son, Son's Son (how low soever), plus Daughter/Son's Daughter as *Asabah bi-ghayrihi*. **Direction 2 (*Ubuwwah*):** Father, True Grandfather. **Direction 3 (*Ukhuwwah*):** Full Brother, Consanguine Brother, Full/Consanguine Sister (*bi-ghayrihi* & *ma'a al-ghayr*), Full Brother's Son, Consanguine Brother's Son (how low soever). **Direction 4 (*Umumah*):** Full Paternal Uncle, Consanguine Paternal Uncle, Full Paternal Uncle's Son, Consanguine Paternal Uncle's Son (how low soever). |
| **Tiers 3–4** | ***Asabah Sababiyyah*** | *Mawla al-'Ataqah* and *Asabah* of *Mawla al-'Ataqah* — documented as historical/inapplicable in modern contexts (`ILF-CLS-004`). |
| **Tier 5** | ***Radd*** (Return) | Surplus returned proportionally to blood-related Tier 1 sharers, **strictly excluding spouses** (`ILF-TRM-007`). |
| **Tier 6** | ***Dhawu al-Arham*** (Distant Kindred — *Ahl al-Qarabah*) | Sub-Classes 1–4 (Daughter's children, False grandparents like *Abu al-Umm*, Sister's/Brother's non-agnatic children, Maternal uncles/aunts & Paternal aunts). **Safeguard Rule (`DHAWU-ARHAM-01`):** Selectable in UI, but multi-branch equal-degree cases requiring Abu Yusuf vs. Muhammad *mufta bihi* resolution trigger `BLOCK_AND_REFER_SCHOLAR`. |
| **Tiers 7–10** | **Subsidiary & Last-Resort Categories** | *Mawla al-Muwalah* (Tier 7), *Muqarr Lahu* (Tier 8), *Al-Musa Lahu bi-Jami' al-Mal* (Tier 9), *Bayt al-Mal* (Tier 10). Any scenario reaching Tiers 7–10 or sole-spouse *Radd* triggers `BLOCK_AND_REFER_SCHOLAR` (`RADD-SPOUSE-TIERS-01`, `WAQF-UNIVERSAL-LEGATEE-01`). |
| **Special** | **Impediments & Special Cases** | Optional toggles for Difference of Religion (`ikhtilaf al-din`), Homicide (`qatl`), Unborn Fetus (`haml`), Missing Person (`mafqud`), Ambiguous Sex (`khuntha mushkil`), Deathbed Divorce (`talaq al-farar`), Simultaneous Deaths (`gharqa/hadma`), and Chained Deaths (`munasakhah`). Complex/unverified cases trigger `BLOCK_AND_REFER_SCHOLAR`. |

---

## 6. Heir Count Restrictions

The Heir Selection module must enforce strict biological and Shariah cardinality constraints:

- **Singleton Relatives (`0` or `1`):** Father (`Ab`), Mother (`Umm`), Husband (`Zawj`, only when deceased is `female`), Paternal Grandfather (`Jadd Sahih`, father's father), Maternal Grandmother (`Umm al-Umm`), Paternal Grandmother (`Umm al-Ab`), Maternal Grandfather (`Abu al-Umm`, Tier 6).
- **Bounded Plural Relatives:** Wives (`Zawjah`, `0` to `4` integer, only when deceased is `male`).
- **Unbounded Plural Relatives (`0` to `N`, non-negative integer; UI safeguard max e.g. `50`):** Sons, Daughters, Son's Sons, Son's Daughters, Full Brothers, Full Sisters, Consanguine Brothers, Consanguine Sisters, Uterine Brothers, Uterine Sisters, Full Brother's Sons, Consanguine Brother's Sons, Full Paternal Uncles, Consanguine Paternal Uncles, Full/Consanguine Paternal Uncle's Sons, and *Dhawu al-Arham* representatives.
- **Depth Inputs:** Where generational depth is needed (e.g., Son's Son / Son's Daughter vs. Great-Grandson / Great-Granddaughter, or higher True Grandfathers/Grandmothers), the UI shall provide an explicit generational depth selector or clearly labeled generational slots (`Depth 2: Son's Child`, `Depth 3: Son's Son's Child`) rather than mixing depths into one flat counter.
- **Invalid Input Prevention:** Negative numbers, decimals, non-numeric entries, or selecting both Husband and Wife simultaneously are blocked at input and domain-validation boundaries.

---

## 7. Eligibility and Exclusion Detection

The independent Eligibility Engine (`src/modules/eligibility-engine/`) evaluates every entered claimant before share calculation:

1. **Impediment Filtering (*Mawani'* — `ILF-CLS-001`, `ILF-HAD-003`, `ILF-HAD-004`):**
   - Claimants flagged with Difference of Religion (*ikhtilaf al-din*) or qualifying direct unlawful Homicide (*qatl*) are classified as ***Mahrum*** (barred) and treated as non-existent (*ka'l-ma'dum*) under Hanafi fiqh—they neither inherit nor block/reduce other heirs.
   - Disputed homicide edge cases (minor/insane killer, indirect causation *tasabbub* — `QATL-DETAILS-01`) trigger a safeguard referral.
2. **Total Exclusion (*Hijab al-Hirman* — `ILF-TRM-004`, `ILF-TRM-005`):**
   - Evaluates classical Hanafi blocking rules (e.g., Son blocks Son's Son/Son's Daughter and all siblings/uncles; Father blocks True Grandfather, Paternal Grandmother, and all siblings/nephews/uncles; Mother blocks all True Grandmothers; **True Grandfather blocks all siblings in the adopted Hanafi *fatwa* of Imam Abu Hanifah** [`ILF-QUR-004`]; Full Brother blocks Consanguine Siblings; Full Sister acting as *Asabah ma'a al-ghayr* blocks Consanguine Siblings, nephews, and uncles; 2+ Daughters block Son's Daughters unless paired with an equal or lower Son's Son; 2+ Full Sisters block Consanguine Sisters unless paired with a Consanguine Brother).
3. **Partial Exclusion / Reduction (*Hijab al-Nuqsan* — `ILF-TRM-004`):**
   - Child or agnatic grandchild reduces Husband (`1/2 -> 1/4`) and Wife (`1/4 -> 1/8`).
   - Child/agnatic grandchild OR **2+ siblings of any type (even if blocked by the Father)** reduce Mother (`1/3 -> 1/6`).
   - One Daughter reduces Son's Daughter (`1/2 -> 1/6` completing `2/3`); one Full Sister reduces Consanguine Sister (`1/2 -> 1/6` completing `2/3`).
4. **Safeguard Detection:** Detects any active unverified condition (`17-open-questions-and-verification.md`) prior to calculation.

---

## 8. Ineligibility Explanations

For every claimant who does not inherit (`share = 0`) or whose share is reduced, the application must display a structured explanation card/row containing:

1. **Status Classification:** `Mahrum` (Barred by Impediment), `Mahjub Hirman` (Totally Excluded), `Mahjub Nuqsan` (Partially Reduced), or `Residue Exhausted (Zero Remainder)` (e.g., Full Brother in Hanafi *Al-Mushtarakah*).
2. **Arabic & Transliterated Legal Term:** e.g., `حجب حرمان (Hijab al-Hirman)`.
3. **Blocking / Reducing Heir(s):** Exact surviving heir(s) causing the exclusion or reduction.
4. **Plain-Language Legal Reason:** Clear Hanafi explanation (explicitly noting where Hanafi *fatwa* differs from other schools or the Sahibayn—e.g., True Grandfather blocking siblings per Imam Abu Hanifah against Abu Yusuf/Muhammad, or Full Brothers receiving `0` in *Al-Mushtarakah*).
5. **Phase 1 Rule ID & Primary Evidence Link:** Clickable link to the corresponding `ILF-*` rule and Qur'anic/Hadith/Hanafi source in the Evidence Panel.

---

## 9. Calculation Workflow (Deterministic Hanafi Pipeline)

Once architecture is reviewed and the engine is implemented in a subsequent step, every calculation will execute this strict 9-step deterministic pipeline using exact rational arithmetic:

1. **Validate Inputs & Net *Tarikah*:** Validate deceased sex, counts, and subtract `Rahn -> Funeral -> Human Debts -> Executable Wasiyyah` (`<= 1/3`).
2. **Apply Impediments (*Mawani'*):** Remove *Mahrum* claimants (*ka'l-ma'dum*).
3. **Check case-specific research support:** Evaluate only the open questions and unsupported branches reached by this case. A source-backed rule may execute provisionally without external approval; an unresolved or unsupported branch returns a `SafeguardNotice` and no shares.
4. **Evaluate *Hijab* & Assign Capacities:** Determine active *Ashab-ul-Furood*, *Asabah* (*bi-nafsihi*, *bi-ghayrihi*, *ma'a al-ghayr*), or *Dhawu al-Arham*, plus *Umariyyatayn* (`1/3 of remainder`) where applicable.
5. **Compute *Asl al-Mas'alah*:** Compute exact $\text{LCM}$ of active fixed-share denominators (`2, 3, 4, 6, 8, 12, 24`, or head-weight sum if pure *Asabah*).
6. **Evaluate Total Fixed Shares ($\sum F_i$):**
   - If $\sum F_i = 1$: Exact distribution (*'Adilah*).
   - If $\sum F_i > 1$: Apply ***'Awl*** (raise base to sum of numerators).
   - If $\sum F_i < 1$ and active *Asabah* exists: Assign exact remainder $1 - \sum F_i$ to highest-priority *Asabah* tier.
   - If $\sum F_i < 1$ and no *Asabah* exists: Apply ***Radd*** (Tier 5) proportionally to blood-related *Ashab-ul-Furood* (**excluding spouse**).
7. **Apply *Tashih* (*Al-Nisab al-Arba'ah*):** Multiply *Asl* (or *'Awl*/*Radd* base) by *Juz' al-Sahm* so every heir receives an exact integer *Sahm*.
8. **Project Monetary Amounts:** Convert exact rational shares into display currency minor units using `BigInt`, tracking and explicitly disclosing any sub-cent indivisible rounding remainder (`1` smallest unit) without distorting the exact fractional ratio.
9. **Emit Explainable Trace & Citations:** Return step-by-step calculation log, eligibility report, and matched Phase 1 `ILF-*` Rule IDs.

---

## 10. Results Dashboard

The Results Dashboard (`src/modules/results-visualization/`) must display:

1. **Provisional Notice Banner:** Clear reminder of Hanafi educational exhibition scope (`ALL-FOUNDATION-01`).
2. **Key Metric Summary Cards:**
   - Net Distributable *Tarikah* (with pre-distribution deductions summary)
   - Base Denominator (*Asl al-Mas'alah*)
   - Adjustment Status (`Exact / 'Adilah`, `'Awl` showing `original -> adjusted`, `Radd` excluding spouse, or `Pure Asabah`)
   - Corrected Base (*Tashih* / *Musahhahah*)
   - Eligible Heirs Count vs. Excluded Claimants Count
3. **Heir Distribution Table:**
   - Heir Category (English + Arabic), Count, Inheritance Capacity (*Fard*, *Asabah*, *Fard + Asabah*, *Radd*), Exact Rational Fraction (e.g., `3/24` -> `1/8`), Group *Siham*, Per-Person *Sahm*, Percentage (`%`), Group Monetary Amount, Per-Person Monetary Amount, and Applicable `ILF-*` Rule IDs.
4. **Excluded & Reduced Heirs Panel:** Full *Mahjub* / *Mahrum* explanations (Requirement 8).
5. **Collapsible Calculation Proof Trace:** Step-by-step auditable arithmetic trace from Gross Estate through *Tashih*.

---

## 11. Wealth Distribution Visualization

Using **Recharts** and **Framer Motion** (respecting `prefers-reduced-motion`):

1. **Share Breakdown Donut / Pie Chart:** Visualizes proportional shares across inheriting heir groups (and individual breakdown tooltip), displaying exact fractions and percentages.
2. **Per-Heir vs. Group Bar Chart:** Horizontal bar chart comparing individual share amounts and group totals cleanly across heirs.
3. **Pre-Distribution Estate Waterfall / Stacked Bar:** Visualizes how Gross Estate flows through `Asset-Attached Rights (Rahn) -> Funeral Expenses -> Human Debts -> Executable Wasiyyah -> Net Distributable Tarikah`.
4. **Synchronized Interaction & Accessibility:** Hovering/selecting a chart segment highlights the corresponding row in the Results Table and node in the Family Tree; uses a colorblind-safe palette with an accessible HTML table fallback.

---

## 12. Qur'anic and Hadith References (Islamic Evidence Panel)

Using verified data in `src/modules/islamic-evidence/` sourced verbatim from `docs/phase-1/02-quranic-foundation.md` and `03-hadith-foundation.md`:

- **Contextual Filtering:** Automatically surfaces the exact Qur'anic verses (`4:7`, `4:11`, `4:12`, `4:176`), Hadiths (`ILF-HAD-001`–`ILF-HAD-012`), and classical Hanafi sources (*Al-Mukhtasar al-Quduri*, *Al-Sirajiyyah*, *Al-Durr al-Mukhtar* & *Qurrat Uyun al-Akhyar*) triggered by the active case.
- **Strict Textual Integrity:**
  - Displays **exact Uthmani Arabic script** (RTL, `Amiri` font) alongside verbatim **Sahih International** English translations (including the `4:12` clarification note).
  - Displays every Hadith's **collection name, Hadith number, Arabic *matn*, English text, and explicit Authenticity Grading** (transparently showing *Da'if* verdicts such as *Ibn Majah* 2719 or *Abu Dawud* 2894 where applicable).
  - Displays **Hanafi vs. Other Schools / Internal Hanafi Differences** (e.g., Imam Abu Hanifah vs. Sahibayn on grandfather/siblings; *Al-Mushtarakah*; *Radd* excluding spouses; lapse of *huquq Allah*).
  - Displays the Phase 1 **Verification Status Badge** on every cited rule (`SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)` or `PARTIALLY UNVERIFIED`).

---

## 13. PDF Report Generation

- **Trigger:** `"Export / Print PDF Report"` button on the Results Dashboard.
- **Required Report Sections:**
  1. Header with project title (*Ilm-ul-Faraiz — Hanafi Fiqh*), generation timestamp, and **Provisional Educational Notice**.
  2. Deceased Profile & Estate Administration Ledger (Gross Estate -> *Rahn* -> Funeral -> Debts -> *Wasiyyah* -> Net *Tarikah*).
  3. Distribution Summary (*Asl*, *'Awl*/*Radd*, *Tashih*) and Heir Share Table (Fractions, *Siham*, Percentages, Monetary Amounts).
  4. Excluded & Reduced Heirs with Legal Explanations.
  5. Step-by-Step Arithmetic Proof Trace.
  6. Applied Qur'anic Verses (lossless Uthmani Arabic RTL + English), Hadiths (with gradings), and Classical Hanafi Citations.
- **Rendering Quality Requirement:** Must preserve Arabic Uthmani diacritics and RTL layout cleanly without ligature corruption (implemented via dedicated printable `/report` view + `@media print` `@page` CSS using native browser HarfBuzz shaping).

---

## 14. Reset and Session Management

- **Zero Auth / Zero Database:** All case inputs, tree state, and outputs live strictly in browser memory and optional `sessionStorage`.
- **Reset Controls:**
  - **"Reset Estate & Family"**: Clears all inputs, special-case flags, and cached results back to a clean initial state (with a confirmation dialog if inputs have been entered).
  - **"Clear Session Storage"**: Explicitly wipes persisted `sessionStorage` draft data for privacy on shared exhibition kiosks.
- **Exhibition Sample Presets:** One-click loader for verified classical scenarios (e.g., *Al-Minbariyyah*, *Al-Mushtarakah*, *Daughter + Son's Daughter + Sister*, *Wife + Daughter Radd*, *Grandfather + Siblings*) to demonstrate Hanafi rulings immediately.
