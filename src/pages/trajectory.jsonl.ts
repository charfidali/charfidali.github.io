import type { APIRoute } from 'astro';
import { STEPS, VIEWPORT, actionLabel } from '../agent/script';
import en from '../i18n/en.json';

/** Static export of the exact scripted trajectory the page runs (reference viewport). */
export const GET: APIRoute = () => {
  const header = {
    type: 'episode',
    task: en.agent.taskText,
    policy: 'scripted',
    viewport: VIEWPORT,
    note: 'Coordinates are CSS px at the reference viewport; the live panel shows coordinates measured on your screen.',
  };
  const lines = STEPS.map((s, i) => {
    const text = s.text === '$mailDraft' ? en.mail.agentDraft : s.text;
    return {
      type: 'step',
      step: i + 1,
      thought: en.agent.thoughts[s.thought],
      action: s.action,
      ...(s.ref ? { coordinate: s.ref } : {}),
      ...(text ? { text } : {}),
      ...(s.key ? { key: s.key } : {}),
      ...(s.action === 'scroll' ? { direction: 'down', amount: 3 } : {}),
      call: actionLabel(s, s.ref ?? null, text),
    };
  });
  const result = {
    type: 'grade',
    criteria: en.grader.criteria,
    reward: Number((en.grader.criteria.reduce((a, c) => a + c.score, 0) / en.grader.criteria.length).toFixed(2)),
    verdict: 'HIRE',
  };
  const body = [header, ...lines, result].map((o) => JSON.stringify(o)).join('\n') + '\n';
  return new Response(body, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' } });
};
