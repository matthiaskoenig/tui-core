/**
 * A line of SVG text which has to fit a width it does not choose: the name of a number in the
 * band, the name of an object on its card. The same name is longer in German than in English,
 * and an SVG text never wraps by itself, so it is written on one line while it fits, broken at
 * the space which halves it best when it may take two, and squeezed only when even that is too
 * wide. A name cut off with an ellipsis is a name the visitor cannot read, so nothing is cut.
 */

import {svg} from "./svg.js";

/**
 * The lines a text is written on when it may take at most `lines` of them: itself, or its words
 * broken at the space which leaves the two lines as even as possible. One word stays one line,
 * since a word broken without a hyphen reads as a typo.
 */
export function breakLines(text: string, lines: 1 | 2): readonly string[] {
  const words = text.trim().split(/\s+/u).filter(word => word !== "");
  if (lines === 1 || words.length < 2) return [words.join(" ")];
  let best = 1;
  let bestGap = Infinity;
  for (let at = 1; at < words.length; at++) {
    const gap = Math.abs(
      words.slice(0, at).join(" ").length - words.slice(at).join(" ").length);
    if (gap < bestGap) {
      bestGap = gap;
      best = at;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

/** How wide a piece of text is, or zero where nothing is rendered yet. */
export function textWidth(element: SVGTextContentElement): number {
  try {
    return element.getComputedTextLength();
  } catch {
    return 0;
  }
}

/**
 * Writes `text` into `element` within `width`, on as few lines as it takes and never more than
 * `lines`, each line a `tspan` `lineHeight` below the one before. A line which is still too wide
 * is squeezed to the width. The vertical place of the first line is the caller's, which knows
 * whether a second line grows its block up or down. Returns the number of lines written, or
 * zero when nothing could be measured yet, which says the caller should fit it again later.
 */
export function fitText(
  element: SVGTextElement, text: string, width: number, lineHeight: number, lines: 1 | 2 = 1,
): number {
  if (text.trim() === "") {
    element.replaceChildren();
    return 1;
  }
  const x = element.getAttribute("x") ?? "0";
  const write = (parts: readonly string[]): SVGTSpanElement[] => {
    element.replaceChildren();
    return parts.map((part, index) => {
      const span = svg("tspan", {x, dy: index === 0 ? 0 : lineHeight}, element);
      span.textContent = part;
      return span;
    });
  };

  let spans = write(breakLines(text, 1));
  const single = spans[0] === undefined ? 0 : textWidth(spans[0]);
  if (single <= 0) return 0;
  if (width <= 0) return 1;
  if (single > width && lines === 2) {
    const parts = breakLines(text, 2);
    if (parts.length === 2) spans = write(parts);
  }
  for (const span of spans) {
    const measured = textWidth(span);
    if (measured > width) {
      span.setAttribute("textLength", width.toFixed(1));
      span.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
  }
  return spans.length;
}
