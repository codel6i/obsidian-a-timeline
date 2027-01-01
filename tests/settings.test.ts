import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/settings';

describe('normalizeSettings', () => {
  it('returns defaults for missing or invalid input', () => {
    expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings('nope')).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings([])).toEqual(DEFAULT_SETTINGS);
  });

  it('normalizes folders and paths', () => {
    const settings = normalizeSettings({
      dailyFolder: '/Timeline//Daily/',
      templatePath: '/Templates/Daily.md',
      metadataPath: '/Timeline/meta.json',
    });
    expect(settings.dailyFolder).toBe('Timeline/Daily');
    expect(settings.templatePath).toBe('Templates/Daily.md');
    expect(settings.metadataPath).toBe('Timeline/meta.json');
  });

  it('allows an empty daily folder (whole vault)', () => {
    expect(normalizeSettings({ dailyFolder: '' }).dailyFolder).toBe('');
  });

  it('falls back for invalid enums', () => {
    const settings = normalizeSettings({ weekStart: 'friday', language: 'klingon', moodMarkerStyle: 'line' });
    expect(settings.weekStart).toBe('monday');
    expect(settings.language).toBe('auto');
    expect(settings.moodMarkerStyle).toBe('dot');
  });

  it('keeps valid enums', () => {
    const settings = normalizeSettings({ weekStart: 'sunday', language: 'en', moodMarkerStyle: 'bar' });
    expect(settings.weekStart).toBe('sunday');
    expect(settings.language).toBe('en');
    expect(settings.moodMarkerStyle).toBe('bar');
  });

  it('clamps the page size and rejects non-numbers', () => {
    expect(normalizeSettings({ timelinePageSize: 3 }).timelinePageSize).toBe(10);
    expect(normalizeSettings({ timelinePageSize: 9999 }).timelinePageSize).toBe(500);
    expect(normalizeSettings({ timelinePageSize: 73.6 }).timelinePageSize).toBe(74);
    expect(normalizeSettings({ timelinePageSize: 'abc' }).timelinePageSize).toBe(DEFAULT_SETTINGS.timelinePageSize);
  });

  it('only accepts real booleans for toggles', () => {
    const settings = normalizeSettings({
      showCalendarMood: 'yes',
      showExcerpt: false,
      confirmCreate: 0,
      showCover: undefined,
    });
    expect(settings.showCalendarMood).toBe(true);
    expect(settings.showExcerpt).toBe(false);
    expect(settings.confirmCreate).toBe(true);
    expect(settings.showCover).toBe(true);
  });

  it('falls back for blank date patterns and metadata paths', () => {
    const settings = normalizeSettings({ dateFormat: '   ', dateField: '', metadataPath: '  ' });
    expect(settings.dateFormat).toBe('YYYY-MM-DD');
    expect(settings.dateField).toBe('date');
    expect(settings.metadataPath).toBe(DEFAULT_SETTINGS.metadataPath);
  });

  it('accepts only known built-in banner refs', () => {
    expect(normalizeSettings({ defaultBanner: 'a-timeline:SEA' }).defaultBanner).toBe('a-timeline:sea');
    expect(normalizeSettings({ defaultBanner: 'a-timeline:unknown' }).defaultBanner).toBe('');
    expect(normalizeSettings({ defaultBanner: 'assets/x.svg' }).defaultBanner).toBe('');
    expect(normalizeSettings({}).defaultBanner).toBe('');
    // the random sentinel survives normalisation; anything else unknown still collapses
    expect(normalizeSettings({ defaultBanner: 'random' }).defaultBanner).toBe('random');
    expect(normalizeSettings({ defaultBanner: ' RANDOM ' }).defaultBanner).toBe('random');
  });

  it('trims strings', () => {
    const settings = normalizeSettings({ dateFormat: '  YYYY/MM/DD  ', dateField: '  created ' });
    expect(settings.dateFormat).toBe('YYYY/MM/DD');
    expect(settings.dateField).toBe('created');
  });
});
