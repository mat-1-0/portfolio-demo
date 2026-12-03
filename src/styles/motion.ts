// The motion module's TypeScript side: the values of ./motion.css as typed numbers for
// `motion` (Framer Motion) in the React islands. motion.css is the one place the values live; this
// file parses it (at build time on the server, at module load in an island) and holds none.
//
//   import { duration, delay, ease, springEase, scale, distance } from '../styles/motion';
//   <motion.div transition={{ duration: duration.entrance, delay: delay.entrance + delay.lede,
//     ease: ease.entrance }} initial={{ y: -distance.entranceOffset }} />
//   <motion.button whileTap={{ scale: scale.press }}
//     transition={{ duration: duration.press, ease: springEase }} />
//
// Units: durations and delays in seconds, distances in px, easings as cubic-bezier tuples (which
// `motion` takes as `ease`) and the spring as a function of progress, scales, springs and opacities
// unitless. A variable this file names but motion.css lacks, or a value in the wrong unit, throws
// when the module loads, so the build fails. The values do not change under reduced motion here:
// islands check `prefers-reduced-motion` themselves (motion.css zeroes the CSS side).
import css from './motion.css?raw';
import { themeValues } from './read-css';

const values = themeValues(css);

/** Every variable this module reads from motion.css, filled in as the groups below are built. */
export const MOTION_VARIABLES: string[] = [];

export type Bezier = readonly [number, number, number, number];

const NUMBER = String.raw`-?(?:\d+\.?\d*|\.\d+)`;

/** `0.4s` or `300ms`, in seconds. */
export function seconds(value: string): number {
  const m = new RegExp(`^(${NUMBER})(ms|s)$`).exec(value);
  if (!m) throw new Error(`not a time: "${value}"`);
  return m[2] === 'ms' ? Number(m[1]) / 1000 : Number(m[1]);
}

/** `6px`, in px. */
export function pixels(value: string): number {
  const m = new RegExp(`^(${NUMBER})px$`).exec(value);
  if (!m) throw new Error(`not a length in px: "${value}"`);
  return Number(m[1]);
}

/** A unitless number. */
export function unitless(value: string): number {
  if (!new RegExp(`^${NUMBER}$`).test(value)) throw new Error(`not a number: "${value}"`);
  return Number(value);
}

/** `cubic-bezier(0.16, 1, 0.3, 1)`, as a tuple. */
export function bezier(value: string): Bezier {
  const m = /^cubic-bezier\(([^)]*)\)$/.exec(value);
  const parts = m ? m[1].split(',').map((p) => unitless(p.trim())) : [];
  if (parts.length !== 4) throw new Error(`not a cubic-bezier(): "${value}"`);
  return [parts[0], parts[1], parts[2], parts[3]];
}

/** `linear(0, 0.066, ..., 1)` with evenly spaced points (no stops), as its list of outputs. */
export function linearPoints(value: string): readonly number[] {
  const m = /^linear\(([^)]*)\)$/.exec(value);
  const parts = m ? m[1].split(',').map((p) => unitless(p.trim())) : [];
  if (parts.length < 2) throw new Error(`not a linear() easing of plain numbers: "${value}"`);
  return parts;
}

/** The easing function a `linear()` list draws: straight lines between evenly spaced points. */
export function linearEasing(points: readonly number[]): (t: number) => number {
  const last = points.length - 1;
  return (t: number) => {
    if (t <= 0) return points[0];
    if (t >= 1) return points[last];
    const x = t * last;
    const i = Math.floor(x);
    return points[i] + (points[i + 1] - points[i]) * (x - i);
  };
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function read<T>(name: string, parse: (value: string) => T): T {
  const value = values.get(name);
  if (value === undefined) throw new Error(`src/styles/motion.css does not define ${name}`);
  try {
    const parsed = parse(value);
    MOTION_VARIABLES.push(name);
    return parsed;
  } catch (err) {
    throw new Error(`src/styles/motion.css ${name}: ${(err as Error).message}`);
  }
}

function group<const K extends readonly string[], T>(
  prefix: string,
  keys: K,
  parse: (value: string) => T,
  suffix = '',
): { readonly [P in K[number]]: T } {
  const out: Record<string, T> = {};
  for (const key of keys) out[key] = read(`${prefix}${kebab(key)}${suffix}`, parse);
  return out as { readonly [P in K[number]]: T };
}

/** Durations, in seconds. press, hover and state are redesign-1's T8; the rest Magic UI's. */
export const duration = group(
  '--transition-duration-',
  [
    'press',
    'hover',
    'state',
    'entrance',
    'spotlight',
    'beam',
    'borderBeam',
    'shimmer',
    'shimmerSweep',
    'instant',
  ],
  seconds,
);

/** Delays, in seconds. `entrance` is added to every entrance delay (BlurFade). */
export const delay = group(
  '--transition-delay-',
  ['entrance', 'badge', 'name', 'lede', 'projectHeader', 'beamStep', 'beamReturn'],
  seconds,
);

/** Easings, as cubic-bezier tuples. `out` is T8's, for state changes and fades. */
export const ease = group('--ease-', ['out', 'entrance', 'outExpo', 'shimmer', 'linear'], bezier);

/** T8's no-bounce spring (--ease-spring), as the points of its `linear()`... */
export const springPoints = read('--ease-spring', linearPoints);
/** ...and as the easing function `motion` takes (`ease: springEase`). */
export const springEase = linearEasing(springPoints);

/** Scales: a pressed control (T8). */
export const scale = group('--scale-', ['press'], unitless);

/** Distances and sizes of moving things, in px. */
export const distance = group(
  '--motion-',
  [
    'entranceOffset',
    'entranceBlur',
    'inViewMargin',
    'shimmerWidth',
    'spotlightSize',
    'borderBeamSize',
    'beamCurvature',
  ],
  pixels,
);

/** Opacities of moving things. */
export const opacity = group('--motion-', ['spotlight'], unitless, '-opacity');

/** Springs, as `motion`'s `useSpring` takes them. */
export const spring = {
  ticker: group('--motion-spring-ticker-', ['stiffness', 'damping'], unitless),
} as const;
