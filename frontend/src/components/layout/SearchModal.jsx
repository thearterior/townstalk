import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Star, MapPin } from "lucide-react";
import { api } from "@/lib/api";

const FILTERS = ["All", "Hardware", "Furniture", "Sanitary", "Paints", "Automobile", "Electrical Services"];
const POPULAR = ["Hardware in Sector 22", "Modular furniture Mohali", "Inverter installation", "Glass partition"];

export default function SearchModal({ open, onClose, onSelect }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQ(""); setCat("All"); setResults([]);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!q && cat === "All") { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(() => {
      const params = {};
      if (q) params.q = q;
      if (cat !== "All") params.category = cat;
      api.get("/businesses", { params }).then((r) => setResults(r.data)).finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [q, cat, open]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 pt-16" onClick={onClose}>
        <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl bg-[#fafafa] border border-black rounded-none overflow-hidden" data-testid="search-modal">
          <div className="p-4 border-b border-black flex items-center gap-3">
            <Search className="w-5 h-5 text-[#525252]" />
            <input
              data-testid="search-input"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search businesses, products, services..."
              className="flex-1 bg-transparent outline-none text-base placeholder-[#71717a]"
            />
            <button data-testid="search-close" onClick={onClose} className="w-8 h-8 rounded-full bg-white hover:bg-[#f4f4f5] flex items-center justify-center"><X className="w-4 h-4" /></button>
          </div>

          <div className="p-4 border-b border-black flex gap-2 overflow-x-auto no-scrollbar">
            {FILTERS.map((f) => (
              <button
                key={f}
                data-testid={`searchf-${f.toLowerCase()}`}
                onClick={() => setCat(f)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${cat === f ? "bg-white text-black" : "bg-white border border-black text-[#525252] hover:text-white"}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-4">
            {!q && cat === "All" ? (
              <div>
                <div className="text-[11px] uppercase tracking-widest text-[#737373] font-semibold mb-2">Popular searches</div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR.map((p) => (
                    <button key={p} onClick={() => setQ(p)} className="text-sm px-3 py-1.5 rounded-full bg-white hover:bg-[#f4f4f5] text-[#525252]">{p}</button>
                  ))}
                </div>
              </div>
            ) : loading ? (
              <div className="py-12 text-center text-[#737373] text-sm">Searching...</div>
            ) : results.length === 0 ? (
              <div className="py-12 text-center text-[#737373] text-sm">No results found</div>
            ) : (
              <div className="flex flex-col gap-2">
                {results.map((r) => (
                  <button key={r.id} data-testid={`search-result-${r.id}`} onClick={() => onSelect(r)} className="flex items-center gap-3 p-2 rounded-none hover:bg-white text-left transition-all">
                    <img src={r.images?.[0]} alt="" className="w-14 h-14 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{r.name}</div>
                      <div className="text-[11px] text-[#737373] flex items-center gap-2 mt-0.5">
                        <span>{r.category}</span><span>·</span>
                        <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-[#f59e0b] text-[#f59e0b]" />{r.rating}</span>
                        <span>·</span>
                        <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{r.city}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
