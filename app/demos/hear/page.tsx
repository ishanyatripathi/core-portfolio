'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import DemoBoot from '../../components/DemoBoot';

const BOOT_LINES = [
  'INITIALIZING H.E.A.R MODULE v2.0.1',
  'LOADING MEDIAPIPE HANDS ENGINE...',
  'INITIALIZING WEB AUDIO CONTEXT...',
  'SYNTHESIZING AMBIENT AUDIO LOOP...',
  'WAVEFORM ANALYZER: READY',
  'GESTURE-TO-VOLUME MAPPER: ACTIVE',
  'SYSTEM READY — OPEN YOUR HAND',
];

export default function HearDemo() {
  const [booted, setBooted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [pinchDist, setPinchDist] = useState(0.12);
  const [gesture, setGesture] = useState('—');
  const [audioStarted, setAudioStarted] = useState(false);
  const [bars, setBars] = useState<number[]>(Array(32).fill(0));
  const [feedback, setFeedback] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef<any>(null);
  const handsRef = useRef<any>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number>(0);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastVolRef = useRef(0.5);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 1200);
  }, []);

  // Build synth audio
  const startAudio = useCallback(async () => {
    if (audioStarted) return;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    gainNodeRef.current = gain;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyserRef.current = analyser;

    // Build ambient synth: layered oscillators + reverb
    const makeOsc = (freq: number, type: OscillatorType, gainVal: number, detune = 0) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;
      oscGain.gain.value = gainVal;
      osc.connect(oscGain);
      oscGain.connect(gain);
      osc.start();
      return osc;
    };

    makeOsc(55, 'sine', 0.3);
    makeOsc(110, 'sine', 0.2, 5);
    makeOsc(165, 'triangle', 0.15, -3);
    makeOsc(220, 'sine', 0.1, 8);
    makeOsc(440, 'triangle', 0.05);

    // LFO for tremolo
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.3;
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    gain.connect(analyser);
    analyser.connect(ctx.destination);

    setAudioStarted(true);
    showFeedback('AUDIO ENGINE INITIALIZED');

    // Start waveform animation
    const tick = () => {
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      setBars(Array.from(data).slice(0, 32).map(v => v / 255));
      animFrameRef.current = requestAnimationFrame(tick);
    };
    tick();
  }, [audioStarted, showFeedback]);

  // Start camera + hands
  useEffect(() => {
    if (!booted) return;
    let running = true;

    (async () => {
      const { Hands } = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');

      const hands = new Hands({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
      hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.65, minTrackingConfidence: 0.5 });

      hands.onResults((results: any) => {
        if (!running) return;
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d')!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!results.multiHandLandmarks?.length) { setGesture('—'); return; }
        const lm = results.multiHandLandmarks[0];

        // Draw skeleton
        ctx.strokeStyle = 'rgba(134,239,172,0.4)'; ctx.lineWidth = 1.5;
        [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
         [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]].forEach(([a,b]) => {
          ctx.beginPath();
          ctx.moveTo(lm[a].x*canvas.width, lm[a].y*canvas.height);
          ctx.lineTo(lm[b].x*canvas.width, lm[b].y*canvas.height);
          ctx.stroke();
        });

        // Highlight thumb and index
        [4, 8].forEach(i => {
          ctx.beginPath();
          ctx.arc(lm[i].x*canvas.width, lm[i].y*canvas.height, 6, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(134,239,172,0.9)';
          ctx.fill();
        });
        for (const pt of lm) {
          ctx.beginPath();
          ctx.arc(pt.x*canvas.width, pt.y*canvas.height, 2.5, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(134,239,172,0.6)';
          ctx.fill();
        }

        // Pinch distance → volume
        const dist = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
        const normalised = Math.min(1, Math.max(0, (dist - 0.02) / 0.2));
        setPinchDist(dist);

        // Smooth volume
        const newVol = normalised;
        lastVolRef.current += (newVol - lastVolRef.current) * 0.12;
        setVolume(lastVolRef.current);

        if (gainNodeRef.current) {
          gainNodeRef.current.gain.setTargetAtTime(lastVolRef.current * 0.8, audioCtxRef.current!.currentTime, 0.05);
        }

        const pct = Math.round(lastVolRef.current * 100);
        setGesture(dist < 0.05 ? 'MUTE (PINCH)' : dist > 0.18 ? 'MAX VOLUME' : `${pct}%`);
      });

      handsRef.current = hands;
      const camera = new Camera(videoRef.current!, {
        onFrame: async () => { if (running) await hands.send({ image: videoRef.current! }); },
        width: 640, height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
    })();

    return () => {
      running = false;
      cameraRef.current?.stop();
      handsRef.current?.close();
      cancelAnimationFrame(animFrameRef.current);
      audioCtxRef.current?.close();
    };
  }, [booted]);

  const volPct = Math.round(volume * 100);
  const accent = '#86efac';

  return (
    <div style={{ width:'100vw',height:'100vh',background:'var(--bg-void)',overflow:'hidden',
      display:'flex',flexDirection:'column',fontFamily:'var(--font-sans)',color:'var(--text-primary)' }}>
      <DemoBoot moduleName="H.E.A.R" lines={BOOT_LINES} onComplete={() => setBooted(true)} />

      {booted && (
        <>
          {/* Header */}
          <div style={{ padding:'14px 24px',borderBottom:'1px solid rgba(255,255,255,0.05)',
            display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,zIndex:10 }}>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <span style={{ fontFamily:'var(--font-serif)',fontSize:'1.1rem',color:accent }}>H.E.A.R</span>
              <span style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em' }}>HAND ENABLED AUDIO REGULATOR</span>
            </div>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              {!audioStarted && (
                <motion.button onClick={startAudio} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
                  style={{ padding:'7px 20px',borderRadius:100,border:`1px solid ${accent}44`,
                    background:`${accent}10`,color:accent,fontSize:'0.72rem',
                    letterSpacing:'0.12em',cursor:'pointer' }}>
                  ▶ START AUDIO
                </motion.button>
              )}
              <Link href="/projects/hear" style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',textDecoration:'none',
                padding:'6px 14px',border:'1px solid rgba(255,255,255,0.08)',borderRadius:100 }}>← Back</Link>
            </div>
          </div>

          <div style={{ flex:1,display:'grid',gridTemplateColumns:'200px 1fr 280px',overflow:'hidden' }}>
            {/* Camera sidebar */}
            <div style={{ borderRight:'1px solid rgba(255,255,255,0.05)',padding:16,
              display:'flex',flexDirection:'column',gap:12,overflow:'hidden' }}>
              <div style={{ position:'relative',borderRadius:10,overflow:'hidden',
                border:`1px solid ${accent}25` }}>
                <video ref={videoRef} style={{ width:'100%',display:'block',transform:'scaleX(-1)' }} muted playsInline />
                <canvas ref={canvasRef} width={200} height={150}
                  style={{ position:'absolute',top:0,left:0,width:'100%',height:'100%',transform:'scaleX(-1)' }} />
              </div>

              <div style={{ padding:'12px',background:'rgba(0,0,0,0.3)',borderRadius:8,
                border:'1px solid rgba(255,255,255,0.05)',fontSize:'0.6rem',
                color:'var(--text-tertiary)',fontFamily:'var(--font-mono)',lineHeight:1.9 }}>
                <div style={{ color:accent,marginBottom:4 }}>GESTURE DATA</div>
                <div>DIST: {pinchDist.toFixed(3)}</div>
                <div>VOL: {volPct}%</div>
                <div>STATE: {gesture}</div>
              </div>

              <div style={{ padding:'12px',background:'rgba(0,0,0,0.3)',borderRadius:8,
                border:'1px solid rgba(255,255,255,0.05)',fontSize:'0.6rem',
                color:'var(--text-tertiary)',fontFamily:'var(--font-mono)',lineHeight:1.8 }}>
                <div style={{ color:accent,marginBottom:4 }}>GUIDE</div>
                <div>PINCH CLOSE → MUTE</div>
                <div>OPEN HAND → MAX</div>
                <div>VARY DISTANCE → CONTROL</div>
              </div>
            </div>

            {/* Main visualizer */}
            <div style={{ display:'flex',flexDirection:'column',overflow:'hidden',
              background:'radial-gradient(ellipse at 50% 80%, rgba(134,239,172,0.03), transparent 60%)' }}>

              {/* Volume arc */}
              <div style={{ flex:1,display:'flex',flexDirection:'column',alignItems:'center',
                justifyContent:'center',gap:32,padding:'32px 48px' }}>

                {/* Big volume display */}
                <div style={{ textAlign:'center' }}>
                  <motion.div
                    animate={{ scale: 0.9 + volume * 0.2 }}
                    transition={{ duration:0.1 }}
                    style={{ fontFamily:'var(--font-serif)',
                      fontSize:'clamp(5rem,12vw,9rem)',lineHeight:1,
                      color:accent,
                      textShadow:`0 0 ${volPct}px ${accent}66`,
                      letterSpacing:'-0.04em' }}>
                    {volPct}
                  </motion.div>
                  <div style={{ fontSize:'0.7rem',color:'var(--text-tertiary)',letterSpacing:'0.2em',marginTop:8 }}>
                    VOLUME %
                  </div>
                </div>

                {/* Waveform bars */}
                <div style={{ display:'flex',alignItems:'flex-end',gap:3,height:80,width:'100%',maxWidth:500 }}>
                  {bars.map((b, i) => {
                    const h = Math.max(2, b * 80 * (0.5 + volume * 0.5));
                    const hue = 120 + i * 2;
                    return (
                      <div key={i} style={{ flex:1,borderRadius:2,
                        background:`hsla(${hue},70%,${55+b*30}%,${0.4+b*0.6})`,
                        height:h,
                        boxShadow:b>0.5?`0 0 6px hsla(${hue},70%,70%,${b*0.5})`:'none',
                        transition:'height 0.05s ease' }} />
                    );
                  })}
                </div>

                {/* Track info */}
                <div style={{ padding:'16px 28px',borderRadius:16,
                  background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',
                  display:'flex',alignItems:'center',gap:20,width:'100%',maxWidth:460 }}>
                  <div style={{ width:40,height:40,borderRadius:10,
                    background:`radial-gradient(circle, ${accent}30, ${accent}10)`,
                    border:`1px solid ${accent}30`,display:'flex',alignItems:'center',
                    justifyContent:'center',fontSize:'1.2rem',flexShrink:0 }}>♫</div>
                  <div>
                    <div style={{ fontSize:'0.82rem',color:'var(--text-primary)',marginBottom:2 }}>Ambient Synth Loop</div>
                    <div style={{ fontSize:'0.65rem',color:'var(--text-tertiary)',letterSpacing:'0.08em' }}>
                      {audioStarted ? '● LIVE — WEB AUDIO API' : '○ CLICK START AUDIO'}
                    </div>
                  </div>
                  <div style={{ marginLeft:'auto',display:'flex',alignItems:'center',gap:6 }}>
                    {audioStarted && (
                      <motion.div animate={{ opacity:[1,0.4,1] }} transition={{ duration:1.4,repeat:Infinity }}
                        style={{ width:6,height:6,borderRadius:'50%',background:accent }} />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Equalizer panel */}
            <div style={{ borderLeft:'1px solid rgba(255,255,255,0.05)',padding:24,
              display:'flex',flexDirection:'column',gap:16,overflow:'hidden' }}>
              <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.18em',textTransform:'uppercase',fontFamily:'var(--font-mono)' }}>
                EQUALIZER
              </div>

              {/* EQ bands (visual only) */}
              {['SUB','BASS','MID','HIGH','PRESENCE','AIR'].map((band, i) => {
                const barVal = bars[Math.floor(i * 5)] ?? 0;
                const w = Math.max(8, barVal * 100 * (0.4 + volume * 0.6));
                return (
                  <div key={band} style={{ display:'flex',alignItems:'center',gap:12 }}>
                    <div style={{ width:70,fontSize:'0.6rem',color:'var(--text-tertiary)',
                      letterSpacing:'0.1em',fontFamily:'var(--font-mono)',flexShrink:0 }}>{band}</div>
                    <div style={{ flex:1,height:6,background:'rgba(255,255,255,0.04)',borderRadius:3,overflow:'hidden' }}>
                      <div style={{ height:'100%',borderRadius:3,
                        background:`linear-gradient(90deg, ${accent}88, ${accent})`,
                        width:`${w}%`,transition:'width 0.05s ease',
                        boxShadow:barVal>0.5?`0 0 8px ${accent}60`:'none' }} />
                    </div>
                    <div style={{ width:30,fontSize:'0.6rem',color:'var(--text-tertiary)',
                      fontFamily:'var(--font-mono)',textAlign:'right' }}>
                      {Math.round(w)}
                    </div>
                  </div>
                );
              })}

              {/* VU Meter */}
              <div style={{ marginTop:8,padding:'16px',borderRadius:12,
                background:'rgba(0,0,0,0.3)',border:'1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize:'0.6rem',color:'var(--text-tertiary)',letterSpacing:'0.15em',marginBottom:12,fontFamily:'var(--font-mono)' }}>
                  VU METER
                </div>
                <div style={{ display:'flex',gap:3,height:60,alignItems:'flex-end' }}>
                  {Array.from({length:16},(_,i) => {
                    const threshold = i / 16;
                    const lit = volume > threshold;
                    const isRed = i > 12;
                    const isYellow = i > 9;
                    const color = isRed ? '#f87171' : isYellow ? '#fbbf24' : accent;
                    return (
                      <div key={i} style={{ flex:1,height:`${40+i*1.3}%`,borderRadius:2,
                        background:lit?color:'rgba(255,255,255,0.05)',
                        boxShadow:lit&&i>8?`0 0 6px ${color}80`:'none',
                        transition:'background 0.08s ease' }} />
                    );
                  })}
                </div>
              </div>

              {/* Status */}
              <div style={{ padding:'14px',borderRadius:10,
                background:`${accent}06`,border:`1px solid ${accent}18` }}>
                <div style={{ fontSize:'0.6rem',letterSpacing:'0.12em',color:accent,fontFamily:'var(--font-mono)',lineHeight:2 }}>
                  <div>STATUS: {audioStarted?'PLAYING':'PAUSED'}</div>
                  <div>VOLUME: {volPct}%</div>
                  <div>MODE: GESTURE</div>
                  <div>GESTURE: {gesture}</div>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div initial={{ opacity:0,y:20 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0,y:20 }}
                style={{ position:'fixed',bottom:24,left:'50%',transform:'translateX(-50%)',
                  padding:'8px 24px',borderRadius:100,
                  background:`${accent}15`,border:`1px solid ${accent}40`,
                  color:accent,fontSize:'0.72rem',letterSpacing:'0.2em',zIndex:1000,pointerEvents:'none' }}>
                {feedback}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
