import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Lock, 
  KeyRound, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Smartphone, 
  Send, 
  Ban, 
  RefreshCw,
  HelpCircle
} from 'lucide-react';

interface AdminSecurityGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentUserEmail?: string;
}

export const AdminSecurityGateModal: React.FC<AdminSecurityGateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  currentUserEmail,
}) => {
  const [password, setPassword] = useState('');
  const [attemptsRemaining, setAttemptsRemaining] = useState<number>(5);
  const [isLocked, setIsLocked] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [alertSent, setAlertSent] = useState(false);

  // Load visitor clientId
  const getClientId = () => {
    try {
      return localStorage.getItem('orbi_visitor_uuid') || 'client_' + Date.now();
    } catch {
      return 'client_unknown';
    }
  };

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setErrorMessage(null);
      // Check if already authenticated via session token
      const existingToken = sessionStorage.getItem('orbi_admin_auth_token');
      if (existingToken) {
        onSuccess();
        return;
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password.trim()) {
      setErrorMessage("Iltimos, admin parolini kiriting.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/admin/security/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: password.trim(),
          clientId: getClientId(),
          userEmail: currentUserEmail || '',
        }),
      });

      const data = await res.json();

      if (data.success && data.token) {
        // Success!
        sessionStorage.setItem('orbi_admin_auth_token', data.token);
        onSuccess();
        onClose();
      } else {
        // Failed attempt
        if (typeof data.attemptsRemaining === 'number') {
          setAttemptsRemaining(data.attemptsRemaining);
        }
        if (data.isLocked) {
          setIsLocked(true);
          setAlertSent(true);
        }
        if (data.isBanned) {
          setIsBanned(true);
        }
        setErrorMessage(data.message || "Parol noto'g'ri.");
      }
    } catch (err: any) {
      setErrorMessage("Server bilan ulanishda nosozlik: " + (err?.message || ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-[#18181b] border border-[#27272a] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-neutral-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#27272a] flex items-center justify-between bg-gradient-to-r from-red-950/30 to-[#18181b]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-white">Admin Xavfsizlik Qulfi</h3>
              <p className="text-xs text-neutral-400">Maxfiy boshqaruv paneliga kirish</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {isBanned ? (
            /* Banned State */
            <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 space-y-3 text-center">
              <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 mx-auto flex items-center justify-center">
                <Ban className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-red-300 text-sm">SIZ BUTUNLAY BLOKLANDINGIZ (BAN)</h4>
                <p className="text-xs text-neutral-300 mt-1">
                  Xavfsizlik qoidalarini buzganingiz sababli ushbu qurilma admin tomonidan bloklandi. Saytdan foydalanish cheklangan.
                </p>
              </div>
            </div>
          ) : isLocked ? (
            /* 5-Attempt Lockout State */
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-amber-200 text-sm">5 TA NOTO'G'RI URINISH! KIRISH BLOKLANDI</h4>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Xavfsizlik tizimi faollashdi. Admin (Muhammadqodir)ga SMS/Ogohlantirish yuborildi:
                  </p>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-amber-500/20 text-[11px] text-amber-300/90 font-mono">
                    "🚨 Xavfsizlik signali: Admin panelga 5 marta noto'g'ri urinish amalga oshirildi! Bu inson kirsinmi yoki BAN berasizmi?"
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-neutral-400 border-t border-amber-500/20">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <Smartphone className="w-3.5 h-3.5" /> SMS adminga yuborildi
                </span>
                <span>Admin qarorini kuting...</span>
              </div>
            </div>
          ) : (
            /* Active Form State */
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-300 font-medium flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-red-400" />
                    Admin Master Paroli
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    attemptsRemaining <= 2 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                      : 'bg-neutral-800 text-neutral-400'
                  }`}>
                    Qolgan urinish: {attemptsRemaining} / 5
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Admin parolini kiriting..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-neutral-700 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-red-500 transition-colors"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-neutral-400 hover:text-white px-2 py-1 rounded"
                  >
                    {showPassword ? "Yashirish" : "Ko'rish"}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/30 text-xs text-red-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-colors"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Kirishni tasdiqlash
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#131315] border-t border-[#27272a] text-[11px] text-neutral-400 flex items-center justify-between">
          <span>Yaratuvchi: Muhammadqodir Nozimjonov</span>
          <span className="text-neutral-400">Ctrl + Shift + A</span>
        </div>
      </div>
    </div>
  );
};
