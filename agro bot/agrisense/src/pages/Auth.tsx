import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Leaf, Eye, EyeOff, User, Mail, Phone, MapPin,
  CheckCircle, ArrowRight, Globe, Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const STATES = ['Tamil Nadu','Maharashtra','Punjab','Gujarat','Karnataka','Andhra Pradesh',
  'Telangana','Rajasthan','Uttar Pradesh','Madhya Pradesh','West Bengal','Bihar'];

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 flex items-center gap-1"><span>•</span>{error}</p>}
    </div>
  );
}

function Input({
  type = 'text', value, onChange, placeholder, icon: Icon, error, right
}: {
  type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; icon?: any; error?: boolean; right?: React.ReactNode;
}) {
  return (
    <div className="relative">
      {Icon && <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />}
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className={`w-full border rounded-xl py-2.5 text-sm transition-all focus:outline-none focus:ring-2 ${
          Icon ? 'pl-9' : 'pl-3.5'} ${right ? 'pr-10' : 'pr-3.5'} ${
          error ? 'border-red-400 focus:ring-red-200 bg-red-50' : 'border-gray-200 focus:ring-green-200 focus:border-green-400 bg-white'
        }`}
      />
      {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
    </div>
  );
}

export default function AuthPage() {
  const navigate    = useNavigate();
  const { login, signup } = useAuth();
  const { success, error: toastErr } = useToast();
  const [mode, setMode]         = useState<'login' | 'signup'>('login');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [done, setDone]         = useState(false);

  // Login fields
  const [email, setEmail]     = useState('');
  const [password, setPass]   = useState('');

  // Signup extra fields
  const [name, setName]       = useState('');
  const [phone, setPhone]     = useState('');
  const [state, setState]     = useState('Tamil Nadu');

  // Errors
  const [errors, setErrors]   = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) e.email = 'Valid email required';
    if (!password || password.length < 6) e.password = 'Password must be 6+ characters';
    if (mode === 'signup') {
      if (!name.trim() || name.trim().length < 2) e.name = 'Full name required';
      if (!phone.trim() || !/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) e.phone = 'Valid 10-digit mobile required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const result = mode === 'login'
      ? await login(email, password)
      : await signup(name, email, phone, password, state);
    setLoading(false);
    if (!result.ok) { toastErr(mode === 'login' ? 'Login Failed' : 'Sign Up Failed', result.error); return; }
    setDone(true);
    success(mode === 'login' ? 'Welcome back!' : 'Account created!', 'Redirecting to dashboard…');
    setTimeout(() => navigate('/dashboard'), 1200);
  };

  const tryDemo = async () => {
    setLoading(true);
    // Create / login demo account
    const demoEmail = 'demo@agrisense.app';
    const demoPass  = 'demo123';
    let result = await login(demoEmail, demoPass);
    if (!result.ok) result = await signup('Demo Farmer', demoEmail, '9876543210', demoPass, 'Tamil Nadu');
    setLoading(false);
    if (result.ok) { success('Demo Mode Active', 'Exploring with sample farm data.'); navigate('/dashboard'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e8f5e9] via-[#f0fdf4] to-[#dcfce7] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-[#2E7D32] flex items-center justify-center shadow-lg">
            <Leaf size={20} className="text-white" />
          </div>
          <div>
            <div className="text-xl font-black text-[#1B5E20]" style={{ fontFamily: 'Manrope' }}>AgriSense</div>
            <div className="text-[10px] text-green-600 font-semibold -mt-0.5">AI-Powered Farm Intelligence</div>
          </div>
        </div>

        <motion.div
          layout
          className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-green-100"
        >
          {/* Tab switcher */}
          <div className="flex border-b border-gray-100">
            {(['login', 'signup'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setErrors({}); }}
                className={`flex-1 py-4 text-sm font-bold transition-all ${
                  mode === m
                    ? 'text-[#2E7D32] border-b-2 border-[#2E7D32] bg-green-50/50'
                    : 'text-gray-400 hover:text-gray-600'
                }`}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div key="done" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={36} className="text-green-600" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900" style={{ fontFamily: 'Manrope' }}>
                    {mode === 'login' ? 'Welcome back!' : 'Account Created!'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">Redirecting to dashboard…</p>
                </motion.div>
              ) : (
                <motion.form key={mode} initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit} className="space-y-4" noValidate>

                  <div className="mb-2">
                    <h2 className="text-lg font-black text-gray-900" style={{ fontFamily: 'Manrope' }}>
                      {mode === 'login' ? 'Sign in to your farm' : 'Start farming smarter'}
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {mode === 'login' ? 'Access your AI-powered farm dashboard' : 'Free forever — no credit card needed'}
                    </p>
                  </div>

                  {mode === 'signup' && (
                    <Field label="Full Name" error={errors.name}>
                      <Input value={name} onChange={setName} placeholder="Ravi Kumar" icon={User} error={!!errors.name} />
                    </Field>
                  )}

                  <Field label="Email Address" error={errors.email}>
                    <Input value={email} onChange={setEmail} placeholder="your@email.com" icon={Mail}
                      type="email" error={!!errors.email} />
                  </Field>

                  {mode === 'signup' && (
                    <Field label="Mobile Number" error={errors.phone}>
                      <Input value={phone} onChange={setPhone} placeholder="98765 43210" icon={Phone}
                        type="tel" error={!!errors.phone} />
                    </Field>
                  )}

                  <Field label="Password" error={errors.password}>
                    <Input value={password} onChange={setPass} placeholder="Minimum 6 characters"
                      type={showPass ? 'text' : 'password'} icon={Lock} error={!!errors.password}
                      right={
                        <button type="button" onClick={() => setShowPass(v => !v)}
                          className="text-gray-400 hover:text-gray-600 transition-colors">
                          {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      }
                    />
                  </Field>

                  {mode === 'signup' && (
                    <Field label="State">
                      <div className="relative">
                        <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        <select value={state} onChange={e => setState(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl pl-9 pr-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400">
                          {STATES.map(s => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                    </Field>
                  )}

                  <button type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2E7D32] text-white font-bold text-sm hover:bg-[#1B5E20] disabled:opacity-60 transition-all shadow-md hover:shadow-lg active:scale-[0.98] mt-2">
                    {loading ? (
                      <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                      {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                    ) : (
                      <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={16} /></>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-gray-100" />
                    <span className="text-xs text-gray-400 font-medium">or</span>
                    <div className="flex-1 h-px bg-gray-100" />
                  </div>

                  {/* Demo login */}
                  <button type="button" onClick={tryDemo} disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-green-300 text-green-700 font-semibold text-sm hover:bg-green-50 transition-all">
                    <Globe size={15} /> Try Demo Farm — No Account Needed
                  </button>

                  {mode === 'login' && (
                    <p className="text-center text-xs text-gray-400">
                      No account yet?{' '}
                      <button type="button" onClick={() => setMode('signup')} className="text-[#2E7D32] font-bold hover:underline">
                        Sign up free
                      </button>
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Trust signals */}
        <div className="flex justify-center gap-6 mt-5">
          {[['🌾', '12,400+ farms'], ['🔒', 'Secure & private'], ['🤖', 'AI-powered']].map(([e, l]) => (
            <div key={l} className="flex items-center gap-1.5 text-[10px] text-green-700 font-medium">
              <span>{e}</span>{l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
