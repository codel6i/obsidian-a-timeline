import type { MoodScore } from './types';

/**
 * Line-style faces used by the mood board instead of emoji.
 * The stroke uses `currentColor`, so the surrounding element's mood colour
 * (from the settings) drives the outline.
 */

const OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none"' +
  ' stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const CLOSE = '</svg>';
const HEAD = '<circle cx="12" cy="12" r="9"/>';
const DOT_EYES = '<path d="M9 10.4h.01M15 10.4h.01"/>';

const FACES: Record<MoodScore, string> = {
  [-2]:
    HEAD +
    '<path d="M8.3 9.6l1.9 1.3M15.7 9.6l-1.9 1.3"/>' +
    '<path d="M8 16.2c1.6-2.2 6.4-2.2 8 0"/>',
  [-1]: HEAD + DOT_EYES + '<path d="M8.5 15.9c1.8-1.5 5.2-1.5 7 0"/>',
  [0]: HEAD + DOT_EYES + '<path d="M8.6 15h6.8"/>',
  [1]: HEAD + DOT_EYES + '<path d="M8.5 14.2c1.8 1.5 5.2 1.5 7 0"/>',
  [2]:
    HEAD +
    '<path d="M8.2 10.9c.5-1.1 1.9-1.1 2.4 0M13.4 10.9c.5-1.1 1.9-1.1 2.4 0"/>' +
    '<path d="M7.8 13.8c1.2 2.6 7.2 2.6 8.4 0"/>',
};

/** SVG markup for the face of a mood level. */
export function moodFaceSvg(score: MoodScore): string {
  return OPEN + (FACES[score] ?? FACES[0]) + CLOSE;
}

/** Append the face of a mood level to `parent` and return the wrapper element. */
export function renderMoodFace(parent: HTMLElement, score: MoodScore, cls = ''): HTMLElement {
  const wrap = parent.createSpan(cls ? { cls } : undefined);
  wrap.innerHTML = moodFaceSvg(score);
  return wrap;
}
