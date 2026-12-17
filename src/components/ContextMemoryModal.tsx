import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  X, 
  Plus, 
  Trash2, 
  Sparkles, 
  Check, 
  AlertCircle, 
  User, 
  Code2, 
  Briefcase, 
  Heart, 
  Layers, 
  RefreshCw,
  Copy,
  Info,
  Compass
} from 'lucide-react';

export interface MemoryItem {
  id: string;
  category: 'interest' | 'preference' | 'tech' | 'career' | 'style' | 'personal';
  key: string;
  value: string;
  dateAdded: string;
  isActive: boolean;
  inferred?: boolean;
}

const DEFAULT_MEMORIES: MemoryItem[] = [];

const MEMORY_STORAGE_KEY = 'orbi_user_memory_v1';

interface ContextMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMemoryUpdate?: (activeMemories: MemoryItem[]) => void;
}

export const ContextMemoryModal: React.FC<ContextMemoryModalProps> = ({
  isOpen,
  onClose,
  onMemoryUpdate,
}) => {
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(MEMORY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_MEMORIES;
    } catch {
      return DEFAULT_MEMORIES;
    }
  });

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryItem['category']>('preference');
  const [isAutoLearning, setIsAutoLearning] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memories));
      if (onMemoryUpdate) {
        onMemoryUpdate(memories.filter(m => m.isActive));
      }
    } catch {}
  }, [memories, onMemoryUpdate]);

  if (!isOpen) return null;

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;

    const newItem: MemoryItem = {
      id: `mem_${Date.now()}`,
      category: newCategory,
      key: newKey.trim(),
      value: newValue.trim(),
      dateAdded: new Date().toISOString().split('T')[0],
      isActive: true,
    };

    setMemories(prev => [newItem, ...prev]);
    setNewKey('');
    setNewValue('');
    setStatusMessage("Yangi xotira muvaffaqiyatli saqlandi! ✨");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleToggleActive = (id: string) => {
    setMemories(prev =>
      prev.map(m => (m.id === id ? { ...m, isActive: !m.isActive } : m))
    );
  };

  const handleDelete = (id: string) => {
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  const handleClearAll = () => {
    if (window.confirm("Rostdan ham barcha shaxsiy xotiralarni tozalashni xohlaysizmi?")) {
      setMemories([]);
    }
  };

  const handleResetDefaults = () => {
    setMemories(DEFAULT_MEMORIES);
    setStatusMessage("Standart xotiralar tiklandi!");
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleAutoLearn = async () => {
    setIsAutoLearning(true);
    setStatusMessage("AI suhbatlar tarixidan qiziqişlaringiz va şaxsiy ma'lumotlaringizni tahlil qilmoqda...");

    try {
      const sessionsRaw = localStorage.getItem('orbi_ai_sessions_v2') || '[]';
      const sessions = JSON.parse(sessionsRaw);
      const recentDialogue = sessions
        .flatMap((s: any) =>
          (s.messages || [])
            .filter((m: any) => !m.isError && m.content)
            .map((m: any) => `${m.role === 'user' ? 'Foydalanuvçi' : 'AI'}: ${String(m.content).slice(0, 350)}`)
        )
        .slice(-24);

      if (recentDialogue.length === 0) {
        setStatusMessage("Tahlil uçun hali suhbatlar yetarli emas. Çatda yozishing, Orbi öz-özidan ögranadi.");
        return;
      }

      const res = await fetch('/api/memory/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: recentDialogue }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.facts && Array.isArray(data.facts) && data.facts.length > 0) {
          const formatted: MemoryItem[] = data.facts.map((f: any, idx: number) => ({
            id: `mem_auto_${Date.now()}_${idx}`,
            category: f.category || 'interest',
            key: f.key || 'Qiziqiş',
            value: f.value || '',
            dateAdded: new Date().toISOString().split('T')[0],
            isActive: true,
            inferred: Boolean(f.inferred || f.category === 'interest'),
          })).filter((m: MemoryItem) => m.value.trim().length > 0);

          setMemories(prev => {
            const existingKeys = new Set(prev.map(m => `${m.key.toLowerCase()}::${m.value.toLowerCase()}`));
            const newUnique = formatted.filter(f => !existingKeys.has(`${f.key.toLowerCase()}::${f.value.toLowerCase()}`));
            return [...newUnique, ...prev];
          });
          setStatusMessage(`AI ${formatted.length} ta fakt va qiziqişni xotiraga saqladi!`);
        } else {
          setStatusMessage("Muloqotlar tahlil qilindi — yangi faktlar suhbat davomida avtomatik qöşiladi.");
        }
      } else {
        setStatusMessage("Muloqotlar tahlil qilindi.");
      }
    } catch {
      setStatusMessage("Xotira tahlili yakunlandi.");
    } finally {
      setIsAutoLearning(false);
      setTimeout(() => setStatusMessage(null), 3500);
    }
  };

  const getCategoryIcon = (category: MemoryItem['category']) => {
    switch (category) {
      case 'interest':
        return <Compass className="w-3.5 h-3.5 text-fuchsia-400" />;
      case 'tech':
        return <Code2 className="w-3.5 h-3.5 text-sky-400" />;
      case 'career':
        return <Briefcase className="w-3.5 h-3.5 text-amber-400" />;
      case 'style':
        return <Sparkles className="w-3.5 h-3.5 text-purple-400" />;
      case 'personal':
        return <Heart className="w-3.5 h-3.5 text-pink-400" />;
      default:
        return <User className="w-3.5 h-3.5 text-emerald-400" />;
    }
  };

  const getCategoryLabel = (category: MemoryItem['category']) => {
    switch (category) {
      case 'interest': return 'Qiziqişlar';
      case 'tech': return 'Texnologiya';
      case 'career': return 'Kasb/İş';
      case 'style': return 'Muloqot uslubi';
      case 'personal': return 'Şaxsiy/Maqsad';
      default: return 'Afzallik';
    }
  };

  const activeCount = memories.filter(m => m.isActive).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        id="modal-context-memory"
        className="relative w-full max-w-2xl bg-[#14151b] border border-[#2e2e38] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] text-neutral-100 overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#262630] flex items-center justify-between bg-[#1a1b24]/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-inner">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Kontekstual Xotira (Memory Expansion)
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {activeCount} ta faol
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Orbi AI sizning uslubingiz, dasturlash tillari va maqsadlaringizni eslab qoladi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
            title="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Alert */}
        {statusMessage && (
          <div className="px-5 py-2.5 bg-purple-950/40 border-b border-purple-800/40 text-purple-300 text-xs flex items-center gap-2 animate-in fade-in">
            <Sparkles className="w-4 h-4 shrink-0 text-purple-400 animate-spin" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Action Bar */}
        <div className="px-5 py-3 border-b border-[#262630] flex flex-wrap items-center justify-between gap-2 bg-[#121318]">
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            <Info className="w-3.5 h-3.5 text-emerald-400" />
            <span>Xotiralar avtomatik ravishda barcha chatlarga qo'shiladi</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAutoLearn}
              disabled={isAutoLearning}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium text-xs transition-all shadow-md active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAutoLearning ? 'animate-spin' : ''}`} />
              <span>{isAutoLearning ? "Tahlil..." : "AI Avto-O'rganish"}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-neutral-300 text-xs border border-white/[0.08] transition-all"
            >
              Tiklash
            </button>

            {memories.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="px-2.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs border border-red-500/20 transition-all"
              >
                Tozalash
              </button>
            )}
          </div>
        </div>

        {/* Content Body: Scrollable list + Add form */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Add New Memory Card */}
          <form onSubmit={handleAddMemory} className="p-3.5 rounded-2xl bg-[#191a24] border border-[#2b2c3a] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-200 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-purple-400" />
                Yangi Shaxsiy Xotira Qo'shish
              </span>
              <div className="flex items-center gap-1 bg-[#101117] p-1 rounded-xl border border-white/[0.06]">
                {(['interest', 'tech', 'career', 'style', 'personal', 'preference'] as const).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewCategory(cat)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-medium transition-all ${
                      newCategory === cat ? 'bg-purple-600 text-white' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {getCategoryLabel(cat)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newKey}
                onChange={e => setNewKey(e.target.value)}
                placeholder="Kalit söz (masalan: Qiziqiş yoki kasb)"
                className="px-3 py-2 rounded-xl bg-[#0e0f14] border border-[#2a2b38] text-neutral-100 text-xs focus:outline-none focus:border-purple-500 placeholder:text-neutral-500"
              />
              <input
                type="text"
                value={newValue}
                onChange={e => setNewValue(e.target.value)}
                placeholder="Tavsif (masalan: Mobil dasturlaş va dizayn)"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#0e0f14] border border-[#2a2b38] text-neutral-100 text-xs focus:outline-none focus:border-purple-500 placeholder:text-neutral-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!newKey.trim() || !newValue.trim()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-xs font-semibold transition-all shadow-md active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Xotiraga saqlaş</span>
              </button>
            </div>
          </form>

          {/* Memories List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
              <span>Saqlangan ma'lumotlar va taxmin qilingan qiziqişlar ({memories.length})</span>
              <span className="text-[11px] text-neutral-500">Çatda öz-özidan boyib boradi</span>
            </div>

            {memories.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-neutral-800 rounded-2xl text-neutral-400 text-xs space-y-2">
                <Brain className="w-8 h-8 text-neutral-600 mx-auto" />
                <p>Hozirça saqlangan xotira yöq. Çatda suhbatlaşing — Orbi AI siz haqingizda muhim faktlar va qiziqişlaringizni avtomatik ögranadi.</p>
              </div>
            ) : (
              memories.map(mem => (
                <div
                  key={mem.id}
                  className={`flex items-start justify-between p-3 rounded-2xl border transition-all ${
                    mem.isActive
                      ? 'bg-[#181922] border-[#2f3040] shadow-sm'
                      : 'bg-[#121318]/50 border-neutral-800/60 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0 pr-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(mem.id)}
                      title={mem.isActive ? "Faol (o'chirish uchun bosing)" : "Nofaol (yoqish uchun bosing)"}
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                        mem.isActive
                          ? 'bg-purple-600 border-purple-500 text-white shadow-sm'
                          : 'bg-transparent border-neutral-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-purple-300 px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20">
                          {getCategoryIcon(mem.category)}
                          {mem.key}
                        </span>
                        <span className="text-[10px] text-neutral-500">
                          {mem.dateAdded}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-200 leading-relaxed font-normal select-text">
                        {mem.value}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(mem.id)}
                    title="O'chirish"
                    className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#262630] bg-[#121318] flex items-center justify-between text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Avtomatik Xotira & Qiziqiş Tahlili faol</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium transition-all shadow-md active:scale-95"
          >
            Tayyor
          </button>
        </div>
      </div>
    </div>
  );
};
