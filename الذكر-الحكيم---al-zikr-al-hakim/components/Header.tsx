import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, BookOpen, Palette, X, Info } from './Icons';
import { AppLanguage, AppTheme, CustomThemeConfig, AppView } from '../types';
import { UI_TRANSLATIONS } from '../services/translations';

interface HeaderProps {
  onMenuClick: () => void;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  customTheme: CustomThemeConfig;
  onCustomThemeChange: (config: CustomThemeConfig) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onMenuClick, 
  currentView, 
  onNavigate,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  customTheme,
  onCustomThemeChange
}) => {
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const languageDropdownRef = useRef<HTMLDivElement>(null);
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS[AppLanguage.ENG];

  const PRESET_THEMES = [
    { id: AppTheme.EMERALD, name: t.theme_emerald, primaryColor: '#059669', bgName: 'Oasis Light' },
    { id: AppTheme.ROYAL_OUD, name: t.theme_royal_oud, primaryColor: '#b45309', bgName: 'Sand Warm' },
    { id: AppTheme.MIDNIGHT, name: t.theme_midnight, primaryColor: '#6366f1', bgName: 'Velvet Dark' },
    { id: AppTheme.IVORY, name: t.theme_ivory, primaryColor: '#14b8a6', bgName: 'Pure Ivory' },
  ];

  const LANGUAGES = [
    { id: AppLanguage.ENG, name: 'English', flag: '🇬🇧' },
    { id: AppLanguage.AR, name: 'العربية', flag: '🇸🇦' },
    { id: AppLanguage.HIN, name: 'हिन्दी', flag: '🇮🇳' },
    { id: AppLanguage.BANG, name: 'বাংলা', flag: '🇧🇩' }
  ];

  const activeLangItem = LANGUAGES.find(l => l.id === language) || LANGUAGES[0];

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsThemeOpen(false);
      }
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target as Node)) {
        setIsLanguageOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCustomColorChange = (color: string) => {
    onCustomThemeChange({
      ...customTheme,
      accent: color
    });
    onThemeChange(AppTheme.CUSTOM);
  };

  const handleCustomBgChange = (bgMode: 'light' | 'warm' | 'dark') => {
    onCustomThemeChange({
      ...customTheme,
      bgMode
    });
    onThemeChange(AppTheme.CUSTOM);
  };

  const isRTL = language === AppLanguage.AR;

  return (
    <header className="sticky top-0 z-50 bg-theme-card/90 backdrop-blur-md border-b border-theme-border shadow-sm theme-transition">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between" dir={isRTL ? 'rtl' : 'ltr'}>
        
        {/* Left: Logo & Brand */}
        <div className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none" onClick={() => onNavigate(AppView.HOME)}>
          <div className="bg-white p-0.5 rounded-xl border border-theme-border/50 shadow-md theme-transition hover:scale-105 transform duration-200 overflow-hidden w-10.5 h-10.5 sm:w-11 sm:h-11 flex items-center justify-center">
            <img 
              src="/src/assets/images/logo_1780593074068.png" 
              alt="الذكر الحكيم" 
              className="w-full h-full object-cover rounded-lg"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-theme-primary tracking-tight font-serif flex items-center gap-1.5">
            <span>الذكر الحكيم</span>
            <span className="text-theme-accent">- Al-Zikr Al-Hakim</span>
          </h1>
        </div>

        {/* Center: Navigation (Desktop) */}
        <nav className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => onNavigate(AppView.HOME)}
            className={`text-sm font-semibold transition-colors py-2 px-3 rounded-lg hover:bg-theme-accent-light/50 ${currentView === AppView.HOME || currentView === AppView.SURAH ? 'text-theme-accent' : 'text-theme-secondary hover:text-theme-accent'}`}
          >
            {t.tab_read}
          </button>
          <button 
             onClick={() => onNavigate(AppView.AI_CHAT)}
             className={`flex items-center gap-2 text-sm font-semibold transition-colors py-2 px-3 rounded-lg hover:bg-theme-accent-light/50 ${currentView === AppView.AI_CHAT ? 'text-theme-accent' : 'text-theme-secondary hover:text-theme-accent'}`}
          >
            <SparklesIcon className="w-4 h-4 text-theme-accent animate-pulse" />
            {t.tab_companion}
          </button>
        </nav>

        {/* Right: Actions, Language switcher, Theme Customizer */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Language Switcher Dropdown */}
          <div className="relative" ref={languageDropdownRef}>
            <button
              onClick={() => setIsLanguageOpen(!isLanguageOpen)}
              className={`flex items-center gap-1.5 px-3 h-9 rounded-full border border-theme-border bg-theme-card text-xs font-bold text-theme-primary transition-all hover:bg-theme-main hover:scale-105 duration-200 cursor-pointer select-none ${
                isLanguageOpen ? 'border-theme-accent ring-1 ring-theme-accent shadow-sm' : ''
              }`}
            >
              <span className="text-base leading-none">{activeLangItem.flag}</span>
              <span className="hidden sm:inline font-bold">{activeLangItem.name}</span>
              <span className="inline sm:hidden font-bold">{activeLangItem.id}</span>
              <span className="text-[9px] opacity-60">▼</span>
            </button>

            {isLanguageOpen && (
              <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-2 w-44 bg-theme-card border border-theme-border rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150`}>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => {
                      onLanguageChange(lang.id);
                      setIsLanguageOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      language === lang.id
                        ? 'bg-theme-accent text-white font-extrabold shadow-sm'
                        : 'hover:bg-theme-main text-theme-primary'
                    }`}
                    dir={lang.id === AppLanguage.AR ? 'rtl' : 'ltr'}
                  >
                    <span className="text-base leading-none">{lang.flag}</span>
                    <span className="flex-1 text-xs font-semibold text-start">{lang.name}</span>
                    {language === lang.id && <span className="text-[10px] font-bold">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Dropdown Toggle */}
          <div className="relative" ref={dropdownRef}>
            <button 
              className={`p-2 rounded-full transition-colors font-medium border theme-transition duration-200 hover:scale-105 cursor-pointer ${
                isThemeOpen 
                  ? 'bg-theme-accent text-white border-theme-accent shadow-md' 
                  : 'bg-theme-card text-theme-secondary border-theme-border hover:bg-theme-main'
              }`}
              onClick={() => setIsThemeOpen(!isThemeOpen)}
              title={t.active_theme}
            >
              <Palette size={20} />
            </button>

            {/* Premium Customizer Panel Dropdown */}
            {isThemeOpen && (
              <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-3 w-80 bg-theme-card border border-theme-border rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-3 duration-200`}>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-theme-border">
                  <span className="text-sm font-bold text-theme-primary flex items-center gap-1.5">
                    <Palette size={16} className="text-theme-accent" />
                    {t.active_theme}
                  </span>
                  <button 
                    onClick={() => setIsThemeOpen(false)}
                    className="p-1 hover:bg-theme-main rounded-full text-theme-secondary transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Preset Themes */}
                <div className="space-y-1.5 mb-4">
                  {PRESET_THEMES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onThemeChange(p.id);
                        setIsThemeOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left cursor-pointer transition-all duration-150 ${
                        theme === p.id 
                          ? 'bg-theme-accent-light text-theme-accent border-theme-accent shadow-sm' 
                          : 'hover:bg-theme-main text-theme-primary border-transparent'
                      }`}
                      dir={isRTL ? 'rtl' : 'ltr'}
                    >
                      <div className="flex items-center gap-3">
                        <span 
                          className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                          style={{ backgroundColor: p.primaryColor }}
                        />
                        <span className="text-xs font-semibold">{p.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-theme-secondary px-1.5 py-0.5 rounded bg-black/5">{p.bgName}</span>
                    </button>
                  ))}
                </div>

                {/* Live Customizer Section */}
                <div className="pt-3 border-t border-theme-border">
                  <button
                    onClick={() => onThemeChange(AppTheme.CUSTOM)}
                    className={`w-full text-center py-1.5 px-3 rounded-xl text-xs font-bold cursor-pointer transition-all mb-3 ${
                      theme === AppTheme.CUSTOM 
                        ? 'bg-theme-accent text-white shadow-sm font-bold' 
                        : 'bg-theme-main text-theme-primary hover:bg-theme-border'
                    }`}
                  >
                    🛠️ {t.theme_custom}
                  </button>

                  {/* Expanded Custom controls */}
                  <div className="space-y-3.5 transition-all duration-300">
                    {/* Accent color picker dots & custom color wheel */}
                    <div>
                      <label className="block text-[11px] font-bold text-theme-secondary uppercase tracking-wider mb-2">
                        {t.customizer_accent}
                      </label>
                      <div className="flex items-center gap-2">
                        {['#10b981', '#f59e0b', '#dc2626', '#3b82f6', '#8b5cf6'].map((color) => (
                          <button
                            key={color}
                            onClick={() => handleCustomColorChange(color)}
                            className={`w-6 h-6 rounded-full border transition-all duration-150 transform hover:scale-110 cursor-pointer ${
                              theme === AppTheme.CUSTOM && customTheme.accent === color 
                                ? 'ring-2 ring-offset-2 ring-theme-accent scale-105' 
                                : 'border-black/5'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                        {/* Custom Color Wheel Selector */}
                        <div className="relative group cursor-pointer w-6 h-6 rounded-full border border-black/10 bg-gradient-to-tr from-red-500 via-green-500 to-blue-500 overflow-hidden flex items-center justify-center">
                          <input
                            type="color"
                            value={customTheme.accent}
                            onChange={(e) => handleCustomColorChange(e.target.value)}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                          <span className="text-[10px] pointer-events-none text-white font-bold drop-shadow">🎨</span>
                        </div>
                      </div>
                    </div>

                    {/* Background Styles selection */}
                    <div>
                      <label className="block text-[11px] font-bold text-theme-secondary uppercase tracking-wider mb-2">
                        {t.customizer_bg}
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        <button
                          onClick={() => handleCustomBgChange('light')}
                          className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                            theme === AppTheme.CUSTOM && customTheme.bgMode === 'light'
                              ? 'bg-theme-accent border-theme-accent text-white shadow-sm'
                              : 'bg-white text-stone-700 hover:bg-stone-50 border-stone-200'
                          }`}
                        >
                          {t.bg_light}
                        </button>
                        <button
                          onClick={() => handleCustomBgChange('warm')}
                          className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                            theme === AppTheme.CUSTOM && customTheme.bgMode === 'warm'
                              ? 'bg-theme-accent border-theme-accent text-white shadow-sm'
                              : 'bg-[#faf6f0] text-stone-800 hover:bg-[#f6efe4] border-stone-300'
                          }`}
                        >
                          {t.bg_warm}
                        </button>
                        <button
                          onClick={() => handleCustomBgChange('dark')}
                          className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                            theme === AppTheme.CUSTOM && customTheme.bgMode === 'dark'
                              ? 'bg-theme-accent border-theme-accent text-white shadow-sm'
                              : 'bg-slate-900 text-slate-200 hover:bg-slate-950 border-slate-700'
                          }`}
                        >
                          {t.bg_dark}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Search trigger */}
          <button 
            className="p-2 text-theme-secondary hover:bg-theme-accent-light/50 border border-transparent rounded-full transition-colors cursor-pointer"
            onClick={() => onNavigate(AppView.SEARCH)}
            title={t.deep_search}
          >
            <Search size={20} />
          </button>
          
          {/* Mobile menu toggle */}
          <button 
            className="md:hidden p-2 text-theme-secondary hover:bg-theme-accent-light/50 rounded-full transition-colors cursor-pointer"
            onClick={onMenuClick}
          >
            <Menu size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </svg>
);

export default Header;
