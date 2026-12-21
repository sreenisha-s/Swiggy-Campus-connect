import { Link } from 'react-router-dom';
import {
  Wallet,
  Users,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Utensils,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { student } = useAuth();

  const features = [
    {
      title: 'BudgetBite',
      subtitle: 'Affordable Food Discovery',
      description:
        'Filter meals by ₹100–₹150, ₹150–₹200, or ₹200–₹300 with veg/non-veg toggles and transparent menu price vs. total payable breakdowns.',
      icon: Wallet,
      to: '/budgetbite',
      color: 'bg-orange-50 text-brand-600',
    },
    {
      title: 'GroupSaver',
      subtitle: 'Group Ordering (3–5 Friends)',
      description:
        'Create a group code, invite hostelmates, add individual items, and view a transparent split of delivery and platform fees.',
      icon: Users,
      to: '/groupsaver',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      title: 'LunchSync',
      subtitle: 'Smart Lunch Coordination',
      description:
        'Pick your preferred lunch window (12:00 PM – 2:00 PM) and join hostelmates ordering from the same restaurant around the same time.',
      icon: Clock,
      to: '/lunchsync',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'AI Campus Assistant',
      subtitle: 'Natural-Language Meal Planner',
      description:
        'Ask naturally like "I have ₹150 and need veg lunch for three friends" to get grounded BudgetBite, GroupSaver, and LunchSync suggestions.',
      icon: Sparkles,
      to: '/assistant',
      color: 'bg-purple-50 text-purple-700',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Set Your Student Budget',
      desc: 'Choose ₹100–₹150, ₹150–₹200, or ₹200–₹300 in BudgetBite or ask the AI Assistant in plain English.',
    },
    {
      step: '02',
      title: 'Start or Join a Group (3–5)',
      desc: 'Share a 6-character GroupSaver code with hostelmates so everyone adds their own meal.',
    },
    {
      step: '03',
      title: 'Sync Lunch & Split Fees',
      desc: 'Coordinate your lunch slot in LunchSync and review a transparent per-student total before confirming.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-[#FFFBF7] to-orange-100/50 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-orange-200 text-xs font-semibold text-brand-700 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-brand-500" />
                AI-Powered Hostel Food Companion • Campus Innovation Prototype
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-charcoal leading-[1.1]">
                Good Food. <span className="text-brand-500">Smart Groups.</span> Student Budgets.
              </h1>

              <p className="text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
                Swiggy Campus Connect helps hostel students discover ₹100–₹300 meals, coordinate
                3–5 person group orders with transparent fee splitting, and sync lunch slots—all in
                one campus-first workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/budgetbite"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-500 text-white font-bold text-sm sm:text-base shadow-md hover:bg-brand-600 transition-colors"
                >
                  Find Affordable Food <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={student ? '/dashboard' : '/groupsaver'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-orange-200 text-charcoal font-bold text-sm sm:text-base hover:bg-orange-50 transition-colors"
                >
                  {student ? 'Go to Dashboard' : 'Explore GroupSaver'}
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap gap-5 text-xs font-medium text-gray-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Transparent Menu vs. Total
                  Payable
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Swiggy Food MCP Architecture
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
                    <span>Typical student spending sits between ₹100–₹300 per order, 1–2× weekly.</span>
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
                    Catalog prices and ETAs in this prototype are clearly marked as{' '}
                    <strong>Demo Data</strong> unless connected via Swiggy Food MCP OAuth.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-charcoal">
            Four Integrated Modules Built for Hostel Life
          </h2>
          <p className="mt-3 text-gray-600 text-sm sm:text-base">
            Every module works together—discover meals in BudgetBite, split fees in GroupSaver,
            and align timings in LunchSync.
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
                  Open Module <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-white border-y border-orange-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-charcoal">How Campus Connect Works</h2>
            <p className="mt-2 text-sm sm:text-base text-gray-600">
              From craving to coordinated hostel delivery in three simple steps.
            </p>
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
    </div>
  );
}
