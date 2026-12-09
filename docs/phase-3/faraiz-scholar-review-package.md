# Faraiz Engine Optional Scholarly Review Notes

**Purpose:** Preserve an optional review checklist for the Hanafi research.
External scholarly approval is not a runtime prerequisite for documented,
supported calculations. This document is not a fatwa or scholarly approval.

**Prepared:** 9 December 2026

## 1. Current calculation support

The Faraiz Engine no longer has a universal external-approval gate. Its
readiness registry describes the supported research scope and specific case
limits. Phase 1 verification labels remain provenance and are not promoted to
`SCHOLARLY VERIFIED`.

The currently implemented direct-calculation scope is:

| Engine rule | Required Phase 1 modules | Current state |
|---|---|---|
| `FEC-FARD-01` — fixed shares | `07`, `09`, `11`, `12` | Supported for implemented branches; unsupported degrees/conditions block |
| `FEC-ASABAH-01` — residuary shares | `08`, `09`, `11`, `12` | Supported when Eligibility resolves a supported capacity |
| `FEC-AWL-01` — Awl | `10` | Supported when all fixed-share inputs are supported |
| `FEC-RADD-01` — Radd | `10` | Non-spouse blood-heir cases supported; spouse-involved cases block |
| `FEC-UMAR-01` — Umariyyatayn | `13` | Only the two documented spouse + mother + father cases supported |
| `FEC-MUSHT-01` — Al-Mushtarakah | `13` | Only the documented pattern supported |
| `FEC-TASHIH-01` — Tashih | `15` | Supported as exact arithmetic over supported shares |

The wife-and-son case calculates directly. A blocked result now means that the
specific active case reaches a documented unresolved or unsupported rule; the
engine returns no partial or estimated distributions.

## 2. Research files that must be completed

The Phase 1 methodology lists modules `07`–`15` as queued. Their absence means
broader heir conditions are not automatically supported; it does not prevent
the narrow cases already specified in modules `01`–`06` from calculating.
Complete these modules to expand support:

| Module | Required review scope | Needed by |
|---|---|---|
| `07-ashab-ul-furood.md` | Conditions and exact shares for each supported fixed-share heir; group shares, counts, and cases where an heir has dual capacity. | `FEC-FARD-01` |
| `08-asabah.md` | Residuary classes and priority; direction, degree and blood-strength ordering; paired shares and residue assignment. | `FEC-ASABAH-01` |
| `09-hijab.md` | Complete exclusion and reduction matrix; confirm how the eligibility report represents blocked, reduced and eligible claimants. | Both |
| `11-grandparents-and-grandchildren.md` | True/false grandparents, father/grandfather precedence, eligible descendant degrees, and depth interactions. | Both |
| `12-sibling-inheritance.md` | Full, consanguine and uterine sibling conditions, Kalalah cases, exclusions and interactions with descendants and grandparents. | Both |

These modules are not interchangeable. Until their additional conditions are
documented and implemented, cases depending on those conditions must remain
blocked.

### Additional rule-specific modules

The core modules above do not approve every calculation path:

| Rule | Additional research required |
|---|---|
| `FEC-AWL-01` / `FEC-RADD-01` | Module `10` (`Awl` and `Radd`). Radd also requires resolution of `ILF-TRM-007` and `RADD-SPOUSE-TIERS-01`. |
| `FEC-UMAR-01` / `FEC-MUSHT-01` | Module `13` (special cases, including Umariyyatayn and Al-Mushtarakah). |
| `FEC-TASHIH-01` | Module `15` (worked cases and Tashih). |
| Estate calculation safeguards | Module `14` for unresolved debts, Wasiyyah and estate-priority rules. |

Only rules actually needed by a case may be enabled. An unrelated approval must
not open a different rule path.

## 3. Foundational research follow-up

The following open research items should be resolved to improve source quality
and expand supported scope. They are not a blanket prerequisite for the
ordinary supported cases:
[`17-open-questions-and-verification.md`](../phase-1/17-open-questions-and-verification.md):

- `ALL-FOUNDATION-01`: formal review of Phase 1 documents `01`–`06`.
- `CLS-EDITIONS-01`: exact edition, volume, page and chapter references for
  the cited classical Hanafi works.
- `SECONDARY-CLASSICAL-01`: direct verification of secondary classical works
  before using them as proof.
- Relevant open questions, including `GRANDFATHER-SIBLINGS-01`,
  `QATL-DETAILS-01`, `DHAWU-ARHAM-01` and `RADD-SPOUSE-TIERS-01`, where those
  cases are in scope.

The historical audit in
[`18-foundational-research-audit.md`](../phase-1/18-foundational-research-audit.md)
records citation and condition issues that must be checked against the current
source documents. The expected remediation record,
[`19-remediation-report.md`](../phase-1/19-remediation-report.md), is currently
empty, so the repository does not establish that the audit findings have been
formally closed. Reviewers should verify corrections in the source documents
and record their disposition rather than relying on the historical audit
alone.

## 4. Review protocol for each rule

For each rule, the researcher should prepare the evidence and the qualified
Hanafi scholar should independently confirm or correct it:

1. State the precise Hanafi rule and whether the position is *mufta bihi*.
   Record material internal Hanafi disagreement; do not imply consensus where
   there is none.
2. Verify each cited Quranic reference, Hadith text/number/grading, and
   classical text directly. For print sources, record edition, publisher,
   volume, page and chapter. Do not copy a reference from another project
   document without checking it.
3. Write conditions as an explicit decision table, including counts, lineage
   degree, eligible capacity, relevant exclusions and near-miss cases.
4. Review the corresponding golden cases in
   [`golden-test-case-matrix.md`](golden-test-case-matrix.md). Confirm or
   correct each candidate fraction and add any missing case needed to cover a
   branch.
5. Specify which inputs must remain blocked or referred to a scholar. Ambiguity
   must stay on the blocked side; it must not be resolved by a UI default.
6. Record corrections in the source material and update the open-question log.
   A code test passing is not evidence of juristic correctness.

## 5. Optional rule review record template

For optional qualified Hanafi scholarly review, record the scope and decision
per rule. A review record does not change the engine's case-support boundaries
or automatically enable unsupported cases.

```text
Engine rule ID:
Related ILF rule IDs:
Required Phase 1 module(s):
Research document revision:

Exact conditions and exceptions reviewed:
Eligible capacities and exclusion assumptions:
Approved/required blocking conditions:
Primary source citations (edition, volume, page, chapter):
Hadith references and verified grading, if applicable:
Hanafi position and documented internal disagreement:
Reviewed golden test-case IDs:
Corrections or unresolved questions:

Research complete: YES / NO
Qualified Hanafi scholar decision: APPROVED / APPROVED WITH CORRECTIONS / NOT APPROVED
Review date:
Reviewer qualification/role:
Approval evidence location:
```

Do not set the decision to `APPROVED` on behalf of a reviewer. Keep any
unresolved condition explicitly listed and case-gated.

## 6. Support-scope maintenance

- Expand the supported scope only when the applicable Phase 1 conditions and
  source references are documented and the implementation has focused golden
  tests.
- Continue to consume Eligibility Engine results; do not duplicate
  impediments or Hijab in the Faraiz Engine.
- Keep unresolved cases blocked with exact research references and no shares.
- Preserve the Phase 1 evidence status; code and tests do not create external
  scholarly approval.
- Run focused tests, the complete suite, typecheck and production build when
  changing the supported scope.

## 7. External review status

No external scholar approval record is present in the repository, and the
application makes no claim of such approval. This absence does not block the
supported educational calculation scope. The UI must continue to show a
specific safeguard notice and no shares for genuinely unresolved or
unsupported cases.
