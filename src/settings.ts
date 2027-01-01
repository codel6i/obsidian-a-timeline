import type { LanguageSetting, MoodMarkerStyle, TimelineSettings, WeekStart } from './types';
import { normalizeFolder, normalizeVaultPath } from './paths';
import { RANDOM_BANNER_VALUE, canonicalBannerRef } from './builtin-banners';
import { DEFAULT_MOOD_COLORS, normalizeMoodColors } from './mood';

export const DEFAULT_SETTINGS: TimelineSettings = {
  dailyFolder: 'Timeline/Daily',
  dateFormat: 'YYYY-MM-DD',
  dateField: 'date',
  templatePath: '',
  weekStart: 'monday',
  language: 'auto',
  metadataPath: 'Timeline/timeline-metadata.json',
  showCalendarMood: true,
  showMoodBoard: true,
  moodMarkerStyle: 'dot',
  moodColors: { ...DEFAULT_MOOD_COLORS },
  showNoteCountBadge: true,
  showExcerpt: true,
  showCover: true,
  showOnThisDay: true,
  timelinePageSize: 50,
  confirmCreate: true,
  defaultBanner: '',
};

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

export function normalizeSettings(input: unknown): TimelineSettings {
  const raw = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const language = raw.language === 'zh' || raw.language === 'en' || raw.language === 'auto'
    ? (raw.language as LanguageSetting)
    : DEFAULT_SETTINGS.language;
  const weekStart: WeekStart = raw.weekStart === 'sunday' || raw.weekStart === 'monday'
    ? raw.weekStart
    : DEFAULT_SETTINGS.weekStart;
  const moodMarkerStyle: MoodMarkerStyle = raw.moodMarkerStyle === 'bar' || raw.moodMarkerStyle === 'dot'
    ? raw.moodMarkerStyle
    : DEFAULT_SETTINGS.moodMarkerStyle;
  const requestedPageSize = Number(raw.timelinePageSize);
  const pageSize = Number.isFinite(requestedPageSize)
    ? Math.min(500, Math.max(10, Math.round(requestedPageSize)))
    : DEFAULT_SETTINGS.timelinePageSize;
  const metadataPath = normalizeVaultPath(asString(raw.metadataPath, DEFAULT_SETTINGS.metadataPath));
  const requestedBanner = asString(raw.defaultBanner, DEFAULT_SETTINGS.defaultBanner);
  const defaultBanner =
    requestedBanner.toLowerCase() === RANDOM_BANNER_VALUE ? RANDOM_BANNER_VALUE : canonicalBannerRef(requestedBanner);
  return {
    dailyFolder: normalizeFolder(asString(raw.dailyFolder, DEFAULT_SETTINGS.dailyFolder)),
    dateFormat: asString(raw.dateFormat, DEFAULT_SETTINGS.dateFormat) || DEFAULT_SETTINGS.dateFormat,
    dateField: asString(raw.dateField, DEFAULT_SETTINGS.dateField) || DEFAULT_SETTINGS.dateField,
    templatePath: normalizeVaultPath(asString(raw.templatePath, DEFAULT_SETTINGS.templatePath)),
    weekStart,
    language,
    metadataPath: metadataPath || DEFAULT_SETTINGS.metadataPath,
    showCalendarMood: asBoolean(raw.showCalendarMood, DEFAULT_SETTINGS.showCalendarMood),
    showMoodBoard: asBoolean(raw.showMoodBoard, DEFAULT_SETTINGS.showMoodBoard),
    moodMarkerStyle,
    moodColors: normalizeMoodColors(raw.moodColors),
    showNoteCountBadge: asBoolean(raw.showNoteCountBadge, DEFAULT_SETTINGS.showNoteCountBadge),
    showExcerpt: asBoolean(raw.showExcerpt, DEFAULT_SETTINGS.showExcerpt),
    showCover: asBoolean(raw.showCover, DEFAULT_SETTINGS.showCover),
    showOnThisDay: asBoolean(raw.showOnThisDay, DEFAULT_SETTINGS.showOnThisDay),
    timelinePageSize: pageSize,
    confirmCreate: asBoolean(raw.confirmCreate, DEFAULT_SETTINGS.confirmCreate),
    defaultBanner,
  };
}
