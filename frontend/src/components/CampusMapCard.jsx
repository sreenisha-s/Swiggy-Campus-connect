import { MapPin, ExternalLink } from 'lucide-react';

export default function CampusMapCard({
  title = 'Bannari Amman Institute of Technology',
  subtitle = 'Sathyamangalam, Tamil Nadu • Campus & Nearby Hotels',
  hotels = [],
}) {
  const mapEmbedUrl =
    'https://www.google.com/maps?q=Bannari+Amman+Institute+of+Technology,Sathyamangalam&output=embed';
  const mapExternalUrl =
    'https://www.google.com/maps/search/?api=1&query=Bannari+Amman+Institute+of+Technology+Sathyamangalam';

  return (
    <div className="card-surface overflow-hidden">
      <div className="p-4 border-b border-orange-100 bg-orange-50/60 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-sm text-charcoal flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-brand-500 shrink-0" />
            {title}
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">{subtitle}</p>
        </div>
        <a
          href={mapExternalUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline shrink-0"
        >
          Open Map <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="h-64 w-full bg-orange-50">
        <iframe
          title="Bannari Amman Institute of Technology Map"
          src={mapEmbedUrl}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {hotels.length > 0 && (
        <div className="p-3.5 bg-white border-t border-orange-100 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Nearby Hotels Distance
          </p>
          <ul className="space-y-1 text-xs">
            {hotels.map((h) => (
              <li key={h.restaurantId} className="flex items-center justify-between gap-2">
                <span className="font-medium text-charcoal truncate">{h.name}</span>
                <span className="text-[11px] text-brand-600 font-semibold shrink-0">
                  {h.campusDistance}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
