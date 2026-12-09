# Core Inheritance Terminology (Ilm-ul-Faraiz)

This document defines the 11 foundational technical terms of *Ilm-ul-Faraiz*, explicitly distinguishing doctrines shared across all four Sunni schools (*Jumhur* consensus) from Hanafi-specific rulings.

---

## ILF-TRM-001: Fard (فرض)

- **Reference ID:** `ILF-TRM-001`
- **Rule Title:** *Fard* (Fixed / Prescribed Share)
- **Detailed Explanation:**
  - **Linguistic Meaning:** An obligation, decree, or fixed portion.
  - **Technical Definition (Shared Sunni Jurisprudence):** A specific fractional share of the net estate (*Tarikah*) explicitly prescribed by the Quran, authentic Sunnah, or unanimous consensus (*Ijma'*) for a designated heir.
  - **The Six Prescribed Shares (*Al-Furud al-Muqaddarah* — Agreed Across All Four Sunni Schools):**
    1. **1/2** (*Nisf*)
    2. **1/4** (*Rub'*)
    3. **1/8** (*Thumn*)
    4. **2/3** (*Thuluthan*)
    5. **1/3** (*Thuluth*)
    6. **1/6** (*Sudus*)
  - **Hanafi Specification on the 7th Derived Share (*Thuluth al-Baqi* — 1/3 of the Remainder):** In Hanafi fiqh (adopted *fatwa* of Imam Abu Hanifah), `1/3 of the remainder` occurs **exclusively** for the mother in the two *Umariyyatayn* cases (because the true grandfather blocks siblings in the Hanafi *fatwa* and does not share via `1/3` of remainder as in Shafi'i/Maliki/Hanbali fiqh).
- **Quranic Reference:** Surah An-Nisa 4:7, 4:11, 4:12, 4:176.
- **Hadith Reference:** *Sahih al-Bukhari* 6735 & *Sahih Muslim* 1615a (*Sahih*).
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id*; al-Sajawandi, *Al-Sirajiyyah*; al-Haskafi, *Al-Durr al-Mukhtar* & Ala al-Din ibn Abidin, *Qurrat Uyun al-Akhyar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** A husband's `1/2` (when the wife leaves no descendants) or a mother's `1/6` (when the deceased leaves children) are *Furud*.
- **Mathematical Implications:** Every primary *Fard* is a rational fraction $f \in \{\frac{1}{2}, \frac{1}{4}, \frac{1}{8}, \frac{2}{3}, \frac{1}{3}, \frac{1}{6}\}$ whose denominator determines *Asl al-Mas'alah*.
- **Related Inheritance Rules:** `ILF-TRM-002`, `ILF-QUR-002`, `ILF-QUR-003`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-002: Ashab-ul-Furood (أصحاب الفروض)

- **Reference ID:** `ILF-TRM-002`
- **Rule Title:** *Ashab-ul-Furood* (Fixed-Share / Quranic Sharers)
- **Detailed Explanation:**
  - **Definition:** The first tier of heirs entitled to fixed fractional shares (*Furud*) from the net estate prior to residuary distribution.
  - **The 12 Standard Sharers (Agreed Across All Four Sunni Schools):**
    - **4 Males:** Husband (*Zawj*), Father (*Ab*), True Grandfather (*Jadd Sahih*), Uterine Brother (*Akh li-Umm*).
    - **8 Females:** Wife (*Zawjah*), Daughter (*Bint*), Son's Daughter (*Bint al-Ibn*, how low soever), Mother (*Umm*), True Grandmother (*Jaddah Sahihah*), Full Sister (*Ukht Shaqiqah*), Consanguine Sister (*Ukht li-Ab*), Uterine Sister (*Ukht li-Umm*).
  - **Hanafi Specifics Within This Tier:** Differ from some other schools on *when* certain sharers inherit or are blocked (e.g., true grandfather blocking all siblings; multiple true grandmothers at equal proximity sharing `1/6`, unlike Hanbali limits; exclusion of spouses from *Radd* when blood heirs exist).
- **Quranic Reference:** Surah An-Nisa 4:11, 4:12, 4:176.
- **Hadith Reference:** *Sahih al-Bukhari* 6735 & *Sahih Muslim* 1615a (*Sahih*); *Jami' at-Tirmidhi* 2101 (*Sahih* Darussalam / *Hasan* al-Tirmidhi).
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id*; al-Sajawandi, *Al-Sirajiyyah*; al-Haskafi, *Al-Durr al-Mukhtar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** In an estate with a wife, mother, and son, the wife and mother are *Ashab-ul-Furood* (`1/8` and `1/6` respectively), while the son is *Asabah*.
- **Mathematical Implications:** Distributed first; their shares $\sum F_i$ determine whether the estate has a residue ($\sum F_i < 1$), is exact ($\sum F_i = 1$), or requires *'Awl* ($\sum F_i > 1$).
- **Related Inheritance Rules:** `ILF-TRM-001`, `ILF-CLS-002`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-003: Asabah (عصبة)

- **Reference ID:** `ILF-TRM-003`
- **Rule Title:** *Asabah* (Agnatic Residuaries)
- **Detailed Explanation:**
  - **Linguistic Meaning:** Kin who surround and support a person (agnatic relatives).
  - **Technical Definition (Shared Sunni Structure with Hanafi Rules):** Heirs who take whatever **remains** of the estate after *Ashab-ul-Furood* receive their fixed shares (and take the entire estate if no *Ashab-ul-Furood* exist).
  - **Categories of *Asabah* by Blood (*Asabah Nasabiyyah*):**
    1. *Asabah bi-nafsihi* (Residuary in own right): Male agnates connected solely through males.
    2. *Asabah bi-ghayrihi* (Residuary through another): Daughters, son's daughters, full sisters, and consanguine sisters when paired with their qualifying male counterparts (`2:1`).
    3. *Asabah ma'a al-ghayr* (Residuary with another): Full sisters (or consanguine sisters if no full sister exists) coexisting with daughters or son's daughters (and no son, son's son how low soever, father, true grandfather, or brother of equal rank).
  - **Historical Category (*Asabah Sababiyyah*):** *Mawla al-'Ataqah* (emancipator) and his male *Asabah* (Tiers 3 & 4 in the classical Hanafi 10-tier hierarchy; inapplicable today).
- **Quranic Reference:** Surah An-Nisa 4:11 (*"for the male, what is equal to the share of two females"*), 4:176.
- **Hadith Reference:** *Sahih al-Bukhari* 6735 & *Sahih Muslim* 1615a (*Sahih*); *Sahih al-Bukhari* 6736, 6741, 6742 (*Sahih*).
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id* (*Bab Aqrab al-'Asabat*); al-Sajawandi, *Al-Sirajiyyah* (*Bab al-'Asabat*); al-Haskafi, *Al-Durr al-Mukhtar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** Deceased leaves a mother (`1/6`) and a son (`Asabah`). The son takes the remaining `5/6`.
- **Mathematical Implications:** Receives $R = \max(0, 1 - \sum F_i)$. If $R = 0$ (e.g., *Al-Mushtarakah* in Hanafi fiqh, or *'Awl* cases), the collateral *Asabah* receives `0` (whereas a son/descendant always prevents fixed shares from exhausting the estate).
- **Related Inheritance Rules:** `ILF-HAD-002`, `ILF-CLS-003`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-004: Hijab (حجب)

- **Reference ID:** `ILF-TRM-004`
- **Rule Title:** *Hijab* (Exclusion / Reduction of Inheritance)
- **Detailed Explanation:**
  - **Linguistic Meaning:** Veiling, screening, or blocking.
  - **Technical Definition (Shared Sunni Structure):** The legal prevention of a living, otherwise eligible relative from receiving all or part of their inheritance due to the presence of another heir.
  - **Two Types:**
    1. ***Hijab al-Hirman* (Total Exclusion):** A relative is completely blocked from inheriting anything (e.g., father blocks siblings; son blocks son's son; in Hanafi *fatwa*, true grandfather blocks all siblings).
    2. ***Hijab al-Nuqsan* (Partial Exclusion / Reduction):** An heir's fixed share is reduced from a higher fraction to a lower fraction due to another heir (e.g., child reduces husband from `1/2` to `1/4` and wife from `1/4` to `1/8`; two or more siblings reduce mother from `1/3` to `1/6`).
  - **Distinction Between *Mahrum* (Barred) and *Mahjub* (Excluded):**
    - A claimant barred by an impediment (*qatl* or *ikhtilaf al-din*) is ***mahrum*** and, in Hanafi fiqh, is treated as non-existent (*ka'l-ma'dum*), neither inheriting nor blocking/reducing others.
    - By contrast, a claimant excluded by ***Hijab al-Hirman*** (*mahjub*) can still cause *Hijab al-Nuqsan* to others—for example, two siblings totally blocked by the father still reduce the mother from `1/3` to `1/6` (a ruling agreed across all four Sunni schools, differing from Ibn Abbas's minority view).
- **Quranic Reference:** Surah An-Nisa 4:11 (siblings reducing mother), 4:12 (child reducing spouse).
- **Hadith Reference:** *Sahih al-Bukhari* 6735 & *Sahih Muslim* 1615a (*Sahih*).
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id*; al-Sajawandi, *Al-Sirajiyyah* (*Bab al-Hijb*); al-Haskafi, *Al-Durr al-Mukhtar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** Deceased leaves a father, a mother, and two full brothers. The father completely excludes (*Hijab al-Hirman*) the two brothers, yet those two brothers still reduce (*Hijab al-Nuqsan*) the mother from `1/3` to `1/6`.
- **Mathematical Implications:** *Hijab al-Hirman* sets an heir's share to `0` before *Asl al-Mas'alah*; *Hijab al-Nuqsan* selects the lower fractional branch for an heir.
- **Related Inheritance Rules:** `ILF-TRM-005`, `ILF-QUR-002`, `ILF-QUR-003`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-005: Mahjub (محجوب)

- **Reference ID:** `ILF-TRM-005`
- **Rule Title:** *Mahjub* (Excluded / Blocked Heir)
- **Detailed Explanation:** An heir who possesses a valid cause of inheritance (*sabab*) and has no personal impediment (*mani'*), but is prevented from inheriting (totally—*mahjub hirman*—or partially—*mahjub nuqsan*) because of the presence of another heir under the rules of *Hijab*.
- **Quranic Reference:** Surah An-Nisa 4:11–12, 4:176.
- **Hadith Reference:** *Sahih al-Bukhari* 6735 & *Sahih Muslim* 1615a (*Sahih*).
- **Classical Hanafi Reference:** Al-Sajawandi, *Al-Sirajiyyah* (*Bab al-Hijb*); Ala al-Din ibn Abidin, *Qurrat Uyun al-Akhyar li-Takmilat Radd al-Muhtar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** A paternal grandfather (*jadd sahih*) is *mahjub* (totally excluded) when the father is alive.
- **Mathematical Implications:** A totally *mahjub* heir receives `0` shares, though blocked siblings still reduce the mother from `1/3` to `1/6`.
- **Related Inheritance Rules:** `ILF-TRM-004`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-006: Awl (عول)

- **Reference ID:** `ILF-TRM-006`
- **Rule Title:** *'Awl* (Proportional Reduction via Denominator Increase)
- **Detailed Explanation:**
  - **Linguistic Meaning:** Increase, elevation, or inclination.
  - **Technical Definition (Shared Across All Four Sunni Schools):** When the sum of the fixed shares (*Furud*) of *Ashab-ul-Furood* exceeds the whole estate ($\sum F_i > 1$), the common denominator (*Asl al-Mas'alah*) is increased to equal the sum of the numerators (*Siham*), thereby reducing every sharer's effective share proportionally without excluding any Quranic heir.
  - **The Three *'Awl* Bases (Agreed Across All Four Sunni Schools):**
    - **6** can increase (*ya'ulu*) to **7, 8, 9, or 10**.
    - **12** can increase to **13, 15, or 17**.
    - **24** can increase to **27** (the famous *Al-Minbariyyah* case).
    - Bases **2, 3, 4, and 8** never undergo *'Awl*.
- **Quranic Reference:** Derived from applying all obligatory Quranic shares in Surah An-Nisa 4:11–12 without dropping any heir.
- **Hadith Reference:** Historical *Ijma'* of the Companions under Caliph Umar ibn al-Khattab (advised by Ali ibn Abi Talib / Zayd ibn Thabit). *(Note: Ibn Abbas dissented, preferring to reduce specific heirs rather than apply `'Awl`, whereas all four Sunni schools adopt `'Awl`.)*
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id* (*Bab Hisab al-Fara'id*); al-Sajawandi, *Al-Sirajiyyah* (*Bab al-'Awl*); al-Haskafi, *Al-Durr al-Mukhtar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** Husband (`1/2` = 3/6) + Two Full Sisters (`2/3` = 4/6). Sum = `7/6`. Base `6` increases via *'Awl* to `7`: Husband gets `3/7`, Two Sisters get `4/7` (`2/7` each).
- **Mathematical Implications:** Each sharer's effective fraction becomes $\frac{s_i}{\sum s_j}$ where $\sum s_j > \text{Asl}$.
- **Related Inheritance Rules:** `ILF-TRM-007`, `ILF-TRM-009`, `ILF-TRM-010`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-007: Radd (رد)

- **Reference ID:** `ILF-TRM-007`
- **Rule Title:** *Radd* (Return of Surplus to Blood-Related Fixed Sharers)
- **Detailed Explanation:**
  - **Linguistic Meaning:** Returning or sending back.
  - **Hanafi Technical Definition:** When the sum of fixed shares is less than the whole estate ($\sum F_i < 1$) and there is **no *Asabah*** (neither *Asabah Nasabiyyah* nor *Asabah Sababiyyah*) to absorb the residue, the surplus is returned proportionally to the blood-related *Ashab-ul-Furood* according to their original shares (Tier 5 of the 10-tier Hanafi order, preceding *Dhawu al-Arham*).
  - **Crucial Hanafi Rule (Exclusion of Spouses from *Radd*):** Under Hanafi fiqh (following Ali ibn Abi Talib and Abdullah ibn Mas'ud, and shared with Hanbalis), **the husband and wife do NOT receive *Radd*** when blood-related sharers, *Asabah*, or *Dhawu al-Arham* exist, because *Radd* rests on blood kinship (*rahm*), whereas marriage is a contractual tie (*sabab*) dissolved at death. Thus, the spouse takes only their fixed share (`1/2`, `1/4`, or `1/8`), and the entire remainder is divided proportionally among the remaining blood-related *Ashab-ul-Furood*.
  - **Sole Surviving Spouse Exception (Later Hanafi *Fatwa* — Nuance Flagged):** When a spouse is the sole surviving claimant with no blood sharers, *Asabah*, or *Dhawu al-Arham*, classical texts routed the surplus to *Bayt al-Mal*, whereas later Hanafi jurists (*muta'akhkhirun*, recorded in *Qurrat Uyun al-Akhyar* / *Radd al-Muhtar* commentaries) issued *fatwa* allowing *Radd* to the surviving spouse due to the corruption/non-existence of a properly administered *Bayt al-Mal*. *(Note: The exact priority between later Hanafi `Radd` to a sole spouse and Tiers 7–9 [`Mawla al-Muwalah`, `Muqarr Lahu`, `Universal Legatee`] requires primary Arabic text verification — see `17-open-questions-and-verification.md`.)*
- **Quranic Reference:** Surah Al-Anfal 8:75 (*"those of blood relationship are more entitled..."*).
- **Hadith Reference:** *Sunan Abi Dawud* 2899–2901 (*Hasan Sahih*), *Jami' at-Tirmidhi* 2103 (*Hasan Sahih*/*Sahih*) (priority of blood kin over *Bayt al-Mal*).
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id* (*Bab al-Radd*); al-Sajawandi, *Al-Sirajiyyah* (*Bab al-Radd*); al-Haskafi, *Al-Durr al-Mukhtar* & Ala al-Din ibn Abidin, *Qurrat Uyun al-Akhyar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** Wife (`1/4`) + One Daughter (`1/2`). No *Asabah*. Wife takes `1/4` (no *Radd* to her). Remaining `3/4` goes entirely to the Daughter (`1/2` fixed + `1/4` *Radd*).
- **Mathematical Implications:** Spousal share $F_{\text{spouse}}$ is fixed; remaining $(1 - F_{\text{spouse}})$ is distributed among non-spouse sharers $j$ in ratio $\frac{s_j}{\sum_{k \neq \text{spouse}} s_k}$.
- **Related Inheritance Rules:** `ILF-TRM-006`, `ILF-CLS-002`, `ILF-CLS-005`.
- **Verification Status:** `PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)` *(Core `Radd` excluding spouses verified; sole-spouse `Radd` vs. Tiers 7–9 precedence pending primary Arabic inspection.)*

---

## ILF-TRM-008: Tashih (تصحيح)

- **Reference ID:** `ILF-TRM-008`
- **Rule Title:** *Tashih* (Arithmetic Correction / Integer Normalization)
- **Detailed Explanation:**
  - **Definition:** The arithmetic process of multiplying the base of the problem (*Asl al-Mas'alah*, or its *'Awl* value) by the smallest integer multiplier (*Juz' al-Sahm*) so that every group of heirs receives a **whole integer number of shares** (*Siham*) without fractions or remainders.
  - **Standard Sunni Arithmetic Method (*Al-Nisab al-Arba'ah* — Four Ratios, shared across all four Sunni schools):** Comparing each group's share count ($s_g$) against its headcount ($h_g$):
    1. *Mumathalah* (Equality: $s_g = h_g$) or *Mudakhalah* where $h_g \mid s_g$: no multiplier needed.
    2. *Muwafaqah* (Common factor $d = \gcd(s_g, h_g) > 1$): reduced headcount is $h_g / d$.
    3. *Mubayanah* (Coprime: $\gcd(s_g, h_g) = 1$): reduced headcount is $h_g$.
    4. *Juz' al-Sahm* = $\text{LCM}$ of the reduced headcounts across all broken groups (found recursively via the same four ratios).
- **Quranic Reference:** N/A (mathematical implementation of Quranic fractions).
- **Hadith Reference:** N/A.
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id* (*Bab Hisab al-Fara'id*); al-Sajawandi, *Al-Sirajiyyah* (*Bab al-Tashih*) (exact print edition/page citations pending).
- **Practical Example:** Wife (`1/8` = 1) + 3 Sons (`7/8` = 7). `7` does not divide evenly among `3` sons ($\gcd(7,3) = 1$). Multiply *Asl* (`8`) by `3` $\rightarrow$ *Mas'alah Musahhahah* = `24`: Wife gets `3`, each Son gets `7` (total `21`).
- **Mathematical Implications:** Guarantees exact integer arithmetic ($S_i \in \mathbb{Z}^+$) prior to monetary division, eliminating floating-point rounding drift.
- **Related Inheritance Rules:** `ILF-TRM-009`, `ILF-TRM-010`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-009: Mas'alah / Asl al-Mas'alah (مسألة / أصل المسألة)

- **Reference ID:** `ILF-TRM-009`
- **Rule Title:** *Mas'alah* and *Asl al-Mas'alah* (Inheritance Case & Base Denominator)
- **Detailed Explanation:**
  - ***Mas'alah*:** A specific inheritance case defined by the set of surviving claimants and their relationships to the deceased.
  - ***Asl al-Mas'alah* (Base / Root of the Problem):** The smallest positive integer (lowest common denominator of the active fixed shares) from which each fixed share can be extracted as a whole integer.
  - **The Seven Standard Bases (*Al-Usul al-Sab'ah* — Agreed Across All Four Sunni Schools):** `2, 3, 4, 6, 8, 12, 24`. (If no fixed sharers exist and only *Asabah* inherit, *Asl al-Mas'alah* is simply the sum of head-weights—2 per male, 1 per female.)
- **Quranic Reference:** Derived from the denominators of Surah An-Nisa 4:11–12 (`2, 3, 4, 6, 8`).
- **Hadith Reference:** N/A.
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id* (*Bab Hisab al-Fara'id*); al-Sajawandi, *Al-Sirajiyyah* (*Bab al-Makharij*) (exact print edition/page citations pending).
- **Practical Example:** Wife (`1/8`) + Mother (`1/6`) + Son (`Asabah`). $\text{LCM}(8, 6) = 24$, so *Asl al-Mas'alah* = `24`.
- **Mathematical Implications:** $\text{Asl} = \text{LCM}(\{d_i\})$ over active *Ashab-ul-Furood* denominators $d_i$.
- **Related Inheritance Rules:** `ILF-TRM-006`, `ILF-TRM-008`, `ILF-TRM-010`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-010: Sahm (سهم — ج: سهام)

- **Reference ID:** `ILF-TRM-010`
- **Rule Title:** *Sahm* (Unit Share / Numerator Portion)
- **Detailed Explanation:** The integer number of parts allocated to an heir or group of heirs out of *Asl al-Mas'alah* (or out of the *'Awl* / *Musahhahah* total). An heir's monetary entitlement is $\text{Estate}_{\text{net}} \times \frac{\text{Sahm}_i}{\text{Total Base}}$.
- **Quranic Reference:** Derived from *nasib* (portion) in Surah An-Nisa 4:7.
- **Hadith Reference:** N/A.
- **Classical Hanafi Reference:** Al-Quduri, *Al-Mukhtasar al-Quduri*, *Kitab al-Fara'id*; al-Sajawandi, *Al-Sirajiyyah*; Ala al-Din ibn Abidin, *Qurrat Uyun al-Akhyar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** In a `24`-part *Mas'alah*, a wife with `1/8` has `3` *siham* (plural of *sahm*), and a mother with `1/6` has `4` *siham*.
- **Mathematical Implications:** Sum of all *siham* equals the final denominator (*Asl*, *'Awl*, or *Tashih*).
- **Related Inheritance Rules:** `ILF-TRM-008`, `ILF-TRM-009`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`

---

## ILF-TRM-011: Tarikah (تركة)

- **Reference ID:** `ILF-TRM-011`
- **Rule Title:** *Tarikah* (The Deceased's Estate and Pre-Distribution Order)
- **Detailed Explanation:**
  - **Hanafi Definition of *Tarikah*:** Property (*mal* — movable/immovable goods, cash, receivables) and property-linked financial rights (*huquq muta'allaqah bil-mal*, e.g., right of passage/water, *khiyar al-'ayb*) left behind by the deceased **free of third-party real claims attached to specific assets** (*khalisan 'an ta'alluq haqq al-ghayr bi-'aynihi*).
    - **Hanafi-Specific Exclusions (Contrary to Majority Schools):** Under classical Hanafi fiqh, **usufructs (*manafi'*) and lease contracts (*ijarah*) terminate at death and are NOT heritable *tarikah***, nor are purely personal options/rights (*huquq mujarradah*, such as *khiyar al-shart* or *shuf'ah*).
  - **Strict Pre-Distribution Order in Hanafi Fiqh (*Al-Sirajiyyah* & *Al-Durr al-Mukhtar* / *Qurrat Uyun al-Akhyar*):**
    1. **Rights Attached to Specific Assets (*Huquq Muta'allaqah bi-'Ayn al-Tarikah*):** Secured claims attached to a specific asset during life—such as a pledged item (*rahn*) or sold property retained by the seller for unpaid price—are settled **first** out of that asset, **even before funeral expenses**, because that encumbered asset does not enter the free *tarikah* until redeemed.
    2. **Moderate Funeral & Burial Expenses (*Tajhiz wa Takfin*):** Covered from the unencumbered estate without extravagance or stinginess (*bi-la tabdhir wa la taqtir*).
    3. **Unsecured Human Debts (*Duyun al-'Ibad*):** All verified debts owed to people (including unpaid *mahr* / dower owed to a wife).
       - **Hanafi-Specific Rule on *Huquq Allah*:** Unlike the Shafi'i, Maliki, and Hanbali schools, Hanafi fiqh holds that **debts of Allah (*huquq Allah*) such as unpaid Zakah, Hajj, or kaffarat lapse at death** (because worship requires personal *niyyah*) and are **NOT** forcibly deducted from the estate unless the deceased made a *wasiyyah* for them—in which case they are executed from the `1/3` *wasiyyah* pool alongside other bequests.
    4. **Valid Bequests (*Wasiyyah*):** Executed up to **1/3** of what remains after Steps 1–3 (for non-heirs, unless adult sane heirs consent post-mortem).
    5. **Distribution Among Heirs (*Irth*):** Remaining net *Tarikah* is distributed per *Ilm-ul-Fara'id*.
- **Quranic Reference:** Surah An-Nisa 4:7 (*"ma taraka al-walidani..."*), 4:11–12 (*"min ba'di wasiyyatin yusi biha aw dayn"*).
- **Hadith Reference:** *Jami' at-Tirmidhi* **2122** (*Hasan*, Darussalam); *Jami' at-Tirmidhi* **2094** & *Sunan Ibn Majah* **2715** (*Da'if*, Darussalam; core rule established by *Ijma'*).
- **Classical Hanafi Reference:** Al-Sajawandi, *Al-Sirajiyyah* (Opening section on *Tarikah* & the four duties); al-Haskafi, *Al-Durr al-Mukhtar* & Ala al-Din ibn Abidin, *Qurrat Uyun al-Akhyar li-Takmilat Radd al-Muhtar*, *Kitab al-Fara'id* (exact print edition/page citations pending).
- **Practical Example:** Gross estate = \$100,000 (including a car worth \$20,000 pledged as *rahn* for a \$15,000 loan); funeral = \$2,000; unsecured debts = \$18,000. First, \$15,000 pays the *rahn* creditor out of the car, leaving \$85,000 unencumbered; second, \$2,000 pays funeral expenses (\$83,000 left); third, \$18,000 pays unsecured debts (\$65,000 left). A valid *wasiyyah* is capped at `1/3` of \$65,000 (\$21,666.67). If \$15,000 is bequeathed, \$50,000 remains as net distributable *Tarikah*.
- **Mathematical Implications:** Establishes the exact ordered pre-distribution subtraction pipeline (`Secured Asset Rights -> Funeral -> Human Debts -> min(Wasiyyah, 1/3 Remainder) -> Heirs`).
- **Related Inheritance Rules:** `ILF-HAD-005`, `ILF-HAD-011`, `ILF-CLS-001`.
- **Verification Status:** `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)`
