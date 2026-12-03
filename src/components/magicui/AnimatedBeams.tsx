// AnimatedBeam (Magic UI, MIT; THIRD_PARTY.md), adapted for the pipeline of spec
// 3.6. The prototype measures its nodes and draws one curve per beam; here Pipeline.astro owns the
// geometry (the wires, in the viewBox), and this island draws them as the plain wires the page
// shows without JavaScript. After hydration, and only under prefers-reduced-motion: no-preference,
// a light runs along each wire: the builders' beams start one beamStep after the last, the beams
// to the auditor from beamReturn. The light is one colour fading to nothing (C3). Every value
// comes from the motion module. The beams' bow (curvature) is part of each wire's path.
import { animate } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { delay, duration, ease } from '../../styles/motion';
import { motionAllowed, whileVisible } from './gate';

interface Props {
  /** SVG paths in the viewBox: spec builder to conductor, then the three builders, then the auditor. */
  wires: string[];
  viewBox: string;
}

/** The delay of wire `i` (0 spec builder to conductor, 1-3 to the builders, 4-6 to the auditor). */
export function beamDelay(i: number): number {
  if (i === 0) return 0;
  if (i <= 3) return delay.beamStep * (i - 1);
  return delay.beamReturn + delay.beamStep * (i - 4);
}

/** The first and last x of a path made of M, L and C commands. */
function span(d: string): [number, number] {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  return [nums[0], nums[nums.length - 2]];
}

export function AnimatedBeams({ wires, viewBox }: Props) {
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
      const [from, to] = span(d);
      const length = (to - from) * 0.6;
      return animate(0, 1, {
        duration: duration.beam,
        delay: beamDelay(i),
        ease: ease.outExpo,
        repeat: Infinity,
        onUpdate: (p) => {
          const head = from + (to - from + length) * p;
          const gradient = gradients.current[i];
          gradient?.setAttribute('x1', String(head));
          gradient?.setAttribute('x2', String(head - length));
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
  }, [running, wires]);

  return (
    <svg
      ref={box}
      className="block size-full"
      viewBox={viewBox}
      preserveAspectRatio="none"
      focusable="false"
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
                id={`pipeline-beam-${i}`}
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
              stroke={`url(#pipeline-beam-${i})`}
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
    </svg>
  );
}
