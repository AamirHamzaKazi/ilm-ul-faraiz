# Automated Test Suite (`tests/`)

Structured into five verification layers powered by **Vitest**:

1. `tests/unit/math/` — Exact `BigInt` `Rational` invariants, `gcd`/`lcm`, *Al-Nisab al-Arba'ah*, and minor-unit projection conservation.
2. `tests/unit/domain/` — Heir cardinality bounds, deceased-sex spousal toggles, and *Tarikah* pre-distribution ordering (*Rahn -> Funeral -> Human Debts -> Wasiyyah <= 1/3*).
3. `tests/unit/eligibility/` — *Mahrum* (*ka'l-ma'dum*) vs. *Mahjub* rules, Hanafi *mufta bihi* (grandfather blocking siblings), and *Asabah* degree conditions.
4. `tests/unit/faraiz/` — Exact candidate-calculation tests and public-engine
   tests for supported Fard, Asabah, Awl, Radd, Umariyyatayn,
   Al-Mushtarakah, and Tashih cases.
5. `tests/integration/` — Safeguard regressions ensuring genuinely unresolved
   or unsupported cases halt with `BLOCKED_SAFEGUARD` and no distributions.

Test fixtures verify software behavior, not external scholarly approval. Phase
1 verification labels remain unchanged; runtime support is determined by the
documented rule scope and case-specific safeguards, not by scholar sign-off.
