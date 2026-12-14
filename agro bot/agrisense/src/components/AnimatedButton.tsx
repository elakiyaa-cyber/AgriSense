// Backward-compatible wrapper — delegates to the new Button component
import Button from './Button';
import { type ReactNode } from 'react';

interface AnimatedButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

const variantMap: Record<string, 'primary' | 'outline' | 'ghost' | 'danger'> = {
  primary: 'primary', secondary: 'outline', ghost: 'ghost', danger: 'danger',
};

export default function AnimatedButton({ children, variant = 'primary', ...props }: AnimatedButtonProps) {
  return <Button variant={variantMap[variant] ?? 'primary'} {...props}>{children}</Button>;
}
