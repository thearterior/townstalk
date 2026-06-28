import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const hash = window.location.hash || "";
    const m = hash.match(/session_id=([^&]+)/);
    if (!m) {
      navigate("/");
      return;
    }
    const session_id = m[1];
    api.post("/auth/session", { session_id })
      .then((r) => {
        setUser(r.data.user);
        window.history.replaceState(null, "", "/");
        navigate("/", { replace: true, state: { user: r.data.user } });
      })
      .catch(() => navigate("/"));
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="mt-4 text-[#a1a1aa]">Signing you in...</p>
      </div>
    </div>
  );
}
