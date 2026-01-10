'use client';

import * as React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Particle configuration for confetti/checkmark burst effect
 */
interface Particle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
}

export interface CompletionAnimationProps {
  /** Whether the task is completed */
  isCompleted: boolean;
  /** Children to wrap with animation */
  children: React.ReactNode;
  /** Callback fired when completion animation finishes */
  onAnimationComplete?: () => void;
  /** Enable subtle particle burst effect on completion */
  enableParticles?: boolean;
  /** Additional class names */
  className?: string;
  /** Whether to show checkmark burst instead of confetti */
  checkmarkBurst?: boolean;
}

/**
 * Design system motion constants
 * From DESIGN_SYSTEM.md:
 * - Duration fast: 100ms
 * - Duration normal: 150ms
 * - Duration slow: 250ms
 * - Ease out: cubic-bezier(0, 0, 0.2, 1)
 */
const MOTION = {
  duration: {
    fast: 0.1,
    normal: 0.15,
    slow: 0.25,
  },
  easing: {
    out: [0, 0, 0.2, 1] as const,
    bounce: [0.34, 1.56, 0.64, 1] as const,
  },
} as const;

/**
 * Particle colors using design system accent colors
 */
const PARTICLE_COLORS = [
  'var(--accent-primary)',
  'var(--signal-accent)',
  'var(--success-text)',
  'var(--tag-rewarding-text)',
];

/**
 * Generates particles for the burst effect
 */
function generateParticles(count: number = 6): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 60,
    y: (Math.random() - 0.5) * 60 - 20, // Bias upward
    rotation: Math.random() * 360,
    scale: 0.3 + Math.random() * 0.7,
    color: PARTICLE_COLORS[i % PARTICLE_COLORS.length]!,
  }));
}

/**
 * CheckmarkBurstIcon Component
 *
 * A subtle checkmark that bursts outward on completion
 */
function CheckmarkBurstIcon({ color }: { color: string }) {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/**
 * ConfettiParticle Component
 *
 * A small decorative particle for the celebration effect
 */
function ConfettiParticle({ color }: { color: string }) {
  return (
    <div
      className="w-1.5 h-1.5 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}

/**
 * ParticleEffect Component
 *
 * Renders the burst of particles on task completion
 */
function ParticleEffect({
  particles,
  isCheckmark,
}: {
  particles: Particle[];
  isCheckmark: boolean;
}) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible">
      <div className="absolute top-1/2 left-4 -translate-y-1/2">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute"
            initial={{
              x: 0,
              y: 0,
              scale: 0,
              opacity: 0,
              rotate: 0,
            }}
            animate={{
              x: particle.x,
              y: particle.y,
              scale: [0, particle.scale, 0],
              opacity: [0, 1, 0],
              rotate: particle.rotation,
            }}
            transition={{
              duration: MOTION.duration.slow * 2,
              ease: MOTION.easing.out,
              times: [0, 0.3, 1],
            }}
          >
            {isCheckmark ? (
              <CheckmarkBurstIcon color={particle.color} />
            ) : (
              <ConfettiParticle color={particle.color} />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * CompletionAnimation Component
 *
 * A wrapper component that animates when a task is completed.
 * Implements the task-complete animation from the design system:
 *
 * ```css
 * @keyframes task-complete {
 *   0% { transform: scale(1); }
 *   50% { transform: scale(0.95); }
 *   100% { transform: scale(1); opacity: 0.5; }
 * }
 * ```
 *
 * Features:
 * - Satisfying scale down + opacity effect
 * - Optional subtle confetti or checkmark burst
 * - Respects prefers-reduced-motion
 * - Works with SignalTaskCard and NoiseTaskCard
 *
 * @example
 * ```tsx
 * <CompletionAnimation
 *   isCompleted={task.completed_at !== null}
 *   enableParticles
 * >
 *   <SignalTaskCard task={task} />
 * </CompletionAnimation>
 * ```
 */
export function CompletionAnimation({
  isCompleted,
  children,
  onAnimationComplete,
  enableParticles = false,
  checkmarkBurst = true,
  className,
}: CompletionAnimationProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showParticles, setShowParticles] = React.useState(false);
  const [particles, setParticles] = React.useState<Particle[]>([]);
  const wasCompletedRef = React.useRef(isCompleted);

  // Track completion state changes to trigger animations
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Only animate when transitioning from incomplete to complete
    if (isCompleted && !wasCompletedRef.current) {
      if (enableParticles && !shouldReduceMotion) {
        setParticles(generateParticles());
        setShowParticles(true);

        // Clean up particles after animation
        timer = setTimeout(() => {
          setShowParticles(false);
        }, MOTION.duration.slow * 2 * 1000);
      }
    }
    wasCompletedRef.current = isCompleted;

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [isCompleted, enableParticles, shouldReduceMotion]);

  // Variants for the completion animation
  const variants = {
    incomplete: {
      scale: 1,
      opacity: 1,
    },
    completing: {
      scale: [1, 0.95, 1],
      opacity: [1, 1, 0.6],
      transition: {
        duration: MOTION.duration.slow,
        ease: MOTION.easing.out,
        times: [0, 0.5, 1],
      },
    },
    completed: {
      scale: 1,
      opacity: 0.6,
      transition: {
        duration: MOTION.duration.fast,
        ease: MOTION.easing.out,
      },
    },
  };

  // Reduced motion variants (instant state changes)
  const reducedMotionVariants = {
    incomplete: {
      opacity: 1,
    },
    completed: {
      opacity: 0.6,
    },
  };

  const currentVariants = shouldReduceMotion ? reducedMotionVariants : variants;

  return (
    <div className={cn('relative', className)}>
      <motion.div
        initial={false}
        animate={isCompleted ? 'completed' : 'incomplete'}
        variants={currentVariants}
        onAnimationComplete={() => {
          if (isCompleted) {
            onAnimationComplete?.();
          }
        }}
      >
        {children}
      </motion.div>

      {/* Particle burst effect */}
      <AnimatePresence>
        {showParticles && enableParticles && (
          <ParticleEffect particles={particles} isCheckmark={checkmarkBurst} />
        )}
      </AnimatePresence>
    </div>
  );
}

CompletionAnimation.displayName = 'CompletionAnimation';

export default CompletionAnimation;
