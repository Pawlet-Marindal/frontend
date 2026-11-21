import { useEffect, useRef } from 'react';
import { animate, useMotionValue } from 'framer-motion';
import { numberId, rupiah } from '../utils/format';

/**
 * Animated number counter component using Framer Motion.
 * Animates quickly and smoothly to target value without causing excessive React re-renders.
 */
export function AnimatedNumber({ value = 0, format = 'number', duration = 0.75, className = '' }) {
  const ref = useRef(null);
  const target = Number(value) || 0;
  const motionVal = useMotionValue(0);

  useEffect(() => {
    const controls = animate(motionVal, target, {
      duration,
      ease: [0.16, 1, 0.3, 1], // fast & smooth snappy easeOut
      onUpdate: (latest) => {
        if (!ref.current) return;
        if (format === 'rupiah') {
          ref.current.textContent = rupiah(latest);
        } else if (format === 'percent') {
          ref.current.textContent = `${Math.round(latest)}%`;
        } else {
          ref.current.textContent = numberId(Math.round(latest));
        }
      },
    });

    return () => controls.stop();
  }, [target, duration, format, motionVal]);

  return (
    <span ref={ref} className={className}>
      {format === 'rupiah' ? rupiah(target) : numberId(target)}
    </span>
  );
}
