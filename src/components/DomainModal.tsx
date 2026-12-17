import React, { useState } from 'react';
import { X, Globe, Check, Copy, ShieldCheck, Server, ArrowRight, ExternalLink } from 'lucide-react';

interface DomainModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DomainModal: React.FC<DomainModalProps> = ({ isOpen, onClose }) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCname, setCopiedCname] = useState(false);

  if (!isOpen) return null;

  const currentHost = typeof window !== 'undefined' ? window.location.host : 'orbi.ai';
  const cnameTarget = 'ghs.googlehosted.com';

  const handleCopy = (text: string, isCname: boolean) => {
    navigator.clipboard.writeText(text);
    if (isCname) {
      setCopiedCname(true);
      setTimeout(() => setCopiedCname(false), 2000);
    } else {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#121319] border border-white/[0.1] shadow-2xl p-5 sm:p-7 text-neutral-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                orbi.ai / orbi.com Domenini Tekinga Ulash
              </h3>
              <p className="text-xs text-neutral-400">
                Google Cloud Run bepul SSL va xosting qo'llanmasi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/[0.04] text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Deployment Status */}
        <div className="my-5 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-300 font-mono">
              Hozirgi Jonli Xosting Manzili:
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              100% Faol va Bepul
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/[0.04] text-xs font-mono">
            <span className="text-neutral-200 truncate mr-2">
              https://{currentHost}
            </span>
            <button
              onClick={() => handleCopy(`https://${currentHost}`, false)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-white text-[11px] shrink-0 transition-all"
            >
              {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedUrl ? 'Nusxalandi' : 'Nusxa olish'}</span>
            </button>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="space-y-4 text-xs leading-relaxed">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            Domen ulash bo'yicha 3 ta oson qadam:
          </h4>

          {/* Step 1 */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-neutral-900/60 border border-white/[0.04]">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold font-mono shrink-0 text-xs">
              1
            </div>
            <div>
              <p className="font-semibold text-white mb-1">
                Domen nomini tanlang (orbi.ai yoki orbi.com)
              </p>
              <p className="text-neutral-400">
                Xalqaro `.ai` yoki `.com` domenlari rasmiy registratorlar (masalan, Namecheap, Cloudflare, Reg.ru) orqali olinadi. Agar mutlaqo tekin variant kerak bo'lsa:
                <strong className="text-neutral-200"> eu.org</strong> yoki dasturchilar uchun <strong className="text-neutral-200">is-a.dev</strong> bepul subdomenlaridan foydalanishingiz mumkin.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-neutral-900/60 border border-white/[0.04]">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold font-mono shrink-0 text-xs">
              2
            </div>
            <div className="space-y-2 flex-1">
              <p className="font-semibold text-white">
                DNS CNAME yozuvini kiriting
              </p>
              <p className="text-neutral-400">
                Domen boshqaruv panelingizda (DNS Records) quyidagi CNAME yozuvini qo'shing:
              </p>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-center justify-between font-mono text-[11px]">
                <div>
                  <span className="text-neutral-400">Type: </span><span className="text-white">CNAME</span> | 
                  <span className="text-neutral-400"> Host: </span><span className="text-emerald-400">@ yoki www</span> | 
                  <span className="text-neutral-400"> Target: </span><span className="text-white">{cnameTarget}</span>
                </div>
                <button
                  onClick={() => handleCopy(cnameTarget, true)}
                  className="p-1 rounded bg-white/[0.06] hover:bg-white/[0.1] text-white transition-all ml-2"
                  title="Target nusxalash"
                >
                  {copiedCname ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-neutral-900/60 border border-white/[0.04]">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold font-mono shrink-0 text-xs">
              3
            </div>
            <div>
              <p className="font-semibold text-white mb-1">
                Avtomatik Bepul SSL va Xavfsizlik
              </p>
              <p className="text-neutral-400">
                Google Cloud Run sizning yangi domeningizga avtomatik tarzda mutlaqo bepul SSL (HTTPS) sertifikatini o'rnatib beradi. Hech qanday xosting yoki server uchun to'lov talab qilinmaydi!
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-white text-black hover:bg-neutral-200 transition-all shadow-sm"
          >
            Tushundim, davom etish
          </button>
        </div>
      </div>
    </div>
  );
};
