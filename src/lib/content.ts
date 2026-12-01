import profileEn from '../../content/profile.json';
import profileDe from '../../content/profile.de.json';
import en from '../i18n/en.json';
import de from '../i18n/de.json';

export type Lang = 'en' | 'de';
export const LANGS: Lang[] = ['en', 'de'];

export interface Experience {
  role: string; company: string; location: string; start: string; end?: string;
  context?: string; highlights: string[]; skills: string[];
}
export interface Education {
  degree: string; school: string; location: string; start: string; end?: string; note?: string;
}
export interface Project { name: string; category: string; description?: string; url?: string; image: string }
export interface Profile {
  name: string; shortName: string; title: string; degreeNote: string; location: string;
  email: string; phone: string; links: { github: string; linkedin: string };
  summary: string;
  experience: Experience[];
  education: Education[];
  languages: { name: string; level: string }[];
  skills: Record<string, string[]>;
  softSkills: string[];
  projects: Project[];
}
export type Strings = typeof en;

const profiles: Record<Lang, Profile> = { en: profileEn, de: profileDe };
const strings: Record<Lang, Strings> = { en, de: de as Strings };

export function getContent(lang: Lang) {
  return { profile: profiles[lang], t: strings[lang] };
}

export const CV_PDF = '/assets/Mohamed_Ali_Charfi_Lebenslauf.pdf';

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'],
};

/** "2025-08" → "Aug 2025" / "Aug. 2025" */
export function formatMonth(ym: string, lang: Lang): string {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[lang][m - 1]} ${y}`;
}

export function formatRange(start: string, end: string | undefined, lang: Lang, present: string) {
  return `${formatMonth(start, lang)} – ${end ? formatMonth(end, lang) : present}`;
}

/** Same-language-independent ids for experience entries (by index order in both files). */
export function expId(i: number) {
  return `exp-${i}`;
}

/**
 * Focus areas group skills that already appear in the CV. They only drive highlighting
 * in Experience / Settings; they never add facts. Matching is done on the EN skill list,
 * by index, so both languages highlight the same roles.
 */
export const FOCUS_AREAS = ['ai', 'fullstack', 'mobile', 'devops', 'it'] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

const FOCUS_KEYWORDS: Record<FocusArea, string[]> = {
  ai: ['Reinforcement Learning', 'RLHF', 'RLVR', 'Computer Use', 'AI Agent Evaluation', 'Grader Design', 'MCP', 'Claude Code', 'Computer-Use Agents', 'LLM & Agent Evaluation', 'Prompt Engineering', 'Task & Benchmark Design', 'Seed Data', 'Automated Graders'],
  fullstack: ['Java', 'Spring Boot', 'Angular', 'Node.js', 'REST APIs', 'SQL', 'JavaScript', 'JEE', '.NET', 'Symfony', 'PHP', 'Microservices', 'Full-Stack', 'MySQL', 'PostgreSQL', 'Microsoft SQL Server', 'HTML', 'CSS', 'Software Testing'],
  mobile: ['Flutter', 'Dart', 'Mobile Development', 'Mobile', 'UI/UX'],
  devops: ['Docker', 'Git', 'CI/CD', 'Jenkins', 'Scrum', 'UML', 'Debugging'],
  it: ['IT Support', 'Hardware & Maintenance', 'Windows', 'Networking (LAN, TCP/IP)', 'User Management'],
};

/** Which focus areas each experience entry (by index) matches. */
export function experienceAreas(): FocusArea[][] {
  return profileEn.experience.map((e) =>
    FOCUS_AREAS.filter((a) => e.skills.some((s) => FOCUS_KEYWORDS[a].includes(s))),
  );
}

/** Which focus areas a skill (EN skill list position: group index + item index) matches. */
export function skillAreas(): FocusArea[][][] {
  return Object.values(profileEn.skills).map((items) =>
    items.map((s) => FOCUS_AREAS.filter((a) => FOCUS_KEYWORDS[a].includes(s))),
  );
}

export function latestRole(p: Profile) {
  return p.experience[0];
}
