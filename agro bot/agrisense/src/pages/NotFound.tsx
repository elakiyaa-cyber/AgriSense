import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Leaf } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center mx-auto mb-6 shadow-lg">
          <Leaf size={36} className="text-white" strokeWidth={1.5} />
        </div>
        <div className="text-7xl font-black text-[var(--green-primary)] mb-3" style={{ fontFamily: 'Manrope' }}>
          404
        </div>
        <h2 className="text-xl font-bold text-[var(--text-dark)] mb-2">Page not found</h2>
        <p className="text-sm text-[var(--text-light)] leading-relaxed mb-8">
          This field doesn't exist in our system. Let's get you back to your farm dashboard.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/dashboard"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--green-primary)] text-white text-sm font-semibold hover:bg-[#1B5E20] transition-all shadow-sm">
            <Home size={15} /> Go to Dashboard
          </Link>
          <button onClick={() => window.history.back()}
            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-mid)] hover:bg-[var(--bg)] transition-all">
            <ArrowLeft size={15} /> Go Back
          </button>
        </div>
      </motion.div>
    </div>
  );
}
