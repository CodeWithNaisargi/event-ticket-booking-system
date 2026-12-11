import { InputHTMLAttributes, ReactNode, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface CustomInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  mono?: boolean;
}

export function CustomInput({
  label,
  error,
  icon,
  mono = false,
  type = 'text',
  className = '',
  id,
  ...rest
}: CustomInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
          {label}
        </label>
      )}
      <div
        className={`group flex items-center h-11 rounded-xl bg-[#11141B] border transition-all duration-150 px-3.5 ${
          error
            ? 'border-[#F43F5E]/70 focus-within:ring-2 focus-within:ring-[#F43F5E]/25'
            : 'border-white/10 hover:border-white/20 focus-within:border-[#E86A33] focus-within:ring-2 focus-within:ring-[#E86A33]/20'
        }`}
      >
        {icon && <span className="text-[#6B7280] group-focus-within:text-[#E86A33] mr-2.5 shrink-0">{icon}</span>}
        <input
          id={id}
          type={inputType}
          className={`w-full bg-transparent text-sm text-[#F3F4F6] placeholder:text-[#4B5563] outline-none ${
            mono ? 'font-mono' : ''
          } ${className}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="ml-2 text-[#6B7280] hover:text-[#D1D5DB] transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-[#FB7185]">{error}</p>}
    </div>
  );
}
