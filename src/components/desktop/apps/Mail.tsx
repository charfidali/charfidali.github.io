import { useDesktop } from '../context';
import { CV_PDF } from '../../../lib/content';

export function Mail() {
  const { state, dispatch, t, profile, images, lang } = useDesktop();
  const href = `mailto:${profile.email}?subject=${encodeURIComponent(t.mail.subjectValue)}&body=${encodeURIComponent(state.mailBody)}`;

  return (
    <div className="p-5 flex flex-col gap-4 min-h-full">
      <div className="flex items-center gap-3">
        <img src={images.avatar} alt="" width={48} height={48} className="size-12 rounded-full object-cover ring-1 ring-white/15" />
        <div className="min-w-0">
          <div className="font-semibold text-white">{profile.name}</div>
          <div className="text-xs text-white/60 truncate">{profile.title}</div>
        </div>
      </div>

      <div className="card text-sm">
        <div className="grid grid-cols-[5.5rem_1fr] items-center border-b border-white/10 px-4 py-2">
          <span className="text-white/55">{t.mail.to}</span>
          <span className="text-white/90 truncate">{profile.email}</span>
        </div>
        <div className="grid grid-cols-[5.5rem_1fr] items-center border-b border-white/10 px-4 py-2">
          <span className="text-white/55">{t.mail.subject}</span>
          <span className="text-white/90">{t.mail.subjectValue}</span>
        </div>
        <label className="block px-4 py-2">
          <span className="sr-only">{t.mail.body}</span>
          <textarea
            data-mail-body
            value={state.mailBody}
            onChange={(e) => dispatch({ type: 'mailBody', value: e.target.value })}
            placeholder={t.mail.placeholder}
            rows={5}
            className="w-full resize-none bg-transparent outline-none text-white placeholder:text-white/35"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <a href={href} className="btn btn-primary">{t.mail.send}</a>
        <a href={CV_PDF[lang]} download className="btn btn-ghost">{t.ui.downloadCv}</a>
      </div>

      <div className="mt-auto">
        <h3 className="section-label">{t.mail.elsewhere}</h3>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <li><a className="link" href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a></li>
          <li><a className="link" href={profile.links.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
          <li><a className="link" href={profile.links.github} target="_blank" rel="noopener">GitHub ↗</a></li>
        </ul>
      </div>
    </div>
  );
}
