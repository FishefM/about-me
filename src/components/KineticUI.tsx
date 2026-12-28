import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

function getHasFinePointer(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const Magnetic: React.FC<MagneticProps> = ({
  children,
  className = '',
  strength = 0.28,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    rectRef.current = ref.current?.getBoundingClientRect() ?? null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = rectRef.current ?? ref.current?.getBoundingClientRect();
    if (!rect) return;
    rectRef.current = rect;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * strength);
    y.set((e.clientY - centerY) * strength);
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  spotlightColor?: string;
  onClick?: () => void;
}

const SPOTLIGHT_RADIUS = 380;

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  tilt = false,
  spotlightColor = 'rgba(124, 58, 237, 0.14)',
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const [finePointer, setFinePointer] = useState(getHasFinePointer);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(-SPOTLIGHT_RADIUS);
  const mouseY = useMotionValue(-SPOTLIGHT_RADIUS);
  const normX = useMotionValue(0.5);
  const normY = useMotionValue(0.5);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = () => setFinePointer(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const rotateX = useSpring(useTransform(normY, [0, 1], [6, -6]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(normX, [0, 1], [-6, 6]), {
    stiffness: 220,
    damping: 22,
  });

  const enableTilt = tilt && finePointer;

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    rectRef.current = ref.current?.getBoundingClientRect() ?? null;
    setHovered(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = rectRef.current ?? ref.current?.getBoundingClientRect();
    if (!rect) return;
    rectRef.current = rect;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mouseX.set(px);
    mouseY.set(py);
    if (enableTilt && rect.width > 0 && rect.height > 0) {
      normX.set(px / rect.width);
      normY.set(py / rect.height);
    }
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    setHovered(false);
    if (enableTilt) {
      normX.set(0.5);
      normY.set(0.5);
    }
  };

  return (
    <motion.div
      ref={ref}
      onPointerEnter={finePointer ? handlePointerEnter : undefined}
      onPointerMove={finePointer ? handlePointerMove : undefined}
      onPointerLeave={finePointer ? handlePointerLeave : undefined}
      onClick={onClick}
      style={
        enableTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`relative overflow-hidden ${className}`}
    >
      {finePointer && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-full transition-opacity duration-300"
          style={{
            width: SPOTLIGHT_RADIUS * 2,
            height: SPOTLIGHT_RADIUS * 2,
            marginLeft: -SPOTLIGHT_RADIUS,
            marginTop: -SPOTLIGHT_RADIUS,
            x: mouseX,
            y: mouseY,
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(circle at center, ${spotlightColor} 0%, transparent 75%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};
