import { Home, Compass, LayoutGrid, ShoppingBag, Briefcase, Users, MessageCircle, MapPin, LogOut, Plus, PenSquare, Search, Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap, Bookmark, Radar } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

const NAV = [
  { key: "home", label: "Home", icon: Home },
  { key: "nearby", label: "Nearby", icon: Radar },
  { key: "explore", label: "Explore", icon: Compass },
  { key: "categories", label: "Categories", icon: LayoutGrid },
  { key: "market", label: "Local Market", icon: ShoppingBag },
  { key: "my-businesses", label: "My Listings", icon: Briefcase },
  { key: "bookmarks", label: "Bookmarks", icon: Bookmark },
  { key: "community", label: "Community", icon: Users },
  { key: "messages", label: "Messages", icon: MessageCircle, dynamicBadge: true },
  { key: "profile", label: "Profile", icon: Users },
];

const CATEGORY_ICONS = { Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap };

export default function LeftSidebar({ onAdd, onPost, onSearch, onLogin, onCategoryClick, view, onNav }) {
  const { user, login, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    const fetchUnread = () => api.get("/messages/unread-count").then((r) => setUnread(r.data.count)).catch(() => {});
    fetchUnread();
    const t = setInterval(fetchUnread, 15000);
    return () => clearInterval(t);
  }, [user]);
  return (
    <aside className="w-[280px] sticky top-0 h-screen border-r-2 border-black bg-white px-5 py-6 hidden lg:flex flex-col" data-testid="left-sidebar">
      <div className="flex items-center gap-3 mb-8 pb-6 border-b-2 border-black">
        <div className="w-12 h-12 bg-[#dc2626] flex items-center justify-center">
          <span className="text-white font-display font-black text-xl leading-none">+</span>
        </div>
        <div>
          <div className="font-logo text-2xl text-[#0a0a0a] leading-none">Town&apos;s Talk</div>
          <div className="text-[10px] text-[#737373] uppercase tracking-[0.2em] mt-1.5 font-bold">Tricity · Est. 2026</div>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-0.5">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = view === n.key;
          const badgeNum = n.dynamicBadge ? unread : null;
          return (
            <button
              key={n.key}
              data-testid={`nav-${n.key}`}
              onClick={() => onNav && onNav(n.key)}
              className={`group relative flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-all ${active ? "bg-black text-white" : "text-[#0a0a0a] hover:bg-[#fafafa]"}`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
              <span>{n.label}</span>
              {badgeNum > 0 && (
                <span data-testid={`badge-${n.key}`} className="ml-auto text-[10px] bg-[#dc2626] text-white px-1.5 py-0.5 font-bold min-w-[18px] text-center">{badgeNum}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col gap-2 my-4">
        <button data-testid="sidebar-add-business-btn" onClick={onAdd} className="w-full flex items-center justify-center gap-2 bg-[#dc2626] hover:bg-[#991b1b] text-white py-2.5 text-sm font-bold uppercase tracking-wider transition-all">
          <Plus className="w-4 h-4" strokeWidth={2.5} /> Add Business
        </button>
        <button data-testid="sidebar-post-req-btn" onClick={onPost} className="w-full flex items-center justify-center gap-2 bg-white border-2 border-black hover:bg-black hover:text-white py-2 text-sm font-bold uppercase tracking-wider transition-all">
          <PenSquare className="w-4 h-4" strokeWidth={2} /> Post Requirement
        </button>
        <button data-testid="sidebar-search-btn" onClick={onSearch} className="w-full flex items-center justify-between gap-2 border border-[#e5e5e5] hover:border-[#dc2626] py-2 px-3 text-xs text-[#525252] transition-all">
          <span className="flex items-center gap-2"><Search className="w-3.5 h-3.5" /> Search</span>
          <kbd className="text-[10px] bg-[#fafafa] border border-[#e5e5e5] px-1.5 py-0.5">/</kbd>
        </button>
      </div>

      {user ? (
        <div className="flex items-center gap-3 p-3 border-2 border-black">
          <div className="w-10 h-10 bg-[#dc2626] flex items-center justify-center text-white font-bold text-sm" data-testid="sidebar-user-avatar">
            {user.picture ? <img src={user.picture} alt="" className="w-10 h-10 object-cover" /> : (user.name?.[0] || "U").toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold truncate">{user.name}</div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider flex items-center gap-1 font-semibold"><MapPin className="w-3 h-3" />{user.city || "Tricity"}</div>
          </div>
          <button data-testid="sidebar-logout-btn" onClick={logout} className="text-[#737373] hover:text-[#dc2626]"><LogOut className="w-4 h-4" /></button>
        </div>
      ) : (
        <button data-testid="sidebar-login-btn" onClick={login} className="w-full bg-black text-white hover:bg-[#dc2626] py-3 text-sm font-bold uppercase tracking-wider transition-all">
          Sign in with Google
        </button>
      )}
    </aside>
  );
}
