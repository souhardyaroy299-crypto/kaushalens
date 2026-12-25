import { useState, type FormEvent } from 'react';
import { Clock, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGE_LABELS, UI_COPY } from '../utils/i18n';
import type { LanguageCode, NavSection } from '../types';

interface AuthGateModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
}

export function AuthGateModal({ open, onClose, onNavigate }: AuthGateModalProps) {
  const {
    firebaseUser,
    profile,
    needsOnboarding,
    loginWithGoogle,
    completeOnboarding,
    logout,
    authError,
    clearAuthError,
    language,
    refreshProfile,
  } = useAuth();

  const [fullName, setFullName] = useState(firebaseUser?.displayName || '');
  const [requestedRole, setRequestedRole] = useState<'learner' | 'instructor'>('learner');
  const [prefLang, setPrefLang] = useState<LanguageCode>(language);
  const [submitting, setSubmitting] = useState(false);

  if (!open && !needsOnboarding) return null;

  const copy = UI_COPY[language];

  async function handleOnboarding(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await completeOnboarding({
        name: fullName || firebaseUser?.displayName || '',
        requestedRole,
        preferredLanguage: prefLang,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account access"
    >
      <div className="w-full max-w-md bg-[#0F1420] border border-[#243047] rounded-xl p-7 relative">
        {!needsOnboarding && (
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              onClose();
            }}
            aria-label="Close sign in dialog"
            className="absolute top-4 right-4 p-1.5 text-[#6F7E98] hover:text-white rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Onboarding view for newly verified Google users */}
        {firebaseUser && needsOnboarding ? (
          <form onSubmit={handleOnboarding}>
            <div className="flex items-center gap-2 text-xs text-cyan-400 mb-3">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Verified Gmail: {firebaseUser.email}</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-white mb-2">
              Complete your profile
            </h2>
            <p className="text-sm text-[#9AA7BD] mb-6 leading-relaxed">
              Choose your preferred language and account request. An administrator reviews new accounts before enabling cohort reports and protected dashboards.
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="onboard-name" className="block text-xs font-medium text-[#DCE4F2] mb-1.5">
                  Full name
                </label>
                <input
                  id="onboard-name"
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label htmlFor="onboard-role" className="block text-xs font-medium text-[#DCE4F2] mb-1.5">
                  Account type request
                </label>
                <select
                  id="onboard-role"
                  value={requestedRole}
                  onChange={(e) => setRequestedRole(e.target.value as 'learner' | 'instructor')}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="learner">Learner</option>
                  <option value="instructor">Instructor (requires admin role confirmation)</option>
                </select>
              </div>

              <div>
                <label htmlFor="onboard-lang" className="block text-xs font-medium text-[#DCE4F2] mb-1.5">
                  Preferred learning language
                </label>
                <select
                  id="onboard-lang"
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
                >
                  {(['en', 'bn', 'hi'] as LanguageCode[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_LABELS[code].name} ({LANGUAGE_LABELS[code].native})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {authError && (
              <p className="mt-4 text-xs text-rose-400" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Submit Registration'}
            </button>
            <button
              type="button"
              onClick={logout}
              className="mt-2.5 w-full py-2 text-xs text-[#9AA7BD] hover:text-white cursor-pointer"
            >
              Sign out
            </button>
          </form>
        ) : profile && profile.approvalStatus === 'pending' ? (
          <div>
            <Clock className="w-7 h-7 text-amber-400 mb-3" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-white mb-2">{copy.pendingTitle}</h2>
            <p className="text-sm text-[#9AA7BD] leading-relaxed mb-6">{copy.pendingBody}</p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('practice_lab');
                }}
                className="w-full py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
              >
                {copy.startFreeLab}
              </button>
              <button
                type="button"
                onClick={() => refreshProfile()}
                className="w-full py-2.5 text-sm font-medium bg-[#141B2B] hover:bg-[#1C253A] text-white border border-[#26324B] rounded-lg cursor-pointer"
              >
                Check Approval Status
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-xs text-cyan-400 font-medium mb-2">KaushalLens Access</div>
            <h2 className="font-display text-2xl font-semibold text-white mb-2">
              Sign in with verified Gmail
            </h2>
            <p className="text-sm text-[#9AA7BD] leading-relaxed mb-6">
              Direct Google authentication verifies your email instantly, protects your assessment history, and assigns the right role permissions. No separate password setup needed.
            </p>

            {authError && (
              <p className="mb-4 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2" role="alert">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={async () => {
                await loginWithGoogle();
                onClose();
              }}
              className="w-full flex items-center justify-center gap-3 py-3 text-sm font-semibold bg-white hover:bg-slate-100 text-slate-900 rounded-lg transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.57-5.17 3.57-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              {copy.signInGoogle}
            </button>

            <div className="mt-5 pt-4 border-t border-[#1F283B] flex items-center justify-between text-xs text-[#6F7E98]">
              <span>Want to explore first?</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('practice_lab');
                }}
                className="text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
              >
                Open Free Sandbox →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
