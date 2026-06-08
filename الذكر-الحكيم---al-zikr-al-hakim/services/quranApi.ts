import { Chapter, Verse, AppLanguage } from '../types';

const BASE_URL = 'https://api.quran.com/api/v4';

const LANGUAGE_TRANSLATION_MAP: Record<AppLanguage, number> = {
  [AppLanguage.ENG]: 131, // Saheeh International
  [AppLanguage.AR]: 169,  // Tafsir Muyassar (Arabic simplified explanation)
  [AppLanguage.HIN]: 122, // Suhel Farooq Khan & Saifur Rahman Nadwi
  [AppLanguage.BANG]: 161 // Taisirul Quran
};

export const fetchChapters = async (): Promise<Chapter[]> => {
  try {
    const response = await fetch(`${BASE_URL}/chapters`);
    if (!response.ok) throw new Error('Failed to fetch chapters');
    const data = await response.json();
    return data.chapters || [];
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const fetchVerses = async (chapterId: number, language: AppLanguage = AppLanguage.ENG): Promise<Verse[]> => {
  try {
    const translationId = LANGUAGE_TRANSLATION_MAP[language] || 131;
    const response = await fetch(
      `${BASE_URL}/verses/by_chapter/${chapterId}?language=en&words=false&translations=${translationId}&fields=text_uthmani&per_page=300`
    );
    if (!response.ok) throw new Error('Failed to fetch verses');
    const data = await response.json();
    return data.verses || [];
  } catch (error) {
    console.error(error);
    return [];
  }
};


export const getAudioUrl = async (chapterId: number): Promise<string | null> => {
  try {
    // 7 is Mishary Rashid Alafasy
    const response = await fetch(`${BASE_URL}/chapter_recitations/7/${chapterId}`);
    if (!response.ok) throw new Error('Failed to fetch audio');
    const data = await response.json();
    return data.audio_file?.audio_url || null;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export interface TafsirInfo {
  id: number;
  name: string;
  name_ar: string;
  author: string;
  author_ar: string;
  book: string;
  book_ar: string;
}

export const CLASSICAL_TAFSIRS: TafsirInfo[] = [
  {
    id: 91,
    name: "Tafsir Al-Sa'di",
    name_ar: "تفسير السعدي",
    author: "Sheikh Abdur-Rahman as-Sa'di",
    author_ar: "الشيخ عبد الرحمن السعدي",
    book: "Taysir al-Karim al-Rahman",
    book_ar: "تيسير الكريم الرحمن في تفسير كلام المنان"
  },
  {
    id: 169,
    name: "Tafsir Ibn Kathir",
    name_ar: "تفسير ابن كثير",
    author: "Imam Ibn Kathir",
    author_ar: "الحافظ ابن كثير",
    book: "Tafsir al-Qur'an al-Azim",
    book_ar: "تفسير القرآن العظيم"
  },
  {
    id: 16,
    name: "Tafsir Al-Muyassar",
    name_ar: "التفسير الميسر",
    author: "King Fahd Holy Quran Printing Complex",
    author_ar: "مجمع الملك فهد لطباعة المصحف الشريف",
    book: "Al-Tafsir Al-Muyassar",
    book_ar: "التفسير الميسر"
  },
  {
    id: 94,
    name: "Tafsir Al-Baghawy",
    name_ar: "تفسير البغوي",
    author: "Imam Al-Baghawy",
    author_ar: "الإمام البغوي",
    book: "Ma'alim at-Tanzil",
    book_ar: "معالم التنزيل"
  },
  {
    id: 170,
    name: "Tafsir Al-Jalalayn",
    name_ar: "تفسير الجلالين",
    author: "Al-Mahalli & Al-Suyuti",
    author_ar: "الجلال المحلي والجلال السيوطي",
    book: "Tafsir al-Jalalayn",
    book_ar: "تفسير الجلالين"
  },
  {
    id: 90,
    name: "Tafsir Al-Qurtubi",
    name_ar: "تفسير القرطبي",
    author: "Imam Al-Qurtubi",
    author_ar: "الإمام القرطبي",
    book: "Al-Jami' li-Ahkam al-Qur'an",
    book_ar: "الجامع لأحكام القرآن"
  },
  {
    id: 93,
    name: "Tafsir Al-Tabari",
    name_ar: "تفسير الطبري",
    author: "Imam Al-Tabari",
    author_ar: "الإمام الطبري",
    book: "Jami' al-Bayan",
    book_ar: "جامع البيان عن تأويل آي القرآن"
  }
];

export const fetchTafsir = async (tafsirId: number, verseKey: string): Promise<string> => {
  try {
    const response = await fetch(`${BASE_URL}/quran/tafsirs/${tafsirId}/by_ayah/${verseKey}`);
    if (!response.ok) throw new Error('Failed to fetch tafsir');
    const data = await response.json();
    return data.tafsir?.text || "";
  } catch (error) {
    console.error(`Error fetching tafsir ${tafsirId} for ${verseKey}`, error);
    throw error;
  }
};

export const fetchChapterTafsir = async (tafsirId: number, chapterId: number): Promise<Record<string, string>> => {
  try {
    const response = await fetch(`${BASE_URL}/quran/tafsirs/${tafsirId}?chapter_number=${chapterId}`);
    if (!response.ok) throw new Error('Failed to fetch chapter tafsir');
    const data = await response.json();
    const tafsirs = data.tafsirs || [];
    const resultMap: Record<string, string> = {};
    tafsirs.forEach((item: any) => {
      resultMap[item.verse_key] = item.text || "";
    });
    return resultMap;
  } catch (error) {
    console.error(`Error fetching chapter tafsir ${tafsirId} for chapter ${chapterId}`, error);
    return {};
  }
};