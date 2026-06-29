import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function LoginGate({ open, onClose }) {
  const { login } = useAuth();
  if (!open) return null;
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-[#fafafa] border border-black rounded-none p-8 text-center" data-testid="login-gate">
          <div className="w-16 h-16 rounded-none bg-gradient-to-tr from-[#f59e0b] via-[#ec4899] to-[#6366f1] flex items-center justify-center mx-auto mb-4 shadow-[0_0_40px_rgba(236,72,153,0.4)]">
            <MapPin className="w-7 h-7 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="font-logo text-2xl font-black tracking-tight mb-2">Welcome to Town&apos;s Talk</h3>
          <p className="text-sm text-[#525252] mb-6">Sign in to like, save, follow businesses and post your own requirements across Tricity.</p>
          <button data-testid="login-google-btn" onClick={login} className="w-full py-3 rounded-none bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white font-semibold hover:opacity-90 transition-all">
            Continue with Google
          </button>
          <button onClick={onClose} className="block w-full mt-3 text-xs text-[#737373] hover:text-white">Maybe later</button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
