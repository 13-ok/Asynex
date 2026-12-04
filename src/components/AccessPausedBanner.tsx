import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertOctagon, PhoneCall, Mail } from 'lucide-react';

export const AccessPausedBanner: React.FC = () => {
  const { currentSchool, currentUser, t } = useApp();

  // If Asynex admin, they can always view and manage
  if (currentUser?.role === 'asynex_admin') return null;

  // Check if school is active
  if (!currentSchool || currentSchool.active !== false) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-center p-6 sm:p-8">
        <div className="w-12 h-12 mx-auto mb-4 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
          <AlertOctagon className="w-6 h-6" />
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-1.5 tracking-tight">
          {t.auth.accessPaused}
        </h1>

        <p className="text-slate-600 text-xs sm:text-sm mb-5 leading-relaxed">
          {t.auth.accessPausedSub}
        </p>

        {currentSchool.pauseReason && (
          <div className="p-3 bg-rose-50 rounded-lg border border-rose-200 text-xs text-rose-800 mb-5 text-left">
            <strong>Reason:</strong> {currentSchool.pauseReason}
            {currentSchool.pausedAt && (
              <div className="text-[11px] text-rose-600 mt-0.5">
                Suspended on: {currentSchool.pausedAt.substring(0, 10)}
              </div>
            )}
          </div>
        )}

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-2 mb-4">
          <div className="font-semibold text-slate-900">Asynex Group Support Desk</div>
          <div className="flex items-center justify-center gap-2">
            <Mail className="w-3.5 h-3.5 text-slate-500" />
            <a href="mailto:asynex.catalyst@gmail.com" className="text-slate-900 font-medium hover:underline">
              asynex.catalyst@gmail.com
            </a>
          </div>
          <div className="flex items-center justify-center gap-2">
            <PhoneCall className="w-3.5 h-3.5 text-slate-500" />
            <span>9821439813 / 9828631698</span>
          </div>
        </div>
      </div>
    </div>
  );
};
