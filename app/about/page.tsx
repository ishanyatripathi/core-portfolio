'use client';
import { motion } from 'framer-motion';
import Nav from '../components/Nav';
import AmbientBg from '../components/AmbientBg';

const skills = [
  { cat:'Computer Vision', items:['MediaPipe','OpenCV','TensorFlow.js','WebRTC','WebAssembly'] },
  { cat:'Frontend', items:['React','Next.js','Framer Motion','TailwindCSS','Canvas API'] },
  { cat:'Backend', items:['Python','Django','WebSocket','FastAPI','Node.js'] },
  { cat:'Hardware', items:['ESP32','NFC Protocol','Arduino','BLE','Raspberry Pi'] },
  { cat:'HCI Research', items:['Gesture Recognition','Eye Tracking','Head Pose Estimation','Haptic Design','Accessibility'] },
  { cat:'Design', items:['Figma','Glassmorphism','Motion Design','Dark UI Systems','Spatial Interfaces'] },
];

const timeline = [
  { year:'2025', title:'C.O.R.E Ecosystem', desc:'Built seven interconnected HCI systems as a unified touchless interaction framework.' },
  { year:'2024', title:'S.A.F.E — Medical HCI', desc:'Designed sterile gesture-controlled navigation system for clinical environments.' },
  { year:'2024', title:'A.S.T.R.A Eye Tracking', desc:'Developed webcam-based gaze estimation and blink-to-click interaction system.' },
  { year:'2023', title:'H.A.N.D.S Flagship', desc:'First end-to-end gesture-controlled virtual desktop using MediaPipe Hands.' },
];

const rv = { hidden:{ opacity:0,y:30 }, visible:{ opacity:1,y:0,transition:{ duration:0.8,ease:[0.16,1,0.3,1] } } };

export default function AboutPage() {
  return (
    <>
      <AmbientBg />
      <Nav />
      <main style={{ position:'relative',zIndex:1,paddingBottom:120 }}>

        {/* Hero */}
        <section style={{ paddingTop:160,paddingBottom:80,maxWidth:1100,margin:'0 auto',padding:'160px 40px 80px' }}>
          <motion.div initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} transition={{ duration:0.6 }}
            style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'5px 14px',borderRadius:100,marginBottom:40,
              background:'rgba(125,211,252,0.06)',border:'1px solid rgba(125,211,252,0.15)',
              fontSize:'0.68rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--text-accent)' }}>
            <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--cyan)',display:'inline-block' }} />
            About
          </motion.div>
          <motion.h1 initial={{ opacity:0,y:30 }} animate={{ opacity:1,y:0 }}
            transition={{ duration:1.1,ease:[0.16,1,0.3,1],delay:0.1 }}
            style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(3rem,7vw,7rem)',lineHeight:1.0,
              fontWeight:400,letterSpacing:'-0.025em',color:'var(--text-primary)',marginBottom:40 }}>
            Ishanya<br/><span style={{ color:'var(--text-secondary)' }}>Tripathi</span>
          </motion.h1>
          <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }}
            transition={{ duration:0.9,ease:[0.16,1,0.3,1],delay:0.3 }}
            style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:80,alignItems:'start' }}>
            <div>
              <p style={{ fontFamily:'var(--font-serif)',fontStyle:'italic',fontSize:'1.3rem',
                color:'var(--text-secondary)',lineHeight:1.65,marginBottom:24 }}>
                I build systems that dissolve the distance between what a human intends and what a computer does.
              </p>
              <p style={{ fontSize:'0.92rem',color:'var(--text-secondary)',lineHeight:1.8,marginBottom:16 }}>
                My work lives at the intersection of computer vision, interaction design, and real-time systems.
                The C.O.R.E ecosystem is a direct expression of that — seven modules, one philosophy: touch should be optional.
              </p>
              <p style={{ fontSize:'0.92rem',color:'var(--text-secondary)',lineHeight:1.8 }}>
                Every project starts from a constraint: what if the keyboard didn't exist? What if the mouse was impossible?
                What remains is gesture, gaze, voice, and presence — the most natural inputs we have.
              </p>
            </div>
            <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
              {[
                { label:'Discipline', value:'Human-Computer Interaction' },
                { label:'Focus', value:'Touchless & Gesture Interfaces' },
                { label:'Stack', value:'Computer Vision · Web · Hardware' },
                { label:'Status', value:'Building the C.O.R.E Ecosystem' },
              ].map((item,i) => (
                <div key={i} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',
                  padding:'14px 0',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize:'0.75rem',color:'var(--text-tertiary)',letterSpacing:'0.08em' }}>{item.label}</span>
                  <span style={{ fontSize:'0.85rem',color:'var(--text-secondary)',textAlign:'right',maxWidth:'55%' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Skills */}
        <section style={{ padding:'80px 0',maxWidth:1100,margin:'0 auto',paddingLeft:40,paddingRight:40 }}>
          <div style={{ display:'flex',gap:16,marginBottom:40,alignItems:'center' }}>
            <span style={{ fontFamily:'var(--font-mono)',fontSize:'0.72rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>01</span>
            <span style={{ fontSize:'0.72rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--text-tertiary)' }}>Technical Skills</span>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16 }}>
            {skills.map((s,i) => (
              <motion.div key={i} variants={rv} initial="hidden" whileInView="visible"
                viewport={{ once:true }} transition={{ delay:i*0.07 }}
                style={{ padding:'28px 32px',borderRadius:20,
                  background:'var(--glass-1)',border:'1px solid var(--glass-border)' }}>
                <div style={{ fontSize:'0.65rem',letterSpacing:'0.18em',textTransform:'uppercase',
                  color:'var(--text-tertiary)',marginBottom:16 }}>{s.cat}</div>
                <div style={{ display:'flex',flexWrap:'wrap',gap:6 }}>
                  {s.items.map((item,j) => (
                    <span key={j} style={{ padding:'4px 12px',borderRadius:100,fontSize:'0.72rem',
                      color:'var(--text-secondary)',background:'rgba(255,255,255,0.04)',
                      border:'1px solid rgba(255,255,255,0.07)' }}>{item}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section style={{ padding:'80px 0',maxWidth:1100,margin:'0 auto',paddingLeft:40,paddingRight:40 }}>
          <div style={{ display:'flex',gap:16,marginBottom:40,alignItems:'center' }}>
            <span style={{ fontFamily:'var(--font-mono)',fontSize:'0.72rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>02</span>
            <span style={{ fontSize:'0.72rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--text-tertiary)' }}>Project Timeline</span>
          </div>
          <div style={{ display:'flex',flexDirection:'column',gap:0 }}>
            {timeline.map((t,i) => (
              <motion.div key={i} variants={rv} initial="hidden" whileInView="visible"
                viewport={{ once:true }} transition={{ delay:i*0.1 }}
                style={{ display:'grid',gridTemplateColumns:'100px 1fr',gap:40,
                  paddingBottom:40,position:'relative' }}>
                {i < timeline.length-1 && (
                  <div style={{ position:'absolute',left:49,top:32,bottom:0,width:1,
                    background:'rgba(255,255,255,0.06)' }} />
                )}
                <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'flex-end',paddingTop:4,gap:16 }}>
                  <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.2rem',color:'var(--text-tertiary)' }}>{t.year}</span>
                  <div style={{ width:8,height:8,borderRadius:'50%',marginTop:6,flexShrink:0,
                    background:'var(--cyan)',boxShadow:'0 0 12px rgba(125,211,252,0.5)' }} />
                </div>
                <div style={{ paddingTop:2 }}>
                  <div style={{ fontSize:'1rem',color:'var(--text-primary)',fontWeight:400,marginBottom:6 }}>{t.title}</div>
                  <div style={{ fontSize:'0.85rem',color:'var(--text-secondary)',lineHeight:1.7 }}>{t.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Philosophy */}
        <section style={{ padding:'80px 0',maxWidth:1100,margin:'0 auto',paddingLeft:40,paddingRight:40 }}>
          <motion.div variants={rv} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ padding:'56px 64px',borderRadius:28,
              background:'linear-gradient(135deg,rgba(125,211,252,0.04),rgba(196,181,253,0.02))',
              border:'1px solid rgba(125,211,252,0.1)',position:'relative',overflow:'hidden' }}>
            <div style={{ position:'absolute',right:-40,top:-40,width:300,height:300,borderRadius:'50%',
              background:'radial-gradient(circle,rgba(125,211,252,0.06),transparent 70%)',pointerEvents:'none' }} />
            <div style={{ fontSize:'0.65rem',letterSpacing:'0.2em',textTransform:'uppercase',
              color:'var(--text-tertiary)',marginBottom:24 }}>Design Philosophy</div>
            <p style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(1.3rem,2.5vw,2rem)',
              lineHeight:1.55,color:'var(--text-secondary)',maxWidth:680 }}>
              "The best interface is no interface at all. The second-best interface is one that disappears —
              one so natural it feels like an extension of thought rather than a learned tool."
            </p>
          </motion.div>
        </section>
      </main>

      <footer style={{ borderTop:'1px solid rgba(255,255,255,0.05)',padding:'40px',
        display:'flex',justifyContent:'space-between',color:'var(--text-tertiary)',
        fontSize:'0.78rem',letterSpacing:'0.05em',position:'relative',zIndex:1 }}>
        <span>© 2025 Ishanya Tripathi</span>
        <span>C.O.R.E Ecosystem</span>
      </footer>
    </>
  );
}
