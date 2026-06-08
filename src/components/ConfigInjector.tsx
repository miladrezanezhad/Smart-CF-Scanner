import React, { useState, useEffect } from 'react';
import { 
  Sliders, ClipboardCheck, Sparkles, Copy, RefreshCw, 
  Settings, Check, CheckSquare, Square, Layers, ArrowLeftRight, HelpCircle, AlertCircle
} from 'lucide-react';
import { CloudflareIP } from '../types';

interface ConfigInjectorProps {
  ips: CloudflareIP[];
  selectedIp: string;
}

export default function ConfigInjector({ ips, selectedIp }: ConfigInjectorProps) {
  const [inputConfig, setInputConfig] = useState('');
  const [injectedConfigs, setInjectedConfigs] = useState<string[]>([]);
  const [selectedIpsForInjection, setSelectedIpsForInjection] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [exportBase64, setExportBase64] = useState(false);
  const [injectionStats, setInjectionStats] = useState({ parsed: 0, generated: 0, errors: 0 });

  // Select the active/scanned IP by default when it changes
  useEffect(() => {
    if (selectedIp && !selectedIpsForInjection.includes(selectedIp)) {
      setSelectedIpsForInjection(prev => {
        // limit to max 5 IP selections to avoid over-cluttering but keep plenty
        if (prev.length >= 5) {
          return [selectedIp, ...prev.slice(0, 4)];
        }
        return [selectedIp, ...prev];
      });
    }
  }, [selectedIp]);

  // Set default IPs if None selected
  useEffect(() => {
    if (selectedIpsForInjection.length === 0 && ips.length > 0) {
      // Pick best ones from MCI & Irancell
      const defaults = ips
        .filter(item => item.status === 'excellent')
        .slice(0, 3)
        .map(item => item.ip);
      if (defaults.length > 0) {
        setSelectedIpsForInjection(defaults);
      } else {
        setSelectedIpsForInjection([ips[0].ip]);
      }
    }
  }, [ips]);

  const handleToggleIp = (ip: string) => {
    setSelectedIpsForInjection(prev => {
      if (prev.includes(ip)) {
        return prev.filter(x => x !== ip);
      } else {
        return [...prev, ip];
      }
    });
  };

  const handleSelectAllIps = () => {
    if (selectedIpsForInjection.length === ips.length) {
      setSelectedIpsForInjection([]);
    } else {
      setSelectedIpsForInjection(ips.map(x => x.ip));
    }
  };

  // Parsing & Injection Core Core logic
  const processInjection = () => {
    if (!inputConfig.trim()) {
      alert('لطفاً ابتدا کانفیگ یا ساب اسکریپت خود را قرار دهید.');
      return;
    }

    if (selectedIpsForInjection.length === 0) {
      alert('لطفاً حداقل یک آی‌پی تمیز کلودفلر انتخاب کنید.');
      return;
    }

    let rawText = inputConfig.trim();
    
    // Attempt decoding if it is Base64 sub
    let isBase64 = false;
    try {
      // Clean whitespace and padding issues
      const cleanedB64 = rawText.replace(/\s/g, '');
      const decoded = atob(cleanedB64);
      if (decoded.includes('://')) {
        rawText = decoded;
        isBase64 = true;
      }
    } catch (e) {
      // Not base64 or decodes to garbage, keep as is
    }

    const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const newConfigs: string[] = [];
    let parsedCount = 0;
    let errCount = 0;

    lines.forEach(line => {
      let isParsedSuccessfully = false;

      // 1. Check for VLESS & Trojan URIs
      if (line.startsWith('vless://') || line.startsWith('trojan://')) {
        const match = line.match(/^(vless|trojan):\/\/([^@]+)@([^:?#]+):([0-9]+)(\?[^#]*)?(#.*)?$/);
        if (match) {
          const proto = match[1];
          const credentials = match[2];
          const originalAddress = match[3];
          const port = match[4];
          const queryStr = match[5] || '?';
          const alias = match[6] ? decodeURIComponent(match[6].substring(1)) : `${proto.toUpperCase()}-Tunnel`;

          const urlParams = new URLSearchParams(queryStr);

          // Safeguard SNI and Host Headers using the original server IP/domain
          if (!urlParams.has('sni') || !urlParams.get('sni')) {
            urlParams.set('sni', originalAddress);
          }
          if (!urlParams.has('host') || !urlParams.get('host')) {
            urlParams.set('host', originalAddress);
          }

          const rebuiltQuery = '?' + urlParams.toString();

          // Generate one copy per selected clean IP
          selectedIpsForInjection.forEach(cleanIp => {
            const newAlias = `${alias} • CF-${cleanIp}`;
            const cleanConfig = `${proto}://${credentials}@${cleanIp}:${port}${rebuiltQuery}#${encodeURIComponent(newAlias)}`;
            newConfigs.push(cleanConfig);
          });
          isParsedSuccessfully = true;
        }
      } 
      // 2. Check for VMess URIs
      else if (line.startsWith('vmess://')) {
        try {
          const base64Part = line.substring(8).trim();
          const decodedJson = atob(base64Part);
          const configJson = JSON.parse(decodedJson);
          
          const originalAddress = configJson.add;
          const originalAlias = configJson.ps || 'VMess-Tunnel';

          // Safeguard SNI and Host in JSON
          if (!configJson.host || configJson.host === '') {
            configJson.host = originalAddress;
          }
          if (!configJson.sni || configJson.sni === '') {
            configJson.sni = originalAddress;
          }

          selectedIpsForInjection.forEach(cleanIp => {
            const configCopy = { ...configJson };
            configCopy.add = cleanIp; // Inject clean IP
            configCopy.ps = `${originalAlias} • CF-${cleanIp}`;
            
            const reEncoded = 'vmess://' + btoa(JSON.stringify(configCopy));
            newConfigs.push(reEncoded);
          });
          isParsedSuccessfully = true;
        } catch (err) {
          errCount++;
        }
      }

      if (isParsedSuccessfully) {
        parsedCount++;
      } else {
        errCount++;
      }
    });

    setInjectedConfigs(newConfigs);
    setInjectionStats({
      parsed: parsedCount,
      generated: newConfigs.length,
      errors: errCount
    });
  };

  const handleCopyConfig = (config: string, index: number) => {
    navigator.clipboard.writeText(config);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyAll = () => {
    let textToCopy = '';
    if (exportBase64) {
      textToCopy = btoa(injectedConfigs.join('\r\n'));
    } else {
      textToCopy = injectedConfigs.join('\r\n');
    }
    navigator.clipboard.writeText(textToCopy);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div id="config-injector" className="bg-neutral-900 border border-neutral-800 rounded-none p-6 shadow-xl w-full">
      <div className="border-b border-neutral-800 pb-4 mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="text-orange-500 w-5 h-5 shrink-0" />
            سیستم تزریق‌پذیر آی‌پی تمیز به کانفیگ (VLESS / VMess / Trojan)
          </h2>
          <p className="text-neutral-400 text-xs mt-1.5 font-sans leading-relaxed">
            کانفیگ‌های فیلتر شده خود را بسازید، آی‌پی‌های تمیز منتخب را علامت بزنید و کانفیگ‌های پرسرعت ضدفیلتر جدید دریافت کنید.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Input panel */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 block">کانفیگ‌های اصلی یا متن بیس۶۴ ساب‌اسکریپشن را قرار دهید:</label>
            <textarea
              id="input-configs-textarea"
              rows={6}
              value={inputConfig}
              onChange={(e) => setInputConfig(e.target.value)}
              placeholder="vless://e115...&#10;or&#10;trojan://abc...&#10;or Base64 Subscription Blob"
              className="w-full bg-neutral-950 font-mono text-left text-xs p-4 border border-neutral-800 text-neutral-200 rounded-none focus:outline-none focus:border-orange-500 leading-normal placeholder:text-neutral-700"
            />
          </div>

          {/* Clean IPs selector checkbox list */}
          <div className="bg-neutral-950 border border-neutral-850 p-4 space-y-3.5 rounded-none">
            <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
              <h3 className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-orange-500" />
                آی‌پی‌های تمیز کلودفلر جهت تزریق به کانفیگ:
              </h3>
              <button
                type="button"
                onClick={handleSelectAllIps}
                className="text-[10px] text-orange-500 hover:text-orange-400 font-semibold cursor-pointer"
              >
                {selectedIpsForInjection.length === ips.length ? 'لغو انتخاب همه' : 'انتخاب همه'}
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto scrollbar-thin">
              {ips.map(ipData => {
                const isChecked = selectedIpsForInjection.includes(ipData.ip);
                return (
                  <button
                    key={ipData.ip}
                    type="button"
                    onClick={() => handleToggleIp(ipData.ip)}
                    className={`flex items-center gap-2 p-2 rounded-none border text-right transition-colors cursor-pointer text-xs ${
                      isChecked 
                        ? 'bg-orange-500/10 border-orange-500/40 text-orange-400' 
                        : 'bg-neutral-900 border-neutral-850 hover:border-neutral-800 text-neutral-400'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                    )}
                    <span className="font-mono tracking-wider truncate text-[10px] sm:text-xs">
                      {ipData.ip}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedIpsForInjection.length > 0 && (
              <p className="text-[10px] text-neutral-500 leading-none">
                تعداد آی‌پی‌های انتخاب شده برای شبیه‌سازی همزمان: <strong className="text-orange-500 font-mono">{selectedIpsForInjection.length} عدد</strong>
              </p>
            )}
          </div>

          <button
            type="button"
            id="inject-configs-btn"
            onClick={processInjection}
            className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-neutral-950 font-bold rounded-none text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-orange-500/15"
          >
            <ArrowLeftRight className="w-4 h-4" />
            تزریق آی‌پی‌های تمیز و استخراج کانفیگ‌های نهایی
          </button>
        </div>

        {/* Right Output panel */}
        <div className="lg:col-span-6 bg-neutral-950 border border-neutral-850 p-5 rounded-none flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center justify-between border-b border-neutral-950 pb-2.5 mb-4">
              <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">کانفیگ‌های نهایی آماده کپی</h4>
              
              {injectedConfigs.length > 0 && (
                <div className="flex items-center gap-2.5">
                  <label className="text-[10px] text-neutral-500 flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exportBase64}
                      onChange={(e) => setExportBase64(e.target.checked)}
                      className="rounded-none border-neutral-800 bg-neutral-900 accent-orange-500"
                    />
                    فرمت بیس۶۴ (بسته‌ اشتراکی)
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyAll}
                    className="text-[10px] font-sans font-bold bg-neutral-900 hover:bg-neutral-850 px-2.5 py-1.5 border border-neutral-800 hover:border-neutral-750 text-orange-400 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedAll ? <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAll ? 'همه کپی شدند' : 'کپی کل بسته‌'}
                  </button>
                </div>
              )}
            </div>

            {injectedConfigs.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed border-neutral-850 bg-neutral-900/10">
                <Sparkles className="w-9 h-9 text-neutral-700 mb-3 animate-pulse" />
                <h5 className="text-xs font-bold text-neutral-400">چیزی هنوز تولید نشده است</h5>
                <p className="text-[11px] text-neutral-500 max-w-xs mt-1.5 leading-relaxed font-sans">
                  کانفیگ فرسوده خود را در کارد سمت چپ قرار داده، دکمه تزریق را بفشارید تا ربات‌های رادار کلود آی‌پی را با کدهای SNI همگام و تولید کنند.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1 select-text scrollbar-thin">
                {injectedConfigs.map((config, index) => {
                  let parsedAlias = 'Config';
                  try {
                    const hashIndex = config.indexOf('#');
                    if (hashIndex !== -1) {
                      parsedAlias = decodeURIComponent(config.substring(hashIndex + 1));
                    }
                  } catch (e) {}

                  return (
                    <div 
                      key={index}
                      className="bg-neutral-900 border border-neutral-850 p-2.5 rounded-none flex items-center justify-between gap-3 text-right"
                    >
                      <div className="min-w-0 flex-1 text-right">
                        <span className="text-[11px] font-bold text-neutral-300 block truncate" dir="ltr">
                          {parsedAlias}
                        </span>
                        <span className="text-[9px] font-mono text-neutral-500 block truncate mt-1 text-left" dir="ltr">
                          {config.substring(0, 80)}...
                        </span>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => handleCopyConfig(config, index)}
                        className="p-2 bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-850 border border-neutral-850 rounded-none shrink-0 cursor-pointer"
                      >
                        {copiedIndex === index ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {injectedConfigs.length > 0 && (
            <div className="mt-6 pt-4 border-t border-neutral-900 flex justify-between items-center text-[10px] text-neutral-500 leading-snug">
              <div className="flex gap-4">
                <span>تعداد پردازش‌شده: <strong className="text-orange-500">{injectionStats.parsed}</strong></span>
                <span>تعداد کل خروجی: <strong className="text-orange-500 font-mono">{injectionStats.generated}</strong></span>
              </div>
              <div className="text-left">
                فرمت کانفیگ‌ها کاملاً استاندارد کلاینت‌های V2Ray می‌باشد.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
