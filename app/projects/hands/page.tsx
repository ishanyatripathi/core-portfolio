import ProjectPage from '../../components/ProjectPage';

export default function HandsPage() {
  return (
    <ProjectPage
      name="H.A.N.D.S"
      fullname="Haptic Automated Neural Detection System"
      tagline="Your hands are the interface."
      tag="Flagship · Gesture HCI"
      tagColor="cyan"
      accentColor="var(--cyan)"
      demoHref="/demos/hands"
      overview={[
        "H.A.N.D.S is the flagship project of the C.O.R.E ecosystem — a real-time gesture-controlled HCI system that transforms your hands into a fully functional input device.",
        "Using MediaPipe's hand landmark model, it tracks 21 keypoints per hand at 30+ FPS, mapping movement and gesture states to precise virtual cursor control, click events, and scroll commands.",
        "No gloves. No wearables. No contact. Just your hands, a webcam, and a completely reimagined input paradigm.",
      ]}
      metrics={[
        { value: '21', label: 'Landmarks / Hand' },
        { value: '30+', label: 'FPS Real-time' },
        { value: '5', label: 'Gesture Types' },
      ]}
      features={[
        { icon: '👆', title: 'Virtual Cursor Control', text: 'Index fingertip position maps directly to a virtual cursor within a simulated desktop environment — precise, low-latency, and responsive.' },
        { icon: '🤏', title: 'Pinch-to-Click', text: 'Thumb-index finger distance below threshold triggers click events with visual ripple feedback. Sustained pinch enables drag operations.' },
        { icon: '✋', title: 'Scroll Gestures', text: 'Hand movement direction controls scroll — right hand downward scrolls content down, left hand raised triggers upward scroll with inertial decay.' },
        { icon: '📡', title: 'MediaPipe Integration', text: '21-point skeleton model runs entirely in the browser via WebAssembly — no server roundtrips, no latency from network calls.' },
      ]}
      tech={[
        { label: 'MediaPipe Hands' }, { label: 'TensorFlow.js' }, { label: 'Canvas API' },
        { label: 'WebRTC' }, { label: 'JavaScript' }, { label: 'Real-Time Vision' },
        { label: 'Gesture Recognition' }, { label: 'WebAssembly' },
      ]}
      future={{ title: 'Multi-hand orchestration and haptic feedback layers', text: 'Future iterations target bilateral hand coordination for complex gestures, AR/VR integration via WebXR, and hardware haptic feedback via BLE-connected wristbands. The long-term vision is a complete replacement for mouse and keyboard in ambient computing environments.' }}
      prev={undefined}
      next={{ href: '/projects/aura', name: 'A.U.R.A' }}
    />
  );
}
