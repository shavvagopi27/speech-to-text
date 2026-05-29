import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HiCheckCircle, HiKey, HiDownload, HiLogout } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Button, Input, Card, Alert, Badge, Avatar } from '../components/UI';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [pwError, setPwError] = useState('');

  const setP = (k) => (e) => setProfileForm(p => ({ ...p, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwForm(p => ({ ...p, [k]: e.target.value }));

  const saveProfile = async () => {
    if (!profileForm.name.trim()) { setProfileError('Name is required'); return; }
    setProfileError('');
    setProfileLoading(true);
    try {
      const res = await authAPI.updateProfile(profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Update failed');
    } finally {
      setProfileLoading(false);
    }
  };

  const changePassword = async () => {
    if (!pwForm.current || !pwForm.newPw) { setPwError('All fields required'); return; }
    if (pwForm.newPw.length < 6) { setPwError('New password must be at least 6 characters'); return; }
    if (pwForm.newPw !== pwForm.confirm) { setPwError('Passwords do not match'); return; }
    setPwError('');
    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.current, newPassword: pwForm.newPw });
      setPwForm({ current: '', newPw: '', confirm: '' });
      toast.success('Password changed successfully!');
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Signed out');
  };

  const PLAN_FEATURES = {
    free: ['30 min/month transcription', '3 file uploads/month', 'TXT export', 'Web Speech API'],
    pro: ['10 hours/month', 'Unlimited uploads', 'AI summaries & key points', 'PDF & DOCX export', 'Speaker detection', 'Priority support'],
    enterprise: ['Unlimited transcription', 'Team collaboration', 'Custom AI models', 'API access', 'SSO + Admin panel'],
  };
  const plan = (user?.subscription || 'free').toLowerCase();
  const features = PLAN_FEATURES[plan] || PLAN_FEATURES.free;

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 30 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, letterSpacing: -0.5, marginBottom: 4 }}>
          Your Profile
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Manage your account settings and subscription</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
        {/* Account info */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
            Account Information
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 24 }}>
            <Avatar name={user?.name || 'U'} size={70} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 3 }}>{user?.name}</div>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 7 }}>{user?.email}</div>
              <Badge color="blue">{user?.subscription || 'Free'} Plan</Badge>
            </div>
          </div>
          {profileError && <Alert type="error">{profileError}</Alert>}
          <Input label="Full Name" value={profileForm.name} onChange={setP('name')} />
          <Input label="Email Address" type="email" value={profileForm.email} onChange={setP('email')} />
          <Button variant="primary" onClick={saveProfile} loading={profileLoading}>
            Save Changes
          </Button>
        </Card>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Subscription */}
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
              Subscription Plan
            </h3>
            <div style={{ background: 'linear-gradient(135deg,rgba(59,130,246,0.1),rgba(139,92,246,0.1))', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 14, padding: 20, marginBottom: 18 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 3, textTransform: 'capitalize' }}>{plan} Plan</div>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 14 }}>
                {plan === 'free' ? 'Free forever' : plan === 'pro' ? '$12/month' : '$49/month'}
              </div>
              {plan !== 'enterprise' && (
                <Button variant="primary" size="sm">Upgrade to {plan === 'free' ? 'Pro' : 'Enterprise'} →</Button>
              )}
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {features.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5, color: 'var(--muted)' }}>
                  <HiCheckCircle size={14} style={{ color: 'var(--accent3)', flexShrink: 0 }} /> {f}
                </li>
              ))}
            </ul>
          </Card>

          {/* Account actions */}
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
              Account Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Button variant="outline" style={{ justifyContent: 'flex-start' }}>
                <HiDownload size={15} /> Export All My Data
              </Button>
              <Button variant="danger" onClick={handleLogout} style={{ justifyContent: 'flex-start' }}>
                <HiLogout size={15} /> Sign Out
              </Button>
            </div>
          </Card>
        </div>

        {/* Change password - full width */}
        <Card style={{ gridColumn: '1 / -1' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <HiKey style={{ color: 'var(--accent)' }} /> Change Password
          </h3>
          {pwError && <Alert type="error">{pwError}</Alert>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
            <Input label="Current Password" type="password" placeholder="••••••••" value={pwForm.current} onChange={setPw('current')} />
            <Input label="New Password" type="password" placeholder="Min. 6 chars" value={pwForm.newPw} onChange={setPw('newPw')} />
            <Input label="Confirm New Password" type="password" placeholder="Repeat new password" value={pwForm.confirm} onChange={setPw('confirm')} />
          </div>
          <Button variant="primary" onClick={changePassword} loading={pwLoading}>
            Update Password
          </Button>
        </Card>
      </div>
    </div>
  );
}
