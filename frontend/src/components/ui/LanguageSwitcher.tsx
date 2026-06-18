import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'fr' ? 'ar' : 'fr';
    i18n.changeLanguage(nextLang);
  };

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
    if (i18n.language === 'ar') {
      document.body.classList.add('rtl-font');
    } else {
      document.body.classList.remove('rtl-font');
    }
  }, [i18n.language]);

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wide"
    >
      <Globe size={18} />
      <span>{i18n.language === 'fr' ? 'AR' : 'FR'}</span>
    </Button>
  );
};
