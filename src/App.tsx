import { useCallback, useEffect, useState } from 'react';
import { Check, Info, X } from 'lucide-react';
import { useBakeryStore } from './bakery/store';
import { BakeryOrder, CartItem, ToastNotice } from './bakery/types';
import { Storefront } from './bakery/components/Storefront';
import { AdminStudio } from './bakery/components/AdminStudio';

type ViewRoute = 'store' | 'admin';

function readRoute(): ViewRoute {
  const hash = window.location.hash || '';
  return hash.startsWith('#/admin') ? 'admin' : 'store';
}

export function App() {
  const store = useBakeryStore();
  const [route, setRoute] = useState<ViewRoute>(() => readRoute());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title =
      route === 'admin'
        ? `Admin Studio · ${store.settings.name}`
        : `${store.settings.name} · 3D Cake Studio`;
  }, [route, store.settings.name]);

  const navigate = (next: ViewRoute) => {
    window.location.hash = next === 'admin' ? '#/admin' : '#/';
    setRoute(next);
    window.scrollTo(0, 0);
  };

  const handleAddToCart = useCallback(
    (incoming: CartItem) => {
      setCart((prev) => {
        if (!incoming.custom) {
          const existing = prev.find(
            (i) => !i.custom && i.id === incoming.id
          );
          if (existing) {
            return prev.map((i) =>
              i.id === incoming.id ? { ...i, qty: i.qty + incoming.qty } : i
            );
          }
        }
        return [...prev, incoming];
      });
      showToast(`${incoming.name} added to your bag`, 'success');
    },
    [showToast]
  );

  const handleUpdateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handlePlaceOrder = useCallback(
    (order: Omit<BakeryOrder, 'id' | 'status' | 'time'>): BakeryOrder => {
      const created = store.addOrder(order);
      showToast(`Order #${created.id} sent to bakery`, 'success');
      return created;
    },
    [store, showToast]
  );

  return (
    <>
      {route === 'admin' ? (
        <AdminStudio
          cakes={store.cakes}
          orders={store.orders}
          reviews={store.reviews}
          settings={store.settings}
          credentials={store.credentials}
          onSaveCakes={store.setCakes}
          onSaveOrders={store.setOrders}
          onSaveReviews={store.setReviews}
          onSaveSettings={store.setSettings}
          onSaveCredentials={store.setCredentials}
          onResetAll={store.resetAllData}
          onBackToStore={() => navigate('store')}
          onToast={showToast}
        />
      ) : (
        <Storefront
          cakes={store.cakes}
          reviews={store.reviews}
          settings={store.settings}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateCartQty={handleUpdateCartQty}
          onRemoveCartItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onPlaceOrder={handlePlaceOrder}
          onOpenAdmin={() => navigate('admin')}
        />
      )}

      {/* Subtle Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1C1C22] border border-[rgba(212,168,84,0.28)] shadow-2xl text-sm text-[#F5EFE4]"
            >
              {toast.type === 'success' && (
                <Check className="w-4 h-4 text-[#5EC28A] shrink-0" aria-hidden="true" />
              )}
              {toast.type === 'info' && (
                <Info className="w-4 h-4 text-[#D4A854] shrink-0" aria-hidden="true" />
              )}
              {toast.type === 'error' && (
                <X className="w-4 h-4 text-[#E57A7A] shrink-0" aria-hidden="true" />
              )}
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() =>
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                }
                className="text-[#9E9689] hover:text-[#F5EFE4] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default App;
