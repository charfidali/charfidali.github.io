import { motion } from 'motion/react';
import { useDesktop } from '../context';

export function Grader() {
  const { t, dispatch } = useDesktop();
  const crit = t.grader.criteria;
  const reward = crit.reduce((a, c) => a + c.score, 0) / crit.length;

  return (
    <div className="p-5 font-mono text-[13px]">
      <div className="text-white/55">{t.grader.title}</div>
      <ul className="mt-4 space-y-3">
        {crit.map((c, i) => (
          <li key={c.label}>
            <div className="flex justify-between gap-3 text-white/85">
              <span className="font-sans text-sm">{c.label}</span>
              <span className="tabular-nums text-accent">{c.score.toFixed(2)}</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: `${c.score * 100}%` }}
                transition={{ delay: 0.15 + i * 0.25, duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </li>
        ))}
      </ul>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 + crit.length * 0.25 + 0.3 }}
        className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-4"
      >
        <div className="flex items-baseline justify-between">
          <span className="text-white/70">{t.grader.reward}</span>
          <span className="text-2xl font-semibold text-white tabular-nums">{reward.toFixed(2)}</span>
        </div>
        <div className="flex items-baseline justify-between mt-1">
          <span className="text-white/70">{t.grader.verdict}</span>
          <span className="text-lg font-bold tracking-widest text-accent">{t.grader.hire} ✓</span>
        </div>
      </motion.div>
      <p className="mt-4 font-sans text-xs italic text-white/55">{t.grader.joke}</p>
      <button type="button" className="btn btn-primary mt-4 font-sans" onClick={() => dispatch({ type: 'open', app: 'mail' })}>
        {t.grader.cta}
      </button>
    </div>
  );
}
