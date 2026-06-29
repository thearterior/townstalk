import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import LeftSidebar from "@/components/layout/LeftSidebar";
import RightSidebar from "@/components/layout/RightSidebar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import StoriesBar from "@/components/feed/StoriesBar";
import CreatePostCard from "@/components/feed/CreatePostCard";
import FilterChips from "@/components/feed/FilterChips";
import BusinessCard from "@/components/business/BusinessCard";
import BusinessDetailModal from "@/components/business/BusinessDetailModal";
import AddBusinessModal from "@/components/business/AddBusinessModal";
import PostRequirementModal from "@/components/business/PostRequirementModal";
import SearchModal from "@/components/layout/SearchModal";
import LoginGate from "@/components/layout/LoginGate";
import { MessagesView, BookmarksView, MyBusinessesView, RequirementsView, ProfileView, CommunityView } from "@/components/views/AllViews";
import NearbyView from "@/components/views/NearbyView";

export default function Home() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("all");
  const [filter, setFilter] = useState("all");
  const [category, setCategory] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showPost, setShowPost] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [view, setView] = useState("home");

  const load = async () => {
    setLoading(true);
    try {
      const params = { filter };
      if (city !== "all") params.city = city;
      if (category) params.category = category;
      const r = await api.get("/businesses", { params });
      setBusinesses(r.data);
    } catch (e) {
      toast.error("Failed to load businesses");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [city, filter, category]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const requireAuth = (fn) => () => {
    if (!user) { setShowLogin(true); return; }
    fn();
  };

  return (
    <div className="min-h-screen bg-white text-[#0a0a0a] flex swiss-grid-bg">
      <LeftSidebar
        onAdd={requireAuth(() => setShowAdd(true))}
        onPost={requireAuth(() => setShowPost(true))}
        onSearch={() => setShowSearch(true)}
        onLogin={() => setShowLogin(true)}
        onCategoryClick={(c) => setCategory(c)}
        view={view}
        onNav={(k) => setView(k)}
      />

      <main className="flex-1 max-w-[680px] mx-auto w-full pb-24 lg:pb-8 pt-6 px-4 sm:px-6 flex flex-col gap-6" data-testid="main-feed">
        <header className="flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center font-logo font-black text-white text-sm">TT</div>
            <span className="font-logo text-xl font-black tracking-tight">Town&apos;s Talk</span>
          </div>
          <button
            data-testid="mobile-search-btn"
            onClick={() => setShowSearch(true)}
            className="w-10 h-10 rounded-full bg-[#1a1a1a] border border-[#333333] flex items-center justify-center hover:bg-[#2a2a2a]"
          >
            <i className="fa fa-search text-[#a1a1aa]" />
          </button>
        </header>

        <StoriesBar onSelect={(s) => setCategory(s)} />
        <CreatePostCard onClick={() => setShowSearch(true)} onAdd={requireAuth(() => setShowAdd(true))} />

        {view === "home" || view === "explore" || view === "categories" ? (
          <>
            <FilterChips active={filter} onChange={setFilter} category={category} onClearCategory={() => setCategory(null)} />
            {loading ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-12 h-12 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
                <p className="text-[#a1a1aa] text-sm">Loading businesses across Tricity...</p>
              </div>
            ) : businesses.length === 0 ? (
              <div className="text-center py-20 text-[#a1a1aa]">
                <i className="fa fa-store text-4xl mb-4 opacity-40" />
                <p>No businesses match these filters.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <AnimatePresence>
                  {businesses.map((b, i) => (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.4) }}
                    >
                      <BusinessCard
                        business={b}
                        onOpen={() => setSelected(b)}
                        requireAuth={(fn) => () => { if (!user) { setShowLogin(true); return; } fn(); }}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        ) : view === "messages" ? (
          <MessagesView />
        ) : view === "bookmarks" ? (
          <BookmarksView onOpen={(b) => setSelected(b)} />
        ) : view === "my-businesses" ? (
          <MyBusinessesView onAdd={requireAuth(() => setShowAdd(true))} onOpen={(b) => setSelected(b)} />
        ) : view === "market" ? (
          <RequirementsView onPost={requireAuth(() => setShowPost(true))} />
        ) : view === "community" ? (
          <CommunityView />
        ) : view === "nearby" ? (
          <NearbyView />
        ) : view === "profile" ? (
          <ProfileView />
        ) : null}
      </main>

      <RightSidebar city={city} onCityChange={setCity} onCategoryClick={(c) => setCategory(c)} />

      <MobileBottomNav
        onAdd={requireAuth(() => setShowAdd(true))}
        onSearch={() => setShowSearch(true)}
        onLogin={() => setShowLogin(true)}
        view={view}
        onNav={(k) => setView(k)}
      />

      <BusinessDetailModal
        business={selected}
        onClose={() => setSelected(null)}
        requireAuth={(fn) => () => { if (!user) { setShowLogin(true); return; } fn(); }}
      />
      <AddBusinessModal open={showAdd} onClose={() => setShowAdd(false)} onCreated={load} />
      <PostRequirementModal open={showPost} onClose={() => setShowPost(false)} />
      <SearchModal open={showSearch} onClose={() => setShowSearch(false)} onSelect={(b) => { setShowSearch(false); setSelected(b); }} />
      <LoginGate open={showLogin} onClose={() => setShowLogin(false)} />
    </div>
  );
}
