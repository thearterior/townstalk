import { X, Sparkles, ShieldCheck, MapPin, Clock } from "lucide-react";

const FILTERS = [
  { key: "all", label: "All", icon: Sparkles, color: "#6366f1" },
  { key: "trending", label: "Trending", icon: Sparkles, color: "#ec4899" },
  { key: "verified", label: "Verified", icon: ShieldCheck, color: "#10b981" },
  { key: "nearby", label: "Nearby", icon: MapPin, color: "#f59e0b" },
  { key: "new", label: "New", icon: Clock, color: "#06b6d4" },
];

export default function FilterChips({ active, onChange, category, onClearCategory }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" data-testid="filter-chips">
      {category && (
        <button
          data-testid="active-category-chip"
          onClick={onClearCategory}
          className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#6366f1] text-white text-xs font-semibold"
        >
          {category} <X className="w-3 h-3" />
        </button>
      )}
      {FILTERS.map((f) => {
        const Icon = f.icon;
        const isActive = active === f.key;
        return (
          <button
            key={f.key}
            data-testid={`filter-${f.key}`}
            onClick={() => onChange(f.key)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${isActive ? "bg-white text-black border-white" : "bg-[#1a1a1a] text-[#a1a1aa] border-[#333333] hover:border-[#6366f1] hover:text-white"}`}
          >
            <Icon className="w-3.5 h-3.5" style={{ color: isActive ? f.color : undefined }} />
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
