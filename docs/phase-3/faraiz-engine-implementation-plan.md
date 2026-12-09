# Phase 3 — Faraiz Calculation Engine Implementation Plan

## 1. Purpose, boundary, and support status

This plan describes a pure, deterministic Hanafi share-calculation engine and its
golden tests. It is an educational engineering implementation, not a fatwa or
external certification. Phase 1 verification labels remain provenance and are
not promoted by code or tests. External scholarly approval is not a prerequisite
for cases explicitly supported by the documented research.

The engine will calculate shares only after the application orchestrator has:

1. Validated estate inputs and obtained an exact net distributable estate from
   Estate Management.
2. Evaluated the claimant set using the separate Eligibility Engine.
3. Passed the Eligibility Report and original claimant entries to the share
   engine without asking the share engine to re-evaluate impediments or Hijab.

The engine will not implement UI, collect estate information, make
jurisprudential determinations outside the reviewed rule set, resolve
unverified cases heuristically, or silently allocate an unassigned remainder.

## 2. Source baseline and verification language

The governing research protocol is [Phase 1 methodology](../phase-1/00-research-methodology.md).
The project's controlled verification labels are:

- `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`
- `PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)`
- `UNVERIFIED`
- `SCHOLARLY VERIFIED` — reserved for recorded qualified-scholar sign-off;
  never inferred by this implementation.

`ALL-FOUNDATION-01` remains open for formal review of Phase 1 documents 01–06.
`CLS-EDITIONS-01` remains open for exact print edition/page citations. Phase 1
modules 07–15 remain queued. These facts do not globally disable calculation:
the engine may calculate the narrow cases explicitly described in the existing
sources and implemented by the candidate calculator. A case that needs an
unwritten condition, unresolved precedence, or unsupported claimant remains
blocked with the exact reference; the engine never broadens a supported case by
assumption.

The main baseline documents are [Qur'anic foundation](../phase-1/02-quranic-foundation.md),
[Hadith foundation](../phase-1/03-hadith-foundation.md),
[inheritance terminology](../phase-1/05-inheritance-terminology.md),
[heir classification](../phase-1/06-heir-classification.md),
[open questions](../phase-1/17-open-questions-and-verification.md), and the
[historical audit](../phase-1/18-foundational-research-audit.md). The audit
records corrections and remaining work; it does not replace primary-text
inspection or scholarly review.

## 3. Heir coverage in the current domain registry

The registry lists heir identities; this table describes proposed engine scope,
not a claim that every branch is already verified or safe to calculate.
“Provisional” below means only that the documented rule may be implemented
after review of its conditions and safeguarding policy. The Faraiz engine must
consume the Eligibility Report; it must not independently infer that a listed
relative is eligible.

### 3.1 Fixed-share capacity (*Ashab-ul-Furood*)

| Registry heir(s) | Proposed fixed-share branches and conditions | Rule IDs / source reference | Verification status |
|---|---|---|---|
| `husband` | `1/2` without a surviving child or agnatic grandchild; `1/4` when one exists. No Radd to a spouse in the ordinary supported Radd case. | `ILF-QUR-003`, `ILF-CLS-002`; Qur'an 4:12 | Source-backed, pending edition/page citation and scholarly review. |
| `wife` (1–4 wives) | Collectively `1/4` without a surviving child or agnatic grandchild; collectively `1/8` when one exists; divide the group fraction equally among eligible wives. | `ILF-QUR-003`, `ILF-CLS-002`; Qur'an 4:12 | Source-backed, pending edition/page citation and scholarly review. |
| `father` | `1/6` with a male descendant; `1/6` plus any residue with only female agnatic descendants; in Umariyyatayn, the balance after the spouse and mother's `1/3` of the post-spouse remainder; otherwise residuary. | `ILF-QUR-002`, `ILF-CLS-002`, `ILF-CLS-003`; Qur'an 4:11 | Source-backed, pending edition/page citation and scholarly review. Umariyyatayn needs dedicated rule review. |
| `paternal_grandfather` | Immediate true paternal grandfather (depth 2) in absence of the father: `1/6`, dual fixed-plus-residuary, or pure residuary according to the Eligibility Engine's supported capacity; blocks siblings under the documented Hanafi *mufta bihi* position. Higher-degree ascendants remain unsupported. | `ILF-QUR-002`, `ILF-QUR-004`, `ILF-CLS-002`, `ILF-CLS-003`; Qur'an 4:11, 4:176; Phase 1 `02`, `06`, `17` | Immediate degree is source-backed with a pending edition/page citation; higher degrees require Phase 1 module 11 and are blocked. |
| `mother` | `1/6` with a descendant or two or more siblings; otherwise `1/3`; `1/3` of the post-spouse remainder in the two Umariyyatayn cases. | `ILF-QUR-002`, `ILF-CLS-002`; Qur'an 4:11 | Source-backed, pending edition/page citation and scholarly review. Umariyyatayn is a dedicated test gate. |
| `paternal_grandmother`, `maternal_grandmother` | True grandmother(s) share a total `1/6` when entitled and the mother is absent. Paternal-line blocking and multiple/proximate grandmother resolution must use only reviewed eligibility output. | `ILF-HAD-007`, `ILF-CLS-002`; Tirmidhi 2100–2101; Quduri / Sirajiyyah, *Bab al-Jaddat* (page pending) | Source-backed, pending edition/page citation and scholarly review. Higher-degree cases are explicitly queued and must block. |
| `daughter` | One daughter alone: `1/2`; two or more daughters and no son: collectively `2/3`; with son(s), residuary at 2:1. | `ILF-QUR-002`, `ILF-HAD-006`; Qur'an 4:11; Abu Dawud 2892 | Source-backed, pending edition/page citation and scholarly review. |
| `sons_daughter` | In the reviewed applicable degree: `1/2` alone, `2/3` collectively, or `1/6` complement with one higher daughter; may become residuary with a qualifying agnatic male counterpart. The exact degree and rescue conditions are a strict prerequisite. | `ILF-QUR-002`, `ILF-HAD-008`, `ILF-CLS-003`; Bukhari 6736, 6742 | Source-backed, pending edition/page citation and scholarly review. Multi-depth conditions must be reviewed before release. |
| `full_sister` | In Kalalah: `1/2` alone or `2/3` collectively; residuary with a full brother or, in applicable cases, as *Asabah ma'a al-ghayr* with female descendants. | `ILF-QUR-004`, `ILF-HAD-002`, `ILF-HAD-012`, `ILF-CLS-002`, `ILF-CLS-003`; Qur'an 4:176; Bukhari 6741 | Source-backed, pending edition/page citation and scholarly review. |
| `consanguine_sister` | In Kalalah: `1/2` alone, `2/3` collectively, `1/6` complement with one full sister, or residuary with a consanguine brother / in the applicable *ma'a al-ghayr* case. Full-sister precedence and exclusions must be supplied by eligibility. | `ILF-QUR-004`, `ILF-CLS-002`, `ILF-CLS-003`; Qur'an 4:176 | Source-backed, pending edition/page citation and scholarly review; condition matrix is queued in Phase 1 module 12. |
| `uterine_brother`, `uterine_sister` | In Kalalah: one receives `1/6`; two or more share `1/3` equally by person, irrespective of sex. | `ILF-QUR-003`, `ILF-CLS-002`; Qur'an 4:12 | Source-backed, pending edition/page citation and scholarly review. |

The project calls these “12 standard sharers”; the TypeScript registry splits
the true grandmother slot into maternal and paternal IDs. Thus, the 12
classical categories map to 13 registry IDs, while maternal and paternal
grandmothers can both participate in a single shared `1/6` group when eligible.

### 3.2 Residuary (*Asabah*) capacity

The active residuary is selected by the documented priority hierarchy, not by
array order. The exact Eligibility Report is authoritative for the eligibility
and capacity flags; this inventory sets the proposed supported forms.

| Form | Current registry heirs | Proposed allocation | Rule IDs / source reference | Verification status |
|---|---|---|---|---|
| *Bi-nafsihi* — descendants | `son`, `sons_son` | Nearest eligible agnatic male descendant takes all residue; more remote generations do not displace a nearer degree. | `ILF-QUR-002`, `ILF-HAD-002`, `ILF-CLS-003`; Qur'an 4:11; Bukhari 6735 | Source-backed, pending edition/page citation and scholarly review; depth interactions require review. |
| *Bi-nafsihi* — ascendants | `father`, `paternal_grandfather` | Father, or in his absence the eligible true paternal grandfather, takes residue under the applicable fixed-share interaction. | `ILF-QUR-002`, `ILF-QUR-004`, `ILF-HAD-002`, `ILF-CLS-003` | Source-backed, pending edition/page citation and scholarly review; grandfather interactions are gated. |
| *Bi-nafsihi* — collaterals | `full_brother`, `consanguine_brother`, `full_brothers_son`, `consanguine_brothers_son` | Highest eligible direction, degree, then blood strength (full before consanguine); only the winning rank receives residue. | `ILF-QUR-004`, `ILF-HAD-002`, `ILF-CLS-003`; Qur'an 4:176; Bukhari 6735 | Source-backed, pending edition/page citation and scholarly review; deeper descendant chains require review. |
| *Bi-nafsihi* — paternal-uncle direction | `full_paternal_uncle`, `consanguine_paternal_uncle`, `full_paternal_uncles_son`, `consanguine_paternal_uncles_son` | Only reached when higher residuary directions are absent; apply degree and full/consanguine strength ordering. | `ILF-HAD-002`, `ILF-CLS-003`; Bukhari 6735; Quduri, *Bab Aqrab al-'Asabat* | Source-backed, pending edition/page citation and scholarly review. |
| *Bi-ghayrihi* | `daughter` + `son`; `sons_daughter` + qualifying `sons_son`; `full_sister` + `full_brother`; `consanguine_sister` + `consanguine_brother` | The paired group shares the applicable residue in 2:1 units. Son's-daughter degree/rescue conditions must match the reviewed eligibility result. | `ILF-QUR-002`, `ILF-QUR-004`, `ILF-CLS-003`; Qur'an 4:11, 4:176 | Source-backed, pending edition/page citation and scholarly review; son's-descendant rescue cases require specific review. |
| *Ma'a al-ghayr* | `full_sister` with daughter/son's daughter; `consanguine_sister` only where no full sister exists | The eligible sister group takes the residue and may block lower agnates only as recorded in Eligibility Report. | `ILF-QUR-004`, `ILF-HAD-008`, `ILF-HAD-012`, `ILF-CLS-003`; Bukhari 6736, 6741, 6742 | Source-backed, pending edition/page citation and scholarly review; implementation depends on a reviewed exclusion matrix. |

`full_brothers_son`, `consanguine_brothers_son`, uncle, and uncle's-son entries
with generational depth are represented by aggregate heir IDs plus `depth`,
not by individual named family-tree identities. `mawla_al_muwalah` is in the
domain registry but is a subsidiary Tier 7 claimant, not a blood *Asabah*;
`mawla_al-'ataqah` and the emancipator's agnates are not represented in the
registry. Neither historical nor subsidiary classes are in the initial
automated share scope.

## 4. Proposed calculation pipeline

1. **Validate boundary contracts.** Validate the deceased gender, claimant
   entries, exact non-negative net estate, Eligibility Report, currency, and
   consistency between input entries and report records. Reject malformed or
   contradictory inputs with typed errors; do not repair them silently.
2. **Accept estate result, do not recalculate it.** Receive the exact
   post-Rahn, post-funeral, post-human-debt, post-executable-Wasiyyah
   distributable amount from Estate Management as a `Rational` number of
   minor units. Do not reconstruct it from the lossy summary `NetEstateBreakdown`.
3. **Apply case-specific safeguards before shares.** If the Eligibility Report
   has `hasBlockingSafeguard`, or the active case reaches a genuinely
   unsupported/unresolved rule, return `BLOCKED_SAFEGUARD` with the original
   notices and an empty distribution. Do not calculate partial/fallback
   shares. A queued module alone does not block a case whose exact conditions
   are supported by the existing sources and implemented rules.
   If the gate passes but exact net estate is zero, return
   `ZERO_NET_ESTATE` with no share lines; do not run share arithmetic.
4. **Preserve eligibility separation.** Use Eligibility Report records for
   `eligibleCount`, `capacity`, and status. Exclude `MAHRUM`,
   `MAHJUB_HIRMAN`, and `SAFEGUARD_BLOCKED` claimants from allocation. Preserve
   excluded records in the result for explanation. Do not duplicate impediment,
   *Hijab*, or reduction logic in the Faraiz module.
5. **Resolve supported fixed-share branches and special rules.** Assign exact
   `Rational` fractions to eligible fixed-share groups. Resolve dual-capacity
   heirs (father/grandfather, or female *Asabah* companions) only from their
   Eligibility Engine capacity and the supported rule scope. Assign an
   Umariyyatayn mother's share as `1/3` of the post-spouse remainder, not
   `1/3` of the original estate.
6. **Build the initial *Asl al-Mas'alah*.** Calculate the LCM of the
   denominators of the fixed-share fractions using `BigInt`. For a pure
   *Asabah* case, the initial base is the sum of integer person-weights
   (`2` for each male and `1` for each paired female); a sole residuary
   receives the whole estate.
7. **Compare fixed shares exactly.** Let `F` be the sum of fixed group
   fractions:
   - `F === 1`: preserve the exact shares; no residue remains. Any otherwise
     eligible *Asabah* is represented with an explicit zero allocation.
   - `F > 1`: use *Awl*: retain each group's integer share units and increase
     the effective denominator to their total. Any otherwise eligible
     residuary receives an explicit zero allocation because no residue remains.
   - `F < 1` with a supported active *Asabah*: allocate the exact remainder
     to the highest eligible residuary rank. Split competing members using
     the capacity-specific person weights.
   - `F < 1` without an active *Asabah`: apply non-spouse *Radd* to supported
     blood fixed sharers. Block spouse-involved *Radd* while the Phase 1
     spouse-share example conflict or sole-spouse precedence remains
     unresolved. Never leave a completed result with an unexplained residue.
8. **Run *Tashih*.** For every group split among multiple people, compare
   group *Siham* to the required person weights. Compute the least common
   multiplier with exact GCD/LCM (the existing `classifyNisab` helper may
   describe the relation) and scale all shares and the base consistently.
   This is integer normalization, not currency rounding.
9. **Create exact share and amount outputs.** Verify every per-person fraction
   and group fraction sums to the complete estate for a `COMPLETED` result.
   Calculate each exact monetary entitlement as
   `netEstateMinorUnits × exactShareFraction`, retaining it as a normalized
   `Rational`. `allocateMinorUnits` accepts an integer `bigint` estate only.
   Use it only when the net estate is an integer number of minor units. If
   estate ownership creates a fractional minor-unit amount, retain exact
   Rational entitlements and, for display only, floor each line with the
   existing Rational projection helper; report the aggregate exact projection
   remainder (which may exceed one minor unit across multiple lines) without
   assigning it to an heir. Do not alter share
   fractions or silently distribute a currency-rounding remainder.
10. **Emit proof trace and invariants.** Return ordered immutable trace steps
    with `FEC-*` rule identifiers and corresponding `ILF-*` rule IDs,
    exact before/after fractions, the effective base, *Awl*/*Radd* adjustment,
    *Tashih* multiplier, and source references. Assert no negative share,
       no duplicate allocation, exact conservation, and no completion while a
       blocking notice or unsupported remainder exists.

## 5. Requested special calculations and their gate conditions

| Case | Proposed behavior | Source / status | Release condition |
|---|---|---|---|
| *Awl* | Apply exact proportional reduction to supported fixed-share fractions whose sum exceeds one. Preserve all original Siham proportions; increase the effective denominator to their total. | `ILF-TRM-006`, `ILF-TRM-009`, `ILF-TRM-010`; [05](../phase-1/05-inheritance-terminology.md), bases and target Awl sums. `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`. | Calculate only when every fixed-share input is itself in the supported engine scope. Unsupported claimant combinations still block. |
| *Radd* | Return surplus proportionally to supported blood-related fixed sharers; spouses do not receive the return. | `ILF-TRM-007`; [02](../phase-1/02-quranic-foundation.md), [05](../phase-1/05-inheritance-terminology.md). `PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)`. | Non-spouse blood-heir Radd may calculate. Block any Radd case with a surviving spouse until the `02`/`05` wife-share inconsistency and `RADD-SPOUSE-TIERS-01` precedence are resolved. Also block if a *Dhawu al-Arham* claimant or another uncertain tier is reached. |
| *Umariyyatayn* | Exactly two supported forms: husband + mother + father; wife + mother + father, with no descendants and no two-or-more siblings. Mother's share is one-third of the remainder after spouse; father gets the balance. | `ILF-QUR-002`; [02](../phase-1/02-quranic-foundation.md) and [05](../phase-1/05-inheritance-terminology.md). `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`. | Calculate only these exact triggers. Near-miss cases use the normal fixed-share rules; unsupported combinations block. |
| *Al-Mushtarakah* (*Al-Himariyyah*) | Only the documented Hanafi pattern: husband, mother, at least two uterine siblings, and one or more full brothers; no disqualifying descendant or ascendant. Full brother(s) receive zero when fixed shares exhaust the estate. | `ILF-QUR-003`, `ILF-HAD-002`, `ILF-CLS-002`, `ILF-CLS-003`; [02](../phase-1/02-quranic-foundation.md), [03](../phase-1/03-hadith-foundation.md). `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`. | Calculate only this exact pattern. Do not generalize to other sibling/fixed-share combinations. |
| *Tashih* | Normalize supported heir-group shares into integer Siham using *Al-Nisab al-Arba'ah*. Never approximate a fraction. | `ILF-TRM-008`, `ILF-TRM-009`, `ILF-TRM-010`; [05](../phase-1/05-inheritance-terminology.md). `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`. | Math invariants and focused group-divisibility tests must pass. Tashih does not authorize an otherwise unsupported underlying share rule. |

## 6. Rules proposed for the engine

Each proposed `FEC-*` identifier is an implementation/trace identifier, not a
replacement for Phase 1 `ILF-*` references. Verification status shown here
reflects current source records; it must not be elevated by coding or testing.

| Proposed rule ID | Source reference | Verification status | Conditions | Expected output | Required tests |
|---|---|---|---|---|---|
| `FEC-INPUT-01` Exact input boundary | Phase 2 [functional requirements §9](../phase-2/functional-requirements.md); `CalculationInput` / `CalculationResult` in `src/domain/types.ts`; `EstateInput` and `DetailedEstateResult` in estate module | Architecture proposal; not a jurisprudential ruling | Exact net estate, valid entries, consistent report, one currency, no conflicting/de-duplicated identities | Typed validation failure or a well-formed engine outcome; never normalized by guessing | malformed/negative amount; duplicate/conflicting records; report mismatch; zero amount; no floating-point amount accepted |
| `FEC-GATE-01` Review safeguard gate | `17` open questions; `src/domain/verification.ts`; `src/modules/eligibility-engine/safeguards.ts`; Phase 2 [functional requirements §9](../phase-2/functional-requirements.md) | Open-question status inherited per rule; not scholarly approval | Any blocking safeguard, queued input, unsupported heir, unresolved rule path, or unsupported residual recipient actually reached for allocation | `BLOCKED_SAFEGUARD`, notices retained, `distributions: []`; no numeric shares | Each special flag; `DHAWU-ARHAM-01` reached vs. already mahjub; `RADD-SPOUSE-TIERS-01`; `WAQF-UNIVERSAL-LEGATEE-01`; disputed `QATL`; verify no share-shaped fallback |
| `FEC-FARD-01` Fixed shares | `ILF-QUR-002`–`004`, `ILF-HAD-006`–`008`, `ILF-CLS-002`; Qur'an 4:11, 4:12, 4:176; Bukhari 6736, 6742 | Source-backed; Phase 1 status remains provisional | Only implemented fixed-share branches and Eligibility Engine records | Exact group/per-person rational fraction and selected branch | One/multiple daughters; spouse and descendants; parents; uterine siblings; immediate true grandmother; supported sisters. Unsupported degrees or claimant combinations block. |
| `FEC-ASABAH-01` Residuary priority and split | `ILF-HAD-002`, `ILF-TRM-003`, `ILF-CLS-003`; Bukhari 6735; Qur'an 4:11, 4:176 | Source-backed; Phase 1 status remains provisional | Eligibility report identifies the supported highest active *Asabah* capacity and its members | Residual fraction allocated once; paired groups split 2:1; eligible zero-residue records remain explicit | Supported descendants, parents, siblings and extended residuaries as resolved upstream. Unsupported ranks/degrees block. |
| `FEC-AWL-01` *Awl* | `ILF-TRM-006`, `ILF-TRM-009`, `ILF-TRM-010`; Quduri, *Bab Hisab al-Fara'id*; Sirajiyyah, *Bab al-'Awl* | Source-backed; Phase 1 status remains provisional | Supported fixed shares sum greater than 1 | Increase effective denominator to total Siham, preserving each share proportion | GT-010–GT-017; exact conservation |
| `FEC-RADD-01` *Radd* | `ILF-TRM-007`, `ILF-CLS-004`, `ILF-QUR-003`; Quduri / Sirajiyyah, *Bab al-Radd*; Qur'an 8:75 context | Partially unverified; non-spouse case scope supported, spouse-involved scope unresolved | No active *Asabah*; supported blood fixed sharers; no spouse or competing unresolved tier | Proportionally return the surplus to blood sharers; spouse-involved Radd returns `BLOCKED_SAFEGUARD` with `RADD-SPOUSE-EXAMPLE-01` or `RADD-SPOUSE-TIERS-01`. | GT-018 blocks; GT-019 completes; test exact proportionality and conservation |
| `FEC-UMAR-01` Umariyyatayn | `ILF-QUR-002`, `ILF-TRM-001`; [02](../phase-1/02-quranic-foundation.md), [05](../phase-1/05-inheritance-terminology.md) | Source-backed; Phase 1 status remains provisional | Exactly spouse + mother + father, no descendant, no two-or-more siblings | Mother `1/3` of post-spouse remainder; father gets remaining share | GT-020–GT-021 plus near-miss cases. Only the two documented cases calculate. |
| `FEC-MUSHT-01` *Al-Mushtarakah* | `ILF-QUR-003`, `ILF-HAD-002`, `ILF-CLS-002`, `ILF-CLS-003`; [02](../phase-1/02-quranic-foundation.md) | Source-backed; Phase 1 status remains provisional | Only documented husband + mother + 2+ uterine siblings + full brother(s) constellation | Husband `1/2`, mother `1/6`, uterine sibling group `1/3`, full brother(s) `0` | GT-022; near misses must not be treated as this case. |
| `FEC-TASHIH-01` *Tashih* | `ILF-TRM-008`–`010`; Quduri *Bab Hisab al-Fara'id*; Sirajiyyah *Bab al-Tashih* | Source-backed, pending edition/page citation and scholarly review | A share group cannot divide its Siham into whole person-level units | Smallest positive integer multiplier, corrected base, integer per-person Siham; underlying fractions unchanged | GT-023; Mumathalah, Mudakhalah, Muwafaqah, Mubayanah; LCM; repeated groups |
| `FEC-MONEY-01` Exact amount projection | Phase 2 technical architecture §4; `src/lib/math/rational.ts` (`allocateMinorUnits`); `src/modules/estate-management/calculator.ts` (`projectMinorUnits`, `DetailedEstateResult`) | Arithmetic contract; not a jurisprudential ruling | Completed share fractions applied to exact net distributable minor-unit amount | Exact Rational entitlement per group/person; integer allocation only for integer net minor units; fractional net amounts retain Rational entitlements and expose exact projection remainder | Very large `BigInt`; non-divisible integer minor units; fractional ownership-derived amount; integer allocations plus remainder conserve exactly |
| `FEC-TRACE-01` Explainability and conservation | Phase 2 technical architecture §§2, 6, 9; `CalculationStepTrace` | Architecture requirement | Every completed rule path has evidence and can be replayed from input and trace | Immutable trace, `FEC-*` + `ILF-*` references, exact fractions, totals; no complete result when shares do not conserve | Trace references resolve; deterministic replay; share sum exactly one; blocked paths contain no distributions |

## 7. Exact input/output contract proposal

The current `src/domain/types.ts` contract is a starting point, not the desired
share-engine boundary: its `CalculationInput` contains gross estate inputs,
special-case flags, and raw heirs, while the engine must consume already
computed net estate and must not perform Eligibility Engine work. The
`CalculationResult` monetary fields are integer minor units, which cannot
represent exact amounts when estate ownership fractions produce fractional
minor units. Resolve these contract mismatches before implementation.

### 7.1 Engine input

The following is a contract sketch; names may be aligned with existing domain
types during implementation.

```ts
interface FaraizCalculationInput {
  /** Exact post-estate-management distributable value, in currency minor units. */
  readonly netEstateMinorUnits: Rational;
  readonly currency: CurrencyCode;
  /** One context produced by the Eligibility Engine; never re-evaluated here. */
  readonly eligibility: {
    readonly deceasedGender: DeceasedGender;
    readonly heirs: readonly HeirInputEntry[];
    readonly specialCases: SpecialCaseFlags;
    readonly report: EligibilityReport;
  };
}
```

Input invariants:

- `netEstateMinorUnits` has a non-negative numerator and positive denominator.
- All fraction arithmetic uses canonical `Rational`; no `number` is permitted
  for money, fractions, Siham, bases, or arithmetic intermediates.
- The eligibility context must be constructed from one Eligibility Engine
  evaluation and contain the exact deceased, normalized claimant entries,
  special-case flags, and report used by that evaluation. Validate structural
  correspondence between entries and report records, but do not redo *Hijab*
  or impediment decisions. This is an application contract, not cryptographic
  proof that an arbitrary caller did not forge a report.
- Estate input is deliberately absent. Call the Estate Management module
  before the share engine. Do not pass only `NetEstateBreakdown` if this would
  discard exact fractional minor units from `DetailedEstateResult`.
- A special-case flag must already have been evaluated by Eligibility Engine
  and represented by its blocking notices. Keep the original flags in an
  orchestration/session object if needed for diagnostics; do not duplicate
  eligibility logic here.

### 7.2 Engine outcomes

Proposed public API:

```ts
interface FaraizCalculationEngine {
  calculate(input: FaraizCalculationInput): FaraizCalculationResult;
  tryCalculate(input: FaraizCalculationInput): FaraizCalculationOutcome;
}
```

Malformed input should follow the repository's typed-error convention:
`calculate` throws a `FaraizEngineError` containing a stable error code and
field-path diagnostics; `tryCalculate` returns `{ ok: false, errors }`.
Valid but unsupported or review-blocked cases are not validation errors:
they return the explicit `BLOCKED_SAFEGUARD` outcome.

```ts
type FaraizCalculationResult =
  | {
      readonly status: 'BLOCKED_SAFEGUARD';
      readonly currency: CurrencyCode;
      readonly netEstateMinorUnits: Rational;
      readonly eligibilityReport: EligibilityReport;
      readonly safeguardNotices: readonly SafeguardNotice[];
      readonly distributions: readonly [];
      readonly trace: readonly FaraizCalculationStepTrace[];
    }
  | {
      readonly status: 'ZERO_NET_ESTATE';
      readonly currency: CurrencyCode;
      readonly netEstateMinorUnits: Rational;
      readonly eligibilityReport: EligibilityReport;
      readonly distributions: readonly [];
      readonly trace: readonly FaraizCalculationStepTrace[];
    }
  | {
      readonly status: 'COMPLETED';
      readonly currency: CurrencyCode;
      readonly netEstateMinorUnits: Rational;
      readonly eligibilityReport: EligibilityReport;
      readonly aslAlMasalah: bigint;
      readonly adjustmentType: 'EXACT' | 'AWL' | 'RADD' | 'PURE_ASABAH';
      readonly adjustedBase: bigint;
      readonly juzAlSahm: bigint;
      readonly tashihBase: bigint;
      readonly distributions: readonly ExactHeirDistributionLine[];
      readonly trace: readonly FaraizCalculationStepTrace[];
      readonly triggeredRuleIds: readonly RuleId[];
    };

type FaraizCalculationOutcome =
  | { readonly ok: true; readonly result: FaraizCalculationResult }
  | { readonly ok: false; readonly errors: readonly FaraizValidationError[] };

interface ExactHeirDistributionLine {
  readonly heirId: HeirId;
  readonly depth?: number;
  /** Number of eligible people represented by this allocation line. */
  readonly count: number;
  readonly capacity: InheritanceCapacity;
  readonly groupFraction: Rational;
  readonly perPersonFraction: Rational;
  readonly groupSiham: bigint;
  readonly perPersonSahm: bigint;
  /** Exact monetary value, denominated in currency minor units. */
  readonly groupAmountMinorUnits: Rational;
  readonly perPersonAmountMinorUnits: Rational;
  readonly ruleIds: readonly RuleId[];
}

interface FaraizCalculationStepTrace extends CalculationStepTrace {
  readonly faraizRuleIds: readonly FaraizRuleId[];
  readonly ruleEvidence: readonly {
    readonly sourceRuleId: RuleId;
    readonly sourceReferences: readonly string[];
    readonly verificationStatus: VerificationStatus;
  }[];
}

type FaraizRuleId =
  | 'FEC-INPUT-01'
  | 'FEC-GATE-01'
  | 'FEC-FARD-01'
  | 'FEC-ASABAH-01'
  | 'FEC-AWL-01'
  | 'FEC-RADD-01'
  | 'FEC-UMAR-01'
  | 'FEC-MUSHT-01'
  | 'FEC-TASHIH-01'
  | 'FEC-MONEY-01'
  | 'FEC-TRACE-01';

interface FaraizValidationError {
  readonly code: string;
  readonly path: string;
  readonly message: string;
}
```

Contract notes:

- `BLOCKED_SAFEGUARD` must not contain share lines, partially calculated
  distributions, or a “best effort” result.
- `ZERO_NET_ESTATE` is not a completed share result. Preserve the estate
  module's reason/ledger in the orchestrator/report; return no positive shares.
- `COMPLETED` is permitted only when all distributable value is assigned by
  supported rules and exact rational share fractions sum to `1/1`.
- The trace should include source references and verification status per rule.
  `triggeredRuleIds` contains only registered `ILF-*` identifiers; keep
  `FEC-*` implementation IDs in the typed `faraizRuleIds` trace field. The
  current `CalculationStepTrace.ruleIds` cannot hold `FEC-*` IDs and must not
  be widened to arbitrary strings.
- If an integer-minor-unit projection is requested, return a separate
  projection object. For an integer net estate, use
  `allocateMinorUnits` and retain its integer remainder. For fractional
  minor-unit estates, floor exact line entitlements only for display and
  return the aggregate exact Rational remainder (which can exceed one minor
  unit when accumulated across lines); do not allocate fractional subunits
  among heirs without a separately approved projection policy.
- Preserve the existing `CalculationResult` only if it can represent these
  invariants without lossy conversion; otherwise introduce the new engine
  contract and migrate call sites in the later implementation change.

## 8. Blocking rules and unsupported scenarios

The engine must return `BLOCKED_SAFEGUARD` for these specific unresolved or
unsupported cases:

- Any `DHAWU_AL_ARHAM` claimant actually reached for allocation:
  `DHAWU-ARHAM-01` leaves the adopted multi-branch *Ahl al-Qarabah* method
  unresolved. A claimant already unambiguously marked `MAHJUB_HIRMAN` by an
  eligible higher tier does not reach that rule and need not block an
  otherwise supported calculation. No heuristic based on registry tier,
  sex, or depth.
- Any spouse-involved Radd case: `RADD-SPOUSE-EXAMPLE-01`; a sole spouse or
  competing Tier 7–10 claimant also reaches `RADD-SPOUSE-TIERS-01`.
- `universal_legatee` when waqf or trust status is implicated:
  `WAQF-UNIVERSAL-LEGATEE-01`.
- Disputed homicide facts or disputed homicide counts: `QATL-DETAILS-01`.
- Any enabled queued special case: *Haml*, *Mafqud*, *Khuntha Mushkil*,
  *Talaq al-Farar*, simultaneous deaths (*Gharqa/Hadma*), or *Munasakhah*.
- Higher-degree true-grandmother cases and unreviewed depth combinations.
- Historical *Asabah Sababiyyah*, *Mawla al-Muwalah*, *Muqarr Lahu*,
  universal legatee, and *Bayt al-Mal* disposition; they are outside initial
  engine support. The eligibility module already provides a Bayt al-Mal
  safeguard.
- *Al-Akdariyyah* and any other special case not represented by an explicit,
  reviewed input model and test oracle.
- Unknown heir identifiers, unknown capacities, unsupported interactions,
  missing eligible-share conditions, contradictory report entries, or any
  non-zero residue not assigned under a supported rule.

Difference of religion and the explicitly modelled direct unlawful homicide
category are currently represented by Eligibility Engine as *Mahrum* inputs.
Do not broaden the homicide rule to disputed circumstances: the latter must
trigger `QATL-DETAILS-01`. The Faraiz engine consumes these results; it does
not determine them.

## 9. Implementation sequence and acceptance gates

1. **Research-support gate:** Map each implemented rule to existing Phase 1
   sources and state its supported case limits. Do not require external
   scholar approval for supported cases. Resolve source contradictions and
   leave only the affected cases blocked.
2. **Contract gate:** Adopt the exact input/output contract above, including
   Rational net estate and monetary entitlements; keep eligibility and estate
   calculation as separate upstream responsibilities.
3. **Pure arithmetic core:** Implement fraction assignment and case arithmetic
   as pure functions using existing `src/lib/math/rational.ts` and its `BigInt`
   `gcd`, `lcm`, `classifyNisab`, and `allocateMinorUnits` helpers. No React,
   DOM, locale parsing, `number` division, or sibling-module imports.
4. **Decision rules:** Implement fixed-share conditions and Asabah priority
   against Eligibility Report output, then *Awl*, reviewed Radd, Umariyyatayn,
   Mushtarakah, and Tashih as distinct testable rule units. Do not merge
   eligibility into share code.
5. **Guardrails and trace:** Implement strict block-before-distribute behavior,
   immutable trace, rule/source references, worst verification status, and
   conservation checks.
6. **Golden and invariant tests:** Implement all approved rows in
   [golden-test-case-matrix.md](./golden-test-case-matrix.md), then add
   malformed-input, property/invariant, safeguard, no-float, and randomized
   exact-conservation tests.
7. **Release gate:** Build/typecheck/test the module; require zero unresolved
   rule paths in completed cases and no fabricated shares in blocked cases.
   Preserve Phase 1 verification statuses and never imply external approval.

## 10. Acceptance criteria

- Eligibility is computed once upstream and never recalculated inside the
  Faraiz engine.
- Every fraction and monetary entitlement is exact `BigInt`-backed Rational.
- Every eligible supported claimant is represented exactly once. An eligible
  residuary receiving zero because fixed shares exhaust the estate is shown as
  an explicit zero allocation. `MAHRUM`, `MAHJUB`, and safeguard-blocked
  claimants remain explainable in the Eligibility Report, not as distribution
  lines with fabricated capacity.
- For `COMPLETED`, group shares sum exactly to one and group amounts sum
  exactly to the net estate. Tashih changes integer representation only.
- All Awl, Radd, Umariyyatayn, Mushtarakah, and Tashih branches have golden
  tests with exact expected fractions and trace identifiers.
- Every incomplete or unsupported scenario returns a blocking outcome with
  clear notices and no distributions.
- No documentation status is elevated to scholarly approval by implementation,
  successful tests, or this plan.
