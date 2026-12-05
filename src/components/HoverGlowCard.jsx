import React, { useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Interactive card wrapper with continuous pointer-following radial spotlight
 * and subtle 3D perspective tilt. Updates CSS variables directly on the DOM node
 * so pointer movement stays 60/120fps with zero React re-renders.
 */
export default function HoverGlowCard({
  as = 'div',
  glowColor = 'rgba(99, 102, 241, 0.25)',
  maxTilt = 6,
  className = '',
  style = {},
  children,
  ...rest
}) {
  const cardRef = useRef(null);
  const MotionTag = as === 'a' ? motion.a : motion.div;

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;

    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--rx', `${(-py * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--glow-op', '1');
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glow-op', '0');
  };

  return (
    <MotionTag
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
      style={{
        ...style,
        transform: 'perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
        transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease',
        willChange: 'transform',
      }}
      {...rest}
    >
      {/* Continuous pointer-following spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 !m-0"
        style={{
          opacity: 'var(--glow-op, 0)',
          transition: 'opacity 250ms ease',
          background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), ${glowColor}, transparent 70%)`,
        }}
      />
      {children}
    </MotionTag>
  );
}
