import type { QuranicVerseEvidence } from './types';

const SOURCE_BACKED =
  'SOURCE-BACKED (PENDING EDITION/PAGE CITATION & SCHOLARLY REVIEW)' as const;

export const QURANIC_FOUNDATION_VERSES: readonly QuranicVerseEvidence[] = [
  {
    ruleId: 'ILF-QUR-001',
    surahNumber: 4,
    ayahNumber: 7,
    referenceLabel: 'Surah An-Nisa 4:7',
    arabicUthmani:
      'لِّلرِّجَالِ نَصِيبٌ مِّمَّا تَرَكَ ٱلْوَٰلِدَانِ وَٱلْأَقْرَبُونَ وَلِلنِّسَآءِ نَصِيبٌ مِّمَّا تَرَكَ ٱلْوَٰلِدَانِ وَٱلْأَقْرَبُونَ مِمَّا قَلَّ مِنْهُ أَوْ كَثُرَ ۚ نَصِيبًا مَّفْرُوضًا',
    englishSahihInternational:
      'For men is a share of what the parents and close relatives leave, and for women is a share of what the parents and close relatives leave, be it little or much - an obligatory share.',
    hanafiKeyPoints: [
      'Establishes obligatory inheritance rights for both males and females regardless of estate size.',
      'Serves as the general principle (amm) specified in 4:11, 4:12, and 4:176, supporting inclusion of Dhawu al-Arham when primary heirs are absent.',
    ],
    scholarlyDisagreements: [
      'All four Sunni schools agree on female entitlement; they differ on whether al-aqrabun alongside 8:75 and Sunnah grants inheritance to Dhawu al-Arham (affirmed by Hanafis & Hanbalis).',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-QUR-002',
    surahNumber: 4,
    ayahNumber: 11,
    referenceLabel: 'Surah An-Nisa 4:11',
    arabicUthmani:
      'يُوصِيكُمُ ٱللَّهُ فِىٓ أَوْلَـٰدِكُمْ ۖ لِلذَّكَرِ مِثْلُ حَظِّ ٱلْأُنثَيَيْنِ ۚ فَإِن كُنَّ نِسَآءً فَوْقَ ٱثْنَتَيْنِ فَلَهُنَّ ثُلُثَا مَا تَرَكَ ۖ وَإِن كَانَتْ وَٰحِدَةً فَلَهَا ٱلنِّصْفُ ۚ وَلِأَبَوَيْهِ لِكُلِّ وَٰحِدٍ مِّنْهُمَا ٱلسُّدُسُ مِمَّا تَرَكَ إِن كَانَ لَهُۥ وَلَدٌ ۚ فَإِن لَّمْ يَكُن لَّهُۥ وَلَدٌ وَوَرِثَهُۥٓ أَبَوَاهُ فَلِأُمِّهِ ٱلثُّلُثُ ۚ فَإِن كَانَ لَهُۥٓ إِخْوَةٌ فَلِأُمِّهِ ٱلسُّدُسُ ۚ مِنۢ بَعْدِ وَصِيَّةٍ يُوصِى بِهَآ أَوْ دَيْنٍ ۗ ءَابَآؤُكُمْ وَأَبْنَآؤُكُمْ لَا تَدْرُونَ أَيُّهُمْ أَقْرَبُ لَكُمْ نَفْعًا ۚ فَرِيضَةً مِّنَ ٱللَّهِ ۗ إِنَّ ٱللَّهَ كَانَ عَلِيمًا حَكِيمًا',
    englishSahihInternational:
      "Allāh instructs you concerning your children [i.e., their portions of inheritance]: for the male, what is equal to the share of two females. But if there are [only] daughters, two or more, for them is two thirds of one's estate. And if there is only one, for her is half. And for one's parents, to each one of them is a sixth of his estate if he left children. But if he had no children and the parents [alone] inherit from him, then for his mother is one third. And if he had brothers [and/or sisters], for his mother is a sixth, after any bequest he [may have] made or debt. Your parents or your children - you know not which of them are nearest to you in benefit. [These shares are] an obligation [imposed] by Allāh. Indeed, Allāh is ever Knowing and Wise.",
    hanafiKeyPoints: [
      'Sons and daughters coexist as Asabah bi-ghayrihi (2:1). One daughter takes 1/2; two or more daughters share 2/3.',
      'Parents take 1/6 each with children; with no descendants and <2 siblings, mother takes 1/3 (except 1/3 of remainder in Umariyyatayn).',
      'Two or more siblings of any type (even if blocked by the father) reduce the mother from 1/3 to 1/6.',
      'Human debts precede bequests; under Hanafi fiqh, huquq Allah (e.g., unpaid Zakah) lapse at death unless bequeathed inside 1/3.',
    ],
    scholarlyDisagreements: [
      'Ibn Abbas held 2/3 requires 3+ daughters, mother reduction requires 3+ siblings, and mother takes 1/3 of whole estate in Umariyyatayn; all four Sunni schools (including Hanafis) adopt 2+ daughters, 2+ siblings, and 1/3 of remainder in Umariyyatayn.',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-QUR-003',
    surahNumber: 4,
    ayahNumber: 12,
    referenceLabel: 'Surah An-Nisa 4:12',
    arabicUthmani:
      '۞ وَلَكُمْ نِصْفُ مَا تَرَكَ أَزْوَٰجُكُمْ إِن لَّمْ يَكُن لَّهُنَّ وَلَدٌ ۚ فَإِن كَانَ لَهُنَّ وَلَدٌ فَلَكُمُ ٱلرُّبُعُ مِمَّا تَرَكْنَ ۚ مِنۢ بَعْدِ وَصِيَّةٍ يُوصِينَ بِهَآ أَوْ دَيْنٍ ۚ وَلَهُنَّ ٱلرُّبُعُ مِمَّا تَرَكْتُمْ إِن لَّمْ يَكُن لَّكُمْ وَلَدٌ ۚ فَإِن كَانَ لَكُمْ وَلَدٌ فَلَهُنَّ ٱلثُّمُنُ مِمَّا تَرَكْتُم ۚ مِّنۢ بَعْدِ وَصِيَّةٍ تُوصُونَ بِهَآ أَوْ دَيْنٍ ۗ وَإِن كَانَ رَجُلٌ يُورَثُ كَلَـٰلَةً أَوِ ٱمْرَأَةٌ وَلَهُۥٓ أَخٌ أَوْ أُخْتٌ فَلِكُلِّ وَٰحِدٍ مِّنْهُمَا ٱلسُّدُسُ ۚ فَإِن كَانُوٓا۟ أَكْثَرَ مِن ذَٰلِكَ فَهُمْ شُرَكَآءُ فِى ٱلثُّلُثِ ۚ مِنۢ بَعْدِ وَصِيَّةٍ يُوصَىٰ بِهَآ أَوْ دَيْنٍ غَيْرَ مُضَآرٍّ ۚ وَصِيَّةً مِّنَ ٱللَّهِ ۗ وَٱللَّهُ عَلِيمٌ حَلِيمٌ',
    englishSahihInternational:
      'And for you is half of what your wives leave if they have no child. But if they have a child, for you is one fourth of what they leave, after any bequest they [may have] made or debt. And for them [i.e., the wives] is one fourth if you leave no child. But if you leave a child, then for them is an eighth of what you leave, after any bequest you [may have] made or debt. And if a man or woman leaves neither ascendants nor descendants but has a brother or a sister, then for each one of them is a sixth. But if they are more than two, they share a third, after any bequest which was made or debt, as long as there is no detriment [caused]. [This is] an ordinance from Allāh, and Allāh is Knowing and Forbearing.',
    legalClarificationNote:
      'Sahih International renders "akthara min dhalika" as "more than two", whereas in Arabic and unanimous juristic consensus it means "more than that" (more than the single sibling just mentioned — i.e., two or more uterine siblings share 1/3 equally).',
    hanafiKeyPoints: [
      'Husband takes 1/2 (no child/agnatic grandchild) or 1/4 (with child/agnatic grandchild). Wife/wives share 1/4 or 1/8.',
      'One uterine sibling in kalalah takes 1/6; two or more share 1/3 equally (1:1 male and female).',
      'Spouses do not receive Radd when blood-related sharers, Asabah, or Dhawu al-Arham exist.',
      'In Al-Mushtarakah (husband, mother, 2+ uterine siblings, full brother), Hanafi fiqh awards 0 to the full brother.',
    ],
    scholarlyDisagreements: [
      'Al-Mushtarakah: Hanafis and Hanbalis give 1/3 exclusively to uterine siblings (full brothers get 0); Malikis and Shafiis share the 1/3 equally across uterine and full brothers.',
    ],
    verificationStatus: SOURCE_BACKED,
  },
  {
    ruleId: 'ILF-QUR-004',
    surahNumber: 4,
    ayahNumber: 176,
    referenceLabel: 'Surah An-Nisa 4:176',
    arabicUthmani:
      'يَسْتَفْتُونَكَ قُلِ ٱللَّهُ يُفْتِيكُمْ فِى ٱلْكَلَـٰلَةِ ۚ إِنِ ٱمْرُؤٌا۟ هَلَكَ لَيْسَ لَهُۥ وَلَدٌ وَلَهُۥٓ أُخْتٌ فَلَهَا نِصْفُ مَا تَرَكَ ۚ وَهُوَ يَرِثُهَآ إِن لَّمْ يَكُن لَّهَا وَلَدٌ ۚ فَإِن كَانَتَا ٱثْنَتَيْنِ فَلَهُمَا ٱلثُّلُثَانِ مِمَّا تَرَكَ ۚ وَإِن كَانُوٓا۟ إِخْوَةً رِّجَالًا وَنِسَآءً فَلِلذَّكَرِ مِثْلُ حَظِّ ٱلْأُنثَيَيْنِ ۗ يُبَيِّنُ ٱللَّهُ لَكُمْ أَن تَضِلُّوا۟ ۗ وَٱللَّهُ بِكُلِّ شَىْءٍ عَلِيمٌۢ',
    englishSahihInternational:
      'They request from you a [legal] ruling. Say, "Allāh gives you a ruling concerning one having neither descendants nor ascendants [as heirs]." If a man dies, leaving no child but [only] a sister, she will have half of what he left. And he inherits from her if she [dies and] has no child. But if there are two sisters [or more], they will have two thirds of what he left. If there are both brothers and sisters, the male will have the share of two females. Allāh makes clear to you [His law], lest you go astray. And Allāh is Knowing of all things.',
    hanafiKeyPoints: [
      'Governs full and consanguine siblings in kalalah (1 sister = 1/2; 2+ sisters = 2/3; mixed brothers/sisters = Asabah bi-ghayrihi 2:1).',
      'Adopted Hanafi fatwa (Imam Abu Hanifah, following Abu Bakr al-Siddiq): True Grandfather completely blocks all siblings.',
      'Full Sister with Daughter/Son\'s Daughter becomes Asabah ma\'a al-ghayr and blocks consanguine siblings/nephews/uncles.',
    ],
    scholarlyDisagreements: [
      'Grandfather with siblings: Imam Abu Yusuf and Imam Muhammad al-Shaybani (agreeing with Zayd ibn Thabit and the other 3 Sunni schools) held the grandfather shares with full/consanguine siblings; Hanafi fatwa follows Imam Abu Hanifah.',
    ],
    verificationStatus: SOURCE_BACKED,
  },
];
