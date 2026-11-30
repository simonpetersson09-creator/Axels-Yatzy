import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playYatzySound } from '@/lib/yatzy-celebration-sound';
import { getCelebration, type Celebration } from '@/lib/cosmetics';

interface YatzyCelebrationProps {
  show: boolean;
  onComplete: () => void;
  /** Bought celebration (shop id) of the player who got Yatzy. */
  celebrationId?: string | null;
}

// Generate confetti particles
function useConfetti(show: boolean, cel: Celebration | null) {
  return useMemo(() => {
    if (!show) return [];
    const colors = cel ? cel.colors : [
      'hsl(36 82% 52%)',   // gold
      'hsl(42 90% 65%)',   // light gold
      'hsl(0 75% 55%)',    // red
      'hsl(210 70% 55%)',  // blue
      'hsl(155 60% 45%)',  // green
      'hsl(280 60% 55%)',  // purple
      'hsl(45 95% 65%)',   // yellow
    ];
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 600,
      y: -(200 + Math.random() * 300),
      rotate: Math.random() * 720 - 360,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 4 + Math.random() * 6,
      delay: Math.random() * 0.3,
      isRect: Math.random() > 0.5,
      emoji: cel && i % 3 === 0 ? cel.emoji[i % cel.emoji.length] : null,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);
}

// Default Yatzy look: soft gold rain from the top that shimmers as it turns.
const GOLD_RAIN = [
  'linear-gradient(135deg, #FFF3C4, #F5C451 45%, #B8822A)',
  'linear-gradient(135deg, #FFE08A, #E8A33D 50%, #9C6A1E)',
  'linear-gradient(135deg, #FFFFFF, #F3E5C0 55%, #D9B870)',
];
const STAR = 'polygon(50% 0%, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0% 50%, 39% 39%)';
const RAIN_MS = 4800;
function useGoldRain(show: boolean) {
  return useMemo(() => {
    if (!show) return [];
    return Array.from({ length: 56 }, (_, i) => {
      const kind = i % 7 === 0 ? 'star' : i % 4 === 0 ? 'coin' : 'leaf';
      const w = kind === 'star' ? 14 + Math.random() * 8 : kind === 'coin' ? 10 + Math.random() * 5 : 9 + Math.random() * 6;
      return {
        id: i, kind,
        left: 3 + Math.random() * 94,
        drift: (Math.random() - 0.5) * 70,
        flips: 2 + Math.random() * 2,
        tilt: (Math.random() - 0.5) * 120,
        fill: GOLD_RAIN[i % GOLD_RAIN.length],
        w, h: kind === 'leaf' ? w * (1.6 + Math.random() * 0.5) : w,
        delay: Math.random() * 1.1,
        dur: 2.9 + Math.random() * 0.5,
      };
    });
  }, [show]);
}

export function YatzyCelebration({ show, onComplete, celebrationId }: YatzyCelebrationProps) {
  const [visible, setVisible] = useState(false);
  const cel = getCelebration(celebrationId);
  const confetti = useConfetti(show && !!cel, cel);
  const goldRain = useGoldRain(show && !cel);
  // The rain outlives the text so it can fall slowly; it never blocks taps.
  const [raining, setRaining] = useState(false);
  useEffect(() => {
    if (!show || cel) return;
    setRaining(true);
    const t = setTimeout(() => setRaining(false), RAIN_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);
  // Stash callback in a ref so timer doesn't restart on every parent render.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    if (show) {
      setVisible(true);
      playYatzySound();
      const timer = setTimeout(() => {
        setVisible(false);
        onCompleteRef.current?.();
      }, cel ? 1300 : 2600);
      return () => clearTimeout(timer);
    }
  }, [show]);

  return (
    <>
    <AnimatePresence>
      {raining && (
        <motion.div className="fixed inset-0 z-[99] pointer-events-none overflow-hidden" aria-hidden
          style={{ perspective: 600 }} initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          {goldRain.map((p) => (
            <motion.div
              key={p.id}
              className="absolute"
              style={{
                left: `${p.left}%`, top: -40, width: p.w, height: p.h,
                borderRadius: p.kind === 'coin' ? '50%' : p.kind === 'leaf' ? '3px' : 0,
                clipPath: p.kind === 'star' ? STAR : undefined,
                background: p.fill,
                boxShadow: p.kind === 'star' ? undefined : '0 0 10px rgba(255,214,120,0.45), inset 0 0 2px rgba(255,255,255,0.6)',
                filter: p.kind === 'star' ? 'drop-shadow(0 0 6px rgba(255,220,140,0.9))' : undefined,
                willChange: 'transform, opacity',
                backfaceVisibility: 'visible',
              }}
              initial={{ y: 0, x: 0, rotateX: 0, rotateZ: p.tilt, opacity: 0 }}
              animate={{
                y: '108vh',
                x: [0, p.drift, -p.drift * 0.6, p.drift * 0.4, 0],
                rotateX: p.kind === 'leaf' ? [0, 360 * p.flips] : 0,
                rotateY: p.kind === 'coin' ? [0, 360 * p.flips] : 0,
                rotateZ: p.kind === 'star' ? [p.tilt, p.tilt + 180] : p.tilt,
                opacity: [0, 1, 1, 1, 0],
              }}
              transition={{ duration: p.dur, delay: p.delay, ease: [0.25, 0.1, 0.55, 1],
                x: { duration: p.dur, delay: p.delay, ease: 'easeInOut' } }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: cel ? 0.3 : 0.9, ease: 'easeOut' } }}
          transition={{ duration: cel ? 0.3 : 0.7, ease: 'easeOut' }}
        >
          {/* Backdrop glow */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 50% 45%, rgba(245,185,66,0.15) 0%, transparent 60%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Confetti particles */}
          {confetti.map((p) => (
            <motion.div
              key={p.id}
              className="absolute"
              style={{
                width: p.isRect ? p.size * 0.6 : p.size,
                height: p.isRect ? p.size * 1.4 : p.size,
                borderRadius: p.isRect ? 1 : '50%',
                background: p.emoji ? 'transparent' : p.color,
                fontSize: p.emoji ? p.size * 3.2 : undefined,
                lineHeight: 1,
                left: '50%',
                top: '45%',
              }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0 }}
              animate={{
                x: p.x,
                y: [0, p.y * 0.3, p.y * -1.5],
                opacity: [1, 1, 0],
                rotate: p.rotate,
                scale: [0, 1.2, 0.8],
              }}
              transition={{
                duration: 1.0,
                delay: p.delay * 0.4,
                ease: 'easeOut',
                y: { duration: 1.0, ease: [0.2, 0, 0.8, 1] },
              }}
            >{p.emoji}</motion.div>
          ))}

          {cel && (
            <motion.span className="absolute text-7xl" style={{ top: '22%' }} aria-hidden
              initial={{ scale: 0, y: 30 }} animate={{ scale: [0, 1.4, 1], y: 0 }} transition={{ duration: 0.4 }}>
              {cel.emoji[0]}
            </motion.span>
          )}

          {/* Main text */}
          <motion.div
            className="relative flex flex-col items-center gap-2"
            initial={cel ? { scale: 0, rotate: -10 } : { opacity: 0, scale: 0.9, y: 18, filter: 'blur(10px)' }}
            animate={cel ? { scale: [0, 1.3, 1], rotate: [-10, 3, 0] } : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={cel ? { scale: 0, opacity: 0 } : { opacity: 0, scale: 1.04, transition: { duration: 0.9, ease: 'easeOut' } }}
            transition={cel ? { duration: 0.2, ease: [0.34, 1.56, 0.64, 1] } : { duration: 0.85, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <span
              className="font-display font-black text-6xl sm:text-7xl tracking-wider"
              style={{
                background: cel?.text ?? 'linear-gradient(135deg, hsl(42 90% 65%), hsl(36 82% 52%), hsl(28 80% 45%))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 20px rgba(245,185,66,0.5))',
              }}
            >
              YATZY!
            </span>
            <motion.span
              className="font-display font-bold text-2xl"
              style={{ color: 'hsl(42 90% 65%)', textShadow: '0 2px 10px rgba(245,185,66,0.4)' }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={cel ? { delay: 0.15 } : { delay: 0.6, duration: 0.7, ease: 'easeOut' }}
            >
              +50
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
