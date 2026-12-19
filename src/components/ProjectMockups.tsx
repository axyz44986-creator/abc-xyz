import { useState } from 'react';
import { Search, ChevronDown, ArrowUpRight, BatteryCharging, Sliders, ShieldCheck } from 'lucide-react';

const BTC_SERIES: Record<'1D' | '1W' | '1M', { points: string; area: string; price: string; change: string; peak: string; peakX: number; peakY: number }> = {
  '1D': {
    points: '0,76 22,68 44,72 68,54 90,62 114,42 138,48 162,28 188,36 212,18 236,30 260,22',
    area: '0,92 0,76 22,68 44,72 68,54 90,62 114,42 138,48 162,28 188,36 212,18 236,30 260,22 260,92',
    price: '$64,979.56',
    change: '+3.74%',
    peak: '$65,412',
    peakX: 212,
    peakY: 18,
  },
  '1W': {
    points: '0,80 26,74 52,60 78,66 104,48 130,36 156,42 182,25 208,32 234,20 260,24',
    area: '0,92 0,80 26,74 52,60 78,66 104,48 130,36 156,42 182,25 208,32 234,20 260,24 260,92',
    price: '$64,979.56',
    change: '+6.18%',
    peak: '$66,180',
    peakX: 234,
    peakY: 20,
  },
  '1M': {
    points: '0,84 26,78 52,70 78,56 104,64 130,44 156,30 182,38 208,24 234,16 260,20',
    area: '0,92 0,84 26,78 52,70 78,56 104,64 130,44 156,30 182,38 208,24 234,16 260,20 260,92',
    price: '$64,979.56',
    change: '+14.82%',
    peak: '$68,789',
    peakX: 234,
    peakY: 16,
  },
};

export function BitxCryptoMockup({ interactive = true }: { interactive?: boolean }) {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M'>('1D');
  const [tradeSide, setTradeSide] = useState<'buy' | 'sell'>('buy');
  const [usdAmount, setUsdAmount] = useState('2500');
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  const series = BTC_SERIES[timeframe];
  const numericAmount = Math.max(0, Number(usdAmount) || 0);
  const btcEstimate = (numericAmount / 64979.56).toFixed(4);

  const handleOrderPreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!interactive) return;
    setOrderNotice(
      `${tradeSide === 'buy' ? 'Buy' : 'Sell'} preview: ${btcEstimate} BTC`
    );
    window.setTimeout(() => setOrderNotice(null), 2200);
  };

  return (
    <div
      onClick={(e) => interactive && e.stopPropagation()}
      className="w-full rounded-xl bg-[#EEF2F7] border border-[#E2E8F0] p-3 sm:p-4 text-[#171717] select-none overflow-hidden"
    >
      {/* Top Mini App Chrome matching screenshot */}
      <div className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
            <Search className="w-3 h-3 text-slate-500" />
          </span>
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-600">
            <span className="bg-white border border-slate-200/80 rounded-md px-2 py-1 inline-flex items-center gap-1 whitespace-nowrap">
              Futures Markets
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </span>
            <span className="hidden sm:inline-block bg-white border border-slate-200/80 rounded-md px-2 py-1 whitespace-nowrap">
              Go to Web
            </span>
            <span className="hidden md:inline-flex items-center gap-1 bg-white border border-slate-200/80 rounded-md px-2 py-1 whitespace-nowrap">
              Feed
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          <span className="ml-1 w-6 h-6 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
            AM
          </span>
        </div>
      </div>

      {/* Dashboard Main Split */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Left Main Chart Panel */}
        <div className="sm:col-span-7 bg-white rounded-xl p-3.5 border border-slate-200/70 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="text-[11px] font-semibold text-slate-800">
                Bitcoin Activity <span className="text-slate-400 font-normal">(BTC)</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 rounded-md p-0.5">
                {(['1D', '1W', '1M'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTimeframe(tf);
                    }}
                    className={`px-1.5 py-0.5 text-[9px] font-semibold rounded transition-colors cursor-pointer ${
                      timeframe === tf
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-baseline gap-2 mb-3">
              <span className="font-mono font-bold text-base sm:text-lg text-slate-900 tabular-nums">
                {series.price}
              </span>
              <span className="font-mono text-[10px] font-semibold text-emerald-600 tabular-nums">
                {series.change}
              </span>
            </div>

            {/* Interactive Crisp SVG Chart matching Bitx Lime Accent */}
            <div className="relative w-full h-[106px] sm:h-[116px]">
              <svg viewBox="0 0 260 94" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="bitxAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B8F02E" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#B8F02E" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Subtle Gridlines */}
                <line x1="0" y1="24" x2="260" y2="24" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="54" x2="260" y2="54" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="84" x2="260" y2="84" stroke="#F1F5F9" strokeWidth="1" />
                <polygon points={series.area} fill="url(#bitxAreaFill)" />
                <polyline
                  points={series.points}
                  fill="none"
                  stroke="#9CD618"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Peak Marker & Lime Callout Box */}
                <line
                  x1={series.peakX}
                  y1={series.peakY}
                  x2={series.peakX}
                  y2="90"
                  stroke="#CBD5E1"
                  strokeDasharray="2 2"
                  strokeWidth="1"
                />
                <circle
                  cx={series.peakX}
                  cy={series.peakY}
                  r="3.5"
                  fill="#9CD618"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Floating Lime Tooltip Box matching screenshot */}
              <div className="absolute top-2 left-[24%] bg-[#C6F432] text-[#171717] rounded-md px-2 py-1 shadow-xs">
                <div className="font-mono font-bold text-[10px] leading-tight tabular-nums">
                  {series.peak}
                </div>
                <div className="text-[8px] font-medium text-neutral-700 leading-tight">
                  Peak ({timeframe})
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Metric Strip */}
          <div className="grid grid-cols-3 gap-2 pt-2.5 mt-2 border-t border-slate-100 text-[9px]">
            <div>
              <div className="text-slate-400">All Time High</div>
              <div className="font-mono font-semibold text-slate-800 tabular-nums">
                $68,789.63
              </div>
            </div>
            <div>
              <div className="text-slate-400">24h Change</div>
              <div className="font-mono font-semibold text-emerald-600 tabular-nums">
                +2.29%
              </div>
            </div>
            <div>
              <div className="text-slate-400">7d Change</div>
              <div className="font-mono font-semibold text-emerald-600 tabular-nums">
                +5.84%
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dark Buy/Sell Widget + Market Coin Overview */}
        <div className="sm:col-span-5 flex flex-col gap-2.5">
          {/* Dark Order Execution Card */}
          <div className="bg-[#23272F] text-white rounded-xl p-3">
            <div className="grid grid-cols-2 gap-1 bg-white/10 p-0.5 rounded-lg mb-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTradeSide('buy');
                }}
                className={`py-1 text-[10px] font-semibold rounded-md transition-colors cursor-pointer ${
                  tradeSide === 'buy'
                    ? 'bg-white text-[#171717]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Buy BTC
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTradeSide('sell');
                }}
                className={`py-1 text-[10px] font-semibold rounded-md transition-colors cursor-pointer ${
                  tradeSide === 'sell'
                    ? 'bg-white text-[#171717]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Sell BTC
              </button>
            </div>

            <div className="bg-white/10 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2">
              <span className="text-[9px] text-slate-400 font-medium">USD</span>
              <input
                type="number"
                min="10"
                max="999999"
                aria-label="Order amount in USD"
                value={usdAmount}
                onChange={(e) => setUsdAmount(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-20 bg-transparent text-right font-mono text-[11px] font-semibold text-white focus:outline-none tabular-nums"
              />
            </div>

            <div className="flex items-center justify-between text-[9px] text-slate-400 mb-2.5 font-mono tabular-nums">
              <span>Receive est.</span>
              <span className="text-slate-200">{btcEstimate} BTC</span>
            </div>

            <button
              type="button"
              onClick={handleOrderPreview}
              className="w-full py-1.5 rounded-lg bg-[#C6F432] hover:bg-[#D4FA52] text-[#141414] font-semibold text-[10px] transition-colors cursor-pointer"
            >
              {orderNotice ?? (tradeSide === 'buy' ? 'Buy Now' : 'Sell Now')}
            </button>
          </div>

          {/* Market Coin Overview List */}
          <div className="bg-white rounded-xl p-3 border border-slate-200/70">
            <div className="text-[10px] font-semibold text-slate-800 mb-2">
              Market Coin Overview
            </div>
            <div className="space-y-1.5 text-[10px]">
              {[
                { code: 'BTC', price: '$64,979', delta: '+3.7%', color: 'bg-amber-500' },
                { code: 'BNB', price: '$584.20', delta: '+1.8%', color: 'bg-yellow-500' },
                { code: 'ETH', price: '$3,412.80', delta: '+2.4%', color: 'bg-indigo-500' },
              ].map((coin) => (
                <div
                  key={coin.code}
                  className="flex items-center justify-between font-mono tabular-nums"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-3.5 h-3.5 rounded-full ${coin.color} text-[7px] font-bold text-white flex items-center justify-center font-sans`}
                    >
                      {coin.code[0]}
                    </span>
                    <span className="font-sans font-semibold text-slate-800">
                      {coin.code}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-700 font-medium">{coin.price}</span>
                    <span className="text-emerald-600 text-[9px]">{coin.delta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VeloceEvMockup() {
  return (
    <div className="w-full rounded-xl bg-[#18181B] border border-white/10 p-4 text-white select-none">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[10px] text-neutral-400">Veloce GT-4 · Connected</div>
          <div className="font-display font-bold text-sm">San Francisco → Big Sur</div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#FF8A00] tabular-nums">
          <BatteryCharging className="w-3.5 h-3.5" />
          86%
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        {[
          { label: 'Est. Range', value: '318 mi' },
          { label: 'Cabin Temp', value: '70° F' },
          { label: 'Next Charge', value: '14 min' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg bg-white/[0.05] border border-white/[0.07] p-2.5"
          >
            <div className="text-[9px] text-neutral-400 mb-0.5">{metric.label}</div>
            <div className="font-mono font-semibold text-xs text-white tabular-nums">
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Minimal Battery Charge Bar */}
      <div className="rounded-lg bg-white/[0.04] p-3">
        <div className="flex items-center justify-between text-[10px] mb-1.5">
          <span className="text-neutral-300">Supercharger Limit</span>
          <span className="font-mono text-[#FF8A00] tabular-nums">250 kW Peak</span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
          <div className="w-[86%] h-full rounded-full bg-gradient-to-r from-[#FF8A00] to-amber-300" />
        </div>
      </div>
    </div>
  );
}

export function LumiaDesignSystemMockup() {
  return (
    <div className="w-full rounded-xl bg-[#F7F5F2] border border-[#E5DFD7] p-4 text-[#171717] select-none">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold">
          <Sliders className="w-3.5 h-3.5 text-[#FF8A00]" />
          <span>Lumia Semantic Tokens</span>
        </div>
        <span className="font-mono text-[10px] text-neutral-500">142 Components</span>
      </div>

      {/* Color Swatch Tokens */}
      <div className="grid grid-cols-5 gap-2 mb-3.5">
        {[
          { hex: '#141414', label: 'Ink' },
          { hex: '#FF8A00', label: 'Accent' },
          { hex: '#F3EFEA', label: 'Canvas' },
          { hex: '#10B981', label: 'Success' },
          { hex: '#3B82F6', label: 'Info' },
        ].map((swatch) => (
          <div key={swatch.label} className="space-y-1">
            <div
              className="h-9 rounded-lg border border-black/10"
              style={{ backgroundColor: swatch.hex }}
            />
            <div className="text-[9px] font-medium text-neutral-600">{swatch.label}</div>
          </div>
        ))}
      </div>

      {/* Specimen Row */}
      <div className="bg-white rounded-lg border border-[#E6E0D8] p-3 flex items-center justify-between gap-2">
        <div>
          <div className="font-display font-bold text-xs">Heading Scale · 8pt Grid</div>
          <div className="font-mono text-[9px] text-neutral-500">
            WCAG AA 7.4:1 · Focus-Visible Ready
          </div>
        </div>
        <span className="px-2.5 py-1 rounded bg-[#171717] text-white text-[10px] font-semibold">
          Primary CTA
        </span>
      </div>
    </div>
  );
}

export function AureliaWealthMockup() {
  return (
    <div className="w-full rounded-xl bg-white border border-[#E5E2DC] p-4 text-[#171717] select-none">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-[10px] text-neutral-500">Private Portfolio · Q4</div>
          <div className="font-mono font-bold text-lg tabular-nums">$4,820,450</div>
        </div>
        <div className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-700">
          <ArrowUpRight className="w-3.5 h-3.5" />
          +11.4% YTD
        </div>
      </div>

      <div className="space-y-2 mb-3">
        {[
          { name: 'Global Equities', pct: 54, amount: '$2.60M' },
          { name: 'Treasury Yield', pct: 28, amount: '$1.35M' },
          { name: 'Private Credit', pct: 18, amount: '$867K' },
        ].map((row) => (
          <div key={row.name} className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-medium text-neutral-700">{row.name}</span>
              <span className="font-mono text-neutral-600 tabular-nums">
                {row.amount} ({row.pct}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#171717]"
                style={{ width: `${row.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 pt-2 border-t border-neutral-100">
        <ShieldCheck className="w-3.5 h-3.5 text-[#FF8A00]" />
        <span>Automated tax-loss harvesting active</span>
      </div>
    </div>
  );
}

export function ProjectMockupRenderer({
  type,
  customImageUrl,
  title = 'Project preview',
  interactive = true,
}: {
  type: 'bitx' | 'veloce' | 'lumia' | 'aurelia' | 'custom';
  customImageUrl?: string;
  title?: string;
  interactive?: boolean;
}) {
  const safeCustom =
    customImageUrl &&
    (customImageUrl.startsWith('/') ||
      customImageUrl.startsWith('https://') ||
      customImageUrl.startsWith('http://'))
      ? customImageUrl
      : '';

  if ((type === 'custom' || safeCustom) && safeCustom) {
    return (
      <div className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#EAE4DC] border border-[#E2E8F0]">
        <img
          src={safeCustom}
          alt={title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  switch (type) {
    case 'bitx':
      return <BitxCryptoMockup interactive={interactive} />;
    case 'veloce':
      return <VeloceEvMockup />;
    case 'lumia':
      return <LumiaDesignSystemMockup />;
    case 'aurelia':
      return <AureliaWealthMockup />;
    default:
      return <BitxCryptoMockup interactive={interactive} />;
  }
}
