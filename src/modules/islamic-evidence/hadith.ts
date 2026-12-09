import type { HadithEvidence } from './types';

const SOURCE_BACKED =
  'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)' as const;
const PARTIALLY_UNVERIFIED =
  'PARTIALLY UNVERIFIED (REQUIRES PRIMARY TEXT & SCHOLARLY REVIEW)' as const;

export const HADITH_FOUNDATION_ENTRIES: readonly HadithEvidence[] = [
  {
    ruleId: 'ILF-HAD-001',
    title: 'Exhortation to Learn and Teach Ilm-ul-Faraiz ("Half of Knowledge")',
    references: [
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2719 (Book 23, Hadith 1)',
        grading: 'Daif (Darussalam / Al-Albani — due to Hafs ibn Umar ibn Abi al-Attaf)',
      },
    ],
    gradingCategory: 'DAIF',
    gradingSummary:
      'Graded Daif in its specific chain by Darussalam and Al-Albani; cited in classical introductions strictly for exhortation alongside Sahih Faraid traditions.',
    arabicText:
      '«يَا أَبَا هُرَيْرَةَ، تَعَلَّمُوا الْفَرَائِضَ وَعَلِّمُوهَا، فَإِنَّهُ نِصْفُ الْعِلْمِ، وَهُوَ يُنْسَى، وَهُوَ أَوَّلُ شَيْءٍ يُنْتَزَعُ مِنْ أُمَّتِي»',
    englishTranslation:
      'O Abu Hurairah. Learn about the inheritance and teach it, for it is half of knowledge, but it will be forgotten. This is the first thing that will be taken away from my nation.',
    hanafiApplication:
      'Underscores the communal duty (fard kifayah) to preserve exact inheritance jurisprudence and arithmetic.',
    classicalHanafiSources: [
      'Al-Sajawandi, Al-Sirajiyyah (Introduction)',
      'Al-Haskafi, Al-Durr al-Mukhtar & Ala al-Din ibn Abidin, Qurrat Uyun al-Akhyar, Kitab al-Faraid',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-002',
    title: 'Residual Inheritance (Asabah) After Fixed Shares',
    references: [
      {
        collection: 'Sahih al-Bukhari',
        hadithNumbers: '6732, 6735, 6737, 6746',
        grading: 'Sahih',
      },
      {
        collection: 'Sahih Muslim',
        hadithNumbers: '1615a',
        grading: 'Sahih',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary: 'Sahih (Agreed upon by al-Bukhari and Muslim).',
    arabicText: '«أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا فَمَا بَقِيَ فَهُوَ لِأَوْلَى رَجُلٍ ذَكَرٍ»',
    englishTranslation:
      'Give the Faraid (shares prescribed in the Qur\'an) to those who are entitled to receive it; and whatever remains, should be given to the closest male relative of the deceased.',
    hanafiApplication:
      'Establishes Tier 1 (Ashab-ul-Furood) priority followed by Tier 2 (Asabah) and grounds Hanafi exclusion of full brothers in Al-Mushtarakah when fixed shares consume the estate.',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah (Bab al-Asabat)',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-003',
    title: 'Impediment of Difference of Religion (Ikhtilaf al-Din)',
    references: [
      {
        collection: 'Sahih al-Bukhari',
        hadithNumbers: '6764',
        grading: 'Sahih',
      },
      {
        collection: 'Sahih Muslim',
        hadithNumbers: '1614',
        grading: 'Sahih',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary: 'Sahih (Agreed upon by al-Bukhari and Muslim).',
    arabicText: '«لاَ يَرِثُ الْمُسْلِمُ الْكَافِرَ، وَلاَ الْكَافِرُ الْمُسْلِمَ»',
    englishTranslation:
      'A Muslim cannot be the heir of a disbeliever, nor can a disbeliever be the heir of a Muslim.',
    hanafiApplication:
      'Bars mutual inheritance across difference of religion; barred claimant is mahrum and treated as kal-madum (does not block or reduce other heirs).',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-004',
    title: 'Impediment of Homicide (The Killer Does Not Inherit)',
    references: [
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2109',
        grading: 'La yasihhu (al-Tirmidhi); Hasan (Darussalam)',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2645, 2735',
        grading: 'Hasan (Darussalam)',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2646',
        grading: 'Sahih (Abd al-Baqi); Daif (Zubair Ali Zai)',
      },
    ],
    gradingCategory: 'MIXED_INCLUDING_DAIF',
    gradingSummary:
      'Al-Tirmidhi graded 2109 la yasihhu while noting scholars act upon it; Darussalam grades 2109/2645/2735 Hasan; 2646 has mixed verdicts.',
    arabicText:
      '«الْقَاتِلُ لاَ يَرِثُ» (Tirmidhi 2109 / Ibn Majah 2645, 2735) | «لَيْسَ لِقَاتِلٍ مِيرَاثٌ» (Ibn Majah 2646)',
    englishTranslation: 'The killer does not inherit.',
    hanafiApplication:
      'Hanafi fiqh bars unlawful direct killing (amd, shibh al-amd, khata) and treats the killer as kal-madum; indirect causation (tasabbub) does not bar. Boundary cases gated for scholar referral.',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah',
    ],
    verificationStatus: PARTIALLY_UNVERIFIED,
  },
  {
    ruleId: 'ILF-HAD-005',
    title: 'No Bequest for an Heir and One-Third Cap on Wasiyyah',
    references: [
      {
        collection: 'Sahih al-Bukhari',
        hadithNumbers: '2742, 2743',
        grading: 'Sahih',
      },
      {
        collection: 'Sahih Muslim',
        hadithNumbers: '1628',
        grading: 'Sahih',
      },
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2120',
        grading: 'Hasan Sahih',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2712, 2713, 2714',
        grading: '2712-2713 Hasan; 2714 Sahih (Darussalam/Al-Albani)',
      },
      {
        collection: 'Sunan Abi Dawud',
        hadithNumbers: '2870',
        grading: 'Sahih via corroboration (chain via Ismail ibn Ayyash debated)',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary:
      'One-third limit is Sahih (Bukhari/Muslim); no bequest for an heir is Sahih (Ibn Majah 2714) and Hasan Sahih (Tirmidhi 2120).',
    arabicText:
      '«إِنَّ اللَّهَ قَدْ أَعْطَى كُلَّ ذِي حَقٍّ حَقَّهُ أَلاَ لاَ وَصِيَّةَ لِوَارِثٍ» (Ibn Majah 2714) | «فَالثُّلُثُ، وَالثُّلُثُ كَثِيرٌ» (Bukhari 2742)',
    englishTranslation:
      'Allah has given each person who has rights his rights, but there is no bequest for an heir. | Yes, one third, yet even one third is too much.',
    hanafiApplication:
      'Bequests to non-heirs are capped at 1/3 after debts; bequests to existing heirs or exceeding 1/3 require post-mortem consent of affected adult sane heirs.',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Wasaya',
      'Al-Marghinani, Al-Hidayah, Kitab al-Wasaya',
      'Ala al-Din ibn Abidin, Qurrat Uyun al-Akhyar, Kitab al-Wasaya',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-006',
    title: 'Confirmation that Two Daughters Receive Two-Thirds (Case of Sad ibn al-Rabi)',
    references: [
      {
        collection: 'Sunan Abi Dawud',
        hadithNumbers: '2892 (see 2891)',
        grading: 'Hasan (Al-Albani); Abu Dawud: wa hadha huwa al-sawab',
      },
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2092',
        grading: 'Hasan Sahih (al-Tirmidhi); Daif (Darussalam)',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2720',
        grading: 'Daif (Darussalam)',
      },
    ],
    gradingCategory: 'MIXED_INCLUDING_DAIF',
    gradingSummary:
      'Abu Dawud 2892 is Hasan (Al-Albani); Tirmidhi 2092 is Hasan Sahih per al-Tirmidhi / Daif per Darussalam; ruling confirmed by unanimous Ijma.',
    arabicText: '«أَعْطِ ابْنَتَىْ سَعْدٍ الثُّلُثَيْنِ وَأَعْطِ أُمَّهُمَا الثُّمُنَ وَمَا بَقِيَ فَهُوَ لَكَ»',
    englishTranslation:
      'Give the two daughters of Sad two-thirds, and give their mother an eighth, and what is left is for you.',
    hanafiApplication:
      'Establishes 2/3 for two daughters (resolving 4:11 fawqa ithnatayn), 1/8 for the widow, and 5/24 residue for the closest male agnate (paternal uncle).',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-007',
    title: "True Grandmother's Fixed Share of One-Sixth",
    references: [
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2100, 2101',
        grading: 'Sahih (Darussalam); Hasan (al-Tirmidhi)',
      },
      {
        collection: 'Sunan Abi Dawud',
        hadithNumbers: '2894',
        grading: 'Daif (Al-Albani)',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2724, 2725',
        grading: '2725 Sahih (Darussalam) / Daif Isnaad (Al-Albani)',
      },
    ],
    gradingCategory: 'MIXED_INCLUDING_DAIF',
    gradingSummary:
      'Tirmidhi 2100-2101 are Sahih (Darussalam); Abu Dawud 2894 is Daif (Al-Albani); 1/6 grandmother share established by Ijma.',
    arabicText:
      '«فَإِنِ اجْتَمَعْتُمَا فِيهِ فَهُوَ بَيْنَكُمَا وَأَيَّتُكُمَا خَلَتْ بِهِ فَهُوَ لَهَا» (Tirmidhi 2101)',
    englishTranslation:
      'So if the two of you are together then it is for both of you, and whichever of you remains, then it is for her.',
    hanafiApplication:
      'True grandmothers receive 1/6 when the mother is absent (paternal grandmother also requires father/intervening true grandfather to be absent), shared equally among equally proximate true grandmothers.',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-008',
    title: "Son's Daughter Completing Two-Thirds with One Daughter",
    references: [
      {
        collection: 'Sahih al-Bukhari',
        hadithNumbers: '6736, 6742',
        grading: 'Sahih',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary: 'Sahih (Recorded in Sahih al-Bukhari).',
    arabicText:
      '«لِلاِبْنَةِ النِّصْفُ، وَلاِبْنَةِ ابْنٍ السُّدُسُ تَكْمِلَةَ الثُّلُثَيْنِ، وَمَا بَقِيَ فَلِلأُخْتِ»',
    englishTranslation:
      "One-half is for the daughter, and one-sixth for the son's daughter, i.e. both shares make two-thirds of the total property; and the rest is for the sister.",
    hanafiApplication:
      "Grants 1/6 to Son's Daughter(s) alongside one Daughter to complete 2/3, while the Full/Consanguine Sister becomes Asabah ma'a al-ghayr.",
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-009',
    title: 'Inheritance of Distant Kindred (Dhawu al-Arham)',
    references: [
      {
        collection: 'Sunan Abi Dawud',
        hadithNumbers: '2899, 2900, 2901',
        grading: 'Hasan Sahih (Al-Albani)',
      },
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2103',
        grading: 'Hasan Sahih (al-Tirmidhi); Sahih (Al-Albani)',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2737, 2738',
        grading: 'Sahih (Al-Albani / Darussalam)',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary: 'Sahih / Hasan Sahih across Abu Dawud, al-Tirmidhi, and Ibn Majah.',
    arabicText: '«اللَّهُ وَرَسُولُهُ مَوْلَى مَنْ لاَ مَوْلَى لَهُ، وَالْخَالُ وَارِثُ مَنْ لاَ وَارِثَ لَهُ»',
    englishTranslation:
      'Allah and His Messenger are responsible for the one who has no patron. And the maternal uncle inherits from the one who has no heirs.',
    hanafiApplication:
      'Grounds Tier 6 (Dhawu al-Arham) inheritance before Tiers 7-10 when blood sharers and Asabah are absent.',
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid (Bab Dhawi al-Arham)',
      'Al-Sajawandi, Al-Sirajiyyah (Bab Dhawi al-Arham)',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-010',
    title: 'Authority of Zayd ibn Thabit in Ilm-ul-Faraiz',
    references: [
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '154, 155',
        grading: 'Sahih (Darussalam / Al-Albani)',
      },
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '3790 (Book 49, Hadith 189)',
        grading: 'Sahih (Darussalam); Hasan Gharib (al-Tirmidhi)',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary: 'Sahih (Darussalam) across Sunan Ibn Majah 154-155 and Jami at-Tirmidhi 3790.',
    arabicText: '«وَأَفْرَضُهُمْ زَيْدُ بْنُ ثَابِتٍ»',
    englishTranslation:
      'The most knowledgeable of them concerning (the laws of) inheritance is Zaid bin Thabit.',
    hanafiApplication:
      'Contextualizes Sahabah jurisprudence: Hanafis align with Zayd on Awl and Umariyyatayn, while adopting Ali/Ibn Masud on Radd and Abu Bakr al-Siddiq (via Abu Hanifah) on grandfather blocking siblings.',
    classicalHanafiSources: [
      'Al-Sajawandi, Al-Sirajiyyah',
      'Al-Haskafi, Al-Durr al-Mukhtar & Ala al-Din ibn Abidin, Qurrat Uyun al-Akhyar, Kitab al-Faraid',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-011',
    title: 'Precedence of Debts Over Bequests (Wasiyyah)',
    references: [
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2122',
        grading: 'Hasan (Darussalam)',
      },
      {
        collection: 'Jami at-Tirmidhi',
        hadithNumbers: '2094',
        grading: 'Daif (Darussalam)',
      },
      {
        collection: 'Sunan Ibn Majah',
        hadithNumbers: '2715',
        grading: 'Daif (Darussalam)',
      },
    ],
    gradingCategory: 'MIXED_INCLUDING_DAIF',
    gradingSummary:
      'Tirmidhi 2122 is Hasan (Darussalam); Tirmidhi 2094 & Ibn Majah 2715 are Daif (Darussalam); precedence of debts over bequests is unanimous by Ijma.',
    arabicText:
      '«أَنَّ النَّبِيَّ صلى الله عليه وسلم قَضَى بِالدَّيْنِ قَبْلَ الْوَصِيَّةِ وَأَنْتُمْ تَقْرَءُونَ الْوَصِيَّةَ قَبْلَ الدَّيْنِ»',
    englishTranslation:
      'The Prophet (ﷺ) judged with the debt before the will, and you people recite the will before the debt.',
    hanafiApplication:
      'Enforces human debt settlement prior to the 1/3 wasiyyah calculation; under Hanafi fiqh, huquq Allah lapse at death unless bequeathed.',
    classicalHanafiSources: [
      'Al-Sajawandi, Al-Sirajiyyah (Opening section on Tarikah)',
      'Al-Haskafi, Al-Durr al-Mukhtar & Ala al-Din ibn Abidin, Qurrat Uyun al-Akhyar, Kitab al-Faraid',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-HAD-012',
    title: 'Verdict of Muadh ibn Jabal on Daughter and Sister',
    references: [
      {
        collection: 'Sahih al-Bukhari',
        hadithNumbers: '6741',
        grading: 'Sahih',
      },
    ],
    gradingCategory: 'SAHIH',
    gradingSummary: 'Sahih (Recorded in Sahih al-Bukhari).',
    arabicText:
      '«قَضَى فِينَا مُعَاذُ بْنُ جَبَلٍ عَلَى عَهْدِ رَسُولِ اللَّهِ صلى الله عليه وسلم النِّصْفُ لِلاِبْنَةِ وَالنِّصْفُ لِلأُخْتِ»',
    englishTranslation:
      "Mu'adh bin Jabal gave this verdict for us in the lifetime of Allah's Messenger (ﷺ): One-half of the inheritance is to be given to the daughter and the other half to the sister.",
    hanafiApplication:
      "Corroborates Bukhari 6736/6742 in establishing Asabah ma'a al-ghayr for sisters alongside daughters.",
    classicalHanafiSources: [
      'Al-Quduri, Al-Mukhtasar al-Quduri, Kitab al-Faraid',
      'Al-Sajawandi, Al-Sirajiyyah (Bab al-Asabat)',
    ],
    verificationStatus: SOURCE_BACKED,
  },
];
