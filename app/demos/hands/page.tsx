'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import DemoBoot from '../../components/DemoBoot';

const BOOT_LINES = [
  'INITIALIZING H.A.N.D.S MODULE v2.4.1',
  'LOADING MEDIAPIPE HANDS ENGINE...',
  'CALIBRATING LANDMARK DETECTION (21 POINTS)...',
  'BUILDING GESTURE CLASSIFIER...',
  'INITIALIZING VIRTUAL DESKTOP RENDERER...',
  'ATTACHING WEBCAM INPUT PIPELINE...',
  'SYSTEM READY — PRESENT YOUR HANDS',
];

interface Window { id: number; title: string; x: number; y: number; content: string; color: string; }

const INITIAL_WINDOWS: Window[] = [
  { id: 1, title: 'CORE TERMINAL', x: 60, y: 80, content: 'C.O.R.E Ecosystem v2.4\nAll systems nominal.\nGesture input: ACTIVE\n> _', color: 'var(--cyan)' },
  { id: 2, title: 'METRICS', x: 400, y: 120, content: 'FPS: 32\nHands: 1\nConfidence: 0.97\nGesture: OPEN', color: 'var(--lavender)' },
  { id: 3, title: 'FILE BROWSER', x: 160, y: 300, content: '/projects\n  ├ hands/\n  ├ safe/\n  ├ astra/\n  └ swipe/', color: 'var(--blue)' },
];

export default function HandsDemo() {
  const [booted, setBooted] = useState(false);
  const [camStarted, setCamStarted] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [gesture, setGesture] = useState('—');
  const [fps, setFps] = useState(0);
  const [windows, setWindows] = useState<Window[]>(INITIAL_WINDOWS);
  const [dragging, setDragging] = useState<number | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false });
  const [ripples, setRipples] = useState<{id:number;x:number;y:number}[]>([]);
  const [scrollOffset, setScrollOffset] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const lastPinchRef = useRef(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const lastFpsTime = useRef(Date.now());
  const frameCount = useRef(0);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollVelRef = useRef(0);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 1200);
  }, []);

  const addRipple = useCallback((x: number, y: number) => {
    const id = Date.now();
    setRipples(r => [...r, { id, x, y }]);
    setTimeout(() => setRipples(r => r.filter(rr => rr.id !== id)), 700);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const Hands = (await import('@mediapipe/hands')).Hands;
      const { Camera } = await import('@mediapipe/camera_utils');

      const hands = new Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });
      hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.5 });

      hands.onResults((results: any) => {
        // FPS
        frameCount.current++;
        const now = Date.now();
        if (now - lastFpsTime.current > 1000) {
          setFps(frameCount.current);
          frameCount.current = 0;
          lastFpsTime.current = now;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!results.multiHandLandmarks?.length) {
          setCursor(c => ({ ...c, visible: false }));
          setGesture('—');
          return;
        }

        const lm = results.multiHandLandmarks[0];
        const overlay = overlayRef.current;
        const W = overlay?.clientWidth || canvas.width;
        const H = overlay?.clientHeight || canvas.height;

        // Draw skeleton
        ctx.strokeStyle = 'rgba(125,211,252,0.5)';
        ctx.lineWidth = 1.5;
        const connections = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
        for (const [a,b] of connections) {
          ctx.beginPath();
          ctx.moveTo(lm[a].x*canvas.width, lm[a].y*canvas.height);
          ctx.lineTo(lm[b].x*canvas.width, lm[b].y*canvas.height);
          ctx.stroke();
        }
        for (const pt of lm) {
          ctx.beginPath();
          ctx.arc(pt.x*canvas.width, pt.y*canvas.height, 3, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(125,211,252,0.8)';
          ctx.fill();
        }

        // Virtual cursor from index tip (mirrored)
        const ix = (1 - lm[8].x) * W;
        const iy = lm[8].y * H;
        setCursor({ x: ix, y: iy, visible: true });

        // Pinch detection
        const thumbTip = lm[4], indexTip = lm[8];
        const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
        const isPinching = pinchDist < 0.06;

        if (isPinching && !lastPinchRef.current) {
          showFeedback('CLICK DETECTED');
          addRipple(ix, iy);
          // Check if clicking a window
          setWindows(ws => ws.map(w => {
            if (ix >= w.x && ix <= w.x+260 && iy >= w.y && iy <= w.y+40) {
              setDragging(w.id);
              dragOffsetRef.current = { x: ix - w.x, y: iy - w.y };
            }
            return w;
          }));
        }
        if (!isPinching) setDragging(null);
        lastPinchRef.current = isPinching;

        // Drag window
        if (dragging) {
          setWindows(ws => ws.map(w => w.id === dragging
            ? { ...w, x: ix - dragOffsetRef.current.x, y: iy - dragOffsetRef.current.y }
            : w
          ));
        }

        // Scroll: wrist Y velocity
        const wristY = lm[0].y;
        const midY = 0.5;
        const vel = (wristY - midY) * 8;
        scrollVelRef.current = vel;
        setScrollOffset(o => Math.max(0, Math.min(500, o + vel * 3)));

        // Gesture label
        const fingersTips = [4,8,12,16,20];
        const fingersBases = [3,6,10,14,18];
        let extended = 0;
        for (let i=1;i<5;i++) {
          if (lm[fingersTips[i]].y < lm[fingersBases[i]].y - 0.04) extended++;
        }
        setGesture(isPinching ? 'PINCH' : extended >= 4 ? 'OPEN' : extended === 0 ? 'FIST' : `${extended} FINGERS`);
      });

      handsRef.current = hands;
      const camera = new Camera(videoRef.current!, {
        onFrame: async () => { await hands.send({ image: videoRef.current! }); },
        width: 640, height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
      setCamStarted(true);
    } catch (e) {
      console.error(e);
    }
  }, [showFeedback, addRipple, dragging]);

  useEffect(() => {
    if (booted) startCamera();
    return () => { cameraRef.current?.stop(); handsRef.current?.close(); };
  }, [booted]);

  return (
    <div style={{ width:'100vw',height:'100vh',background:'var(--bg-void)',overflow:'hidden',position:'relative',fontFamily:'var(--font-mono)' }}>
      <DemoBoot moduleName="H.A.N.D.S" lines={BOOT_LINES} onComplete={() => setBooted(true)} />

      {booted && (
        <>
          {/* Webcam + landmark canvas (corner) */}
          <div style={{ position:'absolute',bottom:24,left:24,zIndex:100,borderRadius:12,overflow:'hidden',
            border:'1px solid rgba(125,211,252,0.2)',boxShadow:'0 0 30px rgba(125,211,252,0.08)' }}>
            <video ref={videoRef} style={{ width:220,height:165,objectFit:'cover',transform:'scaleX(-1)',display:'block' }} muted playsInline />
            <canvas ref={canvasRef} width={220} height={165}
              style={{ position:'absolute',top:0,left:0,width:220,height:165,transform:'scaleX(-1)' }} />
            <div style={{ position:'absolute',bottom:0,left:0,right:0,padding:'4px 8px',
              background:'rgba(0,0,0,0.6)',fontSize:'0.6rem',color:'var(--cyan)',letterSpacing:'0.12em',
              display:'flex',justifyContent:'space-between' }}>
              <span>GESTURE: {gesture}</span><span>{fps} FPS</span>
            </div>
          </div>

          {/* Virtual desktop area */}
          <div ref={overlayRef} style={{ position:'absolute',inset:0,overflow:'hidden' }}>
            {/* Grid background */}
            <div style={{ position:'absolute',inset:0,
              backgroundImage:'linear-gradient(rgba(125,211,252,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.03) 1px, transparent 1px)',
              backgroundSize:'60px 60px',
              maskImage:'radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)' }} />

            {/* Title bar */}
            <div style={{ position:'absolute',top:0,left:0,right:0,padding:'12px 24px',
              display:'flex',justifyContent:'space-between',alignItems:'center',
              borderBottom:'1px solid rgba(125,211,252,0.06)',background:'rgba(0,0,0,0.3)',backdropFilter:'blur(8px)' }}>
              <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                <span style={{ fontSize:'0.65rem',color:'var(--cyan)',letterSpacing:'0.2em' }}>C.O.R.E VIRTUAL DESKTOP</span>
                <span style={{ width:4,height:4,borderRadius:'50%',background:'var(--cyan)',animation:'pulse 1.5s ease infinite' }} />
              </div>
              <div style={{ display:'flex',alignItems:'center',gap:20 }}>
                <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)' }}>
                  {camStarted ? 'CAMERA ACTIVE' : 'INITIALIZING...'}
                </span>
                <Link href="/projects/hands" style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',
                  textDecoration:'none',padding:'4px 12px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>EXIT</Link>
              </div>
            </div>

            {/* Virtual windows */}
            {windows.map(w => (
              <motion.div key={w.id}
                style={{ position:'absolute',left:w.x,top:w.y,width:260,
                  background:'rgba(6,10,16,0.85)',backdropFilter:'blur(20px)',
                  border:`1px solid ${w.color}22`,borderRadius:12,overflow:'hidden',
                  boxShadow:`0 0 30px ${w.color}08`,zIndex:10,cursor:'default' }}
                initial={{ opacity:0,scale:0.9 }} animate={{ opacity:1,scale:1 }}>
                <div style={{ padding:'10px 16px',borderBottom:`1px solid ${w.color}20`,
                  display:'flex',alignItems:'center',gap:8,background:`${w.color}08` }}>
                  <span style={{ width:6,height:6,borderRadius:'50%',background:w.color }} />
                  <span style={{ fontSize:'0.62rem',color:w.color,letterSpacing:'0.15em' }}>{w.title}</span>
                </div>
                <pre style={{ padding:'16px',fontSize:'0.65rem',color:'var(--text-secondary)',
                  lineHeight:1.8,margin:0,whiteSpace:'pre-wrap',fontFamily:'var(--font-mono)' }}>
                  {w.content}
                </pre>
              </motion.div>
            ))}

            {/* Scrollable info panel */}
            <div style={{ position:'absolute',right:24,top:60,width:220,bottom:24,overflow:'hidden' }}>
              <div style={{ transform:`translateY(-${scrollOffset}px)`,transition:'transform 0.1s ease' }}>
                {['GESTURE GUIDE','OPEN HAND → MOVE CURSOR','PINCH → CLICK / DRAG','HAND DOWN → SCROLL DOWN','HAND UP → SCROLL UP'].map((t,i) => (
                  <div key={i} style={{ padding:'16px',marginBottom:8,
                    background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.05)',borderRadius:10 }}>
                    <div style={{ fontSize:i===0?'0.62rem':'0.72rem',
                      color:i===0?'var(--text-tertiary)':'var(--text-secondary)',letterSpacing:'0.08em',lineHeight:1.6 }}>{t}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Virtual cursor */}
            <AnimatePresence>
              {cursor.visible && (
                <motion.div
                  initial={{ scale:0 }} animate={{ scale:1 }} exit={{ scale:0 }}
                  style={{ position:'absolute',left:cursor.x,top:cursor.y,
                    width:20,height:20,zIndex:200,pointerEvents:'none',
                    transform:'translate(-50%,-50%)' }}>
                  <div style={{ width:20,height:20,borderRadius:'50%',
                    background:'rgba(125,211,252,0.15)',border:'1px solid rgba(125,211,252,0.6)',
                    boxShadow:'0 0 12px rgba(125,211,252,0.4)',
                    animation:lastPinchRef.current?'none':'cursorPulse 1.5s ease infinite' }} />
                  <div style={{ position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',
                    width:4,height:4,borderRadius:'50%',background:'var(--cyan)' }} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ripples */}
            {ripples.map(r => (
              <motion.div key={r.id}
                initial={{ scale:0,opacity:0.8 }} animate={{ scale:3,opacity:0 }}
                transition={{ duration:0.7,ease:'easeOut' }}
                style={{ position:'absolute',left:r.x,top:r.y,width:40,height:40,
                  borderRadius:'50%',border:'1px solid var(--cyan)',
                  transform:'translate(-50%,-50%)',pointerEvents:'none',zIndex:199 }} />
            ))}

            {/* Feedback toast */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity:0,y:-10 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:-10 }}
                  style={{ position:'absolute',top:60,left:'50%',transform:'translateX(-50%)',
                    padding:'8px 20px',borderRadius:100,
                    background:'rgba(125,211,252,0.12)',border:'1px solid rgba(125,211,252,0.3)',
                    color:'var(--cyan)',fontSize:'0.72rem',letterSpacing:'0.2em',
                    boxShadow:'0 0 20px rgba(125,211,252,0.15)',zIndex:300,pointerEvents:'none' }}>
                  {feedback}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes cursorPulse{0%,100%{box-shadow:0 0 12px rgba(125,211,252,0.4)}50%{box-shadow:0 0 24px rgba(125,211,252,0.8)}}
      `}</style>
    </div>
  );
}
