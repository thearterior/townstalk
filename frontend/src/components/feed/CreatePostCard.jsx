import { Search, Plus, Image as ImageIcon, Briefcase } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function CreatePostCard({ onClick, onAdd }) {
  const { user } = useAuth();
  return (
    <div className="bg-[#fafafa] border border-black rounded-none p-4 flex items-center gap-3" data-testid="create-post-card">
      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center text-white font-bold text-sm">
        {user?.picture ? <img src={user.picture} alt="" className="w-10 h-10 rounded-full object-cover" /> : (user?.name?.[0] || "T").toUpperCase()}
      </div>
      <button
        data-testid="create-post-search-btn"
        onClick={onClick}
        className="flex-1 text-left px-4 py-2.5 rounded-full bg-white border border-black text-[#737373] text-sm hover:bg-[#f4f4f5] transition-all"
      >
        <Search className="w-4 h-4 inline mr-2" /> Search businesses, products, services...
      </button>
      <button
        data-testid="create-post-add-btn"
        onClick={onAdd}
        className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white text-xs font-semibold hover:opacity-90 transition-all"
      >
        <Plus className="w-4 h-4" strokeWidth={2.5} /> List
      </button>
    </div>
  );
}
