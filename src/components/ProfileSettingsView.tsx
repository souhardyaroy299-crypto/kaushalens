import { useState, type FormEvent } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateOwnProfile } from '../services/dataService';
import { LANGUAGE_LABELS } from '../utils/i18n';
import type { LanguageCode } from '../types';

interface ProfileSettingsViewProps {
  onOpenAuth: () => void;
}

export function ProfileSettingsView({ onOpenAuth }: ProfileSettingsViewProps) {
  const { profile, language, setLanguage, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [prefLang, setPrefLang] = useState<LanguageCode>(profile?.preferredLanguage || language);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!profile) {
    return (
      <div className="max-w-lg bg-[#0F1420] border border-[#1F283B] rounded-xl p-8">
        <ShieldCheck className="w-7 h-7 text-cyan-400 mb-3" aria-hidden="true" />
        <h1 className="font-display text-xl font-semibold text-white mb-2">Profile & Settings</h1>
        <p className="text-sm text-[#9AA7BD] mb-6 leading-relaxed">
          Sign in with your verified Google/Gmail account to manage your profile, preferred learning language, and saved progress.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-5 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg cursor-pointer"
        >
          Continue with Google
        </button>
      </div>
    );
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateOwnProfile(profile.id, {
        name: name || profile.name,
        preferredLanguage: prefLang,
        bio,
      });
      setLanguage(prefLang);
      await refreshProfile();
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="pb-5 border-b border-[#1F283B]">
        <h1 className="font-display text-2xl font-semibold text-white">Profile & Settings</h1>
        <p className="text-sm text-[#9AA7BD] mt-1">
          {profile.email} · {profile.role} · Status: {profile.approvalStatus}
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-6 space-y-5">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-medium text-[#DCE4F2] mb-1.5">
            Full Name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label htmlFor="prof-lang" className="block text-xs font-medium text-[#DCE4F2] mb-1.5">
            Preferred Language
          </label>
          <select
            id="prof-lang"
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

        <div>
          <label htmlFor="prof-bio" className="block text-xs font-medium text-[#DCE4F2] mb-1.5">
            Learning Goal / Bio
          </label>
          <textarea
            id="prof-bio"
            rows={3}
            maxLength={400}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share what digital skills you want to build..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#090C12] border border-[#26324B] rounded-lg text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white rounded-lg cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <Check className="w-4 h-4" aria-hidden="true" />
              Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
