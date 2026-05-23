'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import DemoBoot from '../../components/DemoBoot';

const BOOT_LINES = [
  'INITIALIZING S.W.I.P.E MODULE v1.2.4',
  'LOADING MEDIAPIPE HANDS ENGINE...',
  'GESTURE TRAJECTORY ANALYZER: READY',
  'SPLIT-SCREEN TRANSFER INTERFACE: LOADING...',
  'ENCRYPTION ENGINE: AES-256 READY',
  'P2P LINK SIMULATOR: ONLINE',
  'SYSTEM READY — ENTER IP AND SELECT FILE',
];

type TransferPhase = 'idle'|'connecting'|'connected'|'transferring'|'complete';

interface Particle { id:number; x:number; y:number; progress:number; }

const DEMO_FILES = [
  { name:'neural_weights.pt', size:'847 MB', icon:'🧠' },
  { name:'gesture_model.h5', size:'124 MB', icon:'🤖' },
  { name:'core_dataset.zip', size:'2.3 GB', icon:'📦' },
  { name:'report_2025.pdf',  size:'4.2 MB', icon:'📄' },
];

const MESSAGES: Record<TransferPhase, string> = {
  idle:        '',
  connecting:  'ESTABLISHING CONNECTION...',
  connected:   'CONNECTION ESTABLISHED · ENCRYPTION ACTIVE',
  transferring:'ENCRYPTED TRANSFER ACTIVE',
  complete:    'TRANSFER COMPLETE ✓',
};

export default function SwipeDemo() {
  const [booted, setBooted] = useState(false);
  const [ip, setIp] = useState('192.168.1.42');
  const [selectedFile, setSelectedFile] = useState(0);
  const [phase, setPhase] = useState<TransferPhase>('idle');
  const [progress, setProgress] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [gesture, setGesture] = useState('—');
  const [feedback, setFeedback] = useState('');
  const [receiverGlow, setReceiverGlow] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef<any>(null);
  const handsRef = useRef<any>(null);
  const cooldown = useRef(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevWristX = useRef<number|null>(null);
  const prevWristTime = useRef(Date.now());

  const addLog = useCallback((msg: string) => {
    setLog(l => [`[${new Date().toLocaleTimeString('en',{hour12:false})}] ${msg}`, ...l.slice(0,14)]);
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 1800);
  }, []);

  const launchTransfer = useCallback(() => {
    if (phase !== 'idle' || !ip.trim()) return;
    showFeedback('SWIPE DETECTED — INITIATING TRANSFER');
    addLog(`SWIPE GESTURE DETECTED`);

    setPhase('connecting');
    addLog(`CONNECTING TO ${ip}...`);

    setTimeout(() => {
      setPhase('connected');
      addLog('HANDSHAKE COMPLETE');
      addLog('ENCRYPTION NEGOTIATED: AES-256-GCM');
    }, 1200);

    setTimeout(() => {
      setPhase('transferring');
      addLog(`SENDING: ${DEMO_FILES[selectedFile].name}`);
      // Spawn particles
      const newParticles: Particle[] = Array.from({length:18},(_,i)=>({ id:Date.now()+i, x:0, y:0.3+Math.random()*0.4, progress:0 }));
      setParticles(newParticles);

      // Animate progress
      let p = 0;
      const interval = setInterval(() => {
        p += 1.2 + Math.random() * 0.8;
        setProgress(Math.min(100, p));
        // Update particles
        setParticles(ps => ps.map(pt => ({ ...pt, progress: Math.min(1, pt.progress + 0.02 + Math.random()*0.01) })));
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setPhase('complete');
            setReceiverGlow(true);
            addLog('TRANSFER COMPLETE');
            addLog(`CHECKSUM VERIFIED: ${DEMO_FILES[selectedFile].name}`);
            setTimeout(() => setReceiverGlow(false), 3000);
          }, 400);
        }
      }, 60);
    }, 2400);
  }, [phase, ip, selectedFile, showFeedback, addLog]);

  const reset = () => {
    setPhase('idle');
    setProgress(0);
    setParticles([]);
    cooldown.current = false;
  };

  // Camera + hands
  useEffect(() => {
    if (!booted) return;
    let running = true;
    (async () => {
      const { Hands } = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');
      const hands = new Hands({ locateFile: (f:string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
      hands.setOptions({ maxNumHands:1, modelComplexity:0, minDetectionConfidence:0.6, minTrackingConfidence:0.5 });
      hands.onResults((results:any) => {
        if (!running) return;
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d')!;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        if (!results.multiHandLandmarks?.length) { prevWristX.current=null; setGesture('—'); return; }
        const lm = results.multiHandLandmarks[0];
        ctx.strokeStyle='rgba(196,181,253,0.45)'; ctx.lineWidth=1.5;
        [[0,5],[5,8],[0,9],[9,12],[0,13],[13,16],[0,17],[17,20]].forEach(([a,b])=>{
          ctx.beginPath(); ctx.moveTo(lm[a].x*canvas.width,lm[a].y*canvas.height);
          ctx.lineTo(lm[b].x*canvas.width,lm[b].y*canvas.height); ctx.stroke();
        });
        for(const pt of lm){ctx.beginPath();ctx.arc(pt.x*canvas.width,pt.y*canvas.height,2.5,0,Math.PI*2);ctx.fillStyle='rgba(196,181,253,0.7)';ctx.fill();}

        const wristX = 1 - lm[0].x;
        const now = Date.now();
        if (prevWristX.current !== null) {
          const dt = now - prevWristTime.current;
          const dx = wristX - prevWristX.current;
          const vel = dx / (dt / 1000);
          if (vel > 1.8 && dt < 250 && !cooldown.current && phase === 'idle') {
            cooldown.current = true;
            launchTransfer();
            setTimeout(() => { cooldown.current = false; }, 3000);
          }
          setGesture(Math.abs(vel) > 0.5 ? `SWIPE ${vel>0?'→':'←'} (${vel.toFixed(1)})` : 'HOLD STILL');
        }
        prevWristX.current = wristX;
        prevWristTime.current = now;
      });
      handsRef.current = hands;
      const camera = new Camera(videoRef.current!, {
        onFrame: async () => { if(running) await hands.send({ image: videoRef.current! }); },
        width: 640, height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
    })();
    return () => { running=false; cameraRef.current?.stop(); handsRef.current?.close(); };
  }, [booted, launchTransfer, phase]);

  const phaseColor = { idle:'var(--text-tertiary)', connecting:'var(--blue)', connected:'#86efac', transferring:'var(--cyan)', complete:'#86efac' }[phase];

  return (
    <div style={{ width:'100vw',height:'100vh',background:'var(--bg-void)',overflow:'hidden',
      display:'flex',flexDirection:'column',fontFamily:'var(--font-sans)' }}>
      <DemoBoot moduleName="S.W.I.P.E" lines={BOOT_LINES} onComplete={() => setBooted(true)} />

      {booted && (
        <>
          {/* Header */}
          <div style={{ padding:'14px 24px',borderBottom:'1px solid rgba(255,255,255,0.05)',
            display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0 }}>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.1rem',color:'var(--lavender)' }}>S.W.I.P.E</span>
              <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>GESTURE FILE TRANSFER</span>
            </div>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <span style={{ fontSize:'0.6rem',color:phaseColor,letterSpacing:'0.12em',fontFamily:'var(--font-mono)' }}>
                {MESSAGES[phase] || 'AWAITING GESTURE'}
              </span>
              <Link href="/projects/swipe" style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',textDecoration:'none',
                padding:'6px 14px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>← Back</Link>
            </div>
          </div>

          <div style={{ flex:1,display:'grid',gridTemplateColumns:'180px 1fr',overflow:'hidden' }}>
            {/* Camera sidebar */}
            <div style={{ borderRight:'1px solid rgba(255,255,255,0.05)',padding:16,
              display:'flex',flexDirection:'column',gap:12,overflow:'auto' }}>
              <div style={{ position:'relative',borderRadius:10,overflow:'hidden',
                border:'1px solid rgba(196,181,253,0.2)' }}>
                <video ref={videoRef} style={{ width:'100%',display:'block',transform:'scaleX(-1)' }} muted playsInline />
                <canvas ref={canvasRef} width={180} height={135}
                  style={{ position:'absolute',top:0,left:0,width:'100%',height:'100%',transform:'scaleX(-1)' }} />
              </div>
              <div style={{ padding:'10px',background:'rgba(0,0,0,0.3)',borderRadius:8,
                border:'1px solid rgba(255,255,255,0.05)',fontSize:'0.58rem',
                color:'var(--text-tertiary)',fontFamily:'var(--font-mono)',lineHeight:1.9 }}>
                <div style={{ color:'var(--lavender)',marginBottom:4 }}>GESTURE</div>
                <div>{gesture}</div>
                <div style={{ marginTop:6,color:'var(--text-tertiary)' }}>SWIPE RIGHT →<br/>TO SEND FILE</div>
              </div>
              {phase === 'complete' && (
                <button onClick={reset}
                  style={{ padding:'8px',borderRadius:8,border:'1px solid rgba(255,255,255,0.1)',
                    background:'rgba(255,255,255,0.04)',color:'var(--text-secondary)',
                    fontSize:'0.65rem',letterSpacing:'0.1em',cursor:'pointer' }}>
                  RESET
                </button>
              )}
            </div>

            {/* Main transfer UI */}
            <div style={{ display:'grid',gridTemplateColumns:'1fr 80px 1fr',overflow:'hidden',position:'relative' }}>

              {/* SENDER */}
              <div style={{ padding:'32px 28px',borderRight:'1px solid rgba(255,255,255,0.05)',
                display:'flex',flexDirection:'column',gap:20,overflow:'auto' }}>
                <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.2em',textTransform:'uppercase',fontFamily:'var(--font-mono)' }}>
                  SENDER MACHINE
                </div>

                {/* IP input */}
                <div>
                  <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',marginBottom:6,letterSpacing:'0.1em',fontFamily:'var(--font-mono)' }}>TARGET IP ADDRESS</div>
                  <input value={ip} onChange={e=>setIp(e.target.value)} disabled={phase!=='idle'}
                    style={{ width:'100%',padding:'10px 14px',borderRadius:10,
                      background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.1)',
                      color:'var(--text-primary)',fontSize:'0.82rem',fontFamily:'var(--font-mono)',
                      outline:'none',letterSpacing:'0.05em' }} />
                </div>

                {/* File selector */}
                <div>
                  <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',marginBottom:8,letterSpacing:'0.1em',fontFamily:'var(--font-mono)' }}>SELECT FILE</div>
                  <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
                    {DEMO_FILES.map((f,i) => (
                      <div key={i} onClick={() => phase==='idle' && setSelectedFile(i)}
                        style={{ padding:'10px 14px',borderRadius:10,cursor:phase==='idle'?'pointer':'default',
                          background:selectedFile===i?'rgba(196,181,253,0.08)':'rgba(255,255,255,0.02)',
                          border:`1px solid ${selectedFile===i?'rgba(196,181,253,0.3)':'rgba(255,255,255,0.06)'}`,
                          display:'flex',alignItems:'center',gap:10,
                          transition:'all 0.2s ease' }}>
                        <span style={{ fontSize:'1.2rem' }}>{f.icon}</span>
                        <div style={{ flex:1,minWidth:0 }}>
                          <div style={{ fontSize:'0.72rem',color:'var(--text-secondary)',
                            overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{f.name}</div>
                          <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)' }}>{f.size}</div>
                        </div>
                        {selectedFile===i && <div style={{ width:6,height:6,borderRadius:'50%',background:'var(--lavender)',flexShrink:0 }} />}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Manual trigger */}
                <motion.button
                  onClick={launchTransfer}
                  disabled={phase!=='idle'}
                  whileHover={phase==='idle'?{scale:1.02}:{}}
                  whileTap={phase==='idle'?{scale:0.98}:{}}
                  style={{ padding:'12px',borderRadius:12,border:'1px solid rgba(196,181,253,0.25)',
                    background:phase==='idle'?'rgba(196,181,253,0.08)':'rgba(255,255,255,0.02)',
                    color:phase==='idle'?'var(--lavender)':'var(--text-tertiary)',
                    fontSize:'0.72rem',letterSpacing:'0.15em',cursor:phase==='idle'?'pointer':'not-allowed',
                    transition:'all 0.3s ease' }}>
                  {phase==='idle'?'SWIPE RIGHT OR CLICK TO SEND':phase==='complete'?'SENT':'SENDING...'}
                </motion.button>
              </div>

              {/* CENTER CHANNEL — particles */}
              <div style={{ position:'relative',overflow:'hidden',
                display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:8 }}>
                {/* Connection line */}
                <div style={{ position:'absolute',top:'50%',left:0,right:0,height:1,
                  background:phase==='idle'?'rgba(255,255,255,0.04)':'rgba(196,181,253,0.2)',
                  transition:'background 0.5s ease' }} />

                {/* Animated particles */}
                {particles.map(pt => (
                  <motion.div key={pt.id}
                    style={{ position:'absolute',
                      left:`${pt.progress * 100}%`,
                      top:`${pt.y * 100}%`,
                      width:4,height:4,borderRadius:'50%',
                      background:'var(--lavender)',
                      boxShadow:'0 0 8px var(--lavender)',
                      transform:'translate(-50%,-50%)',
                      pointerEvents:'none' }} />
                ))}

                {/* Direction arrow */}
                {phase !== 'idle' && (
                  <motion.div
                    animate={{ x:[0,4,0] }} transition={{ duration:0.6,repeat:Infinity }}
                    style={{ fontSize:'0.9rem',color:'var(--lavender)',position:'relative',zIndex:1 }}>→</motion.div>
                )}
              </div>

              {/* RECEIVER */}
              <div style={{ padding:'32px 28px',borderLeft:'1px solid rgba(255,255,255,0.05)',
                display:'flex',flexDirection:'column',gap:20,overflow:'auto',
                background:receiverGlow?'rgba(134,239,172,0.03)':'transparent',
                transition:'background 1s ease' }}>
                <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.2em',textTransform:'uppercase',fontFamily:'var(--font-mono)' }}>
                  RECEIVER MACHINE
                </div>

                {/* Machine ID */}
                <div style={{ padding:'16px 18px',borderRadius:12,
                  background:receiverGlow?'rgba(134,239,172,0.06)':'rgba(255,255,255,0.02)',
                  border:`1px solid ${receiverGlow?'rgba(134,239,172,0.3)':'rgba(255,255,255,0.06)'}`,
                  transition:'all 0.8s ease' }}>
                  <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.1em',marginBottom:8,fontFamily:'var(--font-mono)' }}>MACHINE INFO</div>
                  <div style={{ fontSize:'0.75rem',color:'var(--text-secondary)',fontFamily:'var(--font-mono)',lineHeight:1.8 }}>
                    <div>IP: {ip||'—'}</div>
                    <div>OS: Linux 6.5</div>
                    <div>STATUS: {phase==='idle'?'LISTENING':phase==='complete'?'RECEIVED':'RECEIVING'}</div>
                  </div>
                </div>

                {/* Received file */}
                <AnimatePresence>
                  {phase==='complete' && (
                    <motion.div initial={{ opacity:0,scale:0.9 }} animate={{ opacity:1,scale:1 }}
                      style={{ padding:'20px',borderRadius:12,
                        background:'rgba(134,239,172,0.06)',border:'1px solid rgba(134,239,172,0.25)' }}>
                      <div style={{ fontSize:'0.6rem',color:'#86efac',letterSpacing:'0.15em',marginBottom:10,fontFamily:'var(--font-mono)' }}>
                        FILE RECEIVED
                      </div>
                      <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                        <span style={{ fontSize:'1.5rem' }}>{DEMO_FILES[selectedFile].icon}</span>
                        <div>
                          <div style={{ fontSize:'0.75rem',color:'var(--text-primary)' }}>{DEMO_FILES[selectedFile].name}</div>
                          <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)' }}>{DEMO_FILES[selectedFile].size}</div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Progress */}
                {(phase==='transferring'||phase==='connected') && (
                  <div>
                    <div style={{ display:'flex',justifyContent:'space-between',
                      fontSize:'0.6rem',color:'var(--text-tertiary)',marginBottom:6,fontFamily:'var(--font-mono)' }}>
                      <span>TRANSFER</span><span>{Math.round(progress)}%</span>
                    </div>
                    <div style={{ height:4,background:'rgba(255,255,255,0.06)',borderRadius:2,overflow:'hidden' }}>
                      <motion.div
                        style={{ height:'100%',background:'linear-gradient(90deg,var(--lavender),var(--cyan))',
                          borderRadius:2,width:`${progress}%`,transition:'width 0.1s ease' }} />
                    </div>
                  </div>
                )}

                {/* Activity log */}
                <div style={{ flex:1,overflow:'auto' }}>
                  <div style={{ fontSize:'0.58rem',color:'var(--text-tertiary)',letterSpacing:'0.1em',marginBottom:8,fontFamily:'var(--font-mono)' }}>
                    SYSTEM LOG
                  </div>
                  <div style={{ display:'flex',flexDirection:'column',gap:4 }}>
                    {log.map((l,i) => (
                      <div key={i} style={{ fontSize:'0.58rem',color:i===0?'var(--text-secondary)':'var(--text-tertiary)',
                        fontFamily:'var(--font-mono)',lineHeight:1.5 }}>{l}</div>
                    ))}
                    {log.length===0 && <div style={{ fontSize:'0.58rem',color:'var(--text-tertiary)',fontFamily:'var(--font-mono)' }}>Waiting...</div>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:20 }}
                style={{ position:'fixed',bottom:24,left:'50%',transform:'translateX(-50%)',
                  padding:'8px 24px',borderRadius:100,
                  background:'rgba(196,181,253,0.12)',border:'1px solid rgba(196,181,253,0.3)',
                  color:'var(--lavender)',fontSize:'0.72rem',letterSpacing:'0.2em',zIndex:1000,pointerEvents:'none' }}>
                {feedback}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
