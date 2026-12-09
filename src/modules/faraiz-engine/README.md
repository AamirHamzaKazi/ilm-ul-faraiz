# Faraiz Calculation Engine

The public engine uses the existing exact candidate calculator for the
documented, supported scope:

- `candidate-calculator.ts` implements isolated candidate calculations using
  normalized BigInt `Rational` values and precomputed Eligibility Records. It
  does not recalculate eligibility or Hijab.
- `engine.ts` validates the input/report boundary, selects only rule paths the
  evidence supports, and blocks unsupported or unresolved cases without
  returning partial shares.
- `readiness.ts` records the provisional support scope, its Phase 1 sources,
  and case-specific limitations. External scholar approval is not a
  prerequisite for ordinary supported calculations.
- `evidence.ts` attaches source references and verification status to rule
  traces.

The engine calculates supported Fard, Asabah, Awl, non-spouse Radd,
Umariyyatayn, the documented Al-Mushtarakah pattern, and Tashih cases.
Source-verification labels remain attached to evidence and are not promoted to
`SCHOLARLY VERIFIED`. In particular, spouse-involved Radd remains blocked
because the Phase 1 example conflicts with its documented spouse-share rule.
Other unsupported claimant tiers, unresolved special cases, and unimplemented
heir degrees return a specific safeguard block and no distributions.

All share and amount arithmetic remains exact `BigInt` Rational arithmetic.
The public result trace contains engine rule IDs, Phase 1 rule IDs, and source
references. This educational output is not an external certification or a
fatwa. The module does not implement UI or currency-rounding policy.
