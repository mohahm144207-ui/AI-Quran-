import React from 'react';
import { Chapter, AppLanguage } from '../types';
import { UI_TRANSLATIONS } from '../services/translations';

interface SurahListProps {
  chapters: Chapter[];
  onSelectChapter: (chapter: Chapter) => void;
  isLoading: boolean;
  language: AppLanguage;
}

const SurahList: React.FC<SurahListProps> = ({ chapters, onSelectChapter, isLoading, language }) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS[AppLanguage.ENG];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
        {[...Array(9)].map((_, i) => (
          <div key={i} className="h-24 bg-theme-border/50 rounded-xl"></div>
        ))}
      </div>
    );
  }

  const isRTL = language === AppLanguage.AR;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" dir={isRTL ? 'rtl' : 'ltr'}>
      {chapters.map((chapter) => (
        <div 
          key={chapter.id}
          onClick={() => onSelectChapter(chapter)}
          className="group relative bg-theme-card border border-theme-border rounded-xl p-5 hover:shadow-lg hover:border-theme-accent transition-all duration-300 cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center w-12 h-12 bg-theme-main rounded-lg rotate-45 group-hover:bg-theme-accent-light group-hover:rotate-0 transition-all duration-300">
              <span className="text-sm font-bold text-theme-accent -rotate-45 group-hover:rotate-0 transition-transform duration-300">
                {chapter.id}
              </span>
            </div>
            <div className="text-left">
              <h3 className="font-bold text-theme-primary text-lg group-hover:text-theme-accent transition-colors">
                {chapter.name_simple}
              </h3>
              <p className="text-xs text-theme-secondary font-medium uppercase tracking-wide">
                {chapter.translated_name.name}
              </p>
            </div>
          </div>
          <div className={isRTL ? 'text-left' : 'text-right'}>
            <span className="font-arabic text-2xl text-theme-primary group-hover:text-theme-accent">
              {chapter.name_arabic}
            </span>
            <p className="text-xs text-theme-secondary mt-1">
              {chapter.verses_count} {t.verses}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SurahList;

