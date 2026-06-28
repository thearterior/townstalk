import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Upload, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const CATEGORIES = ["Hardware", "Furniture", "Sanitary", "Paints", "Automobile", "Glass & Aluminum", "Stationery", "Electrical Services"];
const CITIES = ["Chandigarh", "Mohali", "Panchkula"];

export default function AddBusinessModal({ open, onClose, onCreated }) {
  const { user, login } = useAuth();
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    name: "", category: CATEGORIES[0], description: "",
    city: CITIES[0], sector: "", address: "",
    phone: "", whatsapp: "", timing: "", images: [], products: [],
    terms: false,
  });
  const [uploading, setUploading] = useState(false);

  if (!open) return null;

  const next = () => {
    if (step === 1 && !data.name) return toast.error("Business name required");
    if (step === 2 && !data.address) return toast.error("Address required");
    if (step === 3 && !data.phone) return toast.error("Phone required");
    setStep(step + 1);
  };

  const submit = async () => {
    if (!user) return login();
    if (!data.terms) return toast.error("Please accept the terms");
    try {
      const payload = { ...data };
      delete payload.terms;
      await api.post("/businesses", payload);
      toast.success("Business added successfully!");
      onCreated && onCreated();
      onClose();
      setStep(1);
      setData({ name: "", category: CATEGORIES[0], description: "", city: CITIES[0], sector: "", address: "", phone: "", whatsapp: "", timing: "", images: [], products: [], terms: false });
    } catch (e) { toast.error(e?.response?.data?.detail || "Failed"); }
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) { login(); return; }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await api.post("/upload", form, { headers: { "Content-Type": "multipart/form-data" } });
      const url = `${process.env.REACT_APP_BACKEND_URL}${r.data.url}`;
      setData({ ...data, images: [...data.images, url] });
      toast.success("Image uploaded");
    } catch { toast.error("Upload failed"); } finally { setUploading(false); }
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl bg-[#1a1a1a] border border-[#333333] rounded-3xl overflow-hidden my-8"
          data-testid="add-business-modal"
        >
          <div className="flex items-center justify-between p-6 border-b border-[#333333]">
            <div>
              <h3 className="font-display text-2xl font-bold">List your business</h3>
              <p className="text-xs text-[#71717a] mt-1">Step {step} of 4</p>
            </div>
            <button data-testid="add-biz-close" onClick={onClose} className="w-9 h-9 rounded-full bg-[#242424] hover:bg-[#2a2a2a] flex items-center justify-center"><X className="w-4 h-4" /></button>
          </div>

          {/* Progress */}
          <div className="px-6 pt-4">
            <div className="h-1 bg-[#242424] rounded-full overflow-hidden">
              <motion.div initial={false} animate={{ width: `${(step / 4) * 100}%` }} className="h-full bg-gradient-to-r from-[#6366f1] to-[#ec4899]" />
            </div>
          </div>

          <div className="p-6 space-y-4">
            {step === 1 && (
              <>
                <Field label="Business Name" required>
                  <input data-testid="biz-name-input" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} className="input" placeholder="e.g. Sharma Hardware Mart" />
                </Field>
                <Field label="Category">
                  <select data-testid="biz-cat-select" value={data.category} onChange={(e) => setData({ ...data, category: e.target.value })} className="input">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Description">
                  <textarea data-testid="biz-desc-input" rows={3} value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} className="input resize-none" placeholder="What makes your business special?" />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <Field label="City">
                  <select data-testid="biz-city-select" value={data.city} onChange={(e) => setData({ ...data, city: e.target.value })} className="input">
                    {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Sector / Phase">
                  <input data-testid="biz-sector-input" value={data.sector} onChange={(e) => setData({ ...data, sector: e.target.value })} className="input" placeholder="e.g. Sector 17 or Phase 7" />
                </Field>
                <Field label="Full Address" required>
                  <input data-testid="biz-address-input" value={data.address} onChange={(e) => setData({ ...data, address: e.target.value })} className="input" placeholder="Shop number, sector, city" />
                </Field>
              </>
            )}

            {step === 3 && (
              <>
                <Field label="Phone Number" required>
                  <input data-testid="biz-phone-input" value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })} className="input" placeholder="+91 98765 43210" />
                </Field>
                <Field label="WhatsApp">
                  <input data-testid="biz-wa-input" value={data.whatsapp} onChange={(e) => setData({ ...data, whatsapp: e.target.value })} className="input" placeholder="+91 98765 43210" />
                </Field>
                <Field label="Business Timing">
                  <input data-testid="biz-timing-input" value={data.timing} onChange={(e) => setData({ ...data, timing: e.target.value })} className="input" placeholder="9:00 AM – 8:00 PM" />
                </Field>
              </>
            )}

            {step === 4 && (
              <>
                <Field label="Photos">
                  <label data-testid="biz-photo-upload" className="block w-full p-6 border-2 border-dashed border-[#333333] rounded-xl hover:border-[#6366f1] cursor-pointer text-center">
                    <Upload className="w-6 h-6 mx-auto mb-2 text-[#a1a1aa]" />
                    <div className="text-sm font-semibold">{uploading ? "Uploading..." : "Tap to upload photo"}</div>
                    <input type="file" accept="image/*" onChange={onFile} className="hidden" />
                  </label>
                  {data.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {data.images.map((img, i) => <img key={i} src={img} alt="" className="w-full aspect-square object-cover rounded-lg" />)}
                    </div>
                  )}
                </Field>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input data-testid="biz-terms" type="checkbox" checked={data.terms} onChange={(e) => setData({ ...data, terms: e.target.checked })} className="mt-1 accent-[#6366f1]" />
                  <span className="text-xs text-[#a1a1aa]">I agree to the Terms of Service and confirm the information is accurate.</span>
                </label>
              </>
            )}
          </div>

          <div className="px-6 py-4 border-t border-[#333333] flex justify-between">
            <button
              data-testid="biz-back-btn"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-[#a1a1aa] disabled:opacity-30 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            {step < 4 ? (
              <button data-testid="biz-next-btn" onClick={next} className="flex items-center gap-1 px-5 py-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-sm font-semibold hover:opacity-90">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button data-testid="biz-submit-btn" onClick={submit} className="flex items-center gap-1 px-5 py-2 rounded-xl bg-gradient-to-r from-[#10b981] to-[#06b6d4] text-black text-sm font-semibold hover:opacity-90">
                <Check className="w-4 h-4" /> List Business
              </button>
            )}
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
