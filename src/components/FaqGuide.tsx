import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { FaqItem } from '../types';

const FAQ_DATA: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'general',
    question: 'آی‌پی تمیز کلودفلر (CF Clean IP) چیست؟',
    answer: 'کلودفلر هزاران آدرس آی‌پی در دنیا دارد. سیستم فیلترینگ ایران، سرورها و رنج آی‌پی‌های عمومی کلودفلر را مسدود می‌کند. با اسکن کردن، آی‌پی‌هایی که هم‌اکنون توسط اپراتورها مسدود نشده و ترافیک از آن‌ها عبور می‌کند را پیدا کرده و با نام «آی‌پی تمیز» در کلاینت خودمان وارد می‌کنیم تا فیلترینگ متوجه عبور ترافیک ما نشود.',
  },
  {
    id: 'faq-2',
    category: 'worker',
    question: 'چرا باید از سرویس Cloudflare Workers استفاده کنیم؟',
    answer: 'سرویس ورکر، سرور بک‌اند ابری بدون سرور (Serverless) کلودفلر است که اجرای اسکریپت‌های توزیع‌شده با پاسخ‌دهی بسیار سریع را برای ما فراهم می‌کند. با میزبانی هدر VLESS روی ورودی ورکرها، بسته‌های وی‌پی‌ان بر بستر شبکه رسمی و قانونی توریع محتوای کلودفلر (CDN) بدون جلب توجه فایروال انتقال می‌یابند.',
  },
  {
    id: 'faq-3',
    category: 'troubleshoot',
    question: 'اتصال من بعد از چند ساعت قطع یا بسیار کند می‌شود، راه‌حل چیست؟',
    answer: 'سیستم فیلترینگ دوره‌ای آی‌پی‌های تمیز کلودفلر را مسدود یا دچار افت ترافیک عمیق می‌کند. راه‌حل آن بسیار ساده است: نیازی به ویرایش کدهای ورکر نیست؛ کافیست آی‌پی تمیز جدیدی از بخش «اسکنر آی‌پی‌های تمیز» دریافت کنید و در بخش آدرس (Address) کانفیگ خود در آندروید جایگزین کنید تا اتصال فوراً بازیابی شود.',
  },
  {
    id: 'faq-4',
    category: 'android',
    question: 'سهمیه رایگان روزانه ورکر روزانه چقدر است و آیا برای من کافیست؟',
    answer: 'کلودفلر روزانه ۱۰۰,۰۰۰ درخواست (Requests) کامپیوتر ابری رایگان به حساب شما هدیه می‌دهد. این سهمیه برای استفاده حداکثر ۵ الی ۱۰ دستگاه به طور مداوم در روز کاملاً کافی است و نیازی به ارتقا به پنل‌های پولی و دلاری ندارید.',
  },
  {
    id: 'faq-5',
    category: 'troubleshoot',
    question: 'ارور TLS Handshake Connection Timeout در گوشی اندروید به چه معناست؟',
    answer: 'این خطا نشان می‌دهد که پکت اولیه دست‌دهی امن بین گوشی شما و کلودفلر در گلوگاه اینترنت با اختلال مواجه شده یا آی‌پی تمیزی که انتخاب کرده‌اید برای اپراتور شما مسدود است. با سوئیچ کانفیگ به آی‌پی دیگر این وضعیت برطرف می‌گردد.',
  },
];

export default function FaqGuide() {
  const [activeCategory, setActiveCategory] = useState<'all' | 'general' | 'worker' | 'android' | 'troubleshoot'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const filteredFaqs = activeCategory === 'all'
    ? FAQ_DATA
    : FAQ_DATA.filter(item => item.category === activeCategory);

  return (
    <div id="faq-guide-container" className="bg-neutral-900 border border-neutral-800 rounded-none p-6 shadow-xl">
      <div className="flex items-center gap-2.5 mb-6">
        <HelpCircle className="w-5 h-5 text-orange-500 animate-pulse" />
        <div>
          <h2 id="faq-title" className="text-sm font-mono uppercase tracking-widest text-neutral-400">پرسش‌های متداول و راهنمای رفع اشکال</h2>
          <p className="text-neutral-500 text-xs mt-1 font-sans">پاسخ به سوالات کلیدی شما درباره کارکرد تانل کلودفلر و حل تضمینی اختلالات کلاینت اندرویدی.</p>
        </div>
      </div>

      {/* Category filters */}
      <div id="faq-categories" className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'all', label: 'همه سوالات' },
          { id: 'general', label: 'مفاهیم پایه' },
          { id: 'worker', label: 'کلودفلر ورکرز' },
          { id: 'android', label: 'کلاینت‌های اندروید' },
          { id: 'troubleshoot', label: 'حل مشکلات فنی ⚙️' },
        ].map(cat => (
          <button
            key={cat.id}
            id={`faq-cat-btn-${cat.id}`}
            onClick={() => setActiveCategory(cat.id as any)}
            className={`px-4 py-2 rounded-none text-xs font-semibold cursor-pointer border transition-colors ${
              activeCategory === cat.id
                ? 'bg-neutral-950 border-orange-500 text-orange-500 font-bold'
                : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-white hover:border-neutral-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accordion Questions List */}
      <div id="faq-accordion" className="space-y-3.5">
        {filteredFaqs.map(faq => {
          const isExpanded = expandedId === faq.id;
          return (
            <div
              key={faq.id}
              id={`faq-item-${faq.id}`}
              className="border border-neutral-800 bg-neutral-950 rounded-none overflow-hidden transition-all duration-300"
            >
              <button
                id={`faq-trigger-${faq.id}`}
                onClick={() => toggleExpand(faq.id)}
                className="w-full flex items-center justify-between p-4 text-right hover:bg-[#1a1a1a] transition-colors focus:outline-none cursor-pointer"
              >
                <span className="text-sm font-bold text-neutral-300 font-sans">{faq.question}</span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-orange-500 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-neutral-500 flex-shrink-0" />
                )}
              </button>

              <div
                className={`transition-all duration-300 ease-in-out ${
                  isExpanded ? 'max-h-72 border-t border-neutral-800 p-4 bg-neutral-900/40 font-sans' : 'max-h-0 overflow-hidden'
                }`}
              >
                <p className="text-xs md:text-sm text-neutral-400 leading-relaxed font-normal">
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Safety Alert callout for Iran user filtering context */}
      <div id="safety-warning-box" className="mt-6 p-4 bg-neutral-950 border border-neutral-800 rounded-none flex gap-3 leading-relaxed font-sans">
        <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5 animate-pulse" />
        <div className="text-xs text-neutral-400 leading-relaxed">
          <strong className="text-orange-500 font-bold block mb-1">توصیه امنیتی مهم:</strong>
          همواره پیشنهاد می‌شود به جای دامنه‌های عمومی کلودفلر (<code className="font-mono bg-neutral-900 border border-neutral-850 px-1 py-0.5 text-orange-400">workers.dev</code>)، یک دامنه شخصی رایگان یا ارزان تهیه کرده و آن را به پنل کلودفلر متصل کنید. در این صورت، پایداری تانل ابری شما تا مدت‌های طولانی حفظ خواهد شد.
        </div>
      </div>
    </div>
  );
}
