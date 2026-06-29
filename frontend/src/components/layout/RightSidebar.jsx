import { useEffect, useState } from "react";
import { ChevronDown, MapPin, Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap, FileCheck, Heart, Briefcase, Hammer, Users } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { api } from "@/lib/api";

const ICONS = { Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap };

const QUICK_SERVICES = [
  { label: "Driving License", icon: FileCheck, color: "from-[#6366f1] to-[#8b5cf6]" },
  { label: "Marriage Certificate", icon: Heart, color: "from-[#ec4899] to-[#f43f5e]" },
  { label: "Document Support", icon: Briefcase, color: "from-[#f59e0b] to-[#ef4444]" },
  { label: "Trades License", icon: Hammer, color: "from-[#10b981] to-[#06b6d4]" },
];

const GROUPS = [
  { name: "Tricity Entrepreneurs", members: "2.4k", badge: 12 },
  { name: "Mohali Home Owners", members: "1.1k", badge: 4 },
  { name: "Chandigarh Sector 17", members: "856", badge: 0 },
];

export default function RightSidebar({ city, onCityChange, onCategoryClick }) {
  const [locations, setLocations] = useState({});
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get("/locations").then((r) => setLocations(r.data)).catch(() => {});
    api.get("/categories").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  return (
    <aside className="w-[320px] sticky top-0 h-screen overflow-y-auto border-l-2 border-black bg-white px-5 py-6 hidden xl:flex flex-col gap-6" data-testid="right-sidebar">
      {/* Location selector */}
      <div>
        <div className="text-[11px] text-[#737373] uppercase tracking-widest mb-2 font-semibold">Showing results for</div>
        <Popover>
          <PopoverTrigger asChild>
            <button data-testid="location-selector-btn" className="w-full flex items-center justify-between p-3 bg-[#fafafa] border border-black hover:border-[#dc2626] rounded-none transition-all">
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#ec4899]" />
                <span className="font-semibold">{city === "all" ? "All Tricity" : city}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#737373]" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-[280px] bg-[#fafafa] border-black text-white">
            <button data-testid="loc-all" onClick={() => onCityChange("all")} className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-[#f4f4f5] ${city === "all" ? "bg-[#f4f4f5]" : ""}`}>
              All Tricity
            </button>
            {Object.entries(locations).map(([cityName, sectors]) => (
              <div key={cityName} className="mt-2">
                <button
                  data-testid={`loc-${cityName.toLowerCase()}`}
                  onClick={() => onCityChange(cityName)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[#f4f4f5] ${city === cityName ? "text-[#dc2626]" : ""}`}
                >
                  {cityName}
                </button>
                <div className="flex flex-wrap gap-1 px-3 mt-1">
                  {sectors.map((s) => (
                    <span key={s} className="text-[10px] px-2 py-1 rounded-full bg-white border border-black text-[#525252]">{s}</span>
                  ))}
                </div>
              </div>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      {/* Popular categories */}
      <div>
        <div className="text-[11px] text-[#737373] uppercase tracking-widest mb-3 font-semibold">Popular Categories</div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const Icon = ICONS[c.icon] || Wrench;
            return (
              <button
                key={c.name}
                data-testid={`cat-${c.name.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => onCategoryClick(c.name)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fafafa] border border-black hover:border-[#dc2626] text-xs font-medium transition-all"
              >
                <Icon className="w-3.5 h-3.5 text-[#f59e0b]" />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Services */}
      <div>
        <div className="text-[11px] text-[#737373] uppercase tracking-widest mb-3 font-semibold">Quick Services</div>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_SERVICES.map((s) => {
            const Icon = s.icon;
            return (
              <button key={s.label} data-testid={`qs-${s.label.toLowerCase().replace(/\s+/g, "-")}`} className="p-3 rounded-none bg-[#fafafa] border border-black hover:border-[#dc2626] transition-all text-left">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center mb-2`}>
                  <Icon className="w-4 h-4 text-white" strokeWidth={2} />
                </div>
                <div className="text-xs font-semibold leading-tight">{s.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Community Groups */}
      <div>
        <div className="text-[11px] text-[#737373] uppercase tracking-widest mb-3 font-semibold">Community Groups</div>
        <div className="flex flex-col gap-2">
          {GROUPS.map((g) => (
            <div key={g.name} className="flex items-center gap-3 p-2.5 rounded-none bg-[#fafafa] border border-black hover:bg-[#f4f4f5] cursor-pointer transition-all">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#dc2626] to-[#991b1b] flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{g.name}</div>
                <div className="text-[11px] text-[#737373]">{g.members} members</div>
              </div>
              {g.badge > 0 && <span className="text-[10px] bg-[#dc2626] text-white px-1.5 py-0.5 rounded-full font-bold">{g.badge}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="text-[10px] text-[#737373] text-center pt-4 border-t border-black">
        © Town&apos;s Talk · Tricity 2026
      </div>
    </aside>
  );
}
