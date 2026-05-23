'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import DemoBoot from '../../components/DemoBoot';

const BOOT_LINES = [
  'INITIALIZING S.A.F.E MODULE v1.8.3',
  'LOADING MEDIAPIPE HANDS ENGINE...',
  'LOADING MEDIAPIPE FACE MESH ENGINE...',
  'STERILE ENVIRONMENT PROTOCOL: ACTIVE',
  'ZERO-CONTACT MODE: ENABLED',
  'MEDICAL DOCUMENT VIEWER: READY',
  'SYSTEM READY — TOUCHLESS NAVIGATION ACTIVE',
];

const SCAN_SECTIONS = [
  { id: 1, label: 'CHEST X-RAY', sub: 'Patient: [REDACTED]  Date: 2025-03-14', status: 'CLEAR', color: '#86efac' },
  { id: 2, label: 'BLOOD PANEL', sub: 'CBC · Metabolic · Lipid Screen', status: 'REVIEW', color: 'var(--cyan)' },
  { id: 3, label: 'MRI BRAIN', sub: 'Axial T1 · T2 · FLAIR sequences', status: 'URGENT', color: 'var(--lavender)' },
  { id: 4, label: 'ECG TRACE', sub: '12-Lead · Resting · Sinus Rhythm', status: 'CLEAR', color: '#86efac' },
  { id: 5, label: 'CT ABDOMEN', sub: 'Contrast Enhanced · 5mm slices', status: 'REVIEW', color: 'var(--cyan)' },
];

export default function SafeDemo() {
  const [booted, setBooted] = useState(false);
  const [mode, setMode] = useState<'hand'|'head'>('hand');
  const [camStarted, setCamStarted] = useState(false);
  const [scrollX, setScrollX] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [gesture, setGesture] = useState('—');
  const [feedback, setFeedback] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handsRef = useRef<any>(null);
  const faceMeshRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevHandX = useRef<number | null>(null);
  const prevFaceX = useRef<number | null>(null);
  const prevFaceZ = useRef<number | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 1500);
  }, []);

  const stopCamera = useCallback(() => {
    cameraRef.current?.stop();
    handsRef.current?.close();
    faceMeshRef.current?.close();
    handsRef.current = null;
    faceMeshRef.current = null;
    cameraRef.current = null;
  }, []);

  const startHandMode = useCallback(async () => {
    stopCamera();
    const { Hands } = await import('@mediapipe/hands');
    const { Camera } = await import('@mediapipe/camera_utils');

    const hands = new Hands({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
    hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
    hands.onResults((results: any) => {
      const canvas = canvasRef.current; if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!results.multiHandLandmarks?.length) { prevHandX.current = null; setGesture('—'); return; }

      const lm = results.multiHandLandmarks[0];
      // Draw quick skeleton
      ctx.strokeStyle = 'rgba(196,181,253,0.4)'; ctx.lineWidth = 1.5;
      [[0,1],[1,2],[2,3],[3,4],[0,5],[5,8],[5,9],[9,12],[9,13],[13,16],[13,17],[17,20]].forEach(([a,b]) => {
        ctx.beginPath(); ctx.moveTo(lm[a].x*canvas.width,lm[a].y*canvas.height);
        ctx.lineTo(lm[b].x*canvas.width,lm[b].y*canvas.height); ctx.stroke();
      });
      for (const pt of lm) { ctx.beginPath(); ctx.arc(pt.x*canvas.width,pt.y*canvas.height,3,0,Math.PI*2); ctx.fillStyle='rgba(196,181,253,0.7)'; ctx.fill(); }

      const wristX = 1 - lm[0].x;
      const thumbIdx = Math.hypot(lm[4].x-lm[8].x, lm[4].y-lm[8].y);

      // Scroll: wrist X delta
      if (prevHandX.current !== null) {
        const dx = (wristX - prevHandX.current) * 1800;
        setScrollX(s => Math.max(0, Math.min((SCAN_SECTIONS.length - 1) * 280, s - dx)));
      }
      prevHandX.current = wristX;

      // Zoom: pinch distance
      const newZoom = 0.7 + thumbIdx * 6;
      setZoom(Math.max(0.7, Math.min(2.2, newZoom)));
      setGesture(thumbIdx < 0.05 ? 'PINCH (ZOOM IN)' : thumbIdx > 0.15 ? 'OPEN (ZOOM OUT)' : 'SCROLL MODE');
    });
    handsRef.current = hands;
    const camera = new Camera(videoRef.current!, {
      onFrame: async () => { await hands.send({ image: videoRef.current! }); },
      width: 640, height: 480,
    });
    await camera.start();
    cameraRef.current = camera;
    setCamStarted(true);
    showFeedback('HAND MODE ACTIVE');
  }, [stopCamera, showFeedback]);

  const startHeadMode = useCallback(async () => {
    stopCamera();
    const { FaceMesh } = await import('@mediapipe/face_mesh');
    const { Camera } = await import('@mediapipe/camera_utils');

    const faceMesh = new FaceMesh({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}` });
    faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    faceMesh.onResults((results: any) => {
      const canvas = canvasRef.current; if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!results.multiFaceLandmarks?.length) { prevFaceX.current = null; setGesture('—'); return; }

      const lm = results.multiFaceLandmarks[0];
      // Draw nose bridge
      ctx.strokeStyle = 'rgba(125,211,252,0.5)'; ctx.lineWidth = 1.5;
      [[168,6],[6,197],[197,195],[195,5]].forEach(([a,b]) => {
        ctx.beginPath(); ctx.moveTo(lm[a].x*canvas.width,lm[a].y*canvas.height);
        ctx.lineTo(lm[b].x*canvas.width,lm[b].y*canvas.height); ctx.stroke();
      });

      const noseX = 1 - lm[1].x;
      const noseZ = lm[1].z;

      if (prevFaceX.current !== null) {
        const dx = (noseX - prevFaceX.current) * 2000;
        setScrollX(s => Math.max(0, Math.min((SCAN_SECTIONS.length - 1) * 280, s - dx)));
      }
      prevFaceX.current = noseX;

      if (prevFaceZ.current !== null) {
        const dz = (noseZ - prevFaceZ.current) * 20;
        setZoom(z => Math.max(0.7, Math.min(2.2, z - dz)));
      }
      prevFaceZ.current = noseZ;

      const turn = (noseX - 0.5);
      setGesture(Math.abs(turn) > 0.06 ? (turn > 0 ? 'TURN LEFT → SCROLL' : 'TURN RIGHT → SCROLL') : 'CENTER');
    });
    faceMeshRef.current = faceMesh;
    const camera = new Camera(videoRef.current!, {
      onFrame: async () => { await faceMesh.send({ image: videoRef.current! }); },
      width: 640, height: 480,
    });
    await camera.start();
    cameraRef.current = camera;
    setCamStarted(true);
    showFeedback('HEAD MODE ACTIVE');
  }, [stopCamera, showFeedback]);

  useEffect(() => {
    if (!booted) return;
    if (mode === 'hand') startHandMode();
    else startHeadMode();
    return stopCamera;
  }, [booted, mode]);

  const switchMode = (m: 'hand'|'head') => {
    setMode(m);
    setCamStarted(false);
    setScrollX(0);
    setZoom(1);
  };

  return (
    <div style={{ width:'100vw',height:'100vh',background:'var(--bg-void)',overflow:'hidden',
      display:'flex',flexDirection:'column',fontFamily:'var(--font-sans)' }}>
      <DemoBoot moduleName="S.A.F.E" lines={BOOT_LINES} onComplete={() => setBooted(true)} />
      {booted && (
        <>
          {/* Header */}
          <div style={{ padding:'14px 24px',borderBottom:'1px solid rgba(255,255,255,0.05)',
            display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0 }}>
            <div style={{ display:'flex',alignItems:'center',gap:16 }}>
              <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.1rem',color:'var(--lavender)' }}>S.A.F.E</span>
              <span style={{ width:1,height:16,background:'rgba(255,255,255,0.1)' }} />
              <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>STERILE DOCUMENT VIEWER</span>
            </div>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              {/* Mode toggle */}
              <div style={{ display:'flex',gap:4,padding:4,background:'rgba(255,255,255,0.04)',borderRadius:100,
                border:'1px solid rgba(255,255,255,0.08)' }}>
                {(['hand','head'] as const).map(m => (
                  <button key={m} onClick={() => switchMode(m)}
                    style={{ padding:'6px 16px',borderRadius:100,border:'none',cursor:'pointer',
                      background:mode===m?'rgba(196,181,253,0.12)':'transparent',
                      color:mode===m?'var(--lavender)':'var(--text-tertiary)',
                      fontSize:'0.68rem',letterSpacing:'0.12em',textTransform:'uppercase',
                      transition:'all 0.2s ease' }}>
                    {m} MODE
                  </button>
                ))}
              </div>
              <Link href="/projects/safe" style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',textDecoration:'none',
                padding:'6px 14px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>← Back</Link>
            </div>
          </div>

          <div style={{ flex:1,display:'flex',overflow:'hidden' }}>
            {/* Camera feed */}
            <div style={{ width:200,borderRight:'1px solid rgba(255,255,255,0.05)',
              display:'flex',flexDirection:'column',padding:16,gap:12,flexShrink:0 }}>
              <div style={{ position:'relative',borderRadius:10,overflow:'hidden',
                border:'1px solid rgba(196,181,253,0.15)' }}>
                <video ref={videoRef} style={{ width:'100%',display:'block',transform:'scaleX(-1)' }} muted playsInline />
                <canvas ref={canvasRef} width={200} height={150}
                  style={{ position:'absolute',top:0,left:0,width:'100%',height:'100%',transform:'scaleX(-1)' }} />
              </div>
              <div style={{ padding:'10px 12px',background:'rgba(0,0,0,0.3)',borderRadius:8,
                border:'1px solid rgba(255,255,255,0.05)',fontSize:'0.6rem',color:'var(--text-tertiary)',
                fontFamily:'var(--font-mono)',lineHeight:1.8 }}>
                <div style={{ color:'var(--lavender)',marginBottom:4 }}>STATUS</div>
                <div>MODE: {mode.toUpperCase()}</div>
                <div>CAM: {camStarted?'ACTIVE':'INIT'}</div>
                <div>GESTURE: {gesture}</div>
                <div>ZOOM: {zoom.toFixed(2)}x</div>
              </div>
            </div>

            {/* Document viewer */}
            <div style={{ flex:1,display:'flex',flexDirection:'column',overflow:'hidden' }}>
              <div style={{ padding:'12px 24px',borderBottom:'1px solid rgba(255,255,255,0.04)',
                display:'flex',alignItems:'center',gap:8,fontSize:'0.62rem',color:'var(--text-tertiary)' }}>
                <span style={{ letterSpacing:'0.15em' }}>MEDICAL RECORDS</span>
                <span>/</span>
                <span>PATIENT SCAN ARCHIVE</span>
                <span style={{ marginLeft:'auto',color:'#86efac' }}>STERILE SESSION ACTIVE</span>
              </div>

              <div style={{ flex:1,overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',
                padding:'40px 0' }}>
                <div style={{ overflow:'hidden',width:'100%',height:'100%',display:'flex',alignItems:'center' }}>
                  <motion.div
                    style={{ display:'flex',gap:20,paddingLeft:40,
                      transform:`translateX(-${scrollX}px) scale(${zoom})`,
                      transformOrigin:'left center',
                      transition:'transform 0.08s ease' }}>
                    {SCAN_SECTIONS.map((s) => (
                      <div key={s.id} style={{ width:260,flexShrink:0,
                        background:'rgba(255,255,255,0.02)',border:`1px solid ${s.color}22`,
                        borderRadius:16,overflow:'hidden',
                        boxShadow:`0 0 20px ${s.color}08` }}>
                        <div style={{ height:160,background:`linear-gradient(135deg, ${s.color}08, transparent)`,
                          display:'flex',alignItems:'center',justifyContent:'center',
                          borderBottom:`1px solid ${s.color}15`,position:'relative' }}>
                          {/* Fake scan grid */}
                          <div style={{ position:'absolute',inset:0,
                            backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)',
                            backgroundSize:'20px 20px' }} />
                          <div style={{ fontSize:'2.5rem',position:'relative',zIndex:1 }}>
                            {['🫁','🩸','🧠','❤️','🔬'][s.id-1]}
                          </div>
                        </div>
                        <div style={{ padding:'16px 20px' }}>
                          <div style={{ fontSize:'0.72rem',color:s.color,letterSpacing:'0.12em',marginBottom:4 }}>{s.label}</div>
                          <div style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',marginBottom:12 }}>{s.sub}</div>
                          <div style={{ display:'inline-flex',alignItems:'center',gap:6,padding:'3px 10px',borderRadius:100,
                            background:`${s.color}10`,border:`1px solid ${s.color}30`,
                            fontSize:'0.58rem',color:s.color,letterSpacing:'0.12em' }}>
                            <span style={{ width:4,height:4,borderRadius:'50%',background:s.color }} />
                            {s.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                </div>
              </div>

              {/* Instructions */}
              <div style={{ padding:'12px 24px',borderTop:'1px solid rgba(255,255,255,0.04)',
                display:'flex',gap:24,fontSize:'0.6rem',color:'var(--text-tertiary)',fontFamily:'var(--font-mono)' }}>
                {mode === 'hand' ? (
                  <>
                    <span>HAND LEFT/RIGHT → SCROLL</span>
                    <span>PINCH CLOSE → ZOOM IN</span>
                    <span>OPEN HAND → ZOOM OUT</span>
                  </>
                ) : (
                  <>
                    <span>HEAD LEFT/RIGHT → NAVIGATE</span>
                    <span>LEAN IN → ZOOM IN</span>
                    <span>LEAN BACK → ZOOM OUT</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Feedback */}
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
