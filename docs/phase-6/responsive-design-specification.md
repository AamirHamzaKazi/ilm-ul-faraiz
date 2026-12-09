# Responsive & Exhibition Ergonomics Specification — Ilm-ul-Faraiz (`علم الفرائض`)

**Phase:** 6 (UI/UX Design Planning Only — Zero Code Changes)  
**Design System Reference:** [ui-design-system.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-6/ui-design-system.md)  
**Screen Specification Reference:** [screen-by-screen-design.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-6/screen-by-screen-design.md)

---

## 1. Breakpoint Architecture & Viewport Targets

| Tier Name | Width Range | Primary Target Devices | Outer Container / Padding | Layout Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile Compact** | `375px – 479px` | iPhone SE / standard Android (`375px` min) | `100%` width, `16px` horizontal padding | Single column, stacked accordions, pinned Deceased tree spine, sticky bottom footer bar (`64px`). |
| **Mobile Large** | `480px – 767px` | Large smartphones, landscape mobile | `100%` width, `20px` horizontal padding | Single column with comfortable `2-col` compact pill selectors (`Currency`, `Consent`, `Quick Fractions`). |
| **Tablet / iPad Portrait** | `768px – 1023px` | iPad (`768×1024`), iPad Air (`820×1180`), iPad Pro 11" (`834×1194`) | `100%` width, `24px` horizontal padding | Compact connected Family Tree across full viewport + docked bottom Eligibility drawer (`48vh` slide-up sheet). |
| **iPad Landscape (Exhibition Primary)** | `1024px – 1279px` | Exhibition iPad stand (`1024×768` to `1194×834`) | `100%` width (`max 1180px`), `24px` padding | Split `68% / 32%` Tree Canvas + Persistent Live Eligibility Inspector; Welcome uses comfortable spacing and may scroll; it is not forced above the fold. |
| **Laptop** | `1280px – 1439px` | MacBook / 13–15" Laptops | Centered `max-width: 1240px`, `32px` padding | Full connected 5-row Genealogy Canvas (`68%`) + Inspector (`32%`); 5-column Dashboard metrics row. |
| **Desktop** | `1440px+` | External monitors (`1440px`, `1920px`) | Centered `max-width: 1360px`, `40px` padding | Generous architectural margins framed in `#1B2229` with subtle `3%` maximum 8-fold geometric perimeter accents. |

---

## 2. Zero Horizontal Scroll & Overflow Prevention Contract

Across every viewport from **`375px` to `1920px+`**, `document.documentElement.scrollWidth <= window.innerWidth` is a hard requirement:
1. **CSS Grid & Flex Defenses:** All grid children inside split panels apply `min-width: 0` (`minmax(0, 1fr)`), preventing long Arabic words, rational fractions (`10000000000/3`), or `ILF-*` Rule IDs from blowing out container width.
2. **Table-to-Card Transformation (`< 768px`):**
   - Multi-column distribution tables (Screen 7) and Estate Ledger tables (Screen 4) render as structured `table` matrices on `>= 768px` and transform cleanly into stacked **Heir Share Cards** (`100%` width) below `768px` — never relying on awkward horizontal table scrollbars for core data.
3. **Typography & Fraction Wrapping:**
   - Rational fractions (`3/24`) and currency values wrap cleanly inside stacked mobile metric blocks using `overflow-wrap: anywhere` on extreme `BigInt` values (`> 12` digits).
   - Arabic Uthmani verses wrap naturally RTL (`line-height: 2.05`, `letter-spacing: 0`) without fixed-width single-line `white-space: nowrap` overflow.
4. **No Canvas Pan/Zoom Traps:** The Interactive Family Tree is sized responsively inside its bounded viewport at `768px+` and transforms structurally into an accordion-branch spine below `768px` — visitors never struggle with tiny pinch-to-zoom maps on phones or accidental horizontal swipe locks on an exhibition iPad.

---

## 3. Interactive Family Tree — Responsive Transformation Matrix

This table defines the exact structural transformation of **Screen 3 (Interactive Family Tree)** across every breakpoint while maintaining unbroken live sync with `DynamicEligibilitySnapshot`.

| Breakpoint | Tree Structure & Layout | Node Sizing & Typography | Stepper Touch Targets | Relationship Branch Organization | Eligibility Inspector & "Why?" UX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440px+`) & Laptop (`1280px–1439px`)** | Connected 5-tier orthogonal genealogy diagram on left `68%`; fixed live Inspector rail on right `32%`. | Node cards `170–196px` wide; Arabic `19–20px` + English `14px`. | `[ − ]` & `[ + ]` `38×38px` comfortable hit areas (`8px` gap from `Depth` trigger). | Central Deceased medallion radiates clean `1.5px` SVG/CSS lines up to Parents/Grandparents, right to Spouse, left to Siblings, down to Descendants; collapsible tray for Extended Agnates & Tiers 6–9. | Always-visible right rail displays counts (`Eligible`, `Blocked`, `Reduced`, `Safeguards`) + full rule explanation for currently focused/tapped node. |
| **iPad Landscape (`1024px–1279px` — Exhibition Primary)** | Connected 5-tier genealogy canvas left `65%`; persistent Inspector right `35%`. | Compact `152–172px` wide nodes inside CSS subgrids; Arabic `18px` + English `13–14px`. | **`52×52px` oversized exhibition touch keys** (`−` and `+`) spaced symmetrically at card base. | Spouses, Parents, Grandparents, Descendants, and Siblings remain simultaneously connected on one viewport; Nephews/Uncles & Tiers 6–9 expand inline cleanly inside a lower drawer shelf. | Persistent right rail updates instantaneously on tap (`180ms` fade); tapping any blocked node highlights its blocker connector in `#F0D58A`. |
| **iPad Portrait (`768px–1023px`)** | Full-width (`100%`) compact connected genealogy canvas above a docked `68px` Summary Plinth. | Balanced `140–158px` nodes arranged via compact CSS Grid rows (`min-height: 112px`). | **`52×52px` touch targets** (`−` and `+`) with generous `10px` vertical clearances. | All 5 primary blood/spousal branches connected directly; Extended Agnates & Tiers 6–9 sit inside a clean accordion shelf below Descendants. | Docked bottom plinth (`"4 Eligible · 2 Blocked — Tap to Inspect"`) opens a `48vh` **Bottom Sheet** whenever tapped or when any `"Why Blocked?"` pill is pressed. |
| **Mobile (`375px–767px`)** | Sticky **Deceased Root Card** (`88px`) pinned under header + `2px` vertical `#7F806F` lineage spine feeding 6 stacked Branch Accordions. | Full-width stacked cards (`100%` container width, `16px` padding, Arabic `18px`, English `15px`). | **`48×48px` min touch buttons** (`52×52px` preferred where width permits) aligned right on card row. | **6 Expandable Branches:** `1. Spouse`, `2. Parents`, `3. Grandparents`, `4. Descendants (w/ Depth 2/3+)`, `5. Siblings`, `6. Nephews, Uncles & Tiers 6–9`. Badge on each accordion header shows selected & blocked counts (e.g., `Siblings (3 selected · 3 blocked)`). | Tapping `"Why blocked / reduced?"` inside any mobile card expands an inline `#1B2229` explanation well directly inside that branch (no modal disorientation); fixed bottom summary bar transitions cleanly to Estate Ledger. |

---

## 4. Exhibition iPad Kiosk Ergonomics (`1024×768` / `1194×834`)

Because the primary exhibition deployment is a public stand-mounted **iPad**:
1. **Generous Touch Geometry:**
   - Primary buttons & steppers: `52×52px` touch hitbox (exceeding Apple HIG `44pt` and Material `48dp` standards).
   - Minimum `8px–12px` dead-zone gap between interactive touch controls (e.g., between `-`/`+` count steppers and the `Depth` / `Impediment` pill) so gallery visitors never trigger an unintended impediment toggle when adjusting counts.
2. **Low-Fatigue Numeric Entry (`Estate Details` Screen 4):**
   - Alongside standard `inputMode="decimal"` mobile/iPad keyboards, Estate inputs provide tactile **Quick-Increment / Quick-Preset Chips** (e.g., `+1,000`, `+10,000`, `Clear`) and **Fractional Share Quick-Pills** (`1/2`, `1/3`, `1/4`, `2/3`, `3/4`, `Custom a/b`) to minimize awkward on-screen keyboard coverage on kiosk stands.
3. **Public Kiosk Session Hygiene:**
   - Persistent top-right **`[ Reset ]`** button clears session state back to **Screen 1 (Welcome)** in 2 taps (`Reset` → `Confirm Clear`) with zero remnant personal data (using client `sessionStorage` only; zero server/DB persistence).
   - **Optional Exhibition Idle Prompt (`90s` inactivity on non-Welcome screens when Exhibition Kiosk Mode is enabled via `?mode=kiosk` or toggle):** Displays a gentle modal (`"Still exploring this estate?"` with `52px` **`[ Continue ]`** vs. **`[ Reset for Next Visitor ]`**) so one visitor's half-finished family tree isn't left stranded for the next gallery guest.
4. **Glare & Gallery Lighting Resilience:**
   - High-contrast `#F5F1E6` (`13.03–14.23 : 1`) and `#F0D58A` (`10.22–11.16 : 1`) inks on matte Deep/Midnight Navy ensure sharp readability under overhead exhibition spotlights without harsh white-screen glare.

---

## 5. Accessibility, BiDi Typography & Motion Discipline

### 5.1 Bidirectional (BiDi) & Screen Reader Semantics
- **Explicit BiDi Isolation:** Every Arabic span (`علم الفرائض`, Qur'anic verses, Hadith text, Arabic heir labels) uses `dir="rtl" lang="ar"` (plus CSS `unicode-bidi: isolate`) so mixed Arabic/English sentences and brackets never flip punctuation in RTL/LTR boundaries.
- **ARIA Structure for Family Tree:**
  - Branch containers expose landmark/region labels (`aria-label="Grandparents lineage branch"`).
  - Stepper buttons announce exact semantic state (`aria-label="Increase Full Brother count (currently 2, status Blocked by True Paternal Grandfather)"`).
  - Status badges and blocking links never depend on border color alone (`ELIGIBLE`, `MAHJUB_NUQSAN`, `MAHJUB_HIRMAN`, `MAHRUM`, `SAFEGUARD_BLOCKED` always appear in plain readable text).

### 5.2 Keyboard Focus & Zoom Compliance
- **Focus Ring (`keyboard / switch-control`):** Visible `2px solid #F0D58A` focus ring with `2px` `#1B2229` inner offset (`outline-offset: 2px`) across every button, accordion, node card, and chart tab.
- **Text Resizing (`200%` Browser Zoom):** Fluid `rem` typography and `min-h-*` (instead of rigid `height`) containers let cards grow vertically without clipping text at `200%` zoom.

### 5.3 Reduced Motion (`prefers-reduced-motion: reduce`)
- Screen 6 (**Calculation Transition Screen**) resolves immediately (`0ms` interlude) directly to Results Dashboard.
- Node state transitions (`ELIGIBLE` ↔ `MAHJUB_HIRMAN`) and sheet open/close transitions swap instantly without slide/scale motion.
- Central **Deceased** node ring remains completely static (no ambient pulse).
