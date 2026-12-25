import { ArrowRight, Check, FolderTree, Globe, MessageSquare, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UI_COPY, LANGUAGE_LABELS } from '../utils/i18n';
import { SKILL_CATEGORIES } from '../utils/curriculumData';
import type { LanguageCode, NavSection } from '../types';

interface LandingViewProps {
  onNavigate: (section: NavSection) => void;
  onOpenAuth: () => void;
}

const HERO_IMG = '/src/assets/images/hero_learning_intel_1798230845453.jpg';
const LIBRARY_IMG = '/src/assets/images/skill_library_banner_1798230846958.jpg';

export function LandingView({ onNavigate, onOpenAuth }: LandingViewProps) {
  const { language, setLanguage, profile } = useAuth();
  const copy = UI_COPY[language];

  return (
    <div className="min-h-screen bg-[#090C12] text-[#EDF1F7]">
      {/* Strict 3-zone top bar contract */}
      <header className="sticky top-0 z-30 glass-panel border-b border-[#1F283B]/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            KaushalLens
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm text-[#9AA7BD]">
            <button
              type="button"
              onClick={() => onNavigate('skill_library')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navSkillLibrary}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('practice_lab')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navPracticeLab}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai_teacher')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navAiTeacher}
            </button>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
          </nav>

          <button
            type="button"
            onClick={() => (profile ? onNavigate('dashboard') : onOpenAuth())}
            className="px-4 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {profile ? copy.navDashboard : copy.signInGoogle}
          </button>
        </div>
      </header>

      <main>
        {/* Hero section with ambient lighting & balanced 2-column split */}
        <section className="hero-ambient border-b border-[#1F283B]/70">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9AA7BD] mb-6">
                <span className="text-cyan-400 font-medium">{copy.tagline}</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline">English · বাংলা · हिन्दी</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Free Sandbox Access</span>
              </div>

              <h1
                className="font-display font-bold text-white leading-[1.08] tracking-tight mb-6"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
              >
                {copy.heroTitle}
              </h1>

              <p className="text-base text-[#9AA7BD] leading-relaxed max-w-xl mb-8">
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => onNavigate('practice_lab')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.startFreeLab}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('skill_library')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#141B2B] hover:bg-[#1C253A] text-[#EDF1F7] border border-[#26324B] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.exploreLibrary}
                </button>
              </div>

              {/* Functional Language Switcher */}
              <div className="flex items-center gap-3 pt-4 border-t border-[#1F283B]/80">
                <Globe className="w-4 h-4 text-[#6F7E98] shrink-0" aria-hidden="true" />
                <span className="text-xs text-[#6F7E98]">Language</span>
                <div className="inline-flex items-center gap-1 p-1 bg-[#0F1420] border border-[#1F283B] rounded-lg" role="group" aria-label="Select learning language">
                  {(['en', 'bn', 'hi'] as LanguageCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLanguage(code)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        language === code
                          ? 'bg-[#1D263B] text-white'
                          : 'text-[#9AA7BD] hover:text-white'
                      }`}
                    >
                      {LANGUAGE_LABELS[code].native}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-xl overflow-hidden border border-[#1F283B] bg-[#0B0F18] min-h-[280px] lg:min-h-[420px]">
                <img
                  src={HERO_IMG}
                  alt="Abstract dark glass optical prisms representing structured digital literacy intelligence"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090C12]/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 text-xs text-[#DCE4F2]">
                  <span>Virtual Desktop Simulation</span>
                  <span aria-hidden="true" className="text-[#6F7E98]">·</span>
                  <span>Event-Based Mistake Detection</span>
                  <span aria-hidden="true" className="hidden sm:inline text-[#6F7E98]">·</span>
                  <span className="hidden sm:inline">6-Dimension Rubric</span>
                </div>
              </div>
            </div>
          </div>

          {/* Grounded 4-column capability strip below split */}
          <div className="max-w-7xl mx-auto px-6 pb-14 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Skill Categories', value: '07', sub: 'Structured beginner to advanced' },
              { label: 'Supported Languages', value: '03', sub: 'English, বাংলা & हिन्दी' },
              { label: 'Assessment Rubric', value: '100 pts', sub: 'Verified against real actions' },
              { label: 'Verified Login', value: 'Gmail', sub: 'Direct Google Sign-In & RBAC' },
            ].map((item) => (
              <div key={item.label} className="pt-5 border-t border-[#1F283B]">
                <div className="font-mono text-2xl font-semibold text-white tabular-nums mb-1">
                  {item.value}
                </div>
                <div className="text-sm font-medium text-[#DCE4F2]">{item.label}</div>
                <div className="text-xs text-[#6F7E98] mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works — 3 core pillars */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 border-b border-[#1F283B]/70">
          <div className="max-w-2xl mb-14">
            <h2 className="font-display text-3xl font-semibold text-white mb-3">
              Learn the concept, perform the task, verify the result.
            </h2>
            <p className="text-[#9AA7BD] text-base leading-relaxed">
              Unlike passive video courses, KaushalLens observes every folder created, file moved, and name updated inside an isolated desktop simulator—then produces a transparent report.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                index: '01',
                icon: MessageSquare,
                title: 'Multilingual AI Teacher',
                desc: 'Ask beginner questions in Bengali, Hindi, or English. Receive patient step-by-step explanations and contextual hints linked to your current lesson.',
              },
              {
                index: '02',
                icon: FolderTree,
                title: 'Interactive Practice Lab',
                desc: 'Practice creating folders, nesting subdirectories, moving documents, renaming extensions, and recovering deleted items safely without touching your device.',
              },
              {
                index: '03',
                icon: ShieldCheck,
                title: 'Verified Mistake Detection',
                desc: 'Completion is never guessed by a language model. Our rule engine inspects the real directory tree and action log before generating personalized coaching.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.index}
                  className="bg-[#0F1420] border border-[#1F283B] rounded-xl p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <Icon className="w-5 h-5 text-cyan-400" aria-hidden="true" />
                      <span className="font-mono text-xs text-[#6F7E98] tabular-nums">{item.index}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#9AA7BD] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Skill Library Showcase */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#1F283B] bg-[#0F1420] min-h-[260px]">
              <img
                src={LIBRARY_IMG}
                alt="Minimalist isometric layout of dark folders, glass cards, and aluminum keycaps"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <h2 className="font-display text-3xl font-semibold text-white mb-3">
                Seven foundational curriculum tracks
              </h2>
              <p className="text-sm text-[#9AA7BD] mb-7 max-w-xl leading-relaxed">
                Browse every category freely, read step-by-step multilingual guides, and sign in with Google whenever you want to save scores and receive instructor feedback.
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 mb-8">
                {SKILL_CATEGORIES.map((category, idx) => (
                  <li
                    key={category}
                    className="flex items-center gap-3 text-sm text-[#DCE4F2] pb-2.5 border-b border-[#1F283B]/70"
                  >
                    <Check className="w-4 h-4 text-violet-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{category}</span>
                    <span className="ml-auto font-mono text-xs text-[#6F7E98] tabular-nums">
                      0{idx + 1}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('skill_library')}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#141B2B] hover:bg-[#1C253A] text-white border border-[#26324B] rounded-lg transition-colors cursor-pointer"
                >
                  Open Curriculum
                </button>
                <button
                  type="button"
                  onClick={() => (profile ? onNavigate('dashboard') : onOpenAuth())}
                  className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  {profile ? 'Go to Dashboard →' : 'Sign in with verified Gmail →'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1F283B]/80 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6F7E98]">
          <span>KaushalLens — Practical Digital Literacy Platform</span>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => onNavigate('practice_lab')} className="hover:text-white cursor-pointer">
              Free Practice Lab
            </button>
            <button type="button" onClick={() => onNavigate('skill_library')} className="hover:text-white cursor-pointer">
              Skill Library
            </button>
            <button type="button" onClick={onOpenAuth} className="hover:text-white cursor-pointer">
              Google Sign-In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
