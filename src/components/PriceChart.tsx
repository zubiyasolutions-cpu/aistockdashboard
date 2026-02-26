import { useEffect, useRef } from "react";
import type {
  ISeriesApi,
  CandlestickData,
  HistogramData,
  LineData,
  UTCTimestamp,
} from "lightweight-charts";
import { createChart } from "lightweight-charts";

interface Candle {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

const PriceChart = ({ data }: { data: Candle[] }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const emaSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);

  const calculateEMA = (values: number[], period: number): number[] => {
    if (values.length === 0) return [];
    const k = 2 / (period + 1);
    const ema: number[] = [];
    let prev = values[0];
    ema.push(prev);

    for (let i = 1; i < values.length; i++) {
      const next = values[i] * k + prev * (1 - k);
      ema.push(next);
      prev = next;
    }
    return ema;
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: { background: { color: "#020617" }, textColor: "#e5e7eb" },
      grid: {
        vertLines: { color: "#1f2937" },
        horzLines: { color: "#1f2937" },
      },
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      rightPriceScale: { borderColor: "#1f2937" },
      timeScale: {
        borderColor: "#1f2937",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderUpColor: "#22c55e",
      borderDownColor: "#ef4444",
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: "volume" },
      priceScaleId: "volume",
    });

    chart.priceScale("volume").applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    chart.priceScale("right").applyOptions({
      scaleMargins: { top: 0.05, bottom: 0.2 },
    });

    const emaSeries = chart.addLineSeries({
      color: "#38bdf8",
      lineWidth: 2,
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;
    emaSeriesRef.current = emaSeries;

    const handleResize = () => {
      if (!containerRef.current) return;
      chart.applyOptions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!candleSeriesRef.current || data.length === 0) return;

    const candleData: CandlestickData<UTCTimestamp>[] = data.map((c) => ({
      time: c.time as UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    candleSeriesRef.current.setData(candleData);

    if (volumeSeriesRef.current) {
      const volumeData: HistogramData<UTCTimestamp>[] = data.map((c) => ({
        time: c.time as UTCTimestamp,
        value: c.volume ?? 0,
        color: c.close >= c.open ? "#22c55e" : "#ef4444",
      }));
      volumeSeriesRef.current.setData(volumeData);
    }

    if (emaSeriesRef.current) {
      const closes = data.map((c) => c.close);
      const ema = calculateEMA(closes, 20);

      const emaData: LineData<UTCTimestamp>[] = data.map((c, i) => ({
        time: c.time as UTCTimestamp,
        value: ema[i],
      }));

      emaSeriesRef.current.setData(emaData);
    }
  }, [data]);

  return <div className="h-full w-full" ref={containerRef}></div>;
};

export default PriceChart;
