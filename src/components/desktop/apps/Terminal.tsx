import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDesktop, otherLangHref } from '../context';
import { CV_PDF, formatRange, latestRole, type Lang } from '../../../lib/content';
import type { TermLine } from '../state';

const PROMPT = 'visitor@dali.os ~ %';

/** Parse a command line → terminal lines (+ optional side effect). */
export function runCommand(raw: string, lang: Lang): { lines: TermLine[]; effect?: 'clear' | Lang } {
  const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  const echo: TermLine = { kind: 'in', text: raw };
  if (!cmd) return { lines: [echo] };
  if (cmd === 'clear') return { lines: [], effect: 'clear' };
  if (cmd === 'help') return { lines: [echo, { kind: 'out', out: 'help' }] };
  if (cmd === 'whoami') return { lines: [echo, { kind: 'out', out: 'whoami' }] };
  if (cmd === 'skills') return { lines: [echo, { kind: 'out', out: 'skills' }] };
  if (cmd === 'contact') return { lines: [echo, { kind: 'out', out: 'contact' }] };
  if (cmd === 'cat cv' || cmd === 'cat cv.pdf' || cmd === 'cv') return { lines: [echo, { kind: 'out', out: 'cv' }] };
  const m = cmd.match(/^lang (de|en)$/);
  if (m) {
    const target = m[1] as Lang;
    return { lines: [echo, { kind: 'err', text: target === lang ? `lang: already ${target}` : `→ ${target}` }], effect: target };
  }
  return { lines: [echo, { kind: 'err', text: `${cmd.split(' ')[0]}: ` }] };
}

export function Terminal() {
  const { state, dispatch, t, lang, profile } = useDesktop();
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [histIdx, setHistIdx] = useState<number | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [state.termLines.length]);

  const submit = () => {
    const raw = state.termInput;
    const { lines, effect } = runCommand(raw, lang);
    setHistIdx(null);
    if (effect === 'clear') return dispatch({ type: 'termClear' });
    dispatch({ type: 'termSubmit', lines, raw: raw.trim() });
    if (effect && effect !== lang) {
      try { localStorage.setItem('lang', effect); } catch { /* ignore */ }
      setTimeout(() => { window.location.href = otherLangHref(lang); }, 350);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit();
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const h = state.termHistory;
      if (!h.length) return;
      e.preventDefault();
      let i = histIdx ?? h.length;
      i = e.key === 'ArrowUp' ? Math.max(0, i - 1) : Math.min(h.length, i + 1);
      setHistIdx(i);
      dispatch({ type: 'termInput', value: h[i] ?? '' });
    }
  };

  return (
    <div
      className="font-mono text-[13px] leading-relaxed text-white/85 p-4 min-h-full"
      onClick={() => inputRef.current?.focus()}
    >
      <div role="log" aria-live="polite" aria-label={t.apps.terminal}>
        {state.termLines.map((l, i) => <Line key={i} line={l} />)}
      </div>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-accent shrink-0" aria-hidden="true">{PROMPT}</span>
        <input
          ref={inputRef}
          data-term-input
          value={state.termInput}
          onChange={(e) => dispatch({ type: 'termInput', value: e.target.value })}
          onKeyDown={onKey}
          aria-label={t.terminal.label}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="flex-1 min-w-0 bg-transparent outline-none caret-accent text-white"
        />
      </div>
      <div ref={endRef} />
    </div>
  );

  function Line({ line }: { line: TermLine }): ReactNode {
    if (line.kind === 'in') {
      return (
        <div>
          <span className="text-accent">{PROMPT}</span> <span className="text-white">{line.text}</span>
        </div>
      );
    }
    if (line.kind === 'err') {
      const notFound = line.text.endsWith(': ');
      return (
        <div className={notFound ? 'text-rose-300' : 'text-white/60'}>
          {notFound ? `${line.text}${t.terminal.notFound}. ${t.terminal.tryHelp}` : line.text}
        </div>
      );
    }
    const r = latestRole(profile);
    switch (line.out) {
      case 'welcome':
        return <div className="text-white/55">{t.terminal.welcome}</div>;
      case 'help':
        return (
          <div className="my-1">
            <div className="text-white/60">{t.terminal.help}</div>
            {Object.entries(t.terminal.commands).map(([c, d]) => (
              <div key={c} className="grid grid-cols-[9rem_1fr]">
                <span className="text-accent">{c}</span>
                <span className="text-white/70">{d}</span>
              </div>
            ))}
          </div>
        );
      case 'whoami':
        return (
          <div className="my-1">
            <div className="text-white font-semibold">{profile.name}</div>
            <div>{profile.title}</div>
            <div className="text-white/65">{profile.degreeNote}</div>
            <div className="text-white/65">📍 {profile.location}</div>
            <div className="mt-1">
              <span className="text-white/55">{t.ui.latest}: </span>
              {r.role} · {r.company} <span className="text-white/55">· {formatRange(r.start, r.end, lang, t.ui.present)}</span>
            </div>
          </div>
        );
      case 'skills':
        return (
          <div className="my-1">
            {Object.entries(profile.skills).map(([g, items]) => (
              <div key={g} className="mb-0.5">
                <span className="text-accent">{g}:</span> <span className="text-white/80">{items.join(', ')}</span>
              </div>
            ))}
          </div>
        );
      case 'contact':
        return (
          <div className="my-1 grid grid-cols-[6rem_1fr] gap-x-2">
            <span className="text-white/55">email</span><a className="term-link" href={`mailto:${profile.email}`}>{profile.email}</a>
            <span className="text-white/55">phone</span><a className="term-link" href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
            <span className="text-white/55">linkedin</span><a className="term-link" href={profile.links.linkedin} target="_blank" rel="noopener">charfi-med-ali</a>
            <span className="text-white/55">github</span><a className="term-link" href={profile.links.github} target="_blank" rel="noopener">charfidali</a>
          </div>
        );
      case 'cv':
        return (
          <div className="my-1">
            <p className="text-white/80 whitespace-normal">{profile.summary}</p>
            <a className="term-link" href={CV_PDF[lang]} download>→ {t.ui.downloadCv}</a>
          </div>
        );
    }
  }
}
