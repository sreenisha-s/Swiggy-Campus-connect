import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  Users,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Utensils,
  CheckCircle2,
  Tag,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { foodApi } from '../services/api';
import FoodCard from '../components/FoodCard';
import QuickOrderModal from '../components/QuickOrderModal';

export default function HomePage() {
  const { student } = useAuth();
  const navigate = useNavigate();
  const [quickPicks, setQuickPicks] = useState([]);
  const [orderItem, setOrderItem] = useState(null);

  useEffect(() => {
    foodApi
      .discover({ maxTotal: 250 })
      .then((res) => setQuickPicks((res.data.items || []).slice(0, 6)))
      .catch(() => setQuickPicks([]));
  }, []);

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
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-[#FFFBF7] to-orange-100/50 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-orange-200 text-xs font-semibold text-brand-700 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-brand-500" />
                Bannari Amman Institute of Technology • Hostel Food Companion
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-charcoal leading-[1.1]">
                Good Food. <span className="text-brand-500">Smart Groups.</span> Student Budgets.
              </h1>

              <p className="text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
                Order in 1 tap from <strong>BIT Canteens, Hostel Night Cafeteria</strong>, and nearby
                hotels—with <strong>First-Order Offers</strong>, <strong>Repeat-Order Wallet Cashback</strong>,
                and <strong>Student Rewards</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/budgetbite"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-500 text-white font-bold text-sm sm:text-base shadow-md hover:bg-brand-600 transition-colors"
                >
                  Find Affordable Food <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={student ? '/dashboard' : '/login'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-orange-200 text-charcoal font-bold text-sm sm:text-base hover:bg-orange-50 transition-colors"
                >
                  {student ? 'My Wallet & Dashboard' : 'Student Login'}
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap gap-5 text-xs font-medium text-gray-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> First Order ₹30 Off (FIRSTBIT30)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 10% Repeat Cashback in Wallet
                </span>
              </div>
            </div>

            {/* Hero Summary Card */}
            <div className="lg:col-span-5">
              <div className="card-surface p-6 sm:p-7 space-y-5 bg-white/95">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Campus Research Grounding
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-brand-700">
                    ~50–100 Hostel Students
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Designed around qualitative insights from approximately 50–100 hostel students:
                </p>
                <ul className="space-y-3 text-sm text-charcoal">
                  <li className="flex items-start gap-2.5">
                    <Utensils className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                    <span>Typical student spending sits between ₹100–₹300 per order, plus ₹45–₹95 canteen bites.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Users className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                    <span>Students frequently coordinate in groups of 3–5 to manage delivery charges.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-brand-500 mt-0.5 shrink-0" />
                    <span>Lunch is a peak ordering window where waiting time matters most.</span>
                  </li>
                </ul>
                <div className="rounded-xl bg-orange-50/80 border border-orange-100 p-3 text-xs text-gray-600 flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
                  <span>
                    Catalog prices, coupons, and wallet rewards in this prototype are clearly marked as{' '}
                    <strong>Demo Data</strong> unless connected via Swiggy Food MCP OAuth.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Instant 1-Tap Ordering Section */}
      {quickPicks.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6">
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
        </section>
      )}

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
