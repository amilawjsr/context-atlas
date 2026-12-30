import { useEffect, useState } from 'react';
import { Compass, Flame, Heart, Moon, PlayCircle, Star, Sun } from 'lucide-react';
import { PROJECT_LINKS } from './config/links';
import { ContextAtlasLogo } from './components/ui/ContextAtlasLogo';
import { AtlasMode, UnifiedAtlasWorkspace } from './components/views/UnifiedAtlasWorkspace';

const VALID_MODES: AtlasMode[] = ['journey', 'map', 'myths'];

const getInitialMode = (): AtlasMode => {
  const hash = window.location.hash.replace(/^#\/?/, '') as AtlasMode;
  return VALID_MODES.includes(hash) ? hash : 'journey';
};

export default function App() {
  const [mode, setMode] = useState<AtlasMode>(getInitialMode);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => setMode(getInitialMode());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const switchMode = (target: AtlasMode) => {
    setMode(target);
    if (mode !== target) window.history.pushState(null, '', `#/${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* UNIFIED MINIMALIST GALLERY HEADER */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)]/95 backdrop-blur-xl border-b border-[var(--border-color)]">
        <div className="max-w-[1220px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <ContextAtlasLogo size={32} onClick={() => switchMode('journey')} />

          {/* Desktop 3 Congruent Modes */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]">
            {[
              { id: 'journey' as const, label: 'Journey', icon: PlayCircle },
              { id: 'map' as const, label: 'Living Map', icon: Compass },
              { id: 'myths' as const, label: 'Myths & Atlas', icon: Flame },
            ].map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchMode(item.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utility Cluster */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <a
              href={PROJECT_LINKS.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors"
              title="Star Context Atlas on GitHub"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span className="hidden sm:inline">Star</span>
            </a>

            <a
              href={PROJECT_LINKS.paypalDonate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-85 text-xs sm:text-sm font-semibold transition-opacity"
              title="Support via PayPal"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-rose-400 dark:text-rose-600" />
              <span className="hidden sm:inline">Donate</span>
            </a>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="p-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-color)] text-[var(--text-primary)] cursor-pointer transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Clean 3-Mode Bar */}
        <nav className="md:hidden border-t border-[var(--border-color)] px-2 py-1.5 grid grid-cols-3 gap-1.5 bg-[var(--bg-page)]">
          {[
            { id: 'journey' as const, label: 'Journey' },
            { id: 'map' as const, label: 'Living Map' },
            { id: 'myths' as const, label: 'Myths & Atlas' },
          ].map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchMode(item.id)}
                className={`py-1.5 rounded-xl text-xs font-bold text-center cursor-pointer transition-colors ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-[var(--text-secondary)] bg-[var(--bg-subtle)]/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* UNIFIED GALLERY CANVAS WORKSPACE */}
      <main className="flex-1 w-full max-w-[1220px] mx-auto px-3 sm:px-6 py-3 sm:py-4">
        <UnifiedAtlasWorkspace mode={mode} onModeChange={switchMode} />
      </main>
    </div>
  );
}
