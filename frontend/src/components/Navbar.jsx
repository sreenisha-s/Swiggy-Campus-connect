import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  Menu,
  X,
  Sparkles,
  Users,
  Clock,
  Wallet,
  UserCircle2,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { student, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home', icon: null },
    { to: '/budgetbite', label: 'BudgetBite', icon: Wallet },
    { to: '/groupsaver', label: 'GroupSaver', icon: Users },
    { to: '/lunchsync', label: 'LunchSync', icon: Clock },
    { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F2]/92 backdrop-blur-md border-b border-orange-100/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="h-10 w-10 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-sm group-hover:bg-brand-600 transition-colors">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block font-extrabold text-base tracking-tight text-charcoal">
                Swiggy <span className="text-brand-600">Campus Connect</span>
              </span>
              <span className="block text-[11px] font-medium text-gray-500">
                BIT Sathy • Hostel Food Companion
              </span>
            </div>
          </Link>

          {/* Center Capsule Nav (Inspired by Reference) */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-white/95 border border-orange-200/80 px-1.5 py-1 shadow-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-brand-500 text-white shadow-xs'
                        : 'text-gray-700 hover:text-brand-600 hover:bg-orange-50'
                    }`
                  }
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Auth / Wallet Pill */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {student ? (
              <>
                <Link
                  to="/dashboard"
                  title="Campus Wallet & Rewards"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  ₹{student.walletBalance ?? 0} • {student.rewardPoints ?? 0} pts
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-gray-700 bg-white border border-orange-200 hover:bg-orange-50 transition-colors"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-brand-500" />
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-brand-500 text-white hover:bg-brand-600 transition-colors"
                >
                  <UserCircle2 className="h-3.5 w-3.5" />
                  {student.name.split(' ')[0]}
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-2 rounded-full text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-3.5 py-2 rounded-full text-xs font-bold text-charcoal bg-white border border-orange-200 hover:bg-orange-50 transition-colors"
                >
                  Join Campus
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-xs font-bold bg-brand-500 text-white hover:bg-brand-600 shadow-sm transition-colors"
                >
                  BIT Student Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-orange-50"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-orange-100 px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive ? 'bg-brand-50 text-brand-600' : 'text-gray-700 hover:bg-orange-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-orange-100 flex flex-col gap-2">
            {student ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-orange-50 text-charcoal"
                >
                  Dashboard (Wallet: ₹{student.walletBalance ?? 0})
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-brand-700 bg-brand-50"
                >
                  Profile ({student.name.split(' ')[0]})
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left text-red-600 hover:bg-red-50"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-center border border-orange-200 text-charcoal"
                >
                  BIT Student Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-center bg-brand-500 text-white"
                >
                  Create Student Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
