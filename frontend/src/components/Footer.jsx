import { Link } from 'react-router-dom';
import { UtensilsCrossed, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-gray-300 mt-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="h-9 w-9 rounded-xl bg-brand-500 text-white flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <span className="font-bold text-white text-lg">
                Swiggy <span className="text-brand-400">Campus Connect</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              An AI-powered campus food companion designed around insights from approximately 50–100
              hostel students—making ₹100–₹300 meals, group ordering, and lunch coordination effortless.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Modules
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/budgetbite" className="hover:text-brand-400 transition-colors">
                  BudgetBite — Affordable Discovery
                </Link>
              </li>
              <li>
                <Link to="/groupsaver" className="hover:text-brand-400 transition-colors">
                  GroupSaver — Group Ordering (3–5)
                </Link>
              </li>
              <li>
                <Link to="/lunchsync" className="hover:text-brand-400 transition-colors">
                  LunchSync — Lunch Coordination
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-brand-400 transition-colors">
                  AI Campus Food Assistant
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Integration & Transparency
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed mb-3">
              Demo catalog data is used unless live Swiggy Food MCP OAuth is connected on the backend.
              No unverified discounts, live prices, or live delivery times are fabricated.
            </p>
            <a
              href="https://mcp.swiggy.com/builders/docs/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-400 hover:text-brand-300"
            >
              Swiggy Food MCP Docs <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500 gap-2">
          <p>Swiggy Campus Connect — College Innovation Challenge Prototype</p>
          <p>Built with React, Vite, Tailwind CSS, Express, MongoDB &amp; Swiggy MCP Adapter</p>
        </div>
      </div>
    </footer>
  );
}
