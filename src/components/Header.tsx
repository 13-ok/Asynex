import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Globe, 
  Calendar, 
  ChevronDown, 
  LogOut, 
  Eye, 
  XCircle,
  Building,
  User,
  Shield
} from 'lucide-react';
import { ASYNEX_LOGO } from '../assets/logo';

export const Header: React.FC = () => {
  const { 
    currentUser, 
    currentSchool, 
    lang, 
    setLang, 
    isBsDate, 
    setIsBsDate, 
    t, 
    logout,
    isViewingAsSchoolAdmin,
    exitViewAsAdmin,
    formattedToday,
    formattedTime,
    setCurrentView
  } = useApp();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      {/* Support Mode Top Bar if Asynex Admin is viewing as School Admin */}
      {isViewingAsSchoolAdmin && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-medium flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            <span>
              SUPPORT MODE (READ-ONLY): Viewing {currentSchool?.name} as School Admin
            </span>
          </div>
          <button
            onClick={exitViewAsAdmin}
            className="flex items-center gap-1 bg-slate-900 text-white px-2.5 py-1 rounded-md text-[11px] font-medium hover:bg-slate-800 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" />
            Exit Support View
          </button>
        </div>
      )}

      {/* Main App Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & School Name */}
          <div 
            onClick={() => setCurrentView('home')} 
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Go to Homepage"
          >
            <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center flex-shrink-0 group-hover:border-slate-300 transition-colors shadow-2xs">
              <img 
                src={ASYNEX_LOGO} 
                alt="Asynex Siksha Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-none group-hover:text-slate-700 transition-colors">
                  {lang === 'en' ? 'A. S.' : 'असाइनेक्स शिक्षा'}
                </h1>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                  CAS
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-normal truncate max-w-[150px] sm:max-w-xs md:max-w-md mt-0.5">
                {currentUser?.role === 'asynex_admin'
                  ? (lang === 'ne' ? 'असाइनेक्स ग्रुप कन्सोल' : 'Asynex Console')
                  : (lang === 'en' ? (currentSchool?.nameEn || currentSchool?.name) : (currentSchool?.nameNe || currentSchool?.name)) || 'Primary School CAS'}
              </p>
            </div>
          </div>

          {/* Quick Actions (Date, Language, Role Switcher) */}
          <div className="flex items-center gap-2">
            
            {/* BS / AD Calendar Date & Live Nepal Time Toggle */}
            <button
              onClick={() => setIsBsDate(!isBsDate)}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
              title="Click to toggle BS / AD date"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{formattedToday}</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-600">{formattedTime}</span>
              <span className="text-[10px] font-bold text-slate-400 ml-0.5">
                {isBsDate ? 'BS' : 'AD'}
              </span>
            </button>

            {/* Homepage Link Button */}
            <button
              onClick={() => setCurrentView('home')}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
              title="Return to Homepage"
            >
              <Building className="w-3.5 h-3.5 text-slate-500" />
              <span>{lang === 'ne' ? 'गृहपृष्ठ' : 'Home'}</span>
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
              aria-label="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{t.switchLanguage}</span>
            </button>

            {/* User Menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-900 text-xs font-medium transition-colors"
              >
                <div className="w-6 h-6 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
                <div className="text-left hidden sm:block max-w-[120px] truncate">
                  <div className="font-semibold text-xs truncate leading-tight">{currentUser?.name}</div>
                  <div className="text-[10px] text-slate-500 leading-tight">
                    {currentUser?.role ? t.roles[currentUser.role] : ''}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* User Dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <div className="font-semibold text-slate-900 text-xs truncate">{currentUser?.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{currentUser?.email}</div>
                    <div className="text-[10px] text-slate-600 font-medium mt-0.5">
                      {currentUser?.role ? t.roles[currentUser.role] : ''}
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{lang === 'ne' ? 'लगआउट (Sign Out)' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </header>
    </>
  );
};
