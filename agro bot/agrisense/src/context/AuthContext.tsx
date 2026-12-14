import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  state: string;
  joinedAt: string;
  avatar?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (name: string, email: string, phone: string, password: string, state: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateAvatar: (url: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function loadUser(): AuthUser | null {
  try { const raw = localStorage.getItem('agrisense_auth_user'); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function saveUser(u: AuthUser | null) {
  try { u ? localStorage.setItem('agrisense_auth_user', JSON.stringify(u)) : localStorage.removeItem('agrisense_auth_user'); } catch {}
}
function loadAccounts(): Record<string, { hash: string; user: AuthUser }> {
  try { const raw = localStorage.getItem('agrisense_accounts'); return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
function saveAccounts(a: Record<string, { hash: string; user: AuthUser }>) {
  try { localStorage.setItem('agrisense_accounts', JSON.stringify(a)); } catch {}
}
// Simple hash — not for production, just for demo
function hashPass(p: string) { let h = 0; for (const c of p) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadUser);

  const signup = useCallback(async (name: string, email: string, phone: string, password: string, state: string) => {
    await new Promise(r => setTimeout(r, 600));
    const accounts = loadAccounts();
    const key = email.toLowerCase().trim();
    if (accounts[key]) return { ok: false, error: 'Account already exists. Please log in.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    const newUser: AuthUser = {
      id: `user_${Date.now()}`, name: name.trim(), email: key, phone, state,
      joinedAt: new Date().toISOString(),
    };
    accounts[key] = { hash: hashPass(password), user: newUser };
    saveAccounts(accounts);
    saveUser(newUser);
    setUser(newUser);
    return { ok: true };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await new Promise(r => setTimeout(r, 600));
    const accounts = loadAccounts();
    const key = email.toLowerCase().trim();
    const record = accounts[key];
    if (!record) return { ok: false, error: 'No account found. Please sign up.' };
    if (record.hash !== hashPass(password)) return { ok: false, error: 'Incorrect password.' };
    saveUser(record.user);
    setUser(record.user);
    return { ok: true };
  }, []);

  const logout = useCallback(() => { saveUser(null); setUser(null); }, []);

  const updateAvatar = useCallback((url: string) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, avatar: url };
      saveUser(updated);
      // Also update in accounts
      const accounts = loadAccounts();
      const key = updated.email;
      if (accounts[key]) { accounts[key].user = updated; saveAccounts(accounts); }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, updateAvatar }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
