'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Nav from '../components/Nav';
import AmbientBg from '../components/AmbientBg';

const projects = [
  { name:'H.A.N.D.S',full:'Haptic Automated Neural Detection System',tagline:'Gesture-controlled virtual interaction.',href:'/projects/hands',color:'var(--cyan)',tag:'Flagship',demo:'/demos/hands' },
  { name:'A.U.R.A',full:'Automated Unified Runtime Activation',tagline:'One tap. An entire environment awakened.',href:'/projects/aura',color:'var(--blue)',tag:'NFC · Automation',demo:null },
  { name:'S.A.F.E',full:'Sterile Access for Environments',tagline:'Navigate critical data without contact.',href:'/projects/safe',color:'var(--lavender)',tag:'Medical · HCI',demo:'/demos/safe' },
  { name:'A.S.T.R.A',full:'Adaptive Sensory Tracking and Response Architecture',tagline:'Your eyes are the cursor.',href:'/projects/astra',color:'var(--cyan)',tag:'Eye Tracking',demo:'/demos/astra' },
  { name:'S.N.A.P',full:'Synchronized Navigation and Presentation',tagline:'Snap to the next slide.',href:'/projects/snap',color:'var(--blue)',tag:'Presentation',demo:'/demos/snap' },
  { name:'H.E.A.R',full:'Hand Enabled Audio Regulator',tagline:'Raise your hand. Raise the volume.',href:'/projects/hear',color:'#86efac',tag:'Audio · Gesture',demo:'/demos/hear' },
  { name:'S.W.I.P.E',full:'Seamless Wireless Interface for Proximity Exchange',tagline:'Swipe to send across machines.',href:'/projects/swipe',color:'var(--lavender)',tag:'Network · Gesture',demo:'/demos/swipe' },
];

export default function ProjectsPage() {
  return (
    <>
      <AmbientBg />
      <Nav />
      <main style={{ position:'relative',zIndex:1,paddingBottom:120 }}>
        <section style={{ paddingTop:160,paddingBottom:80,maxWidth:1100,margin:'0 auto',padding:'160px 40px 80px' }}>
          <motion.div initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} transition={{ duration:0.6 }}
            style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'5px 14px',borderRadius:100,marginBottom:40,
              background:'rgba(125,211,252,0.06)',border:'1px solid rgba(125,211,252,0.15)',
              fontSize:'0.68rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--text-accent)' }}>
            <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--cyan)',display:'inline-block' }} />
            C.O.R.E Ecosystem
          </motion.div>
          <motion.h1 initial={{ opacity:0,y:30 }} animate={{ opacity:1,y:0 }}
            transition={{ duration:1.1,ease:[0.16,1,0.3,1],delay:0.1 }}
            style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(3rem,7vw,7rem)',lineHeight:1.0,
              fontWeight:400,letterSpacing:'-0.025em',color:'var(--text-primary)',marginBottom:24 }}>
            Projects
          </motion.h1>
          <motion.p initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }}
            transition={{ duration:0.8,delay:0.3 }}
            style={{ fontFamily:'var(--font-serif)',fontStyle:'italic',fontSize:'1.2rem',
              color:'var(--text-secondary)',maxWidth:540 }}>
            Seven systems. One ecosystem. A new grammar for human-computer interaction.
          </motion.p>
        </section>

        {/* Flagship */}
        <section style={{ maxWidth:1100,margin:'0 auto',padding:'0 40px 24px' }}>
          <motion.div initial={{ opacity:0,y:40 }} whileInView={{ opacity:1,y:0 }}
            viewport={{ once:true }} transition={{ duration:1,ease:[0.16,1,0.3,1] }}>
            <Link href="/projects/hands" style={{ display:'grid',gridTemplateColumns:'1fr auto',alignItems:'center',
              gap:40,padding:'56px 64px',borderRadius:28,
              background:'linear-gradient(135deg,rgba(125,211,252,0.05),transparent)',
              border:'1px solid rgba(125,211,252,0.15)',textDecoration:'none',
              position:'relative',overflow:'hidden' }}>
              <div style={{ position:'absolute',right:-60,top:'50%',transform:'translateY(-50%)',
                width:400,height:400,borderRadius:'50%',
                background:'radial-gradient(circle,rgba(125,211,252,0.06),transparent 70%)',pointerEvents:'none' }} />
              <div>
                <div style={{ fontSize:'0.68rem',letterSpacing:'0.2em',textTransform:'uppercase',color:'var(--text-accent)',marginBottom:20 }}>
                  01 · Flagship System
                </div>
                <h2 style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(3rem,6vw,6rem)',lineHeight:0.95,
                  fontWeight:400,color:'var(--text-primary)',letterSpacing:'-0.025em',marginBottom:20 }}>H.A.N.D.S</h2>
                <p style={{ fontSize:'0.92rem',color:'var(--text-secondary)',lineHeight:1.7,maxWidth:480,marginBottom:28 }}>
                  Haptic Automated Neural Detection System. Gesture-controlled interaction — virtual cursor, pinch-to-click, scroll with hand movement.
                </p>
                <div style={{ display:'flex',gap:10,flexWrap:'wrap' }}>
                  <Link href="/demos/hands" onClick={e=>e.stopPropagation()} style={{ padding:'8px 20px',borderRadius:100,
                    background:'rgba(125,211,252,0.1)',border:'1px solid rgba(125,211,252,0.25)',
                    color:'var(--cyan)',fontSize:'0.78rem',letterSpacing:'0.1em',textTransform:'uppercase',textDecoration:'none' }}>
                    Launch Demo
                  </Link>
                  <span style={{ padding:'8px 20px',borderRadius:100,
                    background:'transparent',border:'1px solid rgba(255,255,255,0.08)',
                    color:'var(--text-tertiary)',fontSize:'0.78rem',letterSpacing:'0.05em' }}>
                    MediaPipe · Gesture Recognition
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        </section>

        {/* Grid */}
        <section style={{ maxWidth:1100,margin:'0 auto',padding:'0 40px' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16 }}>
            {projects.slice(1).map((p,i) => (
              <motion.div key={i} initial={{ opacity:0,y:30 }} whileInView={{ opacity:1,y:0 }}
                viewport={{ once:true }} transition={{ duration:0.8,delay:i*0.08,ease:[0.16,1,0.3,1] }}>
                <Link href={p.href} style={{ display:'block',padding:'36px 40px',borderRadius:20,
                  background:'var(--glass-1)',border:'1px solid var(--glass-border)',
                  textDecoration:'none',height:'100%',position:'relative',overflow:'hidden',
                  transition:'all 0.4s ease' }}>
                  <div style={{ position:'absolute',top:-20,right:-20,width:120,height:120,borderRadius:'50%',
                    background:`radial-gradient(circle,${p.color}10,transparent 70%)`,pointerEvents:'none' }} />
                  <div style={{ fontSize:'0.65rem',letterSpacing:'0.18em',textTransform:'uppercase',
                    color:'var(--text-tertiary)',marginBottom:16 }}>
                    0{i+2} · {p.tag}
                  </div>
                  <div style={{ fontFamily:'var(--font-serif)',fontSize:'2rem',color:p.color,marginBottom:12,letterSpacing:'-0.02em' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize:'0.78rem',color:'var(--text-tertiary)',marginBottom:16,letterSpacing:'0.03em' }}>
                    {p.full}
                  </div>
                  <div style={{ fontSize:'0.85rem',color:'var(--text-secondary)',lineHeight:1.65,marginBottom:24 }}>
                    {p.tagline}
                  </div>
                  {p.demo && (
                    <Link href={p.demo} onClick={e=>e.stopPropagation()} style={{ display:'inline-flex',alignItems:'center',gap:6,
                      padding:'6px 14px',borderRadius:100,background:`${p.color}10`,
                      border:`1px solid ${p.color}30`,color:p.color,
                      fontSize:'0.7rem',letterSpacing:'0.1em',textTransform:'uppercase',textDecoration:'none' }}>
                      <span style={{ width:5,height:5,borderRadius:'50%',background:p.color,animation:'pulse 2s ease infinite' }} />
                      Demo
                    </Link>
                  )}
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
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </>
  );
}
