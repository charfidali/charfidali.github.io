import type { FocusArea } from '../../lib/content';

export const APPS = ['terminal', 'experience', 'browser', 'settings', 'mail', 'grader'] as const;
export type AppId = (typeof APPS)[number];
/** Apps shown in the dock (the grader only appears at the end of a run). */
export const DOCK_APPS: AppId[] = ['terminal', 'experience', 'browser', 'settings', 'mail'];

export interface Win { open: boolean; z: number; x: number; y: number }

/** Default geometry, CSS px relative to the desktop area. Clamped to the area at render. */
export const GEOMETRY: Record<AppId, { x: number; y: number; w: number; h: number }> = {
  terminal: { x: 470, y: 28, w: 600, h: 340 },
  experience: { x: 500, y: 56, w: 580, h: 640 },
  browser: { x: 460, y: 40, w: 620, h: 560 },
  settings: { x: 540, y: 80, w: 520, h: 580 },
  mail: { x: 480, y: 140, w: 560, h: 480 },
  grader: { x: 520, y: 60, w: 500, h: 560 },
};

export type TermLine =
  | { kind: 'in'; text: string }
  | { kind: 'out'; out: 'welcome' | 'whoami' | 'help' | 'skills' | 'contact' | 'cv' }
  | { kind: 'err'; text: string };

export interface State {
  wins: Record<AppId, Win>;
  zTop: number;
  focused: AppId | null;
  expanded: number[];
  areas: FocusArea[];
  termLines: TermLine[];
  termInput: string;
  termHistory: string[];
  mailBody: string;
  tab: number;
  /** Bumped to ask a window body to scroll (agent scroll action). */
  scrollReq: { app: AppId; dy: number; n: number } | null;
}

function closedWins(): Record<AppId, Win> {
  return Object.fromEntries(
    APPS.map((a) => [a, { open: false, z: 0, x: GEOMETRY[a].x, y: GEOMETRY[a].y }]),
  ) as Record<AppId, Win>;
}

/** Empty desktop — the state the agent run starts from (also what SSR renders). */
export function initialState(): State {
  return {
    wins: closedWins(),
    zTop: 1,
    focused: null,
    expanded: [],
    areas: [],
    termLines: [{ kind: 'out', out: 'welcome' }],
    termInput: '',
    termHistory: [],
    mailBody: '',
    tab: 0,
    scrollReq: null,
  };
}

/** Static desktop for returning visitors / reduced motion: Terminal (whoami) + Experience. */
export function staticState(): State {
  let s = initialState();
  s = reducer(s, { type: 'open', app: 'terminal' });
  s = { ...s, termLines: [...s.termLines, { kind: 'in', text: 'whoami' }, { kind: 'out', out: 'whoami' }] };
  s = reducer(s, { type: 'open', app: 'experience' });
  s = reducer(s, { type: 'expand', index: 0 });
  return s;
}

export type Action =
  | { type: 'open'; app: AppId }
  | { type: 'close'; app: AppId }
  | { type: 'focus'; app: AppId }
  | { type: 'move'; app: AppId; x: number; y: number }
  | { type: 'expand'; index: number; open?: boolean }
  | { type: 'area'; area: FocusArea; on?: boolean }
  | { type: 'termInput'; value: string }
  | { type: 'termSubmit'; lines: TermLine[]; raw: string }
  | { type: 'termClear' }
  | { type: 'mailBody'; value: string }
  | { type: 'tab'; index: number }
  | { type: 'scroll'; app: AppId; dy: number }
  | { type: 'reset'; state: State };

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'open':
    case 'focus': {
      const z = s.zTop + 1;
      return { ...s, zTop: z, focused: a.app, wins: { ...s.wins, [a.app]: { ...s.wins[a.app], open: true, z } } };
    }
    case 'close': {
      const wins = { ...s.wins, [a.app]: { ...s.wins[a.app], open: false } };
      const top = (Object.entries(wins) as [AppId, Win][])
        .filter(([, w]) => w.open)
        .sort((x, y) => y[1].z - x[1].z)[0];
      return { ...s, wins, focused: top ? top[0] : null };
    }
    case 'move':
      return { ...s, wins: { ...s.wins, [a.app]: { ...s.wins[a.app], x: a.x, y: a.y } } };
    case 'expand': {
      const isOpen = s.expanded.includes(a.index);
      const want = a.open ?? !isOpen;
      if (want === isOpen) return s;
      return { ...s, expanded: want ? [...s.expanded, a.index] : s.expanded.filter((i) => i !== a.index) };
    }
    case 'area': {
      const isOn = s.areas.includes(a.area);
      const want = a.on ?? !isOn;
      if (want === isOn) return s;
      return { ...s, areas: want ? [...s.areas, a.area] : s.areas.filter((x) => x !== a.area) };
    }
    case 'termInput':
      return { ...s, termInput: a.value };
    case 'termSubmit':
      return {
        ...s,
        termInput: '',
        termLines: [...s.termLines, ...a.lines].slice(-60),
        termHistory: a.raw ? [...s.termHistory, a.raw].slice(-30) : s.termHistory,
      };
    case 'termClear':
      return { ...s, termInput: '', termLines: [] };
    case 'mailBody':
      return { ...s, mailBody: a.value };
    case 'tab':
      return { ...s, tab: a.index };
    case 'scroll':
      return { ...s, scrollReq: { app: a.app, dy: a.dy, n: (s.scrollReq?.n ?? 0) + 1 } };
    case 'reset':
      return a.state;
  }
}
