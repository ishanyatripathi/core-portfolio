'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import DemoBoot from '../../components/DemoBoot';

const BOOT_LINES = [
  'INITIALIZING S.N.A.P MODULE v1.5.0',
  'LOADING MEDIAPIPE HANDS ENGINE...',
  'GESTURE VELOCITY CLASSIFIER: READY',
  'SNAP PATTERN RECOGNIZER: ACTIVE',
  'LOADING PRESENTATION DECK...',
  'SYSTEM READY — SNAP TO NAVIGATE',
];

const SLIDES = [
  {
    id: 1, title: 'The C.O.R.E Ecosystem', subtitle: 'Seven Systems. One Vision.',
    accent: 'var(--cyan)',
    body: 'A unified framework of HCI modules designed to replace conventional input devices with natural, touchless interaction.',
    tags: ['HCI', 'Computer Vision', 'Gesture Recognition'],
    stat: { value: '7', label: 'Systems' },
  },
  {
    id: 2, title: 'Computer Vision', subtitle: 'Real-Time Inference at the Edge',
    accent: 'var(--lavender)',
    body: 'MediaPipe models run entirely in the browser via WebAssembly — 21 hand landmarks tracked at 30+ FPS with no server roundtrips.',
    tags: ['MediaPipe', 'WebAssembly', 'TensorFlow.js'],
    stat: { value: '21', label: 'Landmarks' },
  },
  {
    id: 3, title: 'Artificial Intelligence', subtitle: 'From Keypoints to Intent',
    accent: '#86efac',
    body: 'Landmark coordinates feed into gesture classifiers that map spatial patterns to semantic commands — the bridge between motion and meaning.',
    tags: ['Landmark Detection', 'Gesture Classif.', 'ML Pipeline'],
    stat: { value: '30+', label: 'FPS' },
  },
  {
    id: 4, title: 'Futuristic UI Systems', subtitle: 'Designed for the Next Input Paradigm',
    accent: 'var(--blue)',
    body: 'Every interface in the C.O.R.E ecosystem is designed for gesture-first interaction — oversized targets, spatial layouts, glassomorphic depth.',
    tags: ['Glassmorphism', 'Spatial UI', 'Dark Premium'],
    stat: { value: '∞', label: 'Interactions' },
  },
  {
    id: 5, title: 'What Comes Next', subtitle: 'The Future of Human-Computer Interaction',
    accent: 'var(--cyan)',
    body: 'The boundary between intention and action is dissolving. C.O.R.E represents a first step toward ambient computing — systems that understand you.',
    tags: ['Ambient Computing', 'Touchless', 'Future HCI'],
    stat: { value: '2025', label: 'Built' },
  },
];

export default function SnapDemo() {
  const [booted, setBooted] = useState(false);
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [gesture, setGesture] = useState('—');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef<any>(null);
  const handsRef = useRef<any>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWristX = useRef<number | null>(null);
  const lastWristTime = useRef(Date.now());
  const cooldown = useRef(false);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 1500);
  }, []);

  const goNext = useCallback(() => {
    if (cooldown.current) return;
    setSlide(s => { if (s < SLIDES.length-1) { setDirection(1); cooldown.current=true; setTimeout(()=>{cooldown.current=false},800); return s+1; } return s; });
    showFeedback('SNAP → NEXT SLIDE');
  }, [showFeedback]);

  const goPrev = useCallback(() => {
    if (cooldown.current) return;
    setSlide(s => { if (s > 0) { setDirection(-1); cooldown.current=true; setTimeout(()=>{cooldown.current=false},800); return s-1; } return s; });
    showFeedback('SNAP → PREVIOUS SLIDE');
  }, [showFeedback]);

  useEffect(() => {
    if (!booted) return;
    let running = true;
    (async () => {
      const { Hands } = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');
      const hands = new Hands({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
      hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
      hands.onResults((results: any) => {
        if (!running) return;
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d')!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!results.multiHandLandmarks?.length) { lastWristX.current = null; setGesture('—'); return; }
        const lm = results.multiHandLandmarks[0];
        ctx.strokeStyle='rgba(96,165,250,0.5)'; ctx.lineWidth=1.5;
        [[0,5],[5,8],[0,9],[9,12],[0,13],[13,16],[0,17],[17,20]].forEach(([a,b]) => {
          ctx.beginPath(); ctx.moveTo(lm[a].x*canvas.width,lm[a].y*canvas.height);
          ctx.lineTo(lm[b].x*canvas.width,lm[b].y*canvas.height); ctx.stroke();
        });
        for(const pt of lm){ctx.beginPath();ctx.arc(pt.x*canvas.width,pt.y*canvas.height,2,0,Math.PI*2);ctx.fillStyle='rgba(96,165,250,0.8)';ctx.fill();}

        const wristX = 1 - lm[0].x;
        const now = Date.now();
        if (lastWristX.current !== null) {
          const dt = now - lastWristTime.current;
          const dx = wristX - lastWristX.current;
          const velocity = dx / (dt / 1000);

          // Snap gesture: fast wrist flick > 2.0 units/sec
          if (Math.abs(velocity) > 2.0 && dt < 200) {
            if (velocity > 0) goNext();
            else goPrev();
          }

          setGesture(`VEL: ${velocity.toFixed(1)}`);
        }
        lastWristX.current = wristX;
        lastWristTime.current = now;
      });
      handsRef.current = hands;
      const camera = new Camera(videoRef.current!, {
        onFrame: async () => { if(running) await hands.send({ image: videoRef.current! }); },
        width: 640, height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
    })();
    return () => { running = false; cameraRef.current?.stop(); handsRef.current?.close(); };
  }, [booted, goNext, goPrev]);

  const s = SLIDES[slide];

  return (
    <div style={{ width:'100vw',height:'100vh',background:'var(--bg-void)',overflow:'hidden',
      display:'flex',flexDirection:'column',fontFamily:'var(--font-sans)' }}>
      <DemoBoot moduleName="S.N.A.P" lines={BOOT_LINES} onComplete={() => setBooted(true)} />

      {booted && (
        <>
          {/* Header */}
          <div style={{ padding:'14px 24px',borderBottom:'1px solid rgba(255,255,255,0.05)',
            display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,zIndex:10 }}>
            <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.1rem',color:'var(--blue)' }}>S.N.A.P</span>
            <div style={{ display:'flex',alignItems:'center',gap:16 }}>
              <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',fontFamily:'var(--font-mono)' }}>
                {slide+1} / {SLIDES.length} · GESTURE: {gesture}
              </span>
              <Link href="/projects/snap" style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',textDecoration:'none',
                padding:'6px 14px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>← Back</Link>
            </div>
          </div>

          <div style={{ flex:1,display:'grid',gridTemplateColumns:'180px 1fr',overflow:'hidden' }}>
            {/* Camera sidebar */}
            <div style={{ borderRight:'1px solid rgba(255,255,255,0.05)',padding:16,display:'flex',flexDirection:'column',gap:12 }}>
              <div style={{ position:'relative',borderRadius:10,overflow:'hidden',border:'1px solid rgba(96,165,250,0.15)' }}>
                <video ref={videoRef} style={{ width:'100%',display:'block',transform:'scaleX(-1)' }} muted playsInline />
                <canvas ref={canvasRef} width={180} height={135}
                  style={{ position:'absolute',top:0,left:0,width:'100%',height:'100%',transform:'scaleX(-1)' }} />
              </div>
              <div style={{ padding:'12px',background:'rgba(0,0,0,0.3)',borderRadius:8,
                border:'1px solid rgba(255,255,255,0.05)',fontSize:'0.6rem',
                color:'var(--text-tertiary)',fontFamily:'var(--font-mono)',lineHeight:1.9 }}>
                <div style={{ color:'var(--blue)',marginBottom:4 }}>CONTROLS</div>
                <div>SNAP RIGHT →</div>
                <div>SNAP LEFT ←</div>
                <div style={{ marginTop:8,color:'var(--text-tertiary)' }}>Or use buttons below</div>
              </div>
              <div style={{ display:'flex',gap:6 }}>
                <button onClick={goPrev} disabled={slide===0}
                  style={{ flex:1,padding:'8px',borderRadius:8,border:'1px solid rgba(255,255,255,0.1)',
                    background:'rgba(255,255,255,0.04)',color:slide===0?'var(--text-tertiary)':'var(--text-secondary)',
                    fontSize:'1rem',cursor:slide===0?'not-allowed':'pointer' }}>‹</button>
                <button onClick={goNext} disabled={slide===SLIDES.length-1}
                  style={{ flex:1,padding:'8px',borderRadius:8,border:'1px solid rgba(255,255,255,0.1)',
                    background:'rgba(255,255,255,0.04)',color:slide===SLIDES.length-1?'var(--text-tertiary)':'var(--text-secondary)',
                    fontSize:'1rem',cursor:slide===SLIDES.length-1?'not-allowed':'pointer' }}>›</button>
              </div>
            </div>

            {/* Slide */}
            <div style={{ position:'relative',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',
              background:'radial-gradient(ellipse at 60% 40%, rgba(125,211,252,0.03), transparent 60%)' }}>
              <div style={{ position:'absolute',inset:0,
                backgroundImage:'linear-gradient(rgba(255,255,255,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.015) 1px,transparent 1px)',
                backgroundSize:'50px 50px',pointerEvents:'none' }} />

              <AnimatePresence mode="wait">
                <motion.div key={slide}
                  initial={{ opacity:0, x: direction * 80 }}
                  animate={{ opacity:1, x:0 }}
                  exit={{ opacity:0, x: -direction * 80 }}
                  transition={{ duration:0.5, ease:[0.16,1,0.3,1] }}
                  style={{ width:'80%',maxWidth:680,position:'relative',zIndex:1 }}>

                  {/* Slide number */}
                  <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.2em',marginBottom:24,
                    fontFamily:'var(--font-mono)',display:'flex',alignItems:'center',gap:12 }}>
                    <span>{String(s.id).padStart(2,'0')} / {String(SLIDES.length).padStart(2,'0')}</span>
                    <div style={{ flex:1,height:1,background:'rgba(255,255,255,0.06)' }} />
                  </div>

                  <div style={{ display:'grid',gridTemplateColumns:'1fr auto',gap:40,alignItems:'start',marginBottom:40 }}>
                    <div>
                      <h2 style={{ fontFamily:'var(--font-serif)',fontSize:'clamp(2.5rem,5vw,4rem)',
                        lineHeight:1.1,fontWeight:400,letterSpacing:'-0.025em',
                        color:'var(--text-primary)',marginBottom:12 }}>{s.title}</h2>
                      <p style={{ fontSize:'1rem',color:s.accent,fontFamily:'var(--font-serif)',fontStyle:'italic' }}>{s.subtitle}</p>
                    </div>
                    <div style={{ textAlign:'center',padding:'24px 28px',borderRadius:16,
                      background:`${s.accent}08`,border:`1px solid ${s.accent}20`,flexShrink:0 }}>
                      <div style={{ fontFamily:'var(--font-serif)',fontSize:'2.5rem',color:s.accent }}>{s.stat.value}</div>
                      <div style={{ fontSize:'0.62rem',color:'var(--text-tertiary)',letterSpacing:'0.12em',marginTop:4 }}>{s.stat.label}</div>
                    </div>
                  </div>

                  <p style={{ fontSize:'1rem',color:'var(--text-secondary)',lineHeight:1.8,marginBottom:32,maxWidth:540 }}>{s.body}</p>

                  <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}>
                    {s.tags.map((t,i) => (
                      <span key={i} style={{ padding:'5px 14px',borderRadius:100,
                        background:`${s.accent}08`,border:`1px solid ${s.accent}25`,
                        fontSize:'0.72rem',color:s.accent,letterSpacing:'0.06em' }}>{t}</span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Slide dots */}
              <div style={{ position:'absolute',bottom:32,left:'50%',transform:'translateX(-50%)',
                display:'flex',gap:8 }}>
                {SLIDES.map((_,i) => (
                  <div key={i} onClick={() => { setDirection(i>slide?1:-1); setSlide(i); }}
                    style={{ width:i===slide?24:6,height:6,borderRadius:100,
                      background:i===slide?s.accent:'rgba(255,255,255,0.15)',
                      cursor:'pointer',transition:'all 0.3s ease' }} />
                ))}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div initial={{ opacity:0,y:-20 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:-20 }}
                style={{ position:'fixed',top:70,left:'50%',transform:'translateX(-50%)',
                  padding:'8px 24px',borderRadius:100,
                  background:'rgba(96,165,250,0.12)',border:'1px solid rgba(96,165,250,0.3)',
                  color:'var(--blue)',fontSize:'0.72rem',letterSpacing:'0.2em',zIndex:1000,pointerEvents:'none' }}>
                {feedback}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
