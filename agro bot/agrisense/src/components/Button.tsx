/**
 * Button component — clean, premium SaaS style
 */
import { motion } from 'framer-motion';
import { type ReactNode } from 'react';
import { Loader } from 'lucide-react';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'subtle';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
}

const variants = {
  primary: 'bg-[var(--green-primary)] text-white hover:bg-[#1B5E20] border border-transparent',
  outline: 'bg-transparent text-[var(--green-primary)] border border-[var(--green-primary)] hover:bg-[var(--green-light)]',
  ghost:   'bg-transparent text-[var(--text-mid)] border border-[var(--border)] hover:bg-black/4 hover:text-[var(--text-dark)]',
  danger:  'bg-red-600 text-white border border-transparent hover:bg-red-700',
  subtle:  'bg-[var(--green-light)] text-[var(--green-primary)] border border-[var(--green-secondary)]/25 hover:bg-[var(--green-secondary)]/20',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-10 gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm rounded-xl gap-2',
};

export default function Button({
  children, variant = 'primary', size = 'md', onClick, disabled, loading,
  className = '', type = 'button', fullWidth = false
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileHover={{ scale: disabled || loading ? 1 : 1.015, y: disabled || loading ? 0 : -1 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.985 }}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        relative inline-flex items-center justify-center font-semibold
        transition-all duration-200 overflow-hidden
        ${variants[variant]} ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${variant === 'primary' ? 'shadow-sm hover:shadow-md hover:shadow-[var(--green-primary)]/25' : ''}
        ${className}
      `}
    >
      {/* Shine overlay for primary */}
      {variant === 'primary' && !disabled && (
        <span className="absolute inset-0 overflow-hidden rounded-inherit pointer-events-none">
          <span className="btn-shine absolute inset-0" />
        </span>
      )}
      {loading ? <Loader size={13} className="animate-spin" /> : null}
      {children}
    </motion.button>
  );
}
