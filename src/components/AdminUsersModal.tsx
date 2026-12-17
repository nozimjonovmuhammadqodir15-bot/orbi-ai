import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Users, 
  Search, 
  Sparkles, 
  Crown, 
  Check, 
  RefreshCw, 
  AlertCircle,
  Filter,
  UserCheck,
  Zap,
  ArrowUpRight,
  ShieldAlert,
  Smartphone,
  Lock,
  Ban,
  CheckCircle2,
  KeyRound,
  AlertTriangle,
  Send,
  Eye,
  EyeOff,
  UserPlus,
  Trash2,
  LogOut,
  Radio
} from 'lucide-react';
import { 
  SubscriptionPlan, 
  PLAN_CONFIG, 
  FirebaseUserProfile, 
  fetchAllUsers, 
  updateUserPlanByAdmin 
} from '../firebase';

interface AdminUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail?: string;
  onPlanChanged?: () => void;
}

interface SecurityAlertItem {
  id: string;
  clientId: string;
  ip: string;
  userAgent?: string;
  attempts: number;
  timestamp: number;
  timeString: string;
  status: 'pending' | 'allowed' | 'banned';
  smsDispatched: boolean;
  smsMessage: string;
  adminDecision?: 'allow' | 'ban';
  decidedAt?: string;
}

interface BannedItem {
  identifier: string;
  bannedAt: string;
  reason: string;
  attemptsCount: number;
}

export const AdminUsersModal: React.FC<AdminUsersModalProps> = ({
  isOpen,
  onClose,
  currentUserEmail,
  onPlanChanged,
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'security' | 'whitelist'>('users');
  const [users, setUsers] = useState<FirebaseUserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlanFilter, setSelectedPlanFilter] = useState<string>('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Security gate states
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlertItem[]>([]);
  const [bannedClients, setBannedClients] = useState<BannedItem[]>([]);
  const [allowedAdmins, setAllowedAdmins] = useState<string[]>([]);
  const [newAdminEmailInput, setNewAdminEmailInput] = useState('');
  const [activeSessionInfo, setActiveSessionInfo] = useState<{
    adminEmail: string;
    ip: string;
    loginTime: number;
  } | null>(null);

  const [securityConfig, setSecurityConfig] = useState<{
    adminName: string;
    adminEmail: string;
    adminPhone: string;
    maxAttempts: number;
    smsEnabled: boolean;
    masterPassword?: string;
    allowedAdmins?: string[];
  } | null>(null);

  // Password changing states: Eski parol, Yangi parol, Tasdiqlash
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [oldPasswordInput, setOldPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [decidingAlertId, setDecidingAlertId] = useState<string | null>(null);

  // Heartbeat ping: Keep single active admin session alive while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const token = sessionStorage.getItem('orbi_admin_auth_token') || 'token';
    const pingServer = async () => {
      try {
        const res = await fetch('/api/admin/security/ping', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: token }),
        });
        const data = await res.json();
        if (data?.activeSession) {
          setActiveSessionInfo(data.activeSession);
        }
      } catch {}
    };

    pingServer();
    const interval = setInterval(pingServer, 20000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        const list = await fetchAllUsers();
        setUsers(list);
      }
    } catch {
      try {
        const list = await fetchAllUsers();
        setUsers(list);
      } catch (err: any) {
        setNotification({
          message: "Foydalanuvchilarni yuklashda xatolik: " + (err?.message || "Noma'lum nosozlik"),
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const loadSecurityData = async () => {
    try {
      const [alertsRes, bannedRes] = await Promise.all([
        fetch('/api/admin/security/alerts'),
        fetch('/api/admin/security/banned'),
      ]);

      const alertsData = await alertsRes.json();
      if (alertsData.success) {
        setSecurityAlerts(alertsData.alerts || []);
        setSecurityConfig(alertsData.config || null);
        setAllowedAdmins(alertsData.allowedAdmins || alertsData.config?.allowedAdmins || []);
        if (alertsData.activeSession) {
          setActiveSessionInfo(alertsData.activeSession);
        }
      }

      const bannedData = await bannedRes.json();
      if (bannedData.success) {
        setBannedClients(bannedData.banned || []);
      }
    } catch (err) {
      console.warn("Security data fetch warning:", err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      loadSecurityData();
    }
  }, [isOpen]);

  // Release single session on exit
  const handleExitAdmin = () => {
    const token = sessionStorage.getItem('orbi_admin_auth_token');
    if (token) {
      fetch('/api/admin/security/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: token }),
      }).catch(() => {});
      sessionStorage.removeItem('orbi_admin_auth_token');
    }
    onClose();
  };

  const handlePlanChange = async (targetUid: string, newPlan: SubscriptionPlan) => {
    setUpdatingUid(targetUid);
    try {
      // 1. Update on backend server (persistent local store)
      const res = await fetch('/api/admin/change-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: targetUid, plan: newPlan }),
      });
      const data = await res.json();

      if (!res.ok && data?.error) {
        throw new Error(data.error);
      }

      // 2. Also try client-side Firestore update if permissible
      try {
        await updateUserPlanByAdmin(targetUid, newPlan);
      } catch {}

      // Update local UI state
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, plan: newPlan } : u))
      );

      setNotification({
        message: `Foydalanuvchi tarifi muvaffaqiyatli "${newPlan.toUpperCase()}" ga o'zgartirildi (Tekinga faollashtirildi)!`,
        type: 'success',
      });

      if (onPlanChanged) onPlanChanged();
    } catch (err: any) {
      setNotification({
        message: "Tarifni o'zgartirishda xatolik: " + (err?.message || "Noma'lum xatolik"),
        type: 'error',
      });
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleAdminDecision = async (alertId: string, decision: 'allow' | 'ban') => {
    setDecidingAlertId(alertId);
    try {
      const res = await fetch('/api/admin/security/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, decision }),
      });

      const data = await res.json();
      if (data.success) {
        setNotification({
          message: decision === 'allow'
            ? "Foydalanuvchiga ruxsat berildi (blokdan chiqarildi)!"
            : "Foydalanuvchi butunlay bloklandi (BAN)!",
          type: 'success',
        });
        await loadSecurityData();
      } else {
        setNotification({
          message: data.message || "Qarorni saqlab bo'lmadi.",
          type: 'error',
        });
      }
    } catch (err: any) {
      setNotification({
        message: "Xatolik: " + err?.message,
        type: 'error',
      });
    } finally {
      setDecidingAlertId(null);
    }
  };

  const handleUnban = async (identifier: string) => {
    try {
      const res = await fetch('/api/admin/security/unban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({
          message: `Foydalanuvchi (${identifier}) blokdan chiqarildi!`,
          type: 'success',
        });
        await loadSecurityData();
      }
    } catch (err: any) {
      setNotification({ message: "Unban xatolik: " + err?.message, type: 'error' });
    }
  };

  // Password change with old password verification
  const handleSaveNewPassword = async () => {
    if (!oldPasswordInput.trim()) {
      setNotification({ message: "Iltimos, avval amaldagi eski parolingizni kiriting.", type: 'error' });
      return;
    }
    if (!newPasswordInput.trim() || newPasswordInput.trim().length < 4) {
      setNotification({ message: "Yangi parol kamida 4 ta belgidan iborat bo'lishi kerak.", type: 'error' });
      return;
    }
    if (newPasswordInput.trim() !== confirmPasswordInput.trim()) {
      setNotification({ message: "Yangi parol va tasdiqlovchi parol bir-biriga mos kelmadi!", type: 'error' });
      return;
    }

    try {
      const res = await fetch('/api/admin/security/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          oldPassword: oldPasswordInput.trim(), 
          newPassword: newPasswordInput.trim() 
        }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ message: "Admin master paroli muvaffaqiyatli o'zgartirildi!", type: 'success' });
        setIsChangingPass(false);
        setOldPasswordInput('');
        setNewPasswordInput('');
        setConfirmPasswordInput('');
        await loadSecurityData();
      } else {
        setNotification({ message: data.error || "Eski parol noto'g'ri kiritildi!", type: 'error' });
      }
    } catch (err: any) {
      setNotification({ message: "Xatolik: " + err?.message, type: 'error' });
    }
  };

  // Whitelist admin handlers
  const handleAddAdminEmail = async () => {
    const email = newAdminEmailInput.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setNotification({ message: "To'g'ri email manzil kiriting.", type: 'error' });
      return;
    }

    try {
      const res = await fetch('/api/admin/security/whitelist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setAllowedAdmins(data.allowedAdmins);
        setNewAdminEmailInput('');
        setNotification({ message: `Admin (${email}) muvaffaqiyatli ruxsat etildi!`, type: 'success' });
      } else {
        setNotification({ message: data.error || "Admin qo'shib bo'lmadi.", type: 'error' });
      }
    } catch (err: any) {
      setNotification({ message: "Xatolik: " + err?.message, type: 'error' });
    }
  };

  const handleRemoveAdminEmail = async (email: string) => {
    try {
      const res = await fetch('/api/admin/security/whitelist/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setAllowedAdmins(data.allowedAdmins);
        setNotification({ message: `Admin (${email}) ro'yxatdan chiqarildi.`, type: 'success' });
      } else {
        setNotification({ message: data.error || "Adminni o'chirib bo'lmadi.", type: 'error' });
      }
    } catch (err: any) {
      setNotification({ message: "Xatolik: " + err?.message, type: 'error' });
    }
  };

  const pendingAlertsCount = securityAlerts.filter((a) => a.status === 'pending').length;

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.uid || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPlan =
      selectedPlanFilter === 'all' || u.plan === selectedPlanFilter;

    return matchesSearch && matchesPlan;
  });

  const planCounts = {
    all: users.length,
    free: users.filter((u) => u.plan === 'free').length,
    pro: users.filter((u) => u.plan === 'pro').length,
    plus: users.filter((u) => u.plan === 'plus').length,
    vip: users.filter((u) => u.plan === 'vip').length,
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#141520] border border-white/10 shadow-2xl overflow-hidden font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
              <ShieldCheck className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Admin Panel — Muhammadqodir Nozimjonov
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  BOSH ADMIN
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <Radio className="w-2.5 h-2.5 animate-pulse text-emerald-400" /> Faol
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Kirgan barcha insonlarga (foydalanuvchilar va mehmonlarga) istalgan tarif va trafikni taqsimlash
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { loadUsers(); loadSecurityData(); }}
              disabled={loading}
              title="Ro'yxatni yangilash"
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
            <button
              onClick={handleExitAdmin}
              title="Admin sessiyasini yakunlash va chiqish"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-medium transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Chiqish</span>
            </button>
            <button
              onClick={handleExitAdmin}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 pb-2 border-b border-white/[0.06] bg-black/20">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'users'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Foydalanuvchilar & Tariflar</span>
            <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px]">
              {users.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('whitelist')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'whitelist'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Adminlar Oq Ro'yxati</span>
            <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px]">
              {allowedAdmins.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'security'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Xavfsizlik & Parol</span>
            {pendingAlertsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-black text-[10px] font-extrabold animate-pulse">
                {pendingAlertsCount}
              </span>
            )}
          </button>
        </div>

        {/* Toast Notification */}
        {notification && (
          <div
            className={`mx-6 mt-3 p-3 rounded-2xl flex items-center justify-between text-xs font-medium ${
              notification.type === 'success'
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/15 border border-red-500/30 text-red-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
              )}
              <span>{notification.message}</span>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* TAB CONTENT: USERS & PLAN ASSIGNMENT */}
        {activeTab === 'users' && (
          <>
            {/* Search & Filters */}
            <div className="p-4 sm:p-6 pb-2 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Ism, email yoki UID bo'yicha qidirish..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                  <button
                    onClick={() => setSelectedPlanFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedPlanFilter === 'all'
                        ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                        : 'text-neutral-400 hover:text-white bg-white/[0.03]'
                    }`}
                  >
                    Barchasi ({planCounts.all})
                  </button>
                  {(['free', 'pro', 'plus', 'vip'] as SubscriptionPlan[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setSelectedPlanFilter(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase whitespace-nowrap transition-colors ${
                        selectedPlanFilter === p
                          ? 'bg-white/20 text-white border border-white/30 font-bold'
                          : 'text-neutral-400 hover:text-white bg-white/[0.03]'
                      }`}
                    >
                      {p} ({planCounts[p]})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Users List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
              {filteredUsers.length === 0 ? (
                <div className="p-8 text-center text-neutral-400 text-xs">
                  Foydalanuvchilar topilmadi.
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const planInfo = PLAN_CONFIG[u.plan] || PLAN_CONFIG.free;
                  const isUpdating = updatingUid === u.uid;
                  const percentUsed = Math.min(
                    100,
                    Math.round(((u.messagesToday || 0) / planInfo.dailyLimit) * 100)
                  );

                  return (
                    <div
                      key={u.uid}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.06] transition-all gap-3"
                    >
                      {/* User Info */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {u.displayName?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-xs truncate">
                              {u.displayName || "Foydalanuvchi"}
                            </span>
                            {(u as any).isVisitor && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                SAYTGA KIRGAN
                              </span>
                            )}
                            {u.role === 'admin' && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                BOSH ADMIN
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-neutral-400 truncate block">
                            {u.email || "Email kiritilmagan"}
                          </span>
                        </div>
                      </div>

                      {/* Quota Usage */}
                      <div className="min-w-[140px] max-w-[200px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-neutral-400">Kunlik:</span>
                          <span className="font-semibold text-neutral-200">
                            {u.messagesToday || 0} / {planInfo.dailyLimit}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              percentUsed >= 100 ? 'bg-red-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${percentUsed}%` }}
                          />
                        </div>
                      </div>

                      {/* Plan Change Buttons (100% Free with single click) */}
                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        {(['free', 'pro', 'plus', 'vip'] as SubscriptionPlan[]).map((p) => {
                          const isCurrent = u.plan === p;
                          return (
                            <button
                              key={p}
                              disabled={isUpdating}
                              onClick={() => handlePlanChange(u.uid, p)}
                              title={`${p.toUpperCase()} tarifini ushbu foydalanuvchiga tekinga berish`}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer ${
                                isCurrent
                                  ? `${PLAN_CONFIG[p].badgeColor} border shadow-md scale-105`
                                  : 'bg-white/5 text-neutral-300 hover:text-white hover:bg-white/15 border border-white/10 hover:border-white/20'
                              }`}
                            >
                              {p === 'vip' ? <Crown className="w-3 h-3 text-amber-300" /> : null}
                              <span>{isCurrent ? `${p} (Faol)` : `Tekin ${p}`}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* TAB CONTENT: WHITELIST (RUXSAT BERILGAN ADMINLAR) */}
        {activeTab === 'whitelist' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-purple-500/20 space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-white text-sm">
                    Admin Paneliga Kirish Ruxsati (Oq Ro'yxat)
                  </h4>
                  <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                    Admin paneliga kimlar kira olishini faqat siz (bosh admin) hal qilasiz. Ro'yxatda mavjud bo'lmagan foydalanuvchilar parolni bilsa ham admin panelga kira olmaydi.
                  </p>
                </div>
              </div>

              {/* Add admin email form */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="email"
                  value={newAdminEmailInput}
                  onChange={(e) => setNewAdminEmailInput(e.target.value)}
                  placeholder="Yangi admin emailini kiriting (masalan: misol@gmail.com)..."
                  className="flex-1 w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={handleAddAdminEmail}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Admin Qilib Qo'shish</span>
                </button>
              </div>
            </div>

            {/* List of Allowed Admins */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Ruxsat berilgan Adminlar ({allowedAdmins.length})
              </h5>
              <div className="space-y-2">
                {allowedAdmins.map((email) => {
                  const isPrimary = email.toLowerCase() === 'rizayevasayyora9494@gmail.com';
                  return (
                    <div
                      key={email}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-300 flex items-center justify-center font-bold text-xs">
                          {email[0]?.toUpperCase() || 'A'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-white">{email}</span>
                            {isPrimary && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                BOSH ADMIN (ASOSCHI)
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-emerald-400">Admin paneliga to'liq kirish huquqi mavjud</span>
                        </div>
                      </div>

                      {!isPrimary && (
                        <button
                          onClick={() => handleRemoveAdminEmail(email)}
                          title="Adminlik huquqini bekor qilish"
                          className="p-2 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT: SECURITY GATE & SMS ALERTS */}
        {activeTab === 'security' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* Active Mutex Session Card */}
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-semibold text-emerald-200 text-xs sm:text-sm">
                    Yakka Faol Admin Sessiyasi (Mutex Lock)
                  </h4>
                  <p className="text-[11px] text-neutral-300">
                    Bir vaqtning o'zida faqat 1 kishi admin panelga kira oladi. Boshqa hech kim ayni damda kira olmaydi.
                  </p>
                </div>
              </div>
              <button
                onClick={handleExitAdmin}
                className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-300 font-medium"
              >
                Sessiyani yakunlash
              </button>
            </div>

            {/* Security Config Card */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-white/10 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-red-500/15 text-red-400 border border-red-500/30">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-xs sm:text-sm">
                      Admin Master Paroli
                    </h4>
                    <p className="text-[11px] text-neutral-400">
                      Parol o'zgartirish uchun amaldagi eski parolni kiritish shart!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsChangingPass(!isChangingPass)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-all shadow-md"
                  >
                    {isChangingPass ? "Bekor qilish" : "Parolni Almashtirish"}
                  </button>
                </div>
              </div>

              {/* Password Change Subform (Requires Old Password First) */}
              {isChangingPass && (
                <div className="pt-3 border-t border-white/10 space-y-3 animate-fadeIn">
                  <div className="p-3 rounded-xl bg-black/40 border border-neutral-800 space-y-2">
                    <div>
                      <label className="text-[11px] font-medium text-neutral-300 block mb-1">
                        Amaldagi Eski Parol:
                      </label>
                      <input
                        type="password"
                        placeholder="Eski parolingizni kiriting..."
                        value={oldPasswordInput}
                        onChange={(e) => setOldPasswordInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-medium text-neutral-300 block mb-1">
                          Yangi Parol:
                        </label>
                        <input
                          type="password"
                          placeholder="Yangi parolni kiriting..."
                          value={newPasswordInput}
                          onChange={(e) => setNewPasswordInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-neutral-300 block mb-1">
                          Yangi Parolni Tasdiqlang:
                        </label>
                        <input
                          type="password"
                          placeholder="Yangi parolni takrorlang..."
                          value={confirmPasswordInput}
                          onChange={(e) => setConfirmPasswordInput(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsChangingPass(false)}
                      className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs"
                    >
                      Bekor qilish
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNewPassword}
                      className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-sm transition-all"
                    >
                      Tasdiqlash & Saqlash
                    </button>
                  </div>
                </div>
              )}

              {/* SMS Notification Banner */}
              <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-500/20 text-xs text-blue-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>
                    5 ta noto'g'ri urinishda SMS boradi: <strong>Muhammadqodir Nozimjonov</strong> ({securityConfig?.adminEmail || 'rizayevasayyora9494@gmail.com'})
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                  SMS & OGOHLANTIRISH FAOL
                </span>
              </div>
            </div>

            {/* Security Alerts Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
                    Xavfsizlik Signallari & 5-Urinish Blokirovkalar ({securityAlerts.length})
                  </h4>
                </div>
                {pendingAlertsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                    {pendingAlertsCount} ta kutilayotgan qaror
                  </span>
                )}
              </div>

              {securityAlerts.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-center text-xs text-neutral-400">
                  Hech qanday ruxsatsiz urinish yoki signal qayd etilmagan. Tizim to'liq xavfsiz.
                </div>
              ) : (
                <div className="space-y-3">
                  {securityAlerts.map((alert) => {
                    const isDeciding = decidingAlertId === alert.id;
                    return (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          alert.status === 'pending'
                            ? 'bg-amber-950/20 border-amber-500/40'
                            : alert.status === 'banned'
                            ? 'bg-red-950/20 border-red-500/30 opacity-75'
                            : 'bg-emerald-950/20 border-emerald-500/30 opacity-75'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-white">
                                IP: {alert.ip}
                              </span>
                              <span className="text-[11px] text-neutral-400">• {alert.timeString}</span>
                              <span
                                className={`px-2 py-0.2 rounded text-[10px] font-bold uppercase ${
                                  alert.status === 'pending'
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    : alert.status === 'banned'
                                    ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                }`}
                              >
                                {alert.status === 'pending'
                                  ? 'Qaror kutilmoqda'
                                  : alert.status === 'banned'
                                  ? 'BAN QILINGAN'
                                  : 'RUXSAT BERILGAN'}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-300 font-mono">
                              "{alert.smsMessage}"
                            </p>
                          </div>

                          {/* Decision Buttons */}
                          {alert.status === 'pending' ? (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                disabled={isDeciding}
                                onClick={() => handleAdminDecision(alert.id, 'allow')}
                                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Ruxsat berish</span>
                              </button>
                              <button
                                disabled={isDeciding}
                                onClick={() => handleAdminDecision(alert.id, 'ban')}
                                className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                <span>BAN qilish</span>
                              </button>
                            </div>
                          ) : (
                            <div className="text-xs text-neutral-400 shrink-0 font-medium">
                              Qaror: <strong>{alert.adminDecision === 'allow' ? "Ruxsat berilgan" : "BAN berilgan"}</strong>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Banned Clients Registry */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <Ban className="w-4 h-4 text-red-400" />
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
                  Bloklangan Foydalanuvchilar (Qora ro'yxat) ({bannedClients.length})
                </h4>
              </div>

              {bannedClients.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] text-xs text-neutral-400 text-center">
                  Hozirda bloklangan mijozlar yo'q.
                </div>
              ) : (
                <div className="space-y-2">
                  {bannedClients.map((b) => (
                    <div
                      key={b.identifier}
                      className="p-3 rounded-xl bg-red-950/20 border border-red-500/20 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-red-300">{b.identifier}</div>
                        <div className="text-[11px] text-neutral-400">
                          {b.reason} • {b.attemptsCount} ta urinish
                        </div>
                      </div>
                      <button
                        onClick={() => handleUnban(b.identifier)}
                        className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-colors"
                      >
                        Blokdan chiqarish
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
