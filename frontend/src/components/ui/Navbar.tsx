import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CustomButton } from './CustomButton';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#E86A33]/15 text-[#F27D49] border border-[#E86A33]/25'
        : 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.05] border border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0B0D11]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E86A33] to-[#B84514] flex items-center justify-center shadow-[0_0_20px_-4px_rgba(232,106,51,0.6)]">
            <Ticket className="w-5 h-5 text-white -rotate-12 group-hover:rotate-0 transition-transform" />
          </div>
          <div>
            <span className="font-display font-extrabold text-lg tracking-tight text-white">
              StagePass
            </span>
          </div>
        </Link>

        {isAuthenticated && (
          <nav className="flex items-center gap-1.5">
            <NavLink to="/" className={navLinkClass}>
              <CalendarDays className="w-4 h-4" />
              <span className="hidden sm:inline">Events</span>
            </NavLink>
            <NavLink to="/bookings" className={navLinkClass}>
              <Ticket className="w-4 h-4" />
              <span className="hidden sm:inline">My Bookings</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline">Admin</span>
              </NavLink>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#161A23] border border-white/[0.07]">
                <div className="w-6 h-6 rounded-full bg-[#E86A33]/20 text-[#F27D49] flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-medium text-[#E5E7EB]">{user.name}</span>
                {isAdmin && (
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#E86A33]/20 text-[#F27D49]">
                    Admin
                  </span>
                )}
              </div>
              <CustomButton
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                icon={<LogOut className="w-4 h-4" />}
              >
                <span className="hidden sm:inline">Sign out</span>
              </CustomButton>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <CustomButton variant="ghost" size="sm">
                  Sign in
                </CustomButton>
              </Link>
              <Link to="/register">
                <CustomButton variant="primary" size="sm">
                  Create account
                </CustomButton>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
