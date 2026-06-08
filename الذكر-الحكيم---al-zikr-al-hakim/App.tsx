import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SurahList from './components/SurahList';
import SurahView from './components/SurahView';
import GeminiChat from './components/GeminiChat';
import { AppView, Chapter, AppLanguage, AppTheme, CustomThemeConfig } from './types';
import { fetchChapters } from './services/quranApi';
import { Search, Sparkles } from './components/Icons';
import { UI_TRANSLATIONS } from './services/translations';

function App() {
  // Global States with local storage initialization
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingChapters, setIsLoadingChapters] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [language, setLanguage] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('al_bayan_language');
    return (saved as AppLanguage) || AppLanguage.ENG;
  });

  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('al_bayan_theme');
    return (saved as AppTheme) || AppTheme.EMERALD;
  });

  const [customTheme, setCustomTheme] = useState<CustomThemeConfig>(() => {
    const saved = localStorage.getItem('al_bayan_custom_theme');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // use default if parsing fails
      }
    }
    return { accent: '#10b981', bgMode: 'light' };
  });

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS[AppLanguage.ENG];

  useEffect(() => {
    const loadChapters = async () => {
      setIsLoadingChapters(true);
      const data = await fetchChapters();
      setChapters(data);
      setIsLoadingChapters(false);
    };
    loadChapters();
  }, []);

  // Save language preference to LocalStorage
  useEffect(() => {
    localStorage.setItem('al_bayan_language', language);
  }, [language]);

  // Theme Live Customizer Engine (Dynamic CSS property synchronization)
  useEffect(() => {
    localStorage.setItem('al_bayan_theme', theme);
    localStorage.setItem('al_bayan_custom_theme', JSON.stringify(customTheme));

    const applyThemeColors = () => {
      let primary = '#059669'; // Emerald default
      let primaryHover = '#047857';
      let primaryLight = '#ecfdf5';
      let bg = '#f8fafc';
      let card = '#ffffff';
      let textPrimary = '#0f172a';
      let textSecondary = '#475569';
      let border = '#e2e8f0';
      let cardBorder = '#f1f5f9';

      switch (theme) {
        case AppTheme.EMERALD:
          primary = '#059669';
          primaryHover = '#047857';
          primaryLight = '#ecfdf5';
          bg = '#f8fafc';
          card = '#ffffff';
          textPrimary = '#0f172a';
          textSecondary = '#475569';
          border = '#e2e8f0';
          cardBorder = '#f1f5f9';
          break;
        case AppTheme.ROYAL_OUD:
          primary = '#b55812'; // Rich Sand Oud Amber
          primaryHover = '#92400e';
          primaryLight = '#fffbeb'; // Soft golden glow
          bg = '#fbf8f3'; // Sand parchment
          card = '#ffffff';
          textPrimary = '#2e251e';
          textSecondary = '#6b5e54';
          border = '#e8dec9';
          cardBorder = '#f5ede0';
          break;
        case AppTheme.MIDNIGHT:
          primary = '#6366f1'; // Starry midnight indigo
          primaryHover = '#4f46e5';
          primaryLight = '#1e1b4b'; // Deep background glow container
          bg = '#080d1a'; // Velvet space black
          card = '#111827'; // Dark slate card
          textPrimary = '#f3f4f6';
          textSecondary = '#9ca3af';
          border = '#1f2937';
          cardBorder = '#374151';
          break;
        case AppTheme.IVORY:
          primary = '#0f766e'; // Alabaster teal
          primaryHover = '#115e59';
          primaryLight = '#f0fdfa';
          bg = '#fafaf9'; // Crisp clean ivory
          card = '#ffffff';
          textPrimary = '#1c1917';
          textSecondary = '#78716c';
          border = '#ececec';
          cardBorder = '#f5f5f4';
          break;
        case AppTheme.CUSTOM:
          primary = customTheme.accent;
          primaryHover = customTheme.accent + 'dd'; // Alpha or slightly darker
          primaryLight = customTheme.accent + '15'; // 8% transparency
          
          if (customTheme.bgMode === 'light') {
            bg = '#f8fafc';
            card = '#ffffff';
            textPrimary = '#0f172a';
            textSecondary = '#475569';
            border = '#e2e8f0';
            cardBorder = '#f1f5f9';
          } else if (customTheme.bgMode === 'warm') {
            bg = '#faf6f0';
            card = '#ffffff';
            textPrimary = '#252522';
            textSecondary = '#6d6d63';
            border = '#e2ddd5';
            cardBorder = '#f3ece3';
          } else { // dark
            bg = '#0a0f1d';
            card = '#141a2b';
            textPrimary = '#f3f4f6';
            textSecondary = '#9aa2b3';
            border = '#1e293b';
            cardBorder = '#2d3748';
          }
          break;
      }

      // Sync variables instantly to root element stylesheets
      const root = document.documentElement;
      root.style.setProperty('--theme-primary', primary);
      root.style.setProperty('--theme-primary-hover', primaryHover);
      root.style.setProperty('--theme-primary-light', primaryLight);
      root.style.setProperty('--theme-bg', bg);
      root.style.setProperty('--theme-card', card);
      root.style.setProperty('--theme-text-primary', textPrimary);
      root.style.setProperty('--theme-text-secondary', textSecondary);
      root.style.setProperty('--theme-border', border);
      root.style.setProperty('--theme-card-border', cardBorder);
    };

    applyThemeColors();
  }, [theme, customTheme]);

  const filteredChapters = chapters.filter(c => 
    c.name_simple.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.translated_name.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toString() === searchQuery
  );

  const handleSelectChapter = (chapter: Chapter) => {
    setSelectedChapter(chapter);
    setCurrentView(AppView.SURAH);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    if (view === AppView.HOME) {
      setSelectedChapter(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isRTL = language === AppLanguage.AR;

  return (
    <div className="min-h-screen bg-theme-main text-theme-primary pb-10 theme-transition" dir={isRTL ? 'rtl' : 'ltr'}>
      <Header 
        onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
        currentView={currentView}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onThemeChange={setTheme}
        customTheme={customTheme}
        onCustomThemeChange={setCustomTheme}
      />

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="absolute top-16 left-0 right-0 bg-theme-card border-b border-theme-border p-4 shadow-xl animate-in slide-in-from-top-3 theme-transition" onClick={e => e.stopPropagation()}>
             <nav className="flex flex-col gap-2">
               <button 
                 onClick={() => handleNavigate(AppView.HOME)} 
                 className="p-3 text-left rounded-xl hover:bg-theme-main font-bold text-theme-primary transition-colors theme-transition"
               >
                 📖 {t.tab_read}
               </button>
               <button 
                 onClick={() => handleNavigate(AppView.AI_CHAT)} 
                 className="p-3 text-left rounded-xl hover:bg-theme-main font-bold text-theme-primary transition-colors theme-transition"
               >
                 ✨ {t.tab_companion}
               </button>
             </nav>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Beautiful Hero Banner section (Home Only) */}
        {currentView === AppView.HOME && !searchQuery && (
          <div 
            className="mb-12 text-center py-12 px-6 rounded-3xl text-white shadow-xl relative overflow-hidden theme-transition"
            style={{ 
              background: `linear-gradient(135deg, var(--theme-primary) 0%, #1e293b 120%)` 
            }}
          >
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-xs sm:text-sm font-bold tracking-widest text-[#f0fdf4] uppercase mb-2 bg-white/10 px-3 py-1 rounded-full inline-block">
                {t.hero_title_small}
              </h2>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 tracking-tight font-serif drop-shadow-sm leading-tight">
                {t.hero_title}
              </h1>
              <p className="text-[#f0fdf4] text-sm sm:text-base md:text-lg mb-6 leading-relaxed opacity-95">
                {t.hero_text}
              </p>
              <div className="flex justify-center gap-4">
                <button 
                  onClick={() => handleNavigate(AppView.AI_CHAT)}
                  className="px-6 py-3 bg-white text-theme-accent font-extrabold text-sm sm:text-base rounded-full hover:bg-theme-accent-light/95 transition-all shadow-md active:scale-95 duration-200 cursor-pointer"
                >
                  {t.ask_ai}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Application Views */}
        {currentView === AppView.HOME && (
          <>
            {/* Elegant Search Bar */}
            <div className="relative max-w-xl mx-auto mb-10 group">
              <div className={`absolute inset-y-0 ${isRTL ? 'right-0 pr-4' : 'left-0 pl-4'} flex items-center pointer-events-none text-theme-secondary group-focus-within:text-theme-accent transition-colors theme-transition`}>
                <Search size={20} />
              </div>
              <input
                type="text"
                className={`block w-full py-4 bg-theme-card border border-theme-border rounded-2xl leading-5 placeholder-theme-secondary focus:outline-none focus:ring-2 focus:ring-theme-primary/10 focus:border-theme-accent text-theme-primary transition-all shadow-sm theme-transition ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'}`}
                placeholder={t.search_placeholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {filteredChapters.length === 0 && !isLoadingChapters && (
              <div className="text-center py-10 text-theme-secondary font-semibold">
                {t.no_surahs} "{searchQuery}"
              </div>
            )}

            <SurahList 
              chapters={filteredChapters} 
              onSelectChapter={handleSelectChapter} 
              isLoading={isLoadingChapters}
              language={language}
            />
          </>
        )}

        {currentView === AppView.SURAH && selectedChapter && (
          <SurahView 
            chapter={selectedChapter} 
            onBack={() => handleNavigate(AppView.HOME)} 
            language={language}
          />
        )}

        {currentView === AppView.AI_CHAT && (
          <GeminiChat language={language} />
        )}

        {currentView === AppView.SEARCH && (
          <div className="text-center py-20 bg-theme-card border border-theme-border rounded-3xl max-w-2xl mx-auto px-6 shadow-md theme-transition">
            <h2 className="text-2xl font-bold text-theme-primary mb-4 flex items-center justify-center gap-2">
              🔍 {t.deep_search}
            </h2>
            <p className="text-theme-secondary text-sm md:text-base mb-8 max-w-md mx-auto leading-relaxed">
              {t.coming_soon}
            </p>
            <button 
              onClick={() => handleNavigate(AppView.HOME)} 
              className="px-5 py-2 text-white bg-theme-accent hover:bg-theme-accent-hover text-sm font-bold rounded-xl shadow transition-colors cursor-pointer theme-transition"
            >
              ↩️ {t.back_to_list}
            </button>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
