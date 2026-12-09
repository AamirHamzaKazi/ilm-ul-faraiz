# Foundational Research Audit — Ilm-ul-Faraiz (Phase 1)

**Audit Scope:** All existing Markdown documents in `docs/phase-1/` prior to beginning modules `07`–`15`.  
**Files Audited:** 9 existing files found on disk (note: the audit request referenced "all eight existing Markdown files"; `docs/phase-1/` actually contains **9** files—`00` through `06`, `16`, and `17`—and all 9 were audited):
- [00-research-methodology.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/00-research-methodology.md)
- [01-ilm-ul-faraiz-fundamentals.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/01-ilm-ul-faraiz-fundamentals.md)
- [02-quranic-foundation.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/02-quranic-foundation.md)
- [03-hadith-foundation.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/03-hadith-foundation.md)
- [04-classical-hanafi-references.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/04-classical-hanafi-references.md)
- [05-inheritance-terminology.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/05-inheritance-terminology.md)
- [06-heir-classification.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/06-heir-classification.md)
- [16-research-bibliography.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/16-research-bibliography.md)
- [17-open-questions-and-verification.md](file:///c:/projects/ilm-ul-faraiz/docs/phase-1/17-open-questions-and-verification.md)

**Non-Mutation Policy:** Per audit rules, **none of the 9 existing files were modified during this audit**. Every proposed correction and justification is documented explicitly below for review and approval.

---

## 1. Executive Summary of Audit Findings

The foundational research establishes a solid structural framework, valid arithmetic examples, and strict adherence to non-code boundaries (`Phase 1`). However, independent verification against Quranic texts, Sunnah.com Hadith records, and classical Hanafi bibliography uncovered **serious textual, bibliographic, Hadith, and jurisprudential inaccuracies** that **must be corrected** before continuing to `07-ashab-ul-furood.md` through `15-complex-case-studies.md`:

| Severity | Count | Summary of Critical Issues |
| :--- | :---: | :--- |
| **Critical** | 5 | (1) Corrupted Arabic text in Surah An-Nisa 4:11 (`02` L41); (2) Non-existent `Al-Hidayah, Kitab al-Fara'id` cited across 7 files; (3) Wrong Hadith number `Tirmidhi 3795` instead of `3790` (`03` L189, `16` L47); (4) False claim that Abu Yusuf & Muhammad al-Shaybani agreed with Abu Hanifah on grandfather vs. siblings (`02` L134); (5) Misattribution of `Takmilat Radd al-Muhtar` (*Qurrat Uyun al-Akhyar* by Ala al-Din ibn Abidin) to Muhammad Amin ibn Abidin (`04`, `01`–`06`, `16`). |
| **Major** | 8 | (6) Mixed Uthmani/Imla'i Quranic scripts & missing diacritic in 4:12 (`02`); (7) Unannotated `"more than two"` in 4:12 Sahih International quote contradicting the 2+ uterine sibling rule; (8) Misattribution of `Bukhari 6741` as Ibn Mas'ud's ruling (`02` L139); (9) Conflated Arabic quotation in `ILF-HAD-004` (`03` L74) & missing/inaccurate Hadith authenticity gradings (`03`, including *Da'if* narrations labeled under `"primary authentic Hadiths"`); (10) False attribution of *Ahl al-Qarabah* to Ali & Ibn Mas'ud (`01` L63); (11) Omission of *Asabah Sababiyyah* (*Mawla al-'Ataqah*) and *Radd* placement from the 10-tier *Sirajiyyah* hierarchy (`06`); (12) Incomplete *Tarikah* encumbrance order (`rahn` priority and Hanafi lapse of *huquq Allah*/*zakat* omitted) and non-Hanafi *Tarikah* definition (`05` L209–215); (13) Inaccurate conditions on *Asabah bi-ghayrihi* for Son's Daughter and *Asabah ma'a al-ghayr* for Consanguine Sister (`06` L92, L96). |
| **Moderate** | 6 | (14) Mischaracterizing general Sunni doctrines (6 *Furud*, 12 *Ashab-ul-Furood*, 7 *Usul*, *'Awl* targets, *Al-Nisab al-Arba'ah*) as if Hanafi-specific (`05`, `01`, `06`); (15) Misclassifying *Al-Mukhtasar al-Quduri* among "the four *mutun*" and claiming Quduri explicitly names *Al-Mushtarakah* (`04` L10, L13; `02` L108); (16) Premature `SOURCE-BACKED` verification tags on entries containing unverified/erroneous citations; (17) Cross-document Hadith omissions (`Tirmidhi 2122/2094`, `Ibn Majah 2715`, `Bukhari 6736/6741` cited in `02`/`05` but absent in `03`); (18) Unverified secondary works (*Ahkam al-Quran*, *Al-Mabsut*, *Bada'i al-Sana'i*) cited without noting lack of direct chapter/page inspection; (19) Tension between `05` L139 and `06` L135 on *Radd* to sole spouse vs. subsidiary classes. |

---

## 2. Detailed Findings by Audit Area (1–10)

### Audit Area 1: Quranic Arabic Text Against Authoritative Quranic Sources
1. **CRITICAL ERROR — Textual Corruption in Surah An-Nisa 4:11 (`02-quranic-foundation.md` L41):**
   - **Recorded in `02` L41:** `فَإِن كَانَ لَهُۥٓ إِخْوَةٌ فَلِأُمِّهِ ٱلسُّدُسُ ۚ مِمَّا تَرَكَۢ بَعْدِ وَصِيَّةٍ يُوصِى بِهَآ أَوْ دَيْنٍ`
   - **Authoritative Text:** **`فَإِن كَانَ لَهُۥٓ إِخْوَةٌ فَلِأُمِّهِ ٱلسُّدُسُ ۚ مِنۢ بَعْدِ وَصِيَّةٍ يُوصِى بِهَآ أَوْ دَيْنٍ`**
   - **Defect:** The words `مِنۢ بَعْدِ` were corrupted into `مِمَّا تَرَكَۢ بَعْدِ` (erroneously inserting `مِمَّا تَرَكَ` and dropping `مِنۢ`).
2. **Script Inconsistency & Missing Diacritics (`02` L14, L41, L83, L123 vs. `00` L17):**
   - `00-research-methodology.md` L17 mandates **Original Arabic text (Uthmani script)**.
   - `02` L14 (4:7) uses plain Imla'i script (`الْوَالِدَانِ`, `الْأَقْرَبُونَ`, `مَّفْرُوضًا`), rather than Uthmani (`ٱلْوَٰلِدَانِ`, `ٱلْأَقْرَبُونَ`).
   - `02` L83 (4:12) mixes Imla'i and Uthmani (`أَزْوَاجُكُمْ`, `إِن لَّمْ`, `وَلَهُ أَخٌ` without Uthmani `ٱ` / `أَزْوَٰجُكُمْ` / `وَلَهُۥٓ أَخٌ`) and drops the *sukun* on `تَرَكْتُم ۚ` (should be `تَرَكْتُمْ ۚ`).
   - `02` L41 (4:11) writes `ءَابَاؤُكُمْ` without maddah/dagger alif (`ءَابَآؤُكُمْ` / `ءَابَآؤُكُمْ`) and mixes Uthmani markers (`ٱلسُّدُسُ`) without tanwin-iqlab/madd markers present in 4:176 (`ۭ`).

### Audit Area 2: Quranic Translations and Their Accuracy
1. **Minor Drift from Official Sahih International Text (`02` L43, L125):**
   - **4:11 (`02` L43):** Writes `"And if he has brothers [or sisters]"` whereas Quran.com's Sahih International text reads `"And if he had brothers [and/or sisters]"`.
   - **4:176 (`02` L125):** Writes `"And if there are brothers and sisters"` and `"Allah makes clear to you [the law] lest you go astray"` instead of Quran.com's Sahih International text: `"If there are both brothers and sisters..."` and `"Allah makes clear to you [His law], lest you go astray."`
2. **Unannotated Legal Ambiguity in Sahih International for 4:12 (`02` L85):**
   - `02` L85 faithfully quotes Sahih International: `"But if they are more than two, they share a third"` (rendering `فَإِن كَانُوا أَكْثَرَ مِن ذَٰلِكَ`).
   - **Audit Finding:** Because the English `"more than two"` literally implies 3+, leaving it unannotated directly contradicts `02` L98 (`"Two or more uterine siblings: 1/3"`). Classical tafsir and unanimous *ijma'* establish that `مِن ذَٰلِكَ` refers back to **"more than *that*"** (i.e., more than the *one* sibling just mentioned—meaning **two or more**). A clarifying bracket/footnote must accompany the translation.

### Audit Area 3 & 4: Hadith Collection Names, Numbering, Narration Contents, and Authenticity Gradings
1. **WRONG HADITH NUMBER — `Jami' at-Tirmidhi 3795` (`03` L189 `ILF-HAD-010`, `16` L47):**
   - Cited for *"The most knowledgeable of my Ummah regarding the rules of inheritance is Zayd ibn Thabit"*.
   - **Verified on Sunnah.com:** **Jami' at-Tirmidhi 3795** is a completely different narration from Abu Hurayrah (*"What an excellent man is Abu Bakr..."*) containing **no mention** of Zayd ibn Thabit or *Fara'id*. The correct Sunnah.com number (narrated by Anas ibn Malik) is **Jami' at-Tirmidhi 3790** (Book 49, Hadith 189). The parenthetical `"also indexed as 3848"` is unverified against a specific named edition and should be removed or explicitly cited by edition.
2. **MISATTRIBUTED HADITH — `Sahih al-Bukhari 6741` (`02` L139):**
   - Cited as `Sahih al-Bukhari 6741/6742 (sister taking residue with daughter and son's daughter, ruling of Ibn Mas'ud)`.
   - **Verified on Sunnah.com:** **Bukhari 6741** is **Mu'adh ibn Jabal's** ruling (`1/2` daughter, `1/2` sister — *no* son's daughter). Ibn Mas'ud's ruling (`1/2` daughter, `1/6` son's daughter, residue to sister) is **Bukhari 6736** and **6742**.
3. **CONFLATED ARABIC QUOTATION & MISSING GRADING — `ILF-HAD-004` (`03` L74):**
   - Line 74 prints `"The killer does not inherit (laysa lil-qatili mirath)."`
   - **Verified on Sunnah.com:** *Tirmidhi 2109*, *Ibn Majah 2645*, and *Ibn Majah 2735* read **"الْقَاتِلُ لَا يَرِثُ"** (*al-qatilu la yarithu*), while *Ibn Majah 2646* reads **"لَيْسَ لِقَاتِلٍ مِيرَاثٌ"** (*laysa li-qatilin mirathun*, not *lil-qatili*).
   - Imam al-Tirmidhi explicitly graded **2109** as *"la yasihhu"* (*"not Sahih"*, due to Ishaq ibn Abi Farwah), while noting scholars act upon it; Darussalam grades **2109, 2645, 2735** as *Hasan* (via corroboration), and **2646** is graded *Sahih* by Abd al-Baqi / *Da'if* by Zubair Ali Zai.
4. **MISLEADING HEADER & OMISSION OF AUTHENTICITY GRADINGS (`03-hadith-foundation.md`):**
   - `03` L3 states it records **"primary authentic Hadiths"**, yet omits explicit gradings and includes narrations graded **Da'if** on Sunnah.com:
     - **Sunan Ibn Majah 2719** (`ILF-HAD-001`): Graded **Da'if** by Darussalam (Zubair Ali Zai) and Al-Albani. (`03` L20 obscures this with vague phrasing.)
     - **Sunan Abi Dawud 2894** (`ILF-HAD-007`): Graded **Da'if** by Al-Albani (whereas **Tirmidhi 2100 & 2101** are graded **Sahih** by Darussalam; **Ibn Majah 2725** is *Sahih* by Darussalam / *Da'if Isnaad* by Al-Albani).
     - **Jami' at-Tirmidhi 2092 & Sunan Ibn Majah 2720** (`ILF-HAD-006`): Graded **Da'if** by Darussalam (though Tirmidhi graded 2092 *Hasan Sahih*, and **Sunan Abi Dawud 2892** is graded **Hasan** by Al-Albani with Abu Dawud's note *"wa hadha huwa al-sawab"*).
     - **Sunan Abi Dawud 2870** (`ILF-HAD-005`): Chain contains Isma'il ibn Ayyash (graded *Hasan*/*Sahih* through corroboration; **Tirmidhi 2120** is *Hasan Sahih*, **Ibn Majah 2712** is *Hasan*, **Ibn Majah 2714** is *Sahih*).
     - **Jami' at-Tirmidhi 2094 & Sunan Ibn Majah 2715** (cited in `02` L67, `05` L217, `16` L43, L53): Graded **Da'if** by Darussalam (because of al-Harith al-A'war), while **Tirmidhi 2122** is graded **Hasan** by Darussalam.
   - **Verified Authentic (`Sahih` / `Hasan Sahih`) Hadiths confirmed:** *Bukhari* 2742, 2743, 6732, 6735, 6736, 6737, 6741, 6742, 6746, 6764; *Muslim* 1614, 1615a, 1628; *Abu Dawud* 2899, 2900, 2901 (*Hasan Sahih*); *Tirmidhi* 2100, 2101, 2103, 2120, 3790; *Ibn Majah* 154, 155, 2714, 2737, 2738.
   - **Missing Arabic Matns & Exact Quotes:** `03` provides English-only text or summaries (`ILF-HAD-006`, `ILF-HAD-010`) without full verified Arabic matns, and `03` lacks dedicated entries for Ali's debt-before-bequest Hadith (`Tirmidhi 2122`, `Ibn Majah 2715`) and `Bukhari 6736` despite citing them in `02` and `05`.

### Audit Area 5: Classical Hanafi References and Whether Cited Works Actually Support the Claims
1. **CRITICAL BIBLIOGRAPHIC ERROR — Non-Existent `Kitab al-Fara'id` in *Al-Hidayah* (`01`, `02`, `03`, `04`, `05`, `06`, `16`):**
   - Cited in over 20 rule blocks (`al-Marghinani, Al-Hidayah, Kitab al-Fara'id`).
   - **Verified Fact:** Burhan al-Din al-Marghinani's *Bidayat al-Mubtadi* and *Al-Hidayah fi Sharh Bidayat al-Mubtadi* **famously omit `Kitab al-Fara'id`**! Standard editions of *Al-Hidayah* conclude with *Kitab al-Wasaya* and *Kitab al-Khuntha*. Inheritance rulings in *Al-Hidayah* appear only within *Kitab al-Wasaya*, *Kitab al-Khuntha*, or incidentally elsewhere (while al-Marghinani composed a separate standalone work on *Fara'id*, *Kitab al-Fara'id* / *Fara'id al-Uthmani*, and later commentators/supplementers such as al-Hamili or *Mi'raj al-Dirayah* appended *Fara'id*). Likewise, Charles Hamilton's 1791 *Hedaya* did not include a *Kitab al-Fara'id*.
   - **Impact:** Every citation to `Al-Hidayah, Kitab al-Fara'id` is factually unsupported and must be replaced or corrected.
2. **CRITICAL AUTHORSHIP ERROR — *Radd al-Muhtar* vs. *Takmilat Radd al-Muhtar* (`Qurrat Uyun al-Akhyar`) (`01`, `02`, `03`, `04`, `05`, `06`, `16`):**
   - `04` L43–49 and rule entries across `01`–`06` cite `Ibn Abidin, Radd al-Muhtar, Kitab al-Fara'id` as written by Muhammad Amin ibn Abidin (d. 1252 AH / 1836 CE).
   - **Verified Fact:** Muhammad Amin ibn Abidin died during *Kitab al-Qada'* (*bab shata al-qada'*). Both *Kitab al-Wasaya* and *Kitab al-Fara'id* in the completed printed set were authored by his son, **Muhammad Ala al-Din Afandi ibn Abidin** (d. 1306 AH / 1889 CE), in ***Qurrat Uyun al-Akhyar li-Takmilat Radd al-Muhtar 'ala al-Durr al-Mukhtar*** (commenting on al-Haskafi's *Al-Durr al-Mukhtar*).
3. **Inaccuracies Regarding *Al-Mukhtasar al-Quduri* (`04` L10, L13; `02` L108):**
   - `04` L10 calls Quduri `"One of the four foundational mutun mu'tabarah"`. In Hanafi legal historiography, *al-Mutun al-Arba'ah* ("The Four Texts") conventionally designates *Al-Mukhtar* (al-Mawsili), *Kanz al-Daqa'iq* (al-Nasafi), *Al-Wiqayah* (Taj al-Shari'ah), and *Majma' al-Bahrayn* (Ibn al-Sa'ati), whereas *Al-Mukhtasar al-Quduri* (*"Al-Kitab"*) is an earlier foundational *matn* from which those later texts drew (though some later classifications count Quduri in a four-text list instead of *Majma'*).
   - `04` L13 and `02` L108 claim Quduri's *Kitab al-Fara'id* **`explicitly notes Al-Mushtarakah`**. Verification against Quduri's text on Shamela shows that Quduri *does* contain *Ashab-ul-Furood*, *Asabah*, *Hijab*, *Bab al-Radd*, *Bab Dhawi al-Arham* (10 groups), and *Bab Hisab al-Fara'id* (including *Usul*, *'Awl*, and *Tashih*), **but does NOT explicitly name *Al-Mushtarakah* / *Al-Himariyyah*** in its concise *matn* (even though his rules entail the Hanafi outcome, and commentaries like *al-Lubab* / *al-Jawharah* discuss the title).
4. **Unverified Secondary Citations (`02`, `16`):**
   - `Al-Jassas, Ahkam al-Quran` (`02` L26, `16` L74), `al-Sarakhsi, Al-Mabsut` (`01` L66, `02` L26, `16` L72), and `al-Kasani, Bada'i al-Sana'i` (`16` L73) were cited without direct primary-text verification of volume, chapter, or wording, and should be marked `UNVERIFIED` (citation pending) until directly inspected.

### Audit Area 6: Accuracy of Hanafi-Specific Jurisprudential Positions
1. **CRITICAL ERROR — Sahibayn (Abu Yusuf & Muhammad) on True Grandfather vs. Siblings (`02` L134):**
   - **Recorded in `02` L134:** *"Imam Abu Yusuf and Imam Muhammad al-Shaybani agreed with Imam Abu Hanifah on the fatwa position in the Hanafi school, though historical reports record Abu Yusuf and Muhammad initially considering sharing with siblings..."*
   - **Verified Hanafi Position:** This reverses the actual intra-school disagreement! **Imam Abu Yusuf and Imam Muhammad al-Shaybani explicitly differed from Imam Abu Hanifah** and held the view of **Zayd ibn Thabit** and the majority (that the true grandfather *shares* with full/consanguine siblings). It was **Imam Abu Hanifah** alone (following Abu Bakr al-Siddiq) who held that the true grandfather **completely blocks** all siblings—and **Imam Abu Hanifah's solitary position** is the adopted *mufta bihi* (fatwa position) of the Hanafi school!
2. **CRITICAL ERROR — Attribution of *Ahl al-Qarabah* to Ali & Ibn Mas'ud (`01` L63) & Misstating Muhammad's Method (`04` L25):**
   - **Recorded in `01` L63:** *"...notably adopting the positions of Ali ibn Abi Talib and Abdullah ibn Mas'ud on several key questions (such as Radd excluding spouses and the full inclusion of Dhawu al-Arham via proximity/qarabah)."*
   - **Verified Position:** While Ali and Ibn Mas'ud affirmed *Radd* (excluding spouses) and affirmed that *Dhawu al-Arham* inherit, classical *Fara'id* manuals attribute ***Ahl al-Tanzil*** (not *Ahl al-Qarabah*) to narrations from Ali and Ibn Mas'ud (adopted by Hanbalis and later Shafi'is), whereas ***Ahl al-Qarabah*** is the **Hanafi** system developed by Abu Hanifah, Abu Yusuf, and Muhammad al-Shaybani!
   - Also in `04` L25: Both Abu Yusuf and Muhammad al-Shaybani operate within *Ahl al-Qarabah* (the 4 *asnaf* by proximity), differing internally on whether distribution within equal-degree multi-branch cases considers only the living branches' genders (Abu Yusuf) or the qualities/genders of the intermediate roots starting from the first differing generation (Muhammad)—not rejecting *qarabah*.
3. **CRITICAL OMISSION — Pre-Distribution Order & Hanafi Definition of *Tarikah* (`05` L209–215):**
   - `05` L212 treats secured debts (*rahn*) as a parenthetical exception under item 1. In classical Hanafi *Fara'id* (*Al-Sirajiyyah*, *Takmilat Radd al-Muhtar*), **rights attached to specific assets (*huquq muta'allaqah bi-'ayn al-tarikah*, e.g., *rahn*) are settled FIRST—even before funeral expenses—because those encumbered assets do not become pure *tarikah* until redeemed**; only then do (2) moderate funeral expenses, (3) unsecured debts in *dhimmah*, (4) valid *wasiyyah* up to `1/3`, and (5) inheritance follow.
   - `05` L213 omits a **hallmark Hanafi ruling**: under Hanafi fiqh (unlike Shafi'i, Maliki, and Hanbali fiqh), **debts of Allah (*huquq Allah*) such as unpaid Zakah, Hajj, or kaffarat lapse upon death** and are **not** forcibly deducted from the *tarikah* unless the deceased made a *wasiyyah* for them (in which case they come out of the `1/3` *wasiyyah* pool alongside other bequests).
   - `05` L209 states *tarikah* includes `"rights that transfer upon death"` without explaining the **Hanafi-specific distinction** that **usufructs (*manafi'*) and leases (*ijarah*) terminate at death and are NOT heritable *tarikah*** under classical Hanafi fiqh (nor pure personal options like *khiyar al-shart* / *shuf'ah*), unlike the majority of Sunni schools.
4. **Incomplete Conditions for `Asabah bi-ghayrihi` and `Asabah ma'a al-ghayr` (`06` L92, L96):**
   - `06` L92 writes: *"Son's Daughter(s) with Son's Son(s) of equal degree (or lower degree if she needs him to inherit)."* This leaves out that: (a) with an **equal** Son's Son she becomes *Asabah* **unconditionally** (even if she would otherwise have a fixed share); (b) with a **higher** Son's Son she is **totally blocked**; and (c) with a **lower** Son's Son she becomes *Asabah* **only if she lacks a fixed share** (*idha lam takun sahibat fard*, i.e., when `2/3` is already consumed by 2+ daughters or 2+ higher son's daughters).
   - `06` L96 omits two crucial conditions for **Consanguine Sisters** becoming *Asabah ma'a al-ghayr*: there must be **no full sister** (since a full sister acting as *Asabah ma'a al-ghayr* acquires the blocking power of a full brother and **completely blocks** consanguine sisters and all lower agnates!), and no **son's son how low soever** (line 96 only wrote `"no son, son's son..."` but omitted `"how low soever"` while also omitting full sister blocking consanguine sister).

### Audit Area 7: Correctness of Inheritance Terminology (`05-inheritance-terminology.md`)
1. **Mostly Accurate Technical Core:** Definitions of *Fard*, *Ashab-ul-Furood*, *Asabah*, *Hijab*, *Mahjub*, *Awl*, *Radd*, *Tashih*, *Asl al-Mas'alah*, and *Sahm* are mathematically and terminologically sound.
2. **Terminological Refinements Needed:**
   - **7th Derived Share (`05` L21):** Clarify that *Thuluth al-Baqi* (`1/3` of remainder) applies in Hanafi fiqh **only** in the two *Umariyyatayn* cases (since the grandfather blocks siblings in Hanafi fiqh).
   - **Definition of *Tarikah* (`05` L209–215):** Must be updated to reflect the Hanafi definition (pure *mal* and property-linked *huquq*, excluding *manafi'* / *ijarah*, plus the *rahn* pre-funeral precedence and *huquq Allah* lapse).
   - ***Mahrum* vs. *Mahjub* (`05` L83):** Accurately contrasted, though clarify that in `ILF-TRM-004` L83 *"treated as non-existent"* applies to *mahrum* (impediment-barred), whereas a *mahjub* heir can still cause *hijab al-nuqsan* (as illustrated in the example).

### Audit Area 8: Accuracy of the Heir Classification Hierarchy (`06-heir-classification.md`)
1. **CRITICAL OMISSION — Missing Tiers in the Classical Hanafi 10-Tier Hierarchy (`06` L41–146):**
   - `06` L43 frames the hierarchy as `"three primary classes and four subsidiary classes"`, **completely omitting**:
     - ***Asabah Sababiyyah* (*Mawla al-'Ataqah* — the emancipator)** and ***Asabah* of *Mawla al-'Ataqah*** (which *Al-Sirajiyyah*, *Al-Durr al-Mukhtar*, and *Takmilat Radd al-Muhtar* place at Tiers 3 & 4—**after** *Asabah Nasabiyyah* and **before** *Radd* and *Dhawu al-Arham*—even though `06` L21 listed *Wala' al-'ataqah* as a cause and `05` L62 mentioned *Asabah Sababiyyah*).
     - **Explicit Tier Placement of *Radd*:** *Radd* (to blood-related *Ashab-ul-Furood*, excluding spouses) is a distinct tier **between** *Asabah Sababiyyah* and *Dhawu al-Arham* (Tier 5 of 10), rather than merely an inline note inside Class 1 (`06` L72).
2. **Imprecise Practical Example for `ILF-CLS-005` (`06` L143):**
   - States *"A person with zero living relatives in Classes 1–3 bequeaths 100% of their estate to a charitable trust/individual; in the absence of any heirs, the universal bequest is valid beyond 1/3."*
   - **Defect:** Overlooks that *Mawla al-Muwalah* (Tier 7) and *Muqarr Lahu* (Tier 8) **precede** the Universal Legatee (*al-musa lahu bi-jami' al-mal*, Tier 9) in the Hanafi hierarchy, and classical texts specify a legal person/legatee rather than conflating an individual with a charitable *waqf*/trust without verifying *waqf* vs. *wasiyyah* distinctions.
3. **Unresolved Tension on *Radd* to Sole Surviving Spouse (`05` L139 vs. `06` L135):**
   - `05` L139 states that when a spouse is the sole heir (no other sharers, no *Asabah*, no *Dhawu al-Arham*), later Hanafi jurists allow *Radd* to the spouse rather than *Bayt al-Mal*.
   - `06` L135 lists *Mawla al-Muwalah*, *Muqarr Lahu*, and *Universal Legatee* between *Dhawu al-Arham* and *Bayt al-Mal* without clarifying whether later Hanafi *Radd* to a sole spouse precedes only *Bayt al-Mal* (Tier 10) or also precedes Tiers 7–9. This must be verified directly in *Al-Durr al-Mukhtar* / *Qurrat Uyun al-Akhyar* and logged as unresolved.

### Audit Area 9: Consistency Between Different Research Documents
1. **File Count Discrepancy:** Prompt mentions 8 existing Markdown files; 9 files exist in `docs/phase-1/` (`00`–`06`, `16`, `17`).
2. **Cross-Document Citation Mismatches:**
   - `02` L67 and `05` L217 cite *Tirmidhi 2122* / *Ibn Majah 2715*, and `02` L139 cites *Bukhari 6741*, yet **none of these Hadiths are cataloged in `03-hadith-foundation.md`**.
   - `02` L101 cites `10-awl-and-radd.md`, which does not yet exist (`Queued` per `00` L87).
   - `03` L123 (`ILF-HAD-006` Practical Example) switches the residuary from the Hadith's *paternal uncle* (`'amm`) to a *full brother* without flagging the substitution.
   - `06` L21 includes *Wala' al-'ataqah* as a cause and `05` L62 notes *Asabah Sababiyyah*, yet `06` L43–146 omits *Asabah Sababiyyah* from the inheritance hierarchy.
   - `00` L17 mandates Uthmani Quranic script, while `02` alternates between Imla'i (`4:7`), mixed (`4:12`), and Uthmani (`4:11`, `4:176`).
   - `17-open-questions-and-verification.md` L18 marks `ALI-DEBT-HADITH-01` as `SOURCE-BACKED` while noting *"isnad grading still to be noted in 03-hadith-foundation.md"*, even though `03` doesn't contain Ali's debt Hadith at all (and `Tirmidhi 2094` / `Ibn Majah 2715` are graded *Da'if* by Darussalam, whereas `Tirmidhi 2122` is *Hasan*).
   - **Premature Verification Labels:** Every ruling in `01`, `02`, `03`, `05`, and `06` is labeled `SOURCE-BACKED (PENDING SCHOLARLY REVIEW)`, even where the underlying citation was wrong (`Al-Hidayah, Kitab al-Fara'id`; `Tirmidhi 3795`), the Quranic text was corrupted (`4:11`), or the Hadith was graded *Da'if* (`Ibn Majah 2719`).

### Audit Area 10: General Islamic Rulings Incorrectly Presented as Exclusively Hanafi
Several rulings shared across all (or nearly all) Sunni schools are framed under `"Hanafi Technical Definition"`, `"in Hanafi Fiqh"`, or `"Hanafi Method"` without clarifying that they represent general Islamic / *Jumhur* consensus:
1. **Six Fixed Shares (`05` L14–21, `ILF-TRM-001`):** `1/2, 1/4, 1/8, 2/3, 1/3, 1/6` are unanimously agreed across all four Sunni schools (derived directly from the Quran).
2. **Twelve *Ashab-ul-Furood* (`05` L38, `ILF-TRM-002`):** `"Count in Hanafi Fiqh: 12 standard sharers (4 males, 8 females)"` — this count of 12 is unanimous across **all four Sunni schools** (Hanafi, Maliki, Shafi'i, Hanbali).
3. **Siblings Blocked by Father Still Reducing the Mother (`05` L83, `ILF-TRM-004`):** Shared by **all four Sunni schools** (against Ibn Abbas's minority view).
4. **Seven *Usul al-Mas'alah* and *'Awl* Targets (`05` L116–120, `ILF-TRM-006` & `ILF-TRM-009`):** `"Valid 'Awl Bases in Hanafi Fiqh"` (`6 -> 7,8,9,10`; `12 -> 13,15,17`; `24 -> 27`) — these 7 bases (`2, 3, 4, 6, 8, 12, 24`) and *'Awl* ceilings are shared by **all four Sunni schools** (Hanafi, Maliki, Shafi'i, Hanbali).
5. ***Al-Nisab al-Arba'ah* in *Tashih* (`05` L156, `ILF-TRM-008`):** Labeled `"Hanafi Method (Al-Nisab al-Arba'ah — Four Ratios)"`, when *mumathalah, mudakhalah, muwafaqah, mubayanah* is the standard arithmetic method across **all Sunni *Fara'id* traditions**.
6. **Explanations of *"Half of Knowledge"* (`01` L35–38, `ILF-FND-002`):** Attributed to `"Classical Hanafi jurists"`, whereas these standard explanations are shared across Shafi'i, Hanbali, Maliki, and Hanafi *Fara'id* commentaries alike.
7. **Three *Arkan*, Three *Shurut*, and Three *Mawani'* (`06` L14–29, `ILF-CLS-001`):** These structural categories (and the 3 causes *nikah, nasab, wala' al-'ataqah*) are general Islamic inheritance jurisprudence; the **Hanafi specifics** are adding *wala' al-muwalah*, treating direct unlawful *qatl* (including *khata'*) as barring while excluding *tasabbub*, and treating *mahrum* claimants as non-existent.

---

## 3. Master Registry of Errors, Unsupported Claims & Required Corrections

> **Note:** Existing documents have NOT been altered. Apply each correction below systematically after review.

| ID | File & Location | Issue Type | Current Text / Claim | Required Correction & Justification |
| :--- | :--- | :--- | :--- | :--- |
| **AUD-001** | `02` L41 | **Critical Error** (Quranic Arabic) | `...فَلِأُمِّهِ ٱلسُّدُسُ ۚ مِمَّا تَرَكَۢ بَعْدِ وَصِيَّةٍ...` | Replace `مِمَّا تَرَكَۢ بَعْدِ` with **`مِنۢ بَعْدِ`**. Verify every character of 4:7, 4:11, 4:12, and 4:176 against the Quran.com `text_uthmani` API so all four verses use pure, uniform Uthmani script. |
| **AUD-002** | `02` L14, L83 | **Major Error** (Script & Diacritics) | 4:7 in Imla'i; 4:12 mixes Imla'i/Uthmani and prints `تَرَكْتُم ۚ` missing sukun | Standardize 4:7 and 4:12 to pure Uthmani script (`ٱلْوَٰلِدَانِ`, `أَزْوَٰجُكُمْ`, `تَرَكْتُمْ ۚ`, etc.) to comply with `00` L17. |
| **AUD-003** | `02` L43, L85, L125 | **Major Error** (Translation) | Minor word deviations from Sahih International in 4:11 & 4:176; unannotated `"more than two"` in 4:12 | Match Sahih International verbatim (`"had brothers [and/or sisters]"`, `"If there are both brothers and sisters..."`, `"[His law], lest"`). Add an explicit bracketed/footnoted clarification on 4:12 (`"more than two [literally: more than that, i.e., two or more]"`). |
| **AUD-004** | `03` L189; `16` L47 | **Critical Error** (Hadith Number) | `Jami' at-Tirmidhi, Hadith 3795 (also indexed as 3848)` | Change **3795** to **3790** (Book 49, Hadith 189 on Sunnah.com). Remove unverified `3848` unless tied to a specific printed edition. |
| **AUD-005** | `02` L139 | **Major Error** (Hadith Attribution) | `Sahih al-Bukhari 6741/6742 (sister taking residue with daughter and son's daughter, ruling of Ibn Mas'ud)` | Correct to **`Sahih al-Bukhari 6736 and 6742`** (Ibn Mas'ud's ruling). Note separately that `Bukhari 6741` is Mu'adh ibn Jabal's ruling (`1/2` daughter, `1/2` sister). |
| **AUD-006** | `03` L74 | **Major Error** (Hadith Text & Grading) | `"The killer does not inherit (laysa lil-qatili mirath)."` | Separate the exact Arabic wordings: *Tirmidhi 2109*, *Ibn Majah 2645, 2735* (`الْقَاتِلُ لَا يَرِثُ` — *al-qatilu la yarithu*) vs. *Ibn Majah 2646* (`لَيْسَ لِقَاتِلٍ مِيرَاثٌ` — *laysa li-qatilin mirathun*). Document Tirmidhi's grading (*la yasihhu* via Ishaq ibn Abi Farwah) alongside Darussalam's *Hasan* and the juristic consensus acting on the rule. |
| **AUD-007** | `03` L3 & all entries | **Major Error** (Authenticity Grading) | Claims `"primary authentic Hadiths"`, omits gradings, hides *Da'if* status of `Ibn Majah 2719` | Add an explicit **Authenticity Grading** field to every Hadith in `03`. Explicitly mark *Da'if* verdicts (`Ibn Majah 2719` *Da'if* per Zubair Ali Zai/Al-Albani; `Abu Dawud 2894` *Da'if* per Al-Albani vs. `Tirmidhi 2100–2101` *Sahih*; `Tirmidhi 2092` & `Ibn Majah 2720` *Da'if* per Darussalam vs. `Abu Dawud 2892` *Hasan*; `Tirmidhi 2094` & `Ibn Majah 2715` *Da'if* vs. `Tirmidhi 2122` *Hasan*). Update `03` L3 to `"primary Hadiths cited in inheritance jurisprudence (with authenticity gradings)"`. |
| **AUD-008** | `03` (missing entries) | **Missing Information** | Ali's debt-before-bequest Hadith (`Tirmidhi 2094, 2122`; `Ibn Majah 2715`) & `Bukhari 6736` omitted from `03` | Add full entries in `03-hadith-foundation.md` (with verified Arabic *matns*, English translations, and gradings) for all Hadiths cited elsewhere in Phase 1. Also include verified Arabic *matns* for `ILF-HAD-001` through `ILF-HAD-010`. |
| **AUD-009** | `01`, `02`, `03`, `04`, `05`, `06`, `16` | **Critical Error** (Non-existent Chapter) | `al-Marghinani, Al-Hidayah, Kitab al-Fara'id` | Remove all references to `Al-Hidayah, Kitab al-Fara'id`. Document accurately in `04` that *Al-Hidayah* (like *Bidayat al-Mubtadi*) omits *Kitab al-Fara'id* and ends with *Kitab al-Wasaya* and *Kitab al-Khuntha* (and al-Marghinani wrote a separate *Kitab al-Fara'id* / *Fara'id al-Uthmani*). Replace citations with verified Hanafi works (*Al-Sirajiyyah*, *Al-Mukhtasar al-Quduri*, *Al-Durr al-Mukhtar*, *Takmilat Radd al-Muhtar*). |
| **AUD-010** | `01`–`06`, `16` | **Critical Error** (Authorship) | `Ibn Abidin, Radd al-Muhtar, Kitab al-Fara'id` | Correct authorship to **al-Haskafi's *Al-Durr al-Mukhtar* (*Kitab al-Fara'id*)** and **Muhammad Ala al-Din ibn Abidin's *Qurrat Uyun al-Akhyar li-Takmilat Radd al-Muhtar*** (noting that Muhammad Amin ibn Abidin died during *Kitab al-Qada'*). |
| **AUD-011** | `02` L108; `04` L10, L13 | **Major Error** (Quduri Description) | Claims Quduri is `"one of the four mutun"` and `"explicitly notes Al-Mushtarakah"` | Clarify in `04` that *al-Mutun al-Arba'ah* classically denotes *Al-Mukhtar, Kanz al-Daqa'iq, Al-Wiqayah,* and *Majma' al-Bahrayn*, while *Al-Mukhtasar al-Quduri* (*Al-Kitab*) is the foundational earlier *matn*. Remove the claim that Quduri's *matn* explicitly names *Al-Mushtarakah* (note that *Al-Mushtarakah* is covered by name in Quduri's commentaries, while Quduri's *matn* explicitly covers *Ashab-ul-Furood*, *Asabah*, *Hijab*, *Radd*, *Dhawu al-Arham*, *Usul*, *'Awl*, and *Tashih*). |
| **AUD-012** | `02` L134 | **Critical Error** (Hanafi Doctrine) | Claims Abu Yusuf & Muhammad agreed with Abu Hanifah on grandfather blocking siblings | Correct to: **Abu Yusuf and Muhammad al-Shaybani explicitly differed from Imam Abu Hanifah** and adopted Zayd ibn Thabit's view (sharing with siblings); **Imam Abu Hanifah** held Abu Bakr al-Siddiq's view (grandfather blocks all siblings), and the Hanafi *fatwa* position follows **Abu Hanifah**. |
| **AUD-013** | `01` L63; `04` L25 | **Major Error** (Dhawu al-Arham) | Attributes *qarabah* to Ali & Ibn Mas'ud; frames Muhammad's difference vaguely | Clarify that Ali and Ibn Mas'ud are foundational for *Dhawu al-Arham* inheriting (and for ***Ahl al-Tanzil***), whereas ***Ahl al-Qarabah*** is the **Hanafi** methodology adopted by Abu Hanifah, Abu Yusuf, and Muhammad al-Shaybani (who differ only on whether multi-branch distribution follows living branches' genders [Abu Yusuf] or intermediate root qualities [*sifat al-usul*, Muhammad]). |
| **AUD-014** | `05` L209–215; `01` L17; `06` L43 | **Major Error** (Tarikah & Encumbrances) | Imprecise *Tarikah* definition; *rahn* subordinated; *huquq Allah* / *zakat* omitted | Revise *Tarikah* order to: (1) Rights attached to specific estate assets (*huquq muta'allaqah bi-'ayn al-tarikah*, e.g., *rahn*); (2) Moderate funeral expenses; (3) Unsecured human debts (*duyun al-'ibad*) — explicitly noting the **Hanafi ruling that *huquq Allah* (unpaid Zakah, etc.) lapse at death unless bequeathed**; (4) Valid *wasiyyah* up to `1/3`; (5) Heirs. Also note Hanafi exclusion of usufructs/*ijarah* from *Tarikah*. |
| **AUD-015** | `06` L41–146 | **Major Omission** (10-Tier Hierarchy) | Omits *Asabah Sababiyyah* (*Mawla al-'Ataqah* & his *Asabah*) and omits explicit tier for *Radd* | Present the complete 10-tier classical Hanafi hierarchy (*Al-Sirajiyyah* / *Al-Durr al-Mukhtar*): (1) *Ashab-ul-Furood*, (2) *Asabah Nasabiyyah*, (3) *Mawla al-'Ataqah*, (4) *Asabah* of *Mawla al-'Ataqah*, (5) *Radd* (excluding spouses), (6) *Dhawu al-Arham*, (7) *Mawla al-Muwalah*, (8) *Muqarr Lahu*, (9) *Universal Legatee*, (10) *Bayt al-Mal* (plus the later Hanafi *fatwa* note on *Radd* to sole spouse). Fix `ILF-CLS-005` example so it requires absence of Tiers 7–8 as well. |
| **AUD-016** | `06` L92, L96 | **Major Error** (*Asabah* Conditions) | Incomplete conditions for Son's Daughter (`bi-ghayrihi`) and Consanguine Sister (`ma'a al-ghayr`) | Specify in L92 that an equal Son's Son makes Son's Daughter *Asabah* unconditionally, while a lower Son's Son does so **only if she lacks a fixed share** (`2/3` exhausted). Specify in L96 that Consanguine Sister becomes *Asabah ma'a al-ghayr* **only if no Full Sister exists** (and no son or son's son how low soever). |
| **AUD-017** | `05`, `01`, `06` | **Moderate Error** (School Attribution) | Presents shared Sunni doctrines (6 shares, 12 sharers, 7 *Usul*, *'Awl* ceilings, *Al-Nisab al-Arba'ah*, *Arkan/Shurut*) as Hanafi-specific | Explicitly distinguish **shared Sunni consensus** (*Jumhur* / all four schools) from **Hanafi-specific positions** (*Radd* excluding spouses, grandfather blocking siblings, *Al-Mushtarakah*, *Dhawu al-Arham* via *Ahl al-Qarabah*, *Mawla al-Muwalah*, lapse of *huquq Allah*, non-heritability of *ijarah*, direct *qatl* including *khata'*). |
| **AUD-018** | `01`–`06`, `16`, `17` | **Unsupported Claims / Premature Tags** | All rules marked `SOURCE-BACKED` despite uninspected secondary works (`Al-Jassas`, `Al-Mabsut`, `Bada'i`) and faulty citations | Downgrade entries relying on uninspected classical editions/chapters to `UNVERIFIED (CITATION PENDING)` until direct Arabic primary-text consultation (`Al-Sirajiyyah`, *Al-Mukhtasar al-Quduri*, *Al-Durr al-Mukhtar*, *Qurrat Uyun al-Akhyar*) is performed. |

---

## 4. Missing Information Identified Across Foundational Files

1. **Full Arabic *Matns* & Gradings in `03-hadith-foundation.md`:** None of the 10 entries in `03` provides the complete verified Arabic text or explicit *muhaddith* gradings.
2. **Missing Hadith Entries in `03`:** *Tirmidhi 2122 / 2094* and *Ibn Majah 2715* (debts before bequests), plus *Bukhari 6736* (Ibn Mas'ud's full narration) are cited in `02` and `05` without entries in `03`.
3. **Hanafi Rules on `Tarikah` Composition (`05` L209):** Missing the Hanafi non-heritability of *manafi'*/*ijarah* and pure personal rights (*huquq mujarradah*), plus the Hanafi treatment of *huquq Allah* (Zakah, Hajj, kaffarat) and *mahr* (dower) as human debt (*dayn al-'ibad*).
4. **Hanafi vs. Non-Hanafi Scope Markers:** Missing explicit tags separating *Ijma'* / four-school consensus from Hanafi-specific rules (especially *Mawla al-Muwalah* in `06`, which is uniquely Hanafi, and `7` bases / `12` sharers in `05`, which are shared across all four Sunni schools).
5. **Exact Classical Edition Citations (`16` & `17`):** No volume, page, or publisher edition is verified yet for *Al-Mukhtasar al-Quduri*, *Al-Sirajiyyah*, *Al-Durr al-Mukhtar*, *Qurrat Uyun al-Akhyar*, *Al-Mabsut*, *Bada'i al-Sana'i*, or *Ahkam al-Quran*.
6. **Precedence of *Radd* to Sole Spouse vs. *Mawla al-Muwalah* / *Muqarr Lahu* / *Universal Legatee* (`05` vs. `06`):** Unresolved tension not yet documented in `17`.

---

## 5. Unsupported Claims Flagged

1. `al-Marghinani, Al-Hidayah, Kitab al-Fara'id` — **Unsupported / False Chapter Citation** (does not exist in *Al-Hidayah*).
2. `Ibn Abidin, Radd al-Muhtar, Kitab al-Fara'id` (as authored by Muhammad Amin ibn Abidin) — **Unsupported Authorship** (*Kitab al-Fara'id* is in *Takmilat Radd al-Muhtar / Qurrat Uyun al-Akhyar* by Ala al-Din ibn Abidin).
3. `Al-Quduri, Al-Mukhtasar, Kitab al-Fara'id (explicitly notes Al-Mushtarakah)` (`02` L108, `04` L13) — **Unsupported** (the label *Al-Mushtarakah* is in commentaries, not Quduri's concise *matn*).
4. `Imam Abu Yusuf and Imam Muhammad al-Shaybani agreed with Imam Abu Hanifah on the fatwa position` regarding grandfather vs. siblings (`02` L134) — **Factually False** (the Sahibayn disagreed with Abu Hanifah).
5. `Jami' at-Tirmidhi, Hadith 3795 (also indexed as 3848)` for Zayd ibn Thabit (`03` L189, `16` L47) — **False Citation** (`3795` is a different narration; `3790` is correct; `3848` is unverified).
6. `Sahih al-Bukhari 6741` as Ibn Mas'ud's ruling with a son's daughter (`02` L139) — **False Attribution** (`6741` is Mu'adh ibn Jabal's ruling).
7. Attributing *Ahl al-Qarabah* to Ali ibn Abi Talib and Abdullah ibn Mas'ud (`01` L63) — **Unsupported** (they are cited for *Ahl al-Tanzil*; *Ahl al-Qarabah* is the Hanafi school's framework).
8. Direct citations to *Al-Jassas (Ahkam al-Quran)*, *Al-Sarakhsi (Al-Mabsut)*, and *Al-Kasani (Bada'i al-Sana'i)* without page/volume verification or direct inspection.

---

## 6. Source Verification Status Summary

| Source Category | Source(s) | Audit Status | Notes |
| :--- | :--- | :--- | :--- |
| **Quranic Verses** | Surah An-Nisa 4:7, 4:11, 4:12, 4:176 | **VERIFIED WITH ERRORS FOUND IN DOCS** | `4:11` Arabic in `02` L41 has a word corruption (`مِمَّا تَرَكَۢ بَعْدِ`); `4:7` & `4:12` break Uthmani consistency; translations need minor alignment and a `4:12` note. |
| **Hadith Collections** | *Bukhari* 2742, 2743, 6732, 6735, 6736, 6737, 6741, 6742, 6746, 6764; *Muslim* 1614, 1615a, 1628 | **VERIFIED ON SUNNAH.COM** | `6741` was misattributed in `02` L139; all others confirmed *Sahih*. |
| **Hadith Collections** | *Abu Dawud* 2870, 2892, 2894, 2899–2901; *Tirmidhi* 2092, 2094, 2100–2101, 2103, 2109, 2120, 2122, 3790; *Ibn Majah* 154–155, 2645–2646, 2712–2715, 2719–2720, 2724–2725, 2735, 2737–2738 | **VERIFIED ON SUNNAH.COM (GRADINGS MIXED)** | `Tirmidhi 3795` was an error (correct: `3790`); several narrations carry *Da'if* gradings (`Ibn Majah 2719`, `Abu Dawud 2894`, `Ibn Majah 2720/2715`, `Tirmidhi 2092/2094`) that `03` failed to state clearly. |
| **Classical Hanafi** | *Al-Mukhtasar al-Quduri* (*Kitab al-Fara'id*) | **PARTIALLY VERIFIED (SHAMELA)** | Confirmed to cover *Furud*, *Asabah*, *Hijab*, *Radd*, *Dhawu al-Arham*, *Usul*, *'Awl*, *Tashih*; does NOT explicitly name *Al-Mushtarakah*. Page/edition pending. |
| **Classical Hanafi** | *Al-Hidayah* (al-Marghinani) | **ERROR IDENTIFIED** | Does NOT have *Kitab al-Fara'id*; ends with *Kitab al-Wasaya* & *Kitab al-Khuntha*. |
| **Classical Hanafi** | *Al-Sirajiyyah* (al-Sajawandi) | **STRUCTURALLY VERIFIED / PAGE PENDING** | 10-tier heir order, *Tarikah* 4 duties, and Son's Daughter rules confirmed; exact Arabic edition/page numbers remain `UNVERIFIED`. |
| **Classical Hanafi** | *Al-Durr al-Mukhtar* & *Takmilat Radd al-Muhtar* (*Qurrat Uyun al-Akhyar*) | **AUTHORSHIP CORRECTED / PAGE PENDING** | Must cite *Ala al-Din ibn Abidin's Takmilah* alongside *Al-Durr al-Mukhtar*; exact edition/page numbers remain `UNVERIFIED`. |
| **Secondary Classical** | *Al-Mabsut*, *Bada'i al-Sana'i*, *Ahkam al-Quran*, *Al-Fatawa al-Hindiyyah* | **UNVERIFIED (DIRECT INSPECTION PENDING)** | Not directly inspected at chapter/page level during Phase 1. |

---

## 7. Recommendations Before Proceeding to Modules `07`–`15`

1. **Halt New Module Drafting Until Remediation Patch Is Approved:** Apply all 18 audit corrections (`AUD-001` through `AUD-018`) to `00`–`06`, `16`, and `17` in a dedicated remediation commit/pass before creating `07-ashab-ul-furood.md`.
2. **Fetch Pure Uthmani Quranic Texts Programmatically / From Official API:** Pull exact `text_uthmani` strings for `4:7`, `4:11`, `4:12`, and `4:176` directly from Quran.com API v4 (or Tanzil Uthmani) and diff every word/diacritic.
3. **Standardize `03-hadith-foundation.md`:** Add full Arabic *matns*, exact Sunnah.com English texts, and explicit authenticity gradings (both classical *muhaddith* verdicts like al-Tirmidhi/Abu Dawud and modern Sunnah.com/Darussalam/Al-Albani gradings), and add entries for `Tirmidhi 2122` / `Ibn Majah 2715` and `Bukhari 6736`.
4. **Lock Primary Hanafi Citation Canon for `07`–`15`:** Base all Hanafi inheritance rulings in upcoming modules primarily on the verified Arabic text of:
   - *Al-Sirajiyyah* (and *Al-Sharifiyyah*)
   - *Al-Mukhtasar al-Quduri* (*Kitab al-Fara'id*)
   - *Al-Durr al-Mukhtar* & *Qurrat Uyun al-Akhyar* (*Takmilat Radd al-Muhtar*)
   - *Al-Hidayah* (specifically for *Kitab al-Wasaya* and *Kitab al-Khuntha*, never citing a non-existent *Kitab al-Fara'id*)
   - *Al-Fatawa al-Hindiyyah* / *Al-Mabsut* / *Bada'i al-Sana'i* (only when directly checked with volume/page).
5. **Re-baseline Verification Tags:** Mark entries with pending primary Arabic edition/page inspection as `UNVERIFIED (EDITION/PAGE PENDING)` or `SOURCE-BACKED (PENDING PRIMARY TEXT & SCHOLARLY REVIEW)` so no rule appears more verified than it is.
6. **Resolve Open Hanafi Edge Questions in `17`:** Specifically verify in *Al-Durr al-Mukhtar* / *Qurrat Uyun al-Akhyar* the exact interaction between later Hanafi *Radd* to a sole surviving spouse and Tiers 7–9 (*Mawla al-Muwalah*, *Muqarr Lahu*, *Universal Legatee*).
