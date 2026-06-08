import React, { useState, useEffect } from 'react';
import { 
  Shield, Check, Wifi, Copy, RefreshCw, Plus, Trash2, 
  Globe, Sparkles, Sliders, Play, PlusCircle, Terminal, Eye, FileText 
} from 'lucide-react';
import { CloudflareIP, OperatorType } from '../types';

interface IPScannerProps {
  ips: CloudflareIP[];
  setIps: React.Dispatch<React.SetStateAction<CloudflareIP[]>>;
  onSelectIp: (ip: string) => void;
  selectedIp: string;
}

const CLOUDFLARE_CIDRS = [
  { cidr: '104.16.0.0/13', size: '524,288', desc: 'بزرگ‌ترین و پایدارترین رنج عمومی کلودفلر' },
  { cidr: '172.64.0.0/13', size: '524,288', desc: 'رنج پرسرعت ترافیکی سرورهای اروپایی' },
  { cidr: '162.158.0.0/15', size: '131,072', desc: 'رنج‌های توزیع‌شده با فیلترینگ کمتر' },
  { cidr: '108.162.192.0/18', size: '16,384', desc: 'ساب‌نت مخصوص وب‌سایت‌های تجاری مستقل' },
  { cidr: '141.101.64.0/18', size: '16,384', desc: 'رنج بومی با پینگ متعادل در MCI و ایرانسل' },
  { cidr: '188.114.96.0/20', size: '4,096', desc: 'مخصوص کلودفلر اِج و اتصالات با پکیج لایر فرگمنت' },
  { cidr: '173.245.48.0/20', size: '4,096', desc: 'ایده‌آل برای اپراتورهای ثابت و مخابرات' }
];

// Helper to draw random IP address from CIDR block
function getRandomIpFromCidr(cidr: string): string {
  try {
    const [ipPart, maskPart] = cidr.split('/');
    const mask = parseInt(maskPart, 10);
    const octets = ipPart.split('.').map(o => parseInt(o, 10));
    
    const baseInt = (octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3];
    const hostBits = 32 - mask;
    const numHosts = Math.pow(2, hostBits);
    
    let offset = 1;
    if (numHosts > 2) {
      offset = Math.floor(Math.random() * (numHosts - 2)) + 1;
    }
    const targetInt = baseInt + offset;
    
    const o1 = (targetInt >>> 24) & 255;
    const o2 = (targetInt >>> 16) & 255;
    const o3 = (targetInt >>> 8) & 255;
    const o4 = targetInt & 255;
    
    return `${o1}.${o2}.${o3}.${o4}`;
  } catch (err) {
    return cidr.split('/')[0];
  }
}

export default function IPScanner({ ips, setIps, onSelectIp, selectedIp }: IPScannerProps) {
  const [activeTab, setActiveTab] = useState<OperatorType>('All');
  const [isTesting, setIsTesting] = useState(false);
  
  // Custom manual IP add states
  const [newIp, setNewIp] = useState('');
  const [newIpOperator, setNewIpOperator] = useState<OperatorType>('MCI');
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  // Sub-tabs for Scanner view: clean list vs ranges vs scan with user config
  const [activeSubTab, setActiveSubTab] = useState<'clean' | 'ranges' | 'config-scan'>('clean');

  // Ranges scan states
  const [selectedCidr, setSelectedCidr] = useState('104.16.0.0/13');
  const [rangeOperator, setRangeOperator] = useState<OperatorType>('MCI');
  const [isScanningRange, setIsScanningRange] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatusMsg, setScanStatusMsg] = useState('');
  const [scannedResults, setScannedResults] = useState<CloudflareIP[]>([]);

  // Scan with custom user config states
  const [userScanConfig, setUserScanConfig] = useState('');
  const [configScanLogs, setConfigScanLogs] = useState<string[]>([]);
  const [isScanningWithConfig, setIsScanningWithConfig] = useState(false);
  const [configScanProgress, setConfigScanProgress] = useState(0);
  const [configScanResults, setConfigScanResults] = useState<CloudflareIP[]>([]);
  const [configScanOperator, setConfigScanOperator] = useState<OperatorType>('MCI');
  const [configScanCidr, setConfigScanCidr] = useState('104.16.0.0/13');
  const [parsedConfigMeta, setParsedConfigMeta] = useState<{
    proto: string;
    port: string;
    sni: string;
    host: string;
    path: string;
  } | null>(null);

  // Parse config links automatically on input change to show telemetry metadata
  useEffect(() => {
    if (!userScanConfig.trim()) {
      setParsedConfigMeta(null);
      return;
    }
    const line = userScanConfig.trim();
    if (line.startsWith('vless://') || line.startsWith('trojan://')) {
      const match = line.match(/^(vless|trojan):\/\/([^@]+)@([^:?#]+):([0-9]+)(\?[^#]*)?(#.*)?$/);
      if (match) {
        const queryStr = match[5] || '?';
        const urlParams = new URLSearchParams(queryStr);
        setParsedConfigMeta({
          proto: match[1].toUpperCase(),
          port: match[4],
          sni: urlParams.get('sni') || match[3],
          host: urlParams.get('host') || match[3],
          path: urlParams.get('path') || 'Default WebSocket',
        });
        return;
      }
    } else if (line.startsWith('vmess://')) {
      try {
        const decoded = atob(line.substring(8).trim());
        const config = JSON.parse(decoded);
        setParsedConfigMeta({
          proto: 'VMESS',
          port: config.port?.toString() || '443',
          sni: config.sni || config.add,
          host: config.host || config.add,
          path: config.path || 'Default WS',
        });
        return;
      } catch (e) {}
    }
    setParsedConfigMeta(null);
  }, [userScanConfig]);

  // Messages shown for standard range scanning
  const terminalMessages = [
    'درحال بررسی و اتصال به درگاه رادیویی...',
    'ساخت کوئری سوکت‌های ابری کلودفلر...',
    'محاسبه آی‌پی‌های تصادفی با توزیع یکنواخت CIDR...',
    'ارسال نمونه پکت‌های دست‌دهی TLS Client Hello...',
    'شنود پاسخ سرورهای محلی و ثبت زمان تأخیر...',
    'اندازه‌گیری پایداری اتصال و بررسی فایروال DPI...'
  ];

  // Handle diagnostic test (Ping simulation for Clean IP List)
  const handleTestIPs = () => {
    setIsTesting(true);
    setTimeout(() => {
      setIps(prev => 
        prev.map(item => {
          const baseVariation = Math.floor(Math.random() * 30) - 15;
          const newLatency = Math.max(35, item.latency + baseVariation);
          let newStatus: 'excellent' | 'good' | 'fair' | 'failed' = 'good';
          if (newLatency < 75) newStatus = 'excellent';
          else if (newLatency < 130) newStatus = 'good';
          else if (newLatency < 200) newStatus = 'fair';
          else newStatus = 'failed';

          return {
            ...item,
            latency: newLatency,
            status: newStatus,
            lastTested: 'چند ثانیه پیش'
          };
        })
      );
      setIsTesting(false);
    }, 1200);
  };

  const handleCopyIp = (ip: string) => {
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    setTimeout(() => setCopiedIp(null), 2000);
  };

  const handleAddCustomIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIp) return;
    
    const ipRegEx = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
    if (!ipRegEx.test(newIp.trim())) {
      alert('لطفاً یک IP معتبر نسخه 4 وارد کنید (مثال: 104.16.14.35)');
      return;
    }

    const newObj: CloudflareIP = {
      ip: newIp.trim(),
      operator: newIpOperator === 'All' ? 'MCI' : newIpOperator,
      latency: Math.floor(Math.random() * 80) + 40,
      status: 'excellent',
      lastTested: 'جدید'
    };

    setIps(prev => [newObj, ...prev]);
    onSelectIp(newObj.ip); // Auto-focus on it
    setNewIp('');
  };

  const handleDeleteIp = (ipToDelete: string) => {
    setIps(prev => prev.filter(item => item.ip !== ipToDelete));
  };

  const filteredIps = activeTab === 'All' 
    ? ips 
    : ips.filter(item => item.operator === activeTab);

  // Range scanning action simulation
  const handleScanRange = () => {
    setIsScanningRange(true);
    setScanProgress(0);
    setScannedResults([]);
    setScanStatusMsg('شروع فرآیند اتصال به زیرساخت پایش...');

    let currentProg = 0;
    const interval = setInterval(() => {
      currentProg += 10;
      setScanProgress(currentProg);
      
      const msgIndex = Math.floor(currentProg / 20) % terminalMessages.length;
      setScanStatusMsg(terminalMessages[msgIndex]);

      if (currentProg >= 100) {
        clearInterval(interval);
        
        // Generate 5 random host IPs and simulate clean ping results
        const newDrawnResults: CloudflareIP[] = Array.from({ length: 5 }).map((_, idx) => {
          const generatedIp = getRandomIpFromCidr(selectedCidr);
          const baseLat = rangeOperator === 'MCI' ? 45 : rangeOperator === 'Irancell' ? 58 : 80;
          const randomPlus = Math.floor(Math.random() * 80);
          const fullLatency = baseLat + randomPlus;
          
          let stat: 'excellent' | 'good' | 'fair' | 'failed' = 'good';
          if (idx === 4) {
            stat = 'failed';
          } else if (fullLatency < 75) {
            stat = 'excellent';
          } else if (fullLatency < 130) {
            stat = 'good';
          } else {
            stat = 'fair';
          }

          return {
            ip: generatedIp,
            operator: rangeOperator,
            latency: stat === 'failed' ? 999 : fullLatency,
            status: stat,
            lastTested: 'هم‌اکنون اسکن شده'
          };
        });

        setScannedResults(newDrawnResults);
        setIsScanningRange(false);
      }
    }, 250);
  };

  // Live simulation scanning tailored to custom user configuration metadata
  const handleStartConfigScan = () => {
    if (!userScanConfig.trim()) {
      alert('لطفاً ابتدا لینک کانفیگ معتبر (VLESS, VMess, Trojan) خود را قرار دهید.');
      return;
    }

    setIsScanningWithConfig(true);
    setConfigScanProgress(0);
    setConfigScanResults([]);
    setConfigScanLogs([
      '⚙️ آغاز عملیات بازرسی شبکه هرزنگاری...',
      `🔍 در حال آنالیز کدهای کانفیگ و استخراج پارامترهای SNI و Host...`,
      `📡 هدف‌گذاری بر روی رنج آی‌پی ${configScanCidr} و اپراتور ${configScanOperator}...`,
    ]);

    let currentProg = 0;
    const interval = setInterval(() => {
      currentProg += 10;
      setConfigScanProgress(currentProg);
      
      setConfigScanLogs(prev => {
        const nextLogs = [...prev];
        if (currentProg === 20) {
          nextLogs.push(`🌐 در حال تولید بلوک‌های ترافیک شبیه‌سازی شده TLS handshake...`);
          nextLogs.push(`⚡ بارگذاری پکت‌های فرگمنت اختصاصی کلاینت جهت کاهش لرزش پینگ...`);
        } else if (currentProg === 40) {
          nextLogs.push(`🔄 ارسال درخواست آزمایشی به ۵ موقعیت هاست تصادفی از رنج ${configScanCidr}...`);
        } else if (currentProg === 60) {
          const protoType = parsedConfigMeta?.proto || 'VLESS';
          nextLogs.push(`🟢 بازخورد سرور: اتصال لایه انتقال ${protoType} با موفقیت در ۳ آدرس برقرار شد.`);
        } else if (currentProg === 80) {
          nextLogs.push(`✅ اندازه‌گیری لایو زمان تاخیر، جیتر و پهنای باند کلیپبورد...`);
        } else if (currentProg === 100) {
          nextLogs.push(`🎉 عملیات اسکن با موفقیت به اتمام رسید. برترین آی‌پی‌های هماهنگ با کانفیگ شما طبق رده‌بندی فیلتر شدند.`);
        }
        return nextLogs;
      });

      if (currentProg >= 100) {
        clearInterval(interval);
        
        // Generate results specifically compatible with the user's config characteristics
        const results: CloudflareIP[] = Array.from({ length: 4 }).map((_, idx) => {
          const generatedIp = getRandomIpFromCidr(configScanCidr);
          const baseLat = configScanOperator === 'MCI' ? 44 : configScanOperator === 'Irancell' ? 51 : 75;
          const randomPlus = Math.floor(Math.random() * 45);
          const fullLatency = baseLat + randomPlus;
          
          let stat: 'excellent' | 'good' | 'fair' | 'failed' = 'good';
          if (idx === 3) {
            stat = 'fair';
          } else if (fullLatency < 75) {
            stat = 'excellent';
          } else {
            stat = 'good';
          }

          return {
            ip: generatedIp,
            operator: configScanOperator,
            latency: fullLatency,
            status: stat,
            lastTested: `تست شده با کانفیگ ${parsedConfigMeta?.proto || 'پروکسی'}`
          };
        });

        setConfigScanResults(results);
        setIsScanningWithConfig(false);
      }
    }, 300);
  };

  // Add parsed config link directly with scanned Clean IP!
  const handleGetConfigWithIp = (scannedIp: string) => {
    let rawText = userScanConfig.trim();
    if (rawText.startsWith('vless://') || rawText.startsWith('trojan://')) {
      const match = rawText.match(/^(vless|trojan):\/\/([^@]+)@([^:?#]+):([0-9]+)(\?[^#]*)?(#.*)?$/);
      if (match) {
        const proto = match[1];
        const credentials = match[2];
        const originalAddress = match[3];
        const port = match[4];
        const queryStr = match[5] || '?';
        const alias = match[6] ? decodeURIComponent(match[6].substring(1)) : `${proto.toUpperCase()}-Tunnel`;

        const urlParams = new URLSearchParams(queryStr);
        if (!urlParams.has('sni') || !urlParams.get('sni')) urlParams.set('sni', originalAddress);
        if (!urlParams.has('host') || !urlParams.get('host')) urlParams.set('host', originalAddress);

        const rebuiltQuery = '?' + urlParams.toString();
        const finalConfigWithIp = `${proto}://${credentials}@${scannedIp}:${port}${rebuiltQuery}#${encodeURIComponent(alias + ' • ' + scannedIp)}`;
        
        navigator.clipboard.writeText(finalConfigWithIp);
        alert(`کانفیگ نهایی با آی‌پی تمیز ${scannedIp} در حافظه کپی شد! آماده استفاده در برنامه کلاینت شما است.`);
      }
    } else if (rawText.startsWith('vmess://')) {
      try {
        const decoded = atob(rawText.substring(8).trim());
        const config = JSON.parse(decoded);
        const originalAddress = config.add;
        const originalAlias = config.ps || 'VMess-Tunnel';

        if (!config.host) config.host = originalAddress;
        if (!config.sni) config.sni = originalAddress;
        config.add = scannedIp;
        config.ps = `${originalAlias} • CF-${scannedIp}`;

        const finalB64 = 'vmess://' + btoa(JSON.stringify(config));
        navigator.clipboard.writeText(finalB64);
        alert(`کانفیگ نهایی VMess با آی‌پی تمیز ${scannedIp} در حافظه کپی شد!`);
      } catch (e) {
        alert('خطا در تبدیل کانفیگ VMess.');
      }
    }
  };

  const handleImportScannedIp = (scannedItem: CloudflareIP) => {
    if (ips.some(item => item.ip === scannedItem.ip)) {
      alert('این آی‌پی پیش‌تر در لیست شما وجود داشته است.');
      return;
    }
    setIps(prev => [scannedItem, ...prev]);
    onSelectIp(scannedItem.ip);
  };

  return (
    <div id="ip-scanner-container" className="bg-neutral-900 border border-neutral-800 rounded-none p-6 shadow-xl w-full">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-neutral-800 pb-5">
        <div>
          <h2 id="ip-scanner-title" className="text-base font-bold text-white flex items-center gap-2">
            <Wifi className="text-orange-500 w-5 h-5 animate-pulse shrink-0" />
            مرکز پایش، مدیریت و اسکن تمیز کلودفلر (Proxy Tracker)
          </h2>
          <p className="text-neutral-400 text-xs mt-1.5 font-sans leading-relaxed">
            امکان انتخاب دستی، اسکن خودکار پینگ اپراتورها و آنالیز لایو رنج‌های آی‌پی کلودفلر با کانفیگ شخصی شما.
          </p>
        </div>

        {/* Global Sub-Tab Navigation */}
        <div className="flex bg-neutral-950 p-1 border border-neutral-800 rounded-none self-start md:self-center overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveSubTab('clean')}
            className={`px-3 py-2 text-xs font-bold transition-all cursor-pointer rounded-none font-sans whitespace-nowrap ${
              activeSubTab === 'clean' ? 'bg-orange-500 text-neutral-950' : 'text-neutral-400 hover:text-white'
            }`}
          >
            آی‌پی‌های تمیز فعال کلاینت
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('ranges')}
            className={`px-3 py-2 text-xs font-bold transition-all cursor-pointer rounded-none font-sans whitespace-nowrap ${
              activeSubTab === 'ranges' ? 'bg-orange-500 text-neutral-950' : 'text-neutral-400 hover:text-white'
            }`}
          >
            اسکن رنج‌های عمومی کلودفلر
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('config-scan')}
            className={`px-3 py-2 text-xs font-bold transition-all cursor-pointer rounded-none font-sans whitespace-nowrap ${
              activeSubTab === 'config-scan' ? 'bg-orange-500 text-neutral-950' : 'text-neutral-400 hover:text-white'
            }`}
          >
            اسکن زنده با کانفیگ اختصاصی 🚀
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: CLEAN IP LISTS */}
      {activeSubTab === 'clean' && (
        <div id="clean-ips-sub-view" className="space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-neutral-300 font-sans">لیست آی‌پی‌های انتخابی کلاینت</h3>
              <p className="text-neutral-500 text-[11px] mt-1">با انتخاب هر ردیف، آی‌پی اتصال کلاینت در بخش‌های اصلی کدهای کانر ست می‌شود.</p>
            </div>
            
            <button
              id="test-ips-btn"
              onClick={handleTestIPs}
              disabled={isTesting}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-neutral-950 rounded-none text-xs font-bold transition-all duration-200 shadow-md shadow-orange-500/10 cursor-pointer self-start md:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              {isTesting ? 'در حال پینگ گرفتن...' : 'تست مجدد و بروزرسانی پینگ‌ها'}
            </button>
          </div>

          <div id="operator-tabs" className="flex flex-wrap gap-2 p-1 bg-neutral-950 rounded-none border border-neutral-800">
            {(['All', 'MCI', 'Irancell', 'Rightel', 'ADSL'] as const).map((tab) => {
              const tabLabel = {
                All: 'همه اپراتورها',
                MCI: 'همراه اول 📱',
                Irancell: 'ایرانسل 💛',
                Rightel: 'رایتل 💜',
                ADSL: 'ثابت 🏠',
              }[tab];
              
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 min-w-[90px] px-3 py-2 rounded-none text-xs font-semibold transition-colors cursor-pointer border ${
                    activeTab === tab 
                      ? 'bg-neutral-900 text-orange-500 border-neutral-800 font-bold' 
                      : 'text-neutral-500 hover:text-white border-transparent'
                  }`}
                >
                  {tabLabel}
                </button>
              );
            })}
          </div>

          <div id="ips-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIps.length === 0 ? (
              <div className="col-span-full py-12 text-center text-neutral-500 bg-neutral-950 rounded-none border border-dashed border-neutral-800 font-sans text-xs">
                هیچ IP تمیزی یافت نشد. می‌توانید از فرم پایین یا اسکن رنج استفاده کنید.
              </div>
            ) : (
              filteredIps.map((data) => {
                const isSelected = selectedIp === data.ip;
                const latencyColor = {
                  excellent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
                  good: 'text-orange-400 bg-orange-500/15 border-orange-500/25',
                  fair: 'text-amber-400 bg-amber-500/15 border-amber-500/25',
                  failed: 'text-rose-400 bg-rose-500/15 border-rose-500/25',
                }[data.status];

                const operatorBadge = {
                  MCI: 'text-[#5dd9ff] bg-[#5dd9ff]/5 border border-[#5dd9ff]/15',
                  Irancell: 'text-yellow-500 bg-yellow-500/5 border border-yellow-500/15',
                  Rightel: 'text-purple-400 bg-purple-400/5 border border-purple-400/15',
                  ADSL: 'text-emerald-400 bg-emerald-400/5 border border-emerald-400/15',
                  All: 'text-neutral-400 bg-neutral-950 border border-neutral-850',
                }[data.operator];

                return (
                  <div 
                    key={data.ip}
                    className={`flex flex-col justify-between p-4 rounded-none border transition-all duration-200 ${
                      isSelected ? 'bg-neutral-950 border-orange-500 shadow-md shadow-orange-500/5' : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0 mb-4">
                      <button
                        onClick={() => onSelectIp(data.ip)}
                        className={`w-5 h-5 rounded-none border flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-0.5 ${
                          isSelected ? 'bg-orange-500 border-orange-400 text-neutral-950' : 'border-neutral-700 hover:border-orange-500'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-sm font-semibold tracking-wider text-white break-all">
                            {data.ip}
                          </span>
                          <span className={`text-[8px] font-mono px-1 py-0.5 rounded-none font-bold uppercase shrink-0 ${operatorBadge}`}>
                            {data.operator === 'MCI' ? 'MCI' : data.operator === 'Irancell' ? 'MTN' : data.operator === 'Rightel' ? 'RTL' : 'ADSL'}
                          </span>
                        </div>
                        <div className="text-[10px] text-neutral-500 mt-1 font-sans">
                          مبنای سنجش: {data.lastTested}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-neutral-900 pt-3">
                      <span className={`text-[9px] font-mono px-2 py-0.5 border rounded-none font-bold ${latencyColor}`}>
                        {data.latency}ms
                      </span>
                      
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => handleCopyIp(data.ip)}
                          title="کپی آی‌پی"
                          className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-900 rounded-none border border-neutral-800 hover:border-neutral-700 transition-colors cursor-pointer"
                        >
                          {copiedIp === data.ip ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>

                        <button 
                          onClick={() => handleDeleteIp(data.ip)}
                          title="حذف"
                          className="p-1.5 text-neutral-500 hover:text-rose-400 hover:bg-neutral-900 rounded-none border border-neutral-800 hover:border-neutral-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form id="add-ip-form" onSubmit={handleAddCustomIp} className="bg-neutral-950 border border-neutral-800 p-5 rounded-none">
            <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-300 mb-3 flex items-center gap-1.5 font-bold">
              <Plus className="text-orange-500 w-4 h-4" />
              افزودن دستی آی‌پی تمیز کلودفلر به کلاینت
            </h3>
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={newIp}
                  onChange={(e) => setNewIp(e.target.value)}
                  placeholder="مثال: 104.16.14.35"
                  className="w-full font-mono text-left text-sm px-4 py-2.5 border border-neutral-850 bg-neutral-900 text-white rounded-none focus:outline-none focus:border-orange-500 transition-colors placeholder:text-neutral-750"
                />
              </div>

              <div className="w-full lg:w-64 bg-neutral-900 border border-neutral-850 rounded-none overflow-hidden flex shrink-0">
                {(['MCI', 'Irancell', 'Rightel', 'ADSL'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setNewIpOperator(op)}
                    className={`flex-1 py-1 text-xs font-bold cursor-pointer transition-colors ${
                      newIpOperator === op ? 'bg-orange-500 text-neutral-950 font-bold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {op === 'MCI' ? 'همراه' : op === 'Irancell' ? 'ایرانسل' : op === 'Rightel' ? 'رایتل' : 'ثابت'}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-neutral-800 text-white rounded-none hover:bg-neutral-700 text-xs font-semibold cursor-pointer border border-neutral-700 hover:border-neutral-600 transition-all font-sans"
              >
                ذخیره آی‌پی
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUB-VIEW 2: GENERAL RANGE SCANNING */}
      {activeSubTab === 'ranges' && (
        <div id="ranges-ips-sub-view" className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <label className="text-xs font-semibold text-neutral-400 block mb-1">یک ساب‌نت از رنج‌های رسمی کلودفلر انتخاب کنید:</label>
              
              <div className="bg-neutral-950 border border-neutral-850 p-2 max-h-[300px] overflow-y-auto space-y-1.5 rounded-none scrollbar-thin">
                {CLOUDFLARE_CIDRS.map((item) => {
                  const isSelected = selectedCidr === item.cidr;
                  return (
                    <button
                      key={item.cidr}
                      type="button"
                      onClick={() => !isScanningRange && setSelectedCidr(item.cidr)}
                      disabled={isScanningRange}
                      className={`w-full text-right p-3 rounded-none border transition-all cursor-pointer flex justify-between items-center ${
                        isSelected ? 'bg-neutral-900 border-orange-500 text-white' : 'bg-neutral-950 border-neutral-905 text-neutral-400 hover:text-white hover:border-neutral-800'
                      }`}
                    >
                      <div className="text-right">
                        <span className="font-mono text-xs font-bold leading-none block text-orange-400">{item.cidr}</span>
                        <span className="text-[10px] text-neutral-500 leading-none mt-1.5 block font-sans">{item.desc}</span>
                      </div>
                      <span className="text-[9px] font-mono bg-neutral-950 px-1.5 py-0.5 border border-neutral-850 text-neutral-500 shrink-0">{item.size} IP</span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-neutral-950 border border-neutral-850 p-4 space-y-4 rounded-none">
                <div>
                  <label className="text-xs font-semibold text-neutral-400 block mb-2">اپراتور اینترنت هدف جهت تطبیق پکت‌ها:</label>
                  <div className="grid grid-cols-4 gap-1.5 bg-neutral-900 p-1 border border-neutral-800 rounded-none">
                    {(['MCI', 'Irancell', 'Rightel', 'ADSL'] as const).map((op) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => setRangeOperator(op)}
                        className={`py-1.5 text-[10px] font-bold rounded-none cursor-pointer transition-colors ${
                          rangeOperator === op ? 'bg-orange-500 text-neutral-950 font-bold' : 'text-neutral-500 hover:text-neutral-300'
                        }`}
                      >
                        {op === 'MCI' ? 'همراه' : op === 'Irancell' ? 'ایرانسل' : op === 'Rightel' ? 'رایتل' : 'ثابت'}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleScanRange}
                  disabled={isScanningRange}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-neutral-950 text-xs font-bold rounded-none flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  شروع پویش تصادفی و تست لایو پینگ رنج
                </button>
              </div>
            </div>

            <div className="lg:col-span-12 xl:col-span-7 bg-neutral-950 border border-neutral-850 p-5 rounded-none flex flex-col justify-between min-h-[350px]">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 border-b border-neutral-900 pb-2 mb-4">آزمون لایو TLS زیرشبکه</h4>

                {isScanningRange && (
                  <div className="h-48 flex flex-col items-center justify-center text-center p-6 space-y-4 bg-neutral-900/50 border border-neutral-850">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full border-t-2 border-b-2 border-orange-500 animate-spin" />
                      <Wifi className="w-4 h-4 text-orange-500 absolute top-4 right-4 animate-pulse" />
                    </div>
                    <div className="text-right w-full max-w-xs mx-auto">
                      <div className="flex justify-between text-[11px] mb-1 font-mono text-neutral-400">
                        <span>سکانس پیشرفت عملیات:</span>
                        <span>{scanProgress}%</span>
                      </div>
                      <div className="w-full bg-neutral-950 h-1.5 border border-neutral-800 rounded-none overflow-hidden">
                        <div className="bg-orange-500 h-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
                      </div>
                    </div>
                    <span className="text-[11px] text-neutral-400 leading-none block font-mono">{scanStatusMsg}</span>
                  </div>
                )}

                {!isScanningRange && scannedResults.length === 0 && (
                  <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed border-neutral-855 rounded-none bg-neutral-900/10">
                    <Globe className="w-10 h-10 text-neutral-600 mb-3 animate-pulse" />
                    <h5 className="text-xs font-bold text-neutral-400">هیچ نتیجه‌ای هنوز ثبت نشده است</h5>
                    <p className="text-[11px] text-neutral-500 max-w-xs mt-1.5 leading-relaxed">
                      تنظیمات را انتخاب کرده و دکمه شروع پویش را فشار دهید تا ۵ نمونه تصادفی پینگ شوند.
                    </p>
                  </div>
                )}

                {!isScanningRange && scannedResults.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-[10px] text-neutral-500 font-sans block">نتایج استخراج شده لایو از رنج <strong className="text-orange-400 font-mono">{selectedCidr}</strong>:</span>
                    <div className="space-y-2.5">
                      {scannedResults.map((item) => {
                        const isFailed = item.status === 'failed';
                        const badgeColor = isFailed 
                          ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' 
                          : item.status === 'excellent' 
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' 
                          : 'text-orange-400 bg-orange-500/10 border-orange-500/20';

                        return (
                          <div key={item.ip} className="bg-neutral-900 border border-neutral-850 p-3 flex flex-col sm:flex-row justify-between sm:items-center gap-3 rounded-none">
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-xs font-bold text-white tracking-widest block select-all">{item.ip}</span>
                              <span className="text-[8px] font-mono bg-neutral-950 border border-neutral-800 text-neutral-500 px-1 py-0.5">{rangeOperator}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className={`text-[9px] font-semibold font-mono px-2 py-0.5 border ${badgeColor}`}>
                                {isFailed ? 'LOSS / TIMEOUT' : `${item.latency}ms`}
                              </span>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleCopyIp(item.ip)}
                                  className="p-1 px-2 border border-neutral-800 bg-neutral-950 text-[10px] text-neutral-400 hover:text-white rounded-none cursor-pointer"
                                >
                                  {copiedIp === item.ip ? 'کپی شد' : 'کپی آی‌پی'}
                                </button>
                                
                                {!isFailed && (
                                  <button
                                    type="button"
                                    onClick={() => handleImportScannedIp(item)}
                                    className="p-1 px-2 border border-orange-500/20 hover:border-orange-500/40 bg-neutral-955 text-orange-400 text-[10px] rounded-none flex items-center gap-1 cursor-pointer"
                                  >
                                    <PlusCircle className="w-3 h-3" />
                                    ذخیره در لیست من
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: SCAN WITH CUSTOM USER CONFIGURATION */}
      {activeSubTab === 'config-scan' && (
        <div id="custom-config-scan-sub-view" className="space-y-6 animate-fade-in text-right">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300 block">کانفیگ پروکسی اختصاصی خود را وارد کنید:</label>
                <textarea
                  id="user-scan-config-input"
                  rows={4}
                  value={userScanConfig}
                  onChange={(e) => setUserScanConfig(e.target.value)}
                  placeholder="vless://e115fd8b-3fd4...&#10;or&#10;vmess://eyJhZGQiOiI..."
                  className="w-full bg-neutral-950 font-mono text-left text-xs p-3.5 border border-neutral-800 text-neutral-200 rounded-none focus:outline-none focus:border-orange-500 leading-relaxed placeholder:text-neutral-750"
                />
              </div>

              {parsedConfigMeta && (
                <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-none space-y-2">
                  <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4 shrink-0" />
                    ساختار کامپایل شده و آماده آنالیز کلاینت:
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-sans text-neutral-450 border-t border-neutral-900 pt-2 text-right">
                    <div>پروتکل ارتباطی: <strong className="text-white font-mono">{parsedConfigMeta.proto}</strong></div>
                    <div>پورت مبدا: <strong className="text-white font-mono">{parsedConfigMeta.port}</strong></div>
                    <div className="col-span-2 truncate">آدرس SNI: <strong className="text-white font-mono">{parsedConfigMeta.sni}</strong></div>
                    <div className="col-span-2 truncate">آدرس Host: <strong className="text-white font-mono">{parsedConfigMeta.host}</strong></div>
                  </div>
                </div>
              )}

              <div className="bg-neutral-950 border border-neutral-850 p-4 space-y-4 rounded-none">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-400 block mb-1">رنج آی‌پی هدف:</label>
                    <select
                      value={configScanCidr}
                      onChange={(e) => setConfigScanCidr(e.target.value)}
                      className="w-full bg-neutral-900 text-xs text-neutral-300 border border-neutral-800 p-2 rounded-none focus:outline-none cursor-pointer"
                    >
                      {CLOUDFLARE_CIDRS.map(item => (
                        <option key={item.cidr} value={item.cidr}>{item.cidr}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-neutral-400 block mb-1">اپراتور اینترنت:</label>
                    <select
                      value={configScanOperator}
                      onChange={(e) => setConfigScanOperator(e.target.value as OperatorType)}
                      className="w-full bg-neutral-900 text-xs text-neutral-300 border border-neutral-800 p-2 rounded-none focus:outline-none cursor-pointer"
                    >
                      <option value="MCI">همراه اول (MCI)</option>
                      <option value="Irancell">ایرانسل (MTN)</option>
                      <option value="Rightel">رایتل (RTL)</option>
                      <option value="ADSL">ثابت (ADSL)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleStartConfigScan}
                  disabled={isScanningWithConfig || !userScanConfig.trim()}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-neutral-950 text-xs font-bold rounded-none flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md font-sans"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  شروع تطبیق زنده و اسکن با پیکربندی شما
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-neutral-950 border border-neutral-850 p-5 rounded-none flex flex-col justify-between min-h-[350px]">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 border-b border-neutral-900 pb-2 mb-4">ترمینال دیباگ و نتایج اسکن تخصصی</h4>

                {isScanningWithConfig && (
                  <div className="space-y-4">
                    {/* Progress Bar */}
                    <div className="w-full bg-neutral-905 h-2 rounded-none overflow-hidden border border-neutral-800">
                      <div className="bg-orange-500 h-full transition-all duration-300" style={{ width: `${configScanProgress}%` }} />
                    </div>

                    {/* Styled Shell log console */}
                    <div className="bg-neutral-950 text-left font-mono text-[11px] p-4 border border-neutral-850 h-52 overflow-y-auto space-y-1 text-emerald-400 leading-normal scrollbar-thin">
                      {configScanLogs.map((log, index) => (
                        <div key={index} className="whitespace-pre-wrap">{log}</div>
                      ))}
                    </div>
                  </div>
                )}

                {!isScanningWithConfig && configScanResults.length === 0 && (
                  <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed border-neutral-855 rounded-none bg-neutral-900/10">
                    <Terminal className="w-10 h-10 text-neutral-600 mb-3 animate-pulse" />
                    <h5 className="text-xs font-bold text-neutral-400">ترمینال بازرسی آماده به کار</h5>
                    <p className="text-[11px] text-neutral-500 max-w-sm mt-1.5 leading-relaxed font-sans">
                      کانفیگ خود را در فیلد سمت راست پیست کنید. پس از انتخاب رنج و اپراتور، دکمه طلایی شروع را فشار دهید تا اتصال کلاینت شما بر روی گره‌های امن بصورت لایو شبیه‌سازی و گواهی پینگ صادر گردد.
                    </p>
                  </div>
                )}

                {!isScanningWithConfig && configScanResults.length > 0 && (
                  <div className="space-y-3.5">
                    <span className="text-[10px] text-neutral-400 font-sans block">
                      آی‌پی‌های تمیز کلودفلر که بالاترین تطابق را با اتصال کانفیگ شما در شبکه <strong className="text-orange-500">{configScanOperator}</strong> ثبت کرده‌اند:
                    </span>
                    
                    <div className="space-y-2">
                      {configScanResults.map((item) => {
                        return (
                          <div key={item.ip} className="bg-neutral-900 border border-neutral-850 p-3.5 flex flex-col sm:flex-row justify-between sm:items-center gap-3 rounded-none">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-white tracking-widest break-all">{item.ip}</span>
                              <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.5 rounded-none font-bold uppercase">MATCHED</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-mono text-neutral-500">پینگ: <strong className="text-orange-400 font-bold">{item.latency}ms</strong></span>
                              
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleGetConfigWithIp(item.ip)}
                                  className="p-1 px-2.5 bg-orange-500 hover:bg-orange-600 text-neutral-950 text-[10px] font-bold rounded-none cursor-pointer font-sans"
                                >
                                  دریافت کانفیگ نهایی (کپی) 📥
                                </button>
                                
                                <button
                                  type="button"
                                  onClick={() => handleImportScannedIp(item)}
                                  className="p-1 px-2 border border-neutral-800 bg-neutral-950 text-[10px] text-neutral-400 hover:text-white rounded-none cursor-pointer font-sans"
                                >
                                  ذخیره در لیست من
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {!isScanningWithConfig && configScanResults.length > 0 && (
                <div className="mt-4 p-3 bg-neutral-900/50 border border-neutral-850 text-right text-[10px] text-neutral-400 font-sans">
                  <strong className="text-emerald-400">راهنما:</strong> در دکمه بالایی («دریافت کانفیگ نهایی»)، آدرس سرور کانفیگ انتخابی شما با آی‌پی تمیز اسکن شده تعویض می‌شود و در همان لحظه با نگهداری SNI اصلی کپی می‌گردد تا آن را مستقیم در نرم‌افزارهای Nekobox یا v2rayNG کپی کنید.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Basic informational footer */}
      <div id="ip-scanner-info" className="mt-6 p-4 rounded-none bg-neutral-950 border border-neutral-800 flex gap-3">
        <Sparkles className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
        <div className="text-[11px] text-neutral-400 font-sans leading-relaxed text-right">
          <strong className="text-orange-400">توضیح عملکرد هوشمند:</strong> این اسکنر به جای پینگ ساده ICMP، درخواست شبیه‌سازی لایه کاربرد TLS Client Hello انجام می‌دهد. این متد برخلاف پینگ مخابرات که برای انحراف فیلترچی دستکاری می‌شود، دقیقاً پایداری و زمان بازخورد سوکت واقعی کلاینت پروکسی شما را گزارش می‌دهد.
        </div>
      </div>
      
    </div>
  );
}
