import { useDesktop } from '../context';
import { FOCUS_AREAS, skillAreas } from '../../../lib/content';

const SKILL_AREAS = skillAreas();

export function Settings() {
  const { state, dispatch, t, profile, replay } = useDesktop();

  return (
    <div className="p-5 space-y-6">
      <section aria-labelledby="focus-h">
        <h3 id="focus-h" className="section-label">{t.settings.focus}</h3>
        <p className="text-xs text-white/55 -mt-1 mb-3">{t.settings.focusHint}</p>
        <ul className="card divide-y divide-white/10">
          {FOCUS_AREAS.map((a) => {
            const on = state.areas.includes(a);
            return (
              <li key={a}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  data-area-switch={a}
                  onClick={() => dispatch({ type: 'area', area: a })}
                  className="w-full flex items-center justify-between gap-4 px-4 py-2.5 text-left rounded-xl"
                >
                  <span className="text-sm text-white/90">{t.settings.areas[a]}</span>
                  <span className={`switch ${on ? 'switch-on' : ''}`} aria-hidden="true"><span /></span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="skills-h">
        <h3 id="skills-h" className="section-label">{t.settings.allSkills}</h3>
        <dl className="space-y-3">
          {Object.entries(profile.skills).map(([group, items], gi) => (
            <div key={group}>
              <dt className="text-xs font-medium text-white/60 mb-1.5">{group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-1.5">
                  {items.map((s, si) => {
                    const hit = SKILL_AREAS[gi]?.[si]?.some((a) => state.areas.includes(a));
                    return <li key={s} className={`chip ${hit ? 'chip-hit' : ''}`}>{s}</li>;
                  })}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="lang-h">
        <h3 id="lang-h" className="section-label">{t.settings.languages}</h3>
        <dl className="card divide-y divide-white/10 text-sm">
          {profile.languages.map((l) => (
            <div key={l.name} className="flex justify-between gap-4 px-4 py-2">
              <dt className="text-white/90">{l.name}</dt>
              <dd className="text-white/60 text-right">{l.level}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="soft-h">
        <h3 id="soft-h" className="section-label">{t.settings.softSkills}</h3>
        <ul className="flex flex-wrap gap-1.5">
          {profile.softSkills.map((s) => <li key={s} className="chip">{s}</li>)}
        </ul>
      </section>

      <button type="button" className="btn btn-ghost" onClick={replay}>↻ {t.settings.replay}</button>
    </div>
  );
}
