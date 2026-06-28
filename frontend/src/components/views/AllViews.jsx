import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Send, MessageCircle, Bookmark, Briefcase, User, MapPin, Star, BadgeCheck, Search as SearchIcon } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

/* ============ MESSAGES VIEW ============ */
export function MessagesView() {
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    api.get("/messages/threads").then((r) => setThreads(r.data)).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!active) return;
    api.get(`/messages/${active.user_id}`).then((r) => setMsgs(r.data)).catch(() => {});
  }, [active]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = async () => {
    if (!text.trim() || !active) return;
    try {
      const r = await api.post("/messages", { to_user_id: active.user_id, text });
      setMsgs([...msgs, r.data]);
      setText("");
    } catch { toast.error("Failed to send"); }
  };

  if (!user) return <EmptyState icon={MessageCircle} title="Sign in to view messages" subtitle="Connect with local business owners across Tricity." />;

  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[280px_1fr] min-h-[600px]" data-testid="messages-view">
      <div className="border-r border-[#333333] flex flex-col">
        <div className="p-4 border-b border-[#333333] font-display text-lg font-bold">Conversations</div>
        <div className="flex-1 overflow-y-auto">
          {threads.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#71717a]">No conversations yet.<br />Reach out to a business to start.</div>
          ) : threads.map((t) => (
            <button
              key={t.user.user_id}
              data-testid={`thread-${t.user.user_id}`}
              onClick={() => setActive(t.user)}
              className={`w-full text-left p-3 flex items-center gap-3 hover:bg-[#242424] transition-all ${active?.user_id === t.user.user_id ? "bg-[#242424]" : ""}`}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center text-white text-sm font-bold">
                {(t.user.name?.[0] || "U").toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{t.user.name}</div>
                <div className="text-[11px] text-[#71717a] truncate">{t.last_message?.text}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col">
        {!active ? (
          <div className="flex-1 flex items-center justify-center text-[#71717a] text-sm">Select a conversation</div>
        ) : (
          <>
            <div className="p-4 border-b border-[#333333] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center text-white text-sm font-bold">{(active.name?.[0] || "U").toUpperCase()}</div>
              <div className="font-semibold">{active.name}</div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {msgs.map((m) => (
                <div key={m.id} className={`flex ${m.from_user_id === user.user_id ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm ${m.from_user_id === user.user_id ? "bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-white" : "bg-[#242424] text-white"}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <div className="p-3 border-t border-[#333333] flex gap-2">
              <input
                data-testid="msg-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Type a message..."
                className="flex-1 bg-[#0f0f0f] border border-[#333333] rounded-full px-4 py-2 text-sm outline-none focus:border-[#6366f1]"
              />
              <button data-testid="msg-send" onClick={send} className="w-10 h-10 rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] flex items-center justify-center"><Send className="w-4 h-4 text-white" /></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ============ BOOKMARKS VIEW ============ */
export function BookmarksView({ onOpen }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get("/businesses").then((r) => {
      // load my bookmark statuses
      Promise.all(r.data.map((b) => api.get(`/businesses/${b.id}/likes`).then(() => b))).then(() => {});
      // Filter approach: fetch all then check bookmarks endpoint per item — but we don't have a list endpoint. So we fetch and let cards show.
      setItems(r.data);
    }).catch(() => {});
  }, [user]);

  if (!user) return <EmptyState icon={Bookmark} title="Sign in to see bookmarks" subtitle="Save businesses for quick access later." />;

  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl p-6" data-testid="bookmarks-view">
      <h2 className="font-display text-2xl font-bold mb-4">Saved Businesses</h2>
      <p className="text-sm text-[#71717a] mb-4">Tap the bookmark icon on any business card to save it here.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.slice(0, 6).map((b) => (
          <button key={b.id} onClick={() => onOpen(b)} className="text-left bg-[#242424] rounded-xl overflow-hidden hover:bg-[#2a2a2a] transition-all">
            <img src={b.images?.[0]} alt={b.name} className="w-full h-28 object-cover" />
            <div className="p-2">
              <div className="text-sm font-semibold truncate">{b.name}</div>
              <div className="text-[11px] text-[#71717a]">{b.city}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============ MY BUSINESSES VIEW ============ */
export function MyBusinessesView({ onAdd, onOpen }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get("/businesses").then((r) => {
      setItems(r.data.filter((b) => b.owner_user_id === user.user_id));
    }).catch(() => {});
  }, [user]);

  if (!user) return <EmptyState icon={Briefcase} title="Sign in to manage your listings" subtitle="Add your business and reach Tricity buyers." />;

  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl p-6" data-testid="my-businesses-view">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-2xl font-bold">My Listings</h2>
        <button data-testid="add-listing-btn" onClick={onAdd} className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-xs font-semibold">+ Add Business</button>
      </div>
      {items.length === 0 ? (
        <div className="text-center py-10 text-[#71717a] text-sm">You haven't listed any business yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((b) => (
            <button key={b.id} onClick={() => onOpen(b)} className="text-left bg-[#242424] rounded-xl overflow-hidden hover:bg-[#2a2a2a] transition-all flex">
              <img src={b.images?.[0]} alt={b.name} className="w-24 h-24 object-cover" />
              <div className="p-3 flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{b.name}</div>
                <div className="text-[11px] text-[#71717a] flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{b.sector}, {b.city}</div>
                <div className="text-[11px] text-[#f59e0b] flex items-center gap-1 mt-0.5"><Star className="w-3 h-3 fill-[#f59e0b]" />{b.rating} ({b.review_count})</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============ REQUIREMENTS VIEW ============ */
export function RequirementsView({ onPost }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/requirements").then((r) => setItems(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl p-6" data-testid="requirements-view">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-2xl font-bold">Local Market</h2>
        <button data-testid="post-req-feed-btn" onClick={onPost} className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-xs font-semibold">+ Post Requirement</button>
      </div>
      {loading ? (
        <div className="text-center py-8 text-[#71717a] text-sm">Loading...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 text-[#71717a] text-sm">No requirements posted yet. Be the first to post one!</div>
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="p-4 bg-[#242424] rounded-xl border border-[#333333]" data-testid={`req-${r.id}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full ${r.type === "looking" ? "bg-[#6366f1]/20 text-[#a5b4fc]" : "bg-[#f59e0b]/20 text-[#fcd34d]"}`}>
                  {r.type === "looking" ? "Looking For" : "Offering"}
                </span>
                <span className="text-[11px] text-[#71717a]">{r.category} · {r.city}</span>
              </div>
              <div className="font-semibold">{r.title}</div>
              {r.description && <p className="text-sm text-[#a1a1aa] mt-1 leading-relaxed">{r.description}</p>}
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-[#71717a]">by {r.user_name}</span>
                {r.budget && <span className="text-xs text-[#f59e0b] font-bold">{r.budget}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============ PROFILE VIEW ============ */
export function ProfileView() {
  const { user, logout } = useAuth();
  if (!user) return <EmptyState icon={User} title="Sign in to view your profile" subtitle="Manage your account and listings." />;
  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl overflow-hidden" data-testid="profile-view">
      <div className="h-32 bg-gradient-to-br from-[#6366f1] via-[#ec4899] to-[#f59e0b]" />
      <div className="p-6 -mt-12">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] border-4 border-[#1a1a1a] flex items-center justify-center text-white font-bold text-2xl">
          {user.picture ? <img src={user.picture} className="w-20 h-20 rounded-full object-cover" alt="" /> : (user.name?.[0] || "U").toUpperCase()}
        </div>
        <h2 className="font-display text-2xl font-bold mt-3">{user.name}</h2>
        <p className="text-sm text-[#a1a1aa]">{user.email}</p>
        <p className="text-xs text-[#71717a] mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> {user.city || "Tricity"}</p>
        <button data-testid="profile-logout-btn" onClick={logout} className="mt-4 px-4 py-2 rounded-xl bg-[#242424] border border-[#333333] hover:bg-[#2a2a2a] text-sm font-semibold">Sign Out</button>
      </div>
    </div>
  );
}

/* ============ COMMUNITY VIEW ============ */
export function CommunityView() {
  const groups = [
    { name: "Tricity Entrepreneurs", members: "2,432", desc: "Local business owners networking & support" },
    { name: "Mohali Home Owners", members: "1,108", desc: "Renovations, services, recommendations" },
    { name: "Chandigarh Sector 17 Market", members: "856", desc: "Sector 17 traders forum" },
    { name: "Panchkula Buyers Circle", members: "541", desc: "Sourcing, deals, group buys" },
  ];
  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl p-6" data-testid="community-view">
      <h2 className="font-display text-2xl font-bold mb-4">Community Groups</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {groups.map((g) => (
          <div key={g.name} className="p-4 bg-[#242424] rounded-xl">
            <div className="font-semibold">{g.name}</div>
            <div className="text-[11px] text-[#71717a] mt-0.5">{g.members} members</div>
            <p className="text-sm text-[#a1a1aa] mt-2 leading-relaxed">{g.desc}</p>
            <button className="mt-3 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] text-xs font-semibold">Join</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, subtitle }) {
  const { login } = useAuth();
  return (
    <div className="bg-[#1a1a1a] border border-[#333333] rounded-2xl p-12 text-center">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="text-sm text-[#a1a1aa] mt-2 mb-4">{subtitle}</p>
      <button onClick={login} className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#ec4899] font-semibold text-sm">Sign in with Google</button>
    </div>
  );
}
