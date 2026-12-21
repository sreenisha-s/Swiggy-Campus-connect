export default function StatusBadge({ status }) {
  const styles = {
    open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    locked: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-brand-50 text-brand-700 border-brand-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
  };

  const labels = {
    open: 'Open for Friends',
    locked: 'Order Locked',
    confirmed: 'Summary Confirmed',
    cancelled: 'Cancelled',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}
