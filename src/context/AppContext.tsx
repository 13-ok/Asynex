import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, School } from '../types';
import { store } from '../services/store';
import { translations, Language } from '../utils/i18n';
import { getCurrentBsDate, getCurrentNepalTime, getNepalNowParts } from '../utils/nepaliCalendar';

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
  formattedTime: string;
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
    const clockInterval = setInterval(() => {
      setTick((t) => t + 1);
    }, 30000);
    return () => {
      unsubscribe();
      clearInterval(clockInterval);
    };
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
  const nptParts = getNepalNowParts();
  const adDateObj = new Date(Date.UTC(nptParts.year, nptParts.month - 1, nptParts.day));
  const formattedToday = isBsDate
    ? (lang === 'ne' ? bsInfo.formattedNe : bsInfo.formattedEn)
    : adDateObj.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
  const formattedTime = getCurrentNepalTime(lang);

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
        formattedTime,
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
