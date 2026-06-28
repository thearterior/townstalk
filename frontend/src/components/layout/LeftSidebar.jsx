import { Home, Compass, LayoutGrid, ShoppingBag, Briefcase, Users, MessageCircle, MapPin, LogOut, Plus, PenSquare, Search, Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap } from "lucide-react";
import { useAuth } from "@/lib/auth";

const NAV = [
  { key: "home", label: "Home", icon: Home, badge: null },
  { key: "explore", label: "Explore", icon: Compass },
  { key: "categories", label: "Categories", icon: LayoutGrid },
  { key: "market", label: "Local Market", icon: ShoppingBag },
  { key: "my-businesses", label: "My Listings", icon: Briefcase },
  { key: "bookmarks", label: "Bookmarks", icon: MessageCircle },
  { key: "community", label: "Community", icon: Users },
  { key: "messages", label: "Messages", icon: MessageCircle, badge: 3 },
  { key: "profile", label: "Profile", icon: Users },
];

const CATEGORY_ICONS = { Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap };

export default function LeftSidebar({ onAdd, onPost, onSearch, onLogin, onCategoryClick, view, onNav }) {
  const { user, login, logout } = useAuth();
  return (
    <aside className="w-[280px] sticky top-0 h-screen border-r border-[#333333] bg-[#0f0f0f] px-5 py-6 hidden lg:flex flex-col" data-testid="left-sidebar">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center shadow-[0_0_24px_rgba(236,72,153,0.35)]">
          <MapPin className="w-5 h-5 text-white" strokeWidth={2.2} />
        </div>
        <div>
          <div className="font-logo text-xl font-black tracking-tight leading-none">Town&apos;s Talk</div>
          <div className="text-[11px] text-[#71717a] uppercase tracking-widest mt-1">Tricity Directory</div>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-1">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = view === n.key;
          return (
            <button
              key={n.key}
              data-testid={`nav-${n.key}`}
              onClick={() => onNav && onNav(n.key)}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? "bg-[#1a1a1a] text-white" : "text-[#a1a1aa] hover:text-white hover:bg-[#1a1a1a]"}`}
            >
              {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-gradient-to-b from-[#ec4899] to-[#6366f1]" />}
              <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
              <span>{n.label}</span>
              {n.badge && (
                <span className="ml-auto text-[10px] bg-[#ec4899] text-white px-1.5 py-0.5 rounded-full font-bold">{n.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col gap-2 mb-4">
        <button
          data-testid="sidebar-add-business-btn"
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#6366f1] to-[#ec4899] hover:opacity-90 text-white py-2.5 rounded-xl text-sm font-semibold shadow-[0_4px_20px_rgba(99,102,241,0.3)] transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} /> Add Business
        </button>
        <button
          data-testid="sidebar-post-req-btn"
          onClick={onPost}
          className="w-full flex items-center justify-center gap-2 bg-[#1a1a1a] border border-[#333333] hover:bg-[#2a2a2a] py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <PenSquare className="w-4 h-4" strokeWidth={2} /> Post Requirement
        </button>
        <button
          data-testid="sidebar-search-btn"
          onClick={onSearch}
          className="w-full flex items-center justify-between gap-2 bg-[#1a1a1a] border border-[#333333] hover:bg-[#2a2a2a] py-2 px-3 rounded-xl text-xs text-[#a1a1aa] transition-all"
        >
          <span className="flex items-center gap-2"><Search className="w-3.5 h-3.5" /> Search</span>
          <kbd className="text-[10px] bg-[#0f0f0f] border border-[#333333] px-1.5 py-0.5 rounded">/</kbd>
        </button>
      </div>

      {user ? (
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#1a1a1a] border border-[#333333]">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center text-white font-bold text-sm" data-testid="sidebar-user-avatar">
            {user.picture ? <img src={user.picture} alt="" className="w-10 h-10 rounded-full object-cover" /> : (user.name?.[0] || "U").toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">{user.name}</div>
            <div className="text-[11px] text-[#71717a] flex items-center gap-1"><MapPin className="w-3 h-3" /> {user.city || "Tricity"}</div>
          </div>
          <button data-testid="sidebar-logout-btn" onClick={logout} className="text-[#71717a] hover:text-[#ef4444] transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          data-testid="sidebar-login-btn"
          onClick={login}
          className="w-full bg-[#1a1a1a] border border-[#333333] hover:border-[#6366f1] py-3 rounded-xl text-sm font-semibold transition-all"
        >
          Sign in with Google
        </button>
      )}
    </aside>
  );
}
