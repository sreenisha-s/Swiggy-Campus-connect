import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles, AlertCircle, MapPin, Store, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { foodApi } from '../services/api';

const COLLEGE_OPTIONS = [
  'Bannari Amman Institute of Technology',
  'Kongu Engineering College',
  'PSG College of Technology',
  'Karpagam College',
  'Sri Krishna College of Technology',
  'NIT Surathkal',
  'NIT Trichy',
  'IIT Bombay',
  'VIT Vellore',
  'BITS Pilani',
  'SRM Chennai',
  'Delhi University',
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCollege, setSelectedCollege] = useState(COLLEGE_OPTIONS[0]);
  const [customCollege, setCustomCollege] = useState('');
  const [detectedHotels, setDetectedHotels] = useState([]);
  const [loadingHotels, setLoadingHotels] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const activeCollege =
    selectedCollege === '__custom__' ? customCollege.trim() : selectedCollege;

  useEffect(() => {
    if (!activeCollege) {
      setDetectedHotels([]);
      return;
    }
    setLoadingHotels(true);
    foodApi
      .restaurants({ college: activeCollege })
      .then((res) => setDetectedHotels(res.data.restaurants || []))
      .catch(() => setDetectedHotels([]))
      .finally(() => setLoadingHotels(false));
  }, [activeCollege]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password, college: activeCollege });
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
      await demoLogin(activeCollege);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Form */}
        <div className="lg:col-span-6 card-surface p-7 sm:p-8">
          <div className="text-center mb-6">
            <div className="h-12 w-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
              <LogIn className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-charcoal">Student Login</h1>
            <p className="text-sm text-gray-500 mt-1">
              Choose your college to detect nearby hotels and sign in.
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
                Select Your College
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-brand-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={selectedCollege}
                  onChange={(e) => setSelectedCollege(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                >
                  {COLLEGE_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="__custom__">Other College (Type Name)</option>
                </select>
              </div>
            </div>

            {selectedCollege === '__custom__' && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Enter College Name
                </label>
                <input
                  type="text"
                  required
                  value={customCollege}
                  onChange={(e) => setCustomCollege(e.target.value)}
                  placeholder="Type your college name..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Campus Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@campus.edu"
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
            Quick Demo Login with Selected College
          </button>

          <p className="mt-6 text-center text-sm text-gray-600">
            New to Campus Connect?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Create Student Account
            </Link>
          </p>
        </div>

        {/* Detected Nearby Hotels Preview */}
        <div className="lg:col-span-6 card-surface p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                Live Campus Hotel Detection (Demo)
              </span>
              <h2 className="font-bold text-lg text-charcoal flex items-center gap-2 mt-0.5">
                <Store className="h-5 w-5 text-brand-500" />
                Nearby Hotels: {activeCollege || 'Select a College'}
              </h2>
            </div>
          </div>

          {loadingHotels ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Detecting nearby hotels...
            </p>
          ) : detectedHotels.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Select or type a college name to preview nearby hotels.
            </p>
          ) : (
            <div className="space-y-3">
              {detectedHotels.map((hotel) => (
                <div
                  key={hotel.restaurantId}
                  className="p-3.5 rounded-xl border border-orange-100 bg-[#FFFBF7] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-charcoal">{hotel.name}</span>
                    {hotel.rating && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                        ★ {hotel.rating}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">{hotel.cuisine}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 mt-1">
                    <span className="text-brand-600 font-semibold flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {hotel.campusDistance}
                    </span>
                    {hotel.priceRange && <span>Price: {hotel.priceRange}</span>}
                    {hotel.timings && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {hotel.timings}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2">
            <Link
              to={`/budgetbite?college=${encodeURIComponent(activeCollege)}`}
              className="block w-full text-center py-2.5 px-4 rounded-xl bg-charcoal text-white text-xs font-bold hover:bg-black/80 transition-colors"
            >
              Browse Affordable Food near {activeCollege || 'Campus'} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
