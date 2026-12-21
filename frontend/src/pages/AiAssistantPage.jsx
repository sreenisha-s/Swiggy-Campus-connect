import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Bot, ArrowRight, Info } from 'lucide-react';
import { aiApi } from '../services/api';

const PROMPTS = [
  'I have ₹150 and need vegetarian lunch for three friends',
  'Suggest vegetarian lunch under ₹150',
  'Looking for non-veg biryani or wrap under ₹200 around 1:00 PM',
  'Cheap hostel dinner bowl under ₹130',
];

export default function AiAssistantPage() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Welcome to the AI Campus Food Assistant! Ask me about affordable meals, veg/non-veg options, or coordinating a GroupSaver + LunchSync order with friends.',
      recommendations: [],
      suggestedActions: [],
    },
  ]);

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiApi.chat(query);
      const data = res.data;
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          mode: data.mode,
          intent: data.intent,
          recommendations: data.recommendations || [],
          suggestedActions: data.suggestedActions || [],
          disclaimer: data.disclaimer,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.response?.data?.message || 'Unable to reach AI Assistant right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
          Module 4 • AI Campus Food Assistant
        </span>
        <h1 className="text-3xl font-extrabold text-charcoal">Conversational Meal &amp; Group Planner</h1>
        <p className="text-sm text-gray-600 mt-1">
          Powered by OpenAI API on the backend with an automatic deterministic fallback when no API key is configured.
        </p>
      </div>

      {/* Example Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => sendMessage(p)}
            className="text-xs px-3.5 py-2 rounded-full bg-white border border-orange-200 text-brand-700 font-semibold hover:bg-orange-50 transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="card-surface overflow-hidden flex flex-col h-[560px]">
        <div className="px-5 py-3.5 bg-brand-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            <span className="font-bold text-sm">Swiggy Campus Connect AI</span>
          </div>
          <span className="text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-medium">
            Grounded in Catalog Data
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#FFFBF7]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-brand-500 text-white rounded-br-sm'
                    : 'bg-white border border-orange-100 text-charcoal rounded-bl-sm shadow-xs'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.intent && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                    {msg.intent.budget && (
                      <span className="px-2 py-0.5 rounded-md bg-orange-50 text-brand-700 font-semibold">
                        Budget: ₹{msg.intent.budget}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-semibold">
                      Diet: {msg.intent.dietary}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-semibold">
                      Group Size: {msg.intent.groupSize}
                    </span>
                    {msg.mode && (
                      <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold">
                        Engine: {msg.mode}
                      </span>
                    )}
                  </div>
                )}

                {msg.recommendations?.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {msg.recommendations.map((rec) => (
                      <div
                        key={rec.itemId}
                        className="p-3 rounded-xl bg-orange-50/70 border border-orange-100 text-xs"
                      >
                        <div className="font-bold text-charcoal">{rec.name}</div>
                        <div className="text-gray-600">{rec.restaurant}</div>
                        <div className="mt-1 font-semibold text-brand-600">
                          Menu ₹{rec.menuPrice} • Total Payable ₹{rec.totalPayable}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {msg.suggestedActions?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {msg.suggestedActions.map((act) => (
                      <Link
                        key={act.route}
                        to={act.route}
                        className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
                      >
                        {act.label} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                )}

                {msg.disclaimer && (
                  <p className="mt-2.5 text-[11px] text-gray-400 flex items-center gap-1">
                    <Info className="h-3 w-3 shrink-0" /> {msg.disclaimer}
                  </p>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-gray-500 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-brand-500 animate-pulse" />
              Analyzing your budget, dietary preference, and lunch window...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-orange-100 bg-white flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask e.g. 'I have ₹150 and need vegetarian lunch for three friends'..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 disabled:bg-gray-200"
          >
            <Send className="h-4 w-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
