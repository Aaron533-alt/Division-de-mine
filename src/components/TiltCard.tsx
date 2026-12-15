import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
  type HTMLMotionProps,
} from 'motion/react';

export interface TiltCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  maxTilt?: number;
  perspective?: number;
  scaleOnHover?: number;
  glare?: boolean;
  glareOpacity?: number;
  asArticle?: boolean;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 9,
  perspective = 1000,
  scaleOnHover = 1.02,
  glare = true,
  glareOpacity = 0.16,
  asArticle = false,
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const hoverFactor = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.65 };
  const smoothX = useSpring(normX, springConfig);
  const smoothY = useSpring(normY, springConfig);
  const smoothHover = useSpring(hoverFactor, { stiffness: 280, damping: 26 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const scale = useTransform(smoothHover, [0, 1], [1, scaleOnHover]);

  const glareX = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [15, 85]);
  const glareAlpha = useTransform(smoothHover, [0, 1], [0, glareOpacity]);
  const glareBg = useMotionTemplate`radial-gradient(circle 280px at ${glareX}% ${glareY}%, rgba(255,255,255,${glareAlpha}), transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    normX.set(Math.max(-0.5, Math.min(0.5, px)));
    normY.set(Math.max(-0.5, Math.min(0.5, py)));
    hoverFactor.set(1);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    normX.set(0);
    normY.set(0);
    hoverFactor.set(0);
  };

  const motionStyle = prefersReducedMotion
    ? style
    : {
        transformPerspective: perspective,
        rotateX,
        rotateY,
        scale,
        willChange: 'transform' as const,
        ...style,
      };

  const glareOverlay =
    glare && !prefersReducedMotion ? (
      <motion.div
        aria-hidden="true"
        style={{ background: glareBg }}
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]"
      />
    ) : null;

  if (asArticle) {
    return (
      <motion.article
        ref={cardRef as React.RefObject<HTMLElement>}
        onPointerMove={handlePointerMove as unknown as React.PointerEventHandler<HTMLElement>}
        onPointerLeave={handlePointerLeave as unknown as React.PointerEventHandler<HTMLElement>}
        style={motionStyle}
        className={className}
        {...(rest as Omit<HTMLMotionProps<'article'>, 'children'>)}
      >
        {children}
        {glareOverlay}
      </motion.article>
    );
  }

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={motionStyle}
      className={className}
      {...rest}
    >
      {children}
      {glareOverlay}
    </motion.div>
  );
};
