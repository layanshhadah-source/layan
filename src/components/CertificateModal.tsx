import { useState } from 'react';
import { Award, Coins, Download, Printer, Star, X } from 'lucide-react';
import { INITIATIVE_SIGNATURE } from '../data/questions';
import type { RoundSummary } from '../types';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalJarCoins: number;
  roundSummary?: RoundSummary | null;
}

export function CertificateModal({
  isOpen,
  onClose,
  totalJarCoins,
  roundSummary,
}: CertificateModalProps) {
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  const displayCoins = roundSummary ? roundSummary.roundCoins : totalJarCoins;
  const formattedDate = new Intl.DateTimeFormat('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1400;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Soft white luminous background
      const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(0.5, '#F5F3FF');
      bgGrad.addColorStop(1, '#ECFEFF');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer Royal Purple to Turquoise gradient frame
      const frameGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      frameGrad.addColorStop(0, '#5B21B6');
      frameGrad.addColorStop(0.5, '#7C3AED');
      frameGrad.addColorStop(1, '#0D9488');
      ctx.strokeStyle = frameGrad;
      ctx.lineWidth = 24;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

      // Gleaming Gold inner double border
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 5;
      ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(72, 72, canvas.width - 144, canvas.height - 144);

      // Top circular golden emblem
      ctx.fillStyle = '#5B21B6';
      ctx.beginPath();
      ctx.arc(canvas.width / 2, 160, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 28px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.direction = 'rtl';
      ctx.fillText('قرشين', canvas.width / 2, 170);

      // Title
      ctx.fillStyle = '#4C1D95';
      ctx.font = '900 60px Cairo, sans-serif';
      ctx.fillText('بطاقة شكر وتقدير وتميّز', canvas.width / 2, 286);

      // Turquoise & Gold divider
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 200, 322);
      ctx.lineTo(canvas.width / 2 + 200, 322);
      ctx.stroke();

      // Praise message
      ctx.fillStyle = '#1E1340';
      ctx.font = '700 32px Tajawal, Cairo, sans-serif';
      ctx.fillText(
        'تتقدم مبادرة «قرشين» في اللغة العربية بخالص الشكر والتقدير',
        canvas.width / 2,
        400
      );
      ctx.fillText(
        'على هذا الأداء اللغوي الرائع والحماس المميّز في رحاب لغة الضاد',
        canvas.width / 2,
        452
      );

      // Highlighted Coins Score Banner
      ctx.fillStyle = '#FEF9C3';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - 280, 502, 560, 120, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#B45309';
      ctx.font = '900 46px Cairo, sans-serif';
      ctx.fillText(
        roundSummary
          ? `مجموع الجولة: ${displayCoins} قرشاً ذهبياً`
          : `رصيد الحصّالة: ${displayCoins} قرشاً ذهبياً`,
        canvas.width / 2,
        578
      );

      if (roundSummary) {
        ctx.fillStyle = '#0F766E';
        ctx.font = '700 24px Tajawal, Cairo, sans-serif';
        ctx.fillText(
          `${roundSummary.challengeTitle}  ·  الإجابات الصحيحة: ${roundSummary.correctCount} من ${roundSummary.totalQuestions}`,
          canvas.width / 2,
          672
        );
      }

      // Signature line
      ctx.strokeStyle = '#DDD6FE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(200, 730);
      ctx.lineTo(canvas.width - 200, 730);
      ctx.stroke();

      ctx.fillStyle = '#4C1D95';
      ctx.font = '800 30px Cairo, sans-serif';
      ctx.fillText(INITIATIVE_SIGNATURE, canvas.width / 2, 796);

      ctx.fillStyle = '#4C446B';
      ctx.font = '600 22px Tajawal, Cairo, sans-serif';
      ctx.fillText(`التاريخ: ${formattedDate}`, canvas.width / 2, 846);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'بطاقة-التميز-مبادرة-قرشين.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excellence-card-title"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-3xl border border-[#DDD6FE] p-5 sm:p-8 shadow-2xl my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق البطاقة"
          className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          {/* Colorful Printable Digital Excellence Card */}
          <div
            id="qershain-excellence-card"
            className="relative rounded-3xl p-1.5 bg-gradient-to-br from-[#6D28D9] via-[#06B6D4] to-[#F59E0B]"
          >
            <div className="bg-gradient-to-br from-white via-[#FAF8FF] to-[#F0FDFA] rounded-[20px] p-6 sm:p-10 text-center space-y-5 border-2 border-[#FACC15]/70">
              <div className="flex items-center justify-center gap-3">
                <Star className="w-6 h-6 text-[#F59E0B] fill-[#FACC15]" />
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#0D9488] border-2 border-[#FACC15] flex items-center justify-center text-[#FEF08A] shadow-md">
                  <Award className="w-8 h-8" />
                </div>
                <Star className="w-6 h-6 text-[#F59E0B] fill-[#FACC15]" />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-extrabold text-[#0D9488]">
                  بطاقة التميز الرقمية · المعرفة كنز
                </p>
                <h2
                  id="excellence-card-title"
                  className="text-3xl sm:text-4xl font-black text-[#4C1D95] font-display-ar"
                >
                  شكر وتقدير على الإبداع اللغوي
                </h2>
              </div>

              <p className="text-[#1E1340] text-base sm:text-lg leading-relaxed max-w-xl mx-auto font-medium">
                بكل فخرٍ واعتزاز، نُقدّم هذه البطاقة التقديرية احتفاءً بالتميّز الرائع في تحديات
                مبادرة «قرشين» للغة العربية، سائلين الله دوام التألق وحبّ لغة الضاد.
              </p>

              {/* Golden Score Highlight */}
              <div className="bg-gradient-to-l from-[#FEF9C3] via-[#FFFBEB] to-[#FEF3C7] border-2 border-[#F59E0B]/60 rounded-2xl px-6 py-4 max-w-md mx-auto space-y-1">
                <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-black text-[#B45309] tabular-nums">
                  <Coins className="w-7 h-7 text-[#D97706] shrink-0" />
                  <span>
                    {roundSummary
                      ? `مجموع الجولة: ${displayCoins} قرشاً ذهبياً`
                      : `إجمالي الحصّالة: ${displayCoins} قرشاً ذهبياً`}
                  </span>
                </div>
                {roundSummary && (
                  <p className="text-sm font-bold text-[#0F766E] tabular-nums">
                    {roundSummary.challengeTitle} · {roundSummary.correctCount} إجابات صحيحة من{' '}
                    {roundSummary.totalQuestions}
                  </p>
                )}
              </div>

              <div className="pt-5 border-t border-[#E6DDF7] space-y-2">
                <p className="text-lg sm:text-xl font-extrabold text-[#4C1D95] font-display-ar">
                  {INITIATIVE_SIGNATURE}
                </p>
                <p className="text-xs font-semibold text-[#4C446B]">التاريخ: {formattedDate}</p>
              </div>
            </div>
          </div>

          {/* Download & Print Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloading}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6D28D9] text-white font-extrabold border-b-4 border-[#4C1D95] hover:bg-[#7C3AED] active:translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#FEF08A]" />
              <span>{downloading ? 'جارٍ تجهيز البطاقة...' : 'تحميل البطاقة كصورة'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#ECFEFF] text-[#0F766E] border border-[#99F6E4] font-extrabold hover:bg-[#CCFBF1] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة البطاقة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
