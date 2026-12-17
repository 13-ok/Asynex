import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { store, OFFICIAL_SUPERADMIN_EMAIL } from '../services/store';
import { ASYNEX_LOGO } from '../assets/logo';
import { 
  Eye, 
  EyeOff, 
  LogIn, 
  AlertCircle, 
  BookOpen, 
  Lock, 
  Mail, 
  ArrowLeft, 
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Globe
} from 'lucide-react';
import { loginWithFirebaseAuth, isFirebaseConfigured, fetchUserAndSchoolFromFirestore } from '../services/firebase';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { switchUser, setCurrentView, lang, setLang, t } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  const firebaseReady = isFirebaseConfigured();

  useEffect(() => {
    if (lockoutRemaining <= 0) return;
    const interval = setInterval(() => {
      setLockoutRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutRemaining]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (lockoutRemaining > 0) {
      setError(
        lang === 'ne'
          ? `धेरै असफल प्रयासहरू। कृपया ${lockoutRemaining} सेकेन्ड पर्खनुहोस्।`
          : `Too many failed attempts. Please wait ${lockoutRemaining}s before trying again.`
      );
      triggerShake();
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password;

    if (!trimmedEmail || !trimmedPassword) {
      setError(lang === 'ne' ? 'कृपया लगइन आइडी र पासवर्ड दुबै प्रविष्ट गर्नुहोस्।' : 'Please enter both login identifier and password.');
      triggerShake();
      return;
    }

    setLoading(true);

    // 1. Try Firebase Cloud Authentication first if input looks like an email and Firebase is configured
    let firebaseVerified = false;
    let firebaseErrorMsg = '';
    if (firebaseReady && trimmedEmail.includes('@')) {
      try {
        const fbUser = await loginWithFirebaseAuth(trimmedEmail, trimmedPassword);
        if (fbUser) {
          firebaseVerified = true;
          console.info('Firebase Cloud Auth verified for:', trimmedEmail);
        }
      } catch (fbErr: any) {
        console.warn('Firebase Auth attempt notice:', fbErr?.code, fbErr?.message);
        if (fbErr?.code === 'auth/invalid-credential' || fbErr?.code === 'auth/wrong-password') {
          firebaseErrorMsg = lang === 'ne' 
            ? 'Firebase प्रमाणीकरण: पासवर्ड मिलेन (Wrong Password in Firebase)।' 
            : 'Firebase Auth: Invalid email or password.';
        } else if (fbErr?.code === 'auth/user-not-found') {
          firebaseErrorMsg = lang === 'ne'
            ? 'Firebase प्रमाणीकरण: यो इमेल Firebase Authentication मा दर्ता छैन।'
            : 'Firebase Auth: User not found in Firebase Console.';
        } else if (fbErr?.code === 'auth/unauthorized-domain') {
          const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
          firebaseErrorMsg = lang === 'ne'
            ? `डोमेन अनुमति छैन (${host}): कृपया Firebase Console → Authentication → Settings → Authorized domains मा यो डोमेन थप्नुहोस्।`
            : `Unauthorized domain (${host}): Add this live domain in Firebase Console → Authentication → Settings → Authorized domains.`;
        } else if (fbErr?.code === 'auth/operation-not-allowed') {
          firebaseErrorMsg = 'Firebase Auth: Email/Password sign-in provider is not enabled in Firebase Console.';
        } else if (fbErr?.code === 'auth/invalid-api-key') {
          firebaseErrorMsg = 'Firebase Auth: Invalid VITE_FIREBASE_API_KEY configured on this host.';
        } else if (fbErr?.code === 'auth/too-many-requests') {
          firebaseErrorMsg = lang === 'ne'
            ? 'धेरै असफल प्रयासहरूका कारण Firebase पहुँच रोकिएको छ।'
            : 'Firebase: Temporarily blocked due to many failed attempts. Try again later.';
        } else if (fbErr?.code === 'auth/network-request-failed') {
          firebaseErrorMsg = lang === 'ne'
            ? 'नेटवर्क समस्या: Firebase सर्भरमा सम्पर्क हुन सकेन।'
            : 'Network error: Could not reach Firebase authentication server.';
        } else if (fbErr?.message) {
          firebaseErrorMsg = fbErr.message;
        }
      }
    } else if (!firebaseReady && trimmedEmail === OFFICIAL_SUPERADMIN_EMAIL) {
      firebaseErrorMsg = lang === 'ne'
        ? 'यो लाइभ वेबसाइटमा Firebase सेटअप (VITE_FIREBASE_*) भेटिएन। होस्टिङ Environment Variables मा Firebase Keys थपेर पुनः Deploy गर्नुहोस्।'
        : 'Firebase is not configured on this live deployment (missing VITE_FIREBASE_* environment variables on your hosting provider).';
    }

    // Direct Login on Firebase Authentication success
    if (firebaseVerified) {
      const fsData = await fetchUserAndSchoolFromFirestore(trimmedEmail);
      const user = store.syncFirebaseUser(trimmedEmail, trimmedPassword, fsData);
      setFailedAttempts(0);
      switchUser(user);
      onLoginSuccess();
      setLoading(false);
      return;
    }

    // Superadmin MUST authenticate via Firebase Cloud Auth
    if (trimmedEmail === OFFICIAL_SUPERADMIN_EMAIL) {
      setError(
        firebaseErrorMsg ||
        (lang === 'ne'
          ? 'सुपरएडमिन लगइन असफल भयो। कृपया Firebase इमेल/पासवर्ड जाँच गर्नुहोस्।'
          : 'Superadmin sign in failed. Please verify your Firebase credentials and domain settings.')
      );
      triggerShake();
      setLoading(false);
      return;
    }

    // Smooth delay for UX responsiveness and timing-attack mitigation
    await new Promise((r) => setTimeout(r, 200));

    // 2. Validate against system user store (Supports Email, Custom Username, Student Login ID, or Phone)
    const matchedUser = store.findUserByLoginIdentifier(trimmedEmail);

    if (!matchedUser) {
      const nextCount = failedAttempts + 1;
      setFailedAttempts(nextCount);
      if (nextCount >= 5) {
        setLockoutRemaining(30);
        setError(
          lang === 'ne'
            ? 'धेरै पटक गलत विवरण प्रविष्ट गरियो। सुरक्षाका लागि ३० सेकेन्डसम्म लगइन रोक्का गरिएको छ।'
            : 'Too many incorrect attempts. Sign in temporarily locked for 30s.'
        );
      } else {
        setError(
          firebaseErrorMsg ||
          (lang === 'ne'
            ? 'गलत लगइन आइडी वा पासवर्ड। कृपया पुनः जाँच गर्नुहोस्।'
            : 'Invalid Login ID or password. Please verify credentials.')
        );
      }
      triggerShake();
      setLoading(false);
      return;
    }

    if (!matchedUser.active) {
      setError(lang === 'ne' ? 'यो खाता निष्क्रिय पारिएको छ। कृपया प्रशासकलाई सम्पर्क गर्नुहोस्।' : 'This account has been deactivated. Please contact your administrator.');
      triggerShake();
      setLoading(false);
      return;
    }

    // Check school access for school-level users
    if (matchedUser.schoolId && matchedUser.role !== 'asynex_admin') {
      const school = store.getSchoolById(matchedUser.schoolId);
      if (school && !school.active) {
        setError(
          `School access paused: ${school.pauseReason || 'Please contact Asynex billing support.'}`
        );
        triggerShake();
        setLoading(false);
        return;
      }
    }

    // Validate password match
    const isPasswordCorrect =
      matchedUser.password === trimmedPassword ||
      matchedUser.defaultPassword === trimmedPassword;

    if (!isPasswordCorrect) {
      const nextCount = failedAttempts + 1;
      setFailedAttempts(nextCount);
      if (nextCount >= 5) {
        setLockoutRemaining(30);
        setError(
          lang === 'ne'
            ? 'धेरै पटक गलत विवरण प्रविष्ट गरियो। सुरक्षाका लागि ३० सेकेन्डसम्म लगइन रोक्का गरिएको छ।'
            : 'Too many incorrect attempts. Sign in temporarily locked for 30s.'
        );
      } else {
        setError(
          firebaseErrorMsg ||
          (lang === 'ne' ? 'गलत लगइन आइडी वा पासवर्ड।' : 'Invalid Login ID or password. Please check your credentials.')
        );
      }
      triggerShake();
      setLoading(false);
      return;
    }

    // Success — reset attempts, switch user and navigate to portal
    setFailedAttempts(0);
    switchUser(matchedUser);
    onLoginSuccess();
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-slate-900 selection:text-white">
      
      {/* Top Navigation Bar */}
      <header className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>{lang === 'ne' ? 'गृहपृष्ठमा फर्कनुहोस्' : 'Back to Home'}</span>
          </button>

          {/* Logo & Brand in Nav */}
          <div 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 p-0.5 flex items-center justify-center shadow-2xs group-hover:border-slate-300 transition-colors">
              <img src={ASYNEX_LOGO} alt="Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-xs sm:text-sm font-bold tracking-tight text-slate-900 group-hover:text-slate-700 transition-colors">
              {lang === 'en' ? 'A. S.' : 'असाइनेक्स शिक्षा'}
            </span>
            <span className="hidden sm:inline-block text-[9px] font-mono font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
              CAS
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === 'ne' ? 'en' : 'ne')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors shadow-2xs"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{lang === 'ne' ? 'English' : 'नेपाली'}</span>
            </button>

            {firebaseReady ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Firebase Connected
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                CDC Secure Standard
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Login Area */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          {/* Brand Header */}
          <div className="text-center mb-8">
            <div 
              onClick={() => setCurrentView('home')}
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-xs mb-3.5 p-2 cursor-pointer hover:border-slate-300 transition-colors"
              title="Click to visit Homepage"
            >
              <img src={ASYNEX_LOGO} alt="Asynex Siksha" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {lang === 'ne' ? 'असाइनेक्स शिक्षा लगइन' : 'A. S. • Portal Sign In'}
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {lang === 'ne' ? 'निरन्तर विद्यार्थी मूल्याङ्कन प्रणाली (CAS १–५)' : 'Continuous Assessment System (CAS Grades 1–5)'}
            </p>
          </div>

          {/* Login Card */}
          <div
            className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs"
            style={shake ? { animation: 'shake 0.4s ease-in-out' } : {}}
          >
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                {lang === 'ne' ? 'खाता लगइन (Sign In)' : 'Sign In to Portal'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ne' 
                  ? 'आफ्नो अधिकृत इमेल, प्रयोगकर्ता आइडी वा फोन प्रविष्ट गर्नुहोस्।' 
                  : 'Enter your authorized institutional email, username, or phone.'}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              
              {/* Login ID Field */}
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {lang === 'ne' ? 'लगइन आइडी / इमेल / फोन नं.' : 'Login ID / Username / Email / Phone'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="login-email"
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    placeholder={lang === 'ne' ? 'उदा: principal@school.edu.np, शिक्षकको इमेल, वा फोन' : 'e.g. principal@school.edu.np, teacher email, or phone'}
                    className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-colors"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-xs font-medium text-slate-700">
                    {lang === 'ne' ? 'पासवर्ड (Password)' : 'Password'}
                  </label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="••••••••"
                    className="w-full h-10 pl-10 pr-10 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 rounded-lg p-3 text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
                  <span className="font-medium leading-relaxed">{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || lockoutRemaining > 0}
                className="w-full h-10 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-xs disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>{lang === 'ne' ? 'प्रमाणीकरण गरिँदैछ...' : 'Authenticating...'}</span>
                  </>
                ) : lockoutRemaining > 0 ? (
                  <span>
                    {lang === 'ne'
                      ? `रोक्का गरिएको छ (${lockoutRemaining}s)`
                      : `Temporarily Locked (${lockoutRemaining}s)`}
                  </span>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>{lang === 'ne' ? 'पोर्टल प्रवेश गर्नुहोस्' : 'Sign In to Portal'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Standard CDC Compliance Footnote */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
              <BookOpen className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-slate-400" />
              <span>
                {lang === 'ne'
                  ? 'नेपाल सरकार शिक्षा, विज्ञान तथा प्रविधि मन्त्रालय पाठ्यक्रम विकास केन्द्र (CDC) २०७६ ढाँचा अनुरूप।'
                  : 'Compliant with Ministry of Education & CDC Continuous Assessment System (CAS 2076).'}
              </span>
            </div>

          </div>

          {/* Return link */}
          <div className="text-center mt-6">
            <button
              onClick={() => setCurrentView('home')}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              {lang === 'ne' ? '← गृहपृष्ठमा फर्कनुहोस्' : '← Return to Homepage'}
            </button>
          </div>

        </div>
      </main>

      {/* Shake Keyframe */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-3px); }
          80% { transform: translateX(3px); }
        }
      `}</style>
    </div>
  );
};
