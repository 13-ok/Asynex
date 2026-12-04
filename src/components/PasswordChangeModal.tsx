import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';

export const PasswordChangeModal: React.FC = () => {
  const { currentUser, t } = useApp();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  if (!currentUser?.mustChangePassword) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedPrivacy) {
      setError('Please acknowledge the student data privacy and protection notice.');
      return;
    }

    store.updateUserPassword(currentUser.id, newPassword);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 text-center">
          <div className="w-11 h-11 mx-auto mb-3 bg-slate-100 text-slate-800 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-slate-700" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">{t.auth.mustChangePwNotice}</h2>
          <p className="text-xs text-slate-500 mt-1">
            Asynex Siksha • Student Continuous Assessment Security
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.auth.newPassword}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.auth.confirmPassword}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
              required
            />
          </div>

          {/* Privacy Notice */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>बालबालिका तथ्याङ्क गोपनीयता तथा सुरक्षा सूचना</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              नेपालको बालबालिका सम्बन्धी ऐन २०७५ तथा डिजिटल शैक्षिक मापदण्ड अनुसार सम्पूर्ण प्राथमिक तहका विद्यार्थीहरूको निरन्तर मूल्याङ्कन रेकर्ड अधिकृत विद्यालय कर्मचारी र सम्बन्धित अभिभावकलाई मात्र उपलब्ध गराइन्छ।
            </p>
            <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span className="text-[11px] font-medium text-slate-800">
                म विद्यार्थी तथ्याङ्कको पूर्ण गोपनीयता कायम गर्न सहमत छु।
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-xs sm:text-sm shadow-xs transition active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {t.auth.updatePassword}
          </button>
        </form>
      </div>
    </div>
  );
};
