// The wires of a story's four-step flow: the island of Pipeline's AnimatedBeams
// (src/components/magicui/AnimatedBeams.tsx) for one row, or one column, of steps in a line.
// Flow.astro owns the geometry (the wires, in the viewBox); this island draws them as the plain wires
// the page shows without JavaScript. After hydration, and only under prefers-reduced-motion:
// no-preference (../magicui/gate), a light runs along each wire, one beamStep after the one before.
// The light is one grey colour fading to nothing.
// Every value comes from the motion module.
import { animate } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { delay, duration, ease } from '../../styles/motion';
import { motionAllowed, whileVisible } from '../magicui/gate';

interface Props {
  /** Straight SVG paths in the viewBox, first step to last: "M50 20 L150 20". */
  wires: string[];
  viewBox: string;
  /** Along which axis the steps run: "x" for a row, "y" for a column. */
  axis: 'x' | 'y';
  /** Must be unique on the page: the gradients' id prefix. */
  id: string;
}

/** The delay of wire `i`: one beamStep after the wire before. */
export function flowDelay(i: number): number {
  return delay.beamStep * i;
}

/** The first and last coordinate of a straight path along `axis`. */
function span(d: string, axis: 'x' | 'y'): [number, number] {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const at = axis === 'x' ? 0 : 1;
  return [nums[at] ?? 0, nums[nums.length - 2 + at] ?? 0];
}

export function FlowBeams({ wires, viewBox, axis, id }: Props) {
  const box = useRef<SVGSVGElement>(null);
  const gradients = useRef<(SVGLinearGradientElement | null)[]>([]);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (motionAllowed()) setRunning(true);
  }, []);

  useEffect(() => {
    const svg = box.current;
    if (!running || !svg) return;
    const runs = wires.map((d, i) => {
      const [from, to] = span(d, axis);
      const length = (to - from) * 0.6;
      return animate(0, 1, {
        duration: duration.beam,
        delay: flowDelay(i),
        ease: ease.outExpo,
        repeat: Infinity,
        onUpdate: (p) => {
          const head = from + (to - from + length) * p;
          const gradient = gradients.current[i];
          gradient?.setAttribute(`${axis}1`, String(head));
          gradient?.setAttribute(`${axis}2`, String(head - length));
        },
      });
    });
    const stopWatching = whileVisible(svg, (on) => {
      for (const run of runs) {
        if (on) run.play();
        else run.pause();
      }
    });
    return () => {
      stopWatching();
      for (const run of runs) run.stop();
    };
  }, [running, wires, axis]);

  return (
    <svg
      ref={box}
      className="block size-full"
      viewBox={viewBox}
      preserveAspectRatio="none"
      focusable="false"
      data-flow-wires
    >
      {wires.map((d) => (
        <path
          key={d}
          d={d}
          className="fill-none stroke-line-strong"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {running &&
        wires.map((d, i) => (
          <g key={d}>
            <defs>
              <linearGradient
                id={`${id}-${i}`}
                ref={(el) => {
                  gradients.current[i] = el;
                }}
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="0"
                y1="0"
                y2="0"
              >
                <stop offset="0" className="[stop-color:var(--color-fg)] [stop-opacity:0]" />
                <stop offset="0" className="[stop-color:var(--color-fg)]" />
                <stop offset="1" className="[stop-color:var(--color-fg)] [stop-opacity:0]" />
              </linearGradient>
            </defs>
            <path
              d={d}
              className="fill-none"
              stroke={`url(#${id}-${i})`}
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              data-flow-beam
            />
          </g>
        ))}
    </svg>
  );
}
