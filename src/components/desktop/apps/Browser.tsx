import { useRef } from 'react';
import { useDesktop } from '../context';
import type { Project } from '../../../lib/content';

export function Browser() {
  const { state, dispatch, t, profile, images } = useDesktop();
  const projects = profile.projects as Project[];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = Math.min(state.tab, projects.length - 1);
  const p = projects[active];
  const url = p.url ?? `local://${slug(profile.projects[active].name)}`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = projects.length;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (active + 1) % n;
    if (e.key === 'ArrowLeft') next = (active - 1 + n) % n;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = n - 1;
    if (next !== null) {
      e.preventDefault();
      dispatch({ type: 'tab', index: next });
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div role="tablist" aria-label={t.apps.browser} className="flex gap-1 px-2 pt-2 bg-black/20 overflow-x-auto" onKeyDown={onKeyDown}>
        {projects.map((pr, i) => (
          <button
            key={i}
            ref={(el) => { tabRefs.current[i] = el; }}
            role="tab"
            id={`tab-${i}`}
            aria-selected={i === active}
            aria-controls="browser-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => dispatch({ type: 'tab', index: i })}
            className={`browser-tab ${i === active ? 'browser-tab-active' : ''}`}
          >
            <span className="truncate">{pr.name}</span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10 bg-white/[0.03]">
        <svg aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" className="text-white/45"><path d="M4 7V5a4 4 0 0 1 8 0v2M3 7h10v7H3z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        <div className="flex-1 min-w-0 truncate rounded-md bg-black/30 px-3 py-1 font-mono text-xs text-white/70">{url}</div>
      </div>
      <div id="browser-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="flex-1 overflow-auto p-5">
        <div className="rounded-xl overflow-hidden border border-white/10 bg-white aspect-[16/7] flex items-center justify-center">
          <img
            src={images.projects[p.image]}
            alt=""
            className={`w-full h-full ${p.image.endsWith('.png') ? 'object-contain p-6' : 'object-cover'}`}
            loading="lazy"
            decoding="async"
          />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-white">{p.name}</h3>
        <p className="text-sm text-accent mt-0.5">{p.category}</p>
        {p.description && <p className="mt-3 text-sm text-white/75 max-w-prose">{p.description}</p>}
        <div className="mt-4">
          {p.url ? (
            <a href={p.url} target="_blank" rel="noopener" className="btn btn-primary">
              {t.browser.openGithub} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="text-xs text-white/50">{t.browser.noRepo}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
