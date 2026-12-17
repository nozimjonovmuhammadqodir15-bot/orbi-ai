import React, { useState } from 'react';
import { UzbekDialect } from '../types';
import { 
  X, 
  Languages, 
  BookOpen, 
  Sparkles, 
  ArrowRightLeft, 
  Copy, 
  Check, 
  Volume2, 
  Feather, 
  CheckCircle,
  MessageSquare
} from 'lucide-react';

interface UzbekLinguisticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDialect: UzbekDialect;
  onSelectDialect: (dialect: UzbekDialect) => void;
  onInsertToChat?: (text: string) => void;
}

export const UzbekLinguisticsModal: React.FC<UzbekLinguisticsModalProps> = ({
  isOpen,
  onClose,
  activeDialect,
  onSelectDialect,
  onInsertToChat,
}) => {
  const [inputText, setInputText] = useState('');
  const [targetDialect, setTargetDialect] = useState<UzbekDialect>('toshkent');
  const [action, setAction] = useState<'convert' | 'etymology' | 'morphology' | 'grammar_check'>('convert');
  const [resultText, setResultText] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const dialectsList: { id: UzbekDialect; name: string; region: string; tag: string; description: string }[] = [
    {
      id: 'adabiy',
      name: 'Adabiy O\'zbek Tili',
      region: 'Umummilliy',
      tag: 'Standart',
      description: 'Rasmiy adabiy norma, grammatik jihatdan mukammal sof o\'zbek tili.',
    },
    {
      id: 'toshkent',
      name: 'Toshkent Shevasi',
      region: 'Toshkent shahri',
      tag: 'Shahar ohangi',
      description: 'Samimiy, tezkor va jonli so\'zlashuv ohangi ("voqti", "bo\'votti", "chotki").',
    },
    {
      id: 'samarqand_buxoro',
      name: 'Samarqand & Buxoro',
      region: 'Qadimiy kentlar',
      tag: 'Musiqiy & Madaniy',
      description: 'Muloyim, madaniy va forsiy-turkiy nozik iboralar bilan boyitilgan ohang.',
    },
    {
      id: 'vodiy',
      name: 'Farg\'ona Vodiysi',
      region: 'Andijon, Namangan, Farg\'ona',
      tag: 'Mehmondo\'st & Muloyim',
      description: 'Ehtiromli, qalbga yaqin va mehmondo\'st vodiy shevasi ("keling-e", "xo\'p bo\'ladi aka").',
    },
    {
      id: 'xorazm',
      name: 'Xorazm O\'g\'uz Lahjasi',
      region: 'Xorazm & Xiva',
      tag: 'Qadimiy O\'g\'uz',
      description: 'Turkiy tillarning qadimiy o\'g\'uz qatlami ("naxuransan", "yaxshimisiz og\'a", "gal").',
    },
    {
      id: 'surxon_qashqa',
      name: 'Qashqadaryo & Surxondaryo',
      region: 'Janubiy voha',
      tag: 'Mardona & Ochiqko\'ngil',
      description: 'Xalqona samimiyat, mardlik va o\'ktam dostonchilar ohangi ("jo\'ra", "og\'ayni").',
    },
    {
      id: 'navoiy_mumtoz',
      name: 'Alisher Navoiy Mumtoz Tili',
      region: 'XV asr Chig\'atoy Turkiy',
      tag: 'Mumtoz Fasohat',
      description: 'Hazrat Navoiy va Boburning yuksak badiiy tili, aruz fasohati va hikmat gavharlari.',
    },
    {
      id: 'qodiriy_nasr',
      name: 'Abdulla Qodiriy Nasri',
      region: 'O\'tkan kunlar davri',
      tag: 'Badiiy Realizm',
      description: 'O\'zbek romanchiligining go\'zal, vazmin va tarbiyaviy badiiy uslubi.',
    },
  ];

  const handleProcess = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/linguistics/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText.trim(),
          targetDialect,
          action,
        }),
      });
      const data = await res.json();
      if (data.result) {
        setResultText(data.result);
        setNotes(data.notes || '');
      }
    } catch (err) {
      console.error('Linguistics convert error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl h-[90vh] flex flex-col rounded-3xl bg-[#0e1017] border border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.15)] overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-emerald-950/40 via-[#131622] to-[#10121a] border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <Languages className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">
                  O'zbek Tili "Deep Linguistics" Neyromoduli
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                  8 ta Sheva & Mumtoz Uslub
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Shevalarni o'zaro tarjima qilish, etimologik tahlil va Alisher Navoiy mumtoz adabiy tili
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all"
            title="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialect Selector Bar */}
        <div className="p-4 bg-[#0a0b10] border-b border-white/[0.06]">
          <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Suhbatda qo'llash uchun faol sheva yoki uslubni tanlang:</span>
            <span className="text-emerald-400 font-mono text-[10px]">
              Joriy: {dialectsList.find((d) => d.id === activeDialect)?.name}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {dialectsList.map((d) => {
              const isSelected = activeDialect === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => onSelectDialect(d.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all relative ${
                    isSelected
                      ? 'bg-emerald-500/20 text-white border-emerald-500/50 shadow-md shadow-emerald-500/10'
                      : 'bg-white/[0.02] text-neutral-300 hover:bg-white/[0.05] border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs truncate">{d.name}</span>
                    {isSelected && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono block mb-1">
                    {d.tag}
                  </span>
                  <p className="text-[9.5px] text-neutral-400 line-clamp-1">
                    {d.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Translation & Transformation Sandbox */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 bg-[#0c0d13]">
          {/* Left: Input Text */}
          <div className="flex-1 flex flex-col p-4 border-b md:border-b-0 md:border-r border-white/[0.06]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                Kirish Matni
              </span>
              <div className="flex items-center gap-1 bg-white/[0.03] p-0.5 rounded-lg border border-white/[0.06] text-[11px] overflow-x-auto">
                <button
                  onClick={() => setAction('convert')}
                  className={`px-2 py-0.5 rounded transition-all whitespace-nowrap ${
                    action === 'convert' ? 'bg-emerald-600 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Shevaga o'girish
                </button>
                <button
                  onClick={() => setAction('morphology')}
                  className={`px-2 py-0.5 rounded transition-all whitespace-nowrap ${
                    action === 'morphology' ? 'bg-emerald-600 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Morfologiya & Sintaksis
                </button>
                <button
                  onClick={() => setAction('grammar_check')}
                  className={`px-2 py-0.5 rounded transition-all whitespace-nowrap ${
                    action === 'grammar_check' ? 'bg-emerald-600 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Grammatika & Imlo
                </button>
                <button
                  onClick={() => setAction('etymology')}
                  className={`px-2 py-0.5 rounded transition-all whitespace-nowrap ${
                    action === 'etymology' ? 'bg-emerald-600 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Etimologiya
                </button>
              </div>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Istalgan matnni yozing (masalan: 'Bugun ob-havo juda yaxshi, do'stlar bilan uchrashib choy ichamiz')..."
              className="flex-1 w-full p-3.5 rounded-2xl bg-[#13151f] border border-white/[0.08] text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/50 resize-none leading-relaxed"
            />

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                <span>Maqsad:</span>
                <select
                  value={targetDialect}
                  onChange={(e) => setTargetDialect(e.target.value as UzbekDialect)}
                  className="bg-[#181a24] text-white border border-white/[0.1] rounded-xl px-2.5 py-1 text-xs focus:outline-none"
                >
                  {dialectsList.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.tag})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleProcess}
                disabled={loading || !inputText.trim()}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all disabled:opacity-40 flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
              >
                {loading ? (
                  <span>Tahlil qilinmoqda...</span>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 fill-black" />
                    <span>Lisoniy O'girish</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Output Result */}
          <div className="flex-1 flex flex-col p-4 bg-[#0a0b10]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                <Feather className="w-3.5 h-3.5 text-emerald-400" />
                Natija va Lisoniy Sharh
              </span>

              {resultText && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300 hover:text-white border border-white/[0.06] transition-all text-xs flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Nusxalandi' : 'Nusxa'}</span>
                  </button>

                  {onInsertToChat && (
                    <button
                      onClick={() => {
                        onInsertToChat(resultText);
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-all"
                    >
                      Chatga yuborish
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col p-4 rounded-2xl bg-[#11131c] border border-white/[0.08] overflow-y-auto">
              {resultText ? (
                <div className="space-y-3">
                  <div className="text-xs text-white leading-relaxed font-sans font-medium whitespace-pre-wrap">
                    {resultText}
                  </div>

                  {notes && (
                    <div className="pt-3 border-t border-white/[0.06] text-[11px] text-neutral-400 leading-normal bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04]">
                      <span className="font-semibold text-emerald-400 block mb-1">
                        ✦ Sheva va leksik tahlil izohi:
                      </span>
                      {notes}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-neutral-500 text-xs py-8">
                  <Languages className="w-8 h-8 mb-2 opacity-40 text-emerald-400" />
                  <p>Chap tarafdagi matnni kiritib, "Lisoniy O'girish" tugmasini bosing.</p>
                  <p className="text-[11px] text-neutral-600 mt-1">
                    Neyrotizim matnni tanlangan sheva grammatikasi va ohangiga moslab beradi.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
