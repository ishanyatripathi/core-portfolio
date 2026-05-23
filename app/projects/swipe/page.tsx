import ProjectPage from '../../components/ProjectPage';

export default function SwipePage() {
  return (
    <ProjectPage
      name="S.W.I.P.E"
      fullname="Seamless Wireless Interface for Proximity Exchange"
      tagline="Swipe to send across machines."
      tag="Network · Gesture"
      tagColor="lavender"
      accentColor="var(--lavender)"
      demoHref="/demos/swipe"
      overview={[
        "S.W.I.P.E reimagines file transfer as a physical gesture. Select a file, swipe left-to-right with your hand, and the file travels across the screen — and across the network — to the receiver.",
        "The interaction is physical, spatial, and immediate. Transfer becomes intuitive rather than technical.",
      ]}
      metrics={[
        { value: 'P2P', label: 'Architecture' },
        { value: 'AES', label: 'Encryption' },
        { value: '1 Swipe', label: 'To Send' },
      ]}
      features={[
        { icon: '👋', title: 'Swipe-to-Send Gesture', text: 'Left-to-right hand swipe detected by wrist velocity and trajectory initiates the file transfer sequence.' },
        { icon: '✈️', title: 'Animated Packet Transfer', text: 'File visually travels across the split-screen interface — particle stream, progress bar, connection lines animating in real time.' },
        { icon: '🔒', title: 'Encrypted Transfer', text: 'Simulated AES-256 encryption handshake with system messages: CONNECTION ESTABLISHED → ENCRYPTED TRANSFER ACTIVE → TRANSFER COMPLETE.' },
        { icon: '💻', title: 'Split-Screen Interface', text: 'Sender left, receiver right — a spatial metaphor that makes the transfer direction feel physical and comprehensible.' },
      ]}
      tech={[
        { label: 'MediaPipe Hands' }, { label: 'WebRTC DataChannel' }, { label: 'P2P Networking' },
        { label: 'AES Encryption' }, { label: 'Canvas API' }, { label: 'WebSocket' },
      ]}
      future={{ title: 'True peer-to-peer gesture file transfer at scale', text: 'Future S.W.I.P.E targets real WebRTC DataChannel transfers, multi-file batch sending, transfer resume on disconnect, and mobile-to-desktop cross-platform swipe transfer.' }}
      prev={{ href: '/projects/hear', name: 'H.E.A.R' }}
      next={undefined}
    />
  );
}
