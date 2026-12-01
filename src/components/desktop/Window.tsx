import { useEffect, useRef, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { motion } from 'motion/react';
import { GEOMETRY, type AppId } from './state';
import { useDesktop } from './context';
import { AppIcon } from './icons';

interface Props {
  app: AppId;
  area: { w: number; h: number };
  children: ReactNode;
  /** Ref to the scrollable body, so the agent can scroll it. */
  bodyRef?: React.RefObject<HTMLDivElement | null>;
}

const MIN_VISIBLE = 80;

export function Window({ app, area, children, bodyRef }: Props) {
  const { state, dispatch, t } = useDesktop();
  const win = state.wins[app];
  const g = GEOMETRY[app];
  const focused = state.focused === app;
  const ref = useRef<HTMLDivElement>(null);
  const ownBody = useRef<HTMLDivElement>(null);
  const body = bodyRef ?? ownBody;
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  // Size and position clamped to the desktop area.
  const w = Math.min(g.w, Math.max(280, area.w - 16));
  const h = Math.min(g.h, Math.max(240, area.h - 16));
  const x = Math.max(0, Math.min(win.x, area.w - w));
  const y = Math.max(0, Math.min(win.y, area.h - h));

  // Agent scroll requests.
  useEffect(() => {
    const r = state.scrollReq;
    if (r && r.app === app && body.current) body.current.scrollBy({ top: r.dy, behavior: 'smooth' });
  }, [state.scrollReq, app, body]);

  const titleId = `win-title-${app}`;

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (window.matchMedia('(max-width: 767px)').matches) return;
    drag.current = { dx: e.clientX - x, dy: e.clientY - y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const nx = Math.max(-w + MIN_VISIBLE, Math.min(area.w - MIN_VISIBLE, e.clientX - drag.current.dx));
    const ny = Math.max(0, Math.min(area.h - 40, e.clientY - drag.current.dy));
    dispatch({ type: 'move', app, x: nx, y: ny });
  };
  const onPointerUp = () => { drag.current = null; };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };

  const close = () => {
    dispatch({ type: 'close', app });
    // Return focus to the dock button that opens this app.
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-dock="${app}"]`)?.focus());
  };

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      data-win={app}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onPointerDownCapture={() => { if (!focused) dispatch({ type: 'focus', app }); }}
      onFocusCapture={() => { if (!focused) dispatch({ type: 'focus', app }); }}
      className={`win ${focused ? 'win-focused' : ''}`}
      style={{ left: x, top: y, width: w, height: h, zIndex: win.z }}
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 6 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      <div
        className="win-titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="flex items-center gap-2 min-w-0">
          <AppIcon app={app} size={16} />
          <h2 id={titleId} className="truncate text-[13px] font-medium text-white/85">{t.apps[app]}</h2>
        </div>
        <button
          type="button"
          className="win-close"
          aria-label={`${t.ui.close}: ${t.apps[app]}`}
          onClick={close}
        >
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div ref={body} className="win-body" data-win-body={app}>
        {children}
      </div>
    </motion.div>
  );
}
