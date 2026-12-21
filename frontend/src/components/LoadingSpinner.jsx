import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
      <Loader2 className="h-8 w-8 animate-spin text-brand-500 mb-3" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
