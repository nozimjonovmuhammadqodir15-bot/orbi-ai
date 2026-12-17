import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Sparkles, 
  Zap, 
  Cpu, 
  Code2, 
  BrainCircuit, 
  Search,
  Layers,
  ArrowRight,
  Box
} from 'lucide-react';
import { AIModelId, AIModelMeta } from '../types';
import { AI_MODELS } from '../data/aiModels';

interface ModelSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentModel: AIModelId;
  onSelectModel: (modelId: AIModelId) => void;
}

export const ModelSelectorModal: React.FC<ModelSelectorModalProps> = ({
  isOpen,
  onClose,
  currentModel,
  onSelectModel,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'Barcha Modellar', count: AI_MODELS.length },
    { id: 'Flagman & Tezkor Modellar', label: 'Flagman & Tezkor', count: AI_MODELS.filter(m => m.category === 'Flagman & Tezkor Modellar').length },
    { id: 'Ixtisoslashgan Neyrotizimlar', label: 'Ixtisoslashgan AGI', count: AI_MODELS.filter(m => m.category === 'Ixtisoslashgan Neyrotizimlar').length },
    { id: '3D & Fazoviy Studiya', label: '3D & Fazoviy', count: AI_MODELS.filter(m => m.category === '3D & Fazoviy Studiya').length },
  ];

  const filteredModels = AI_MODELS.filter((model) => {
    const matchesCategory = selectedCategory === 'all' || model.category === selectedCategory;
    const matchesSearch = 
      model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.provider.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getProviderIcon = (provider: string) => {
    if (provider.includes('3D')) {
      return <Box className="w-4 h-4 text-purple-400" />;
    }
    return <Sparkles className="w-4 h-4 text-indigo-400" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        id="modal-model-selector"
        className="relative w-full max-w-2xl bg-[#18181b] border border-[#2e2e33] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] text-neutral-100 overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#2b2b30] flex items-center justify-between bg-[#1f1f24]/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  AI Modellarini Tanlash
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Barchasi faol
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Orbi AI ekotizimidagi ilg'or sun'iy intellekt modellaridan birini tanlang
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-[#2b2b30] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="p-3 sm:p-4 border-b border-[#2b2b30] bg-[#141417] space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Model nomi, vazifasi yoki provayder bo'yicha qidirish..."
              className="w-full bg-[#1e1e24] border border-[#2f2f38] rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-[#222228] text-neutral-400 hover:text-neutral-200 hover:bg-[#2c2c34]'
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedCategory === cat.id ? 'bg-indigo-700 text-white' : 'bg-[#18181b] text-neutral-400'
                }`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Model Cards List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {filteredModels.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 text-xs sm:text-sm">
              Qidiruvingizga mos model topilmadi.
            </div>
          ) : (
            filteredModels.map((model) => {
              const isSelected = currentModel === model.id;
              return (
                <div
                  key={model.id}
                  id={`model-card-${model.id}`}
                  onClick={() => {
                    onSelectModel(model.id);
                    onClose();
                  }}
                  className={`group relative p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer select-none flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#21212b] to-[#1c1c24] border-indigo-500/60 shadow-lg shadow-indigo-500/10'
                      : 'bg-[#1c1c22]/90 border-[#2b2b33] hover:border-[#40404c] hover:bg-[#23232b]'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border mt-0.5"
                      style={{ 
                        backgroundColor: model.bgLight, 
                        borderColor: `${model.color}40`,
                        color: model.color 
                      }}
                    >
                      {getProviderIcon(model.provider)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1">
                        <span className="font-bold text-sm sm:text-base text-white tracking-tight">
                          {model.name}
                        </span>
                        
                        <span 
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: model.bgLight,
                            borderColor: `${model.color}50`,
                            color: model.color,
                          }}
                        >
                          {model.provider}
                        </span>

                        {model.badge && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
                            {model.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                        {model.description}
                      </p>

                      <div className="mt-2 flex items-center gap-2 text-[11px] text-neutral-500">
                        <span className="px-2 py-0.5 rounded-md bg-[#25252e] text-neutral-300">
                          {model.tag}
                        </span>
                        <span>•</span>
                        <span className="text-emerald-400/90 font-medium">
                          100% Saytda ishlaydi
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center self-center pl-2">
                    {isSelected ? (
                      <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-md">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#26262f] border border-[#393946] flex items-center justify-center text-neutral-400 group-hover:border-indigo-500/50 group-hover:text-white transition-all">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 sm:p-4 border-t border-[#2b2b30] bg-[#141417] flex items-center justify-between text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Barcha modellar Orbi serverida avtomatik ishlaydi</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold transition-colors"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
