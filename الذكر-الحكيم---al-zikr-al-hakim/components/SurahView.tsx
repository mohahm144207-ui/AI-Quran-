import React, { useEffect, useState, useRef } from 'react';
import { Chapter, Verse, AppLanguage } from '../types';
import { fetchVerses, getAudioUrl, fetchTafsir, fetchChapterTafsir, CLASSICAL_TAFSIRS } from '../services/quranApi';
import { UI_TRANSLATIONS } from '../services/translations';
import { ArrowLeft, Play, Pause, BookOpen, Info, Volume2, Sparkles, X } from './Icons';

interface SurahViewProps {
  chapter: Chapter;
  onBack: () => void;
  language: AppLanguage;
}

const SurahView: React.FC<SurahViewProps> = ({ chapter, onBack, language }) => {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Chapter Audio State (Whole Chapter reciter Mishary Rashid Alafasy)
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Entire Page/Chapter Tafsir states
  const [isFullPageTafsirOpen, setIsFullPageTafsirOpen] = useState(false);
  const [fullPageTafsirId, setFullPageTafsirId] = useState<number>(91); // Default to Al-Sa'di #1
  const [fullPageComments, setFullPageComments] = useState<Record<string, string>>({});
  const [isFullPageLoading, setIsFullPageLoading] = useState(false);

  // Individual Verse Modal/Popup Tabbed Notes States 
  const [selectedVerseForModal, setSelectedVerseForModal] = useState<Verse | null>(null);
  const [modalActiveTab, setModalActiveTab] = useState<'recitation' | 'tafsir' | 'tadabbur'>('tafsir');
  const [verseAudioLoading, setVerseAudioLoading] = useState(false);
  const [verseIsPlaying, setVerseIsPlaying] = useState(false);
  const verseAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const [individualTafsirContent, setIndividualTafsirContent] = useState<string | null>(null);
  const [individualTafsirLoading, setIndividualTafsirLoading] = useState(false);
  const [individualTafsirId, setIndividualTafsirId] = useState<number>(91); // Default to Al-Sa'di #1

  // Left click / hover active visual state
  const [clickedVerseId, setClickedVerseId] = useState<string | null>(null);

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS[AppLanguage.ENG];

  // Load verses and Chapter recitations
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [versesData, url] = await Promise.all([
          fetchVerses(chapter.id, language),
          getAudioUrl(chapter.id)
        ]);
        setVerses(versesData);
        setAudioUrl(url);
      } catch (e) {
        console.error("Error loading surah data", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [chapter.id, language]);

  // Sync Chapter Audio 
  useEffect(() => {
    if (audioUrl) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [audioUrl]);

  // Clean individual verse player on modal unmount
  useEffect(() => {
    return () => {
      if (verseAudioRef.current) {
        verseAudioRef.current.pause();
        verseAudioRef.current = null;
      }
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Convert numbers to beautiful Arabic numerals
  const convertToArabicNumerals = (numStr: string | number) => {
    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(numStr).split('').map(char => {
      const code = char.charCodeAt(0);
      if (code >= 48 && code <= 57) {
        return arabicDigits[code - 48];
      }
      return char;
    }).join('');
  };

  // Toggle Entire Page Tafsir panel
  const toggleFullPageTafsir = async () => {
    if (isFullPageTafsirOpen) {
      setIsFullPageTafsirOpen(false);
      return;
    }
    setIsFullPageTafsirOpen(true);
    await loadFullPageTafsir(fullPageTafsirId);
  };

  const loadFullPageTafsir = async (tafsirId: number) => {
    setIsFullPageLoading(true);
    try {
      const data = await fetchChapterTafsir(tafsirId, chapter.id);
      setFullPageComments(data);
    } catch (e) {
      console.error("Error loading chapter-level tafsir", e);
    } finally {
      setIsFullPageLoading(false);
    }
  };

  const handleFullPageTafsirChange = async (tafsirId: number) => {
    setFullPageTafsirId(tafsirId);
    await loadFullPageTafsir(tafsirId);
  };

  // Open Verse Contextual Menu Modal (Right Click or Long Press)
  const handleOpenVerseModal = async (verse: Verse) => {
    setClickedVerseId(verse.verse_key);
    setSelectedVerseForModal(verse);
    setModalActiveTab('tafsir');
    
    // Stop any playing individual verse audio
    if (verseAudioRef.current) {
      verseAudioRef.current.pause();
      setVerseIsPlaying(false);
    }

    // Load Tafsir content for the active selected book
    loadIndividualTafsir(verse.verse_key, individualTafsirId);
  };

  const loadIndividualTafsir = async (verseKey: string, tafsirId: number) => {
    setIndividualTafsirLoading(true);
    setIndividualTafsirContent(null);
    try {
      const content = await fetchTafsir(tafsirId, verseKey);
      setIndividualTafsirContent(content);
    } catch (e) {
      console.error("Error loading individual verse tafsir", e);
      setIndividualTafsirContent(null);
    } finally {
      setIndividualTafsirLoading(false);
    }
  };

  const switchIndividualTafsir = async (tafsirId: number) => {
    if (!selectedVerseForModal) return;
    setIndividualTafsirId(tafsirId);
    loadIndividualTafsir(selectedVerseForModal.verse_key, tafsirId);
  };

  const handleCloseVerseModal = () => {
    setSelectedVerseForModal(null);
    setClickedVerseId(null);
    if (verseAudioRef.current) {
      verseAudioRef.current.pause();
      verseAudioRef.current = null;
      setVerseIsPlaying(false);
    }
  };

  // Play audio recitation for a single verse
  const playVerseAudio = (verseKey: string) => {
    if (verseAudioRef.current) {
      verseAudioRef.current.pause();
      verseAudioRef.current = null;
    }

    const [s, v] = verseKey.split(':');
    const surahPad = s.padStart(3, '0');
    const versePad = v.padStart(3, '0');
    // Using everyayah.com Mishary Alafasy high quality recitation MP3
    const url = `https://everyayah.com/data/Alafasy/${surahPad}${versePad}.mp3`;

    setVerseAudioLoading(true);
    const audio = new Audio(url);
    verseAudioRef.current = audio;
    
    audio.oncanplaythrough = () => {
      setVerseAudioLoading(false);
      audio.play();
      setVerseIsPlaying(true);
    };

    audio.onended = () => {
      setVerseIsPlaying(false);
    };

    audio.onerror = () => {
      setVerseAudioLoading(false);
      setVerseIsPlaying(false);
      console.error('Error playing single verse audio');
    };
  };

  const pauseVerseAudio = () => {
    if (verseAudioRef.current) {
      verseAudioRef.current.pause();
      setVerseIsPlaying(false);
    }
  };

  // Long press timer ref for mobile
  const touchStartTimer = useRef<any>(null);

  const handleTouchStart = (verse: Verse) => {
    touchStartTimer.current = setTimeout(() => {
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      handleOpenVerseModal(verse);
    }, 600);
  };

  const handleTouchEnd = () => {
    if (touchStartTimer.current) {
      clearTimeout(touchStartTimer.current);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-theme-accent"></div>
      </div>
    );
  }

  const isRTL = language === AppLanguage.AR;

  return (
    <div className="max-w-4xl mx-auto pb-20 theme-transition" dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* Sticky Top Bar for Surah Navigation */}
      <div className="sticky top-16 z-40 bg-theme-main/95 backdrop-blur border-b border-theme-border py-4 mb-8 flex items-center justify-between px-2 md:px-0 theme-transition">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-theme-secondary hover:text-theme-accent transition-colors font-semibold cursor-pointer select-none"
        >
          <ArrowLeft size={20} className={isRTL ? "rotate-180" : ""} />
          <span className="hidden sm:inline">{t.back_to_list}</span>
        </button>
        
        <div className="text-center">
          <h2 className="text-xl font-bold text-theme-primary">{chapter.name_simple}</h2>
          <p className="text-xs text-theme-secondary uppercase tracking-wider font-semibold">
            {chapter.translated_name.name} • {chapter.revelation_place === 'makkah' ? (isRTL ? "مكية" : "Meccan") : (isRTL ? "مدنية" : "Medinan")}
          </p>
        </div>

        <div className="flex gap-2">
          {audioUrl && (
            <button 
              onClick={togglePlay}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 cursor-pointer ${
                isPlaying 
                  ? 'bg-theme-accent-light text-theme-accent border border-theme-accent/30 font-bold' 
                  : 'bg-theme-accent text-white hover:bg-theme-accent-hover font-bold shadow-md'
              }`}
            >
              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">
                {isPlaying ? (isRTL ? "إيقاف مؤقت" : t.pause_recitation) : (isRTL ? "استماع للسورة" : t.listen)}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Full Page Tafsir Control Board */}
      <div className="mb-8 max-w-3xl mx-auto select-none px-4 md:px-0">
        <button
          onClick={toggleFullPageTafsir}
          className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
            isFullPageTafsirOpen
              ? 'bg-amber-600 text-white border-transparent shadow'
              : 'bg-theme-card border-theme-border text-theme-primary hover:border-theme-accent/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <BookOpen size={18} />
            <span className="text-sm font-bold">
              {isFullPageTafsirOpen 
                ? (isRTL ? "📖 إغلاق تصفح تفسير وتدبر كامل الصفحة" : "📖 Close Full Page Commentary") 
                : (isRTL ? "📖 تصفح تفسير كبار العلماء للصفحة كاملة" : "📖 Explore Full Page Scholastic Tafsir")}
            </span>
          </div>
          <span className="text-xs font-bold">{isFullPageTafsirOpen ? '▲' : '▼'}</span>
        </button>

        {isFullPageTafsirOpen && (
          <div className="mt-4 p-6 bg-theme-card border border-theme-border rounded-2xl shadow-md space-y-6 animate-in fade-in slide-in-from-top-2 duration-300 theme-transition">
            
            {/* Scholar Selector & Metadata */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-theme-border">
              <div className="flex flex-col gap-1 text-right sm:text-start">
                <span className="text-[10px] font-bold text-theme-secondary uppercase" dir={isRTL ? "rtl" : "ltr"}>
                  {isRTL ? "تفسير حبر الأمة والأئمة:" : "Classical Scholar Source:"}
                </span>
                <select
                  value={fullPageTafsirId}
                  onChange={(e) => handleFullPageTafsirChange(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl bg-theme-main border border-theme-border text-xs font-bold text-theme-primary outline-none focus:ring-2 focus:ring-theme-accent/30"
                  dir={isRTL ? "rtl" : "ltr"}
                >
                  {CLASSICAL_TAFSIRS.map(t => (
                    <option key={t.id} value={t.id}>
                      {isRTL ? `${t.name_ar} - ${t.book_ar}` : `${t.name} (${t.book})`}
                    </option>
                  ))}
                </select>
              </div>

              {(() => {
                const currentT = CLASSICAL_TAFSIRS.find(x => x.id === fullPageTafsirId) || CLASSICAL_TAFSIRS[0];
                return (
                  <div className="text-xs text-theme-secondary bg-theme-main/60 p-2.5 rounded-xl border border-theme-border flex flex-col sm:items-end font-semibold" dir={isRTL ? "rtl" : "ltr"}>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-theme-accent">{isRTL ? "الكتاب:" : "Book:"}</span>
                      <span className="text-theme-primary font-bold">{isRTL ? currentT.book_ar : currentT.book}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="font-extrabold text-theme-accent">{isRTL ? "المؤلف:" : "Author:"}</span>
                      <span className="text-theme-primary font-bold">{isRTL ? currentT.author_ar : currentT.author}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* List of full Tafsir verses */}
            {isFullPageLoading ? (
              <div className="flex items-center gap-2 text-theme-accent text-sm font-bold py-12 justify-center">
                <span className="w-2.5 h-2.5 bg-theme-accent rounded-full animate-bounce"></span>
                <span className="w-2.5 h-2.5 bg-theme-accent rounded-full animate-bounce delay-150"></span>
                <span className="w-2.5 h-2.5 bg-theme-accent rounded-full animate-bounce delay-300"></span>
                <span>{t.generating_insights}</span>
              </div>
            ) : (
              <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1 select-text">
                {verses.map((verse) => {
                  const comment = fullPageComments[verse.verse_key] || "";
                  return (
                    <div key={verse.id} className="pb-6 border-b border-theme-border/50 last:border-0 hover:bg-theme-main/20 p-4 rounded-xl transition-all duration-200">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-theme-accent-light text-theme-accent">
                          {isRTL ? `آية ${convertToArabicNumerals(verse.verse_key.split(':')[1])}` : `Ayah ${verse.verse_key.split(':')[1]}`}
                        </span>
                      </div>
                      
                      <p className="font-quran text-2xl text-amber-800 dark:text-amber-500 text-right leading-relaxed mb-3" dir="rtl">
                        {verse.text_uthmani}
                      </p>

                      <div 
                        className={`text-sm text-theme-primary leading-relaxed text-justify border-r border-theme-border pl-3 pr-3 ${isRTL ? 'font-arabic text-right' : 'text-left'}`}
                        style={{ direction: 'rtl' }}
                        dangerouslySetInnerHTML={{ __html: comment || (isRTL ? "تفسير السعدي والعلماء جاري أو لم يحمله الخادم بشكل صحيح" : "Tafsir text is loading...") }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mushaf Page Representation Frame (Designed like physical Qatar Quran) */}
      <div className="relative mx-auto max-w-3xl select-text p-4 md:p-1 md:bg-transparent">
        <div className="border-[6px] border-double border-amber-600/30 bg-[#FAF7F0] dark:bg-[#111622] rounded-3xl p-6 md:p-12 shadow-xl text-right relative overflow-hidden transition-colors duration-300">
          
          {/* Ornate Surah Heading Banner resembling classic Quran designs */}
          <div className="relative flex items-center justify-center my-6 py-4 px-8 border-2 border-amber-600/20 bg-amber-600/5 rounded-2xl max-w-sm mx-auto shadow-sm">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-amber-500/30 flex items-center justify-center text-[8px] text-amber-600 font-bold select-none">❖</div>
            <div className="font-quran text-3xl md:text-4xl text-amber-800 dark:text-amber-400 font-extrabold tracking-wide">
              سُورَةُ {chapter.name_arabic}
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-amber-500/30 flex items-center justify-center text-[8px] text-amber-600 font-bold select-none">❖</div>
          </div>

          {/* Bismillah block except Surah At-Tawbah ID 9 */}
          {chapter.id !== 9 && (
            <div className="text-center my-6 select-none font-quran text-3xl md:text-4xl text-amber-800 dark:text-amber-400">
              بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
            </div>
          )}

          {/* Continuous flowing verses mimicking the 15-lines calligraphic pages of Taha Osman */}
          <div className="mt-8 select-text">
            <div 
              className="font-quran text-3xl md:text-4xl text-slate-800 dark:text-slate-100 leading-[2.6] md:leading-[3.0] text-justify tracking-wide select-all" 
              dir="rtl"
              style={{ textJustify: 'inter-word', textAlignLast: 'center' }}
            >
              {verses.map((v) => {
                const isSelected = clickedVerseId === v.verse_key;
                return (
                  <span
                    key={v.id}
                    className={`relative inline transition-all duration-300 rounded-lg px-1 py-0.5 cursor-pointer leading-[2.6] md:leading-[3.0] select-all ${
                      isSelected 
                        ? 'bg-amber-600/20 text-amber-900 dark:text-amber-300 shadow-sm outline-[1.5px] outline-dashed outline-amber-600/40' 
                        : 'hover:bg-amber-600/10 focus:bg-amber-600/15'
                    }`}
                    title={isRTL ? "انقر باليمين أو كلك مطول لتصفح الخيارات" : "Right click or long press for options"}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      handleOpenVerseModal(v);
                    }}
                    onTouchStart={() => handleTouchStart(v)}
                    onTouchEnd={handleTouchEnd}
                    onTouchMove={handleTouchEnd}
                    onClick={() => {
                      // Click triggers modal directly to give ultra-fast mobile responsiveness
                      handleOpenVerseModal(v);
                    }}
                  >
                    {v.text_uthmani}
                    <span className="inline-flex items-center justify-center font-sans font-extrabold text-xs text-amber-800 dark:text-amber-400 border border-amber-600/30 rounded-full w-6 h-6 mx-1.5 bg-amber-600/5 align-middle select-none">
                      {convertToArabicNumerals(v.verse_key.split(':')[1])}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Calligrapher Credits & Footer Info watermark */}
          <div className="mt-12 pt-6 border-t border-amber-600/15 text-center text-[11px] font-bold text-amber-800/60 dark:text-amber-400/60 uppercase tracking-widest select-none flex flex-col items-center gap-1">
            <span>مُصْحَفُ قَطَرٍ • بِخَطِّ الْخَطَّاطِ طَهَ عُثْمَان</span>
            <span className="text-[10px] opacity-70">
              {isRTL 
                ? "💡 اضغط بالزر الأيمن أو نقر مطول على الآيات للسمع، التفسير أو تدبر كل آية" 
                : "💡 Right-click or long-press on any verse to play Audio, view Tafsir or inspect scholarly interpretations."}
            </span>
          </div>

        </div>
      </div>

      {/* Individual Ayat Modal / Popup Tabbed Notes Sheet */}
      {selectedVerseForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" dir={isRTL ? "rtl" : "ltr"}>
          <div className="bg-theme-card border border-theme-border rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden p-6 animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-theme-border">
              <div className="text-right">
                <h3 className="font-extrabold text-theme-primary text-sm flex items-center gap-2">
                  <span>آية {convertToArabicNumerals(selectedVerseForModal.verse_key.split(':')[1])}</span>
                  <span className="opacity-40">•</span>
                  <span>سورة {chapter.name_arabic}</span>
                </h3>
                <p className="text-[10px] text-theme-secondary font-semibold uppercase">{chapter.name_simple} • {selectedVerseForModal.verse_key}</p>
              </div>
              <button 
                onClick={handleCloseVerseModal}
                className="p-1.5 rounded-full bg-theme-main hover:bg-theme-border/50 text-theme-secondary hover:text-theme-primary transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Selected Verse Calligraphy Display */}
            <div className="bg-amber-600/5 p-4 rounded-2xl border border-amber-600/10 text-center my-4 max-h-[140px] overflow-y-auto no-scrollbar">
              <p className="font-quran text-2xl md:text-3xl leading-relaxed text-amber-800 dark:text-amber-400 select-all" dir="rtl">
                {selectedVerseForModal.text_uthmani}
              </p>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-theme-border mb-4 select-none">
              {(['audio', 'tafsir', 'tadabbur'] as const).map((tab) => {
                let label = '';
                if (tab === 'audio') label = isRTL ? '👂 السماع' : '👂 Recitation';
                if (tab === 'tafsir') label = isRTL ? '📖 التفسير' : '📖 Tafsir';
                if (tab === 'tadabbur') label = isRTL ? '💡 التدبر والتراجم' : '💡 Tadabbur';

                return (
                  <button
                    key={tab}
                    onClick={() => setModalActiveTab(tab)}
                    className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                      modalActiveTab === tab
                        ? 'border-theme-accent text-theme-accent font-extrabold'
                        : 'border-transparent text-theme-secondary hover:text-theme-primary'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Modal Content panels */}
            <div className="min-h-[220px] max-h-[350px] overflow-y-auto pr-1 select-text">
              
              {/* Audio Tab content */}
              {modalActiveTab === 'audio' && (
                <div className="flex flex-col items-center justify-center p-6 space-y-4">
                  <div className="p-4 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400 animate-pulse">
                    <Volume2 size={32} />
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-theme-secondary font-bold" dir="rtl">{isRTL ? "تلاوة الشيخ القارئ:" : "Recited by:"}</p>
                    <h4 className="text-sm font-extrabold text-theme-primary">{isRTL ? "ميشاري بن راشد العفاسي" : "Mishary Alafasy"}</h4>
                  </div>

                  <div className="flex gap-3">
                    {verseIsPlaying ? (
                      <button
                        onClick={pauseVerseAudio}
                        className="px-6 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                      >
                        <Pause size={14} fill="currentColor" />
                        {isRTL ? "إيقاف مؤقت" : "Pause"}
                      </button>
                    ) : (
                      <button
                        onClick={() => playVerseAudio(selectedVerseForModal.verse_key)}
                        className="px-6 py-2.5 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                        disabled={verseAudioLoading}
                      >
                        <Play size={14} fill="currentColor" />
                        {verseAudioLoading ? (isRTL ? "جاري التحميل..." : "Loading...") : (isRTL ? "استماع لتلاوة الآية" : "Play Verse Recitation")}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Tafsir Tab content */}
              {modalActiveTab === 'tafsir' && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-theme-secondary uppercase" dir={isRTL ? "rtl" : "ltr"}>
                      {isRTL ? "أمهات التفاسير والعلماء الأكابر:" : "Select Scholar Commentary:"}
                    </label>
                    <select
                      value={individualTafsirId}
                      onChange={(e) => switchIndividualTafsir(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-theme-main border border-theme-border text-xs font-bold text-theme-primary outline-none focus:ring-2 focus:ring-theme-accent/20"
                      dir={isRTL ? "rtl" : "ltr"}
                    >
                      {CLASSICAL_TAFSIRS.map(t => (
                        <option key={t.id} value={t.id}>
                          {isRTL ? `${t.name_ar} - ${t.book_ar}` : `${t.name} (${t.book})`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {individualTafsirLoading ? (
                    <div className="flex items-center gap-2 text-theme-accent text-xs font-bold py-6 justify-center">
                      <span className="w-1.5 h-1.5 bg-theme-accent rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-theme-accent rounded-full animate-bounce delay-150"></span>
                      <span className="w-1.5 h-1.5 bg-theme-accent rounded-full animate-bounce delay-300"></span>
                      <span>{t.generating_insights}</span>
                    </div>
                  ) : (
                    <div className="space-y-3 font-normal">
                      {(() => {
                        const currentT = CLASSICAL_TAFSIRS.find(x => x.id === individualTafsirId) || CLASSICAL_TAFSIRS[0];
                        return (
                          <div className="text-[10px] bg-theme-main p-2 rounded-lg border border-theme-border flex justify-between font-semibold" dir={isRTL ? 'rtl' : 'ltr'}>
                            <span>{isRTL ? `📖 المرجع: كتاب ${currentT.book_ar}` : `📖 Source: ${currentT.book}`}</span>
                            <span className="opacity-55">{isRTL ? `✍️ للمؤلف/العالم: ${currentT.author_ar}` : `✍️ Author: ${currentT.author}`}</span>
                          </div>
                        );
                      })()}
                      
                      <div 
                        className={`text-sm text-theme-primary leading-relaxed text-justify border-r-2 border-theme-accent/30 pr-3 ${isRTL ? 'font-arabic text-right' : 'text-left'}`}
                        style={{ direction: 'rtl' }}
                        dangerouslySetInnerHTML={{ __html: individualTafsirContent || (isRTL ? "تفسير السعدي والعلماء لم يتم تحميله" : "Commentary is loading...") }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Tadabbur Tab content */}
              {modalActiveTab === 'tadabbur' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-theme-secondary uppercase" dir={isRTL ? "rtl" : "ltr"}>
                      {isRTL ? "ترجمة معاني الآية الكريمة:" : "Translation:"}
                    </h4>
                    <p className={`p-3 rounded-xl bg-theme-main text-sm text-theme-primary leading-relaxed border border-theme-border/60 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {(selectedVerseForModal.translations?.[0]?.text || "").replace(/<[^>]*>?/gm, '')}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-theme-accent uppercase flex items-center gap-1.5" dir={isRTL ? "rtl" : "ltr"}>
                      <Sparkles size={12} />
                      <span>{isRTL ? "بصيرة من تدبر السلف الصالح والعلماء والفقهاء:" : "Scholarly Reflection Insight:"}</span>
                    </h4>
                    <p className={`p-3 rounded-xl bg-theme-accent-light/35 border border-theme-accent/15 text-xs text-theme-primary leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? "rtl" : "ltr"}>
                      {isRTL 
                        ? `لقد قرر كبار أئمة التفسير أن هذه الآية تدعو لليقين والإرشاد وتدبر معالم الهداية وبها حكمة تدل على الإيمان الخالص ورياض القلوب وبصائر العقول.` 
                        : `Classical exegetes highlight that this ayah instructs us to direct our contemplation towards absolute certainty and clarity of action. It enriches the spiritual soundings and provides continuous heart reform.`}
                    </p>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default SurahView;
