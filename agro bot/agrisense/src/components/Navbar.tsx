import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, NavLink } from 'react-router-dom';
import { Leaf, Bell, Menu, X, ChevronRight, ToggleRight, ToggleLeft, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { to: '/',           label: 'Home' },
  { to: '/dashboard',  label: 'Dashboard' },
  { to: '/prediction', label: 'AI Prediction' },
  { to: '/weather',    label: 'Weather' },
  { to: '/disease',    label: 'Disease Detection' },
  { to: '/market',     label: 'Market' },
];

export default function Navbar() {
  const { demoMode, setDemoMode, unreadAlerts, sidebarOpen, setSidebarOpen } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const isApp = !isLanding;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -64 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300 ${
          scrolled || isApp
            ? 'bg-white/95 backdrop-blur-lg border-b border-[var(--border)] shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="container-app h-full flex items-center justify-between gap-4">
          {/* Left */}
          <div className="flex items-center gap-3">
            {isApp && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-10 hover:bg-black/5 text-[var(--text-light)] transition-colors"
                aria-label="Toggle sidebar"
              >
                <Menu size={18} />
              </button>
            )}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-[var(--green-primary)] flex items-center justify-center shadow-sm">
                <Leaf size={15} className="text-white" />
              </div>
              <span className="font-bold text-[var(--text-dark)] text-sm tracking-tight" style={{ fontFamily: 'Manrope' }}>
                AgriSense
              </span>
            </Link>
          </div>

          {/* Center nav (landing only, desktop) */}
          {isLanding && (
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[var(--green-primary)] bg-[var(--green-light)]'
                        : 'text-[var(--text-mid)] hover:text-[var(--text-dark)] hover:bg-black/4'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Right */}
          <div className="flex items-center gap-2">
            {/* Demo toggle */}
            <button
              onClick={() => setDemoMode(!demoMode)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                demoMode
                  ? 'border-[var(--green-secondary)]/40 text-[var(--green-primary)] bg-[var(--green-light)]'
                  : 'border-[var(--border)] text-[var(--text-light)] hover:border-[var(--border-strong)]'
              }`}
            >
              {demoMode ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
              Demo
            </button>

            {isApp && (
              <Link to="/alerts" className="relative p-2 rounded-lg hover:bg-black/5 transition-colors">
                <Bell size={17} className="text-[var(--text-light)]" />
                {unreadAlerts > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                    {unreadAlerts}
                  </span>
                )}
              </Link>
            )}

            {isApp && (
              <Link to="/profile"
                className="w-7 h-7 rounded-full bg-[var(--green-primary)] flex items-center justify-center hover:bg-[#1B5E20] transition-colors shadow-sm"
                title="My Profile">
                <User size={13} className="text-white" />
              </Link>
            )}

            {isLanding && (
              <Link to="/dashboard" className="btn-primary btn-shine relative hidden sm:inline-flex items-center gap-1.5">
                Get Started <ChevronRight size={14} />
              </Link>
            )}

            {/* Mobile menu toggle */}
            {isLanding && (
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-black/5 text-[var(--text-mid)]"
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && isLanding && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 left-0 right-0 z-40 navbar-glass border-b border-[var(--border)] p-4 space-y-1 md:hidden"
          >
            {NAV_LINKS.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--green-primary)] bg-[var(--green-light)]'
                      : 'text-[var(--text-mid)] hover:bg-black/4'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn-primary w-full flex items-center justify-center gap-1.5">
                Get Started <ChevronRight size={14} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
