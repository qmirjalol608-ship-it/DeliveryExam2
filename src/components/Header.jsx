import { useTranslation } from 'react-i18next';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

export default function Header() {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('lang', lang);
  };

  return (
    <header className="bg-slate-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LocalShippingIcon className="text-blue-400" fontSize="large" />
          <h1 className="text-lg sm:text-xl font-bold tracking-tight">
            {t('appTitle')}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => handleLanguageChange('uz')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition cursor-pointer ${
              i18n.language === 'uz'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            UZ
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange('en')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition cursor-pointer ${
              i18n.language === 'en'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
