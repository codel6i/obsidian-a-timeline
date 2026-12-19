import { describe, expect, it } from 'vitest';
import { resolveLanguage, translate } from '../src/i18n';

describe('resolveLanguage', () => {
  it('honours explicit settings', () => {
    expect(resolveLanguage('zh', 'en-US')).toBe('zh');
    expect(resolveLanguage('en', 'zh-CN')).toBe('en');
  });

  it('follows the system language when set to auto', () => {
    expect(resolveLanguage('auto', 'zh-CN')).toBe('zh');
    expect(resolveLanguage('auto', 'zh')).toBe('zh');
    expect(resolveLanguage('auto', 'en-US')).toBe('en');
    expect(resolveLanguage('auto', 'fr-FR')).toBe('en');
    expect(resolveLanguage('auto', '')).toBe('en');
  });
});

describe('translate', () => {
  it('returns Chinese and English strings', () => {
    expect(translate('zh', 'view.calendar')).toBe('日历');
    expect(translate('en', 'view.calendar')).toBe('Calendar');
  });

  it('interpolates variables', () => {
    expect(translate('zh', 'timeline.count', { count: 3 })).toBe('共 3 条记录');
    expect(translate('en', 'timeline.streak', { days: 5 })).toBe('5-day streak');
  });

  it('keeps unknown keys visible', () => {
    expect(translate('en', 'missing.key')).toBe('missing.key');
  });

  it('has a non-empty string for every zh key in en too', () => {
    // Spot-check a few critical keys used by views.
    for (const key of ['mood.title', 'settings.dailyFolder', 'cal.onThisDay', 'mood.saved']) {
      expect(translate('en', key)).not.toBe(key);
      expect(translate('zh', key)).not.toBe(key);
    }
  });
});
