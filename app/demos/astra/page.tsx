'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import DemoBoot from '../../components/DemoBoot';

const BOOT_LINES = [
  'INITIALIZING A.S.T.R.A MODULE v3.1.0',
  'LOADING MEDIAPIPE FACE MESH ENGINE...',
  'CALIBRATING IRIS LANDMARK DETECTOR (468 POINTS)...',
  'EYE ASPECT RATIO CLASSIFIER: READY',
  'BLINK DETECTION THRESHOLD: 0.21',
  'GAZE SMOOTHING FILTER: ACTIVE',
  'SYSTEM READY — LOOK AT THE PANEL',
];

interface ControlButton { id: number; label: string; icon: string; x: number; y: number; color: string; action: string; }

const BUTTONS: ControlButton[] = [
  { id:1, label:'LAUNCH',    icon:'🚀', x:20,  y:20,  color:'var(--cyan)',    action:'LAUNCH SEQUENCE INITIATED' },
  { id:2, label:'SCAN',      icon:'🔬', x:200, y:20,  color:'var(--lavender)',action:'ENVIRONMENT SCAN COMPLETE' },
  { id:3, label:'CONNECT',   icon:'📡', x:380, y:20,  color:'var(--blue)',    action:'NEURAL LINK ESTABLISHED' },
  { id:4, label:'ANALYZE',   icon:'📊', x:20,  y:160, color:'#86efac',       action:'SYSTEM ANALYSIS RUNNING' },
  { id:5, label:'SECURE',    icon:'🔒', x:200, y:160, color:'var(--cyan)',    action:'PERIMETER SECURED' },
  { id:6, label:'TRANSMIT',  icon:'✈️', x:380, y:160, color:'var(--lavender)',action:'DATA STREAM ACTIVE' },
  { id:7, label:'CALIBRATE', icon:'⚙️', x:20,  y:300, color:'var(--blue)',    action:'CALIBRATION COMPLETE' },
  { id:8, label:'OVERRIDE',  icon:'⚡', x:200, y:300, color:'#fb923c',        action:'OVERRIDE ACTIVE — CAUTION' },
  { id:9, label:'DISENGAGE', icon:'🛑', x:380, y:300, color:'#f87171',        action:'SYSTEM DISENGAGED' },
];

// Simple gaze estimator from face landmarks
function estimateGaze(lm: any[], canvasW: number, canvasH: number, outputW: number, outputH: number) {
  if (!lm) return null;
  // Use nose tip (1) as proxy for face center / gaze direction
  const nose = lm[1];
  const leftEye = lm[33];
  const rightEye = lm[263];
  const eyeCenterX = (leftEye.x + rightEye.x) / 2;
  const eyeCenterY = (leftEye.y + rightEye.y) / 2;
  // Map to output space (mirrored)
  const gx = (1 - eyeCenterX) * outputW;
  const gy = eyeCenterY * outputH;
  return { x: gx, y: gy };
}

function getEAR(lm: any[]) {
  // Eye aspect ratio using landmarks 159,145 (left eye vertical) and 33,133 (left eye horizontal)
  const vert = Math.abs(lm[159].y - lm[145].y);
  const horiz = Math.abs(lm[133].x - lm[33].x);
  return horiz > 0 ? vert / horiz : 1;
}

export default function AstraDemo() {
  const [booted, setBooted] = useState(false);
  const [gaze, setGaze] = useState({ x: 300, y: 220 });
  const [hoveredBtn, setHoveredBtn] = useState<number | null>(null);
  const [activatedBtns, setActivatedBtns] = useState<Set<number>>(new Set());
  const [log, setLog] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [fps, setFps] = useState(0);
  const [blinkCount, setBlinkCount] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const faceMeshRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const lastBlinkState = useRef(false);
  const dwellTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dwellBtn = useRef<number | null>(null);
  const frameCount = useRef(0);
  const lastFpsTime = useRef(Date.now());
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const smoothGaze = useRef({ x: 300, y: 220 });

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 2000);
  }, []);

  const activateButton = useCallback((btn: ControlButton) => {
    setActivatedBtns(a => new Set([...a, btn.id]));
    setLog(l => [`[${new Date().toLocaleTimeString()}] ${btn.action}`, ...l.slice(0,9)]);
    showFeedback(`${btn.label} — ACTIVATED`);
    setBlinkCount(c => c + 1);
  }, [showFeedback]);

  useEffect(() => {
    if (!booted) return;
    let running = true;

    (async () => {
      const { FaceMesh } = await import('@mediapipe/face_mesh');
      const { Camera } = await import('@mediapipe/camera_utils');

      const faceMesh = new FaceMesh({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}` });
      faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });

      faceMesh.onResults((results: any) => {
        if (!running) return;
        frameCount.current++;
        const now = Date.now();
        if (now - lastFpsTime.current > 1000) {
          setFps(frameCount.current);
          frameCount.current = 0;
          lastFpsTime.current = now;
        }

        if (!results.multiFaceLandmarks?.length) return;
        const lm = results.multiFaceLandmarks[0];

        const panel = panelRef.current;
        const W = panel?.clientWidth || 600;
        const H = panel?.clientHeight || 480;

        const rawGaze = estimateGaze(lm, 640, 480, W, H);
        if (!rawGaze) return;

        // Smooth gaze
        const alpha = 0.15;
        smoothGaze.current.x += (rawGaze.x - smoothGaze.current.x) * alpha;
        smoothGaze.current.y += (rawGaze.y - smoothGaze.current.y) * alpha;
        setGaze({ x: smoothGaze.current.x, y: smoothGaze.current.y });

        // Blink detection
        const ear = getEAR(lm);
        const isBlinking = ear < 0.18;
        if (isBlinking && !lastBlinkState.current) {
          if (hoveredBtn !== null) {
            const btn = BUTTONS.find(b => b.id === hoveredBtn);
            if (btn) activateButton(btn);
          }
        }
        lastBlinkState.current = isBlinking;

        // Hover detection
        const gx = smoothGaze.current.x;
        const gy = smoothGaze.current.y;
        let found: number | null = null;
        for (const btn of BUTTONS) {
          if (gx >= btn.x && gx <= btn.x+150 && gy >= btn.y && gy <= btn.y+120) {
            found = btn.id;
            break;
          }
        }
        setHoveredBtn(found);
      });

      faceMeshRef.current = faceMesh;
      const camera = new Camera(videoRef.current!, {
        onFrame: async () => { if (running) await faceMesh.send({ image: videoRef.current! }); },
        width: 640, height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
    })();

    return () => { running = false; cameraRef.current?.stop(); faceMeshRef.current?.close(); };
  }, [booted, activateButton]);

  return (
    <div style={{ width:'100vw',height:'100vh',background:'var(--bg-void)',overflow:'hidden',
      display:'flex',flexDirection:'column',fontFamily:'var(--font-sans)' }}>
      <DemoBoot moduleName="A.S.T.R.A" lines={BOOT_LINES} onComplete={() => setBooted(true)} />

      {booted && (
        <>
          <div style={{ padding:'14px 24px',borderBottom:'1px solid rgba(255,255,255,0.05)',
            display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0 }}>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.1rem',color:'var(--cyan)' }}>A.S.T.R.A</span>
              <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>EYE-CONTROLLED INTERFACE</span>
            </div>
            <div style={{ display:'flex',alignItems:'center',gap:16 }}>
              <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',fontFamily:'var(--font-mono)' }}>{fps} FPS · {blinkCount} BLINKS</span>
              <Link href="/projects/astra" style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',textDecoration:'none',
                padding:'6px 14px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>← Back</Link>
            </div>
          </div>

          <div style={{ flex:1,display:'grid',gridTemplateColumns:'200px 1fr 240px',overflow:'hidden' }}>
            {/* Camera */}
            <div style={{ borderRight:'1px solid rgba(255,255,255,0.05)',padding:16,display:'flex',flexDirection:'column',gap:12 }}>
              <div style={{ position:'relative',borderRadius:10,overflow:'hidden',border:'1px solid rgba(125,211,252,0.15)' }}>
                <video ref={videoRef} style={{ width:'100%',display:'block',transform:'scaleX(-1)' }} muted playsInline />
                <canvas ref={canvasRef} width={200} height={150}
                  style={{ position:'absolute',top:0,left:0,width:'100%',height:'100%',transform:'scaleX(-1)' }} />
                <div style={{ position:'absolute',bottom:0,left:0,right:0,background:'rgba(0,0,0,0.7)',
                  padding:'4px 8px',fontSize:'0.58rem',color:'var(--cyan)',letterSpacing:'0.1em',
                  display:'flex',justifyContent:'space-between' }}>
                  <span>EYE TRACK</span><span>{fps} FPS</span>
                </div>
              </div>
              <div style={{ padding:'12px',background:'rgba(0,0,0,0.3)',borderRadius:8,
                border:'1px solid rgba(255,255,255,0.05)',fontSize:'0.6rem',
                color:'var(--text-tertiary)',fontFamily:'var(--font-mono)',lineHeight:2 }}>
                <div style={{ color:'var(--cyan)',marginBottom:4 }}>GAZE DATA</div>
                <div>X: {Math.round(gaze.x)}px</div>
                <div>Y: {Math.round(gaze.y)}px</div>
                <div>BTN: {hoveredBtn ?? '—'}</div>
                <div style={{ marginTop:8,color:'#86efac' }}>BLINK → CLICK</div>
              </div>
            </div>

            {/* Control panel */}
            <div ref={panelRef} style={{ position:'relative',overflow:'hidden',
              background:'radial-gradient(ellipse at 50% 50%, rgba(125,211,252,0.03), transparent 70%)' }}>
              {/* Grid */}
              <div style={{ position:'absolute',inset:0,
                backgroundImage:'linear-gradient(rgba(125,211,252,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(125,211,252,0.03) 1px,transparent 1px)',
                backgroundSize:'40px 40px',pointerEvents:'none' }} />

              {/* Panel label */}
              <div style={{ position:'absolute',top:16,left:'50%',transform:'translateX(-50%)',
                fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.2em',
                textTransform:'uppercase',fontFamily:'var(--font-mono)' }}>
                NEURAL CONTROL ARRAY · LOOK TO TARGET · BLINK TO ACTIVATE
              </div>

              {/* Buttons */}
              {BUTTONS.map(btn => {
                const isHovered = hoveredBtn === btn.id;
                const isActive = activatedBtns.has(btn.id);
                return (
                  <motion.div key={btn.id}
                    style={{ position:'absolute',left:btn.x+60,top:btn.y+50,
                      width:150,height:120,borderRadius:16,cursor:'default',
                      background:isActive?`${btn.color}15`:isHovered?`${btn.color}10`:'rgba(255,255,255,0.02)',
                      border:`1px solid ${isHovered||isActive?btn.color+'55':btn.color+'18'}`,
                      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:10,
                      boxShadow:isHovered?`0 0 30px ${btn.color}25,inset 0 0 20px ${btn.color}08`:'none',
                      transition:'all 0.2s ease' }}>
                    {isHovered && (
                      <motion.div
                        style={{ position:'absolute',inset:0,borderRadius:16,
                          border:`1px solid ${btn.color}`,boxShadow:`0 0 20px ${btn.color}40` }}
                        animate={{ opacity:[0.6,1,0.6] }} transition={{ duration:1,repeat:Infinity }} />
                    )}
                    <span style={{ fontSize:'1.8rem' }}>{btn.icon}</span>
                    <span style={{ fontSize:'0.65rem',color:isHovered?btn.color:'var(--text-secondary)',
                      letterSpacing:'0.12em',textTransform:'uppercase',fontFamily:'var(--font-mono)' }}>
                      {btn.label}
                    </span>
                    {isHovered && (
                      <div style={{ position:'absolute',bottom:8,left:'50%',transform:'translateX(-50%)',
                        fontSize:'0.55rem',color:btn.color,letterSpacing:'0.15em',opacity:0.8 }}>
                        BLINK TO SELECT
                      </div>
                    )}
                    {isActive && (
                      <div style={{ position:'absolute',top:8,right:10,width:6,height:6,borderRadius:'50%',
                        background:'#86efac',animation:'pulse 1.5s ease infinite' }} />
                    )}
                  </motion.div>
                );
              })}

              {/* Gaze cursor */}
              <motion.div
                style={{ position:'absolute',left:gaze.x,top:gaze.y,
                  width:32,height:32,pointerEvents:'none',zIndex:100,
                  transform:'translate(-50%,-50%)' }}>
                <div style={{ width:32,height:32,borderRadius:'50%',
                  background:'rgba(125,211,252,0.08)',
                  border:'1px solid rgba(125,211,252,0.5)',
                  boxShadow:'0 0 16px rgba(125,211,252,0.3)' }} />
                <div style={{ position:'absolute',top:'50%',left:'50%',
                  transform:'translate(-50%,-50%)',width:4,height:4,
                  borderRadius:'50%',background:'var(--cyan)' }} />
                {/* Crosshairs */}
                {[[-12,0],[12,0],[0,-12],[0,12]].map(([dx,dy],i) => (
                  <div key={i} style={{ position:'absolute',left:'50%',top:'50%',
                    transform:`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`,
                    width:4,height:4,borderRadius:'50%',
                    background:'rgba(125,211,252,0.3)' }} />
                ))}
              </motion.div>
            </div>

            {/* Activity log */}
            <div style={{ borderLeft:'1px solid rgba(255,255,255,0.05)',padding:16,
              display:'flex',flexDirection:'column',overflow:'hidden' }}>
              <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em',
                marginBottom:12,textTransform:'uppercase',fontFamily:'var(--font-mono)' }}>Activity Log</div>
              <div style={{ flex:1,overflow:'auto',display:'flex',flexDirection:'column',gap:6 }}>
                {log.length === 0 && (
                  <div style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',fontFamily:'var(--font-mono)' }}>
                    Waiting for eye input...
                  </div>
                )}
                <AnimatePresence>
                  {log.map((entry, i) => (
                    <motion.div key={entry+i}
                      initial={{ opacity:0,x:20 }} animate={{ opacity:1,x:0 }}
                      style={{ padding:'8px 12px',borderRadius:8,
                        background:'rgba(125,211,252,0.04)',border:'1px solid rgba(125,211,252,0.1)',
                        fontSize:'0.62rem',color:'var(--text-secondary)',fontFamily:'var(--font-mono)',
                        lineHeight:1.5 }}>
                      {entry}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:20 }}
                style={{ position:'fixed',bottom:24,left:'50%',transform:'translateX(-50%)',
                  padding:'8px 24px',borderRadius:100,
                  background:'rgba(125,211,252,0.12)',border:'1px solid rgba(125,211,252,0.3)',
                  color:'var(--cyan)',fontSize:'0.72rem',letterSpacing:'0.2em',zIndex:1000,pointerEvents:'none' }}>
                {feedback}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
}
