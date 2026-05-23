import ProjectPage from '../../components/ProjectPage';

export default function AuraPage() {
  return (
    <ProjectPage
      name="A.U.R.A"
      fullname="Automated Unified Runtime Activation"
      tagline="One tap. An entire environment, awakened."
      tag="Automation · NFC"
      tagColor="blue"
      accentColor="var(--blue)"
      demoHref="/demos/aura"
      demoLabel="Watch Demonstration"
      overview={[
        "A.U.R.A is a zero-touch NFC-triggered environment activation system. The concept is elegant: tap an NFC tag and your entire digital workspace materializes — predefined productivity tools launch, configurations apply, and a real-time glassmorphism dashboard deploys to your mobile device.",
        "No clicks. No keyboard shortcuts. No startup ritual. Just proximity, intent, and execution.",
      ]}
      metrics={[
        { value: '<2s', label: 'Boot Time' },
        { value: 'NFC', label: 'Trigger' },
        { value: '∞', label: 'Profiles' },
      ]}
      features={[
        { icon: '📡', title: 'NFC Tag Trigger', text: 'Physical NFC tags mapped to environment profiles. Tap triggers an immediate activation sequence — browser workspaces, development tools, communication apps.' },
        { icon: '🚀', title: 'Automated App Launch', text: 'Pre-configured application stacks launch in sequence with defined delays and ordering rules.' },
        { icon: '📱', title: 'Mobile Dashboard', text: 'A real-time glassmorphism dashboard served to your mobile device, displaying system status and controls via WebSocket.' },
        { icon: '⚡', title: 'ESP32 Integration', text: 'Lightweight ESP32 microcontroller acts as the NFC reader bridge, communicating activation events over local Wi-Fi.' },
      ]}
      tech={[
        { label: 'Python' }, { label: 'NFC Protocol' }, { label: 'ESP32' },
        { label: 'Django' }, { label: 'WebSocket' }, { label: 'Glassmorphism UI' },
        { label: 'System Automation' },
      ]}
      future={{ title: 'Context-aware intelligent environments', text: 'A.U.R.A points toward spaces that understand what you are about to do before you do it. Future directions include multiple environment profiles, calendar-aware activation, machine learning optimization of startup sequences, and smart home ecosystem integration.' }}
      prev={{ href: '/projects/hands', name: 'H.A.N.D.S' }}
      next={{ href: '/projects/safe', name: 'S.A.F.E' }}
    />
  );
}
