import ProjectPage from '../../components/ProjectPage';

export default function SafePage() {
  return (
    <ProjectPage
      name="S.A.F.E"
      fullname="Sterile Access for Environments"
      tagline="Navigating critical information without ever making contact."
      tag="Medical · Accessibility"
      tagColor="lavender"
      accentColor="var(--lavender)"
      demoHref="/demos/safe"
      overview={[
        "S.A.F.E is a real-time multimodal HCI system designed for hands-free medical report navigation. In clinical and sterile environments, touching a keyboard or mouse during a procedure is not just inconvenient — it is a contamination risk.",
        "S.A.F.E solves this with a combination of gesture recognition and head movement tracking, allowing medical professionals to navigate documents, zoom into imaging results, and scroll through reports without breaking sterility.",
      ]}
      metrics={[
        { value: '2', label: 'Control Modes' },
        { value: '0', label: 'Touch Points' },
        { value: 'RT', label: 'Real-Time' },
      ]}
      features={[
        { icon: '🤲', title: 'Gesture Navigation', text: 'Hand left/right movement controls horizontal scrolling. Thumb-index distance maps to zoom level for precision document inspection.' },
        { icon: '👤', title: 'Head Movement Control', text: 'Head pose estimation via MediaPipe Face Mesh — lean in to zoom, turn left/right to navigate pages, lean back to zoom out.' },
        { icon: '🏥', title: 'Sterile Environment Design', text: 'Every interaction mode is camera-based and touchless. Designed with zero-contact as the primary constraint.' },
        { icon: '🔄', title: 'Mode Toggle', text: 'Seamless switching between Hand Mode and Head Mode with a visual indicator overlay.' },
      ]}
      tech={[
        { label: 'MediaPipe Hands' }, { label: 'MediaPipe Face Mesh' }, { label: 'Head Pose Estimation' },
        { label: 'WebRTC' }, { label: 'Canvas API' }, { label: 'Real-Time Vision' }, { label: 'Multimodal HCI' },
      ]}
      future={{ title: 'Reimagining the medical workstation', text: 'S.A.F.E points toward a future where every medical display can be controlled without touching it. Future development targets DICOM imaging integration, voice command fusion, and deployment to surgical suites and radiology workstations.' }}
      prev={{ href: '/projects/aura', name: 'A.U.R.A' }}
      next={{ href: '/projects/astra', name: 'A.S.T.R.A' }}
    />
  );
}
