import { createContext, useContext, type Dispatch } from 'react';
import type { Lang, Profile, Strings } from '../../lib/content';
import type { Action, State } from './state';

export interface Images {
  avatar: string;
  projects: Record<string, string>;
}

export interface DesktopCtx {
  lang: Lang;
  profile: Profile;
  t: Strings;
  images: Images;
  state: State;
  dispatch: Dispatch<Action>;
  /** Start (or restart) the agent run. */
  replay: () => void;
}

export const Ctx = createContext<DesktopCtx | null>(null);

export function useDesktop(): DesktopCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useDesktop outside provider');
  return c;
}

export function otherLangHref(lang: Lang) {
  return lang === 'en' ? '/de/' : '/';
}
