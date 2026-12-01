import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { STEPS, actionLabel, type Step } from '../../agent/script';
import { initialState, type Action, type AppId, type State } from './state';
import { runCommand } from './apps/Terminal';
import type { Strings } from '../../lib/content';

export type AgentStatus = 'idle' | 'running' | 'stopped' | 'done';

export interface Thumb {
  area: { w: number; h: number };
  wins: { app: AppId; x: number; y: number; w: number; h: number; z: number }[];
  cursor: [number, number] | null;
}

export interface TraceEntry {
  i: number;
  label: string;
  thought: string;
  ms: number;
  thumb: Thumb | null;
}

export interface Agent {
  status: AgentStatus;
  trace: TraceEntry[];
  /** Index of the step currently executing (-1 when none). */
  current: number;
  start: () => void;
  skip: () => void;
  cursor: ReactNode;
}

const SEEN_KEY = 'agentRun.seen';
const MOVE_S = 0.5;
const THINK_MS = 220;

class Aborted extends Error {}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((res, rej) => {
    if (signal.aborted) return rej(new Aborted());
    const id = setTimeout(res, ms);
    signal.addEventListener('abort', () => { clearTimeout(id); rej(new Aborted()); }, { once: true });
  });
}

async function waitFor(selector: string, signal: AbortSignal, timeout = 1500): Promise<HTMLElement> {
  const t0 = performance.now();
  for (;;) {
    const el = document.querySelector<HTMLElement>(selector);
    if (el && el.getBoundingClientRect().width > 0) return el;
    if (performance.now() - t0 > timeout) throw new Error(`agent: target not found ${selector}`);
    await sleep(50, signal);
  }
}

function snapshot(cursor: [number, number] | null): Thumb | null {
  const areaEl = document.querySelector<HTMLElement>('.desktop-area');
  if (!areaEl) return null;
  const a = areaEl.getBoundingClientRect();
  const wins = [...document.querySelectorAll<HTMLElement>('[data-win]')].map((el) => {
    const r = el.getBoundingClientRect();
    return {
      app: el.dataset.win as AppId,
      x: (r.left - a.left) / a.width, y: (r.top - a.top) / a.height,
      w: r.width / a.width, h: r.height / a.height,
      z: Number(el.style.zIndex) || 0,
    };
  });
  const c: [number, number] | null = cursor ? [(cursor[0] - a.left) / a.width, (cursor[1] - a.top) / a.height] : null;
  return { area: { w: a.width, h: a.height }, wins, cursor: c };
}

interface Opts {
  state: State;
  dispatch: Dispatch<Action>;
  t: Strings;
  showStatic: () => void;
}

export function useAgent({ state, dispatch, t, showStatic }: Opts): Agent {
  const [status, setStatus] = useState<AgentStatus>('idle');
  const [trace, setTrace] = useState<TraceEntry[]>([]);
  const [current, setCurrent] = useState(-1);
  const [clicks, setClicks] = useState(0);
  const ctrl = useRef<AbortController | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  const stop = useCallback((reason: 'user' | 'silent') => {
    if (!ctrl.current) return;
    ctrl.current.abort();
    ctrl.current = null;
    setCurrent(-1);
    setStatus(reason === 'user' ? 'stopped' : 'idle');
  }, []);

  const exec = useCallback(async (step: Step, signal: AbortSignal) => {
    const e = step.effect;
    if (!e) return;
    switch (e.kind) {
      case 'open': dispatch({ type: 'open', app: e.app }); break;
      case 'expand': dispatch({ type: 'expand', index: e.index, open: true }); break;
      case 'termType':
        for (let i = 1; i <= e.text.length; i++) {
          dispatch({ type: 'termInput', value: e.text.slice(0, i) });
          await sleep(70, signal);
        }
        break;
      case 'termEnter': {
        const raw = stateRef.current.termInput;
        const { lines } = runCommand(raw, 'en');
        dispatch({ type: 'termSubmit', lines, raw });
        break;
      }
      case 'scroll': dispatch({ type: 'scroll', app: e.app, dy: e.dy }); break;
      case 'area': dispatch({ type: 'area', area: e.area, on: true }); break;
      case 'mailFocus': break;
      case 'mailType': {
        const text = t.mail.agentDraft;
        for (let i = 1; i <= text.length; i++) {
          dispatch({ type: 'mailBody', value: text.slice(0, i) });
          await sleep(22, signal);
        }
        break;
      }
      case 'grade': dispatch({ type: 'open', app: 'grader' }); break;
    }
  }, [dispatch, t]);

  const run = useCallback(async (signal: AbortSignal) => {
    const t0 = performance.now();
    // Start the cursor in the middle of the desktop.
    const areaEl = document.querySelector<HTMLElement>('.desktop-area');
    if (areaEl) {
      const a = areaEl.getBoundingClientRect();
      x.set(a.left + a.width * 0.55);
      y.set(a.top + a.height * 0.45);
    }
    try {
      for (let i = 0; i < STEPS.length; i++) {
        const step = STEPS[i];
        setCurrent(i);
        await sleep(THINK_MS, signal);
        let coord: [number, number] | null = null;
        if (step.target) {
          const el = await waitFor(step.target, signal);
          if (step.action === 'type' && step.target === '[data-mail-body]') el.scrollIntoView({ block: 'nearest' });
          const r = el.getBoundingClientRect();
          const tx = step.action === 'type' ? r.left + Math.min(24, r.width / 2) : r.left + r.width / 2;
          const ty = r.top + Math.min(r.height / 2, 40);
          coord = [tx, ty];
          await Promise.all([
            animate(x, tx, { duration: MOVE_S, ease: [0.3, 0.7, 0.2, 1] }),
            animate(y, ty, { duration: MOVE_S, ease: [0.3, 0.7, 0.2, 1] }),
          ]);
          if (signal.aborted) throw new Aborted();
        }
        if (step.action === 'left_click') setClicks((c) => c + 1);
        await exec(step, signal);
        const text = step.text === '$mailDraft' ? t.mail.agentDraft : step.text;
        const cur: [number, number] | null = coord ?? [x.get(), y.get()];
        // Let the UI settle one frame so the thumbnail shows the effect.
        await sleep(step.action === 'done' ? 400 : 60, signal);
        setTrace((tr) => [...tr, {
          i: i + 1,
          label: actionLabel(step, coord, text),
          thought: t.agent.thoughts[step.thought],
          ms: performance.now() - t0,
          thumb: snapshot(cur),
        }]);
        await sleep(step.pause ?? 200, signal);
      }
      ctrl.current = null;
      setCurrent(-1);
      setStatus('done');
    } catch (err) {
      if (!(err instanceof Aborted)) {
        console.error(err);
        ctrl.current = null;
        setCurrent(-1);
        setStatus('stopped');
      }
    }
  }, [exec, t, x, y]);

  const start = useCallback(() => {
    ctrl.current?.abort();
    const ac = new AbortController();
    ctrl.current = ac;
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
    dispatch({ type: 'reset', state: initialState() });
    setTrace([]);
    setStatus('running');
    // Defer so the reset renders first.
    requestAnimationFrame(() => { void run(ac.signal); });
  }, [dispatch, run]);

  const skip = useCallback(() => stop('user'), [stop]);

  // Any real user input stops the run immediately.
  useEffect(() => {
    if (status !== 'running') return;
    const onInput = () => stop('user');
    const opts = { capture: true, passive: true } as const;
    const evs = ['pointerdown', 'wheel', 'keydown', 'touchstart'] as const;
    evs.forEach((ev) => window.addEventListener(ev, onInput, opts));
    return () => evs.forEach((ev) => window.removeEventListener(ev, onInput, opts));
  }, [status, stop]);

  // Autoplay decision (once per visitor), mode switches, and test overrides.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const forced = params.get('agent');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mode = document.documentElement.dataset.mode;
    let seen = false;
    try { seen = localStorage.getItem(SEEN_KEY) === '1'; } catch { /* ignore */ }

    if (forced === '1' || (forced !== '0' && !reduced && mode === 'desktop' && !seen)) start();
    else showStatic();

    const onMode = (e: Event) => {
      const d = (e as CustomEvent<{ mode: string; watch?: boolean }>).detail;
      if (d.mode === 'desktop' && d.watch) start();
      if (d.mode === 'recruiter') stop('silent');
    };
    window.addEventListener('modechange', onMode);
    return () => window.removeEventListener('modechange', onMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cursor = useMemo(() => (
    <motion.div
      aria-hidden="true"
      className="agent-cursor"
      style={{ x, y, opacity: status === 'running' ? 1 : 0 }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24">
        <path d="M4 2.5l15 9.2-6.6 1.4 3.9 7.1-2.6 1.4-3.9-7.1L4.9 19z" fill="#fff" stroke="#0b0f14" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="agent-cursor-tag">agent</span>
      {clicks > 0 && <span key={clicks} className="agent-click" />}
    </motion.div>
  ), [x, y, status, clicks]);

  return { status, trace, current, start, skip, cursor };
}
