// The spectrum generator. A pure function from the
// projects to the figure's data: peaks in start-date order (sortProjects, the only ordering), their
// heights from usage_points, the seeded noise, the label rows and the sampled trace. It reads no
// clock and no random source, so the same content always gives the same data. ./html.ts turns the
// data into the home page's figure (HTML labels around an SVG trace; src/components/Spectrum.astro),
// and ./svg.ts into a standalone SVG string for the home page's Open Graph image, so the site
// draws one spectrum only.
import { shortDate } from '../../content/derive';
import { sortProjects, type Orderable } from '../../content/order';
import {
  AMPLITUDE_FLOOR,
  AMPLITUDE_RANGE,
  AXIS_FROM,
  AXIS_TO,
  BASE_Y,
  CLAMP_Y,
  HEADROOM,
  MAX_SCALE,
  PEAK_FROM,
  PEAK_HALF_WIDTHS,
  PEAK_TO,
  SAMPLE_STEP,
  TICKS,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  xOf,
} from './geometry';
import { bandsAt, noiseBands, ripple, type Band } from './noise';

/** What the generator needs from a project entry (a CollectionEntry<'projects'> has it). */
export interface SpectrumProject extends Orderable {
  data: Orderable['data'] & { name: string; slug: string; usage_points: number };
}

export interface SpectrumOptions {
  /** Peak labels that differ from the project's name, by slug (site.yaml, spectrum.short_labels). */
  shortLabels?: Readonly<Record<string, string>>;
}

export interface Peak {
  slug: string;
  /** The label's first line: the project's name, or its short label. */
  label: string;
  /** The label's second line: the start date, as on the cards ("3 Nov"). */
  date: string;
  /** The project's page. */
  href: string;
  usage: number;
  /** h of spec 3.3. */
  amplitude: number;
  wavenumber: number;
  halfWidth: number;
  /** The peak's centre, in user units from the left edge (0 to VIEW_WIDTH). */
  x: number;
  /** The trace's y at the peak's centre, in user units from the top (0 to VIEW_HEIGHT). */
  apexY: number;
  /**
   * The label's row where labels stand in rows: 0 is the upper row, 1 the lower; the projects
   * take them in turn, the first on the upper, so neighbours never share one.
   */
  row: 0 | 1;
}

export interface Sample {
  wavenumber: number;
  absorbance: number;
  x: number;
  /** Where the sample is drawn: never above the clamp line. */
  y: number;
  /** True when the sample would be drawn above the clamp line and was held at it. */
  clamped: boolean;
}

export interface Spectrum {
  width: number;
  height: number;
  /** The baseline's y (zero absorbance). */
  baseY: number;
  /** The clamp line: no sample is drawn above it. */
  clampY: number;
  /** User units per unit of absorbance. */
  scale: number;
  /** The distance between neighbouring peaks, as a share of the width (1 for a lone peak). */
  step: number;
  ticks: { wavenumber: number; x: number }[];
  peaks: Peak[];
  /** The noise bands (./noise.ts). */
  bands: Band[];
  samples: Sample[];
  /** The trace as an SVG path. */
  path: string;
}

/** h = 0.18 + 0.7 × sqrt(usage / max_usage); with no usage at all, every peak gets 0.18. */
export function amplitude(usage: number, maxUsage: number): number {
  return maxUsage > 0
    ? AMPLITUDE_FLOOR + AMPLITUDE_RANGE * Math.sqrt(usage / maxUsage)
    : AMPLITUDE_FLOOR;
}

/** The peaks' centres: evenly spaced from PEAK_FROM to PEAK_TO; a lone peak sits midway. */
export function peakWavenumbers(count: number): number[] {
  if (count === 1) return [(PEAK_FROM + PEAK_TO) / 2];
  return Array.from(
    { length: count },
    (_, i) => PEAK_FROM - (i * (PEAK_FROM - PEAK_TO)) / (count - 1),
  );
}

const round1 = (value: number) => value.toFixed(1);

/** Builds the spectrum for `projects`, in whatever order they come. */
export function buildSpectrum(
  projects: readonly SpectrumProject[],
  options: SpectrumOptions = {},
): Spectrum {
  const ordered = sortProjects(projects);
  const maxUsage = Math.max(0, ...ordered.map((p) => p.data.usage_points));
  const centres = peakWavenumbers(ordered.length);
  const shapes = ordered.map((project, i) => ({
    project,
    wavenumber: centres[i] ?? PEAK_FROM,
    height: amplitude(project.data.usage_points, maxUsage),
    halfWidth: PEAK_HALF_WIDTHS[i % PEAK_HALF_WIDTHS.length] ?? PEAK_HALF_WIDTHS[0] ?? 1,
  }));
  const bands = noiseBands();
  // Peaks first, then the noise, summed in one pass as the prototype does.
  const all: Band[] = [...shapes, ...bands];
  const absorbanceAt = (wavenumber: number) => bandsAt(wavenumber, all) + ripple(wavenumber);

  const wavenumbers: number[] = [];
  for (let wn = AXIS_FROM; wn >= AXIS_TO; wn -= SAMPLE_STEP) wavenumbers.push(wn);
  const absorbances = wavenumbers.map(absorbanceAt);
  const apexAbsorbances = shapes.map((shape) => absorbanceAt(shape.wavenumber));

  // MAX_SCALE, unless the tallest point would then come within HEADROOM of the clamp.
  const tallest = Math.max(...absorbances, ...apexAbsorbances);
  const room = BASE_Y - CLAMP_Y - HEADROOM;
  const scale = tallest > 0 ? Math.min(MAX_SCALE, room / tallest) : MAX_SCALE;
  const rawY = (absorbance: number) => BASE_Y - absorbance * scale;

  const samples: Sample[] = wavenumbers.map((wavenumber, i) => {
    const absorbance = absorbances[i] ?? 0;
    const y = rawY(absorbance);
    return {
      wavenumber,
      absorbance,
      x: xOf(wavenumber),
      y: Math.max(CLAMP_Y, y),
      clamped: y <= CLAMP_Y,
    };
  });

  const step =
    shapes.length > 1
      ? (xOf(centres[1] ?? PEAK_TO) - xOf(centres[0] ?? PEAK_FROM)) / VIEW_WIDTH
      : 1;

  const peaks: Peak[] = shapes.map((shape, i) => {
    const { slug, name } = shape.project.data;
    return {
      slug,
      label: options.shortLabels?.[slug] ?? name,
      date: shortDate(shape.project.data.start),
      href: `/projects/${slug}/`,
      usage: shape.project.data.usage_points,
      amplitude: shape.height,
      wavenumber: shape.wavenumber,
      halfWidth: shape.halfWidth,
      x: xOf(shape.wavenumber),
      apexY: Math.max(CLAMP_Y, rawY(apexAbsorbances[i] ?? 0)),
      row: i % 2 === 0 ? 0 : 1,
    };
  });

  return {
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    baseY: BASE_Y,
    clampY: CLAMP_Y,
    scale,
    step,
    ticks: TICKS.map((wavenumber) => ({ wavenumber, x: xOf(wavenumber) })),
    peaks,
    bands,
    samples,
    path: samples.map((s, i) => `${i === 0 ? 'M' : 'L'}${round1(s.x)} ${round1(s.y)}`).join(''),
  };
}
