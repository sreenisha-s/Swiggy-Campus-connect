import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  Users,
  Clock,
  Sparkles,
  ArrowRight,
  Utensils,
  CheckCircle2,
  Tag,
  Award,
  Flame,
  Coffee,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { foodApi } from '../services/api';
import heroCampusFood from '../assets/hero-campus-food.jpg';
import FoodCard from '../components/FoodCard';
import QuickOrderModal from '../components/QuickOrderModal';

export default function HomePage() {
  const { student } = useAuth();
  const navigate = useNavigate();
  const [quickPicks, setQuickPicks] = useState([]);
  const [loadingPicks, setLoadingPicks] = useState(true);
  const [orderItem, setOrderItem] = useState(null);

  useEffect(() => {
    foodApi
      .discover({ maxTotal: 250 })
      .then((res) => setQuickPicks((res.data.items || []).slice(0, 6)))
      .catch(() => setQuickPicks([]))
      .finally(() => setLoadingPicks(false));
  }, []);

  const quickCategories = [
    { label: 'Under ₹150 Meals', to: '/budgetbite?budgetRange=100-150', icon: Wallet },
    { label: 'College Canteens', to: '/budgetbite', icon: Coffee },
    { label: 'Veg Specials', to: '/budgetbite?dietary=veg', icon: Utensils },
    { label: 'Biryani & Non-Veg', to: '/budgetbite?dietary=non-veg', icon: Flame },
    { label: 'GroupSaver (3–5)', to: '/groupsaver', icon: Users },
    { label: 'LunchSync Slots', to: '/lunchsync', icon: Clock },
  ];

  const features = [
    {
      title: 'BudgetBite & Canteens',
      subtitle: 'Canteens + Nearby Hotels',
      description:
        'Order directly from BIT Main Campus Canteen, Hostel Night Cafeteria, or nearby hotels with ₹45–₹500 transparent pricing.',
      icon: Wallet,
      to: '/budgetbite',
      color: 'bg-orange-50 text-brand-600',
    },
    {
      title: 'Coupons & Campus Wallet',
      subtitle: 'First-Order & Repeat Cashback',
      description:
        'Use FIRSTBIT30 for ₹30 off your first order, CANTEEN10 for canteen snacks, and save 10% cashback on repeat orders into your Wallet.',
      icon: Tag,
      to: '/budgetbite',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'GroupSaver (3–5 Friends)',
      subtitle: 'Transparent Fee Splitting',
      description:
        'Create a group code, invite hostelmates, add individual items, and split delivery & platform fees equally.',
      icon: Users,
      to: '/groupsaver',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      title: 'LunchSync & Rewards',
      subtitle: 'Sync Lunch + Earn Points',
      description:
        'Coordinate your 12:00–2:00 PM lunch window with friends and earn Student Reward Points to unlock Campus Foodie tiers.',
      icon: Award,
      to: '/lunchsync',
      color: 'bg-purple-50 text-purple-700',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'See & Order in 1 Tap',
      desc: 'Browse BIT Campus Canteens and nearby hotels right on the screen and click Order Now—no hunting around.',
    },
    {
      step: '02',
      title: 'Apply Coupons & Save to Wallet',
      desc: 'Claim FIRSTBIT30 on your first order and automatically earn 10% Repeat Order Cashback in your Campus Wallet.',
    },
    {
      step: '03',
      title: 'Group Up & Earn Rewards',
      desc: 'Order solo or split delivery with 3–5 friends in GroupSaver while collecting Student Reward Points.',
    },
  ];

  return (
    <div>
      {/* Full-Bleed Illustrated Hero (Inspired by Reference) */}
      <section className="relative overflow-hidden border-b border-orange-100 bg-[#FFF9F2]">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroCampusFood})` }}
        />
        {/* Warm cream gradient overlay so left text is crisp and right artwork shines */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF9F2]/95 via-[#FFF9F2]/85 to-[#FFF9F2]/20 lg:via-[#FFF9F2]/75 lg:to-transparent" />

        {/* Extra Live Animated Rising Steam / Smoke from Biryani, Dosa & Filter Coffee */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[60%] overflow-hidden"
        >
          {/* Biryani Pot Steam (2 layered plumes) */}
          <svg
            viewBox="0 0 120 180"
            className="steam-wisp absolute right-[32%] bottom-[38%] w-28 h-44 text-white/90 blur-[2px]"
            fill="none"
          >
            <path
              d="M55 165 C32 128, 82 102, 48 66 C26 42, 74 20, 56 5"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 120 180"
            className="steam-wisp-delay-1 absolute right-[26%] bottom-[42%] w-24 h-40 text-orange-50/85 blur-[3px]"
            fill="none"
          >
            <path
              d="M60 165 C84 125, 34 98, 68 62 C88 38, 40 18, 60 5"
              stroke="currentColor"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </svg>
          {/* Masala Dosa & Sambar Steam */}
          <svg
            viewBox="0 0 120 180"
            className="steam-wisp-delay-2 absolute right-[16%] bottom-[30%] w-24 h-36 text-white/85 blur-[2.5px]"
            fill="none"
          >
            <path
              d="M58 165 C36 132, 80 102, 52 70 C30 44, 76 22, 58 6"
              stroke="currentColor"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 120 180"
            className="steam-wisp-delay-3 absolute right-[38%] bottom-[30%] w-20 h-32 text-white/80 blur-[3px]"
            fill="none"
          >
            <path
              d="M55 165 C76 130, 34 102, 60 70 C78 46, 42 24, 58 8"
              stroke="currentColor"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </svg>
          {/* Filter Coffee Tumbler Steam (2 extra plumes) */}
          <svg
            viewBox="0 0 120 180"
            className="steam-wisp absolute right-[8%] bottom-[36%] w-20 h-36 text-white/90 blur-[2px]"
            fill="none"
          >
            <path
              d="M58 165 C42 132, 76 105, 52 70 C36 45, 72 22, 58 5"
              stroke="currentColor"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 120 180"
            className="steam-wisp-delay-1 absolute right-[5%] bottom-[34%] w-16 h-32 text-orange-50/85 blur-[2.5px]"
            fill="none"
          >
            <path
              d="M62 165 C78 132, 42 104, 64 70 C80 46, 46 22, 60 6"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-orange-200 text-xs font-bold text-brand-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-brand-500" />
              Bannari Amman Institute of Technology • Campus Food Companion
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-charcoal leading-[1.08]">
              Good Food. <span className="text-brand-600">Smart Groups.</span> Student Budgets.
            </h1>

            <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-medium bg-white/60 backdrop-blur-xs rounded-2xl p-4 border border-orange-100/80">
              Order in 1 tap from <strong>BIT Main Campus Canteen, Hostel Night Cafeteria</strong>,
              and nearby Sathyamangalam hotels. Claim <strong>FIRSTBIT30</strong> on your first order,
              save <strong>10% Repeat Cashback</strong> in your Campus Wallet, and split delivery
              with friends in <strong>GroupSaver</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/budgetbite"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-brand-500 text-white font-bold text-sm sm:text-base shadow-md hover:bg-brand-600 transition-colors"
              >
                Find Affordable Food <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={student ? '/dashboard' : '/groupsaver'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/95 border border-orange-200 text-charcoal font-bold text-sm sm:text-base hover:bg-orange-50 shadow-xs transition-colors"
              >
                <BookOpen className="h-4 w-4 text-brand-500" />
                {student ? 'My Wallet & Dashboard' : 'GroupSaver Orders'}
              </Link>
            </div>

            <div className="pt-1 flex flex-wrap gap-3 text-xs font-semibold text-gray-700">
              <span className="inline-flex items-center gap-1.5 bg-white/85 px-3 py-1 rounded-full border border-orange-100">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> First Order ₹30 Off (FIRSTBIT30)
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/85 px-3 py-1 rounded-full border border-orange-100">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> 10% Repeat Wallet Cashback
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 1-Click Quick Category Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                to={cat.to}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-orange-100 hover:border-brand-400 hover:shadow-sm transition-all text-xs font-bold text-charcoal"
              >
                <div className="h-8 w-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="truncate">{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Instant 1-Tap Ordering Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              1-Tap Ordering • No Searching Needed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
              Popular Right Now at BIT Canteens &amp; Nearby Hotels
            </h2>
          </div>
          <Link
            to="/budgetbite"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:underline"
          >
            See All Canteens &amp; Hotels <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingPicks ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-surface h-80 animate-pulse bg-orange-50/40" />
            ))}
          </div>
        ) : quickPicks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickPicks.map((item) => (
              <FoodCard
                key={item.itemId}
                item={item}
                onOrderNow={(it) => setOrderItem(it)}
                onAddToGroup={(it) =>
                  navigate(`/groupsaver?restaurantId=${it.restaurantId}&itemId=${it.itemId}`)
                }
              />
            ))}
          </div>
        ) : (
          <div className="card-surface p-8 text-center">
            <p className="text-sm text-gray-600 mb-3">
              Tap below to explore all BIT Sathy Canteens &amp; Nearby Hotels.
            </p>
            <Link
              to="/budgetbite"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-sm"
            >
              Open Food Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-extrabold text-charcoal">
            Built for Effortless Campus Ordering
          </h2>
          <p className="mt-2 text-gray-600 text-sm sm:text-base">
            Canteens, nearby hotels, coupons, wallet cashback, and group ordering in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.title}
                to={f.to}
                className="card-surface p-6 flex flex-col hover:border-brand-300 hover:shadow-md transition-all group"
              >
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg text-charcoal group-hover:text-brand-600 transition-colors">
                  {f.title}
                </h3>
                <p className="text-xs font-semibold text-gray-500 mb-2">{f.subtitle}</p>
                <p className="text-sm text-gray-600 leading-relaxed flex-1">{f.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-600">
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-white border-y border-orange-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-charcoal">How Campus Connect Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.step} className="rounded-2xl bg-[#FFFBF7] border border-orange-100 p-6">
                <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg bg-brand-500 text-white mb-4">
                  STEP {s.step}
                </span>
                <h3 className="font-bold text-lg text-charcoal mb-2">{s.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {orderItem && (
        <QuickOrderModal item={orderItem} onClose={() => setOrderItem(null)} />
      )}
    </div>
  );
}
