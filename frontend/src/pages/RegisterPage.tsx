import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon } from 'lucide-react';
import { ApiError } from '../api/client';
import { CustomButton } from '../components/ui/CustomButton';
import { CustomInput } from '../components/ui/CustomInput';
import { useToast } from '../components/ui/ToastProvider';
import { useAuth } from '../context/AuthContext';
import { AuthShowcase } from '../features/auth/AuthShowcase';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      showToast('Account created! Welcome to StagePass.', 'success');
      navigate('/');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to register';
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Create your account</h1>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            Join StagePass to book live concerts, conferences, sports, and theatre.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <CustomInput
            id="reg-name"
            label="Full Name"
            placeholder="Jordan Vance"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<UserIcon className="w-4 h-4" />}
          />

          <CustomInput
            id="reg-email"
            label="Email Address"
            type="email"
            placeholder="jordan@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="w-4 h-4" />}
          />

          <CustomInput
            id="reg-password"
            label="Password (min. 8 chars)"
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
            Create account
          </CustomButton>
        </form>

        <p className="mt-6 text-center text-sm text-[#9CA3AF]">
          Already registered?{' '}
          <Link to="/login" className="text-[#F27D49] hover:text-[#E86A33] font-medium">
            Sign in
          </Link>
        </p>
      </div>

      <AuthShowcase />
    </div>
  );
}
