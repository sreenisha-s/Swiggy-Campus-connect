import { useEffect, useState } from 'react';
import { UserCircle2, Save, ShieldCheck, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mcpApi, studentApi } from '../services/api';

export default function ProfilePage() {
  const { student, refreshStudent } = useAuth();
  const [form, setForm] = useState({
    name: student?.name || '',
    college: student?.college || '',
    hostel: student?.hostel || '',
    roomNumber: student?.roomNumber || '',
    phone: student?.phone || '',
    dietaryPreference: student?.dietaryPreference || 'all',
    defaultBudget: student?.defaultBudget || '100-150',
    preferredLunchSlot: student?.preferredLunchSlot || '12:30 PM - 1:00 PM',
  });
  const [mcpStatus, setMcpStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    mcpApi
      .status()
      .then((res) => setMcpStatus(res.data.mcp))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      const res = await studentApi.updateProfile(form);
      refreshStudent(res.data.student);
      setSuccess(res.data.message || 'Profile updated!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleConnectMcp = async () => {
    setError('');
    try {
      const res = await mcpApi.startAuth();
      if (res.data.authorizeUrl) {
        window.location.href = res.data.authorizeUrl;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Swiggy MCP is not configured on backend.');
    }
  };

  const handleDisconnectMcp = async () => {
    try {
      const res = await mcpApi.disconnect();
      setMcpStatus(res.data.mcp);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
          <UserCircle2 className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">Student Profile &amp; Settings</h1>
          <p className="text-sm text-gray-500">{student?.email}</p>
        </div>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      <form onSubmit={handleSave} className="card-surface p-6 space-y-4">
        <h2 className="font-bold text-lg text-charcoal">Campus &amp; Food Preferences</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">College</label>
            <input
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Hostel Block</label>
            <input
              value={form.hostel}
              onChange={(e) => setForm({ ...form, hostel: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Room Number</label>
            <input
              value={form.roomNumber}
              onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Dietary Preference
            </label>
            <select
              value={form.dietaryPreference}
              onChange={(e) => setForm({ ...form, dietaryPreference: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-500"
            >
              <option value="veg">Vegetarian Only</option>
              <option value="non-veg">Non-Vegetarian</option>
              <option value="all">Both Veg &amp; Non-Veg</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Default Budget Range
            </label>
            <select
              value={form.defaultBudget}
              onChange={(e) => setForm({ ...form, defaultBudget: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-500"
            >
              <option value="100-150">₹100 – ₹150</option>
              <option value="150-200">₹150 – ₹200</option>
              <option value="200-300">₹200 – ₹300</option>
              <option value="300-500">₹300 – ₹500</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Swiggy Food MCP Integration Status */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-bold text-lg text-charcoal flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-brand-500" />
              Swiggy Food MCP Integration (Server-Side)
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              OAuth 2.1 with PKCE runs strictly on the Express backend. Tokens are never exposed to
              React.
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              mcpStatus?.authenticated
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {mcpStatus?.authenticated ? 'Connected (Swiggy MCP)' : 'Demo Data Adapter Active'}
          </span>
        </div>

        <div className="text-xs text-gray-600 bg-[#FFFBF7] border border-orange-100 rounded-xl p-4 space-y-1">
          <p>
            <strong>Endpoint:</strong> {mcpStatus?.serverUrl || 'https://mcp.swiggy.com/food'}
          </p>
          <p>
            <strong>Configured in Backend:</strong> {mcpStatus?.configured ? 'Yes' : 'No (set SWIGGY_MCP_ENABLED=true & Client ID)'}
          </p>
          <p>
            <strong>Discovered MCP Tools:</strong> {mcpStatus?.discoveredToolsCount ?? 0}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {mcpStatus?.authenticated ? (
            <button
              onClick={handleDisconnectMcp}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
            >
              Disconnect Swiggy MCP
            </button>
          ) : (
            <button
              onClick={handleConnectMcp}
              className="px-4 py-2 rounded-xl bg-charcoal text-white text-xs font-bold hover:bg-black/80"
            >
              Connect Swiggy Food MCP (OAuth 2.1 PKCE)
            </button>
          )}
          <a
            href="https://mcp.swiggy.com/builders/docs/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
          >
            Read Official Swiggy MCP Docs <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
