import { Home, Compass, Plus, Users, User } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function MobileBottomNav({ onAdd, onSearch, onLogin }) {
  const { user, login } = useAuth();
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#0f0f0f]/95 backdrop-blur-xl border-t border-[#333333] flex items-center justify-around z-40 lg:hidden" data-testid="mobile-bottom-nav">
      <button data-testid="mnav-home" className="flex flex-col items-center gap-0.5 text-[#6366f1] text-[10px]">
        <Home className="w-5 h-5" strokeWidth={2} />Home
      </button>
      <button data-testid="mnav-explore" onClick={onSearch} className="flex flex-col items-center gap-0.5 text-[#a1a1aa] text-[10px]">
        <Compass className="w-5 h-5" strokeWidth={1.8} />Explore
      </button>
      <button data-testid="mnav-add" onClick={onAdd} className="relative -mt-8 w-14 h-14 rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] flex items-center justify-center shadow-[0_0_24px_rgba(99,102,241,0.5)]">
        <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />
      </button>
      <button data-testid="mnav-community" className="flex flex-col items-center gap-0.5 text-[#a1a1aa] text-[10px]">
        <Users className="w-5 h-5" strokeWidth={1.8} />Community
      </button>
      <button
        data-testid="mnav-profile"
        onClick={user ? undefined : login}
        className="flex flex-col items-center gap-0.5 text-[#a1a1aa] text-[10px]"
      >
        <User className="w-5 h-5" strokeWidth={1.8} />Profile
      </button>
    </nav>
  );
}
