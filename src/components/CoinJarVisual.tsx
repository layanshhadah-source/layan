import { Award, RotateCcw } from 'lucide-react';

interface CoinJarVisualProps {
  coins: number;
  justEarned: boolean;
  onResetJar: () => void;
  onOpenExcellenceCard: () => void;
}

export function CoinJarVisual({
  coins,
  justEarned,
  onResetJar,
  onOpenExcellenceCard,
}: CoinJarVisualProps) {
  // Visual fill scales smoothly up to 24 coins while counter stays completely open and unlimited
  const visualRatio = Math.min(1, coins / 24);
  const visibleCoins = Math.min(12, Math.floor(coins / 2));

  const coinSlots = [
    { cx: 50, cy: 140 },
    { cx: 76, cy: 142 },
    { cx: 102, cy: 140 },
    { cx: 63, cy: 127 },
    { cx: 89, cy: 127 },
    { cx: 47, cy: 114 },
    { cx: 76, cy: 113 },
    { cx: 104, cy: 114 },
    { cx: 61, cy: 100 },
    { cx: 90, cy: 100 },
    { cx: 76, cy: 87 },
    { cx: 56, cy: 86 },
  ];

  return (
    <div className="bg-white border border-[#E6DDF7] rounded-3xl p-5 sm:p-6 card-3d flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#0D9488]">رصيد المعرفة المفتوح</p>
          <h3 className="text-xl font-extrabold text-[#4C1D95] font-display-ar">
            حصّالة قرشين
          </h3>
        </div>
        <div className="text-left">
          <div className="text-3xl font-black text-[#D97706] tabular-nums leading-none">
            {coins} <span className="text-sm font-bold text-[#4C446B]">قرشاً</span>
          </div>
          <p className="text-xs font-semibold text-[#6D28D9] mt-1">
            +٢ قرش لكل إجابة صحيحة
          </p>
        </div>
      </div>

      {/* Vibrant Royal Purple, Turquoise & Gold Crystal Coin Jar */}
      <div className="relative flex items-center justify-center py-2">
        {justEarned && (
          <div
            key={`burst-${coins}`}
            className="animate-coin-rise pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 text-base font-black text-[#D97706] whitespace-nowrap"
          >
            <span>+٢ قرش ذهبي!</span>
          </div>
        )}

        <svg
          viewBox="0 0 152 174"
          className="w-40 h-44 overflow-visible"
          aria-label={`حصالة قرشين وتحتوي الآن على ${coins} قرشاً ذهبياً`}
          role="img"
        >
          <defs>
            <linearGradient id="crystalJarGlass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.14" />
              <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#5B21B6" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="brightGoldCoin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id="royalJarLid" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5B21B6" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <linearGradient id="turquoiseTrim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0D9488" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>

          {/* Soft violet shadow */}
          <ellipse cx="76" cy="162" rx="48" ry="7" fill="#5B21B6" fillOpacity="0.1" />

          {/* Crystal Jar Body */}
          <path
            d="M44 49 C27 61 23 89 25 119 C27 145 44 158 76 158 C108 158 125 145 127 119 C129 89 125 61 108 49 Z"
            fill="url(#crystalJarGlass)"
            stroke="#6D28D9"
            strokeWidth="2.5"
          />

          {/* Dynamic Golden Glow & Stacked Coins */}
          <clipPath id="crystalBellyClip">
            <path d="M46 53 C31 64 27 90 29 118 C31 142 46 154 76 154 C106 154 121 142 123 118 C125 90 121 64 106 53 Z" />
          </clipPath>
          <g clipPath="url(#crystalBellyClip)">
            <rect
              x="20"
              y={156 - visualRatio * 98}
              width="112"
              height={visualRatio * 98 + 4}
              fill="#FACC15"
              fillOpacity="0.2"
            />
            {coinSlots.slice(0, visibleCoins).map((slot, idx) => (
              <g
                key={`${slot.cx}-${slot.cy}`}
                className={idx === visibleCoins - 1 && justEarned ? 'animate-coin-drop' : ''}
              >
                <circle
                  cx={slot.cx}
                  cy={slot.cy}
                  r="12"
                  fill="url(#brightGoldCoin)"
                  stroke="#B45309"
                  strokeWidth="1.2"
                />
                <circle
                  cx={slot.cx}
                  cy={slot.cy}
                  r="8.2"
                  fill="none"
                  stroke="#FEF9C3"
                  strokeWidth="1"
                  strokeOpacity="0.85"
                />
                <text
                  x={slot.cx}
                  y={slot.cy + 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#92400E"
                >
                  ٢
                </text>
              </g>
            ))}
          </g>

          {/* Crystal Shine */}
          <path
            d="M38 68 C32 86 32 111 38 131"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeOpacity="0.8"
          />

          {/* Turquoise Enamel Collar */}
          <rect
            x="43"
            y="41"
            width="66"
            height="10"
            rx="5"
            fill="url(#turquoiseTrim)"
            stroke="#0F766E"
            strokeWidth="1.2"
          />

          {/* Royal Purple Lid */}
          <path
            d="M46 41 C50 24 62 18 76 18 C90 18 102 24 106 41 Z"
            fill="url(#royalJarLid)"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />

          {/* Golden Coin Slot */}
          <rect x="63" y="27" width="26" height="3.8" rx="1.9" fill="#FEF08A" />

          {/* Golden Top Finial */}
          <circle cx="76" cy="14" r="5.5" fill="url(#brightGoldCoin)" stroke="#B45309" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Actions: Digital Excellence Card + Reset Jar */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={onOpenExcellenceCard}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-l from-[#6D28D9] to-[#0D9488] text-white text-sm font-extrabold border-b-4 border-[#4C1D95] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Award className="w-4 h-4 text-[#FEF08A] shrink-0" />
          <span>عرض بطاقة التميز الرقمية</span>
        </button>

        <button
          type="button"
          onClick={onResetJar}
          disabled={coins === 0}
          className="w-full min-h-[44px] px-4 py-2 rounded-2xl bg-[#F5F3FF] text-[#5B21B6] border border-[#DDD6FE] hover:bg-[#EDE9FE] disabled:opacity-45 text-sm font-bold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>إعادة تصفير الحصّالة</span>
        </button>
      </div>
    </div>
  );
}
