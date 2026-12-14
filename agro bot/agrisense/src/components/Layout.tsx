import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import {
  Plus, MapPin, Scan, MessageSquare, FileText, X
} from 'lucide-react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useApp } from '../context/AppContext';
import ErrorBoundary from './ErrorBoundary';

// Quick-action FAB items
const FAB_ITEMS = [
  { label: 'Add Farm',      icon: MapPin,        to: '/farms',     color: '#2E7D32' },
  { label: 'Scan Disease',  icon: Scan,          to: '/disease',   color: '#DC2626' },
  { label: 'Ask AgroBot',   icon: MessageSquare, to: '/assistant', color: '#2563EB' },
  { label: 'View Reports',  icon: FileText,      to: '/reports',   color: '#7C3AED' },
];

function FloatingActionButton() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Don't show on landing
  if (location.pathname === '/') return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
      {/* Quick action items */}
      <AnimatePresence>
        {open && (
          <>
            {FAB_ITEMS.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: 20, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.8 }}
                transition={{ delay: (FAB_ITEMS.length - 1 - i) * 0.06 }}
                className="flex items-center gap-2"
              >
                <span className="bg-white text-[var(--text-dark)] text-xs font-semibold px-3 py-1.5 rounded-xl shadow-md border border-[var(--border)] whitespace-nowrap">
                  {item.label}
                </span>
                <Link to={item.to} onClick={() => setOpen(false)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg text-white transition-all hover:scale-110"
                  style={{ background: item.color }}>
                  <item.icon size={17} strokeWidth={2} />
                </Link>
              </motion.div>
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Main FAB */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(v => !v)}
        className="w-13 h-13 rounded-2xl bg-[var(--green-primary)] text-white shadow-xl flex items-center justify-center transition-all hover:bg-[#1B5E20]"
        style={{ width: 52, height: 52 }}
        aria-label="Quick actions"
      >
        <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.2 }}>
          {open ? <X size={22} /> : <Plus size={22} />}
        </motion.div>
      </motion.button>
    </div>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const { sidebarOpen } = useApp();

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />
      <Sidebar />
      <motion.main
        id="main-content"
        animate={{ marginLeft: sidebarOpen ? '224px' : '0px' }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="pt-16 min-h-screen"
      >
        <div className="p-5 md:p-7 max-w-[1400px]">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </div>
      </motion.main>
      <FloatingActionButton />
    </div>
  );
}
