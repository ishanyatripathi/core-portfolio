import ProjectPage from '../../components/ProjectPage';

export default function SnapPage() {
  return (
    <ProjectPage
      name="S.N.A.P"
      fullname="Synchronized Navigation and Presentation"
      tagline="Snap to the next slide."
      tag="Presentation · Gesture"
      tagColor="blue"
      accentColor="var(--blue)"
      demoHref="/demos/snap"
      overview={[
        "S.N.A.P is a gesture-based presentation controller that replaces clickers, keyboards, and remotes with a natural snapping gesture. Snap your fingers right to advance, left to go back.",
        "Built for presenters who want to move freely while delivering — no device in hand, no stage boundaries, just gesture and slide.",
      ]}
      metrics={[
        { value: '2', label: 'Gesture Types' },
        { value: '<100ms', label: 'Detection Lag' },
        { value: '∞', label: 'Slide Decks' },
      ]}
      features={[
        { icon: '👉', title: 'Snap Right → Next Slide', text: 'Right-hand snap gesture detected by velocity and finger proximity pattern. Advances presentation with cinematic transition.' },
        { icon: '👈', title: 'Snap Left → Previous Slide', text: 'Mirror gesture on left hand navigates backward. Visual feedback confirms detection instantly.' },
        { icon: '🎬', title: 'Slide Transitions', text: 'Smooth horizontal motion animations with staggered element reveals — presentation-grade transitions built in.' },
        { icon: '📊', title: 'Rich Demo Slides', text: 'Demo includes slides on AI, Computer Vision, the C.O.R.E ecosystem, and futuristic UI panels — fully interactive.' },
      ]}
      tech={[
        { label: 'MediaPipe Hands' }, { label: 'Gesture Velocity Detection' }, { label: 'Framer Motion' },
        { label: 'Canvas API' }, { label: 'WebRTC' }, { label: 'CSS Transitions' },
      ]}
      future={{ title: 'Voice and multi-gesture presentation orchestration', text: 'Future S.N.A.P integrates voice commands as a secondary channel, laser-pointer simulation via finger tracking, and remote collaborative presentation modes.' }}
      prev={{ href: '/projects/astra', name: 'A.S.T.R.A' }}
      next={{ href: '/projects/hear', name: 'H.E.A.R' }}
    />
  );
}
