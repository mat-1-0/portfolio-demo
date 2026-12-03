// The spectrum's noise: 46 weak bands from a seeded generator plus a
// fine ripple, exactly the prototype's (reference/prototype/src/Spectrum.tsx), so the trace reads
// like a real scan, carries at least the prototype's noise, and is the same on every build. The
// bands depend on nothing but the seed: adding a project moves the peaks, never the noise.

/** The prototype's seed and band count. */
export const NOISE_SEED = 7;
export const NOISE_BAND_COUNT = 46;

/** A Lorentzian band: centre in cm⁻¹, height in absorbance, half width at half height in cm⁻¹. */
export interface Band {
  wavenumber: number;
  height: number;
  halfWidth: number;
}

/**
 * The Park–Miller generator the prototype uses: each call returns the next number in (0, 1). The
 * products stay below 2^53, so every step is exact.
 */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** The noise bands, in the prototype's order of draws (centre, then height, then width). */
export function noiseBands(seed = NOISE_SEED, count = NOISE_BAND_COUNT): Band[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const wavenumber = 450 + random() * 3500;
    const height = 0.03 + random() * random() * 0.16;
    const halfWidth = 5 + random() * 22;
    return { wavenumber, height, halfWidth };
  });
}

/** The fine ripple at a wavenumber: the prototype's five sine terms, never beyond ±0.079. */
export function ripple(wavenumber: number): number {
  const w = wavenumber;
  return (
    0.018 * Math.sin(w / 37) +
    0.014 * Math.sin(w / 11.3) +
    0.01 * Math.sin(w / 4.7) +
    0.007 * Math.sin(w / 2.9 + 1.3) +
    0.03 * Math.sin(w / 610) * Math.sin(w / 173)
  );
}

/** The sum of Lorentzian bands at a wavenumber. */
export function bandsAt(wavenumber: number, bands: readonly Band[]): number {
  let total = 0;
  for (const band of bands) {
    const t = (wavenumber - band.wavenumber) / band.halfWidth;
    total += band.height / (1 + t * t);
  }
  return total;
}
