import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiHome, HiMicrophone, HiClock, HiUser, HiLogout } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './UI';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: HiHome },
  { path: '/history',   label: 'History',   icon: HiClock },
  { path: '/profile',   label: 'Profile',   icon: HiUser },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Signed out successfully');
  };

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      style={{
        width: 230, flexShrink: 0, background: 'var(--surface)',
        borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        padding: '24px 14px', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
      }}
    >
      {/* Logo */}
      <div style={{
        fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800,
        background: 'linear-gradient(135deg,#63b3ff,#a78bfa)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        padding: '0 10px', marginBottom: 36,
      }}>
        TranscriptoAI
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 3 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 11,
                  padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                  background: isActive ? 'rgba(59,130,246,0.12)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--muted)',
                  fontSize: 14, fontWeight: 500, transition: 'all .15s',
                }}
              >
                <Icon size={18} />
                {label}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    style={{ marginLeft: 'auto', width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)' }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom user section */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <NavLink to="/profile" style={{ textDecoration: 'none' }}>
          <motion.div
            whileHover={{ background: 'rgba(255,255,255,0.04)' }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 10px', borderRadius: 10, cursor: 'pointer', marginBottom: 4 }}
          >
            <Avatar name={user?.name || 'U'} size={34} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>{user?.subscription || 'Free'} Plan</div>
            </div>
          </motion.div>
        </NavLink>

        <motion.button
          onClick={handleLogout}
          whileHover={{ background: 'rgba(239,68,68,0.08)' }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
            borderRadius: 10, cursor: 'pointer', border: 'none',
            background: 'transparent', color: 'var(--muted)', fontSize: 13,
            fontWeight: 500, width: '100%', fontFamily: 'var(--font-body)',
          }}
        >
          <HiLogout size={16} /> Sign Out
        </motion.button>
      </div>
    </motion.aside>
  );
}
