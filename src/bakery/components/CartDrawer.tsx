import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FLAVOR_SPECS, formatINR } from '../store';
import { BakeryOrder, BakerySettings, CartItem } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: BakerySettings;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (
    order: Omit<BakeryOrder, 'id' | 'status' | 'time'>
  ) => BakeryOrder;
}

export function CartDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onPlaceOrder,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [notes, setNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<BakeryOrder | null>(null);

  const subtotal = items.reduce((s, item) => s + item.price * item.qty, 0);
  const freeDeliveryThreshold = 2000;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - subtotal);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    const summaryLabel =
      items.length === 1
        ? `${items[0].name} (${items[0].sizeLabel}${
            items[0].diet ? `, ${items[0].diet}` : ''
          })`
        : `${items.length} items (${items
            .map((i) => `${i.name} ×${i.qty}`)
            .join(', ')})`;

    const created = onPlaceOrder({
      name: customerName.trim(),
      phone: customerPhone.trim(),
      product: summaryLabel,
      qty: items.reduce((s, i) => s + i.qty, 0),
      total: subtotal,
      occasion,
      notes: notes.trim(),
      isCustom3D: items.some((i) => i.custom),
      snapshot: items.find((i) => i.img)?.img,
      items: items.map((i) => ({
        name: i.name,
        qty: i.qty,
        price: i.price,
        sizeLabel: i.sizeLabel,
        diet: i.diet,
        message: i.message,
      })),
    });

    setConfirmedOrder(created);
    onClearCart();
  };

  const buildWhatsAppUrl = (ord: BakeryOrder) => {
    const cleanPhone = settings.callmebotPhone.replace(/\D/g, '') || '919694835650';
    const text = encodeURIComponent(
      `Hi ${settings.name}! Order #${ord.id}\n\nCustomer: ${ord.name}\nPhone: ${ord.phone}\nItems: ${ord.product}\nOccasion: ${ord.occasion}\nTotal: ${formatINR(ord.total)}${
        ord.notes ? `\nNotes: ${ord.notes}` : ''
      }\n\nPlease confirm availability.`
    );
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Dimmed Backdrop */}
      <button
        type="button"
        aria-label="Close bag"
        onClick={handleClose}
        className="absolute inset-0 bg-black/70 cursor-pointer"
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-md bg-[#18181D] border-l border-[rgba(212,168,84,0.2)] h-full flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[rgba(212,168,84,0.16)]">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
              Your Bag
            </h2>
            <p className="text-xs text-[#9E9689] mt-0.5 tabular-nums">
              {items.reduce((s, i) => s + i.qty, 0)} items selected
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#9E9689] hover:text-[#F5EFE4] hover:bg-[#232329] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmedOrder ? (
            <div className="py-10 space-y-5 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-[#5EC28A]/15 flex items-center justify-center text-[#5EC28A]">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
                  Order #{confirmedOrder.id} Placed
                </h3>
                <p className="text-sm text-[#9E9689] mt-2 leading-relaxed">
                  Your order has been logged directly in our bakery queue. Our
                  team will call {confirmedOrder.phone} shortly to confirm.
                </p>
              </div>
              <div className="rounded-xl bg-[#202026] border border-[rgba(212,168,84,0.16)] p-4 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#9E9689]">Summary</span>
                  <span className="text-[#F5EFE4] text-right max-w-[200px] truncate">
                    {confirmedOrder.product}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9E9689]">Occasion</span>
                  <span className="text-[#F5EFE4]">{confirmedOrder.occasion}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[rgba(245,239,228,0.08)]">
                  <span className="text-[#CFC6B8]">Estimated Total</span>
                  <span className="text-[#D4A854] font-semibold tabular-nums">
                    {formatINR(confirmedOrder.total)}
                  </span>
                </div>
              </div>
              <div className="space-y-2.5">
                <a
                  href={buildWhatsAppUrl(confirmedOrder)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-sm font-semibold transition-colors"
                >
                  Confirm on WhatsApp
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full px-4 py-2.5 rounded-lg border border-[rgba(245,239,228,0.14)] text-sm text-[#CFC6B8] hover:text-[#F5EFE4] transition-colors cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag
                className="w-10 h-10 text-[#9E9689]/50 mx-auto"
                aria-hidden="true"
              />
              <p className="font-serif text-xl text-[#F5EFE4]">
                Your bag is empty
              </p>
              <p className="text-sm text-[#9E9689] max-w-xs mx-auto">
                Add signature cakes from our menu or sculpt your own in the 3D
                Cake Studio.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Item List */}
              <div className="space-y-3">
                {items.map((item) => {
                  const spec = FLAVOR_SPECS[item.flavorId];
                  return (
                    <div
                      key={item.id}
                      className="flex gap-3.5 p-3 rounded-xl bg-[#202026] border border-[rgba(212,168,84,0.12)]"
                    >
                      {item.img ? (
                        <img
                          src={item.img}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-18 h-18 rounded-lg object-cover shrink-0 bg-[#141416]"
                        />
                      ) : (
                        <div
                          className="w-18 h-18 rounded-lg shrink-0 flex items-center justify-center border border-white/10"
                          style={{ backgroundColor: spec.swatchHex }}
                        >
                          <span className="font-serif text-lg text-[#F5EFE4]">
                            {item.name.slice(0, 1)}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-[#F5EFE4] truncate">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#9E9689] hover:text-[#E57A7A] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-xs text-[#9E9689] mt-0.5">
                          {item.sizeLabel}
                          {item.diet ? ` · ${item.diet}` : ''}
                          {item.candles ? ' · Candles' : ''}
                        </p>
                        {item.message && (
                          <p className="text-xs text-[#CFC6B8] italic mt-1 truncate">
                            “{item.message}”
                          </p>
                        )}
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 rounded-md bg-[#141416] border border-[rgba(245,239,228,0.1)] px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, -1)}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 flex items-center justify-center text-[#CFC6B8] hover:text-[#F5EFE4] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <span className="text-xs font-medium text-[#F5EFE4] min-w-[16px] text-center tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 flex items-center justify-center text-[#CFC6B8] hover:text-[#F5EFE4] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#D4A854] tabular-nums">
                            {formatINR(item.price * item.qty)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Note */}
              <p className="text-xs text-[#9E9689] border-t border-[rgba(245,239,228,0.08)] pt-4 tabular-nums">
                {remainingForFree === 0
                  ? 'Complimentary Ahmednagar delivery unlocked on this order.'
                  : `Add ${formatINR(remainingForFree)} more for free Ahmednagar delivery.`}
              </p>

              {/* Quick Checkout Form */}
              <form
                id="cart-checkout-form"
                onSubmit={handleCheckout}
                className="space-y-3.5 pt-2 border-t border-[rgba(212,168,84,0.16)]"
              >
                <p className="text-xs font-medium tracking-wider uppercase text-[#9E9689]">
                  Pickup or Delivery Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="cart-name"
                      className="block text-xs text-[#CFC6B8] mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="cart-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Rahul Sharma"
                      className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cart-phone"
                      className="block text-xs text-[#CFC6B8] mb-1"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 96948 35650"
                      className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854]"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="cart-occasion"
                    className="block text-xs text-[#CFC6B8] mb-1"
                  >
                    Occasion
                  </label>
                  <select
                    id="cart-occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] focus:outline-none focus:border-[#D4A854]"
                  >
                    <option value="Birthday">Birthday</option>
                    <option value="Anniversary">Anniversary</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Corporate Event">Corporate Event</option>
                    <option value="Bulk / Wholesale">Bulk / Wholesale</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="cart-notes"
                    className="block text-xs text-[#CFC6B8] mb-1"
                  >
                    Delivery Time / Notes
                  </label>
                  <textarea
                    id="cart-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Pickup branch, preferred time, or special instructions"
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854] resize-none"
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {!confirmedOrder && items.length > 0 && (
          <div className="px-6 py-5 border-t border-[rgba(212,168,84,0.16)] bg-[#1C1C22] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#CFC6B8]">Estimated Total</span>
              <span className="font-serif text-3xl font-semibold text-[#D4A854] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <button
              type="submit"
              form="cart-checkout-form"
              className="w-full px-5 py-3 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-sm font-semibold transition-colors cursor-pointer"
            >
              Place Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
