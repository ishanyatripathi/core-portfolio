'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Nav from '../components/Nav';
import AmbientBg from '../components/AmbientBg';

export default function ContactPage() {
  const [form, setForm] = useState({ name:'', email:'', message:'' });
  const [sent, setSent] = useState(false);
  const [active, setActive] = useState<string|null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  const inputStyle = (field: string) => ({
    width:'100%',padding:'14px 18px',borderRadius:12,
    background:active===field?'rgba(255,255,255,0.05)':'rgba(255,255,255,0.025)',
    border:`1px solid ${active===field?'rgba(125,211,252,0.3)':'rgba(255,255,255,0.08)'}`,
    color:'var(--text-primary)',fontSize:'0.9rem',
    outline:'none',fontFamily:'var(--font-sans)',fontWeight:300,
    transition:'all 0.3s ease',
  } as React.CSSProperties);

  return (
    <>
      <AmbientBg />
      <Nav />
      <main style={{ position:'relative',zIndex:1,minHeight:'100vh',
        display:'flex',alignItems:'center',justifyContent:'center',padding:'120px 40px 80px' }}>
        <div style={{ width:'100%',maxWidth:640 }}>
          <motion.div initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} transition={{ duration:0.6 }}
            style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'5px 14px',borderRadius:100,marginBottom:40,
              background:'rgba(125,211,252,0.06)',border:'1px solid rgba(125,211,252,0.15)',
              fontSize:'0.68rem',letterSpacing:'0.18em',textTransform:'uppercase',color:'var(--text-accent)' }}>
            <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--cyan)',display:'inline-block' }} />
            Contact
          </motion.div>

          <motion.h1 initial={{ opacity:0,y:30 }} animate={{ opacity:1,y:0 }}
            transition={{ duration:1.1,ease:[0.16,1,0.3,1],delay:0.1 }}
            style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(2.5rem,6vw,5.5rem)',lineHeight:1.0,
              fontWeight:400,letterSpacing:'-0.025em',color:'var(--text-primary)',marginBottom:16 }}>
            Let's build<br/>something.
          </motion.h1>

          <motion.p initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }}
            transition={{ duration:0.8,delay:0.3 }}
            style={{ fontFamily:'var(--font-serif)',fontStyle:'italic',fontSize:'1.1rem',
              color:'var(--text-secondary)',marginBottom:56 }}>
            Open to research collaborations, technical conversations, and interesting problems.
          </motion.p>

          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.form key="form" onSubmit={handleSubmit}
                initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }}
                transition={{ duration:0.8,delay:0.4 }}
                style={{ display:'flex',flexDirection:'column',gap:16 }}>
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16 }}>
                  <div>
                    <label style={{ display:'block',fontSize:'0.68rem',color:'var(--text-tertiary)',
                      letterSpacing:'0.12em',textTransform:'uppercase',marginBottom:8 }}>Name</label>
                    <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                      onFocus={()=>setActive('name')} onBlur={()=>setActive(null)}
                      placeholder="Your name" required
                      style={inputStyle('name')} />
                  </div>
                  <div>
                    <label style={{ display:'block',fontSize:'0.68rem',color:'var(--text-tertiary)',
                      letterSpacing:'0.12em',textTransform:'uppercase',marginBottom:8 }}>Email</label>
                    <input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
                      onFocus={()=>setActive('email')} onBlur={()=>setActive(null)}
                      placeholder="you@example.com" required
                      style={inputStyle('email')} />
                  </div>
                </div>
                <div>
                  <label style={{ display:'block',fontSize:'0.68rem',color:'var(--text-tertiary)',
                    letterSpacing:'0.12em',textTransform:'uppercase',marginBottom:8 }}>Message</label>
                  <textarea value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))}
                    onFocus={()=>setActive('message')} onBlur={()=>setActive(null)}
                    placeholder="Tell me about what you're working on..." required rows={5}
                    style={{ ...inputStyle('message'),resize:'none' }} />
                </div>
                <motion.button type="submit" whileHover={{ scale:1.01 }} whileTap={{ scale:0.99 }}
                  style={{ padding:'14px 32px',borderRadius:100,marginTop:8,
                    background:'rgba(125,211,252,0.08)',border:'1px solid rgba(125,211,252,0.25)',
                    color:'var(--cyan)',fontSize:'0.85rem',letterSpacing:'0.1em',
                    textTransform:'uppercase',cursor:'pointer',transition:'all 0.3s ease',
                    fontFamily:'var(--font-sans)' }}>
                  Send Message
                </motion.button>
              </motion.form>
            ) : (
              <motion.div key="sent" initial={{ opacity:0,scale:0.96 }} animate={{ opacity:1,scale:1 }}
                transition={{ duration:0.8,ease:[0.16,1,0.3,1] }}
                style={{ padding:'56px 48px',borderRadius:24,textAlign:'center',
                  background:'rgba(125,211,252,0.04)',border:'1px solid rgba(125,211,252,0.15)' }}>
                <div style={{ fontSize:'2.5rem',marginBottom:20 }}>✓</div>
                <div style={{ fontFamily:'var(--font-serif)',fontSize:'1.8rem',color:'var(--text-primary)',marginBottom:12 }}>
                  Message sent.
                </div>
                <div style={{ fontSize:'0.88rem',color:'var(--text-secondary)' }}>
                  Thank you for reaching out. I'll be in touch soon.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Social links */}
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.7 }}
            style={{ marginTop:56,display:'flex',gap:24,paddingTop:40,borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            {[
              { label:'GitHub', href:'https://github.com/ishanyatripathi' },
              { label:'LinkedIn', href:'https://www.linkedin.com/in/ishanyatripathi/' },
              { label:'Email', href:'mailto:ishanya.tripathi15@gmail.com' },
            ].map((l,i) => (
              <a key={i} href={l.href} target="_blank" rel="noopener noreferrer"
                style={{ fontSize:'0.8rem',color:'var(--text-tertiary)',textDecoration:'none',
                  letterSpacing:'0.06em',transition:'color 0.2s ease',
                  borderBottom:'1px solid rgba(255,255,255,0.1)',paddingBottom:2 }}>
                {l.label} ↗
              </a>
            ))}
          </motion.div>
        </div>
      </main>
    </>
  );
}
