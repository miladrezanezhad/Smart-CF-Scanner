import React, { useState } from 'react';
import { Smartphone, Download, CheckSquare, Info, ShieldCheck, Settings, ExternalLink } from 'lucide-react';

export default function AndroidSetup() {
  const [activeClient, setActiveClient] = useState<'v2ray' | 'neko' | 'sing' | 'appflow'>('v2ray');

  return (
    <div id="android-setup-container" className="bg-neutral-900 border border-neutral-800 rounded-none p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <Smartphone className="w-5 h-5 text-orange-500 animate-pulse" />
        <div>
          <h2 id="setup-title" className="text-sm font-mono uppercase tracking-widest text-neutral-400">راهنمای راه‌اندازی و ساخت کلاینت اندروید</h2>
          <p className="text-neutral-500 text-xs mt-1 font-sans">آموزش گام به گام وارد کردن کانفیگ کلودفلر یا ایجاد برنامه اندروید اختصاصی.</p>
        </div>
      </div>

      {/* Select client app tabs */}
      <div id="client-tabs" className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <button
          id="btn-client-v2ray"
          onClick={() => setActiveClient('v2ray')}
          className={`py-3 px-4 rounded-none border text-center transition-all cursor-pointer ${
            activeClient === 'v2ray'
              ? 'bg-neutral-950 border-orange-500 text-white font-mono font-bold'
              : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-white hover:border-neutral-800'
          }`}
        >
          <div className="text-xs font-bold font-mono">v2rayNG</div>
          <div className="text-[10px] text-neutral-500 mt-0.5">محبوب‌ترین و ساده‌ترین</div>
        </button>

        <button
          id="btn-client-neko"
          onClick={() => setActiveClient('neko')}
          className={`py-3 px-4 rounded-none border text-center transition-all cursor-pointer ${
            activeClient === 'neko'
              ? 'bg-neutral-950 border-orange-500 text-white font-mono font-bold'
              : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-white hover:border-neutral-800'
          }`}
        >
          <div className="text-xs font-bold font-mono">Nekobox</div>
          <div className="text-[10px] text-neutral-500 mt-0.5">کارایی و سرعت بالا</div>
        </button>

        <button
          id="btn-client-sing"
          onClick={() => setActiveClient('sing')}
          className={`py-3 px-4 rounded-none border text-center transition-all cursor-pointer ${
            activeClient === 'sing'
              ? 'bg-neutral-950 border-orange-500 text-white font-mono font-bold'
              : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-white hover:border-neutral-800'
          }`}
        >
          <div className="text-xs font-bold font-mono">Sing-Box</div>
          <div className="text-[10px] text-neutral-500 mt-0.5">سبک و پایداری عالی</div>
        </button>

        <button
          id="btn-client-appflow"
          onClick={() => setActiveClient('appflow')}
          className={`py-3 px-4 rounded-none border text-center transition-all cursor-pointer ${
            activeClient === 'appflow'
              ? 'bg-neutral-950 border-orange-500 text-white font-mono font-bold'
              : 'bg-neutral-950 border-neutral-850 text-neutral-300 hover:text-white hover:border-neutral-800'
          }`}
        >
          <div className="text-xs font-bold font-mono">Ionic Appflow 📱</div>
          <div className="text-[10px] text-neutral-500 mt-0.5">ساخت آنلاین APK اختصاصی</div>
        </button>
      </div>

      {/* Guide details per client */}
      <div id="guide-content" className="bg-neutral-950 p-6 rounded-none border border-neutral-800 space-y-6">
        {activeClient === 'v2ray' && (
          <div id="v2ray-guide" className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-sm font-bold text-orange-500 font-mono uppercase tracking-widest">راهنمای پیکربندی v2rayNG</h3>
              <a 
                href="https://github.com/2dust/v2rayNG/releases" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-neutral-500 hover:text-orange-500 flex items-center gap-1 font-mono uppercase tracking-wider text-[10px] font-bold"
              >
                DOWNLOAD DIRECTLY FROM GITHUB <ExternalLink className="w-3" />
              </a>
            </div>

            <div className="space-y-4 text-xs md:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">1</span>
                <div>
                  <strong>دانلود و نصب:</strong> برنامه <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-1 py-0.5 rounded-none font-mono">v2rayNG</code> را به آخرین پیکربندی به‌روزرسانی کرده و بر روی گوشی خود راه‌اندازی کنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">2</span>
                <div>
                  <strong>کپی یا اسکن کانفیگ:</strong> لینک تولید شده با رنگ نارنجی در بخش قبل یا تصویر بارکد QR بالا را آماده کنید. در برنامه، روی علامت <kbd className="bg-neutral-900 border border-neutral-800 px-1 py-0.5 rounded-none text-white font-mono text-[10px]">+</kbd> ضربه بزنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">3</span>
                <div>
                  <strong>اضافه کردن کانفیگ:</strong> گزینه <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-1 py-0.5 rounded-none font-mono">Import config from clipboard</code> را انتخاب کنید. همچنین با <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-1 py-0.5 rounded-none font-mono">Scan QR Code</code> می‌توانید از دوربین گوشی استفاده کنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">4</span>
                <div>
                  <strong>بهینه‌سازی فنی فایروال (مخصوص ایران):</strong> روی کانفیگ وارد شده بزنید، دکمه مداد ✏️ را در بالا فشار دهید. به پایین اسکرول کنید و این فیلدها را بررسی نمایید:
                  <ul className="list-disc list-inside mr-4 mt-2 space-y-1 text-neutral-400 text-xs text-right">
                    <li>فیلد <code className="text-orange-500 bg-neutral-900 px-1 rounded-none font-mono">SNI</code> باید دقیقاً معادل آدرس ساب دامین ورکر کلودفلر شما باشد.</li>
                    <li>فیلد <code className="text-orange-500 bg-neutral-900 px-1 rounded-none font-mono">Request Host</code> نیز باید با همان آدرس ورکر تکمیل شده باشد.</li>
                    <li>آدرس اتصال اصلی کلاینت به IP تمیز که اسکن کردید هدایت می‌شود.</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">5</span>
                <div>
                  <strong>اتصال و تست پینگ:</strong> روی نماد دایره بزرگ زنگوله در پایین سمت راست بزنید تا به حالت متصل تغییر یابد. با زدن تک کلیک بر روی نوشته متصل شد، نرخ پینگ واقعی را دیسپلی می‌کنید.
                </div>
              </div>
            </div>
          </div>
        )}

        {activeClient === 'neko' && (
          <div id="neko-guide" className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-sm font-bold text-orange-500 font-mono uppercase tracking-widest">راهنمای پیکربندی Nekobox</h3>
              <a 
                href="https://github.com/MatsuriDayo/Matsuri/releases" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-neutral-500 hover:text-orange-500 flex items-center gap-1 font-mono uppercase tracking-wider text-[10px] font-bold"
              >
                DOWNLOAD DIRECTLY FROM GITHUB <ExternalLink className="w-3" />
              </a>
            </div>

            <div className="space-y-4 text-xs md:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">1</span>
                <div>
                  <strong>کلاینت هوشمند Nekobox:</strong> این کلاینت قدرتمند و فوق‌العاده پایدار مبتنی بر هسته روتینگ Sing-box طراحی شده و یکی از بهترین گزینه‌ها برای همراه اول و ایرانسل به حساب می‌آید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">2</span>
                <div>
                  <strong>کپی از حافظه (Clipboard):</strong> در منوی بالایی، روی علامت برگه یا مثبت بزنید و دکمه <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-1 py-0.5 rounded-none font-mono">Import from clipboard</code> را انتخاب کنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">3</span>
                <div>
                  <strong>پیکربندی هوشمند DNS برای جلوگیری از نشتی (Leak):</strong> به تنظیمات Nekobox مراجعه کنید و گزینه‌های <code className="text-orange-500 bg-neutral-900 px-1 rounded-none font-mono">Mixed Port</code> و همچنین <code className="text-orange-500 bg-neutral-900 px-1 rounded-none font-mono">Direct DNS</code> را بررسی کرده تا به درستی روی DNS های امن نظیر Google یا Cloudflare تنظیم باشند.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">4</span>
                <div>
                  <strong>تکنولوژی Fragment (گام کلیدی عبور از DPI):</strong> نرم‌افزار نکو باکس به طور بومی از پکت فرگمنتیشن پشتیبانی می‌کند. فعال‌سازی این قابلیت، بسته‌های داده را به قطعات ریز تقسیم نموده و سیستم‌های بازرسی عمیق فایروال را ناکارآمد می‌سازد.
                </div>
              </div>
            </div>
          </div>
        )}

        {activeClient === 'sing' && (
          <div id="sing-guide" className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-sm font-bold text-orange-500 font-mono uppercase tracking-widest">راهنمای پیکربندی Sing-Box</h3>
              <a 
                href="https://github.com/SagerNet/sing-box/releases" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-neutral-500 hover:text-orange-500 flex items-center gap-1 font-mono uppercase tracking-wider text-[10px] font-bold"
              >
                DOWNLOAD DIRECTLY FROM GITHUB <ExternalLink className="w-3" />
              </a>
            </div>

            <div className="space-y-4 text-xs md:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">1</span>
                <div>
                  <strong>کلاینت روت هسته اصلی (Core):</strong> برنامه کلاینت رسمی <code className="text-orange-500 bg-neutral-900 px-1.5 py-0.5 rounded-none font-mono">Sing-Box</code> سبک‌ترین ابزار ممکن با کمترین حد مصرف شارژ باتری و رم است. ابتدا وارد تب <code className="text-orange-500 bg-neutral-900 px-1.5 py-0.5 rounded-none font-mono">Profiles</code> شوید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">2</span>
                <div>
                  <strong>به وجود آوردن پروفایل کانفیگ:</strong> دکمه <code className="text-orange-500 bg-neutral-900 px-1.5 py-0.5 rounded-none font-mono">Create Profile</code> را لمس نمایید و حالت ورودی را بر روی <code className="text-orange-500 bg-neutral-900 px-1.5 py-0.5 rounded-none font-mono">Import</code> یا <code className="text-orange-500 bg-neutral-900 px-1.5 py-0.5 rounded-none font-mono">Clipboard</code> بگذارید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">3</span>
                <div>
                  <strong>افزایش ضریب پایداری:</strong> این کلاینت رسمی کدهای سبک وب‌سوکت را به گونه‌ای پردازش می‌کند که در فواصل طولانی و نوسان‌های رادیویی با ورکر کلودفلر اتصال شما کاملاً مستمر و برقرار باقی می‌ماند.
                </div>
              </div>
            </div>
          </div>
        )}

        {activeClient === 'appflow' && (
          <div id="appflow-guide" className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-sm font-bold text-orange-500 font-mono uppercase tracking-widest">راهنمای ساخت آنلاین برنامه اندروید در Ionic Appflow</h3>
              <a 
                href="https://dashboard.ionicframework.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-orange-500 hover:text-white flex items-center gap-1 font-mono uppercase tracking-wider text-[10px] font-bold"
              >
                OPEN IONIC DASHBOARD <ExternalLink className="w-3" />
              </a>
            </div>

            <div className="space-y-4 text-xs md:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="p-4 bg-orange-500/10 border border-orange-500/20 text-orange-300 text-xs text-right space-y-3">
                <p className="text-orange-400 font-bold text-sm">
                  ⚠️ حل قطعی مشکل فایل اجرایی گریدل (Invalid or corrupt jarfile ... gradle-wrapper.jar):
                </p>
                <p>
                  این خطا معمولاً به این دلیل اتفاق می‌افتد که گیت‌هاب یا سیستم گیت محلی شما بدون داشتن فایل راهنما، فایل‌های دودوییِ درون پوشه‌های پلتفرم اندروید (مانند <code className="font-mono text-orange-400">gradle-wrapper.jar</code>) را هنگام آپلود دستکاری کرده و ساختار باینری آن را خراب (Corrupt) می‌کند.
                </p>
                <p>
                  <strong>ما چه کار کردیم؟</strong> ما فایل استاندارد و فوق‌العاده حیاتی <code className="font-mono text-orange-400">.gitattributes</code> را در ریشه پروژه شما ایجاد کردیم تا گیت متوجه شود تمام فایل‌های <code className="font-mono text-orange-400">*.jar</code> باینری هستند و نباید آن‌ها را دستکاری کند.
                </p>
                <div className="bg-neutral-950 p-3 border border-orange-500/15 rounded-none space-y-2 mt-2">
                  <p className="font-bold text-white text-xs">برای رفع این خطا کافیست یکی از دو راه ساده زیر را انجام دهید:</p>
                  
                  <div className="space-y-2 mr-2 text-[11px] text-neutral-400 list-decimal list-inside">
                    <div>
                      <strong className="text-white">روش اول (رایج‌ترین و ساده‌ترین):</strong> 
                      <p className="mr-4 mt-1">
                        پروژه را مجدداً به صورت فایل <code className="text-orange-400 font-mono">ZIP</code> از طریق دکمه تنظیمات (بالای صفحه) دانلود کنید. سپس یک مخزن یا ریپازیتوری کاملاً <strong className="text-white">جدید و تازه (New Repository)</strong> در گیت‌هاب ایجاد کرده و فایل‌ها را در آن آپلود کنید. این کار باعث می‌شود فایل‌ها از ابتدا بر اساس ساختار ریشه <code className="font-mono text-orange-500">.gitattributes</code> بدون خرابی در گیت‌هاب ثبت شوند.
                      </p>
                    </div>
                    
                    <div className="mt-2">
                      <strong className="text-white">روش دوم (اگر با سیستم گیت در ترمینال کار می‌کنید):</strong>
                      <p className="mr-4 mt-1">
                        کافیست در پوشه پروژه خود در کامپیوتر، دستورات زیر را برای بازسازی کش گیت اجرا کرده و سپس پروژه را مجدداً پوش (Push) کنید تا فایل‌های باینری بازسازی شوند:
                      </p>
                      <pre className="bg-neutral-900 text-[10px] text-orange-400 font-mono p-2 mt-1 rounded-none text-left" style={{ direction: 'ltr' }}>
{`git add --renormalize .
git commit -m "Fix gradle wrapper corruption"
git push`}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">1</span>
                <div>
                  <strong>آپلود در گیت‌هاب:</strong> کدهای کل این پروژه را به صورت فایل <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-1 py-0.5 rounded-none font-mono">ZIP</code> دانلود کرده، استخراج کنید و آن را روی مخزن شخصی خود در <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-1 py-0.5 rounded-none font-mono">GitHub</code> آپلود کنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">2</span>
                <div>
                  <strong>اتصال به Ionic Appflow:</strong> وارد کنترل پنل ابری به آدرس <a href="https://dashboard.ionicframework.com" target="_blank" rel="noopener noreferrer" className="text-orange-500 underline hover:text-orange-400">dashboard.ionicframework.com</a> شوید و روی دکمه <code className="text-white bg-neutral-900 px-1.5 py-0.5 border border-neutral-800 rounded-none font-mono">New App</code> کلیک کنید. نام برنامه را مثلاً مینویسید <code className="text-orange-400 font-mono">CF Smart IP</code> و گزینه <strong>Capacitor</strong> را انتخاب میکنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">3</span>
                <div>
                  <strong>ثبت بیلد جدید پروژه:</strong> مخزن گیت‌هاب را به پنل متصل کنید. سپس وارد مسیر <code className="text-white bg-neutral-900 px-1.5 py-0.5 border border-neutral-800 rounded-none font-mono">Builds &rarr; New Build</code> شوید و شاخه (Branch) اصلی خود (معمولاً main یا master) را انتخاب کنید.
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">4</span>
                <div>
                  <strong>انتخاب مشخصات اندروید:</strong> در صفحه تنظیمات بیلد، فیلدها را اینگونه تکمیل کنید:
                  <ul className="list-disc list-inside mr-4 mt-2 space-y-1 text-neutral-400 text-xs text-right">
                    <li>فیلد <strong className="text-white">Platform:</strong> روی گزینه <code className="text-orange-500 font-mono">Android</code> تنظیم شود.</li>
                    <li>فیلد <strong className="text-white">Build Type:</strong> روی حالت <code className="text-orange-500 font-mono">Debug</code> تنظیم شود (با انتخاب حالت Debug نیازی به ارسال فایل کلید اختصاصی Keystore ندارید و سیستم آن را بلافاصله می‌سازد).</li>
                    <li>دکمه سبز رنگ <strong>Build</strong> را در پایین فشار دهید.</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-none bg-neutral-900 border border-neutral-800 text-orange-500 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">5</span>
                <div>
                  <strong>دریافت فایل APK:</strong> فرآیند کامپایل ابری آغاز می‌شود (حدود ۳ دقیقه). پس از پایان بیلد و سبز شدن وضعیت آن، فایل <code className="text-orange-500 bg-neutral-900 border border-neutral-850 px-2 py-0.5 rounded-none font-mono">.apk</code> نهایی جهت دانلود رایگان در لیست خروجی‌ها ظاهر خواهد شد. آن را مستقیماً روی گوشی خود ریخته و لذت ببرید!
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Advanced optimization tips (Anti-Filtering Tips) */}
      <div id="advanced-tips" className="mt-6 bg-neutral-950 border border-neutral-800 p-5 rounded-none space-y-4">
        <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 flex items-center gap-2">
          <Settings className="w-4 h-4 text-orange-500 animate-pulse" />
          تکنیک‌های حیاتی عبور از فیلترینگ شدید ایران
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-neutral-300 font-sans leading-relaxed">
          <div className="p-4 bg-neutral-900 rounded-none border border-neutral-850">
            <strong className="text-orange-400 block mb-1.5 font-bold">۱. فناوری خرد کردن بسته‌ها (Fragment)</strong>
            روشی کارآمد برای مخدوش کردن الگوی مانیتورینگ سیستم فیلترینگ TLS در اپراتورهای شبکه داخلی ایران. این قابلیت پکت‌های اصلی را به بخش‌های کوچکتر تقسیم می‌کند تا از سیستم‌های DPI عبور کند.
          </div>

          <div className="p-4 bg-neutral-900 rounded-none border border-neutral-850">
            <strong className="text-orange-400 block mb-1.5 font-bold">۲. سوئیچ مداوم آی‌پی‌های تمیز</strong>
            بسته به موقعیت و ترافیک دیتاسنترهای زیرساخت، کیفیت بعضی رنج‌های آی‌پی متغیر خواهد بود. تغییر آی‌پی تمیز کلودفلر در این نرم‌افزار به صورت مداوم عملکرد تانل را بهینه نگه می‌دارد.
          </div>
        </div>
      </div>
    </div>
  );
}
