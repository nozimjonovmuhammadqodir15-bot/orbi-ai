import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Crown, 
  Zap, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  ArrowUpRight,
  Flame,
  HelpCircle
} from 'lucide-react';
import { SubscriptionPlan, PLAN_CONFIG, FirebaseUserProfile } from '../firebase';

interface SubscriptionPricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: {
    id?: string;
    email?: string;
    name?: string;
    plan?: SubscriptionPlan;
    role?: 'user' | 'admin';
    messagesToday?: number;
  } | null;
  onOpenAuth?: () => void;
}

export const SubscriptionPricingModal: React.FC<SubscriptionPricingModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenAuth,
}) => {
  const [activatingPlan, setActivatingPlan] = useState<SubscriptionPlan | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentPlan: SubscriptionPlan = currentUser?.plan || 'free';
  const isAdmin = currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gamil.com' || currentUser?.email?.toLowerCase() === 'nozimjonovmuhammadqodir15@gmail.com';

  const planFeatures: Record<SubscriptionPlan, string[]> = {
    free: [
      "Kuniga 10 ta xabar",
      "Maksimal 500 belgi / xabar",
      "Orbi Orbit-Flash & Orbit-Lite",
      "Matnli va rasm tahlili",
      "Veb-sayt havola tekshiruvi",
    ],
    pro: [
      "Kuniga 50 ta xabar",
      "Maksimal 1500 belgi / xabar",
      "Orbi Orbit-Astra va Orbit-Code",
      "Real-Time Deep Search va Jonli Bozor",
      "Xatosiz Kod Studiyasi & 3D WebGL",
      "Ustuvor tezkor generatsiya",
    ],
    plus: [
      "Kuniga 150 ta xabar",
      "Maksimal 3000 belgi / xabar",
      "Avtonom AI-Agent ekotizimi",
      "Computer & Phone Use agenti",
      "Data Analitika & CSV tahlilchi",
      "Cheksiz uzoq kontekst xotirasi",
    ],
    vip: [
      "Kuniga 500 ta xabar",
      "Maksimal 6000 belgi / xabar",
      "Barcha eng so'nggi AGI modellari",
      "Shaxsiy VIP server resurslari",
      "24/7 admin qo'llab-quvvatlash",
      "Maxsus korporativ integratsiyalar",
    ],
  };

  const handleAdminFreeActivate = async (planKey: SubscriptionPlan) => {
    const targetId = currentUser?.id || currentUser?.email || 'guest_default';
    setActivatingPlan(planKey);
    setToastMessage(null);

    try {
      const res = await fetch('/api/admin/change-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: targetId, plan: planKey }),
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage(`Tabriklaymiz! "${planKey.toUpperCase()}" tarifi sizga 100% tekinga faollashtirildi!`);
        try {
          const saved = localStorage.getItem('orbi_user_account');
          if (saved) {
            const parsed = JSON.parse(saved);
            parsed.plan = planKey;
            localStorage.setItem('orbi_user_account', JSON.stringify(parsed));
          }
        } catch {}
        setTimeout(() => {
          window.location.reload();
        }, 700);
      } else {
        setToastMessage(data.error || "Tarifni faollashtirishda muammo.");
      }
    } catch (err: any) {
      setToastMessage("Tarmoq xatosi: " + err?.message);
    } finally {
      setActivatingPlan(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#141520] border border-white/10 shadow-2xl overflow-hidden font-sans">
        
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4 bg-gradient-to-r from-blue-950/60 via-purple-950/50 to-indigo-950/60 border-b border-white/[0.08]">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Obuna & Tariflar
            </span>
            {isAdmin && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                ADMIN HUQUQI: BARCHA TARIFLAR TEKIN
              </span>
            )}
          </div>

          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Orbi AI Obuna Rejalari
          </h2>
          <p className="text-xs text-neutral-300 mt-1 max-w-xl leading-relaxed">
            Ehtiyojingizga mos tarifni tanlang. Har bir tarif kunlik xabarlar soni va maksimal belgi uzunligini kengaytiradi.
          </p>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="px-6 py-2.5 bg-emerald-950/50 border-b border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-neutral-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Current Plan Bar */}
        {currentUser && (
          <div className="px-6 py-2.5 bg-[#0e0f18] border-b border-white/[0.06] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-neutral-400">Sizning faol tarifingiz:</span>
              <span className={`px-2 py-0.5 rounded-lg font-bold border uppercase text-[11px] ${PLAN_CONFIG[currentPlan].badgeColor}`}>
                {PLAN_CONFIG[currentPlan].name}
              </span>
            </div>
            <div className="text-neutral-300">
              Bugungi sarf: <strong className="text-white">{currentUser.messagesToday || 0}</strong> / {PLAN_CONFIG[currentPlan].dailyLimit} xabar
            </div>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['free', 'pro', 'plus', 'vip'] as SubscriptionPlan[]).map((planKey) => {
            const plan = PLAN_CONFIG[planKey];
            const isCurrent = currentPlan === planKey;
            const features = planFeatures[planKey];

            return (
              <div
                key={planKey}
                className={`relative flex flex-col justify-between p-5 rounded-2xl border transition-all duration-300 ${
                  isCurrent
                    ? 'bg-indigo-950/30 border-indigo-500 shadow-[0_0_25px_rgba(99,102,241,0.25)] ring-1 ring-indigo-500'
                    : planKey === 'plus'
                    ? 'bg-purple-950/20 border-purple-500/40 hover:border-purple-500/80'
                    : planKey === 'vip'
                    ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-500/80'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                }`}
              >
                {/* Popular / VIP Badge */}
                {planKey === 'plus' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 text-[10px] font-bold text-white shadow-md uppercase tracking-wider">
                    Eng Ommabop
                  </div>
                )}
                {planKey === 'vip' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-[10px] font-bold text-black shadow-md uppercase tracking-wider flex items-center gap-1">
                    <Crown className="w-3 h-3" /> VIP Elita
                  </div>
                )}

                <div>
                  {/* Plan Title */}
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    {isCurrent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        Faol
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <span className="text-xl font-extrabold text-white tracking-tight">
                      {isAdmin ? "0 so'm (Tekin)" : plan.priceUzs.split('/')[0]}
                    </span>
                    <span className="text-xs text-neutral-400 block">
                      {isAdmin ? "Admin huquqi bilan" : plan.priceUzs.includes('/') ? `/${plan.priceUzs.split('/')[1]}` : ''}
                    </span>
                  </div>

                  {/* Limits Badge */}
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1 mb-4 text-xs">
                    <div className="flex items-center justify-between text-neutral-300">
                      <span>Kunlik so'rov:</span>
                      <strong className="text-white">{plan.dailyLimit} ta/kun</strong>
                    </div>
                    <div className="flex items-center justify-between text-neutral-300">
                      <span>Maks. hajm:</span>
                      <strong className="text-white">{plan.maxChars} belgi</strong>
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="space-y-2 mb-6">
                    {features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="pt-2">
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-1.5 cursor-default"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Joriy Tarif
                    </button>
                  ) : isAdmin ? (
                    /* Admin can activate ANY tier completely for free */
                    <button
                      onClick={() => handleAdminFreeActivate(planKey)}
                      disabled={Boolean(activatingPlan)}
                      className="w-full py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Crown className="w-3.5 h-3.5" />
                      <span>{activatingPlan === planKey ? "Faollashtirilmoqda..." : "Tekinga Berish (0 so'm)"}</span>
                    </button>
                  ) : !currentUser ? (
                    <button
                      onClick={onOpenAuth}
                      className="w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      Kirish & Faollashtirish
                    </button>
                  ) : (
                    <a
                      href="https://t.me/Muhammadqodir_Nozimjonov"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <span>Tarifni Tanlash</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-[#0d0e17] border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
          <span>
            Har bir kun boshlanganda (00:00 Toshkent vaqti) xabarlar hisoblagichi avtomatik yangilanadi.
          </span>
          <span className="text-neutral-500 text-[11px]">
            {isAdmin ? "Admin huquqi bilan istalgan tarifni bepul o'rnating." : "To'lovlar: Click, Payme yoki Admin tasdiqlash"}
          </span>
        </div>

      </div>
    </div>
  );
};
