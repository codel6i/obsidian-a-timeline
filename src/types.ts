export type MoodScore = -2 | -1 | 0 | 1 | 2;

export interface MoodRecord {
  score: MoodScore;
  labels: string[];
  note: string;
  recordedAt: string;
  updatedAt: string;
}

export interface MoodMetadata {
  version: 1;
  updatedAt: string;
  moods: Record<string, MoodRecord>;
}

export interface JournalEntry {
  path: string;
  basename: string;
  /** Local date key in YYYY-MM-DD form. */
  date: string;
  title: string;
  excerpt: string;
  tags: string[];
  favorite: boolean;
  /** Raw wikilink / markdown link target of the first image, or null. */
  cover: string | null;
  wordCount: number;
  mtime: number;
  /** Lower-cased haystack used by timeline search. */
  searchText: string;
}

export type WeekStart = 'monday' | 'sunday';
export type LanguageSetting = 'auto' | 'zh' | 'en';
export type ResolvedLanguage = 'zh' | 'en';
export type MoodMarkerStyle = 'dot' | 'bar';

/** Hex colour (`#rrggbb`) per mood level — configurable in settings. */
export type MoodColorMap = Record<MoodScore, string>;

export interface TimelineSettings {
  dailyFolder: string;
  dateFormat: string;
  dateField: string;
  templatePath: string;
  weekStart: WeekStart;
  language: LanguageSetting;
  metadataPath: string;
  showCalendarMood: boolean;
  /** Show the mood stats board under the calendar (expanded by default). */
  showMoodBoard: boolean;
  moodMarkerStyle: MoodMarkerStyle;
  /** Colour used for each mood level (legend, calendar dots/bars, modal outline, pills). */
  moodColors: MoodColorMap;
  showNoteCountBadge: boolean;
  showExcerpt: boolean;
  showCover: boolean;
  showOnThisDay: boolean;
  timelinePageSize: number;
  confirmCreate: boolean;
  /** Built-in banner (a-timeline:<id>) written into newly created daily notes, '' for none. */
  defaultBanner: string;
}
