/**
 * The scripted "computer-use" trajectory. This single list drives the live run in the
 * browser AND the static /trajectory.jsonl export, so the download is exactly what runs.
 *
 * `ref` = target centre in CSS px for the reference viewport 1440×900 (measured with
 * Playwright via scripts/shots.mjs, which logs the measured actions). The live panel shows coordinates
 * measured on the visitor's own screen instead.
 */
import type { AppId } from '../components/desktop/state';
import type { FocusArea } from '../lib/content';

export type ThoughtKey =
  | 'observe' | 'openTerminal' | 'typeWhoami' | 'enter' | 'observe2' | 'openExperience'
  | 'expandLatest' | 'scroll' | 'openSettings' | 'toggleAi' | 'toggleFullstack' | 'observe3'
  | 'openMail' | 'focusBody' | 'typeMail' | 'finish';

export type Effect =
  | { kind: 'open'; app: AppId }
  | { kind: 'expand'; index: number }
  | { kind: 'termType'; text: string }
  | { kind: 'termEnter' }
  | { kind: 'scroll'; app: AppId; dy: number }
  | { kind: 'area'; area: FocusArea }
  | { kind: 'mailFocus' }
  | { kind: 'mailType' }
  | { kind: 'grade' };

export interface Step {
  thought: ThoughtKey;
  action: 'screenshot' | 'left_click' | 'type' | 'key' | 'scroll' | 'done';
  /** CSS selector of the element the cursor moves to. */
  target?: string;
  /** For type(): literal text, or '$mailDraft' for the localized mail draft. */
  text?: string;
  key?: string;
  effect?: Effect;
  ref?: [number, number];
  /** Pause after the step, ms. */
  pause?: number;
}

export const VIEWPORT: [number, number] = [1440, 900];

export const STEPS: Step[] = [
  { thought: 'observe', action: 'screenshot', pause: 500 },
  { thought: 'openTerminal', action: 'left_click', target: '[data-dock="terminal"]', effect: { kind: 'open', app: 'terminal' }, ref: [442, 857] },
  { thought: 'typeWhoami', action: 'type', text: 'whoami', target: '[data-term-input]', effect: { kind: 'termType', text: 'whoami' } },
  { thought: 'enter', action: 'key', key: 'Enter', effect: { kind: 'termEnter' }, pause: 700 },
  { thought: 'observe2', action: 'screenshot', pause: 300 },
  { thought: 'openExperience', action: 'left_click', target: '[data-dock="experience"]', effect: { kind: 'open', app: 'experience' }, ref: [496, 857] },
  { thought: 'expandLatest', action: 'left_click', target: '[data-exp-toggle="0"]', effect: { kind: 'expand', index: 0 }, ref: [790, 225], pause: 500 },
  { thought: 'scroll', action: 'scroll', target: '[data-win-body="experience"]', effect: { kind: 'scroll', app: 'experience', dy: 260 }, ref: [790, 177], pause: 600 },
  { thought: 'openSettings', action: 'left_click', target: '[data-dock="settings"]', effect: { kind: 'open', app: 'settings' }, ref: [604, 857] },
  { thought: 'toggleAi', action: 'left_click', target: '[data-area-switch="ai"]', effect: { kind: 'area', area: 'ai' }, ref: [800, 253] },
  { thought: 'toggleFullstack', action: 'left_click', target: '[data-area-switch="fullstack"]', effect: { kind: 'area', area: 'fullstack' }, ref: [800, 294] },
  { thought: 'observe3', action: 'screenshot', pause: 700 },
  { thought: 'openMail', action: 'left_click', target: '[data-dock="mail"]', effect: { kind: 'open', app: 'mail' }, ref: [658, 857] },
  { thought: 'focusBody', action: 'left_click', target: '[data-mail-body]', effect: { kind: 'mailFocus' }, ref: [760, 428] },
  { thought: 'typeMail', action: 'type', text: '$mailDraft', effect: { kind: 'mailType' }, pause: 500 },
  { thought: 'finish', action: 'done', effect: { kind: 'grade' } },
];

export function actionLabel(step: Step, coord: [number, number] | null, text?: string): string {
  const c = coord ? `${Math.round(coord[0])}, ${Math.round(coord[1])}` : '';
  switch (step.action) {
    case 'screenshot': return 'screenshot()';
    case 'left_click': return `left_click(${c})`;
    case 'type': return `type(${JSON.stringify(shorten(text ?? step.text ?? ''))})`;
    case 'key': return `key(${JSON.stringify(step.key)})`;
    case 'scroll': return `scroll(${c}, "down", 3)`;
    case 'done': return 'done()';
  }
}

function shorten(s: string) {
  return s.length > 28 ? s.slice(0, 27) + '…' : s;
}
