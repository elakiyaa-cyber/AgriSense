// Backward-compatible wrapper — delegates to the new Card component
import Card from './Card';
import { type ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: string;
  hover?: boolean;
  delay?: number;
  onClick?: () => void;
}

export default function GlassCard({ children, className = '', hover = true, delay = 0, onClick }: GlassCardProps) {
  return (
    <Card hover={hover} delay={delay} onClick={onClick} className={className}>
      {children}
    </Card>
  );
}
