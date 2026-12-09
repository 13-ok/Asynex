import React, { Suspense, lazy, Component, ErrorInfo, ReactNode } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { AccessPausedBanner } from './components/AccessPausedBanner';
import { PasswordChangeModal } from './components/PasswordChangeModal';
import { Homepage } from './components/Homepage';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Something went wrong</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              A temporary loading or network issue occurred. Please reload the page to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LoginPage = lazy(() => import('./components/LoginPage').then(m => ({ default: m.LoginPage })));
const AsynexAdminView = lazy(() => import('./components/AsynexAdminView').then(m => ({ default: m.AsynexAdminView })));
const SchoolAdminView = lazy(() => import('./components/SchoolAdminView').then(m => ({ default: m.SchoolAdminView })));
const TeacherView = lazy(() => import('./components/TeacherView').then(m => ({ default: m.TeacherView })));
const ParentView = lazy(() => import('./components/ParentView').then(m => ({ default: m.ParentView })));

const PortalLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
    <div className="w-7 h-7 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
    <span className="text-xs font-medium">Loading Portal...</span>
  </div>
);

const MainContent: React.FC = () => {
  const { currentUser, isViewingAsSchoolAdmin } = useApp();

  if (!currentUser) {
    return null;
  }

  // If Asynex Admin is using "View as School Admin" support mode, show school admin view
  if (isViewingAsSchoolAdmin) {
    return <SchoolAdminView />;
  }

  switch (currentUser.role) {
    case 'asynex_admin':
      if (currentUser.email?.trim().toLowerCase() !== 'asynex.catalyst@gmail.com') {
        return (
          <div className="max-w-md mx-auto my-12 p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center">
            <h3 className="font-bold text-rose-900 text-base mb-1">Access Restricted (सुरक्षा प्रतिबन्ध)</h3>
            <p className="text-xs text-rose-700 leading-relaxed">
              Only the primary authorized Asynex Superadmin (asynex.catalyst@gmail.com) is permitted to access the central management console.
            </p>
          </div>
        );
      }
      return <AsynexAdminView />;
    case 'school_admin':
      return <SchoolAdminView />;
    case 'teacher':
      return <TeacherView />;
    case 'parent':
    case 'student':
      return <ParentView />;
    default:
      return <div className="p-8 text-center text-slate-500">Unknown role</div>;
  }
};

const AppShell: React.FC = () => {
  const { currentView, setCurrentView, currentUser } = useApp();

  if (currentView === 'login') {
    return (
      <Suspense fallback={<PortalLoader />}>
        <LoginPage onLoginSuccess={() => setCurrentView('portal')} />
      </Suspense>
    );
  }

  if (currentView === 'home') {
    return (
      <>
        <Homepage />
        <PasswordChangeModal />
      </>
    );
  }

  // Security Guard: An unauthenticated user cannot view or render the portal
  if (!currentUser) {
    return (
      <Suspense fallback={<PortalLoader />}>
        <LoginPage onLoginSuccess={() => setCurrentView('portal')} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-slate-900 selection:text-white">
      <Header />
      <AccessPausedBanner />
      <PasswordChangeModal />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<PortalLoader />}>
          <MainContent />
        </Suspense>
      </main>

      <footer className="bg-white border-t border-slate-200/80 py-5 text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">असाइनेक्स शिक्षा (Asynex Siksha)</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500">Continuous Assessment System (Primary 1–5)</span>
          </div>
          <div className="text-[11px] text-slate-400">
            CDC Ministry of Education Standard • Developed by <span className="font-medium text-slate-600">Asynex Group</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
};

export default App;
