import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Phone, MapPin, MessageCircle, Star, BadgeCheck, UserPlus, Share2, Bookmark, ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function BusinessDetailModal({ business, onClose, requireAuth }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [following, setFollowing] = useState(false);
  const [tab, setTab] = useState("about");
  const [newRev, setNewRev] = useState({ rating: 5, text: "" });

  useEffect(() => {
    if (!business) return;
    api.get(`/reviews`, { params: { business_id: business.id } }).then((r) => setReviews(r.data)).catch(() => {});
  }, [business]);

  if (!business) return null;
  const b = business;

  const submitReview = requireAuth(async () => {
    if (!newRev.text.trim()) { toast.error("Write something"); return; }
    try {
      const r = await api.post("/reviews", { business_id: b.id, rating: newRev.rating, text: newRev.text });
      setReviews([r.data, ...reviews]);
      setNewRev({ rating: 5, text: "" });
      toast.success("Review posted");
    } catch { toast.error("Failed to post review"); }
  });

  return (
    <AnimatePresence>
      {business && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-0 sm:p-6 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#fafafa] border border-black rounded-none sm:rounded-none overflow-hidden my-0 sm:my-8 min-h-screen sm:min-h-0"
            data-testid="biz-detail-modal"
          >
            <div className="relative h-72 sm:h-80">
              <img src={b.images?.[0]} alt={b.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-transparent" />
              <button data-testid="biz-modal-close" onClick={onClose} className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-black/80">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="absolute top-4 right-4 flex gap-2">
                <button className="w-10 h-10 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-black/80"><Share2 className="w-4 h-4" /></button>
                <button className="w-10 h-10 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-black/80"><Bookmark className="w-4 h-4" /></button>
              </div>
              <div className="absolute bottom-4 left-6 right-6">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] uppercase tracking-widest text-[#f59e0b] font-bold">{b.category}</span>
                  {b.verified && <BadgeCheck className="w-4 h-4 text-[#dc2626]" />}
                </div>
                <h2 className="font-display text-3xl font-black tracking-tight">{b.name}</h2>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1"><Star className="w-4 h-4 fill-[#f59e0b] text-[#f59e0b]" /><span className="font-semibold">{b.rating.toFixed(1)}</span><span className="text-xs text-[#525252]">({b.review_count})</span></div>
                  <span className="text-xs text-[#525252]">·</span>
                  <span className="text-xs text-[#525252]">{b.sector}, {b.city}</span>
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="px-6 py-4 border-b border-black flex items-center gap-2 flex-wrap">
              <a href={`tel:${b.phone}`} data-testid="biz-call" className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#dc2626] hover:bg-[#991b1b] text-white text-sm font-semibold transition-all">
                <Phone className="w-4 h-4" /> Call
              </a>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(b.address)}`} target="_blank" rel="noreferrer" data-testid="biz-directions" className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#fafafa] border border-black hover:bg-[#f4f4f5] text-sm font-semibold transition-all">
                <MapPin className="w-4 h-4 text-[#ec4899]" /> Directions
              </a>
              <a href={`https://wa.me/${b.whatsapp?.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" data-testid="biz-whatsapp" className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#10b981] hover:opacity-90 text-black text-sm font-semibold transition-all">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <button
                data-testid="biz-follow"
                onClick={() => { setFollowing(!following); toast.success(following ? "Unfollowed" : "Following " + b.name); }}
                className={`ml-auto flex items-center gap-2 px-4 py-2 rounded-none text-sm font-semibold transition-all ${following ? "bg-[#f4f4f5] text-white" : "bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white"}`}
              >
                <UserPlus className="w-4 h-4" /> {following ? "Following" : "Follow"}
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 py-3 border-b border-black flex gap-6">
              {["about", "gallery", "products", "reviews"].map((t) => (
                <button
                  key={t}
                  data-testid={`tab-${t}`}
                  onClick={() => setTab(t)}
                  className={`text-sm font-semibold capitalize transition-all relative ${tab === t ? "text-white" : "text-[#525252]"}`}
                >
                  {t}
                  {tab === t && <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-[#ec4899] to-[#6366f1]" />}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tab === "about" && (
                <div className="space-y-4">
                  <p className="text-sm text-[#525252] leading-relaxed">{b.description}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-white rounded-none"><div className="text-[10px] uppercase text-[#737373] mb-1">Address</div><div className="text-sm">{b.address}</div></div>
                    <div className="p-3 bg-white rounded-none"><div className="text-[10px] uppercase text-[#737373] mb-1">Timing</div><div className="text-sm">{b.timing}</div></div>
                    <div className="p-3 bg-white rounded-none"><div className="text-[10px] uppercase text-[#737373] mb-1">Phone</div><div className="text-sm">{b.phone}</div></div>
                    <div className="p-3 bg-white rounded-none"><div className="text-[10px] uppercase text-[#737373] mb-1">Owner</div><div className="text-sm">{b.owner_name}</div></div>
                  </div>
                </div>
              )}

              {tab === "gallery" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {b.images?.map((img, i) => (
                    <img key={i} src={img} alt="" className="w-full aspect-square object-cover rounded-none" />
                  ))}
                </div>
              )}

              {tab === "products" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {b.products?.length ? b.products.map((p, i) => (
                    <div key={i} className="bg-white rounded-none overflow-hidden">
                      {p.image && <img src={p.image} className="w-full h-28 object-cover" alt={p.name} />}
                      <div className="p-3">
                        <div className="text-sm font-semibold truncate">{p.name}</div>
                        <div className="text-sm text-[#f59e0b] font-bold mt-1">{p.price}</div>
                      </div>
                    </div>
                  )) : <p className="col-span-full text-center text-[#737373] py-6">No products listed yet.</p>}
                </div>
              )}

              {tab === "reviews" && (
                <div className="space-y-4">
                  {user && (
                    <div className="p-4 bg-white rounded-none">
                      <div className="text-sm font-semibold mb-2">Write a review</div>
                      <div className="flex gap-1 mb-2">
                        {[1,2,3,4,5].map((r) => (
                          <button key={r} data-testid={`rate-${r}`} onClick={() => setNewRev({ ...newRev, rating: r })}>
                            <Star className={`w-5 h-5 ${r <= newRev.rating ? "fill-[#f59e0b] text-[#f59e0b]" : "text-[#737373]"}`} />
                          </button>
                        ))}
                      </div>
                      <textarea
                        data-testid="review-textarea"
                        value={newRev.text}
                        onChange={(e) => setNewRev({ ...newRev, text: e.target.value })}
                        placeholder="Share your experience..."
                        className="w-full bg-white border border-black rounded-lg p-3 text-sm resize-none focus:border-[#dc2626] outline-none"
                        rows={3}
                      />
                      <button data-testid="submit-review-btn" onClick={submitReview} className="mt-2 flex items-center gap-2 px-4 py-2 rounded-none bg-[#dc2626] hover:bg-[#991b1b] text-sm font-semibold">
                        <Send className="w-4 h-4" /> Post
                      </button>
                    </div>
                  )}
                  {reviews.length === 0 ? <p className="text-center text-[#737373] py-6">Be the first to review!</p> : reviews.map((r) => (
                    <div key={r.id} className="p-3 bg-white rounded-none">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-sm">{r.user_name}</div>
                        <div className="flex items-center gap-0.5">
                          {[1,2,3,4,5].map((i) => <Star key={i} className={`w-3 h-3 ${i <= r.rating ? "fill-[#f59e0b] text-[#f59e0b]" : "text-[#737373]"}`} />)}
                        </div>
                      </div>
                      <div className="text-[11px] text-[#737373] mt-0.5">{r.date_label}</div>
                      <p className="text-sm text-[#525252] mt-2 leading-relaxed">{r.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
