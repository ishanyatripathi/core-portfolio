'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DemoBootProps {
  moduleName: string;
  lines: string[];
  onComplete: () => void;
}

export default function DemoBoot({ moduleName, lines, onComplete }: DemoBootProps) {
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [barWidth, setBarWidth] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setVisibleLines(i);
      setBarWidth(Math.min(100, Math.round((i / lines.length) * 100)));
      if (i >= lines.length) {
        clearInterval(interval);
        setTimeout(() => setDone(true), 600);
        setTimeout(onComplete, 1400);
      }
    }, 280);
    return () => clearInterval(interval);
  }, [lines, onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'var(--bg-void)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {/* Module name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 5rem)',
              fontFamily: 'var(--font-serif)',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              marginBottom: 48,
            }}
          >
            {moduleName}
          </motion.div>

          {/* Terminal lines */}
          <div style={{
            width: 'min(480px, 90vw)',
            minHeight: 180,
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(125,211,252,0.1)',
            borderRadius: 12,
            padding: '20px 24px',
            marginBottom: 32,
          }}>
            {lines.slice(0, visibleLines).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  fontSize: '0.75rem',
                  color: i === visibleLines - 1 ? 'var(--cyan)' : 'rgba(125,211,252,0.5)',
                  marginBottom: 6,
                  letterSpacing: '0.05em',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}
              >
                <span style={{ color: 'rgba(125,211,252,0.3)' }}>›</span>
                {line}
                {i === visibleLines - 1 && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    style={{ color: 'var(--cyan)', marginLeft: 4 }}
                  >▊</motion.span>
                )}
              </motion.div>
            ))}
          </div>

          {/* Progress bar */}
          <div style={{
            width: 'min(480px, 90vw)',
            height: 2,
            background: 'rgba(255,255,255,0.06)',
            borderRadius: 2,
            overflow: 'hidden',
          }}>
            <motion.div
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--cyan), var(--lavender))',
                borderRadius: 2,
                width: `${barWidth}%`,
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{
            marginTop: 16,
            fontSize: '0.68rem',
            color: 'var(--text-tertiary)',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
          }}>
            {barWidth < 100 ? `${barWidth}% initialized` : 'SYSTEM READY'}
          </div>

          {/* Corner decorations */}
          {['top-left','top-right','bottom-left','bottom-right'].map((pos) => (
            <div key={pos} style={{
              position: 'absolute',
              ...(pos.includes('top') ? { top: 24 } : { bottom: 24 }),
              ...(pos.includes('left') ? { left: 24 } : { right: 24 }),
              width: 20, height: 20,
              borderTop: pos.includes('top') ? '1px solid rgba(125,211,252,0.2)' : 'none',
              borderBottom: pos.includes('bottom') ? '1px solid rgba(125,211,252,0.2)' : 'none',
              borderLeft: pos.includes('left') ? '1px solid rgba(125,211,252,0.2)' : 'none',
              borderRight: pos.includes('right') ? '1px solid rgba(125,211,252,0.2)' : 'none',
            }} />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
