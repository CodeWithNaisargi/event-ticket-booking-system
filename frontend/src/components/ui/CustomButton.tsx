import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface CustomButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-[#E86A33] text-white hover:bg-[#F27D49] shadow-[0_0_24px_-6px_rgba(232,106,51,0.55)] border border-[#F27D49]/30',
  secondary:
    'bg-[#1C212D] text-[#F3F4F6] hover:bg-[#252B3B] border border-white/10 hover:border-white/20',
  ghost:
    'bg-transparent text-[#9CA3AF] hover:text-white hover:bg-white/[0.06] border border-transparent',
  danger:
    'bg-[#F43F5E]/15 text-[#FB7185] hover:bg-[#F43F5E]/25 border border-[#F43F5E]/30',
};

const sizeStyles: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-sm rounded-xl gap-2.5',
};

export function CustomButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  disabled,
  className = '',
  type = 'button',
  ...rest
}: CustomButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium tracking-tight transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#E86A33]/70 active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
