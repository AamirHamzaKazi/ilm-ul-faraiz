# Research Methodology — Ilm-ul-Faraiz (Phase 1)

## 1. Project Scope & Purpose

This document defines the research methodology, evidentiary hierarchy, documentation schema, and verification standards for **Phase 1: Islamic Research & Knowledge Foundation** of the **Ilm-ul-Faraiz** project.

- **Jurisprudential School:** Hanafi Fiqh exclusively. Where other Sunni schools (Maliki, Shafi'i, Hanbali) or individual Companions hold differing views—or where Hanafi imams differ internally (Abu Hanifah vs. Abu Yusuf and Muhammad al-Shaybani)—those disagreements are documented explicitly alongside the adopted *mufta bihi* (fatwa) position.
- **Phase 1 Boundary:** Strictly dedicated to Islamic research, jurisprudential understanding, documentation, and verification. No application code, frontend components, or software algorithms are produced in this phase.

---

## 2. Evidentiary Hierarchy (Usul al-Fiqh)

All rulings documented in this knowledge base are anchored in the following hierarchy of sources:

1. **Primary Source — The Holy Quran:**
   - Exact Uthmani Arabic text (*rasm 'Uthmani*, verified via King Fahd Complex / Quran.com `text_uthmani` API) accompanied by a faithful, recognized English translation (Sahih International, verbatim, with explicit legal footnotes where English phrasing could obscure juristic consensus).
2. **Secondary Source — Authentic Hadith (Sunnah):**
   - Narrations from the canonical collections (*Sahih al-Bukhari*, *Sahih Muslim*, *Sunan Abi Dawud*, *Jami' at-Tirmidhi*, *Sunan Ibn Majah*, *Sunan an-Nasa'i*) cited with collection name, Hadith number, verified Arabic *matn*, English translation, and explicit **authenticity grading** (classical *muhaddith* verdicts and modern Sunnah.com / Darussalam / Al-Albani gradings).
3. **Consensus (Ijma') & Companion Precedents:**
   - Unanimous consensus of the Companions (Sahabah) and jurists, as well as documented rulings of key jurists among the Companions (e.g., Abu Bakr al-Siddiq, Umar ibn al-Khattab, Ali ibn Abi Talib, Abdullah ibn Mas'ud, Zayd ibn Thabit, Abdullah ibn Abbas) as transmitted and evaluated in Hanafi fiqh.
4. **Classical Hanafi Jurisprudential Texts (Mutun, Shuruh, Fatawa):**
   - *Al-Mukhtasar al-Quduri* (*Al-Kitab*, *Kitab al-Fara'id* & *Kitab al-Wasaya*) by Imam Abu al-Husayn al-Quduri (d. 428 AH / 1037 CE)
   - *Al-Sirajiyyah* (*Kitab al-Fara'id al-Sirajiyyah*) by Siraj al-Din Muhammad al-Sajawandi (d. c. 600 AH / 1203 CE), with *Al-Sharifiyyah* by al-Sayyid al-Sharif al-Jurjani (d. 816 AH)
   - *Al-Durr al-Mukhtar* (*Kitab al-Fara'id*) by Ala al-Din al-Haskafi (d. 1088 AH), with *Qurrat Uyun al-Akhyar li-Takmilat Radd al-Muhtar* by Muhammad Ala al-Din ibn Abidin (d. 1306 AH / 1889 CE) — completing *Radd al-Muhtar* after Muhammad Amin ibn Abidin (d. 1252 AH / 1836 CE) passed away during *Kitab al-Qada'*
   - *Al-Hidayah fi Sharh Bidayat al-Mubtadi* by Burhan al-Din al-Marghinani (d. 593 AH / 1197 CE) — consulted specifically for *Kitab al-Wasaya* and *Kitab al-Khuntha* (noting that *Al-Hidayah* omits *Kitab al-Fara'id*)
   - Supporting classical Hanafi works (*Al-Mabsut* by al-Sarakhsi, *Bada'i al-Sana'i* by al-Kasani, *Al-Fatawa al-Hindiyyah* / *Alamgiri*, *Ahkam al-Quran* by al-Jassas — cited only when directly verified).

---

## 3. Source Quality & Anti-Fabrication Rules

1. **Zero Fabrication:** Quranic verse numbers, Arabic text, Hadith numbers, Hadith gradings, and classical book citations must never be invented or guessed from memory.
2. **Distinction of Evidence & School Boundaries:** Every documented rule must clearly separate:
   - Direct Quranic text/evidence
   - Direct Hadith text/evidence (with grading)
   - Shared Islamic / *Jumhur* rulings vs. **Hanafi-specific** doctrines and internal Hanafi disagreements (Abu Hanifah vs. Abu Yusuf vs. Muhammad al-Shaybani)
   - Scholarly disagreements (*ikhtilaf*)
3. **No Silent Simplification:** Complex edge cases (e.g., *Al-Mushtarakah*, *Al-Akdariyyah*, *Umariyyatayn*, *Dhawu al-Arham*, *Khuntha Mushkil*, *Mafqud*, *Haml*) must not be flattened or simplified.
4. **No AI-Generated Primary Authority:** General internet articles and AI summaries are never treated as authoritative jurisprudential evidence.

---

## 4. Standardized Ruling Documentation Schema

Every documented Islamic ruling in this knowledge base uses the following mandatory template and unique reference ID convention (`ILF-<SECTION>-<NNN>`):

- **Reference ID:** Unique identifier (e.g., `ILF-QUR-001`, `ILF-HAD-001`, `ILF-CLS-001`)
- **Rule Title:** Concise, descriptive title of the ruling
- **Detailed Explanation:** Clear exposition of the rule, conditions, scope, and shared vs. Hanafi-specific status
- **Quranic Reference:** Exact Surah and Ayah (if applicable)
- **Hadith Reference:** Collection name, Book/Chapter, Hadith number, and Authenticity Grading (if applicable)
- **Classical Hanafi Reference:** Verified classical Hanafi text(s) and chapter/section (noting explicitly if print edition/page citation is pending)
- **Practical Example:** Concrete inheritance distribution scenario illustrating the rule
- **Mathematical Implications:** Fractional share(s), denominator (*asl al-mas'alah*) effects, or priority constraints
- **Related Inheritance Rules:** Cross-references to other Reference IDs
- **Verification Status:** One of the controlled statuses defined in Section 5

---

## 5. Verification Status Definitions

Because this is a religious and financial domain, **no ruling may be marked as fully verified by a scholar unless an actual qualified Hanafi jurist (Mufti / specialist in *Fara'id*) has reviewed and signed off on it.**

| Status | Meaning |
| :--- | :--- |
| `SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)` | Grounded in directly verified Quranic Uthmani text, numbered/graded Hadith collections (Sunnah.com), and verified structural/doctrinal content of named classical Hanafi texts; exact print edition page numbers and formal sign-off by a qualified Hanafi scholar remain pending. |
| `PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)` | Core rule is established in Hanafi jurisprudence, but one or more cited secondary works, exact intra-school nuances, or print citations have not yet been directly inspected against the primary Arabic texts. |
| `UNVERIFIED` | Specific primary-text wording, edition/page citation, or complex edge case has not yet been verified against primary Arabic texts and requires dedicated investigation and scholarly review. |
| `SCHOLARLY VERIFIED` | *(Reserved)* Formally reviewed and approved by a qualified Hanafi scholar with documented sign-off. Not used in automated research output. |

---

## 6. Document Map (Phase 1)

| File | Topic | Status |
| :--- | :--- | :--- |
| `00-research-methodology.md` | Research standards, schema, verification protocol | Remediated (Pending Scholarly Review) |
| `01-ilm-ul-faraiz-fundamentals.md` | Definition, scope, and historical development | Remediated (Pending Edition/Page & Scholarly Review) |
| `02-quranic-foundation.md` | Primary inheritance verses (4:7, 4:11, 4:12, 4:176) | Remediated (Pending Edition/Page & Scholarly Review) |
| `03-hadith-foundation.md` | Hadiths on inheritance with Arabic *matn*, numbers, and gradings | Remediated (Pending Scholarly Review) |
| `04-classical-hanafi-references.md` | Survey of primary Hanafi legal texts and authorship | Remediated (Pending Edition/Page & Scholarly Review) |
| `05-inheritance-terminology.md` | Core technical terms of *Ilm-ul-Fara'id* | Remediated (Pending Edition/Page & Scholarly Review) |
| `06-heir-classification.md` | Preconditions, impediments, and 10-tier heir hierarchy | Remediated (Pending Edition/Page & Scholarly Review) |
| `07-ashab-ul-furood.md` | Detailed rules of the 12 Quranic sharers | Queued for next research iteration |
| `08-asabah.md` | Detailed rules of residuaries (*Asabah*) | Queued for next research iteration |
| `09-hijab.md` | Total and partial exclusion (*Hijab*) | Queued for next research iteration |
| `10-awl-and-radd.md` | Proportional reduction (*Awl*) and return (*Radd*) | Queued for next research iteration |
| `11-grandparents-and-grandchildren.md` | True/false grandparents and agnatic grandchildren | Queued for next research iteration |
| `12-sibling-inheritance.md` | Full, consanguine, and uterine siblings | Queued for next research iteration |
| `13-special-inheritance-cases.md` | *Umariyyatayn*, *Mushtarakah*, *Haml*, *Mafqud*, *Khuntha*, etc. | Queued for next research iteration |
| `14-debts-wasiyyat-and-estate.md` | Estate administration, debts, and *Wasiyyah* | Queued for next research iteration |
| `15-complex-case-studies.md` | Worked classical Hanafi case studies | Queued for next research iteration |
| `16-research-bibliography.md` | Verified bibliography and source links | Remediated (Active, updated per iteration) |
| `17-open-questions-and-verification.md` | Unverified items and scholarly investigation log | Remediated (Active, updated per iteration) |
| `18-foundational-research-audit.md` | Independent audit of foundational documents (`AUD-001`–`AUD-018`) | Completed (Preserved historical audit) |
| `19-remediation-report.md` | Verification & resolution log for all 18 audit findings | Completed (Pending Scholarly Review) |
