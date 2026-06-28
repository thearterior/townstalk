import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Search as SearchIcon, MegaphoneIcon } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const CATEGORIES = ["Hardware", "Furniture", "Sanitary", "Paints", "Automobile", "Glass & Aluminum", "Stationery", "Electrical Services", "Other"];
const CITIES = ["Chandigarh", "Mohali", "Panchkula"];

export default function PostRequirementModal({ open, onClose }) {
  const { user, login } = useAuth();
  const [d, setD] = useState({ type: "looking", title: "", category: CATEGORIES[0], description: "", budget: "", city: CITIES[0] });

  if (!open) return null;

  const submit = async () => {
    if (!user) return login();
    if (!d.title.trim()) return toast.error("Title required");
    try {
      await api.post("/requirements", d);
      toast.success("Requirement posted!");
      onClose();
      setD({ type: "looking", title: "", category: CATEGORIES[0], description: "", budget: "", city: CITIES[0] });
    } catch { toast.error("Failed"); }
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-[#1a1a1a] border border-[#333333] rounded-3xl overflow-hidden my-8" data-testid="post-req-modal">
          <div className="flex items-center justify-between p-6 border-b border-[#333333]">
            <h3 className="font-display text-2xl font-bold">Post a Requirement</h3>
            <button data-testid="post-req-close" onClick={onClose} className="w-9 h-9 rounded-full bg-[#242424] hover:bg-[#2a2a2a] flex items-center justify-center"><X className="w-4 h-4" /></button>
          </div>

          <div className="p-6 space-y-4">
            {/* Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#0f0f0f] border border-[#333333] rounded-xl">
              <button data-testid="req-type-looking" onClick={() => setD({ ...d, type: "looking" })} className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${d.type === "looking" ? "bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-white" : "text-[#a1a1aa]"}`}>
                <SearchIcon className="w-4 h-4" /> Looking For
              </button>
              <button data-testid="req-type-offering" onClick={() => setD({ ...d, type: "offering" })} className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${d.type === "offering" ? "bg-gradient-to-r from-[#f59e0b] to-[#ef4444] text-white" : "text-[#a1a1aa]"}`}>
                <MegaphoneIcon className="w-4 h-4" /> Offering
              </button>
            </div>

            <Field label="Title" required>
              <input data-testid="req-title-input" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} className="input" placeholder={d.type === "looking" ? "Need an electrician in Sector 22" : "Offering plumbing services in Panchkula"} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category">
                <select data-testid="req-cat-select" value={d.category} onChange={(e) => setD({ ...d, category: e.target.value })} className="input">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="City">
                <select data-testid="req-city-select" value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} className="input">
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Description">
              <textarea data-testid="req-desc-input" rows={3} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} className="input resize-none" placeholder="Add more details to help others respond" />
            </Field>
            <Field label="Budget Range">
              <input data-testid="req-budget-input" value={d.budget} onChange={(e) => setD({ ...d, budget: e.target.value })} className="input" placeholder="₹5,000 – ₹20,000" />
            </Field>
          </div>

          <div className="px-6 py-4 border-t border-[#333333] flex justify-end">
            <button data-testid="req-submit-btn" onClick={submit} className="flex items-center gap-1 px-5 py-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-sm font-semibold hover:opacity-90">
              <Check className="w-4 h-4" /> Post
            </button>
          </div>
        </motion.div>
      </motion.div>
      <style>{`.input{width:100%;background:#0f0f0f;border:1px solid #333;color:white;padding:10px 12px;border-radius:10px;font-size:14px;outline:none}.input:focus{border-color:#6366f1}`}</style>
    </AnimatePresence>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="text-[11px] uppercase tracking-wider text-[#71717a] font-semibold">{label} {required && <span className="text-[#ef4444]">*</span>}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
