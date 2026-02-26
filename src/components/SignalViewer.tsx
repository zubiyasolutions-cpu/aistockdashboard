interface SignalViewerProps {
  signals: any;
}

const SignalViewer: React.FC<SignalViewerProps> = ({ signals }) => {
  if (!signals) return null;

  const frames = Object.keys(signals.multiTimeframe);

  return (
    <div className="bg-gray-900/70 backdrop-blur-xl p-6 rounded-xl border border-gray-800 shadow-lg mt-6">
      <h2 className="text-xl font-bold mb-4">
        Multi‑Timeframe Signals — {signals.symbol}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {frames.map((tf) => {
          const frame = signals.multiTimeframe[tf];

          if (frame.error) {
            return (
              <div key={tf} className="p-4 bg-red-900 rounded">
                <h3 className="font-semibold">{tf}</h3>
                <p>Error: {frame.error}</p>
              </div>
            );
          }

          return (
            <div key={tf} className="p-4 bg-gray-800 rounded">
              <h3 className="font-semibold mb-2">{tf}</h3>

              <p><strong>EMA20:</strong> {frame.ema20.at(-1)?.toFixed(2)}</p>
              <p><strong>RSI:</strong> {frame.rsi.at(-1)?.toFixed(2)}</p>
              <p><strong>MACD:</strong> {frame.macd.macd.at(-1)?.toFixed(2)}</p>
              <p><strong>Signal:</strong> {frame.macd.signal.at(-1)?.toFixed(2)}</p>
              <p><strong>Histogram:</strong> {frame.macd.histogram.at(-1)?.toFixed(2)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SignalViewer;
