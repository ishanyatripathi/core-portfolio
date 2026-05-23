'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Nav from './components/Nav';
import AmbientBg from './components/AmbientBg';

const projects = [
  { name: 'H.A.N.D.S', full: 'Gesture-Controlled Interaction', href: '/projects/hands', color: 'var(--cyan)' },
  { name: 'A.U.R.A', full: 'Automated Environment Activation', href: '/projects/aura', color: 'var(--blue)' },
  { name: 'S.A.F.E', full: 'Sterile Access for Environments', href: '/projects/safe', color: 'var(--lavender)' },
  { name: 'A.S.T.R.A', full: 'Eye-Controlled Interface', href: '/projects/astra', color: 'var(--cyan)' },
  { name: 'S.N.A.P', full: 'Gesture Presentation Controller', href: '/projects/snap', color: 'var(--blue)' },
  { name: 'H.E.A.R', full: 'Hand Enabled Audio Regulator', href: '/projects/hear', color: '#86efac' },
];

export default function Home() {
  return (
    <>
      <AmbientBg />
      <Nav />
      <main style={{ position: 'relative', zIndex: 1 }}>
        {/* Hero */}
        <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', padding: '120px 40px 80px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 80, alignItems: 'center', width: '100%' }}>
            <div>
              <motion.div initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} transition={{ duration:0.6 }}
                style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'5px 14px',borderRadius:100,marginBottom:40,
                  background:'rgba(125,211,252,0.06)',border:'1px solid rgba(125,211,252,0.15)',
                  fontSize:'0.68rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--text-accent)' }}>
                <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--cyan)',display:'inline-block',animation:'pulse 2s ease infinite' }} />
                C.O.R.E Ecosystem · 7 Systems
              </motion.div>
              <motion.h1 initial={{ opacity:0,y:30 }} animate={{ opacity:1,y:0 }}
                transition={{ duration:1.1,ease:[0.16,1,0.3,1],delay:0.1 }}
                style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(3.5rem,7vw,7.5rem)',lineHeight:1.0,
                  fontWeight:400,letterSpacing:'-0.025em',color:'var(--text-primary)',marginBottom:32 }}>
                Ishanya<br/><span style={{ color:'var(--text-secondary)' }}>Tripathi</span>
              </motion.h1>
              <motion.p initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }}
                transition={{ duration:0.9,ease:[0.16,1,0.3,1],delay:0.25 }}
                style={{ fontFamily:'var(--font-serif)',fontStyle:'italic',fontSize:'clamp(1.1rem,2vw,1.5rem)',
                  color:'var(--text-secondary)',marginBottom:48,maxWidth:520,lineHeight:1.5 }}>
                Building systems that blur the boundary between humans and technology.
              </motion.p>
              <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }}
                transition={{ duration:0.8,delay:0.4 }}
                style={{ display:'flex',gap:12,flexWrap:'wrap' }}>
                <Link href="/projects" style={{ padding:'12px 32px',borderRadius:100,
                  background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.12)',
                  color:'var(--text-primary)',textDecoration:'none',fontSize:'0.85rem',letterSpacing:'0.08em' }}>
                  View Projects
                </Link>
                <Link href="/about" style={{ padding:'12px 32px',borderRadius:100,
                  background:'transparent',border:'1px solid rgba(255,255,255,0.07)',
                  color:'var(--text-tertiary)',textDecoration:'none',fontSize:'0.85rem',letterSpacing:'0.08em' }}>
                  About
                </Link>
              </motion.div>
            </div>
            {/* Orbital rings */}
            <motion.div initial={{ opacity:0,scale:0.9 }} animate={{ opacity:1,scale:1 }}
              transition={{ duration:1.4,ease:[0.16,1,0.3,1],delay:0.2 }}
              style={{ position:'relative',aspectRatio:'1',display:'flex',alignItems:'center',justifyContent:'center' }}>
              {[300,240,180,130].map((size,i) => (
                <div key={i} style={{ position:'absolute',width:size,height:size,borderRadius:'50%',
                  border:`1px solid rgba(125,211,252,${0.06+i*0.02})`,
                  animation:`spin ${20+i*8}s linear infinite ${i%2===0?'':'reverse'}` }} />
              ))}
              <div style={{ width:80,height:80,borderRadius:'50%',zIndex:2,
                background:'radial-gradient(circle, rgba(125,211,252,0.15), rgba(125,211,252,0.04))',
                border:'1px solid rgba(125,211,252,0.3)',
                display:'flex',alignItems:'center',justifyContent:'center',
                fontFamily:'var(--font-serif)',fontSize:'1.3rem',color:'var(--text-accent)' }}>IT</div>
              {projects.map((p,i) => {
                const angle=(i/6)*Math.PI*2, r=120;
                return (
                  <Link key={i} href={p.href} title={p.name} style={{
                    position:'absolute',left:'50%',top:'50%',
                    transform:`translate(calc(-50% + ${Math.cos(angle)*r}px), calc(-50% + ${Math.sin(angle)*r}px))`,
                    width:36,height:36,borderRadius:'50%',background:'rgba(255,255,255,0.04)',
                    border:`1px solid ${p.color}44`,display:'flex',alignItems:'center',justifyContent:'center',
                    fontSize:'0.55rem',color:p.color,letterSpacing:'0.05em',textDecoration:'none',zIndex:2 }}>
                    {p.name.split('.')[0]}
                  </Link>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* Intro quote */}
        <section style={{ padding:'80px 40px',maxWidth:1100,margin:'0 auto' }}>
          <motion.p initial={{ opacity:0,y:30 }} whileInView={{ opacity:1,y:0 }}
            viewport={{ once:true }} transition={{ duration:1,ease:[0.16,1,0.3,1] }}
            style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(1.4rem,3vw,2.4rem)',
              lineHeight:1.5,color:'var(--text-secondary)',fontWeight:400,maxWidth:820 }}>
            The C.O.R.E ecosystem is a collection of seven interconnected HCI systems — each one a different answer to the same question:{' '}
            <em style={{ color:'var(--text-primary)' }}>what happens when we remove the barrier between intention and action?</em>
          </motion.p>
        </section>

        {/* Featured card */}
        <section style={{ padding:'40px 40px 80px',maxWidth:1100,margin:'0 auto' }}>
          <motion.div initial={{ opacity:0,y:40 }} whileInView={{ opacity:1,y:0 }}
            viewport={{ once:true }} transition={{ duration:1,ease:[0.16,1,0.3,1] }}>
            <Link href="/projects/hands" style={{ display:'grid',gridTemplateColumns:'1fr auto',alignItems:'center',
              gap:40,padding:'48px 56px',borderRadius:28,
              background:'linear-gradient(135deg, rgba(125,211,252,0.04), rgba(125,211,252,0.01))',
              border:'1px solid rgba(125,211,252,0.12)',textDecoration:'none',
              position:'relative',overflow:'hidden',transition:'all 0.4s ease' }}>
              <div style={{ position:'absolute',top:'50%',right:-40,transform:'translateY(-50%)',
                width:300,height:300,borderRadius:'50%',
                background:'radial-gradient(circle, rgba(125,211,252,0.06), transparent 70%)',pointerEvents:'none' }} />
              <div>
                <div style={{ fontSize:'0.68rem',letterSpacing:'0.2em',textTransform:'uppercase',color:'var(--text-accent)',marginBottom:16 }}>Flagship System</div>
                <h2 style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(2.5rem,5vw,5rem)',lineHeight:1,
                  fontWeight:400,color:'var(--text-primary)',letterSpacing:'-0.025em',marginBottom:16 }}>H.A.N.D.S</h2>
                <p style={{ fontSize:'0.92rem',color:'var(--text-secondary)',lineHeight:1.7,maxWidth:480 }}>
                  Gesture-controlled human-computer interaction system. Control virtual environments with just your hands.
                </p>
              </div>
              <span style={{ display:'flex',alignItems:'center',gap:8,padding:'10px 24px',borderRadius:100,
                background:'rgba(125,211,252,0.08)',border:'1px solid rgba(125,211,252,0.2)',
                color:'var(--cyan)',fontSize:'0.8rem',letterSpacing:'0.1em',textTransform:'uppercase',flexShrink:0 }}>
                Launch Demo →
              </span>
            </Link>
          </motion.div>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginTop:16 }}>
            {[
              { name:'S.A.F.E',desc:'Medical touchless navigation',href:'/projects/safe',color:'var(--lavender)' },
              { name:'A.S.T.R.A',desc:'Eye-controlled interfaces',href:'/projects/astra',color:'var(--cyan)' },
              { name:'S.W.I.P.E',desc:'Gesture-based file transfer',href:'/projects/swipe',color:'var(--blue)' },
            ].map((p,i) => (
              <motion.div key={i} initial={{ opacity:0,y:20 }} whileInView={{ opacity:1,y:0 }}
                viewport={{ once:true }} transition={{ duration:0.8,delay:i*0.1,ease:[0.16,1,0.3,1] }}>
                <Link href={p.href} style={{ display:'block',padding:'32px 36px',borderRadius:20,
                  background:'var(--glass-1)',border:'1px solid var(--glass-border)',textDecoration:'none' }}>
                  <div style={{ fontFamily:'var(--font-serif)',fontSize:'1.8rem',color:p.color,marginBottom:12 }}>{p.name}</div>
                  <div style={{ fontSize:'0.82rem',color:'var(--text-tertiary)',lineHeight:1.6 }}>{p.desc}</div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer style={{ borderTop:'1px solid rgba(255,255,255,0.05)',padding:'40px',
        display:'flex',justifyContent:'space-between',color:'var(--text-tertiary)',
        fontSize:'0.78rem',letterSpacing:'0.05em',position:'relative',zIndex:1 }}>
        <span>© 2025 Ishanya Tripathi</span>
        <span>C.O.R.E Ecosystem · 7 Systems</span>
      </footer>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}
      `}</style>
    </>
  );
}
