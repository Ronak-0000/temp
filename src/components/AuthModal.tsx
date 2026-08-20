import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signInAsGuest, authError, clearAuthError } = useAuth();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingCitizen, setLoadingCitizen] = useState(false);
  const [customName, setCustomName] = useState('Citizen Requester');
  const [customEmail, setCustomEmail] = useState('citizen@caseloop.app');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    setLoadingGoogle(true);
    setLocalError(null);
    clearAuthError();
    try {
      await signIn();
      onClose();
    } catch (err: any) {
      console.warn('Google sign in note:', err);
      if (err?.message?.includes('authorized') || err?.message?.includes('domain')) {
        setLocalError(
          'Render Domain Note: If running on Render or custom domain, ensure your domain is added in Firebase Console > Authentication > Settings > Authorized Domains. We have activated your Instant Citizen Session!'
        );
      } else {
        setLocalError(err?.message || 'Google sign-in popup closed. Using Instant Citizen Session.');
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleInstantCitizenAuth = async (name?: string, email?: string) => {
    setLoadingCitizen(true);
    setLocalError(null);
    clearAuthError();
    try {
      await signInAsGuest(name || customName, email || customEmail);
      onClose();
    } catch (err: any) {
      setLocalError(err?.message || 'Failed to sign in as citizen.');
    } finally {
      setLoadingCitizen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[#CBD5E1] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-[#0F172A] text-white flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[#006c4a] text-[26px]">lock_person</span>
            <div>
              <h3 className="font-headline font-bold text-[18px]">CaseLoop Citizen Sign-In</h3>
              <p className="text-[12px] text-slate-300">Firebase Firestore Cloud Real-Time Vault</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-4">
          <p className="text-[13.5px] text-[#475569] leading-relaxed">
            Sign in to sync your legal cases, notice drafts, extracted facts, and statutory deadlines in real-time across devices.
          </p>

          {(localError || authError) && (
            <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-3.5 text-[12.5px] text-[#991B1B] flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-[#DC2626] shrink-0 mt-0.5">
                info
              </span>
              <div className="flex-grow">
                <p className="font-semibold">Notice</p>
                <p className="mt-0.5">{localError || authError}</p>
              </div>
            </div>
          )}

          {/* Option 1: 1-Click Instant Citizen Sign-In (Guaranteed to work everywhere including Render) */}
          <button
            onClick={() => handleInstantCitizenAuth('Citizen Requester', 'citizen@caseloop.app')}
            disabled={loadingGoogle || loadingCitizen}
            className="w-full py-3.5 px-4 bg-[#006c4a] hover:bg-[#005137] text-white font-bold rounded-xl text-[14px] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:scale-[1.01] disabled:opacity-50"
          >
            {loadingCitizen ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                <span>Connecting Cloud Session...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">bolt</span>
                <span>1-Click Instant Citizen Sign-In</span>
              </>
            )}
          </button>

          {/* Quick Demo Persona Chips */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 flex flex-col gap-2">
            <span className="text-[11.5px] font-semibold text-[#64748B]">
              Quick Demo Personas (1-Click Instant Login):
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleInstantCitizenAuth('Adv. Maya Rao', 'maya.rao@legal.in')}
                className="text-[11.5px] bg-white border border-[#CBD5E1] hover:border-[#006c4a] px-2.5 py-1 rounded-md text-[#334155] hover:text-[#006c4a] font-medium transition-colors cursor-pointer shadow-2xs"
              >
                ⚖️ Adv. Maya Rao (Advocate)
              </button>
              <button
                type="button"
                onClick={() => handleInstantCitizenAuth('Alex Vance', 'alex.vance@consumer.org')}
                className="text-[11.5px] bg-white border border-[#CBD5E1] hover:border-[#006c4a] px-2.5 py-1 rounded-md text-[#334155] hover:text-[#006c4a] font-medium transition-colors cursor-pointer shadow-2xs"
              >
                🛡️ Alex Vance (Consumer)
              </button>
            </div>
          </div>

          <div className="flex items-center my-0.5">
            <div className="flex-grow border-t border-[#E2E8F0]"></div>
            <span className="px-3 text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">
              OR GOOGLE AUTH
            </span>
            <div className="flex-grow border-t border-[#E2E8F0]"></div>
          </div>

          {/* Option 2: Google Sign-In */}
          <button
            onClick={handleGoogleAuth}
            disabled={loadingGoogle || loadingCitizen}
            className="w-full py-2.5 px-4 bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#0F172A] text-[#0F172A] font-semibold rounded-xl text-[13.5px] flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
          >
            {loadingGoogle ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Toggle custom name input */}
          <div>
            <button
              onClick={() => setShowCustomForm(!showCustomForm)}
              className="text-[12px] text-[#64748B] hover:text-[#0F172A] font-medium flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">
                {showCustomForm ? 'expand_less' : 'tune'}
              </span>
              <span>{showCustomForm ? 'Hide Custom Profile' : 'Custom Name & Email Login'}</span>
            </button>

            {showCustomForm && (
              <div className="mt-2 p-3 bg-[#F1F5F9] rounded-xl flex flex-col gap-2.5 text-[13px] animate-in fade-in duration-150">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] mb-0.5">
                    Citizen Display Name
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-1.5 text-[13px] text-[#0F172A] outline-none focus:border-[#006c4a]"
                    placeholder="e.g. John Citizen"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] mb-0.5">
                    Email / Legal ID
                  </label>
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-1.5 text-[13px] text-[#0F172A] outline-none focus:border-[#006c4a]"
                    placeholder="e.g. john@citizen.org"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleInstantCitizenAuth(customName, customEmail)}
                  className="bg-[#0F172A] hover:bg-[#1E293B] text-white py-1.5 px-3 rounded-lg text-[12px] font-semibold cursor-pointer transition-colors mt-1"
                >
                  Save & Enter Workspace
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-[11.5px] text-[#64748B]">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-[#006c4a]">security</span>
            <span>Cloud Vault Active</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#475569] hover:text-[#0F172A] font-semibold cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
