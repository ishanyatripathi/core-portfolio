'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Nav from './Nav';
import AmbientBg from './AmbientBg';

interface TechPill { label: string; }
interface Metric { value: string; label: string; }
interface Feature { icon: string; title: string; text: string; }

interface ProjectPageProps {
  name: string;
  fullname: string;
  tagline: string;
  tag: string;
  tagColor: 'cyan' | 'lavender' | 'blue';
  overview: string[];
  metrics: Metric[];
  features: Feature[];
  tech: TechPill[];
  future: { title: string; text: string };
  prev?: { href: string; name: string };
  next?: { href: string; name: string };
  accentColor?: string;
  demoHref?: string;
  demoLabel?: string;
  children?: React.ReactNode;
}

const tagColors = {
  cyan: { color: 'var(--text-accent)', bg: 'rgba(125,211,252,0.06)', border: 'rgba(125,211,252,0.15)' },
  lavender: { color: 'var(--lavender)', bg: 'rgba(196,181,253,0.06)', border: 'rgba(196,181,253,0.15)' },
  blue: { color: 'var(--blue)', bg: 'rgba(96,165,250,0.06)', border: 'rgba(96,165,250,0.15)' },
};

export default function ProjectPage({
  name, fullname, tagline, tag, tagColor, overview, metrics, features,
  tech, future, prev, next, accentColor = 'var(--cyan)', demoHref, demoLabel = 'Launch Demo', children
}: ProjectPageProps) {
  const tc = tagColors[tagColor];

  const revealVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <>
      <AmbientBg />
      <Nav />
      <main style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>

        {/* Hero */}
        <section style={{ paddingTop: 160, paddingBottom: 60, position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', right: 0, top: 0, bottom: 0, width: '55%',
            background: `radial-gradient(ellipse at 70% 40%, ${accentColor}22, ${accentColor}11 40%, transparent 70%)`,
            filter: 'blur(40px)', pointerEvents: 'none',
          }} />
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }}>
            <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <Link href="/projects" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                fontSize: '0.8rem', color: 'var(--text-tertiary)',
                textDecoration: 'none', marginBottom: 32,
                letterSpacing: '0.05em',
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M12 7H2M2 7L6 3M2 7L6 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
                All Projects
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                fontSize: '0.68rem', letterSpacing: '0.18em', textTransform: 'uppercase',
                padding: '5px 14px', borderRadius: 100, marginBottom: 28,
                color: tc.color, background: tc.bg, border: `1px solid ${tc.border}`,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: tc.color, display: 'inline-block' }} />
              {tag}
            </motion.div>

            <motion.h1
              variants={revealVariants} initial="hidden" animate="visible"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(4rem, 9vw, 9.5rem)',
                fontWeight: 400, lineHeight: 0.95,
                letterSpacing: '-0.03em', color: 'var(--text-primary)',
                marginBottom: 20,
              }}
            >{name}</motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)', marginBottom: 8, letterSpacing: '0.06em' }}
            >{fullname}</motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontSize: 'clamp(1rem, 1.8vw, 1.3rem)', color: 'var(--text-secondary)', marginBottom: 40, fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}
            >{tagline}</motion.p>

            {demoHref && (
              <motion.div
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.45 }}
                style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Link href={demoHref} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 10,
                  padding: '12px 28px', borderRadius: 100,
                  background: `linear-gradient(135deg, ${accentColor}22, ${accentColor}11)`,
                  border: `1px solid ${accentColor}44`,
                  color: accentColor, textDecoration: 'none',
                  fontSize: '0.82rem', fontWeight: 400, letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  transition: 'all 0.3s ease',
                  boxShadow: `0 0 20px ${accentColor}11`,
                }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: accentColor, animation: 'pulse 2s ease infinite' }} />
                  {demoLabel}
                </Link>
              </motion.div>
            )}
          </div>
        </section>

        {/* Overview */}
        <section style={{ padding: '80px 0' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 40, alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-tertiary)', letterSpacing: '0.15em' }}>01</span>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>Overview</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>
              <motion.div variants={revealVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                {overview.map((p, i) => (
                  <p key={i} style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 16 }}>{p}</p>
                ))}
              </motion.div>
              <motion.div
                variants={revealVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}
                transition={{ delay: 0.15 }}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}
              >
                {metrics.map((m, i) => (
                  <div key={i} style={{
                    padding: '24px 16px', textAlign: 'center',
                    background: 'var(--glass-1)', border: '1px solid var(--glass-border)',
                    borderRadius: 16,
                  }}>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--text-primary)', marginBottom: 6 }}>{m.value}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{m.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section style={{ padding: '80px 0' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 40, alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-tertiary)', letterSpacing: '0.15em' }}>02</span>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>System Architecture</span>
            </div>
            <motion.ul
              variants={revealVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}
              style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              {features.map((f, i) => (
                <li key={i} style={{
                  display: 'flex', gap: 20, padding: '24px 28px',
                  background: 'var(--glass-1)', border: '1px solid var(--glass-border)',
                  borderRadius: 16, alignItems: 'flex-start',
                }}>
                  <span style={{ fontSize: '1.5rem', flexShrink: 0, marginTop: 2 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 400, marginBottom: 6 }}>{f.title}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{f.text}</div>
                  </div>
                </li>
              ))}
            </motion.ul>
          </div>
        </section>

        {/* Tech Stack */}
        <section style={{ padding: '80px 0' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 40, alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-tertiary)', letterSpacing: '0.15em' }}>03</span>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>Technology Stack</span>
            </div>
            <motion.div
              variants={revealVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
            >
              {tech.map((t, i) => (
                <span key={i} style={{
                  padding: '6px 16px', borderRadius: 100,
                  background: 'var(--glass-1)', border: '1px solid var(--glass-border)',
                  fontSize: '0.78rem', color: 'var(--text-secondary)',
                  letterSpacing: '0.05em',
                }}>{t.label}</span>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Extra content slot */}
        {children}

        {/* Future */}
        <section style={{ padding: '80px 0 40px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 40, alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-tertiary)', letterSpacing: '0.15em' }}>04</span>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>Future Potential</span>
            </div>
            <motion.div
              variants={revealVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}
              style={{
                padding: '40px 48px',
                background: `linear-gradient(135deg, ${accentColor}06, transparent)`,
                border: `1px solid ${accentColor}22`,
                borderRadius: 24,
              }}
            >
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: 16 }}>{future.title}</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>{future.text}</p>
            </motion.div>
          </div>
        </section>

        {/* Nav */}
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 40px 120px', display: 'flex', justifyContent: 'space-between' }}>
          {prev ? (
            <Link href={prev.href} style={{ textDecoration: 'none' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>← Previous</div>
              <div style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{prev.name}</div>
            </Link>
          ) : <div />}
          {next ? (
            <Link href={next.href} style={{ textDecoration: 'none', textAlign: 'right' }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-tertiary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>Next →</div>
              <div style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{next.name}</div>
            </Link>
          ) : <div />}
        </div>

      </main>
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: '40px', display: 'flex', justifyContent: 'space-between',
        color: 'var(--text-tertiary)', fontSize: '0.78rem', letterSpacing: '0.05em',
        position: 'relative', zIndex: 1,
      }}>
        <span>© 2025 Ishanya Tripathi</span>
        <span>{name} · C.O.R.E Ecosystem</span>
      </footer>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
      `}</style>
    </>
  );
}
