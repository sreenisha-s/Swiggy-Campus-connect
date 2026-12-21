import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, Send, Bot, ArrowRight } from 'lucide-react';
import { aiApi } from '../services/api';

const EXAMPLE_PROMPTS = [
  'I have ₹150 and need vegetarian lunch for three friends',
  'Suggest vegetarian lunch under ₹150',
  'Quick non-veg wrap or biryani under ₹200 for 1:00 PM',
];

export default function AssistantDrawer() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am your Swiggy Campus Connect AI Assistant. Tell me your budget, veg/non-veg preference, or how many friends are ordering!',
      recommendations: [],
      suggestedActions: [],
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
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
          text:
            err.response?.data?.message ||
            'Sorry, I could not reach the assistant backend right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-brand-500 text-white font-semibold shadow-lg hover:bg-brand-600 transition-all hover:scale-105"
        aria-label="Open AI Campus Food Assistant"
      >
        <Sparkles className="h-5 w-5" />
        <span className="hidden sm:inline">Ask Campus AI</span>
      </button>

      {/* Slide-over Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 bg-brand-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bot className="h-6 w-6" />
                <div>
                  <h2 className="font-bold text-base">AI Campus Food Assistant</h2>
                  <p className="text-xs text-orange-100">
                    BudgetBite • GroupSaver • LunchSync
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                aria-label="Close Assistant"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Example Prompts */}
            <div className="px-4 py-2.5 bg-orange-50/70 border-b border-orange-100 flex gap-2 overflow-x-auto">
              {EXAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-white border border-orange-200 text-brand-700 hover:bg-brand-50 font-medium"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FFFBF7]">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-brand-500 text-white rounded-br-sm'
                        : 'bg-white border border-orange-100 text-charcoal rounded-bl-sm shadow-xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {msg.recommendations?.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {msg.recommendations.slice(0, 3).map((rec) => (
                          <div
                            key={rec.itemId}
                            className="p-2.5 rounded-xl bg-orange-50/80 border border-orange-100 text-xs"
                          >
                            <div className="font-bold text-charcoal">{rec.name}</div>
                            <div className="text-gray-600">
                              {rec.restaurant} • Menu ₹{rec.menuPrice} • Total{' '}
                              <span className="font-bold text-brand-600">
                                ₹{rec.totalPayable}
                              </span>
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
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
                          >
                            {act.label} <ArrowRight className="h-3 w-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs text-gray-500 italic">Thinking of campus meal options...</div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-orange-100 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask e.g. 'Veg lunch under ₹150'..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-xl bg-brand-500 text-white hover:bg-brand-600 disabled:bg-gray-200"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
