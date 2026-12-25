import { useState, type ReactNode } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Clock,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGE_LABELS, UI_COPY } from '../utils/i18n';
import type { LanguageCode, NavSection } from '../types';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenAuth: () => void;
  children: ReactNode;
}

export function AppShell({ activeSection, onNavigate, onOpenAuth, children }: AppShellProps) {
  const { profile, language, setLanguage, logout, isAdmin, isInstructor } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = UI_COPY[language];

  const primaryNav: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: copy.navDashboard, icon: LayoutDashboard },
    { id: 'ai_teacher', label: copy.navAiTeacher, icon: MessageSquare },
    { id: 'skill_library', label: copy.navSkillLibrary, icon: BookOpen },
    { id: 'practice_lab', label: copy.navPracticeLab, icon: FolderKanban },
    { id: 'assessments', label: copy.navAssessments, icon: ClipboardCheck },
    { id: 'my_results', label: copy.navMyResults, icon: BarChart3 },
    { id: 'learning_history', label: copy.navHistory, icon: Clock },
    { id: 'profile', label: copy.navProfile, icon: Settings },
  ];

  const roleNav: Array<{ id: NavSection; label: string; icon: typeof Shield }> = [];
  if (isInstructor) {
    roleNav.push({ id: 'instructor', label: copy.navInstructor, icon: Users });
  }
  if (isAdmin) {
    roleNav.push({ id: 'admin', label: copy.navAdmin, icon: Shield });
  }

  const allNav = [...primaryNav, ...roleNav];
  const activeLabel = allNav.find((n) => n.id === activeSection)?.label || 'Workspace';

  function handleSelect(section: NavSection) {
    onNavigate(section);
    setMobileOpen(false);
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C1019] border-r border-[#1F283B]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#1F283B]">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="font-display font-bold text-lg tracking-tight text-white cursor-pointer"
        >
          KaushalLens
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-[#9AA7BD] hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-violet-600/18 text-white font-medium'
                  : 'text-[#9AA7BD] hover:text-white hover:bg-[#141B2B]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-[#6F7E98]'}`} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        {roleNav.length > 0 && (
          <div className="pt-4 mt-4 border-t border-[#1F283B] space-y-1">
            <div className="px-3 pb-1 text-[11px] font-medium text-[#6F7E98]">Management</div>
            {roleNav.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-cyan-500/15 text-white font-medium'
                      : 'text-[#9AA7BD] hover:text-white hover:bg-[#141B2B]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-[#6F7E98]'}`} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-[#1F283B]">
        {profile ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">{profile.name}</div>
              <div className="text-xs text-[#6F7E98] truncate">
                {profile.role === 'super_admin'
                  ? 'Super Admin'
                  : profile.role === 'instructor'
                    ? 'Instructor'
                    : 'Learner'}{' '}
                · {profile.approvalStatus}
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              className="p-2 text-[#9AA7BD] hover:text-white hover:bg-[#141B2B] rounded-lg cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full py-2.5 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors cursor-pointer"
          >
            {copy.signInGoogle}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#090C12] text-[#EDF1F7]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] h-full z-50">{sidebarContent}</aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 glass-panel border-b border-[#1F283B] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 text-[#9AA7BD] hover:text-white rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#6F7E98] truncate">
              <span className="hidden sm:inline">KaushalLens / </span>
              <span className="text-white font-medium">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="workspace-lang" className="sr-only">
              Select language
            </label>
            <div className="flex items-center gap-1.5 bg-[#0F1420] border border-[#1F283B] rounded-lg px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[#6F7E98]" aria-hidden="true" />
              <select
                id="workspace-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
              >
                {(['en', 'bn', 'hi'] as LanguageCode[]).map((code) => (
                  <option key={code} value={code} className="bg-[#0F1420] text-white">
                    {LANGUAGE_LABELS[code].native}
                  </option>
                ))}
              </select>
            </div>

            {!profile && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                Save Progress
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
