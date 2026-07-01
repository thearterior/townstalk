import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Share2, Bookmark, MapPin, Clock, Star, MoreHorizontal, BadgeCheck, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function BusinessCard({ business, onOpen, requireAuth }) {
  const [liked, setLiked] = useState(false);
  const [likeBurst, setLikeBurst] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const b = business;

  useEffect(() => {
    api.get(`/businesses/${b.id}/likes`).then((r) => setLiked(r.data.liked)).catch(() => {});
  }, [b.id]);

  const onLike = requireAuth(async () => {
    setLikeBurst(true);
    setTimeout(() => setLikeBurst(false), 500);
    try {
      const r = await api.post(`/businesses/${b.id}/like`);
      setLiked(r.data.liked);
    } catch { toast.error("Failed to like"); }
  });

  const onBookmark = requireAuth(async () => {
    try {
      const r = await api.post(`/businesses/${b.id}/bookmark`);
      setBookmarked(r.data.bookmarked);
      toast.success(r.data.bookmarked ? "Saved to bookmarks" : "Removed from bookmarks");
    } catch { toast.error("Failed to bookmark"); }
  });

  const onShare = async () => {
    const text = `Check out ${b.name} on Town's Talk!`;
    if (navigator.share) {
      try { await navigator.share({ title: b.name, text, url: window.location.href }); return; } catch (_) { /* fallback */ }
    }
    await navigator.clipboard.writeText(`${text} - ${window.location.href}`);
    toast.success("Link copied to clipboard");
  };

  return (
    <article
      data-testid={`business-card-${b.id}`}
      className="bg-white border-2 border-black overflow-hidden group hover:border-[#dc2626] transition-all duration-200 shadow-none hover:shadow-[8px_8px_0_#dc2626]"
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="w-11 h-11 rounded-full bg-[#dc2626] flex items-center justify-center text-white font-display font-bold text-sm">
          {b.owner_initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <button onClick={onOpen} data-testid={`bizname-${b.id}`} className="font-semibold text-sm truncate hover:text-[#dc2626] transition-colors">{b.name}</button>
            {b.verified && <BadgeCheck className="w-4 h-4 text-[#dc2626] flex-shrink-0" />}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] uppercase tracking-wider text-[#a1a1aa] font-semibold">{b.category}</span>
            <span className="text-[#71717a]">·</span>
            <span className="text-[10px] text-[#71717a]">{b.city}</span>
          </div>
        </div>
        <button className="text-[#71717a] hover:text-white transition-colors p-1">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Image */}
      <div
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
        className="relative w-full block aspect-[16/10] overflow-hidden bg-[#fafafa] cursor-pointer"
      >
        <img
          src={b.images?.[activeImg]}
          alt={b.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {b.featured && <span className="text-[10px] font-bold uppercase tracking-widest bg-[#dc2626] text-white px-2 py-1">Featured</span>}
          {b.trending && <span className="text-[10px] font-bold uppercase tracking-widest bg-black text-white px-2 py-1">Trending</span>}
          {b.is_new && <span className="text-[10px] font-bold uppercase tracking-widest bg-white text-black border border-black px-2 py-1">New</span>}
        </div>
        {b.images?.length > 1 && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/70 backdrop-blur-sm px-2 py-1 text-[11px] font-medium text-white">
            <ImageIcon className="w-3 h-3" /> {activeImg + 1}/{b.images.length}
          </div>
        )}
        {b.images?.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
            {b.images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setActiveImg(i); }}
                className={`h-1.5 transition-all ${i === activeImg ? "w-6 bg-white" : "w-1.5 bg-white/40"}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 pb-2">
        <button onClick={onOpen} data-testid={`title-${b.id}`} className="text-left font-display text-lg font-bold hover:text-[#dc2626] transition-colors">{b.name}</button>
        <div className="flex items-center gap-2 mt-1">
          <div className="flex items-center gap-0.5">
            <Star className="w-3.5 h-3.5 fill-[#f59e0b] text-[#f59e0b]" />
            <span className="text-sm font-semibold">{b.rating.toFixed(1)}</span>
          </div>
          <span className="text-xs text-[#71717a]">({b.review_count} reviews)</span>
        </div>
        <p className="text-sm text-[#a1a1aa] mt-2 line-clamp-3 leading-relaxed">{b.description}</p>

        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t-2 border-black">
          <div className="flex items-center gap-2 text-xs text-[#a1a1aa]"><MapPin className="w-3.5 h-3.5 text-[#ec4899]" /><span className="truncate">{b.sector}, {b.city}</span></div>
          <div className="flex items-center gap-2 text-xs text-[#a1a1aa]"><Clock className="w-3.5 h-3.5 text-[#10b981]" /><span className="truncate">{b.timing}</span></div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-around px-2 py-2 border-t-2 border-black mt-2">
        <button data-testid={`like-${b.id}`} onClick={onLike} className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[#1a1a1a] transition-all">
          <motion.div animate={likeBurst ? { scale: [1, 1.4, 1] } : { scale: 1 }} transition={{ duration: 0.4 }}>
            <Heart className={`w-4 h-4 ${liked ? "fill-[#ef4444] text-[#ef4444]" : "text-[#a1a1aa]"}`} />
          </motion.div>
          <span className="text-xs font-medium">Like</span>
        </button>
        <button data-testid={`comment-${b.id}`} onClick={onOpen} className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[#1a1a1a] transition-all">
          <MessageCircle className="w-4 h-4 text-[#a1a1aa]" />
          <span className="text-xs font-medium">Reviews</span>
        </button>
        <button data-testid={`share-${b.id}`} onClick={onShare} className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[#1a1a1a] transition-all">
          <Share2 className="w-4 h-4 text-[#a1a1aa]" />
          <span className="text-xs font-medium">Share</span>
        </button>
        <button data-testid={`bookmark-${b.id}`} onClick={onBookmark} className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[#1a1a1a] transition-all">
          <Bookmark className={`w-4 h-4 ${bookmarked ? "fill-[#f59e0b] text-[#f59e0b]" : "text-[#a1a1aa]"}`} />
          <span className="text-xs font-medium">Save</span>
        </button>
      </div>

      {/* Products */}
      {b.products?.length > 0 && (
        <div className="px-4 pb-4 pt-3 border-t-2 border-black">
          <div className="text-[10px] uppercase tracking-widest text-[#71717a] font-semibold mb-2">Featured Products</div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            {b.products.map((p, i) => (
              <button key={i} onClick={onOpen} className="flex-shrink-0 w-32 rounded-xl bg-[#1a1a1a] border border-[#333333] overflow-hidden hover:border-[#6366f1] transition-all">
                {p.image && <img src={p.image} alt={p.name} className="w-full h-20 object-cover" loading="lazy" />}
                <div className="p-2">
                  <div className="text-xs font-semibold truncate">{p.name}</div>
                  <div className="text-[11px] text-[#f59e0b] font-bold mt-0.5">{p.price}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
