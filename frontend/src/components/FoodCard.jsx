import { useState } from 'react';
import { Clock, MapPin, Users, CheckCircle2, Info, ShoppingBag } from 'lucide-react';
import { FALLBACK_FOOD_IMAGE } from '../assets/foodFallbacks';

export default function FoodCard({
  item,
  onOrderNow,
  onAddToGroup,
}) {
  const [imgSrc, setImgSrc] = useState(item.image || FALLBACK_FOOD_IMAGE);

  return (
    <div className="card-surface overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="relative h-44 bg-orange-50 overflow-hidden">
        <img
          src={imgSrc}
          alt={item.name}
          onError={() => setImgSrc(FALLBACK_FOOD_IMAGE)}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-white/95 shadow-sm ${
              item.isVeg ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-sm border flex items-center justify-center ${
                item.isVeg ? 'border-emerald-600' : 'border-red-600'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              />
            </span>
            {item.isVeg ? 'Veg' : 'Non-Veg'}
          </span>

          {item.isCanteen && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-600 text-white shadow-sm">
              College Canteen
            </span>
          )}
        </div>

        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-charcoal/85 text-white">
          {item.isDemoData ? 'Demo Catalog' : 'Live Swiggy'}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-base text-charcoal leading-snug mb-1">{item.name}</h3>
        <p className="text-xs font-semibold text-brand-600 mb-1.5">{item.restaurant}</p>
        <p className="text-xs text-gray-500 line-clamp-2 mb-3">{item.description}</p>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 mb-3">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-brand-500" />
            {item.campusDistance}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-brand-500" />
            {item.deliveryEstimateText}
          </span>
        </div>

        {/* Transparent Price Breakdown */}
        <div className="mt-auto rounded-xl bg-orange-50/70 border border-orange-100 p-3 space-y-1 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>Menu Price</span>
            <span className="font-semibold text-charcoal">₹{item.menuPrice}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>{item.isCanteen ? 'Platform Fee (Pickup)' : 'Delivery + Platform Fee'}</span>
            <span>₹{item.deliveryCharge + item.platformFee}</span>
          </div>
          <div className="border-t border-orange-200/70 pt-1.5 flex justify-between items-center font-bold text-sm text-charcoal">
            <span>Total Payable</span>
            <span className="text-brand-600">₹{item.totalPayable}</span>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-gray-500">
          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
            {item.available ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" /> {item.availabilityLabel}
              </>
            ) : (
              <>
                <Info className="h-3.5 w-3.5 text-amber-600" /> {item.availabilityLabel}
              </>
            )}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          {onOrderNow && (
            <button
              onClick={() => onOrderNow(item)}
              disabled={!item.available}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold bg-brand-500 text-white hover:bg-brand-600 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" /> Order Now
            </button>
          )}
          {onAddToGroup && (
            <button
              onClick={() => onAddToGroup(item)}
              disabled={!item.available}
              className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl text-xs font-bold border border-orange-200 bg-orange-50 text-brand-700 hover:bg-orange-100 disabled:opacity-50 transition-colors"
              title="Order with friends in GroupSaver"
            >
              <Users className="h-4 w-4" /> Group
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
