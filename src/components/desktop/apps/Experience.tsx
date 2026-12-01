import { AnimatePresence, motion } from 'motion/react';
import { useDesktop } from '../context';
import { experienceAreas, formatRange } from '../../../lib/content';

const AREAS = experienceAreas();

export function Experience() {
  const { state, dispatch, t, profile, lang } = useDesktop();
  const filtering = state.areas.length > 0;

  return (
    <div className="p-4 sm:p-5 space-y-6">
      <section aria-labelledby="exp-h">
        <h3 id="exp-h" className="section-label">{t.experience.heading}</h3>
        <ol className="space-y-3">
          {profile.experience.map((e, i) => {
            const open = state.expanded.includes(i);
            const match = AREAS[i].some((a) => state.areas.includes(a));
            const panelId = `exp-panel-${i}`;
            return (
              <li
                key={i}
                data-exp={i}
                className={`card transition-all duration-300 ${filtering ? (match ? 'card-match' : 'opacity-45') : ''}`}
              >
                <button
                  type="button"
                  data-exp-toggle={i}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => dispatch({ type: 'expand', index: i })}
                  className="w-full text-left p-4 flex gap-3 items-start rounded-xl"
                >
                  <div className="flex-1 min-w-0">
                    <div className="date-pill">{formatRange(e.start, e.end, lang, t.ui.present)}</div>
                    <div className="mt-1.5 font-semibold text-white leading-snug">{e.role}</div>
                    <div className="text-sm text-white/65">
                      {e.company} · {e.location}
                    </div>
                  </div>
                  <span className="sr-only">{open ? t.experience.collapse : t.experience.expand}</span>
                  <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" className={`mt-1 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`}>
                    <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 text-sm text-white/80 space-y-3">
                        {'context' in e && e.context && <p className="italic text-white/60">{e.context}</p>}
                        <ul className="list-disc pl-5 space-y-1.5 marker:text-accent/70">
                          {e.highlights.map((h, j) => <li key={j}>{h}</li>)}
                        </ul>
                        <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
                          {e.skills.map((s) => <li key={s} className="chip">{s}</li>)}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="edu-h">
        <h3 id="edu-h" className="section-label">{t.experience.education}</h3>
        <ol className="space-y-3">
          {profile.education.map((ed, i) => (
            <li key={i} className="card p-4">
              <div className="date-pill">{formatRange(ed.start, ed.end, lang, t.ui.present)}</div>
              <div className="mt-1.5 font-semibold text-white leading-snug">{ed.degree}</div>
              <div className="text-sm text-white/65">{ed.school} · {ed.location}</div>
              {'note' in ed && ed.note && <p className="mt-2 text-sm text-accent/90">{ed.note}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
