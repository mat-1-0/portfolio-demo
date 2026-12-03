// BorderBeam (Magic UI, MIT; THIRD_PARTY.md), adapted. A short light travelling
// round the border of its parent, which must be `relative` with a border and a radius. The server
// and a browser without JavaScript get only the empty, decorative frame; after hydration, and only
// under prefers-reduced-motion: no-preference, the beam appears and runs, and it pauses while the
// card is off screen. One colour fading to nothing (the prototype's two-colour gradient is one
// grey here, the `line-strong` token: S6 note C3, the accent is for actions only). Every value comes from the motion module.
import { animate } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { distance, duration, ease } from '../../styles/motion';
import { motionAllowed, whileVisible } from './gate';

export function BorderBeam() {
  const frame = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (motionAllowed()) setRunning(true);
  }, []);

  useEffect(() => {
    const el = beam.current;
    const box = frame.current;
    if (!running || !el || !box) return;
    const run = animate(
      el,
      { offsetDistance: ['0%', '100%'] },
      { duration: duration.borderBeam, ease: ease.linear, repeat: Infinity },
    );
    const stopWatching = whileVisible(box, (on) => (on ? run.play() : run.pause()));
    return () => {
      stopWatching();
      run.stop();
    };
  }, [running]);

  return (
    <div
      ref={frame}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] mask-[linear-gradient(transparent,transparent),linear-gradient(var(--color-fg),var(--color-fg))] mask-intersect"
    >
      {running && (
        <div
          ref={beam}
          className="absolute aspect-square bg-linear-to-l from-line-strong to-transparent"
          style={{
            width: distance.borderBeamSize,
            offsetPath: `rect(0 auto auto 0 round ${distance.borderBeamSize}px)`,
          }}
        />
      )}
    </div>
  );
}
