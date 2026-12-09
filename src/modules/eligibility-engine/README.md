# Eligibility Engine Module (`src/modules/eligibility-engine/`)

Pure, React-independent TypeScript module evaluating Hanafi inheritance eligibility, total exclusions (*Hijab al-Hirman*), partial reductions (*Hijab al-Nuqsan*), impediments (*Mahrum* / *ka'l-ma'dum*), dynamic family-tree recalculations, and scholarly-review safeguards (`ILF-QUR-001`–`004`, `ILF-HAD-002`–`004`, `ILF-HAD-006`–`009`, `ILF-HAD-012`, `ILF-TRM-001`–`005`, `ILF-TRM-007`, `ILF-CLS-001`–`006`).

## Core Principles
1. **Imam Abu Hanifah *Mufta Bihi* Position:** True Paternal Grandfather (*Jadd Sahih*) completely blocks all full, consanguine, and uterine siblings (`ILF-QUR-004`).
2. **Distinction Between *Mahrum* and *Mahjub*:** *Mahrum* claimants (*ikhtilaf al-din*, direct unlawful *qatl*) are treated as *ka'l-ma'dum* (never blocking or reducing others), whereas siblings blocked (*Mahjub*) by Father or True Grandfather still reduce the Mother (`1/3 -> 1/6`).
3. **Dynamic Family-Tree Persistence:** Blocked and *Mahrum* claimants remain visible in snapshot entries and tree nodes and are automatically re-evaluated whenever any relative is added, changed, or removed.
4. **No Share Calculation & Strict Safeguards:** Computes eligibility and capacities only (no fractions or monetary values) and blocks unresolved rules (`DHAWU-ARHAM-01`, `QATL-DETAILS-01`, `RADD-SPOUSE-TIERS-01`, `WAQF-UNIVERSAL-LEGATEE-01`, `11`/`13` queued cases) for scholarly review.

- **Allowed imports:** `@/domain` (ZERO React/DOM dependencies; ZERO sibling module imports)
