# Estate Management Module (`src/modules/estate-management/`)

Deterministic Hanafi *Tarikah* pre-distribution module (`ILF-TRM-011`, `ILF-HAD-005`, `ILF-HAD-011`, `ILF-QUR-002`, `ILF-QUR-003`, `ILF-CLS-006`) using exact `BigInt` `Rational` arithmetic (`@/lib/math`) exclusively.

## Hanafi Pre-Distribution Sequence

0. **Ownership & Heritability Exclusions (`ILF-TRM-011`):** Excludes non-heritable usufructs/leases (*manafi'*/*ijarah*) and co-owners' shares in jointly owned assets (explicit `deceasedOwnershipShare` required; never assumed).
1. **Asset-Attached Real Rights (*Rahn* — `ILF-TRM-011`):** Settled **first** out of each specific encumbered asset ahead of funeral expenses. Deficiency claims beyond an asset's deceased-owned value or competing liens exceeding an asset's value are capped at that asset and flagged for scholarly review.
2. **Moderate Funeral & Burial Expenses (*Tajhiz wa Takfin* — `ILF-TRM-011`):** Deducted from the unencumbered *Tarikah*, capped at available balance.
3. **Outstanding Human Debts (*Duyun al-'Ibad* — `ILF-TRM-011`, `ILF-HAD-011`):** Includes loans and unpaid *mahr* (dower). Unbequeathed *huquq Allah* (Zakah, Hajj, *kaffarat*) lapse at death in Hanafi fiqh (`0` deducted). Insolvent multi-creditor scenarios and *marad al-mawt* debt acknowledgments trigger explicit scholarly-review safeguards.
4. **Valid Bequests (*Wasiyyah* — `ILF-HAD-005`, `ILF-HAD-011`):** Enforces *la wasiyyata li-warith* and the `1/3` post-debt ceiling unless adult, sane heirs unanimously consent **post-mortem** (pre-death consent is rejected). Multi-legatee competition above `1/3`, partial/disputed heir consent, and Tier 9 universal bequests (`ILF-CLS-006` / `WAQF-UNIVERSAL-LEGATEE-01`) trigger explicit safeguard notices.
5. **Net Distributable *Tarikah*:** Exact conserved remainder passed onward to heirs.

- **Allowed imports:** `@/domain`, `@/lib/math`, `@/components/ui`, `@/lib/utils`
