'use client';
export default function AmbientBg() {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 0,
      pointerEvents: 'none', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', width: 600, height: 600,
        background: 'radial-gradient(circle, #1d4ed8, transparent 70%)',
        top: -200, right: -100, borderRadius: '50%',
        filter: 'blur(100px)', opacity: 0.18,
        animation: 'orbFloat 25s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', width: 500, height: 500,
        background: 'radial-gradient(circle, #0e7490, transparent 70%)',
        bottom: -150, left: -100, borderRadius: '50%',
        filter: 'blur(100px)', opacity: 0.14,
        animation: 'orbFloat 30s ease-in-out infinite',
        animationDelay: '-8s',
      }} />
      <div style={{
        position: 'absolute', width: 400, height: 400,
        background: 'radial-gradient(circle, #6d28d9, transparent 70%)',
        top: '50%', left: '30%', borderRadius: '50%',
        filter: 'blur(100px)', opacity: 0.1,
        animation: 'orbFloat 35s ease-in-out infinite',
        animationDelay: '-15s',
      }} />
      <style>{`
        @keyframes orbFloat {
          0%, 100% { transform: translate(0,0) scale(1); }
          25% { transform: translate(30px,-20px) scale(1.05); }
          50% { transform: translate(-20px,30px) scale(0.95); }
          75% { transform: translate(10px,10px) scale(1.02); }
        }
      `}</style>
    </div>
  );
}
