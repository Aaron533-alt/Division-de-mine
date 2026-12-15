import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react';

interface CountingNumberProps {
  value: number;
  decimals?: number;
  duration?: number;
  className?: string;
  startFromZeroOnMount?: boolean;
}

const formatFrenchNumber = (num: number, decimals: number): string => {
  const safe = Number.isFinite(num) ? num : 0;
  if (decimals <= 0) {
    return Math.round(safe).toLocaleString('fr-FR');
  }
  return safe.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const CountingNumber: React.FC<CountingNumberProps> = ({
  value,
  decimals = 0,
  duration = 1.25,
  className = '',
  startFromZeroOnMount = true,
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  const initialValue = prefersReducedMotion || !startFromZeroOnMount ? value : 0;
  const motionVal = useMotionValue(initialValue);
  const [display, setDisplay] = useState<string>(() =>
    formatFrenchNumber(initialValue, decimals)
  );

  useMotionValueEvent(motionVal, 'change', (latest) => {
    setDisplay(formatFrenchNumber(latest, decimals));
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      motionVal.set(value);
      setDisplay(formatFrenchNumber(value, decimals));
      return;
    }

    if (!isInView) return;

    const controls = animate(motionVal, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
    });

    return () => {
      controls.stop();
    };
  }, [value, decimals, duration, isInView, prefersReducedMotion, motionVal]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
};
