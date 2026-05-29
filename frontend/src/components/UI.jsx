import React from 'react';
import { motion } from 'framer-motion';

// ─── Button ───────────────────────────────────────────────────────────────────
export function Button({
  children, variant = 'primary', size = 'md', fullWidth,
  loading, disabled, onClick, type = 'button', style, className = ''
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, border: 'none', outline: 'none', cursor: disabled || loading ? 'not-allowed' : 'pointer',
    fontFamily: 'var(--font-body)', fontWeight: 500, transition: 'all .2s',
    opacity: disabled || loading ? 0.55 : 1, width: fullWidth ? '100%' : undefined,
  };

  const sizes = {
    sm: { padding: '7px 14px', fontSize: 13, borderRadius: 8 },
    md: { padding: '10px 20px', fontSize: 14, borderRadius: 10 },
    lg: { padding: '13px 26px', fontSize: 15, borderRadius: 12 },
    xl: { padding: '15px 34px', fontSize: 16, borderRadius: 14 },
  };

  const variants = {
    primary: { background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', boxShadow: '0 0 24px rgba(59,130,246,0.3)' },
    outline: { background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text)' },
    ghost: { background: 'transparent', color: 'var(--muted)' },
    danger: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' },
    success: { background: 'var(--accent3)', color: '#000', fontWeight: 600 },
    google: { background: 'var(--surface2)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text)' },
  };

  return (
    <motion.button
      type={type}
      onClick={!disabled && !loading ? onClick : undefined}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
      whileHover={!disabled && !loading ? { translateY: -1, boxShadow: variant === 'primary' ? '0 6px 28px rgba(59,130,246,0.45)' : undefined } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      className={className}
    >
      {loading && <Spinner size={16} />}
      {children}
    </motion.button>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 18, color = 'currentColor' }) {
  return (
    <span style={{
      display: 'inline-block', width: size, height: size,
      border: `2px solid rgba(255,255,255,0.15)`,
      borderTopColor: color, borderRadius: '50%',
      animation: 'spin .7s linear infinite',
    }} />
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 18 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--muted)', marginBottom: 7 }}>{label}</label>}
      <input
        style={{
          width: '100%', background: 'var(--surface2)', border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.07)'}`,
          borderRadius: 10, padding: '12px 16px', fontSize: 14, color: 'var(--text)',
          fontFamily: 'var(--font-body)', outline: 'none', transition: 'all .2s',
        }}
        onFocus={e => { e.target.style.borderColor = error ? '#ef4444' : '#3b82f6'; e.target.style.boxShadow = `0 0 0 3px ${error ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)'}`; }}
        onBlur={e => { e.target.style.borderColor = error ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.07)'; e.target.style.boxShadow = 'none'; }}
        {...props}
      />
      {error && <p style={{ marginTop: 5, fontSize: 12, color: '#fca5a5' }}>{error}</p>}
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, style, hover = false, onClick }) {
  return (
    <motion.div
      onClick={onClick}
      style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 18, padding: 24, cursor: onClick ? 'pointer' : undefined, ...style,
      }}
      whileHover={hover ? { borderColor: 'rgba(99,179,255,0.3)', y: -3, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' } : {}}
    >
      {children}
    </motion.div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'blue' }) {
  const colors = {
    blue: { bg: 'rgba(59,130,246,0.12)', text: '#63b3ff' },
    purple: { bg: 'rgba(139,92,246,0.12)', text: '#a78bfa' },
    green: { bg: 'rgba(6,214,160,0.12)', text: '#34d399' },
    red: { bg: 'rgba(239,68,68,0.12)', text: '#fca5a5' },
    gold: { bg: 'rgba(245,158,11,0.12)', text: '#fbbf24' },
  };
  const c = colors[color] || colors.blue;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
      borderRadius: 100, fontSize: 11, fontWeight: 600,
      background: c.bg, color: c.text,
    }}>
      {children}
    </span>
  );
}

// ─── Alert ────────────────────────────────────────────────────────────────────
export function Alert({ type = 'error', children }) {
  const styles = {
    error: { bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', color: '#fca5a5' },
    success: { bg: 'rgba(6,214,160,0.08)', border: 'rgba(6,214,160,0.2)', color: '#6ee7b7' },
    info: { bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)', color: '#93c5fd' },
  };
  const s = styles[type];
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
      style={{
        background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10,
        padding: '11px 15px', fontSize: 13, color: s.color, marginBottom: 16,
      }}
    >
      {children}
    </motion.div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ name = '?', size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 700, color: '#fff', flexShrink: 0,
    }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────
export function Divider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0', color: 'var(--muted)', fontSize: 13 }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      {label}
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  );
}

// ─── WaveformVisualizer ───────────────────────────────────────────────────────
export function WaveformVisualizer({ active, barCount = 28 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 2.5, height: 40 }}>
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          style={{ width: 3, borderRadius: 2, background: 'linear-gradient(180deg,#3b82f6,#8b5cf6)' }}
          animate={active ? { scaleY: [0.3, 1, 0.3] } : { scaleY: 0.2, opacity: 0.3 }}
          transition={active ? { duration: 0.7 + (i % 4) * 0.15, delay: i * 0.03, repeat: Infinity, ease: 'easeInOut' } : {}}
          initial={{ scaleY: 0.2, height: 36 }}
        />
      ))}
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ textAlign: 'center', padding: '64px 32px', color: 'var(--muted)' }}
    >
      <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.4 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 14, marginBottom: action ? 24 : 0, lineHeight: 1.6 }}>{description}</div>
      {action}
    </motion.div>
  );
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value, label }) {
  return (
    <div>
      {label && <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'var(--muted)' }}>
        <span>{label}</span><span>{value}%</span>
      </div>}
      <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
        <motion.div
          style={{ height: '100%', background: 'linear-gradient(90deg,#3b82f6,#8b5cf6)', borderRadius: 4 }}
          initial={{ width: 0 }} animate={{ width: `${value}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </div>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, color = 'var(--accent)' }) {
  return (
    <Card style={{ padding: '18px 20px' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color, lineHeight: 1, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
    </Card>
  );
}
