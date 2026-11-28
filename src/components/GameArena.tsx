import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Coins,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  CHALLENGES,
  COINS_PER_CORRECT,
  INITIATIVE_SIGNATURE,
  QUESTIONS,
} from '../data/questions';
import type { ChallengeCategory, QuizQuestion, RoundSummary } from '../types';
import { playCertificateFanfare, playCoinClink, playGentleWrong } from '../utils/sound';
import { CoinJarVisual } from './CoinJarVisual';
import { ConfettiBurst } from './ConfettiBurst';

interface GameArenaProps {
  coins: number;
  onEarnCoins: (amount: number) => void;
  onResetJar: () => void;
  initialCategory: ChallengeCategory | null;
  onClearInitialCategory: () => void;
  onOpenExcellenceCard: (summary?: RoundSummary | null) => void;
}

const QUESTIONS_PER_ROUND = 6;

function shuffleQuestions(list: QuizQuestion[]): QuizQuestion[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function GameArena({
  coins,
  onEarnCoins,
  onResetJar,
  initialCategory,
  onClearInitialCategory,
  onOpenExcellenceCard,
}: GameArenaProps) {
  const [muted, setMuted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ChallengeCategory | null>(null);
  const [roundQuestions, setRoundQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [roundCoins, setRoundCoins] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);
  const [justEarned, setJustEarned] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeMeta = useMemo(
    () => CHALLENGES.find((c) => c.id === activeCategory) ?? null,
    [activeCategory]
  );

  const startChallenge = useCallback((category: ChallengeCategory) => {
    const meta = CHALLENGES.find((c) => c.id === category);
    const pool = QUESTIONS.filter((q) => q.category === category);
    const picked = shuffleQuestions(pool).slice(0, QUESTIONS_PER_ROUND);
    setActiveCategory(category);
    setRoundQuestions(picked);
    setCurrentIndex(0);
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(meta?.timedSeconds ?? 20);
    setRoundCoins(0);
    setRoundCorrect(0);
    setRoundFinished(false);
  }, []);

  useEffect(() => {
    if (initialCategory) {
      startChallenge(initialCategory);
      onClearInitialCategory();
    }
  }, [initialCategory, onClearInitialCategory, startChallenge]);

  const currentQuestion = roundQuestions[currentIndex] ?? null;
  const isAnswered = selectedOption !== null || timedOut;

  // Countdown timer for "صائدي الأخطاء الشائعة"
  useEffect(() => {
    if (!activeMeta?.timedSeconds || !currentQuestion || isAnswered || roundFinished) {
      return;
    }

    if (timeLeft <= 0) {
      setTimedOut(true);
      playGentleWrong(muted);
      return;
    }

    const timer = window.setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [activeMeta, currentQuestion, isAnswered, muted, roundFinished, timeLeft]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isAnswered) return;
    setSelectedOption(optionIndex);

    if (optionIndex === currentQuestion.correctIndex) {
      playCoinClink(muted);
      setRoundCoins((prev) => prev + COINS_PER_CORRECT);
      setRoundCorrect((prev) => prev + 1);
      setJustEarned(true);
      setConfettiKey((prev) => prev + 1);
      onEarnCoins(COINS_PER_CORRECT);
      window.setTimeout(() => setJustEarned(false), 1200);
    } else {
      playGentleWrong(muted);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= roundQuestions.length) {
      setRoundFinished(true);
      setConfettiKey((prev) => prev + 1);
      playCertificateFanfare(muted);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(activeMeta?.timedSeconds ?? 20);
  };

  const currentSummary: RoundSummary | null =
    roundFinished && activeMeta
      ? {
          challengeTitle: activeMeta.title,
          roundCoins,
          correctCount: roundCorrect,
          totalQuestions: roundQuestions.length,
          totalJarCoins: coins,
        }
      : null;

  const getAccentCardStyle = (accent: 'purple' | 'turquoise' | 'gold') => {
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
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <ConfettiBurst burstKey={confettiKey} />

      {/* Simple Classroom Toolbar: Sound & Reset (Zero student name inputs!) */}
      <div className="bg-white border border-[#E6DDF7] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Coins className="w-5 h-5 text-[#F59E0B] shrink-0" />
          <p className="text-sm sm:text-base font-bold text-[#1E1340]">
            مسابقة الحصة التفاعلية · <span className="text-[#6D28D9]">ابدئي فوراً بضغطة زر</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap"
            aria-pressed={muted}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#0D9488]" />}
            <span>{muted ? 'الصوت صامت' : 'رنين العملات مفعل'}</span>
          </button>

          <button
            type="button"
            onClick={onResetJar}
            disabled={coins === 0}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#ECFEFF] text-[#0F766E] border border-[#99F6E4] hover:bg-[#CCFBF1] disabled:opacity-45 text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>تصفير الحصّالة</span>
          </button>
        </div>
      </div>

      {/* Main Two-Zone Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Game Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {!activeCategory ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-extrabold text-[#0D9488]">
                  لعبة حصّالة قرشين · كل إجابة صحيحة تضيف +٢ قرش ذهبي
                </p>
                <h2 className="text-3xl sm:text-4xl font-black text-[#4C1D95] font-display-ar text-balance">
                  اختاري التحدي وابدئي جمع القروش الذهبية
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {CHALLENGES.map((challenge) => {
                  const style = getAccentCardStyle(challenge.accent);
                  return (
                    <article
                      key={challenge.id}
                      className={`bg-white border rounded-3xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-1 ${style.card}`}
                    >
                      <div className="aspect-[4/3] w-full bg-[#F5F3FF] overflow-hidden relative">
                        {!failedImages[challenge.id] ? (
                          <img
                            src={challenge.imagePath}
                            alt={challenge.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [challenge.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#6D28D9] to-[#06B6D4] flex items-center justify-center p-4 text-center">
                            <span className="font-display-ar text-xl font-black text-white">
                              {challenge.title}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col gap-3">
                        <p className={`text-xs font-extrabold ${style.subtitle}`}>
                          {challenge.subtitle}
                        </p>
                        <h3 className="text-xl font-black text-[#1E1340] font-display-ar leading-snug">
                          {challenge.title}
                        </h3>
                        <p className="text-sm text-[#4C446B] leading-relaxed flex-1">
                          {challenge.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => startChallenge(challenge.id)}
                          className={`mt-2 w-full min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-extrabold active:translate-y-0.5 transition-all whitespace-nowrap ${style.button}`}
                        >
                          ابدأ التحدي الآن
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : roundFinished && currentSummary ? (
            /* Colorful Digital Excellence Card Shown Automatically on Round Finish */
            <div className="space-y-5">
              <div className="rounded-3xl p-1.5 bg-gradient-to-br from-[#6D28D9] via-[#06B6D4] to-[#F59E0B] card-3d">
                <div className="bg-gradient-to-br from-white via-[#FAF8FF] to-[#F0FDFA] rounded-[22px] p-6 sm:p-10 text-center space-y-6">
                  <div className="flex items-center justify-center gap-3">
                    <Star className="w-6 h-6 text-[#F59E0B] fill-[#FACC15]" />
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#0D9488] border-2 border-[#FACC15] flex items-center justify-center text-[#FEF08A]">
                      <Award className="w-8 h-8" />
                    </div>
                    <Star className="w-6 h-6 text-[#F59E0B] fill-[#FACC15]" />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-extrabold text-[#0D9488]">
                      بطاقة التميز الرقمية · {activeMeta?.title}
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-black text-[#4C1D95] font-display-ar">
                      أداء رائع ومميّز في رحاب لغة الضاد!
                    </h2>
                  </div>

                  <div className="bg-gradient-to-l from-[#FEF9C3] via-[#FFFBEB] to-[#FEF3C7] border-2 border-[#F59E0B]/60 rounded-2xl px-6 py-5 max-w-md mx-auto space-y-1.5">
                    <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-black text-[#B45309] tabular-nums">
                      <Coins className="w-7 h-7 text-[#D97706] shrink-0" />
                      <span>+{roundCoins} قرشاً ذهبياً في الجولة</span>
                    </div>
                    <p className="text-sm font-bold text-[#0F766E] tabular-nums">
                      الإجابات الصحيحة: {roundCorrect} من {roundQuestions.length} · إجمالي الحصّالة:{' '}
                      {coins} قرشاً
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E6DDF7]">
                    <p className="text-base sm:text-lg font-extrabold text-[#4C1D95] font-display-ar">
                      {INITIATIVE_SIGNATURE}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenExcellenceCard(currentSummary)}
                      className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#F59E0B] text-white font-extrabold border-b-4 border-[#B45309] hover:bg-[#D97706] active:translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap"
                    >
                      <Award className="w-4 h-4" />
                      <span>حفظ أو طباعة بطاقة التميز</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => startChallenge(activeCategory)}
                      className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6D28D9] text-white font-extrabold border-b-4 border-[#4C1D95] hover:bg-[#7C3AED] active:translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4 text-[#FEF08A]" />
                      <span>جولة جديدة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveCategory(null)}
                      className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#ECFEFF] text-[#0F766E] border border-[#99F6E4] font-extrabold hover:bg-[#CCFBF1] transition-colors whitespace-nowrap"
                    >
                      اختيار قسم آخر
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : currentQuestion ? (
            /* Active Quiz Question Card */
            <div className="bg-white border border-[#E6DDF7] rounded-3xl p-6 sm:p-8 card-3d space-y-6">
              {/* Top Quiz Controls & Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEAFD]">
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-bold text-[#4C446B] hover:text-[#4C1D95] hover:bg-[#F5F3FF] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>الأقسام الثلاثة</span>
                </button>

                <div className="flex items-center gap-3 text-sm text-[#4C446B]">
                  <span className="font-extrabold text-[#6D28D9]">{activeMeta?.title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-extrabold text-[#1E1340]">
                    السؤال {currentIndex + 1} من {roundQuestions.length}
                  </span>
                </div>
              </div>

              {/* Countdown Timer for Error Hunters */}
              {activeMeta?.timedSeconds && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-extrabold">
                    <span
                      className={`flex items-center gap-1.5 ${
                        timeLeft <= 5 && !isAnswered ? 'text-[#DC2626]' : 'text-[#0F766E]'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      <span>
                        {timedOut
                          ? 'انتهى الوقت المحدد'
                          : timeLeft <= 5
                          ? 'أسرعي! الوقت يوشك على النفاد'
                          : 'مؤقت صائدي الأخطاء'}
                      </span>
                    </span>
                    <span
                      className={`tabular-nums text-base ${
                        timeLeft <= 5 && !isAnswered ? 'text-[#DC2626]' : 'text-[#D97706]'
                      }`}
                    >
                      {timeLeft} ثانية
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-transform duration-300 origin-right ${
                        timeLeft <= 5
                          ? 'bg-[#DC2626]'
                          : 'bg-gradient-to-l from-[#F59E0B] to-[#06B6D4]'
                      }`}
                      style={{
                        transform: `scaleX(${Math.max(0, timeLeft / activeMeta.timedSeconds)})`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Context Sentence */}
              {currentQuestion.contextSentence && (
                <div className="bg-gradient-to-l from-[#F5F3FF] to-[#F0FDFA] border border-[#DDD6FE] rounded-2xl p-5 text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#4C1D95] font-display-ar leading-relaxed">
                    «{currentQuestion.contextSentence}»
                  </p>
                </div>
              )}

              {/* Question Prompt */}
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E1340] leading-relaxed">
                {currentQuestion.prompt}
              </h3>

              {/* Tactile 3D Choice Buttons */}
              <div className="grid grid-cols-1 gap-3.5">
                {currentQuestion.options.map((option, idx) => {
                  const isCorrectChoice = idx === currentQuestion.correctIndex;
                  const isSelected = idx === selectedOption;

                  let buttonClasses =
                    'bg-white border-[#DDD6FE] border-b-[#C4B5FD] text-[#1E1340] hover:bg-[#FAF8FF] hover:border-[#7C3AED] active:translate-y-0.5';

                  if (isAnswered) {
                    if (isCorrectChoice) {
                      buttonClasses =
                        'bg-[#ECFDF5] border-[#0D9488] border-b-[#0F766E] text-[#065F46]';
                    } else if (isSelected && !isCorrectChoice) {
                      buttonClasses =
                        'bg-[#FEF2F2] border-[#DC2626] border-b-[#B91C1C] text-[#991B1B]';
                    } else {
                      buttonClasses =
                        'bg-[#F8FAFC] border-[#E2E8F0] border-b-[#E2E8F0] text-[#64748B] opacity-70';
                    }
                  }

                  const arabicLetters = ['أ', 'ب', 'ج', 'د'];

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full min-h-[60px] px-5 py-3.5 rounded-2xl border-2 border-b-4 text-right transition-all flex items-center justify-between gap-4 disabled:cursor-default ${buttonClasses}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#5B21B6] border border-[#DDD6FE] flex items-center justify-center text-sm font-black shrink-0">
                          {arabicLetters[idx]}
                        </span>
                        <span className="text-base sm:text-lg font-bold leading-snug">
                          {option}
                        </span>
                      </div>

                      {isAnswered && isCorrectChoice && (
                        <CheckCircle2 className="w-6 h-6 text-[#0D9488] shrink-0" />
                      )}
                      {isAnswered && isSelected && !isCorrectChoice && (
                        <XCircle className="w-6 h-6 text-[#DC2626] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Educational Feedback & Next Button */}
              {isAnswered && (
                <div className="pt-2 space-y-4">
                  <div
                    className={`rounded-2xl p-4 sm:p-5 border-2 ${
                      selectedOption === currentQuestion.correctIndex
                        ? 'bg-[#F0FDFA] border-[#14B8A6]/40 text-[#0F766E]'
                        : 'bg-[#FFFBEB] border-[#F59E0B]/45 text-[#1E1340]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold text-base mb-1.5">
                      {selectedOption === currentQuestion.correctIndex ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0" />
                          <span>أحسنتِ! أُضيف +٢ قرش ذهبي إلى حصّالة قرشين.</span>
                        </>
                      ) : timedOut ? (
                        <>
                          <Clock className="w-5 h-5 text-[#DC2626] shrink-0" />
                          <span>انتهى الوقت! الإجابة الصحيحة موضّحة أعلاه.</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />
                          <span>إجابة قريبة! إليكِ القاعدة الصحيحة:</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm sm:text-base leading-relaxed text-[#334155]">
                      {currentQuestion.explanation}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[52px] px-8 py-3 rounded-2xl bg-[#6D28D9] text-white text-base font-extrabold border-b-4 border-[#4C1D95] hover:bg-[#7C3AED] active:translate-y-0.5 transition-all whitespace-nowrap"
                    >
                      {currentIndex + 1 >= roundQuestions.length
                        ? 'عرض بطاقة التميز الرقمية'
                        : 'السؤال التالي'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Side Coin Jar Panel (4 cols) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <CoinJarVisual
            coins={coins}
            justEarned={justEarned}
            onResetJar={onResetJar}
            onOpenExcellenceCard={() => onOpenExcellenceCard(currentSummary)}
          />

          <div className="bg-white border border-[#E6DDF7] rounded-3xl p-5 space-y-3">
            <h4 className="text-lg font-black text-[#4C1D95] font-display-ar">
              كيف نلعب في الحصة؟
            </h4>
            <ul className="space-y-2 text-sm text-[#4C446B] leading-relaxed list-disc pr-4">
              <li>اختاري القسم المناسب وابدئي المسابقة فوراً بضغطة زر.</li>
              <li>كل إجابة صحيحة تضيف +٢ قرش ذهبي مع رنين العملة واحتفال النجوم.</li>
              <li>عند إنهاء أي جولة تظهر بطاقة التميز الرقمية مباشرة، ويمكن تصفير الحصّالة في أي وقت.</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
