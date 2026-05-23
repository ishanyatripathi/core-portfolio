import ProjectPage from '../../components/ProjectPage';

export default function AstraPage() {
  return (
    <ProjectPage
      name="A.S.T.R.A"
      fullname="Adaptive Sensory Tracking and Response Architecture"
      tagline="Your eyes are the cursor."
      tag="Eye Tracking · Accessibility"
      tagColor="cyan"
      accentColor="var(--cyan)"
      demoHref="/demos/astra"
      overview={[
        "A.S.T.R.A is a webcam-based eye-tracking HCI system that transforms gaze direction into cursor control. Using facial landmark detection, it estimates where you are looking and maps that to a virtual cursor on screen.",
        "Dwell-to-click and blink-detection provide the activation layer — a complete mouse replacement requiring nothing beyond your device camera.",
      ]}
      metrics={[
        { value: '468', label: 'Face Landmarks' },
        { value: '2', label: 'Eyes Tracked' },
        { value: 'Blink', label: 'Click Trigger' },
      ]}
      features={[
        { icon: '👁️', title: 'Gaze-Based Cursor', text: 'Eye position estimated from iris landmark coordinates, mapped to screen space with smoothing and dead-zone filtering.' },
        { icon: '😑', title: 'Blink-to-Click', text: 'Intentional blink detection via eye aspect ratio (EAR) triggers click events. Tuned to distinguish between natural blinks and deliberate selections.' },
        { icon: '🎯', title: 'Large Interaction Targets', text: 'Demo UI uses oversized futuristic control panels designed for the precision range of webcam eye tracking.' },
        { icon: '🔬', title: 'MediaPipe Face Mesh', text: '468-point facial landmark model running at 30+ FPS in the browser — iris landmarks provide sub-region eye position estimation.' },
      ]}
      tech={[
        { label: 'MediaPipe Face Mesh' }, { label: 'Iris Landmark Detection' }, { label: 'WebRTC' },
        { label: 'Canvas API' }, { label: 'Eye Aspect Ratio' }, { label: 'Gaze Estimation' },
      ]}
      future={{ title: 'Calibration systems and precision eye tracking', text: 'Future ASTRA builds include a per-user calibration sequence to map individual gaze patterns, integration with screen magnification for accessibility, and a full screen reader replacement for users with motor impairments.' }}
      prev={{ href: '/projects/safe', name: 'S.A.F.E' }}
      next={{ href: '/projects/snap', name: 'S.N.A.P' }}
    />
  );
}
