import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { ApiError } from '../api/client';
import { CustomButton } from '../components/ui/CustomButton';
import { CustomInput } from '../components/ui/CustomInput';
import { useToast } from '../components/ui/ToastProvider';
import { useAuth } from '../context/AuthContext';
import { AuthShowcase } from '../features/auth/AuthShowcase';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      showToast('Welcome back to StagePass', 'success');
      navigate('/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-16 grid lg:grid-cols-2 gap-8 items-stretch">
      <div className="rounded-3xl bg-[#161A23] border border-white/[0.08] p-8 sm:p-10 flex flex-col justify-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Sign in to StagePass</h1>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            Access upcoming events, manage your bookings, and reserve seats.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <CustomInput
            id="login-email"
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="w-4 h-4" />}
          />

          <CustomInput
            id="login-password"
            label="Password"
            type="password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock className="w-4 h-4" />}
          />

          {error && (
            <div className="rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 px-4 py-3 text-xs text-[#FB7185]">
              {error}
            </div>
          )}

          <CustomButton type="submit" variant="primary" size="lg" loading={loading} className="w-full">
            Sign in
          </CustomButton>
        </form>

        <p className="mt-6 text-center text-sm text-[#9CA3AF]">
          New here?{' '}
          <Link to="/register" className="text-[#F27D49] hover:text-[#E86A33] font-medium">
            Create an account
          </Link>
        </p>
      </div>

      <AuthShowcase />
    </div>
  );
}
