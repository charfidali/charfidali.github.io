import { useEffect, useRef, useState } from 'react';
import { useDesktop } from './context';
import { STEPS } from '../../agent/script';
import type { Agent, Thumb } from './useAgent';

export function Trajectory({ agent }: { agent: Agent }) {
  const { t } = useDesktop();
  const listRef = useRef<HTMLOListElement>(null);
  const [open, setOpen] = useState(false); // compact (mobile / narrow) panel expanded?
  const { status, trace, current } = agent;
  const last = trace[trace.length - 1];

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [trace.length, current]);

  const statusText = { idle: t.agent.idle, running: t.agent.running, stopped: t.agent.stopped, done: t.agent.done }[status];
  const progress = status === 'done' ? 1 : trace.length / STEPS.length;

  return (
    <aside className={`trace ${open ? 'trace-open' : ''}`} aria-label={t.agent.panel}>
      {/* Header */}
      <div className="trace-head">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`status-dot status-${status}`} aria-hidden="true" />
          <h2 className="text-[13px] font-semibold text-white truncate">{t.agent.panel}</h2>
          <span className="text-[11px] text-white/55 truncate" aria-live="polite">· {statusText}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {status === 'running' ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={agent.skip}>{t.agent.skip} ⏭</button>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={agent.start}>↻ {t.agent.replay}</button>
          )}
          <button
            type="button"
            className="trace-toggle btn btn-ghost btn-sm"
            aria-expanded={open}
            aria-controls="trace-body"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{t.agent.panel}</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14" className={open ? 'rotate-180' : ''}><path d="M5 12l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </div>

      {/* Compact line (narrow screens, collapsed) */}
      <div className="trace-compact font-mono text-[11px] text-white/70 truncate">
        {current >= 0 ? `${t.agent.step} ${String(current + 1).padStart(2, '0')}/${STEPS.length} · ${t.agent.thoughts[STEPS[current].thought]}` : last ? last.label : t.agent.taskText}
      </div>

      <div className="h-0.5 bg-white/5" aria-hidden="true">
        <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
      </div>

      <div id="trace-body" className="trace-body">
        <div className="px-4 py-3 border-b border-white/10 text-xs">
          <div className="text-white/50 uppercase tracking-wider text-[10px]">{t.agent.task}</div>
          <p className="text-white/85 mt-0.5">{t.agent.taskText}</p>
          <p className="font-mono text-[10px] text-white/40 mt-1">{t.agent.policy}</p>
        </div>

        <ol ref={listRef} className="trace-list" aria-label={t.agent.panel}>
          {status === 'idle' && trace.length === 0 && <li className="px-4 py-4 text-xs leading-relaxed text-white/55">{t.agent.idleHint}</li>}
          {trace.map((e) => (
            <li key={e.i} className="trace-row">
              <ThumbView thumb={e.thumb} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[10px] text-white/40">#{String(e.i).padStart(2, '0')}</span>
                  <span className="font-mono text-[10px] text-white/35 tabular-nums">+{(e.ms / 1000).toFixed(1)}s</span>
                </div>
                <div className="font-mono text-[12px] text-accent break-all leading-snug">{e.label}</div>
                <div className="text-[11px] text-white/60 leading-snug">{e.thought}</div>
              </div>
            </li>
          ))}
          {current >= 0 && (
            <li className="trace-row opacity-70">
              <div className="thumb thumb-pending" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="font-mono text-[10px] text-white/40">#{String(current + 1).padStart(2, '0')}</span>
                <div className="text-[11px] text-white/70 leading-snug">{t.agent.thoughts[STEPS[current].thought]}</div>
                <div className="thinking" aria-hidden="true"><i /><i /><i /></div>
              </div>
            </li>
          )}
          {status === 'stopped' && <li className="px-4 py-3 text-xs text-accent">{t.agent.handover}</li>}
        </ol>

        <div className="px-4 py-2.5 border-t border-white/10">
          <a href="/trajectory.jsonl" download="trajectory.jsonl" className="font-mono text-[11px] text-white/60 hover:text-accent underline underline-offset-2">
            ↓ {t.agent.download}
          </a>
        </div>
      </div>
    </aside>
  );
}

function ThumbView({ thumb }: { thumb: Thumb | null }) {
  if (!thumb) return <div className="thumb" aria-hidden="true" />;
  return (
    <div className="thumb" aria-hidden="true">
      {[...thumb.wins].sort((a, b) => a.z - b.z).map((w) => (
        <span
          key={w.app}
          className="thumb-win"
          style={{ left: `${w.x * 100}%`, top: `${w.y * 100}%`, width: `${w.w * 100}%`, height: `${w.h * 100}%` }}
        />
      ))}
      {thumb.cursor && <span className="thumb-cursor" style={{ left: `${thumb.cursor[0] * 100}%`, top: `${thumb.cursor[1] * 100}%` }} />}
    </div>
  );
}
