import React from "react";

type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

type MACDSeries = {
  macd: number[];
  signal: number[];
  histogram: number[];
};

type TimeframeData = {
  timeframe: string;
  candles: Candle[];
  ema20: number[];
  rsi: number[];
  macd: MACDSeries;
};

type SignalResponse = {
  symbol: string;
  timeframe: string;
  candles: Candle[];
  multiTimeframe: Record<string, TimeframeData>;
};

type Props = {
  signals: SignalResponse | null;
};

type TrendState = "bullish" | "bearish" | "neutral";
type MomentumState = "bullish" | "bearish" | "neutral";
type RSIState = "overbought" | "oversold" | "neutral";
type VolumeState = "strong" | "weak" | "normal";
type FinalSignal = "BUY" | "SELL" | "HOLD";

interface AnalysisResult {
  timeframe: string;
  trend: TrendState;
  momentum: MomentumState;
  rsiState: RSIState;
  volumeState: VolumeState;
  score: number;
  finalSignal: FinalSignal;
  reasons: string[];
}

function analyzeTimeframe(tf: TimeframeData): AnalysisResult | null {
  const { timeframe, candles, ema20, rsi, macd } = tf;
  if (!candles.length || !ema20.length || !rsi.length || !macd.macd.length) {
    return null;
  }

  const lastIdx = candles.length - 1;
  const lastCandle = candles[lastIdx];
  const lastClose = lastCandle.close;
  const lastEma = ema20[ema20.length - 1];
  const prevEma = ema20[Math.max(ema20.length - 5, 0)];
  const lastRsi = rsi[rsi.length - 1];
  const lastMacd = macd.macd[macd.macd.length - 1];
  const lastSignal = macd.signal[macd.signal.length - 1];
  const lastHist = macd.histogram[macd.histogram.length - 1];

  // Trend
  let trend: TrendState = "neutral";
  const emaSlope = lastEma - prevEma;
  if (lastClose > lastEma && emaSlope > 0) trend = "bullish";
  else if (lastClose < lastEma && emaSlope < 0) trend = "bearish";

  // Momentum (MACD)
  let momentum: MomentumState = "neutral";
  if (lastMacd > lastSignal && lastHist > 0) momentum = "bullish";
  else if (lastMacd < lastSignal && lastHist < 0) momentum = "bearish";

  // RSI
  let rsiState: RSIState = "neutral";
  if (lastRsi >= 70) rsiState = "overbought";
  else if (lastRsi <= 30) rsiState = "oversold";

  // Volume
  let volumeState: VolumeState = "normal";
  const vols = candles.map((c) => c.volume ?? 0);
  const avgVol =
    vols.reduce((sum, v) => sum + v, 0) / (vols.length || 1);
  const lastVol = vols[vols.length - 1] || 0;
  if (lastVol > avgVol * 1.5) volumeState = "strong";
  else if (lastVol < avgVol * 0.5) volumeState = "weak";

  // Scoring
  let score = 0;
  const reasons: string[] = [];

  // Trend weight
  if (trend === "bullish") {
    score += 3;
    reasons.push("Trend is bullish: price above EMA20 and EMA20 rising.");
  } else if (trend === "bearish") {
    score -= 3;
    reasons.push("Trend is bearish: price below EMA20 and EMA20 falling.");
  } else {
    reasons.push("Trend is neutral: price near EMA20 or EMA20 is flat.");
  }

  // Momentum weight
  if (momentum === "bullish") {
    score += 2;
    reasons.push("Momentum is bullish: MACD above signal and histogram positive.");
  } else if (momentum === "bearish") {
    score -= 2;
    reasons.push("Momentum is bearish: MACD below signal and histogram negative.");
  } else {
    reasons.push("Momentum is neutral: MACD and signal are close together.");
  }

  // RSI weight
  if (rsiState === "overbought") {
    score -= 2;
    reasons.push("RSI is overbought (>= 70): upside may be limited or due for a pullback.");
  } else if (rsiState === "oversold") {
    score += 2;
    reasons.push("RSI is oversold (<= 30): downside may be limited or due for a bounce.");
  } else {
    reasons.push("RSI is in a healthy range: not overbought or oversold.");
  }

  // Volume weight
  if (volumeState === "strong") {
    score += 1;
    reasons.push("Volume is strong: recent move is backed by high participation.");
  } else if (volumeState === "weak") {
    score -= 1;
    reasons.push("Volume is weak: recent move may not be reliable.");
  } else {
    reasons.push("Volume is normal: no strong confirmation or warning.");
  }

  let finalSignal: FinalSignal = "HOLD";
  if (score >= 4) finalSignal = "BUY";
  else if (score <= -4) finalSignal = "SELL";

  return {
    timeframe,
    trend,
    momentum,
    rsiState,
    volumeState,
    score,
    finalSignal,
    reasons,
  };
}

const labelForTimeframe = (tf: string) => {
  if (tf === "1day") return "1 Day";
  if (tf === "1h") return "1 Hour";
  if (tf === "4h") return "4 Hours";
  if (tf === "15min") return "15 Minutes";
  return tf;
};

const badgeColor = (signal: FinalSignal) => {
  if (signal === "BUY") return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
  if (signal === "SELL") return "bg-rose-500/20 text-rose-300 border-rose-500/40";
  return "bg-slate-500/20 text-slate-200 border-slate-500/40";
};

const SignalViewer: React.FC<Props> = ({ signals }) => {
  if (!signals) {
    return (
      <div className="mt-8 text-sm text-gray-500">
        Select a stock to view multi-timeframe signals.
      </div>
    );
  }

  const { symbol, multiTimeframe } = signals;

  const analyses: AnalysisResult[] = Object.values(multiTimeframe)
    .map((tf) => analyzeTimeframe(tf))
    .filter((x): x is AnalysisResult => x !== null)
    .sort((a, b) => {
      const order = ["15min", "1h", "4h", "1day"];
      return order.indexOf(a.timeframe) - order.indexOf(b.timeframe);
    });

  return (
    <div className="mt-10">
      <h2 className="text-lg font-semibold mb-4">
        Multi-Timeframe Signals — {symbol}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {analyses.map((a) => (
          <div
            key={a.timeframe}
            className="bg-gray-900/70 border border-gray-800 rounded-xl p-4 shadow-lg flex flex-col gap-2"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-400">
                {labelForTimeframe(a.timeframe)}
              </span>
              <span
                className={
                  "text-xs px-2 py-1 rounded-full border " +
                  badgeColor(a.finalSignal)
                }
              >
                {a.finalSignal} (score {a.score})
              </span>
            </div>

            <div className="text-xs text-gray-400 space-y-1">
              <div>
                <span className="font-semibold text-gray-300">Trend: </span>
                {a.trend === "bullish"
                  ? "Bullish (price above EMA20 and EMA20 rising)"
                  : a.trend === "bearish"
                  ? "Bearish (price below EMA20 and EMA20 falling)"
                  : "Neutral (price near EMA20 or EMA20 flat)"}
              </div>
              <div>
                <span className="font-semibold text-gray-300">Momentum (MACD): </span>
                {a.momentum === "bullish"
                  ? "Bullish (MACD above signal, histogram positive)"
                  : a.momentum === "bearish"
                  ? "Bearish (MACD below signal, histogram negative)"
                  : "Neutral (MACD and signal close together)"}
              </div>
              <div>
                <span className="font-semibold text-gray-300">RSI: </span>
                {a.rsiState === "overbought"
                  ? "Overbought (>= 70) — risk of pullback"
                  : a.rsiState === "oversold"
                  ? "Oversold (<= 30) — risk of bounce"
                  : "Healthy zone — not overbought or oversold"}
              </div>
              <div>
                <span className="font-semibold text-gray-300">Volume: </span>
                {a.volumeState === "strong"
                  ? "Strong — move backed by high participation"
                  : a.volumeState === "weak"
                  ? "Weak — move may be less reliable"
                  : "Normal — no strong confirmation or warning"}
              </div>
            </div>

            <details className="mt-2 text-xs text-gray-500">
              <summary className="cursor-pointer text-gray-400">
                Why this signal?
              </summary>
              <ul className="mt-1 list-disc list-inside space-y-1">
                {a.reasons.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SignalViewer;
