'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/contact', label: 'Contact' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: scrolled ? 16 : 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '8px 12px',
        background: scrolled ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.045)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 100,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
        transition: 'all 0.4s cubic-bezier(0.25,0.46,0.45,0.94)',
      }}
    >
      <Link href="/" style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '0.95rem',
        color: 'var(--text-primary)',
        textDecoration: 'none',
        padding: '6px 16px',
        letterSpacing: '0.02em',
        opacity: 0.7,
      }}>IT</Link>
      <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.12)', margin: '0 4px' }} />
      <ul style={{ display: 'flex', alignItems: 'center', gap: 2, listStyle: 'none' }}>
        {links.map(link => (
          <li key={link.href}>
            <Link href={link.href} style={{
              display: 'block',
              padding: '7px 16px',
              color: isActive(link.href) ? 'var(--text-primary)' : 'var(--text-secondary)',
              textDecoration: 'none',
              fontSize: '0.82rem',
              fontWeight: 400,
              letterSpacing: '0.04em',
              borderRadius: 100,
              background: isActive(link.href) ? 'rgba(255,255,255,0.1)' : 'transparent',
              transition: 'all 0.2s ease',
            }}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </motion.nav>
  );
}
