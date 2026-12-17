import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  User, 
  Mail, 
  KeyRound, 
  ShieldCheck, 
  Zap, 
  UserPlus,
  LogIn,
  AlertCircle
} from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, syncUserProfile, FirebaseUserProfile } from '../firebase';
import { UserAccount } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  requiredFeatureName?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  requiredFeatureName = "Ushbu ilg'or imkoniyat",
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const profile: FirebaseUserProfile = await syncUserProfile(fbUser);

      const userAccount: UserAccount = {
        id: profile.uid,
        name: profile.displayName,
        email: profile.email,
        role: profile.role,
        joinedAt: new Date(profile.createdAt).getTime(),
        plan: profile.plan,
        avatar: profile.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(profile.email)}`,
        messagesToday: profile.messagesToday,
        lastResetDate: profile.lastResetDate,
      };

      localStorage.setItem('orbi_user_account', JSON.stringify(userAccount));
      onLoginSuccess(userAccount);
      onClose();
    } catch (err: any) {
      console.warn("Google sign in notice:", err);
      if (err?.code === 'auth/popup-closed-by-user') {
        setError("Kirish oynasi yopildi. Qaytadan urinib ko'ring.");
      } else {
        setError("Google orqali kirishda xatolik: " + (err?.message || "Noma'lum nosozlik"));
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegister && !name)) {
      setError("Iltimos, barcha maydonlarni to'ldiring.");
      return;
    }

    if (!email.includes('@')) {
      setError("To'g'ri elektron pochta manzilini kiriting.");
      return;
    }

    if (password.length < 4) {
      setError("Parol kamida 4 ta belgidan iborat bo'lishi kerak.");
      return;
    }

    const isAdmin = 
      email.toLowerCase() === 'rizayevasayyora9494@gmail.com' ||
      email.toLowerCase().includes('admin') || 
      email.toLowerCase().includes('muhammadqodir');

    const pseudoUid = "usr_" + email.replace(/[^a-zA-Z0-9]/g, '_');
    const newUser: UserAccount = {
      id: pseudoUid,
      name: isRegister ? name : (email.split('@')[0] || "Foydalanuvchi"),
      email,
      role: isAdmin ? 'admin' : 'user',
      joinedAt: Date.now(),
      plan: isAdmin ? 'vip' : 'free',
      messagesToday: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
    };

    localStorage.setItem('orbi_user_account', JSON.stringify(newUser));
    onLoginSuccess(newUser);
    onClose();
  };

  const handleQuickAdminLogin = () => {
    const adminUser: UserAccount = {
      id: "usr_admin_owner",
      name: "Sayyora R. (Admin)",
      email: "rizayevasayyora9494@gmail.com",
      role: "admin",
      joinedAt: Date.now(),
      plan: "vip",
      messagesToday: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=admin_sayyora",
    };
    localStorage.setItem('orbi_user_account', JSON.stringify(adminUser));
    onLoginSuccess(adminUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl bg-[#141520] border border-white/10 shadow-2xl overflow-hidden font-sans">
        
        {/* Modal Header */}
        <div className="relative px-6 pt-6 pb-4 bg-gradient-to-b from-indigo-900/40 to-transparent border-b border-white/[0.06]">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mb-3 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
            <Lock className="w-6 h-6 text-indigo-300" />
          </div>

          <h3 className="text-xl font-bold text-white tracking-tight">
            Orbi AI — Tizimga Kirish
          </h3>
          <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
            <span className="font-semibold text-indigo-300">{requiredFeatureName}</span> va tarif limitlaridan erkin foydalanish uchun hisobingizga kiring.
          </p>
        </div>

        {/* Feature Access Highlights */}
        <div className="px-6 py-3 bg-[#0d0e17] border-b border-white/[0.04]">
          <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Free, Pro, Plus, VIP tariflari</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Firebase xavfsiz autentifikatsiya</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Kunlik hisoblagich & sinxronizatsiya</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Orbi Orbit modellar ekotizimi</span>
            </div>
          </div>
        </div>

        {/* Google One-Click Login & Form */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Google Login Button */}
          <button
            type="button"
            disabled={loadingGoogle}
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-semibold text-xs transition-all shadow-md active:scale-98 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{loadingGoogle ? "Google bilan ulanmoqda..." : "Google orqali kirish (Tezkor)"}</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-white/10 w-full" />
            <span className="bg-[#141520] px-3 text-[11px] text-neutral-400 shrink-0">yoki email orqali</span>
            <div className="border-t border-white/10 w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Ismingiz</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-2.5 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masalan: Sardor"
                    className="w-full pl-10 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Elektron pochta</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-2.5 w-4 h-4 text-neutral-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nomi@example.com"
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Parol</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-2.5 w-4 h-4 text-neutral-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-neutral-500 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              {isRegister ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              <span>{isRegister ? "Ro'yxatdan O'tish" : "Tizimga Kirish"}</span>
            </button>
          </form>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
              }}
              className="text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              {isRegister ? "Akkauntingiz bormi? Kirish" : "Yangi hisob yaratish"}
            </button>

            <button
              type="button"
              onClick={handleQuickAdminLogin}
              className="text-neutral-400 hover:text-amber-300 underline text-[11px] transition-colors"
            >
              Admin sifatida kirish 👑
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
