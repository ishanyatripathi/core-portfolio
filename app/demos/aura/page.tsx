'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const ACTIVATION_SEQUENCE = [
  { delay: 0, text: 'NFC TAG DETECTED', color: 'var(--cyan)' },
  { delay: 800, text: 'READING ENVIRONMENT PROFILE...', color: 'var(--text-secondary)' },
  { delay: 1800, text: 'PROFILE: DEEP WORK · DEVELOPMENT', color: 'var(--lavender)' },
  { delay: 2800, text: 'LAUNCHING VS CODE...', color: 'var(--text-secondary)' },
  { delay: 3400, text: 'LAUNCHING CHROME WORKSPACES...', color: 'var(--text-secondary)' },
  { delay: 4000, text: 'LAUNCHING SLACK...', color: 'var(--text-secondary)' },
  { delay: 4600, text: 'DEPLOYING MOBILE DASHBOARD...', color: 'var(--text-secondary)' },
  { delay: 5400, text: 'ENVIRONMENT ACTIVATED', color: '#86efac' },
];

const APPS = [
  { name: 'VS Code', icon: '⌨️', color: 'var(--blue)' },
  { name: 'Chrome', icon: '🌐', color: 'var(--cyan)' },
  { name: 'Slack', icon: '💬', color: 'var(--lavender)' },
  { name: 'Terminal', icon: '▸', color: '#86efac' },
  { name: 'Figma', icon: '◈', color: 'var(--blue)' },
  { name: 'Notion', icon: '□', color: 'var(--text-secondary)' },
];

export default function AuraDemo() {
  const [phase, setPhase] = useState<'idle'|'tap'|'activating'|'done'>('idle');
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [launchedApps, setLaunchedApps] = useState<number[]>([]);
  const [dashboardVisible, setDashboardVisible] = useState(false);

  const triggerActivation = () => {
    if (phase !== 'idle') return;
    setPhase('tap');
    setTimeout(() => setPhase('activating'), 600);

    ACTIVATION_SEQUENCE.forEach((_, i) => {
      setTimeout(() => setVisibleLines(i + 1), _.delay + 800);
    });

    // Launch apps progressively
    [2800, 3400, 4000, 4200, 4400, 4600].forEach((t, i) => {
      setTimeout(() => setLaunchedApps(a => [...a, i]), t);
    });

    setTimeout(() => {
      setDashboardVisible(true);
      setPhase('done');
    }, 5800);
  };

  const reset = () => {
    setPhase('idle');
    setVisibleLines(0);
    setLaunchedApps([]);
    setDashboardVisible(false);
  };

  return (
    <div style={{ width:'100vw',minHeight:'100vh',background:'var(--bg-void)',
      display:'flex',flexDirection:'column',fontFamily:'var(--font-sans)',color:'var(--text-primary)' }}>

      {/* Header */}
      <div style={{ padding:'20px 32px',display:'flex',justifyContent:'space-between',alignItems:'center',
        borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
          <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.2rem',color:'var(--blue)' }}>A.U.R.A</span>
          <span style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>AUTOMATED UNIFIED RUNTIME ACTIVATION</span>
        </div>
        <Link href="/projects/aura" style={{ fontSize:'0.7rem',color:'var(--text-tertiary)',textDecoration:'none',
          padding:'6px 16px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>← Back</Link>
      </div>

      <div style={{ flex:1,display:'grid',gridTemplateColumns:'1fr 1fr',gap:0,overflow:'hidden' }}>
        {/* Left - Physical world */}
        <div style={{ padding:'60px 48px',borderRight:'1px solid rgba(255,255,255,0.05)',
          display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center' }}>

          <div style={{ textAlign:'center',marginBottom:48 }}>
            <div style={{ fontSize:'0.65rem',letterSpacing:'0.2em',color:'var(--text-tertiary)',marginBottom:12,textTransform:'uppercase' }}>
              Physical Layer
            </div>
            <div style={{ fontFamily:'var(--font-serif)',fontSize:'1.8rem',color:'var(--text-primary)' }}>
              NFC Trigger Interface
            </div>
          </div>

          {/* NFC Tag visualization */}
          <div style={{ position:'relative',marginBottom:48 }}>
            {/* Pulse rings */}
            {phase === 'tap' && [1,2,3].map(i => (
              <motion.div key={i}
                initial={{ scale:1,opacity:0.6 }} animate={{ scale:3,opacity:0 }}
                transition={{ duration:1.2,delay:i*0.2,ease:'easeOut' }}
                style={{ position:'absolute',inset:0,borderRadius:'50%',
                  border:'1px solid var(--blue)',transform:'translate(0,0)' }} />
            ))}

            <motion.div
              onClick={triggerActivation}
              whileHover={phase==='idle'?{ scale:1.05 }:{}}
              whileTap={phase==='idle'?{ scale:0.95 }:{}}
              style={{ width:160,height:160,borderRadius:'50%',cursor:phase==='idle'?'pointer':'default',
                background:phase==='idle'
                  ? 'radial-gradient(circle, rgba(96,165,250,0.12), rgba(96,165,250,0.04))'
                  : 'radial-gradient(circle, rgba(96,165,250,0.25), rgba(96,165,250,0.08))',
                border:`2px solid ${phase==='idle'?'rgba(96,165,250,0.3)':'rgba(96,165,250,0.6)'}`,
                display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
                gap:8,position:'relative',zIndex:1,
                boxShadow:phase!=='idle'?'0 0 60px rgba(96,165,250,0.2)':'none',
                transition:'all 0.5s ease' }}>
              <div style={{ fontSize:'2.5rem' }}>📡</div>
              <div style={{ fontSize:'0.65rem',color:'var(--blue)',letterSpacing:'0.15em' }}>
                {phase==='idle'?'TAP TO ACTIVATE':phase==='tap'?'READING...':'ACTIVE'}
              </div>
            </motion.div>
          </div>

          {/* Profiles */}
          <div style={{ width:'100%',maxWidth:320 }}>
            <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em',marginBottom:12,textTransform:'uppercase' }}>
              Environment Profiles
            </div>
            {[
              { name:'DEEP WORK', desc:'VS Code + Chrome + Terminal', color:'var(--blue)', active:true },
              { name:'DESIGN', desc:'Figma + Notion + Slack', color:'var(--lavender)', active:false },
              { name:'FOCUS', desc:'Minimal · Notifications off', color:'#86efac', active:false },
            ].map((p,i) => (
              <div key={i} style={{ padding:'12px 16px',borderRadius:10,marginBottom:8,
                background:p.active?'rgba(96,165,250,0.06)':'rgba(255,255,255,0.02)',
                border:`1px solid ${p.active?'rgba(96,165,250,0.2)':'rgba(255,255,255,0.05)'}`,
                display:'flex',alignItems:'center',gap:12 }}>
                <div style={{ width:6,height:6,borderRadius:'50%',background:p.color,flexShrink:0 }} />
                <div>
                  <div style={{ fontSize:'0.72rem',color:'var(--text-secondary)',letterSpacing:'0.08em' }}>{p.name}</div>
                  <div style={{ fontSize:'0.62rem',color:'var(--text-tertiary)' }}>{p.desc}</div>
                </div>
                {p.active && <div style={{ marginLeft:'auto',fontSize:'0.6rem',color:p.color,letterSpacing:'0.1em' }}>LOADED</div>}
              </div>
            ))}
          </div>

          {phase === 'done' && (
            <motion.button initial={{ opacity:0 }} animate={{ opacity:1 }}
              onClick={reset}
              style={{ marginTop:32,padding:'8px 24px',borderRadius:100,background:'transparent',
                border:'1px solid rgba(255,255,255,0.12)',color:'var(--text-tertiary)',
                fontSize:'0.7rem',letterSpacing:'0.1em',cursor:'pointer' }}>
              RESET DEMO
            </motion.button>
          )}
        </div>

        {/* Right - Digital world */}
        <div style={{ padding:'60px 48px',display:'flex',flexDirection:'column',overflow:'auto' }}>
          <div style={{ textAlign:'center',marginBottom:40 }}>
            <div style={{ fontSize:'0.65rem',letterSpacing:'0.2em',color:'var(--text-tertiary)',marginBottom:12,textTransform:'uppercase' }}>
              Digital Layer
            </div>
            <div style={{ fontFamily:'var(--font-serif)',fontSize:'1.8rem',color:'var(--text-primary)' }}>
              Environment Activation
            </div>
          </div>

          {/* Activation log */}
          <div style={{ background:'rgba(0,0,0,0.4)',border:'1px solid rgba(255,255,255,0.06)',
            borderRadius:12,padding:'20px 24px',marginBottom:24,minHeight:200,
            fontFamily:'var(--font-mono)' }}>
            {phase === 'idle' && (
              <div style={{ color:'var(--text-tertiary)',fontSize:'0.72rem',display:'flex',alignItems:'center',gap:8 }}>
                <span style={{ color:'rgba(125,211,252,0.3)' }}>›</span>
                Waiting for NFC trigger...
                <motion.span animate={{ opacity:[1,0] }} transition={{ duration:1,repeat:Infinity }}>▊</motion.span>
              </div>
            )}
            {ACTIVATION_SEQUENCE.slice(0,visibleLines).map((line,i) => (
              <motion.div key={i} initial={{ opacity:0,x:-8 }} animate={{ opacity:1,x:0 }}
                transition={{ duration:0.3 }}
                style={{ fontSize:'0.72rem',color:line.color,marginBottom:6,
                  display:'flex',alignItems:'center',gap:10 }}>
                <span style={{ color:'rgba(125,211,252,0.3)' }}>›</span>
                {line.text}
                {i === visibleLines-1 && phase !== 'done' && (
                  <motion.span animate={{ opacity:[1,0] }} transition={{ duration:0.8,repeat:Infinity }}>▊</motion.span>
                )}
              </motion.div>
            ))}
          </div>

          {/* App launch grid */}
          {launchedApps.length > 0 && (
            <div style={{ marginBottom:24 }}>
              <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em',marginBottom:12,textTransform:'uppercase' }}>
                Launched Applications
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10 }}>
                {APPS.map((app,i) => (
                  <AnimatePresence key={i}>
                    {launchedApps.includes(i) && (
                      <motion.div initial={{ opacity:0,scale:0.8 }} animate={{ opacity:1,scale:1 }}
                        transition={{ type:'spring',stiffness:300 }}
                        style={{ padding:'14px 12px',borderRadius:10,
                          background:`${app.color}08`,border:`1px solid ${app.color}20`,
                          display:'flex',alignItems:'center',gap:10 }}>
                        <span style={{ fontSize:'1.2rem' }}>{app.icon}</span>
                        <div>
                          <div style={{ fontSize:'0.7rem',color:'var(--text-secondary)' }}>{app.name}</div>
                          <div style={{ fontSize:'0.58rem',color:'#86efac',letterSpacing:'0.1em' }}>RUNNING</div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                ))}
              </div>
            </div>
          )}

          {/* Mobile dashboard mockup */}
          <AnimatePresence>
            {dashboardVisible && (
              <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }}
                style={{ border:'1px solid rgba(125,211,252,0.15)',borderRadius:20,overflow:'hidden',
                  background:'rgba(6,10,16,0.9)',backdropFilter:'blur(20px)' }}>
                <div style={{ padding:'12px 20px',borderBottom:'1px solid rgba(125,211,252,0.1)',
                  display:'flex',alignItems:'center',gap:8,background:'rgba(125,211,252,0.04)' }}>
                  <div style={{ width:6,height:6,borderRadius:'50%',background:'#86efac',animation:'pulse 1.5s ease infinite' }} />
                  <span style={{ fontSize:'0.65rem',color:'var(--cyan)',letterSpacing:'0.15em' }}>MOBILE DASHBOARD · LIVE</span>
                </div>
                <div style={{ padding:'20px',display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12 }}>
                  {[
                    { label:'CPU', value:'12%', color:'var(--cyan)' },
                    { label:'MEM', value:'4.2GB', color:'var(--lavender)' },
                    { label:'APPS', value:'6', color:'#86efac' },
                  ].map((m,i) => (
                    <div key={i} style={{ padding:'14px',borderRadius:10,textAlign:'center',
                      background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize:'1.2rem',color:m.color,fontFamily:'var(--font-serif)',marginBottom:4 }}>{m.value}</div>
                      <div style={{ fontSize:'0.58rem',color:'var(--text-tertiary)',letterSpacing:'0.12em' }}>{m.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
}
