// BlurFade (Magic UI, MIT; THIRD_PARTY.md), adapted. The prototype hides its
// children until it runs; this one renders them in their final state (opacity 1, no blur), on the
// server and without JavaScript. After hydration, and only under prefers-reduced-motion:
// no-preference, it fades them in from `offset` px above with a blur, then removes its inline
// styles, so nothing readable ever waits for it. Every value comes from the motion module.
import { animate } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { delay as delays, distance, duration, ease } from '../../styles/motion';
import { motionAllowed } from './gate';

interface Props {
  children: ReactNode;
  className?: string;
  /** Seconds after the first moment of the entrance (the motion module's delay tokens). */
  delay?: number;
}

export function BlurFade({ children, className, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed()) return;
    el.style.opacity = '0';
    el.style.filter = `blur(${distance.entranceBlur}px)`;
    el.style.transform = `translateY(${-distance.entranceOffset}px)`;
    const run = animate(
      el,
      {
        opacity: [0, 1],
        filter: [`blur(${distance.entranceBlur}px)`, 'blur(0px)'],
        y: [-distance.entranceOffset, 0],
      },
      { duration: duration.entrance, delay: delays.entrance + delay, ease: ease.entrance },
    );
    const settle = () => {
      el.style.removeProperty('opacity');
      el.style.removeProperty('filter');
      el.style.removeProperty('transform');
    };
    // motion writes the final values just after it finishes; clear them on the frame after.
    run.finished.then(() => requestAnimationFrame(settle), settle);
    return () => {
      run.stop();
      settle();
    };
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
