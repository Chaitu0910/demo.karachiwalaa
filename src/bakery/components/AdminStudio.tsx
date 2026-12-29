import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Cake,
  Check,
  Download,
  Edit3,
  LayoutDashboard,
  LogOut,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  FLAVOR_SPECS,
  formatINR,
  STUDIO_CAKE_IMAGES,
} from '../store';
import {
  AdminCredentials,
  BakeryCake,
  BakeryOrder,
  BakeryReview,
  BakerySettings,
  CakeFlavorId,
  CakeTag,
  OrderStatus,
} from '../types';

type AdminPanel = 'dashboard' | 'menu' | 'orders' | 'reviews' | 'settings';

interface AdminStudioProps {
  cakes: BakeryCake[];
  orders: BakeryOrder[];
  reviews: BakeryReview[];
  settings: BakerySettings;
  credentials: AdminCredentials;
  onSaveCakes: (next: BakeryCake[]) => void;
  onSaveOrders: (next: BakeryOrder[]) => void;
  onSaveReviews: (next: BakeryReview[]) => void;
  onSaveSettings: (next: BakerySettings) => void;
  onSaveCredentials: (next: AdminCredentials) => void;
  onResetAll: () => void;
  onBackToStore: () => void;
  onToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Ready',
  'Delivered',
  'Rejected',
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'text-[#E6B152]',
  Confirmed: 'text-[#7DAEE8]',
  Ready: 'text-[#C8A2F0]',
  Delivered: 'text-[#5EC28A]',
  Rejected: 'text-[#E57A7A]',
};

const NAV_ITEMS: { id: AdminPanel; label: string; icon: React.ReactNode }[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'menu',
    label: 'Menu & Cakes',
    icon: <Cake className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: <ShoppingBag className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'reviews',
    label: 'Reviews',
    icon: <Star className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-4 h-4" aria-hidden="true" />,
  },
];

export function AdminStudio({
  cakes,
  orders,
  reviews,
  settings,
  credentials,
  onSaveCakes,
  onSaveOrders,
  onSaveReviews,
  onSaveSettings,
  onSaveCredentials,
  onResetAll,
  onBackToStore,
  onToast,
}: AdminStudioProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [panel, setPanel] = useState<AdminPanel>('dashboard');
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');

  // Cake Modal
  const [editingCake, setEditingCake] = useState<BakeryCake | null>(null);
  const [cakeModalOpen, setCakeModalOpen] = useState(false);
  const [cName, setCName] = useState('');
  const [cPrice, setCPrice] = useState(350);
  const [cSize, setCSize] = useState('500gm');
  const [cFlavor, setCFlavor] = useState<CakeFlavorId>('black_forest');
  const [cTag, setCTag] = useState<CakeTag>('');
  const [cDesc, setCDesc] = useState('');
  const [cImg, setCImg] = useState('');
  const [cFeatured, setCFeatured] = useState(true);

  // Order Modal
  const [activeOrder, setActiveOrder] = useState<BakeryOrder | null>(null);
  const [oStatus, setOStatus] = useState<OrderStatus>('Pending');
  const [oNotes, setONotes] = useState('');

  // Review Modal
  const [editingReview, setEditingReview] = useState<BakeryReview | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rName, setRName] = useState('');
  const [rRating, setRRating] = useState(5);
  const [rText, setRText] = useState('');
  const [rSource, setRSource] = useState('Google Review');

  // Settings drafts
  const [sDraft, setSDraft] = useState<BakerySettings>(settings);
  const [pwEmail, setPwEmail] = useState(credentials.email);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Rejected')
        .reduce((sum, o) => sum + (o.total || 0), 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      Pending: 0,
      Confirmed: 0,
      Ready: 0,
      Delivered: 0,
      Rejected: 0,
    };
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      loginEmail.trim().toLowerCase() === credentials.email.toLowerCase() &&
      loginPass === credentials.pass
    ) {
      setAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect email or password. Try the demo credentials below.');
    }
  };

  const openNewCake = () => {
    setEditingCake(null);
    setCName('');
    setCPrice(400);
    setCSize('500gm');
    setCFlavor('black_forest');
    setCTag('');
    setCDesc('');
    setCImg(STUDIO_CAKE_IMAGES.black_forest);
    setCFeatured(false);
    setCakeModalOpen(true);
  };

  const openEditCake = (cake: BakeryCake) => {
    setEditingCake(cake);
    setCName(cake.name);
    setCPrice(cake.price);
    setCSize(cake.size);
    setCFlavor(cake.flavorId);
    setCTag(cake.tag);
    setCDesc(cake.desc);
    setCImg(cake.img || '');
    setCFeatured(cake.featured);
    setCakeModalOpen(true);
  };

  const handleSaveCake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    if (editingCake) {
      onSaveCakes(
        cakes.map((c) =>
          c.id === editingCake.id
            ? {
                ...c,
                name: cName.trim(),
                price: cPrice,
                size: cSize.trim() || '500gm',
                flavorId: cFlavor,
                tag: cTag,
                desc: cDesc.trim(),
                img: cImg.trim() || undefined,
                featured: cFeatured,
              }
            : c
        )
      );
      onToast('Cake updated on storefront', 'success');
    } else {
      const nextId = cakes.reduce((m, c) => (c.id > m ? c.id : m), 0) + 1;
      onSaveCakes([
        ...cakes,
        {
          id: nextId,
          name: cName.trim(),
          price: cPrice,
          size: cSize.trim() || '500gm',
          flavorId: cFlavor,
          tag: cTag,
          desc: cDesc.trim(),
          img: cImg.trim() || undefined,
          featured: cFeatured,
        },
      ]);
      onToast('New cake added to menu', 'success');
    }
    setCakeModalOpen(false);
  };

  const handleDeleteCake = (id: number) => {
    onSaveCakes(cakes.filter((c) => c.id !== id));
    onToast('Cake removed from menu', 'info');
  };

  const openOrderDetail = (ord: BakeryOrder) => {
    setActiveOrder(ord);
    setOStatus(ord.status);
    setONotes(ord.notes);
  };

  const handleUpdateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    onSaveOrders(
      orders.map((o) =>
        o.id === activeOrder.id ? { ...o, status: oStatus, notes: oNotes } : o
      )
    );
    setActiveOrder(null);
    onToast(`Order #${activeOrder.id} marked ${oStatus}`, 'success');
  };

  const handleDeleteOrder = (id: number) => {
    onSaveOrders(orders.filter((o) => o.id !== id));
    onToast(`Order #${id} deleted`, 'info');
  };

  const openNewReview = () => {
    setEditingReview(null);
    setRName('');
    setRRating(5);
    setRText('');
    setRSource('Google Review');
    setReviewModalOpen(true);
  };

  const openEditReview = (rev: BakeryReview) => {
    setEditingReview(rev);
    setRName(rev.name);
    setRRating(rev.rating);
    setRText(rev.text);
    setRSource(rev.source);
    setReviewModalOpen(true);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rName.trim() || !rText.trim()) return;
    if (editingReview) {
      onSaveReviews(
        reviews.map((r) =>
          r.id === editingReview.id
            ? {
                ...r,
                name: rName.trim(),
                rating: rRating,
                text: rText.trim(),
                source: rSource.trim(),
              }
            : r
        )
      );
      onToast('Review updated', 'success');
    } else {
      const nextId = reviews.reduce((m, r) => (r.id > m ? r.id : m), 0) + 1;
      onSaveReviews([
        {
          id: nextId,
          name: rName.trim(),
          rating: rRating,
          text: rText.trim(),
          source: rSource.trim() || 'Direct',
          approved: true,
        },
        ...reviews,
      ]);
      onToast('Review published to storefront', 'success');
    }
    setReviewModalOpen(false);
  };

  const handleToggleReviewApproval = (rev: BakeryReview) => {
    onSaveReviews(
      reviews.map((r) =>
        r.id === rev.id ? { ...r, approved: !r.approved } : r
      )
    );
    onToast(rev.approved ? 'Review hidden' : 'Review approved', 'info');
  };

  const handleExportJson = () => {
    const payload = { cakes, orders, reviews, settings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'karachiwala-bakers-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup JSON downloaded', 'success');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwCurrent !== credentials.pass) {
      onToast('Current password does not match', 'error');
      return;
    }
    if (pwNew.length < 6) {
      onToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (pwNew !== pwConfirm) {
      onToast('Passwords do not match', 'error');
      return;
    }
    onSaveCredentials({ email: pwEmail.trim() || credentials.email, pass: pwNew });
    setPwCurrent('');
    setPwNew('');
    setPwConfirm('');
    onToast('Admin credentials updated', 'success');
  };

  // ── Login View ──
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#141416] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#1C1C20] border border-[rgba(212,168,84,0.2)] p-8 sm:p-10">
          <div className="text-center mb-8">
            <p className="text-xs font-medium tracking-wider uppercase text-[#D4A854] mb-2">
              Bakery Management
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#F5EFE4]">
              {settings.name}
            </h1>
            <p className="text-sm text-[#9E9689] mt-1">Admin Studio Sign In</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs text-[#CFC6B8] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@karachiwalabakers.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854]"
              />
            </div>
            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs text-[#CFC6B8] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] placeholder:text-[#9E9689]/60 focus:outline-none focus:border-[#D4A854]"
              />
            </div>

            {loginError && (
              <p className="text-xs text-[#E57A7A] bg-[#E57A7A]/10 border border-[#E57A7A]/25 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-sm font-semibold transition-colors cursor-pointer"
            >
              Sign in to Admin Studio
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[rgba(245,239,228,0.08)] flex flex-col gap-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setLoginEmail(credentials.email);
                setLoginPass(credentials.pass);
              }}
              className="text-xs text-[#D4A854] hover:text-[#E1BA6B] cursor-pointer"
            >
              Fill demo credentials ({credentials.email})
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[#9E9689] hover:text-[#F5EFE4] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#141416] text-[#F5EFE4] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-60 shrink-0 bg-[#18181D] border-b md:border-b-0 md:border-r border-[rgba(212,168,84,0.16)] flex flex-col">
        <div className="px-5 py-5 border-b border-[rgba(212,168,84,0.14)]">
          <p className="font-serif text-xl font-semibold text-[#F5EFE4]">
            {settings.name}
          </p>
          <p className="text-xs text-[#9E9689] mt-0.5">Admin Studio</p>
        </div>

        <nav className="flex md:flex-col overflow-x-auto md:overflow-visible p-3 gap-1 flex-1">
          {NAV_ITEMS.map((item) => {
            const active = panel === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPanel(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                  active
                    ? 'bg-[#D4A854]/14 text-[#D4A854] font-medium'
                    : 'text-[#CFC6B8] hover:text-[#F5EFE4] hover:bg-[#232329]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[rgba(212,168,84,0.14)] flex md:flex-col gap-2">
          <button
            type="button"
            onClick={onBackToStore}
            className="flex-1 inline-flex items-center justify-center md:justify-start gap-2 px-3.5 py-2 rounded-lg text-xs text-[#CFC6B8] hover:text-[#D4A854] hover:bg-[#232329] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Live Storefront
          </button>
          <button
            type="button"
            onClick={() => setAuthenticated(false)}
            className="flex-1 inline-flex items-center justify-center md:justify-start gap-2 px-3.5 py-2 rounded-lg text-xs text-[#E57A7A] hover:bg-[#E57A7A]/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-6 sm:p-8 lg:p-10 overflow-y-auto">
        <div className="max-w-[1160px] mx-auto space-y-8">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[rgba(212,168,84,0.14)]">
            <h1 className="font-serif text-3xl font-semibold text-[#F5EFE4]">
              {NAV_ITEMS.find((n) => n.id === panel)?.label}
            </h1>
            <p className="text-xs text-[#9E9689] tabular-nums">
              {orders.length} total orders · {cakes.length} menu cakes ·{' '}
              {reviews.filter((r) => r.approved).length} published reviews
            </p>
          </header>

          {/* ── DASHBOARD PANEL ── */}
          {panel === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Total Orders', value: orders.length },
                  { label: 'Order Value', value: formatINR(totalRevenue) },
                  { label: 'Pending Review', value: statusBreakdown.Pending },
                  { label: 'Menu Cakes', value: cakes.length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-5"
                  >
                    <p className="text-xs text-[#9E9689]">{stat.label}</p>
                    <p className="font-serif text-3xl font-semibold text-[#F5EFE4] mt-2 tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Order Status Horizontal Distribution */}
              <div className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-6">
                <h2 className="text-sm font-medium text-[#F5EFE4] mb-4">
                  Order Pipeline
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {ORDER_STATUSES.map((st) => {
                    const count = statusBreakdown[st];
                    const pct = orders.length
                      ? Math.round((count / orders.length) * 100)
                      : 0;
                    return (
                      <div key={st} className="space-y-2">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className={STATUS_STYLE[st]}>{st}</span>
                          <span className="text-[#F5EFE4] tabular-nums">
                            {count}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#2A2A32] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#D4A854]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Orders Table */}
              <div className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[rgba(245,239,228,0.08)] flex items-center justify-between">
                  <h2 className="text-sm font-medium text-[#F5EFE4]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setPanel('orders')}
                    className="text-xs text-[#D4A854] hover:text-[#E1BA6B] cursor-pointer"
                  >
                    Manage all
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-[#9E9689] border-b border-[rgba(245,239,228,0.08)]">
                        <th className="py-3 px-6 font-medium">ID</th>
                        <th className="py-3 px-4 font-medium">Customer</th>
                        <th className="py-3 px-4 font-medium">Product</th>
                        <th className="py-3 px-4 font-medium">Total</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(245,239,228,0.06)]">
                      {orders.slice(0, 5).map((o) => (
                        <tr
                          key={o.id}
                          onClick={() => openOrderDetail(o)}
                          className="hover:bg-[#232329] transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-6 text-xs text-[#9E9689] tabular-nums">
                            #{o.id}
                          </td>
                          <td className="py-3.5 px-4 text-[#F5EFE4]">
                            {o.name}
                          </td>
                          <td className="py-3.5 px-4 text-[#CFC6B8] max-w-[260px] truncate">
                            {o.product}
                          </td>
                          <td className="py-3.5 px-4 text-[#D4A854] tabular-nums">
                            {formatINR(o.total || 0)}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-xs font-medium ${STATUS_STYLE[o.status]}`}
                          >
                            {o.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── MENU PANEL ── */}
          {panel === 'menu' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={openNewCake}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add New Cake
                </button>
              </div>
              <div className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#9E9689] border-b border-[rgba(245,239,228,0.08)]">
                      <th className="py-3 px-6 font-medium">Cake</th>
                      <th className="py-3 px-4 font-medium">3D Preset</th>
                      <th className="py-3 px-4 font-medium">Price</th>
                      <th className="py-3 px-4 font-medium">Placement</th>
                      <th className="py-3 px-6 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(245,239,228,0.06)]">
                    {cakes.map((cake) => (
                      <tr key={cake.id} className="hover:bg-[#232329]">
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            {cake.img ? (
                              <img
                                src={cake.img}
                                alt={cake.name}
                                referrerPolicy="no-referrer"
                                className="w-11 h-11 rounded-lg object-cover bg-[#141416]"
                              />
                            ) : (
                              <div
                                className="w-11 h-11 rounded-lg border border-white/10"
                                style={{
                                  backgroundColor:
                                    FLAVOR_SPECS[cake.flavorId].swatchHex,
                                }}
                              />
                            )}
                            <div>
                              <p className="text-[#F5EFE4] font-medium">
                                {cake.name}
                              </p>
                              <p className="text-xs text-[#9E9689]">
                                {cake.size}
                                {cake.tag ? ` · ${cake.tag}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#CFC6B8]">
                          {FLAVOR_SPECS[cake.flavorId].name}
                        </td>
                        <td className="py-3.5 px-4 text-[#D4A854] font-medium tabular-nums">
                          {formatINR(cake.price)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#9E9689]">
                          {cake.featured ? 'Featured Grid' : 'Classics List'}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCake(cake)}
                              aria-label={`Edit ${cake.name}`}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#CFC6B8] hover:text-[#D4A854] hover:bg-[#2A2A32] cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCake(cake.id)}
                              aria-label={`Delete ${cake.name}`}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9E9689] hover:text-[#E57A7A] hover:bg-[#E57A7A]/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── ORDERS PANEL ── */}
          {panel === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-1.5 bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-1.5 rounded-xl w-fit">
                {(['All', ...ORDER_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      orderFilter === status
                        ? 'bg-[#D4A854] text-[#141416]'
                        : 'text-[#CFC6B8] hover:text-[#F5EFE4]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#9E9689] border-b border-[rgba(245,239,228,0.08)]">
                      <th className="py-3 px-6 font-medium">ID</th>
                      <th className="py-3 px-4 font-medium">Customer</th>
                      <th className="py-3 px-4 font-medium">Order</th>
                      <th className="py-3 px-4 font-medium">Total</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-6 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(245,239,228,0.06)]">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-12 text-center text-sm text-[#9E9689]"
                        >
                          No orders match this status.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#232329]">
                          <td className="py-3.5 px-6 text-xs text-[#9E9689] tabular-nums">
                            #{ord.id}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[#F5EFE4] font-medium">
                              {ord.name}
                            </p>
                            <p className="text-xs text-[#9E9689] tabular-nums">
                              {ord.phone}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 max-w-[260px]">
                            <p className="text-[#CFC6B8] truncate">
                              {ord.product}
                            </p>
                            <p className="text-xs text-[#9E9689]">
                              {ord.occasion} · {ord.time}
                              {ord.isCustom3D ? ' · 3D Custom' : ''}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-[#D4A854] tabular-nums">
                            {formatINR(ord.total || 0)}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-xs font-medium ${STATUS_STYLE[ord.status]}`}
                          >
                            {ord.status}
                          </td>
                          <td className="py-3.5 px-6">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openOrderDetail(ord)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#232329] hover:bg-[#2A2A32] text-xs text-[#CFC6B8] hover:text-[#F5EFE4] cursor-pointer"
                              >
                                Update
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(ord.id)}
                                aria-label={`Delete order ${ord.id}`}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9E9689] hover:text-[#E57A7A] hover:bg-[#E57A7A]/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── REVIEWS PANEL ── */}
          {panel === 'reviews' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={openNewReview}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add Review
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-[#F5EFE4]">
                            {rev.name}
                          </p>
                          <p className="text-xs text-[#9E9689]">
                            {rev.source} · {rev.rating}/5
                          </p>
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            rev.approved ? 'text-[#5EC28A]' : 'text-[#E6B152]'
                          }`}
                        >
                          {rev.approved ? 'Published' : 'Hidden'}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-[#CFC6B8] italic leading-relaxed">
                        “{rev.text}”
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[rgba(245,239,228,0.08)] flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleReviewApproval(rev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#232329] text-xs text-[#CFC6B8] hover:text-[#F5EFE4] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        {rev.approved ? 'Hide' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditReview(rev)}
                        aria-label={`Edit review by ${rev.name}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#CFC6B8] hover:text-[#D4A854] hover:bg-[#2A2A32] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSaveReviews(reviews.filter((r) => r.id !== rev.id));
                          onToast('Review deleted', 'info');
                        }}
                        aria-label={`Delete review by ${rev.name}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9E9689] hover:text-[#E57A7A] hover:bg-[#E57A7A]/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SETTINGS PANEL ── */}
          {panel === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveSettings(sDraft);
                  onToast('Bakery settings updated', 'success');
                }}
                className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-semibold text-[#F5EFE4]">
                  Bakery Details
                </h2>
                <div>
                  <label className="block text-xs text-[#CFC6B8] mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={sDraft.name}
                    onChange={(e) =>
                      setSDraft({ ...sDraft, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#CFC6B8] mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={sDraft.phone}
                    onChange={(e) =>
                      setSDraft({ ...sDraft, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#CFC6B8] mb-1">
                    Announcement Strip Text
                  </label>
                  <input
                    type="text"
                    value={sDraft.announcement}
                    onChange={(e) =>
                      setSDraft({ ...sDraft, announcement: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#CFC6B8] mb-1">
                      Open Hour (24h)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={sDraft.openHour}
                      onChange={(e) =>
                        setSDraft({
                          ...sDraft,
                          openHour: parseInt(e.target.value, 10) || 8,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#CFC6B8] mb-1">
                      Close Hour (24h)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={sDraft.closeHour}
                      onChange={(e) =>
                        setSDraft({
                          ...sDraft,
                          closeHour: parseInt(e.target.value, 10) || 21,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] tabular-nums"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </form>

              <div className="space-y-6">
                <form
                  onSubmit={handlePasswordChange}
                  className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-6 space-y-4"
                >
                  <h2 className="font-serif text-xl font-semibold text-[#F5EFE4]">
                    Admin Credentials
                  </h2>
                  <div>
                    <label className="block text-xs text-[#CFC6B8] mb-1">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      value={pwEmail}
                      onChange={(e) => setPwEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="password"
                      placeholder="Current"
                      value={pwCurrent}
                      onChange={(e) => setPwCurrent(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                    />
                    <input
                      type="password"
                      placeholder="New pass"
                      value={pwNew}
                      onChange={(e) => setPwNew(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                    />
                    <input
                      type="password"
                      placeholder="Confirm"
                      value={pwConfirm}
                      onChange={(e) => setPwConfirm(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg border border-[rgba(212,168,84,0.3)] text-[#D4A854] hover:bg-[#D4A854]/10 text-xs font-medium cursor-pointer"
                  >
                    Update Login
                  </button>
                </form>

                <div className="rounded-xl bg-[#1C1C20] border border-[rgba(212,168,84,0.14)] p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-[#F5EFE4]">
                    Data &amp; Backup
                  </h2>
                  <p className="text-xs text-[#9E9689] leading-relaxed">
                    Storefront orders, menu items, and reviews persist locally
                    across tabs in this browser.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#232329] border border-[rgba(245,239,228,0.12)] text-xs text-[#F5EFE4] hover:border-[#D4A854] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      Export JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        onToast('Demo bakery data restored', 'info');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E57A7A]/10 border border-[#E57A7A]/25 text-xs text-[#E57A7A] hover:bg-[#E57A7A]/20 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Reset Demo Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Cake CRUD Modal */}
      {cakeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveCake}
            className="w-full max-w-lg rounded-2xl bg-[#1C1C20] border border-[rgba(212,168,84,0.22)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
                {editingCake ? 'Edit Cake' : 'Add New Cake'}
              </h3>
              <button
                type="button"
                onClick={() => setCakeModalOpen(false)}
                className="text-[#9E9689] hover:text-[#F5EFE4] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">
                  Cake Name
                </label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">
                  Price (₹)
                </label>
                <input
                  type="number"
                  required
                  min={50}
                  value={cPrice}
                  onChange={(e) =>
                    setCPrice(parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">
                  Size
                </label>
                <input
                  type="text"
                  value={cSize}
                  onChange={(e) => setCSize(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">
                  3D Preset
                </label>
                <select
                  value={cFlavor}
                  onChange={(e) => setCFlavor(e.target.value as CakeFlavorId)}
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                >
                  {Object.values(FLAVOR_SPECS).map((fl) => (
                    <option key={fl.id} value={fl.id}>
                      {fl.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">Tag</label>
                <select
                  value={cTag}
                  onChange={(e) => setCTag(e.target.value as CakeTag)}
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                >
                  <option value="">None</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="Popular">Popular</option>
                  <option value="Special">Special</option>
                  <option value="New">New</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CFC6B8] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] resize-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#CFC6B8] cursor-pointer">
              <input
                type="checkbox"
                checked={cFeatured}
                onChange={(e) => setCFeatured(e.target.checked)}
                className="accent-[#D4A854]"
              />
              Show in Featured Studio Photo Grid
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCakeModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[rgba(245,239,228,0.12)] text-xs text-[#CFC6B8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold cursor-pointer"
              >
                Save Cake
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Order Status Modal */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleUpdateOrder}
            className="w-full max-w-md rounded-2xl bg-[#1C1C20] border border-[rgba(212,168,84,0.22)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
                Order #{activeOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="text-[#9E9689] hover:text-[#F5EFE4] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {activeOrder.snapshot && (
              <img
                src={activeOrder.snapshot}
                alt="3D cake order snapshot"
                className="w-full h-44 object-cover rounded-xl bg-[#141416] border border-[rgba(212,168,84,0.14)]"
              />
            )}

            <div className="text-xs text-[#CFC6B8] space-y-1 bg-[#141416] rounded-lg p-3.5 border border-[rgba(245,239,228,0.08)]">
              <p className="text-sm font-medium text-[#F5EFE4]">
                {activeOrder.name} · {activeOrder.phone}
              </p>
              <p>
                {activeOrder.product} × {activeOrder.qty}
              </p>
              <p>
                Occasion: {activeOrder.occasion} ·{' '}
                <span className="text-[#D4A854] tabular-nums">
                  {formatINR(activeOrder.total || 0)}
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs text-[#CFC6B8] mb-1">
                Status
              </label>
              <select
                value={oStatus}
                onChange={(e) => setOStatus(e.target.value as OrderStatus)}
                className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#CFC6B8] mb-1">
                Baker Notes
              </label>
              <textarea
                rows={2}
                value={oNotes}
                onChange={(e) => setONotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="px-4 py-2 rounded-lg border border-[rgba(245,239,228,0.12)] text-xs text-[#CFC6B8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold cursor-pointer"
              >
                Update Order
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveReview}
            className="w-full max-w-md rounded-2xl bg-[#1C1C20] border border-[rgba(212,168,84,0.22)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#F5EFE4]">
                {editingReview ? 'Edit Review' : 'Add Review'}
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-[#9E9689] hover:text-[#F5EFE4] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">
                  Customer
                </label>
                <input
                  type="text"
                  required
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#CFC6B8] mb-1">
                  Rating
                </label>
                <select
                  value={rRating}
                  onChange={(e) => setRRating(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} stars
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#CFC6B8] mb-1">
                Source
              </label>
              <input
                type="text"
                value={rSource}
                onChange={(e) => setRSource(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CFC6B8] mb-1">
                Review Text
              </label>
              <textarea
                rows={3}
                required
                value={rText}
                onChange={(e) => setRText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[rgba(245,239,228,0.12)] text-sm text-[#F5EFE4] resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[rgba(245,239,228,0.12)] text-xs text-[#CFC6B8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#D4A854] hover:bg-[#E1BA6B] text-[#141416] text-xs font-semibold cursor-pointer"
              >
                Save Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
