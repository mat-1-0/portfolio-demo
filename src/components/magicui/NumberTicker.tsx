// NumberTicker (Magic UI, MIT; THIRD_PARTY.md), adapted. The server renders the
// real number, formatted as the prototype's ticker shows it once it has run; the HTML never holds
// a 0. After hydration (the page loads it with `client:visible`, so when the stat comes into
// view), and only under prefers-reduced-motion: no-preference, it counts up from 0 with the
// motion module's spring and ends on the exact text the server wrote.
import { animate } from 'motion/react';
import { useEffect, useRef } from 'react';
import { spring } from '../../styles/motion';
import { motionAllowed } from './gate';

interface Props {
  value: number;
  suffix?: string;
  className?: string;
}

const thousands = new Intl.NumberFormat('en-US');
const show = (n: number, suffix: string) => thousands.format(n) + suffix;

export function NumberTicker({ value, suffix = '', className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed()) return;
    const final = show(value, suffix);
    el.textContent = show(0, suffix);
    const run = animate(0, value, {
      type: 'spring',
      stiffness: spring.ticker.stiffness,
      damping: spring.ticker.damping,
      restDelta: 0.5,
      onUpdate: (latest) => {
        el.textContent = show(Math.round(latest), suffix);
      },
      onComplete: () => {
        el.textContent = final;
      },
    });
    return () => {
      run.stop();
      el.textContent = final;
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className={className} data-stat-value>
      {show(value, suffix)}
    </span>
  );
}
