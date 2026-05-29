import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiMicrophone, HiUpload, HiSparkles, HiGlobe, HiDownload, HiCheckCircle } from 'react-icons/hi';
import { Button } from '../components/UI';

const DEMO_TEXT = "Good morning everyone. Welcome to the Q3 product review. Our engineering team has exceeded targets by 34%. Let's walk through the roadmap...";

const FEATURES = [
  { icon: HiMicrophone, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', title: 'Live Recording', desc: 'Real-time speech-to-text using the Web Speech API. See words appear as you speak.' },
  { icon: HiUpload, color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', title: 'File Upload', desc: 'Upload MP3, WAV, MP4, M4A. Transcribed via OpenAI Whisper API with high accuracy.' },
  { icon: HiSparkles, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', title: 'AI Summaries', desc: 'Claude AI generates summaries, key points, and action items from every transcript.' },
  { icon: HiGlobe, color: '#06d6a0', bg: 'rgba(6,214,160,0.12)', title: 'Multi-Language', desc: 'Auto-detect and transcribe in 90+ languages. One-click translation.' },
  { icon: HiDownload, color: '#ef4444', bg: 'rgba(239,68,68,0.12)', title: 'Export Anywhere', desc: 'Download as TXT, PDF, or DOCX. Share with your team instantly.' },
  { icon: HiCheckCircle, color: '#63b3ff', bg: 'rgba(99,179,255,0.12)', title: 'Speaker Detection', desc: 'Automatically identify and label different speakers in recordings.' },
];

const PLANS = [
  { name: 'Starter', price: '$0', period: 'forever free', features: ['30 min/month', '3 file uploads', 'TXT export', 'Basic transcription'], featured: false },
  { name: 'Pro', price: '$12', period: 'per month', features: ['10 hrs/month', 'Unlimited uploads', 'AI summaries', 'PDF & DOCX export', 'Speaker detection', 'Priority support'], featured: true },
  { name: 'Enterprise', price: '$49', period: 'per month', features: ['Unlimited hours', 'Team workspace', 'Custom AI models', 'API access', 'SSO + Admin', 'SLA guarantee'], featured: false },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [typed, setTyped] = useState('');

  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      setTyped(DEMO_TEXT.slice(0, i));
      i++;
      if (i > DEMO_TEXT.length) clearInterval(iv);
    }, 38);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Ambient */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, background: 'radial-gradient(ellipse 80% 50% at 20% -20%, rgba(59,130,246,0.11) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 110%, rgba(139,92,246,0.09) 0%, transparent 60%)' }} />

      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 56px', position: 'sticky', top: 0, zIndex: 100, background: 'rgba(8,11,18,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, background: 'linear-gradient(135deg,#63b3ff,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>TranscriptoAI</div>
        <div style={{ display: 'flex', gap: 32 }}>
          {['Features', 'Pricing', 'Docs'].map(l => <span key={l} style={{ color: 'var(--muted)', fontSize: 14, cursor: 'pointer' }}>{l}</span>)}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="ghost" onClick={() => navigate('/login')}>Log in</Button>
          <Button variant="primary" onClick={() => navigate('/register')}>Get Started →</Button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: '100px 56px 80px', textAlign: 'center', maxWidth: 960, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 100, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#63b3ff', fontSize: 13, fontWeight: 500, marginBottom: 32 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#63b3ff', display: 'inline-block', animation: 'pulse 2s infinite' }} />
            Powered by Whisper API + Claude AI
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(44px,7vw,80px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, marginBottom: 24 }}>
            Turn Speech into<br />
            <span style={{ background: 'linear-gradient(135deg,#63b3ff 0%,#a78bfa 50%,#06d6a0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Actionable Text</span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--muted)', maxWidth: 540, margin: '0 auto 48px', lineHeight: 1.7, fontWeight: 300 }}>
            Professional AI transcription. Real-time recording, file upload, speaker detection, and smart summaries — all in one platform.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="primary" size="xl" onClick={() => navigate('/register')}>Start Transcribing Free</Button>
            <Button variant="outline" size="xl" onClick={() => navigate('/login')}>View Demo →</Button>
          </div>
        </motion.div>

        {/* Demo window */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
          style={{ margin: '64px auto 0', maxWidth: 820, borderRadius: 20, border: '1px solid var(--border)', overflow: 'hidden', background: 'var(--surface)', boxShadow: '0 40px 80px rgba(0,0,0,0.5)' }}>
          <div style={{ background: 'var(--surface2)', padding: '13px 20px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)' }}>
            {['#ef4444','#f59e0b','#22c55e'].map(c => <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />)}
            <span style={{ flex: 1, textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>TranscriptoAI — Live Recording</span>
          </div>
          <div style={{ padding: 28, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: 'var(--surface2)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>🎙 Recording • 00:08</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 44 }}>
                {Array.from({ length: 22 }).map((_, i) => (
                  <motion.div key={i} style={{ flex: 1, background: 'linear-gradient(180deg,#3b82f6,#8b5cf6)', borderRadius: 3 }}
                    animate={{ scaleY: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.8 + (i % 4) * 0.2, delay: i * 0.04, repeat: Infinity, ease: 'easeInOut' }}
                    initial={{ height: 40, scaleY: 0.3 }} />
                ))}
              </div>
            </div>
            <div style={{ background: 'var(--surface2)', borderRadius: 12, padding: 20, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>📝 Live Transcript</div>
              <p style={{ fontSize: 13.5, lineHeight: 1.75, color: 'var(--text)' }}>
                {typed}
                {typed.length < DEMO_TEXT.length && <span style={{ display: 'inline-block', width: 2, height: 15, background: '#3b82f6', marginLeft: 2, animation: 'blink 1s infinite', verticalAlign: 'text-bottom' }} />}
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 56px', position: 'relative', zIndex: 1 }}>
        <p style={{ textAlign: 'center', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3, color: 'var(--accent)', fontWeight: 600, marginBottom: 14 }}>Features</p>
        <h2 style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, letterSpacing: -1, marginBottom: 12 }}>Everything you need to transcribe faster</h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 16, maxWidth: 460, margin: '0 auto 52px', lineHeight: 1.7 }}>From live meetings to uploaded recordings — handle it all with AI precision.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 18, maxWidth: 1020, margin: '0 auto' }}>
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.3)', borderColor: 'rgba(99,179,255,0.25)' }}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 26, transition: 'border-color .3s' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: f.bg, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}><f.icon size={22} /></div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 7 }}>{f.title}</h3>
              <p style={{ color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.65 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: '80px 56px', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', position: 'relative', zIndex: 1 }}>
        <p style={{ textAlign: 'center', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3, color: 'var(--accent)', fontWeight: 600, marginBottom: 14 }}>Pricing</p>
        <h2 style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, letterSpacing: -1, marginBottom: 12 }}>Simple, transparent pricing</h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 16, maxWidth: 400, margin: '0 auto 52px', lineHeight: 1.7 }}>Start free, upgrade when you need more.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, maxWidth: 980, margin: '0 auto' }}>
          {PLANS.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              style={{ background: p.featured ? 'linear-gradient(180deg,rgba(59,130,246,0.08),var(--surface))' : 'var(--surface)', border: `1px solid ${p.featured ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 20, padding: 32, position: 'relative' }}>
              {p.featured && <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '4px 14px', borderRadius: 100, letterSpacing: 1 }}>POPULAR</div>}
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>{p.name}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 46, fontWeight: 800, lineHeight: 1, margin: '18px 0 4px' }}>{p.price}</div>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>{p.period}</div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 26 }}>
                {p.features.map(f => <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5, color: 'var(--muted)' }}><HiCheckCircle size={14} style={{ color: 'var(--accent3)', flexShrink: 0 }} />{f}</li>)}
              </ul>
              <Button variant={p.featured ? 'primary' : 'outline'} fullWidth onClick={() => navigate('/register')}>
                {p.featured ? 'Start Free Trial' : p.name === 'Starter' ? 'Get Started Free' : 'Contact Sales'}
              </Button>
            </motion.div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '36px 56px', textAlign: 'center', color: 'var(--muted)', fontSize: 14, position: 'relative', zIndex: 1 }}>
        <div style={{ marginBottom: 6 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, background: 'linear-gradient(135deg,#63b3ff,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>TranscriptoAI</span>
          {' '}— Powered by Whisper + Claude AI
        </div>
        <div>© 2026 TranscriptoAI. Built with React, Node.js, MongoDB.</div>
      </footer>
    </div>
  );
}
