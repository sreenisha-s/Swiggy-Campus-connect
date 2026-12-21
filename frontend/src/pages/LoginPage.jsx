import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles, AlertCircle, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { foodApi } from '../services/api';
import CampusMapCard from '../components/CampusMapCard';

const CAMPUS_NAME = 'Bannari Amman Institute of Technology';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [detectedHotels, setDetectedHotels] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  useEffect(() => {
    foodApi
      .restaurants({ college: CAMPUS_NAME })
      .then((res) => setDetectedHotels(res.data.restaurants || []))
      .catch(() => setDetectedHotels([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password, college: CAMPUS_NAME });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin(CAMPUS_NAME);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Login Form */}
        <div className="lg:col-span-6 card-surface p-7 sm:p-8">
          <div className="text-center mb-6">
            <div className="h-12 w-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
              <LogIn className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-charcoal">Student Login</h1>
            <p className="text-sm text-gray-500 mt-1">
              Sign in for {CAMPUS_NAME}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Campus
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-orange-200 bg-orange-50/60 text-sm font-semibold text-charcoal">
                <MapPin className="h-4 w-4 text-brand-500 shrink-0" />
                <span>{CAMPUS_NAME}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Campus Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@bitsathy.ac.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium text-gray-400">OR</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl border border-brand-200 bg-brand-50 text-brand-700 font-semibold text-sm hover:bg-brand-100 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            Quick Demo Student Login (Aarav)
          </button>

          <p className="mt-6 text-center text-sm text-gray-600">
            New to Campus Connect?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Create Student Account
            </Link>
          </p>
        </div>

        {/* Right: College Map & Nearby Hotels */}
        <div className="lg:col-span-6 space-y-4">
          <CampusMapCard hotels={detectedHotels} />
          <Link
            to="/budgetbite"
            className="block w-full text-center py-3 px-4 rounded-xl bg-charcoal text-white text-xs font-bold hover:bg-black/80 transition-colors"
          >
            Browse Affordable Food near {CAMPUS_NAME} →
          </Link>
        </div>
      </div>
    </div>
  );
}
