// Small helpers for writing the spectrum's markup as strings (./html.ts, ./svg.ts).

/** A coordinate, rounded to 0.01 user unit. */
export const num = (value: number): string => String(Math.round(value * 100) / 100);

/** A share (0 to 1) as a CSS percentage with four decimals. */
export const percent = (share: number): string => `${(share * 100).toFixed(4)}%`;

/** A share (0 to 1) as a plain number with four decimals. */
export const fraction = (share: number): string => share.toFixed(4);

export const escapeText = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const escapeAttribute = (text: string): string => escapeText(text).replace(/"/g, '&quot;');
