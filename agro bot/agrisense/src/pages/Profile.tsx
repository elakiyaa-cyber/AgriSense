import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Phone, Mail, MapPin, Globe, Bell, MessageSquare,
  Smartphone, Save, CheckCircle, Edit3, Leaf, Droplets,
  TrendingUp, Layers, Shield, Camera, ExternalLink, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';

const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi'];
const STATES = ['Tamil Nadu', 'Maharashtra', 'Punjab', 'Gujarat', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Rajasthan'];

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: any; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-sm flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15` }}>
        <Icon size={18} style={{ color }} strokeWidth={2} />
      </div>
      <div>
        <div className="text-lg font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>{value}</div>
        <div className="text-[10px] text-[var(--text-light)]">{label}</div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { profile, updateProfile, farms, diseaseScans } = useApp();
  const { success } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...profile });
  const [saved, setSaved] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    () => {
      try { return localStorage.getItem('agrisense_avatar'); } catch { return null; }
    }
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: string) => (v: string | boolean) =>
    setForm(p => ({ ...p, [key]: v }));
  const setNotif = (key: string) => (v: boolean) =>
    setForm(p => ({ ...p, notifications: { ...p.notifications, [key]: v } }));

  const handleAvatarChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const url = e.target?.result as string;
      setAvatarUrl(url);
      try { localStorage.setItem('agrisense_avatar', url); } catch {}
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    updateProfile(form);
    setSaved(true);
    setEditing(false);
    success('Profile Saved', 'Your profile has been updated successfully.');
    setTimeout(() => setSaved(false), 2500);
  };

  const totalArea   = farms.reduce((s, f) => s + f.area, 0);
  const primaryCrop = farms.length > 0
    ? Object.entries(farms.reduce((acc, f) => ({ ...acc, [f.crop]: (acc[f.crop] ?? 0) + 1 }), {} as Record<string, number>))
        .sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'
    : '—';
  const avgRisk = farms.length > 0 ? Math.round(farms.reduce((s, f) => s + f.riskScore, 0) / farms.length) : 0;

  return (
    <div className="space-y-6 pb-8 max-w-3xl">
      <PageHeader
        icon={User}
        title="Farmer Profile"
        subtitle="Manage your account, farm preferences, and notification settings"
        badge="My Profile"
        gradient="from-[#0c3547] via-[#0d4f6b] to-[#0c3547]"
        action={
          !editing ? (
            <Button size="sm" onClick={() => setEditing(true)}>
              <Edit3 size={13} /> Edit Profile
            </Button>
          ) : undefined
        }
      />

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        {/* Avatar banner */}
        <div className="h-24 bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#1B5E20] relative">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />
        </div>
        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-10 mb-4">
            {/* Avatar with upload */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={32} className="text-white" strokeWidth={1.5} />
                )}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[var(--green-primary)] border-2 border-white flex items-center justify-center shadow-md hover:bg-[#1B5E20] transition-colors"
              >
                <Camera size={12} className="text-white" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={e => e.target.files?.[0] && handleAvatarChange(e.target.files[0])} />
            </div>

            <div className="pb-1 flex-1">
              <h2 className="text-xl font-black text-[var(--text-dark)]" style={{ fontFamily: 'Manrope' }}>
                {profile.name || 'Your Name'}
              </h2>
              <p className="text-xs text-[var(--text-light)] flex items-center gap-1 mt-0.5">
                <MapPin size={10} /> {profile.district ? `${profile.district}, ` : ''}{profile.state}
              </p>
            </div>

            {saved && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1.5 text-sm font-semibold text-green-600 pb-1">
                <CheckCircle size={16} /> Saved!
              </motion.div>
            )}
          </div>

          {/* Member since */}
          <div className="flex items-center gap-2 text-xs text-[var(--text-light)] mb-5">
            <Shield size={11} className="text-[var(--green-primary)]" />
            Member since {new Date(profile.joinedAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            <span className="w-1 h-1 rounded-full bg-[var(--border)]" />
            <span className="text-[var(--green-primary)] font-medium">{profile.language}</span>
          </div>

          {editing ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Your full name', icon: User },
                  { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+91 98765 43210', icon: Phone },
                  { label: 'Email Address', key: 'email', type: 'email', placeholder: 'your@email.com', icon: Mail },
                ].map(({ label, key, type, placeholder, icon: Icon }) => (
                  <div key={key} className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider">{label}</label>
                    <div className="relative">
                      <Icon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-light)]" />
                      <input type={type} value={(form as any)[key]} onChange={e => set(key)(e.target.value)}
                        placeholder={placeholder}
                        className="w-full border border-[var(--border)] rounded-xl pl-8 pr-3.5 py-2.5 text-sm text-[var(--text-dark)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30 focus:border-[var(--green-secondary)]" />
                    </div>
                  </div>
                ))}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider">State</label>
                  <select value={form.state} onChange={e => set('state')(e.target.value)}
                    className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30">
                    {STATES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider">District</label>
                  <input value={form.district} onChange={e => set('district')(e.target.value)}
                    placeholder="Your district"
                    className="w-full border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30" />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-mid)] uppercase tracking-wider">Preferred Language</label>
                  <div className="relative">
                    <Globe size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-light)]" />
                    <select value={form.language} onChange={e => set('language')(e.target.value)}
                      className="w-full border border-[var(--border)] rounded-xl pl-8 pr-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--green-secondary)]/30">
                      {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Notification settings */}
              <div className="border-t border-[var(--border)] pt-4">
                <h3 className="text-xs font-bold text-[var(--text-dark)] uppercase tracking-wider mb-3">Notification Channels</h3>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'push', label: 'Push Notifications', icon: Bell },
                    { key: 'sms', label: 'SMS Alerts', icon: Smartphone },
                    { key: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                  ].map(({ key, label, icon: Icon }) => {
                    const active = form.notifications[key as keyof typeof form.notifications];
                    return (
                      <button key={key}
                        onClick={() => setNotif(key)(!active)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                          active
                            ? 'border-[var(--green-secondary)] bg-[var(--green-light)]'
                            : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                        }`}>
                        <Icon size={18} className={active ? 'text-[var(--green-primary)]' : 'text-[var(--text-light)]'} />
                        <span className={`text-[10px] font-semibold text-center leading-tight ${active ? 'text-[var(--green-primary)]' : 'text-[var(--text-light)]'}`}>
                          {label}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-green-200 text-green-800' : 'bg-gray-100 text-gray-400'}`}>
                          {active ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3">
                <Button onClick={handleSave}><Save size={13} /> Save Changes</Button>
                <Button variant="ghost" onClick={() => { setEditing(false); setForm({ ...profile }); }}>Cancel</Button>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Phone', value: profile.phone || 'Not set', icon: Phone },
                { label: 'Email', value: profile.email || 'Not set', icon: Mail },
                { label: 'Language', value: profile.language, icon: Globe },
                { label: 'District', value: profile.district || 'Not set', icon: MapPin },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <Icon size={14} className="text-[var(--text-light)]" />
                  <div>
                    <div className="text-[10px] text-[var(--text-light)] uppercase tracking-wider">{label}</div>
                    <div className="text-sm font-medium text-[var(--text-dark)]">{value}</div>
                  </div>
                </div>
              ))}

              {/* Notification badges */}
              <div className="md:col-span-2 flex flex-wrap gap-2">
                {[
                  { key: 'push', label: 'Push', icon: Bell },
                  { key: 'sms', label: 'SMS', icon: Smartphone },
                  { key: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                ].map(({ key, label, icon: Icon }) => {
                  const active = profile.notifications[key as keyof typeof profile.notifications];
                  return (
                    <div key={key} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      active
                        ? 'bg-[var(--green-light)] text-[var(--green-primary)] border border-[var(--green-primary)]/20'
                        : 'bg-[var(--bg)] text-[var(--text-light)] border border-[var(--border)]'
                    }`}>
                      <Icon size={11} /> {label} {active ? '✓' : '✗'}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Farm stats */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[var(--text-dark)]">Farm Overview</h3>
          {farms.length === 0 && (
            <Link to="/onboarding"
              className="flex items-center gap-1 text-xs font-semibold text-[var(--green-primary)] hover:text-[#1B5E20] transition-colors">
              Add first farm <ChevronRight size={12} />
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Total Farms"       value={farms.length}                icon={MapPin}     color="#2E7D32" />
          <StatCard label="Total Area (acres)" value={totalArea.toFixed(1)}       icon={Layers}     color="#2563EB" />
          <StatCard label="Primary Crop"       value={primaryCrop}                icon={Leaf}       color="#D97706" />
          <StatCard label="Avg Risk Score"     value={`${avgRisk}%`}              icon={TrendingUp} color="#DC2626" />
        </div>
      </div>

      {/* Disease scan summary */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-[var(--text-dark)] flex items-center gap-2">
            <Leaf size={15} className="text-[var(--green-primary)]" /> Activity Summary
          </h3>
          <Link to="/disease" className="text-xs font-semibold text-[var(--green-primary)] flex items-center gap-1 hover:text-[#1B5E20]">
            <ExternalLink size={11} /> View all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Disease Scans',    value: diseaseScans.length,                                   color: '#DC2626' },
            { label: 'Treated',          value: diseaseScans.filter(s => s.treated).length,            color: '#16A34A' },
            { label: 'Alerts Received',  value: 5,                                                     color: '#D97706' },
            { label: 'Reports Generated', value: 2,                                                    color: '#7C3AED' },
          ].map(({ label, value, color }) => (
            <div key={label} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-center">
              <div className="text-2xl font-black" style={{ fontFamily: 'Manrope', color }}>{value}</div>
              <div className="text-[10px] text-[var(--text-light)] mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Irrigation breakdown */}
      <AnimatePresence>
        {farms.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
            <h3 className="text-sm font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
              <Droplets size={15} className="text-blue-500" /> Irrigation Methods Across Farms
            </h3>
            <div className="space-y-3">
              {Object.entries(
                farms.reduce((acc, f) => ({ ...acc, [f.irrigationType]: (acc[f.irrigationType] ?? 0) + 1 }), {} as Record<string, number>)
              ).map(([type, count]) => (
                <div key={type}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[var(--text-dark)]">{type}</span>
                    <span className="text-[var(--text-light)]">{count} farm{count > 1 ? 's' : ''}</span>
                  </div>
                  <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(count / farms.length) * 100}%` }}
                      transition={{ duration: 0.8 }} className="h-full rounded-full bg-blue-500" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick links */}
      <div className="bg-white rounded-2xl border border-[var(--border)] shadow-sm p-5">
        <h3 className="text-sm font-bold text-[var(--text-dark)] mb-3">Quick Links</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {[
            { label: 'My Farms',       to: '/farms',      color: '#2E7D32' },
            { label: 'Disease Scans',  to: '/disease',    color: '#DC2626' },
            { label: 'AI Predictions', to: '/prediction', color: '#7C3AED' },
            { label: 'Weather',        to: '/weather',    color: '#2563EB' },
            { label: 'Reports',        to: '/reports',    color: '#D97706' },
            { label: 'AgroBot',        to: '/assistant',  color: '#0891B2' },
          ].map(({ label, to, color }) => (
            <Link key={to} to={to}
              className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] hover:border-[var(--green-secondary)] hover:bg-[var(--green-light)] transition-all group">
              <span className="text-sm font-medium text-[var(--text-mid)] group-hover:text-[var(--green-primary)]">{label}</span>
              <ChevronRight size={13} style={{ color }} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
