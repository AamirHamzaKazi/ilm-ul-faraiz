# Phase 3 — Faraiz Engine Golden Test-Case Matrix

## 1. Purpose and interpretation

This matrix records exact, deterministic fixtures for the Faraiz Engine. The
expected fractions below are **engineering oracles derived from the current
Phase 1 documents**, not independent religious rulings, fatwas, or external
scholarly certification. Phase 1 verification labels remain attached as
provenance; they do not prevent an explicitly supported case from calculating.

All share values are fractions of the net distributable estate, after Estate
Management has completed the applicable pre-distribution sequence. A blocked
case must return no distributions. `0` denotes a tested zero entitlement for
an otherwise eligible claimant in a completed case (for example, an Asabah
when fixed shares exhaust the estate). A claimant marked `MAHRUM` or
`MAHJUB_HIRMAN` remains explained in the Eligibility Report and is not emitted
as a distribution line.

Status labels are copied from the Phase 1 verification framework. In
particular, `ILF-TRM-007` remains partially unverified. A queued module does
not by itself block a case: the implemented engine supports only the conditions
explicitly documented in the existing sources. A genuinely unresolved or
unsupported branch must return `BLOCKED_SAFEGUARD` with no distributions.

## 2. Golden cases

| Case ID | Proposed rule ID(s) | Source references | Verification status | Conditions / fixture | Expected exact group and per-person fractions | Required assertions |
|---|---|---|---|---|---|---|
| `GT-001` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-002`, `ILF-HAD-002`, `ILF-CLS-003`; Qur'an 4:11; Bukhari 6735; `01` example | Source-backed, pending edition/page citation and scholarly review | Deceased leaves one son and one daughter; no other heir | Son `2/3`; daughter `1/3` | Correct 2:1 split; sum `1/1`; per-person equal to group fraction when count is one. |
| `GT-002` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-002`, `ILF-CLS-002/003`; Qur'an 4:11 | Source-backed, pending edition/page citation and scholarly review | Deceased leaves one daughter and one son; also run with 2 daughters and 1 son | One daughter + son: daughter `1/3`, son `2/3`; two daughters + son: daughters group `1/2` (each `1/4`), son `1/2` | Sons remove daughter's fixed-share branch; all descendants share residue with 2:1 weights. |
| `GT-003` | `FEC-FARD-01` | `ILF-QUR-003`, `ILF-CLS-002`; Qur'an 4:12 | Source-backed, pending edition/page citation and scholarly review | Deceased woman leaves husband and one son | Husband `1/4`; son `3/4` | Child reduces husband from `1/2` to `1/4`; exact total `1/1`. |
| `GT-004` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-002`, `ILF-QUR-003`, `ILF-CLS-002/003`; documented example in `02` | Source-backed, pending edition/page citation and scholarly review | Deceased man leaves wife, mother, father, one daughter; no siblings | Wife `1/8`; mother `1/6`; daughter `1/2`; father `5/24` total (`1/6` fixed + `1/24` residue) | Base `24`; exact Siham `3, 4, 12, 5`; father dual capacity is not counted twice. |
| `GT-005` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-002`, `ILF-HAD-006`; Qur'an 4:11; Abu Dawud 2892; `03` Sa'd case | Source-backed, pending edition/page citation and scholarly review | Sa'd ibn al-Rabi' case: wife, two daughters, paternal uncle; no other heirs | Wife `1/8`; daughters group `2/3` (`1/3` each); paternal uncle `5/24` | Base `24`; units `3 + 16 + 5 = 24`; daughters receive `2/3` for two, not only three. |
| `GT-006` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-002`, `ILF-QUR-004`, `ILF-CLS-003`; Qur'an 4:11, 4:176 | Source-backed, pending edition/page citation and scholarly review | One daughter, one full sister, one consanguine brother; no son, father, or true grandfather | Daughter `1/2`; full sister `1/2`; consanguine brother is `MAHJUB_HIRMAN` with no distribution line | Full sister is *Asabah ma'a al-ghayr* and blocks the lower consanguine brother; total allocated fraction `1/1`; verify exclusion via Eligibility Report. |
| `GT-007` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-HAD-007`, `ILF-CLS-002`; Tirmidhi 2101; Quduri/Sirajiyyah, *Bab al-Jaddat* | Source-backed, pending edition/page citation and scholarly review | One eligible true maternal grandmother and one son; mother absent | Grandmother `1/6`; son `5/6` | Grandmother's fraction is fixed; do not grant the same `1/6` again to multiple equally eligible true grandmothers. |
| `GT-008` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-003`, `ILF-CLS-002`; Qur'an 4:12 | Source-backed, pending edition/page citation and scholarly review | Kalalah with one uterine sibling and one full brother; separate variant with two uterine siblings and one full brother; no descendants, father, or true grandfather | One uterine sibling `1/6`, full brother residue `5/6`; two uterine siblings group `1/3` (each `1/6`), full brother residue `2/3` | Uterine brothers and sisters share equally. The full brother consumes the residue, so neither fixture invokes the currently blocked *Radd* rule; validate eligibility from the report. |
| `GT-009` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-HAD-008`, `ILF-QUR-004`, `ILF-CLS-003`; Bukhari 6736 and 6742 | Source-backed, pending edition/page citation and scholarly review | One daughter, one son's daughter, one full sister; no closer male descendant or ascendant | Daughter `1/2`; son's daughter `1/6`; full sister `1/3` | Fixed female-descendant shares total `2/3`; sister receives exact residue. Higher/lower descendant degree variants require separately reviewed cases. |
| `GT-010` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-TRM-009/010`; `05` Awl example | Source-backed, pending edition/page citation and scholarly review; Phase 1 module 10 queued | Husband and two full sisters in Kalalah; no mother, descendants, or ascendants | Husband `3/7`; each full sister `2/7` | Raw base `6`, raw units `3 + 4 = 7`, adjusted base `7`; sum exact `1/1`. |
| `GT-011` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-TRM-009/010`; Qur'an 4:11, 4:176 | Source-backed, pending edition/page citation and scholarly review; Phase 1 module 10 queued | Husband, mother, two full sisters in Kalalah; no descendants or ascendants | Husband `3/8`; mother `1/8`; each full sister `1/4` | Raw base `6`, raw units `3 + 1 + 4 = 8`, adjusted base `8`; mother is reduced by the multiple siblings. |
| `GT-012` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-QUR-003/004`, `ILF-TRM-009/010`; Qur'an 4:12, 4:176 | Source-backed, pending edition/page citation and scholarly review; exact compound case requires review | Husband, mother, one full sister, two uterine siblings in Kalalah; no descendants or ascendants | Husband `1/3`; mother `1/9`; full sister `1/3`; uterine siblings group `2/9` (`1/9` each) | Raw base `6`, units `3 + 1 + 3 + 2 = 9`, adjusted base `9`; confirm all groups are eligible before test approval. |
| `GT-013` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-QUR-003/004`, `ILF-TRM-009/010`; Qur'an 4:12, 4:176 | Source-backed, pending edition/page citation and scholarly review; exact compound case requires review | Husband, mother, one full sister, one consanguine sister, two uterine siblings in Kalalah; no descendants or ascendants | Husband `3/10`; mother `1/10`; full sister `3/10`; consanguine sister `1/10`; each uterine sibling `1/10` | Raw base `6`, units `3 + 1 + 3 + 1 + 2 = 10`; confirm the complement and sibling-interaction rules before test approval. |
| `GT-014` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-QUR-002/003`, `ILF-TRM-009/010`; Qur'an 4:11, 4:12 | Source-backed, pending edition/page citation and scholarly review; Phase 1 module 10 queued | Wife, two full sisters in Kalalah, mother; no descendants, father, or other heirs | Wife `3/13`; full sisters group `8/13` (`4/13` each); mother `2/13` | Raw base `12`, raw units `3 + 8 + 2 = 13`, adjusted base `13`. Wife has the descendant-free spouse share in this fixture. |
| `GT-015` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-QUR-002/003/004`, `ILF-TRM-009/010`; Qur'an 4:11, 4:12, 4:176 | Source-backed, pending edition/page citation and scholarly review; Phase 1 module 10 queued; compound case requires review | Wife, two full sisters, mother, one uterine sibling in Kalalah; no descendants or ascendants | Wife `3/15`; full sisters group `8/15` (`4/15` each); mother `2/15`; uterine sibling `2/15` | Raw base `12`, units `3 + 8 + 2 + 2 = 15`, adjusted base `15`; mother is reduced by the multiple siblings. |
| `GT-016` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-QUR-002/003/004`, `ILF-TRM-009/010`; Qur'an 4:11, 4:12 | Source-backed, pending edition/page citation and scholarly review; compound sibling case requires review | Wife, two full sisters, mother, two uterine siblings in Kalalah; no descendants or ascendants | Wife `3/17`; full sisters group `8/17` (`4/17` each); mother `2/17`; uterine siblings group `4/17` (`2/17` each) | Raw base `12`, units `3 + 8 + 2 + 4 = 17`; confirm the simultaneous sibling group conditions before test approval. |
| `GT-017` | `FEC-AWL-01` | `ILF-TRM-006`, `ILF-QUR-002/003`, `ILF-TRM-009/010`; Qur'an 4:11, 4:12; Phase 2 technical architecture §9 | Source-backed, pending edition/page citation and scholarly review; named case needs source/page verification | *Al-Minbariyyah* candidate: wife, two daughters, mother, father; no other heirs | Wife `1/9`; daughters group `16/27` (`8/27` each); mother `4/27`; father `4/27` | Raw base `24`, units `3 + 16 + 4 + 4 = 27`, adjusted base `27`. Verify the named case and exact conditions against a primary Hanafi source before treating it as an approved golden case. |
| `GT-018` | `FEC-RADD-01` | `ILF-TRM-007`, `ILF-CLS-004`, `ILF-QUR-003`; Quduri/Sirajiyyah, *Bab al-Radd*; `02` spouse-share rule and `05` practical example | **Partially unverified; source inconsistency** | Wife and one daughter; no *Asabah* or other claimant. | `BLOCKED_SAFEGUARD`, no distributions. | `05` gives the wife `1/4`, conflicting with the descendant-conditioned `1/8` in `02`; block with `RADD-SPOUSE-EXAMPLE-01` until reconciled. |
| `GT-019` | `FEC-RADD-01` | `ILF-TRM-007`, `ILF-CLS-004`; Quduri/Sirajiyyah, *Bab al-Radd* | **Partially unverified at broader spouse/tier scope; non-spouse branch supported** | One daughter only; no spouse, no *Asabah*, no competing or unsupported claimant. | Daughter `1/1`; status `COMPLETED`. | Exercise proportional return, exact sum `1/1`, and absence of spouse/unsupported tiers. |
| `GT-020` | `FEC-UMAR-01` | `ILF-QUR-002`, `ILF-TRM-001`; Qur'an 4:11; `02` Umariyyatayn discussion | Source-backed, pending edition/page citation and scholarly review | Husband, mother, father; no descendants or two-or-more siblings | Husband `1/2`; mother `1/6` (one-third of remaining `1/2`); father `1/3`; status `COMPLETED`. | Ensure mother's fraction is computed from remainder after spouse, not whole estate. |
| `GT-021` | `FEC-UMAR-01` | `ILF-QUR-002`, `ILF-QUR-003`, `ILF-TRM-001`; Qur'an 4:11, 4:12; `02` | Source-backed, pending edition/page citation and scholarly review | Wife, mother, father; no descendants or two-or-more siblings | Wife `1/4`; mother `1/4` (one-third of remaining `3/4`); father `1/2`; status `COMPLETED`. | Verify nearby non-Umariyyatayn cases do not trigger this branch. |
| `GT-022` | `FEC-MUSHT-01` | `ILF-QUR-003`, `ILF-HAD-002`, `ILF-CLS-002/003`; Qur'an 4:12; `02` Al-Mushtarakah example | Source-backed, pending edition/page citation and scholarly review | Husband, mother, two uterine siblings, one full brother; Kalalah; no descendants or ascendants | Husband `1/2`; mother `1/6`; uterine siblings group `1/3` (`1/6` each); full brother `0`; status `COMPLETED`. | Full brother has explicit zero because fixed shares exhaust the estate. Add dissimilar-pattern near misses. |
| `GT-023` | `FEC-TASHIH-01` | `ILF-TRM-008/009/010`; `05` Tashih example | Source-backed, pending edition/page citation and scholarly review | Wife and three sons; no other heirs | Wife `1/8`; each son `7/24`; group sons `7/8` | Initial base `8`; wife `1` sahm, sons `7` group Siham split among 3; `Juz al-Sahm = 3`, corrected base `24`, wife 3 and sons 7 each. |
| `GT-024` | `FEC-TASHIH-01`, `FEC-AWL-01` | `ILF-TRM-008`, `ILF-TRM-006`; Phase 1 `05` | Source-backed, pending edition/page citation and scholarly review | Husband and three full sisters in Kalalah; no mother, descendants, or ascendants | Husband `3/7`; sisters group `4/7` (`4/21` each). Awl base `7`; Tashih multiplier `3`; corrected base `21`; Siham: husband `9`, sisters `4` each. | Raw base `6`, raw units `3 + 4 = 7`; verify `9 + 4 + 4 + 4 = 21`, and each share is unchanged by Tashih. |
| `GT-025` | `FEC-MONEY-01` | Phase 2 technical architecture §4; `src/lib/math/rational.ts`; `src/modules/estate-management/calculator.ts` | Exact arithmetic requirement | Rational net estate in minor units is `10001/3`; heirs have exact shares `1/3` and `2/3`. | Exact entitlements `10001/9` and `20002/9` minor units. Flooring each display line gives `1111` and `2222`, with exact aggregate projection remainder `2/3`. | No `Number` conversion; integer projections plus the exact Rational remainder equal `10001/3`; legal share fractions remain `1/3` and `2/3`. Do not assign fractional subunits without a separately approved policy. |
| `GT-026` | `FEC-GATE-01` | `DHAWU-ARHAM-01`, `ILF-CLS-005`; `17` open questions | Partially unverified; scholarly review required | Any `DHAWU_AL_ARHAM` claimant actually reached for allocation, including a lone maternal uncle or daughter's child | `BLOCKED_SAFEGUARD`; no distribution, even where an illustrative Phase 1 narrative gives a possible result | Verify no path falls through to spouse, Tier 7, Bayt al-Mal, or an equal-share heuristic. Add a paired test where an unequivocally `MAHJUB_HIRMAN` claimant does not independently trigger this block. |
| `GT-027` | `FEC-GATE-01` | `RADD-SPOUSE-TIERS-01`, `WAQF-UNIVERSAL-LEGATEE-01`, `QATL-DETAILS-01`; `17` | Partially unverified / unverified; scholar referral required | Sole surviving spouse; universal bequest to a waqf/trust; disputed homicide boundary | Each returns `BLOCKED_SAFEGUARD`, corresponding notice(s), and no distribution | Test each condition separately and in combination; deduplicate notices by code without dropping any blocking reason. |
| `GT-028` | `FEC-GATE-01` | `ILF-CLS-001`, `17`; eligibility safeguards | Unverified queued special cases | Each of Haml, Mafqud, Khuntha Mushkil, Talaq al-Farar, Gharqa/Hadma, and Munasakhah enabled | `BLOCKED_SAFEGUARD`; no distribution | One regression test per flag; no assumptions about sex, survival timing, reservation, or sequential estates. |
| `GT-029` | `FEC-GATE-01` | `ILF-HAD-007`, queued Phase 1 module 11; `QUEUED_HIGHER_DEGREE_GRANDMOTHER` | Partially unverified / queued | True grandmother at unsupported degree or unresolved competing grandmothers | `BLOCKED_SAFEGUARD`; no distribution | Ensure the supported immediate grandmother case does not silently generalize to higher degrees. |
| `GT-030` | `FEC-GATE-01`, `FEC-INPUT-01` | `src/domain/heirs.ts`, `src/domain/types.ts`; Phase 2 technical architecture | Contract/integrity requirement | Unsupported registry category, inconsistent Eligibility Report, unallocated residue, or unknown capacity | Typed input failure for malformed contract; `BLOCKED_SAFEGUARD` for valid-but-unsupported scenarios; never `COMPLETED` with missing shares | Assert `distributions` is empty for blocked inputs and that errors/notices explain the exact path. |
| `GT-031` | `FEC-FARD-01`, `FEC-ASABAH-01` | `ILF-QUR-002`, `ILF-QUR-003`, `ILF-HAD-002`; Qur'an 4:11–12; `06` | Source-backed; Phase 1 status remains provisional | Deceased man leaves one wife and one son | Wife `1/8`; son `7/8`; status `COMPLETED` | Confirm spouse is selected from deceased gender and descendant presence; exact fractions and amounts conserve. |

## 3. Rule-to-case coverage

| Proposed rule | Golden cases | Coverage notes |
|---|---|---|
| `FEC-INPUT-01` | `GT-025`, `GT-030` | Add malformed fraction, negative amount, duplicate heir, and report-mismatch variants. |
| `FEC-GATE-01` | `GT-018`, `GT-026`–`GT-030` | Block only the specific unresolved or unsupported case; no partial shares. |
| `FEC-FARD-01` | `GT-001`–`GT-009`, `GT-020`–`GT-022`, `GT-031` | Extend only when additional conditions are documented and implemented; unsupported degrees remain blocked. |
| `FEC-ASABAH-01` | `GT-001`–`GT-009`, `GT-022`, `GT-031` | Eligibility resolves priority; unsupported directions/degrees remain blocked. |
| `FEC-AWL-01` | `GT-010`–`GT-017`, `GT-024` | Fixed inputs must be supported; Awl arithmetic conserves exactly. |
| `FEC-RADD-01` | `GT-018`, `GT-019` | Non-spouse blood-heir Radd completes; spouse-involved Radd remains blocked. |
| `FEC-UMAR-01` | `GT-020`, `GT-021` | Add near-miss conditions proving strict two-case triggering. |
| `FEC-MUSHT-01` | `GT-022` | Add reviewed variations for number/type of uterine siblings and full siblings. |
| `FEC-TASHIH-01` | `GT-023`, `GT-024` | Add all four proportional relations and multi-group LCM tests using reviewed fixtures. |
| `FEC-MONEY-01` | `GT-025` | Include very large BigInts, exact fractional estate inputs, and explicit currency projection remainder. |
| `FEC-TRACE-01` | All completed cases | Every completed fixture must assert deterministic trace IDs, evidence, exact conservation, and verification labels. |

## 4. Mathematical invariants for every completed fixture

For every `COMPLETED` result:

1. Every returned fraction has a positive denominator and is normalized.
2. Each group fraction equals its per-person fraction multiplied by count.
3. The sum of group fractions is exactly `1/1`; the sum of exact group monetary
   entitlements equals the exact net estate.
4. No person or group receives a negative share; no claimant is allocated twice.
5. Fixed-share Siham, Awl denominator, Radd scaling, and Tashih multiplier
   reconcile exactly. Tashih does not change any rational share.
6. For integer net minor units, integer allocations plus the integer
   remainder equal the original amount. For fractional net minor units,
   displayed floor allocations plus the exact aggregate Rational projection
   remainder (which can exceed one minor unit across lines) equal the original
   amount. Currency projection does not rewrite
   inheritance fractions or assign fractional subunits without an approved
   policy.
7. Every rule used appears in the trace and has its registered source and
   verification status. Tests and implementation never upgrade the source's
   scholarly status.

For every blocked fixture:

1. `status` is `BLOCKED_SAFEGUARD`, with the exact applicable notice(s).
2. No distribution rows, fractions, Siham, or monetary allocations are
   returned.
3. The notice identifies the open-question or queued-case reference and
   explains that no result was calculated.
