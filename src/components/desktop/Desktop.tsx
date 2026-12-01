import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { Ctx, type DesktopCtx, type Images } from './context';
import { DOCK_APPS, initialState, reducer, staticState, type AppId } from './state';
import { Window } from './Window';
import { AppIcon } from './icons';
import { Terminal } from './apps/Terminal';
import { Experience } from './apps/Experience';
import { Browser } from './apps/Browser';
import { Settings } from './apps/Settings';
import { Mail } from './apps/Mail';
import { Grader } from './apps/Grader';
import { Trajectory } from './Trajectory';
import { useAgent } from './useAgent';
import { CV_PDF, formatRange, latestRole, type Lang, type Profile, type Strings } from '../../lib/content';

interface Props {
  lang: Lang;
  profile: Profile;
  t: Strings;
  images: Images;
}

const APP_VIEWS: Record<AppId, () => React.ReactNode> = {
  terminal: () => <Terminal />,
  experience: () => <Experience />,
  browser: () => <Browser />,
  settings: () => <Settings />,
  mail: () => <Mail />,
  grader: () => <Grader />,
};

export default function Desktop({ lang, profile, t, images }: Props) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 1080, h: 760 });
  const expBody = useRef<HTMLDivElement>(null);

  // Track the desktop area size so windows stay inside it.
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setArea({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const agent = useAgent({ state, dispatch, t, showStatic: () => dispatch({ type: 'reset', state: matchMedia('(max-width: 767px)').matches ? initialState() : staticState() }) });
  const replay = useCallback(() => agent.start(), [agent]);

  const ctx: DesktopCtx = { lang, profile, t, images, state, dispatch, replay };
  const r = latestRole(profile);

  const openFromDock = (app: AppId) => {
    dispatch({ type: 'open', app });
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-win="${app}"]`)?.focus()));
  };

  return (
    <Ctx.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
        <div className="desktop-shell" data-agent={agent.status}>
          {/* Menu bar */}
          <header className="menubar">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-[13px] font-semibold text-white">
                <span className="text-accent">◉</span> dali.os
              </span>
              <span className="hidden sm:inline text-[13px] text-white/60 truncate">
                {state.focused ? t.apps[state.focused] : profile.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <nav aria-label={t.ui.language} className="flex text-xs">
                <a href="/" hrefLang="en" lang="en" data-lang="en" aria-current={lang === 'en' ? 'true' : undefined} className="lang-link">EN</a>
                <a href="/de/" hrefLang="de" lang="de" data-lang="de" aria-current={lang === 'de' ? 'true' : undefined} className="lang-link">DE</a>
              </nav>
              <button type="button" data-set-mode="recruiter" className="btn btn-ghost btn-sm">
                {t.ui.recruiterMode}
              </button>
            </div>
          </header>

          <div className="desktop-main">
            <div ref={areaRef} className="desktop-area" aria-label="Desktop">
              {/* Wallpaper hero: real content, visible from first paint */}
              <section className="hero" aria-labelledby="hero-name">
                <img src={images.avatar} alt={profile.name} width={88} height={88} className="hero-avatar" fetchPriority="high" />
                <div>
                  <h1 id="hero-name" className="hero-name">{profile.name}</h1>
                  <p className="hero-title">{profile.title}</p>
                  <p className="hero-meta">
                    <span className="text-white/50">{t.ui.latest}:</span> {r.role} · {r.company}{' '}
                    <span className="text-white/50">({formatRange(r.start, r.end, lang, t.ui.present)})</span>
                  </p>
                  <p className="hero-meta">
                    {profile.location} · <span className="text-accent">{t.ui.openToWork}</span>
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" data-set-mode="recruiter" className="btn btn-primary">{t.ui.recruiterMode}</button>
                    <a href={CV_PDF} download className="btn btn-ghost">{t.ui.downloadCv}</a>
                  </div>
                  <p className="mt-4 text-[11px] text-white/45">
                    {t.ui.noCookies} · <a className="underline hover:text-white" href="/impressum/">{t.ui.impressum}</a> ·{' '}
                    <a className="underline hover:text-white" href="/datenschutz/">{t.ui.privacy}</a>
                  </p>
                </div>
              </section>

              {/* Phone home screen (mobile only, CSS) */}
              <nav className="home-grid" aria-label={t.ui.home}>
                <ul>
                  {DOCK_APPS.map((a) => (
                    <li key={a}>
                      <button type="button" onClick={() => openFromDock(a)} className="home-icon">
                        <span className="home-icon-tile"><AppIcon app={a} size={26} /></span>
                        <span className="text-[11px] text-white/80">{t.apps[a]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <AnimatePresence>
                {(Object.keys(state.wins) as AppId[])
                  .filter((a) => state.wins[a].open)
                  .map((a) => (
                    <Window key={a} app={a} area={area} bodyRef={a === 'experience' ? expBody : undefined}>
                      {APP_VIEWS[a]()}
                    </Window>
                  ))}
              </AnimatePresence>

              {/* Dock */}
              <nav className="dock" aria-label={t.ui.dock}>
                <ul className="flex items-end gap-1.5">
                  {DOCK_APPS.map((a) => (
                    <li key={a}>
                      <button
                        type="button"
                        data-dock={a}
                        onClick={() => openFromDock(a)}
                        className="dock-btn group"
                        aria-label={t.apps[a]}
                        aria-pressed={state.focused === a}
                      >
                        <AppIcon app={a} size={24} />
                        <span className="dock-tip" aria-hidden="true">{t.apps[a]}</span>
                        <span className={`dock-dot ${state.wins[a].open ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <Trajectory agent={agent} />
          </div>

          {agent.cursor}
          <span className="sr-only" aria-live="polite">{agent.status === 'stopped' ? t.agent.handover : ''}</span>
        </div>
      </MotionConfig>
    </Ctx.Provider>
  );
}
