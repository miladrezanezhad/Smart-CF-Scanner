import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Globe, Activity, Cpu, Layers, HelpCircle, 
  Send, Check, BookOpen, Wifi, Menu, X, Terminal, AlertCircle, Sparkles, Sliders, RefreshCw, Key,
  Download, Smartphone
} from 'lucide-react';

import IPScanner from './components/IPScanner';
import ConfigInjector from './components/ConfigInjector';
import AndroidSetup from './components/AndroidSetup';
import FaqGuide from './components/FaqGuide';
import { CloudflareIP } from './types';

const INITIAL_CLEAN_IPS: CloudflareIP[] = [
  { ip: '104.16.14.35', operator: 'MCI', latency: 45, status: 'excellent', lastTested: 'پیش‌فرض' },
  { ip: '162.159.136.21', operator: 'Irancell', latency: 54, status: 'excellent', lastTested: 'پیش‌فرض' },
  { ip: '104.17.150.111', operator: 'Rightel', latency: 68, status: 'excellent', lastTested: 'پیش‌فرض' },
  { ip: '162.159.200.123', operator: 'ADSL', latency: 72, status: 'excellent', lastTested: 'پیش‌فرض' },
  { ip: '104.18.3.15', operator: 'MCI', latency: 62, status: 'good', lastTested: 'پیش‌فرض' },
  { ip: '104.19.243.104', operator: 'Irancell', latency: 85, status: 'good', lastTested: 'پیش‌فرض' },
  { ip: '172.67.210.156', operator: 'Rightel', latency: 98, status: 'good', lastTested: 'پیش‌فرض' },
  { ip: '162.159.140.4', operator: 'ADSL', latency: 110, status: 'good', lastTested: 'پیش‌فرض' }
];

export default function App() {
  const [selectedIp, setSelectedIp] = useState('104.16.14.35');
  const [ips, setIps] = useState<CloudflareIP[]>(INITIAL_CLEAN_IPS);
  const [activeTab, setActiveTab] = useState<'injector' | 'scanner' | 'guide' | 'support'>('injector');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // PWA Deferred Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      alert('برای نصب این برنامه روی اندروید: \n\n۱. در مرورگر کروم گوشی خود، روی سه نقطه بالا سمت راست کلیک کنید.\n۲. گزینه «Add to Home screen» یا «نصب برنامه» کوئری را انتخاب کنید.\n\nبه همین راحتی برنامه با آکون اختصاصی و بدون فیلتر روی گوشی شما نصب خواهد شد!');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User installation outcome: ${outcome}`);
    setDeferredPrompt(null);
  };

  // AI Troubleshooter states
  const [userProblem, setUserProblem] = useState('');
  const [aiOperator, setAiOperator] = useState('All');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Advanced Custom AI Engine configuration (persisted via localStorage)
  const [apiProvider, setApiProvider] = useState<'gemini' | 'openai'>(() => {
    return (localStorage.getItem('ai_provider') as 'gemini' | 'openai') || 'gemini';
  });
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('ai_api_key') || '';
  });
  const [apiModel, setApiModel] = useState(() => {
    return localStorage.getItem('ai_model') || '';
  });

  const handleSelectIp = (ip: string) => {
    setSelectedIp(ip);
  };

  const handlePresetQuestion = (q: string, op: string) => {
    setUserProblem(q);
    setAiOperator(op);
  };

  const handleAiTroubleshoot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProblem.trim()) return;

    setIsAiLoading(true);
    setAiResponse(null);
    setAiError(null);

    // Save configuration persistently
    localStorage.setItem('ai_provider', apiProvider);
    localStorage.setItem('ai_api_key', apiKey);
    localStorage.setItem('ai_model', apiModel);

    try {
      const response = await fetch('/api/troubleshoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProblem,
          operator: aiOperator,
          currentIp: selectedIp,
          apiProvider,
          apiKey,
          apiModel,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setAiResponse(data.solution);
      } else {
        setAiError(data.error || 'خطایی در ارتباط با دستیار فنی هوشمند رخ داد.');
      }
    } catch (err) {
      setAiError('عدم دسترسی به سرور پردازش ابری. لطفاً اتصال اینترنت خود را بررسی نمایید.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 flex flex-col font-sans border-[12px] border-neutral-900" dir="rtl">
      
      {/* Top Banner Alert Strip */}
      <div className="bg-neutral-950 border-b border-neutral-805 py-3.5 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-right">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-orange-500 rounded-none animate-pulse shrink-0" />
            <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-orange-500">پایش لایو کلاینت:</span>
            <span className="text-xs text-neutral-400">بخش اسکن فعال است. شما می‌توانید آی‌پی‌های طلایی اسکن شده را مستقیماً به کانفیگ‌ها تزریق کنید.</span>
          </div>
          <div className="text-[10px] text-neutral-500 font-mono tracking-widest uppercase">
            SMART ROUTING TECHNOLOGY • ONLINE SECURE
          </div>
        </div>
      </div>

      {/* Primary Navigation Header */}
      <header className="border-b border-neutral-800 bg-neutral-950/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-500 rounded-none flex items-center justify-center transform rotate-45 select-none shrink-0 shadow-lg shadow-orange-500/10">
              <div className="w-4 h-4 bg-neutral-950 transform rotate-45"></div>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                برنامه اسکنر هوشمند آی‌پی کلودفلر
                <span className="bg-neutral-900 text-orange-500 text-[10px] font-mono font-bold px-1.5 py-0.5 border border-neutral-850 rounded-none tracking-wider font-sans">SMART V2</span>
              </h1>
              <p className="text-[10px] text-neutral-500 font-mono tracking-widest uppercase">Smart Cloudflare IP Scanner & Config Optimizer</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {[
              { id: 'injector', label: 'تزریق به کانفیگ', icon: Layers },
              { id: 'scanner', label: 'پایشگر و اسکنر آی‌پی', icon: Wifi },
              { id: 'guide', label: 'راهنمای کلاینت‌ها', icon: BookOpen },
              { id: 'support', label: 'پشتیبان هوشمند هوش مصنوعی', icon: Sparkles },
            ].map(tab => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`nav-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-none text-xs font-semibold tracking-wide transition-all cursor-pointer border ${
                    activeTab === tab.id 
                      ? 'bg-neutral-900 text-orange-500 border-neutral-800' 
                      : 'text-neutral-400 hover:text-white border-transparent hover:bg-neutral-900/50'
                  }`}
                >
                  <IconComp className="w-4 h-4 text-orange-500/80" />
                  {tab.label}
                </button>
              )
            })}
          </nav>

          {/* Mobile Navigation Toggle */}
          <div className="md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-400 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div id="mobile-drawer" className="md:hidden bg-neutral-950 border-b border-neutral-800 px-4 py-4 space-y-2">
          {[
            { id: 'injector', label: 'تزریق به کانفیگ', icon: Layers },
            { id: 'scanner', label: 'پایشگر و اسکنر آی‌پی', icon: Wifi },
            { id: 'guide', label: 'راهنمای کلاینت‌ها', icon: BookOpen },
            { id: 'support', label: 'پشتیبان هوشمند هوش مصنوعی', icon: Sparkles },
          ].map(tab => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                id={`mobile-nav-btn-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-4 py-3 rounded-none text-xs font-semibold text-right cursor-pointer border ${
                  activeTab === tab.id
                    ? 'bg-neutral-900 text-orange-500 border-neutral-800'
                    : 'text-neutral-400 hover:bg-neutral-900/40 border-transparent'
                }`}
              >
                <IconComp className="w-4 h-4 text-orange-500/80" />
                {tab.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Workspace Pages Section */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8 md:py-12">

        {/* PWA Android/iOS Installer Banner Card */}
        <div id="pwa-install-banner" className="mb-8 p-6 bg-linear-to-r from-orange-500/10 via-neutral-900 to-neutral-900 border border-orange-500/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl transform translate-x-8 -translate-y-8 pointer-events-none"></div>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-neutral-950 border border-neutral-800 rounded-none flex items-center justify-center shrink-0">
                <Smartphone className="text-orange-500 w-6 h-6 animate-pulse" />
              </div>
              <div className="text-right">
                <h4 className="text-sm font-bold text-white flex items-center gap-2 font-sans">
                  نسخه کلاینت اندروید و آیفون (نصب خودکار وب‌اپلیکیشن PWA)
                  <span className="bg-orange-500 text-neutral-950 text-[9px] font-black px-1.5 py-0.5 rounded-none">پیشنهادی</span>
                </h4>
                <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed font-sans max-w-3xl">
                  بدون نیاز به نصب فیزیکی سنگین یا سیستم‌های شبیه‌ساز؛ با افزودن مستقیم وب‌اپلیکیشن «اسکنر رادار کلودفلر» به صفحه اصلی گوشی، آن را همانند یک برنامه اندرویدی بومی، روان و فول‌اسکرین در اختیار داشته باشید.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full lg:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-neutral-950 text-xs font-black rounded-none shadow-lg shadow-orange-500/15 flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all font-sans"
              >
                <Download className="w-4 h-4" />
                افزودن مستقیم به صفحه گوشی
              </button>
            </div>

          </div>
        </div>
        
        {/* VIEW 1: UNIFIED CONFIG INJECTOR */}
        {activeTab === 'injector' && (
          <div id="view-injector" className="space-y-6">
            <ConfigInjector ips={ips} selectedIp={selectedIp} />
            
            {/* Short usage card */}
            <div className="bg-neutral-900/40 border border-neutral-800 rounded-none p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                <Terminal className="text-orange-500 w-4 h-4" />
                آموزش ۳ گام تزریق آی‌پی طلایی به کانفیگ کلاینت
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans text-neutral-400 leading-relaxed text-right">
                <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-none">
                  <span className="text-orange-500 font-mono tracking-wider font-bold block mb-1">گام اول: کپی کانفیگ فیلتر شده</span>
                  لینک کانفیگ اصلی VLESS یا Trojan خود را از پنل‌های شخصی یا وب‌سایت‌ها کپی کرده و در فیلد فوق قرار دهید.
                </div>
                <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-none">
                  <span className="text-orange-500 font-mono tracking-wider font-bold block mb-1">گام دوم: گزینش آی‌پی‌های سبز</span>
                  به چند عدد از آی‌پی‌هایی که در تب اسکنر پینگ بسیار خوبی ثبت کرده‌اند، تیک بزنید تا آماده همگام‌سازی شوند.
                </div>
                <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-none">
                  <span className="text-orange-500 font-mono tracking-wider font-bold block mb-1">گام سوم: کپی خروجی ضدفیلتر</span>
                  دکمه استخراج را کلیک کنید. کلاینت نکو باکس یا v2rayNG را باز کرده و گزینه‌ی ایمپورت از کلیپبورد را بزنید.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: SMART IP SCANNER AND CIDRS WORKSPACE */}
        {activeTab === 'scanner' && (
          <div id="view-scanner" className="space-y-6">
            <IPScanner ips={ips} setIps={setIps} onSelectIp={handleSelectIp} selectedIp={selectedIp} />
          </div>
        )}

        {/* VIEW 3: USER DOCUMENTS AND ACCORDION FAQS */}
        {activeTab === 'guide' && (
          <div id="view-guide" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-12 xl:col-span-8">
              <AndroidSetup />
            </div>
            
            <div className="lg:col-span-12 xl:col-span-4">
              <FaqGuide />
            </div>
          </div>
        )}

        {/* VIEW 4: INTELLIGENT AI TROUBLESHOOTING BACKEND */}
        {activeTab === 'support' && (
          <div id="view-support" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* AI Control Configuration Card */}
            <div className="lg:col-span-12 xl:col-span-5 bg-neutral-900 border border-neutral-800 rounded-none p-6 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="p-1 px-2.5 rounded-none bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-mono font-bold flex items-center gap-1.5 uppercase tracking-wider">
                    <Sparkles className="w-3" /> Powered by Gemini & OpenAI
                  </span>
                </div>
                
                <h3 className="text-base font-bold text-white mb-2 font-sans">دستیار فنی دور زدن و عیب‌یابی اتصال</h3>
                <p className="text-neutral-400 text-xs leading-relaxed mb-6">
                  در اتصال خود به کلودفلر مشکلی دارید؟ نوع خطا را وارد کنید تا هوش مصنوعی بلافاصله کدها را آنالیز کند.
                </p>

                {/* Optional Custom Keys */}
                <div className="bg-neutral-950 border border-neutral-850 p-4 rounded-none mb-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
                    <h4 className="text-xs font-bold text-neutral-300 flex items-center gap-1.5 font-mono uppercase">
                      <Sliders className="w-3.5 h-3.5 text-orange-500" />
                      تنظیمات اختصاصی اتصال به هوش مصنوعی
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 bg-neutral-900 p-0.5 border border-neutral-850 rounded-none">
                    <button
                      type="button"
                      onClick={() => {
                        setApiProvider('gemini');
                        if (!apiModel || apiModel.startsWith('gpt')) setApiModel('gemini-2.5-flash');
                      }}
                      className={`py-1.5 text-[10px] font-bold rounded-none cursor-pointer transition-all ${
                        apiProvider === 'gemini' ? 'bg-orange-500 text-neutral-950 font-bold' : 'text-neutral-500'
                      }`}
                    >
                      گوگل جمینای (Gemini)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setApiProvider('openai');
                        if (!apiModel || apiModel.startsWith('gemini')) setApiModel('gpt-4o-mini');
                      }}
                      className={`py-1.5 text-[10px] font-bold rounded-none cursor-pointer transition-all ${
                        apiProvider === 'openai' ? 'bg-orange-500 text-neutral-950 font-bold' : 'text-neutral-500'
                      }`}
                    >
                      اوپن ای‌آی (OpenAI)
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-neutral-400 block">کلید امنیتی (API Key):</label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder={apiProvider === 'gemini' ? 'مثال: AIzaSy...' : 'مثال: sk-proj-...'}
                      className="w-full font-mono text-left text-xs px-3 py-2 border border-neutral-850 bg-neutral-900 text-white rounded-none focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>

                <span className="text-xs text-neutral-500 mb-2 block font-semibold">نمونه مشکلات آماده تحلیل:</span>
                <div id="preset-issues-ai" className="flex flex-wrap gap-2 mb-6">
                  {[
                    { q: 'چگونه فرگمنت را بر روی اندورید تنظیم کنم؟', label: 'تنظیم Fragment 🛠️', op: 'All' },
                    { q: 'پروتکل VLESS با پورت ۴۴۳ همراه اول متصل نمیشود.', label: 'مشکل عدم اتصال ۴۴۳ 📱', op: 'MCI' },
                    { q: 'ارور خطای نامشخص لایه امنیتی TLS Handshake Timeout دارم.', label: 'ارور TLS Timeout ⚠️', op: 'All' },
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePresetQuestion(preset.q, preset.op)}
                      className="text-[11px] px-3 py-1.5 rounded-none border border-neutral-800 bg-neutral-950 text-neutral-350 hover:text-white hover:border-orange-500/30 transition-colors text-right cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAiTroubleshoot} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-400 block mb-1.5">اپراتور اینترنت شما:</label>
                    <select
                      value={aiOperator}
                      onChange={(e) => setAiOperator(e.target.value)}
                      className="w-full bg-neutral-955 border border-neutral-800 text-sm text-neutral-300 px-3 py-2 rounded-none focus:outline-none focus:border-orange-500 cursor-pointer text-right"
                    >
                      <option value="All">کلیه اپراتورها</option>
                      <option value="MCI">همراه اول (MCI)</option>
                      <option value="Irancell">ایرانسل (MTN)</option>
                      <option value="Rightel">رایتل (RTL)</option>
                      <option value="ADSL">اینترنت ثابت ADSL</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-400 block mb-1.5 font-sans">شرح مشکل اتصال تانل کلودفلر:</label>
                    <textarea
                      rows={4}
                      value={userProblem}
                      onChange={(e) => setUserProblem(e.target.value)}
                      placeholder="پیغام خطا یا شرح مشکل خود را به فارسی بنویسید..."
                      className="w-full bg-neutral-955 text-sm border border-neutral-850 text-neutral-200 p-3.5 rounded-none focus:outline-none focus:border-orange-500 leading-relaxed font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isAiLoading || !userProblem.trim()}
                    className="w-full py-3 px-4 bg-orange-500 hover:bg-orange-600 text-neutral-950 rounded-none text-xs font-bold transition-all shadow-lg shadow-orange-500/10 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isAiLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> در حال دریافت پاسخ از هوش مصنوعی...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" /> عیب‌یابی هوشمند آنی
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* AI Response Card details */}
            <div className="lg:col-span-12 xl:col-span-7 bg-neutral-900 border border-neutral-800 rounded-none p-6 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 mb-4 border-b border-neutral-800 pb-2">پاسخ فنی دیباگر ابری</h3>
                
                {!aiResponse && !aiError && !isAiLoading && (
                  <div className="h-96 flex flex-col items-center justify-center text-center p-8 border border-dashed border-neutral-800 rounded-none bg-neutral-950/20">
                    <Sparkles className="w-8 h-8 text-neutral-700 mb-3 animate-pulse" />
                    <h4 className="text-sm font-bold text-neutral-400">آماده تحلیل پاتولوژی اتصال کلاینت</h4>
                  </div>
                )}

                {isAiLoading && (
                  <div className="h-96 flex flex-col items-center justify-center text-center p-8 bg-neutral-950/20 border border-neutral-800 rounded-none">
                    <div className="w-10 h-10 rounded-full border-t-2 border-b-2 border-orange-500 animate-spin mb-4" />
                    <span className="text-xs text-neutral-500 font-mono tracking-widest uppercase">GENERATING COMPLIANCE SCHEMES...</span>
                  </div>
                )}

                {aiError && (
                  <div className="p-4 rounded-none bg-red-950/20 border border-red-900/30 text-red-300 text-xs">
                    {aiError}
                  </div>
                )}

                {aiResponse && (
                  <div className="space-y-4 animate-fade-in text-right">
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 flex gap-2">
                      <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span className="text-xs font-bold text-emerald-400">مراحل توصیه‌شده جهت رفع اختلال شبکه:</span>
                    </div>

                    <div className="p-6 bg-neutral-950 border border-neutral-805 rounded-none h-[400px] overflow-y-auto leading-relaxed text-neutral-300 text-sm whitespace-pre-line font-sans scrollbar-thin">
                      {aiResponse}
                    </div>
                  </div>
                )}
              </div>

              {aiResponse && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => {
                      if (aiResponse) {
                        navigator.clipboard.writeText(aiResponse);
                        alert('راهکار هوش مصنوعی مقتدر کپی شد.');
                      }
                    }}
                    className="px-4 py-2 bg-neutral-850 hover:bg-neutral-800 text-white border border-neutral-805 rounded-none text-xs font-bold cursor-pointer"
                  >
                    کپی راهکار در کلیپ‌بورد
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* Humble Footer */}
      <footer className="border-t border-neutral-800 bg-neutral-955 py-8 text-center mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 font-medium">
          <div>
            تسهیل دسترسی هموطنان عزیز به اینترنت بدون فیلتر ابری
          </div>
          <div>
            © ۲۰۲۶ ابزار اسکنر هوشمند آی‌پی کلودفلر و تزریق‌کننده پروکسی تانل
          </div>
        </div>
      </footer>

    </div>
  );
}
