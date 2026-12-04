import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, School } from '../types';
import { store } from '../services/store';
import { translations, Language } from '../utils/i18n';
import { getCurrentBsDate } from '../utils/nepaliCalendar';

interface AppContextType {
  currentUser: UserProfile | null;
  currentSchool: School | null;
  currentView: 'home' | 'portal' | 'login';
  setCurrentView: (view: 'home' | 'portal' | 'login') => void;
  lang: Language;
  setLang: (lang: Language) => void;
  isBsDate: boolean;
  setIsBsDate: (val: boolean) => void;
  t: typeof translations.en;
  switchUser: (user: UserProfile) => void;
  logout: () => void;
  isViewingAsSchoolAdmin: boolean;
  exitViewAsAdmin: () => void;
  formattedToday: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(store.getCurrentUser());
  // Always show Homepage first on landing
  const [currentView, setCurrentView] = useState<'home' | 'portal' | 'login'>('home');

  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('asynex_lang');
    return saved === 'en' || saved === 'ne' ? saved : 'ne';
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('asynex_lang', newLang);
  };
  const [isBsDate, setIsBsDate] = useState<boolean>(true); // Default to Bikram Sambat
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setCurrentUser(store.getCurrentUser());
      setTick((t) => t + 1);
    });
    if (store.getCurrentUser()) {
      store.syncFromCloud();
    }
    return unsubscribe;
  }, []);

  const effectiveSchoolId = store.getEffectiveSchoolId();
  const currentSchool = store.getSchoolById(effectiveSchoolId) || null;
  const isViewingAsSchoolAdmin = store.isViewingAsSchoolAdmin();

  const switchUser = (user: UserProfile) => {
    store.switchUser(user);
    setCurrentUser(user);
    setCurrentView('portal'); // Auto-enter portal on user switch
    store.syncFromCloud();
  };

  const exitViewAsAdmin = () => {
    store.clearViewAsAdmin();
  };

  const logout = () => {
    store.logout();
    setCurrentUser(null);
    setCurrentView('home'); // Return to homepage upon logout
  };

  const bsInfo = getCurrentBsDate();
  const formattedToday = isBsDate
    ? (lang === 'ne' ? bsInfo.formattedNe : bsInfo.formattedEn)
    : new Date().toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentSchool,
        currentView,
        setCurrentView,
        lang,
        setLang,
        isBsDate,
        setIsBsDate,
        t: translations[lang],
        switchUser,
        logout,
        isViewingAsSchoolAdmin,
        exitViewAsAdmin,
        formattedToday,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
