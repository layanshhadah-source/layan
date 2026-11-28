import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Coins,
  Heart,
  Menu,
  MessageSquareText,
  Play,
  X,
} from 'lucide-react';
import {
  CHALLENGES,
  DEDICATION_TEXT,
  HERO_IMAGE_PATH,
} from './data/questions';
import type { ActiveView, ChallengeCategory, RoundSummary } from './types';
import { CertificateModal } from './components/CertificateModal';
import { GameArena } from './components/GameArena';
import { LanguageAssistant } from './components/LanguageAssistant';

const STORAGE_KEY_COINS = 'qershain_open_coins_v2';

function loadSavedCoins(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COINS);
    if (!raw) return 0;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  } catch {
    // Ignore storage read errors
  }
  return 0;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [pendingCategory, setPendingCategory] = useState<ChallengeCategory | null>(null);
  const [coins, setCoins] = useState<number>(loadSavedCoins);
  const [excellenceModalOpen, setExcellenceModalOpen] = useState(false);
  const [activeRoundSummary, setActiveRoundSummary] = useState<RoundSummary | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [cardImageFailed, setCardImageFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COINS, String(coins));
    } catch {
      // Ignore storage write errors
    }
  }, [coins]);

  const handleEarnCoins = (amount: number) => {
    setCoins((prev) => prev + amount);
  };

  const handleResetJar = () => {
    setCoins(0);
    setActiveRoundSummary(null);
  };

  const handleOpenExcellenceCard = (summary?: RoundSummary | null) => {
    setActiveRoundSummary(summary ?? null);
    setExcellenceModalOpen(true);
  };

  const navigateTo = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchChallenge = (category: ChallengeCategory) => {
    setPendingCategory(category);
    navigateTo('game');
  };

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'game', label: 'حصّالة قرشين' },
    { id: 'assistant', label: 'رفيق الضاد' },
  ];

  const getHomeAccentStyle = (accent: 'purple' | 'turquoise' | 'gold') => {
    if (accent === 'turquoise') {
      return {
        card: 'card-3d-turquoise border-[#99F6E4]',
        subtitle: 'text-[#0F766E]',
        button: 'bg-[#0D9488] hover:bg-[#0F766E] border-b-4 border-[#115E59] text-white',
      };
    }
    if (accent === 'gold') {
      return {
        card: 'card-3d-gold border-[#FDE68A]',
        subtitle: 'text-[#B45309]',
        button: 'bg-[#F59E0B] hover:bg-[#D97706] border-b-4 border-[#B45309] text-white',
      };
    }
    return {
      card: 'card-3d border-[#DDD6FE]',
      subtitle: 'text-[#6D28D9]',
      button: 'bg-[#6D28D9] hover:bg-[#7C3AED] border-b-4 border-[#4C1D95] text-white',
    };
  };

  return (
    <div className="min-h-screen flex flex-col qershain-canvas-bg text-[#1E1340]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E6DDF7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-[74px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-2xl sm:text-3xl font-black font-display-ar text-[#4C1D95] whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded-xl"
          >
            <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#06B6D4] border-2 border-[#FACC15] flex items-center justify-center text-[#FEF08A] text-base font-black shrink-0 shadow-xs">
              ق
            </span>
            <span>قرشين</span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-[15px] font-bold text-[#4C446B]">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#6D28D9] border-[#06B6D4]'
                      : 'border-transparent hover:text-[#6D28D9] hover:border-[#DDD6FE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Open Jar Balance) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('game')}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#6D28D9] text-white text-sm font-extrabold border-b-4 border-[#4C1D95] hover:bg-[#7C3AED] active:translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Coins className="w-4 h-4 text-[#FACC15] shrink-0" />
              <span className="tabular-nums">حصّالتي · {coins} قرش</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="قائمة التنقل"
              className="md:hidden w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#4C1D95] flex items-center justify-center shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E6DDF7] bg-white px-4 py-3 flex flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-right text-base font-extrabold transition-colors ${
                  activeView === item.id
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#4C1D95] hover:bg-[#F5F3FF]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeView === 'home' && (
          <div className="space-y-16 sm:space-y-20 pb-16">
            {/* Joyful Hero Split */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Headline, Instant Start CTA & Permanent Dedication */}
                <div className="lg:col-span-6 flex flex-col justify-between gap-7">
                  <div className="space-y-5">
                    <p className="text-sm font-extrabold text-[#0D9488]">
                      منصة تعليمية ترفيهية تفاعلية · المعرفة كنز
                    </p>
                    <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-black text-[#4C1D95] font-display-ar leading-[1.2] text-balance">
                      مبادرة «قرشين» في اللغة العربية
                    </h1>
                    <p className="text-base sm:text-lg text-[#4C446B] leading-relaxed max-w-xl">
                      انطلقي فوراً بضغطة زر في تحديات النحو والبلاغة وصائدي الأخطاء الشائعة، واجمعي
                      مع كل إجابة صحيحة قرشين ذهبيين يضيئان حصّالتكِ اللغوية برفقة «رفيق الضاد».
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                      <button
                        type="button"
                        onClick={() => navigateTo('game')}
                        className="min-h-[54px] px-7 py-3 rounded-2xl bg-[#6D28D9] text-white text-base font-extrabold border-b-4 border-[#4C1D95] hover:bg-[#7C3AED] active:translate-y-0.5 transition-all flex items-center gap-2.5 whitespace-nowrap"
                      >
                        <Play className="w-5 h-5 text-[#FACC15] fill-[#FACC15]" />
                        <span>ابدأ لعبة حصّالة قرشين</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo('assistant')}
                        className="min-h-[54px] px-6 py-3 rounded-2xl bg-[#ECFEFF] border-2 border-[#99F6E4] border-b-4 border-b-[#14B8A6] text-[#0F766E] text-base font-extrabold hover:bg-[#CCFBF1] active:translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap"
                      >
                        <MessageSquareText className="w-5 h-5 text-[#0D9488]" />
                        <span>اسأل رفيق الضاد</span>
                      </button>
                    </div>
                  </div>

                  {/* Permanent Dedication Welcome Card */}
                  <div className="bg-gradient-to-l from-[#F5F3FF] via-white to-[#F0FDFA] border-2 border-[#DDD6FE] rounded-3xl p-5 sm:p-6 card-3d space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#B45309]">
                      <Heart className="w-4 h-4 fill-[#F59E0B] text-[#D97706] shrink-0" />
                      <span>إهداء خاص</span>
                    </div>
                    <p className="font-display-ar text-lg sm:text-xl font-extrabold text-[#4C1D95] leading-relaxed">
                      «{DEDICATION_TEXT}»
                    </p>
                  </div>
                </div>

                {/* Vibrant Crystal Royal Treasure Jar Visual */}
                <div className="lg:col-span-6">
                  <div className="h-full min-h-[280px] sm:min-h-[390px] rounded-3xl overflow-hidden border-2 border-[#E6DDF7] card-3d bg-[#F5F3FF] relative">
                    {!heroImageFailed ? (
                      <img
                        src={HERO_IMAGE_PATH}
                        alt="حصّالة قرشين الكريستالية المزينة بالبنفسجي الملكي والفيروزي ومليئة بالقروش الذهبية"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#6D28D9] via-[#06B6D4] to-[#F59E0B] flex flex-col items-center justify-center p-8 text-center gap-3">
                        <Coins className="w-12 h-12 text-[#FEF08A]" />
                        <p className="font-display-ar text-3xl font-black text-white">
                          المعرفة كنز
                        </p>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2E1065]/90 via-[#2E1065]/50 to-transparent p-5 sm:p-6 text-white">
                      <p className="text-xs font-extrabold text-[#FEF08A]">
                        رصيد مفتوح · +٢ قرش ذهبي مع كل إجابة صحيحة · بدون إدخال أسماء
                      </p>
                      <p className="font-display-ar text-xl sm:text-2xl font-black mt-1">
                        افتحي الحصة باللعب والمتعة في ثوانٍ معدودة
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Three Instant-Start 3D Challenge Cards */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DDF7] pb-5">
                <div className="space-y-1.5">
                  <p className="text-sm font-extrabold text-[#0D9488]">
                    أقسام لعبة حصّالة قرشين
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-black text-[#4C1D95] font-display-ar">
                    اختاري التحدي وانطلقي مباشرة
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('game')}
                  className="text-sm font-extrabold text-[#6D28D9] hover:text-[#0D9488] transition-colors whitespace-nowrap self-start sm:self-auto"
                >
                  الدخول إلى ساحة اللعبة ←
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CHALLENGES.map((challenge) => {
                  const style = getHomeAccentStyle(challenge.accent);
                  return (
                    <article
                      key={challenge.id}
                      className={`bg-white border rounded-3xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-1 ${style.card}`}
                    >
                      <div className="aspect-[4/3] w-full bg-[#F5F3FF] overflow-hidden">
                        {!cardImageFailed[challenge.id] ? (
                          <img
                            src={challenge.imagePath}
                            alt={challenge.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setCardImageFailed((prev) => ({ ...prev, [challenge.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#6D28D9] to-[#06B6D4] flex items-center justify-center p-4">
                            <span className="font-display-ar text-2xl font-black text-white">
                              {challenge.title}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-6 flex-1 flex flex-col gap-3">
                        <p className={`text-xs font-extrabold ${style.subtitle}`}>
                          {challenge.subtitle}
                        </p>
                        <h3 className="text-2xl font-black text-[#1E1340] font-display-ar">
                          {challenge.title}
                        </h3>
                        <p className="text-sm text-[#4C446B] leading-relaxed flex-1">
                          {challenge.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => launchChallenge(challenge.id)}
                          className={`mt-3 w-full min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-extrabold active:translate-y-0.5 transition-all whitespace-nowrap ${style.button}`}
                        >
                          ابدأ هذا التحدي
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Dual Spotlight: Smart Assistant ("رفيق الضاد") & Digital Excellence Card */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Smart Arabic Assistant Spotlight (7 cols) */}
                <div className="lg:col-span-7 bg-gradient-to-br from-[#5B21B6] via-[#6D28D9] to-[#0D9488] text-white rounded-3xl p-6 sm:p-8 card-3d flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-extrabold text-[#FEF08A]">
                          المساعد اللغوي الذكي
                        </p>
                        <h3 className="text-2xl sm:text-3xl font-black font-display-ar text-white">
                          رفيق الضاد الفوري
                        </h3>
                      </div>
                      <BookOpen className="w-9 h-9 text-[#FEF08A] shrink-0" />
                    </div>

                    <p className="text-white/90 text-base leading-relaxed">
                      يساعد المعلمة روان والطالبات فوراً في الإعراب الدقيق، التدقيق الإملائي، شرح
                      القواعد النحوية المبسّطة، واقتراح أفكار ملهمة لمواضيع التعبير بأزرار ملونة
                      جاهزة بضغطة واحدة.
                    </p>

                    <div className="grid grid-cols-2 gap-2.5 text-sm font-bold text-[#FEF08A] pt-1">
                      <span>· أعرب لي هذه الجملة</span>
                      <span>· صحح لي هذا النص إملائياً</span>
                      <span>· اعطني فكرة لموضوع تعبير</span>
                      <span>· اشرح لي قاعدة لغوية</span>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => navigateTo('assistant')}
                      className="min-h-[50px] px-7 py-2.5 rounded-2xl bg-[#FACC15] text-[#4C1D95] text-sm sm:text-base font-black border-b-4 border-[#CA8A04] hover:bg-[#FDE047] active:translate-y-0.5 transition-all whitespace-nowrap"
                    >
                      افتح رفيق الضاد الآن
                    </button>
                  </div>
                </div>

                {/* Digital Excellence Card Spotlight (5 cols) */}
                <div className="lg:col-span-5 bg-white border-2 border-[#FDE68A] rounded-3xl p-6 sm:p-8 card-3d-gold flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-extrabold text-[#B45309]">
                          تكريم فوري لكل جولة
                        </p>
                        <h3 className="text-2xl sm:text-3xl font-black text-[#4C1D95] font-display-ar">
                          بطاقة التميز الرقمية
                        </h3>
                      </div>
                      <Award className="w-9 h-9 text-[#F59E0B] shrink-0" />
                    </div>

                    <p className="text-[#4C446B] text-base leading-relaxed">
                      في نهاية كل جولة تحدٍّ، تتألق بطاقة شكر وتقدير رقمية ملونة تحمل مجموع القروش
                      الذهبية وتوقيع المبادرة جاهزة للحفظ والطباعة.
                    </p>

                    <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#4C446B]">رصيد الحصّالة الحالي</span>
                      <span className="text-xl font-black text-[#B45309] tabular-nums">
                        {coins} قرشاً ذهبياً
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenExcellenceCard(null)}
                    className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F59E0B] text-white text-sm font-extrabold border-b-4 border-[#B45309] hover:bg-[#D97706] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Award className="w-4 h-4" />
                    <span>معاينة بطاقة التميز الرقمية</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeView === 'game' && (
          <GameArena
            coins={coins}
            onEarnCoins={handleEarnCoins}
            onResetJar={handleResetJar}
            initialCategory={pendingCategory}
            onClearInitialCategory={() => setPendingCategory(null)}
            onOpenExcellenceCard={handleOpenExcellenceCard}
          />
        )}

        {activeView === 'assistant' && <LanguageAssistant />}
      </main>

      {/* Permanent Dedication Footer */}
      <footer className="border-t border-[#E6DDF7] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-right">
          <div className="space-y-1.5">
            <p className="font-display-ar text-base sm:text-lg font-extrabold text-[#4C1D95]">
              {DEDICATION_TEXT}
            </p>
            <p className="text-xs font-bold text-[#0D9488]">
              مبادرة قرشين في اللغة العربية · المعرفة كنز
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm font-bold text-[#4C446B]">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:text-[#6D28D9] transition-colors whitespace-nowrap"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => navigateTo('game')}
              className="hover:text-[#6D28D9] transition-colors whitespace-nowrap"
            >
              حصّالة قرشين
            </button>
            <button
              type="button"
              onClick={() => navigateTo('assistant')}
              className="hover:text-[#6D28D9] transition-colors whitespace-nowrap"
            >
              رفيق الضاد
            </button>
          </div>
        </div>
      </footer>

      {/* Colorful Digital Excellence Card Modal */}
      <CertificateModal
        isOpen={excellenceModalOpen}
        onClose={() => setExcellenceModalOpen(false)}
        totalJarCoins={coins}
        roundSummary={activeRoundSummary}
      />
    </div>
  );
}
