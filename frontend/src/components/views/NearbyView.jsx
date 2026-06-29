import { useEffect, useState } from "react";
import { MapPin, Loader2, RefreshCw, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function NearbyView() {
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [nearby, setNearby] = useState([]);
  const [myLoc, setMyLoc] = useState(null);
  const [permission, setPermission] = useState("idle");

  const detect = async () => {
    if (!user) { login(); return; }
    if (!navigator.geolocation) { toast.error("Geolocation not supported"); return; }
    setLoading(true); setPermission("requesting");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude: lat, longitude: lng } = pos.coords;
        await api.post("/location", { lat, lng });
        setMyLoc({ lat, lng });
        setPermission("granted");
        const r = await api.get("/nearby", { params: { radius_km: 5 } });
        setNearby(r.data.users || []);
        toast.success(`Found ${r.data.users?.length || 0} active users within 5km`);
      } catch (e) { toast.error("Failed to fetch nearby"); }
      finally { setLoading(false); }
    }, () => {
      setPermission("denied");
      setLoading(false);
      toast.error("Location permission denied");
    }, { enableHighAccuracy: true, timeout: 10000 });
  };

  return (
    <div className="bg-white border-2 border-black rounded-none p-6" data-testid="nearby-view">
      <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#dc2626] font-bold">Snap Map · 5km Radius</div>
          <h2 className="font-display text-3xl font-black tracking-tight mt-1">Nearby & Active</h2>
        </div>
        <button
          data-testid="detect-location-btn"
          onClick={detect}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-[#dc2626] hover:bg-[#991b1b] text-white text-sm font-bold uppercase tracking-wider disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {permission === "granted" ? "Refresh" : "Detect My Location"}
        </button>
      </div>

      {permission === "idle" && (
        <div className="text-center py-12">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <div className="absolute inset-0 bg-[#dc2626] rounded-full pulse-ring" />
            <div className="absolute inset-2 bg-[#dc2626] rounded-full pulse-ring" style={{ animationDelay: "0.5s" }} />
            <div className="relative w-24 h-24 bg-[#dc2626] rounded-full flex items-center justify-center">
              <MapPin className="w-10 h-10 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <h3 className="font-display text-xl font-bold">See who's active around you</h3>
          <p className="text-sm text-[#525252] mt-2 max-w-md mx-auto">
            Town's Talk uses your location to show businesses and users active within 5 km — like Snap Map, but local Tricity.
          </p>
        </div>
      )}

      {permission === "denied" && (
        <div className="text-center py-12">
          <p className="text-sm text-[#dc2626] font-semibold">Location permission denied. Enable it in browser settings and retry.</p>
        </div>
      )}

      {permission === "granted" && (
        <>
          {myLoc && (
            <div className="mb-4 p-3 bg-[#fafafa] border border-[#e5e5e5] flex items-center gap-2 text-xs">
              <MapPin className="w-3.5 h-3.5 text-[#dc2626]" />
              <span className="font-mono text-[#525252]">{myLoc.lat.toFixed(4)}, {myLoc.lng.toFixed(4)}</span>
              <span className="ml-auto px-2 py-0.5 bg-[#16a34a] text-white text-[10px] uppercase font-bold tracking-wider">Live</span>
            </div>
          )}
          {nearby.length === 0 ? (
            <div className="text-center py-12 text-sm text-[#737373]">
              No active users within 5 km right now. Be the first to put your sector on the map!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nearby.map((n) => (
                <div key={n.user_id} data-testid={`nearby-${n.user_id}`} className="flex items-center gap-3 p-3 border border-[#e5e5e5] hover:border-[#dc2626] transition-all">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-[#dc2626] flex items-center justify-center text-white font-bold">
                      {n.picture ? <img src={n.picture} className="w-12 h-12 rounded-full" alt="" /> : (n.name?.[0] || "U").toUpperCase()}
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#16a34a] border-2 border-white rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold truncate">{n.name}</div>
                    <div className="text-[11px] text-[#737373] flex items-center gap-1"><MapPin className="w-3 h-3" />{n.distance_km} km away · {n.city || "Tricity"}</div>
                  </div>
                  <button className="px-3 py-1.5 border-2 border-black hover:bg-black hover:text-white text-xs font-bold uppercase tracking-wider transition-all">
                    Ping
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
