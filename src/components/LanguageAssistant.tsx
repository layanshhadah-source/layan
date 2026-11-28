import { useEffect, useRef, useState } from 'react';
import { BookOpen, Loader2, RefreshCw, Send, Trash2 } from 'lucide-react';
import type { ChatMessage } from '../types';

interface QuickPromptAction {
  label: string;
  starter: string;
  colorClass: string;
}

const QUICK_ACTIONS: QuickPromptAction[] = [
  {
    label: 'أعرب لي هذه الجملة',
    starter: 'أعرب لي هذه الجملة إعراباً كاملاً ومبسطاً: ',
    colorClass:
      'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE] hover:bg-[#EDE9FE] hover:border-[#7C3AED]',
  },
  {
    label: 'صحح لي هذا النص إملائياً',
    starter: 'صحح لي هذا النص إملائياً وبيّن سبب التصحيح: ',
    colorClass:
      'bg-[#ECFEFF] text-[#0F766E] border-[#99F6E4] hover:bg-[#CCFBF1] hover:border-[#0D9488]',
  },
  {
    label: 'اعطني فكرة لموضوع تعبير',
    starter: 'أعطني فكرة مميزة وعناصر ومقدمة جميلة لموضوع تعبير عن: ',
    colorClass:
      'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] hover:bg-[#FEF3C7] hover:border-[#F59E0B]',
  },
  {
    label: 'اشرح لي قاعدة لغوية',
    starter: 'اشرح لي هذه القاعدة اللغوية بأسلوب سهل ومبسط مع أمثلة واضحة: ',
    colorClass:
      'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE] hover:bg-[#E0E7FF] hover:border-[#4F46E5]',
  },
];

const READY_EXAMPLES = [
  'أعرب لي هذه الجملة: أشرقتِ الشمسُ على رياضِ العلمِ.',
  'صحح لي هذا النص إملائياً: سأشارك في المسابقة إنشاء الله لاكن الوقت قصير.',
  'اعطني فكرة لموضوع تعبير عن جمال اللغة العربية وأثرها في حياتنا.',
  'اشرح لي قاعدة كان وأخواتها بأسلوب سهل مع أمثلة.',
];

function FormattedArabicMessage({ text }: { text: string }) {
  const lines = text.split('\n');

  const renderInlineBold = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-extrabold text-[#4C1D95]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="space-y-2 text-[15px] sm:text-base leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ') || line.startsWith('## ')) {
          const clean = line.replace(/^#{2,3}\s+/, '');
          return (
            <h4 key={idx} className="font-display-ar text-lg font-extrabold text-[#4C1D95] pt-1">
              {renderInlineBold(clean)}
            </h4>
          );
        }

        if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pr-1">
              <span className="text-[#0D9488] font-black mt-0.5" aria-hidden="true">
                •
              </span>
              <p className="flex-1">{renderInlineBold(line.slice(2))}</p>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export function LanguageAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading]);

  const sendMessage = async (promptText: string) => {
    const cleaned = promptText.trim();
    if (!cleaned || loading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: cleaned,
      timestamp: Date.now(),
    };

    const historySnapshot = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleaned,
          history: historySnapshot,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'تعذّر الحصول على إجابة من رفيق الضاد حالياً.');
      }

      const assistantMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.';
      setErrorMsg(errText);
      setLastFailedPrompt(cleaned);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickButton = (action: QuickPromptAction) => {
    setInput(action.starter);
    window.setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        const len = action.starter.length;
        inputRef.current.setSelectionRange(len, len);
      }
    }, 20);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-extrabold text-[#0D9488]">
            المساعد اللغوي الذكي · رفيق المعلمة والطالبات في الحصة
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-[#4C1D95] font-display-ar">
            رفيق الضاد
          </h2>
          <p className="text-[#4C446B] text-base max-w-2xl">
            اسألي عن إعراب أي جملة، أو دقّقي نصاً إملائياً، أو اطلبي شرح قاعدة نحوية وأفكاراً لموضوع تعبير بأسلوب واضح ومبسّط.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setErrorMsg(null);
              setLastFailedPrompt(null);
            }}
            className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] text-sm font-extrabold transition-colors flex items-center gap-2 self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>محادثة جديدة</span>
          </button>
        )}
      </div>

      {/* Main Chat Container */}
      <div className="bg-white border border-[#E6DDF7] rounded-3xl card-3d flex flex-col min-h-[540px] max-h-[72vh] overflow-hidden">
        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="py-6 sm:py-10 max-w-2xl mx-auto text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#06B6D4] text-white flex items-center justify-center mx-auto shadow-md">
                <BookOpen className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-black text-[#4C1D95] font-display-ar">
                  أهلاً بكِ يا أستاذة روان وطالباتنا المبدعات
                </h3>
                <p className="text-[#4C446B] text-sm sm:text-base leading-relaxed">
                  اختاري أحد الأزرار الملونة السريعة بالأسفل أو جرّبي أحد هذه الأمثلة الجاهزة بضغطة واحدة:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-right">
                {READY_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => void sendMessage(example)}
                    className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#E6DDF7] hover:border-[#7C3AED] hover:bg-[#F5F3FF] text-sm font-bold text-[#1E1340] transition-colors text-right leading-relaxed"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-5 py-4 ${
                    msg.role === 'user'
                      ? 'bg-[#6D28D9] text-white'
                      : 'bg-[#FAF8FF] border border-[#E6DDF7] text-[#1E1340]'
                  }`}
                >
                  <p
                    className={`text-xs font-extrabold mb-1.5 ${
                      msg.role === 'user' ? 'text-[#FEF08A]' : 'text-[#0D9488]'
                    }`}
                  >
                    {msg.role === 'user' ? 'السؤال' : 'رفيق الضاد'}
                  </p>
                  {msg.role === 'user' ? (
                    <p className="text-[15px] sm:text-base leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </p>
                  ) : (
                    <FormattedArabicMessage text={msg.text} />
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-end">
              <div className="bg-[#F0FDFA] border border-[#99F6E4] rounded-2xl px-5 py-4 flex items-center gap-3 text-[#0F766E]">
                <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
                <span className="text-sm font-bold">رفيق الضاد يكتب الإجابة اللغوية...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[#991B1B]">
              <p className="text-sm font-bold">{errorMsg}</p>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastFailedPrompt)}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#DC2626] text-white text-xs font-extrabold hover:bg-[#B91C1C] transition-colors flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة المحاولة</span>
                </button>
              )}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Colorful Quick One-Tap Prompt Buttons + Input Area */}
        <div className="border-t border-[#EFEAFD] bg-[#FAF8FF] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => handleQuickButton(action)}
                className={`min-h-[42px] px-4 py-1.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${action.colorClass}`}
              >
                {action.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-end gap-3">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتبي جملتكِ للإعراب، أو النص للتدقيق الإملائي، أو سؤالكِ اللغوي هنا..."
              className="flex-1 px-4 py-3 rounded-2xl bg-white border-2 border-[#DDD6FE] text-[#1E1340] text-base resize-none focus:outline-none focus:ring-2 focus:ring-[#06B6D4] focus:border-[#06B6D4] leading-relaxed"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="إرسال السؤال"
              className="min-h-[56px] px-6 py-3 rounded-2xl bg-[#6D28D9] text-white font-extrabold border-b-4 border-[#4C1D95] hover:bg-[#7C3AED] active:translate-y-0.5 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4 text-[#FEF08A]" />
              <span>إرسال</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
