// src/App.tsx

import { useState, useEffect } from "react";
import PriceChart from "./components/PriceChart";
import StockSearch from "./components/StockSearch";
import SignalViewer from "./components/SignalViewer";

import { useSignalData } from "./hooks/useSignalData";

function App() {
  const { signals, loadSignals } = useSignalData();

  const [interval, setInterval] = useState("15min");

  const handleSelect = (symbol: string) => {
    loadSignals(symbol, interval);
  };

  // Reload signals when interval changes
  useEffect(() => {
    if (signals?.symbol) {
      loadSignals(signals.symbol, interval);
    }
  }, [interval]);

  const chartData = signals?.candles ?? [];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex">

      <aside className="w-64 bg-gray-900/80 backdrop-blur-xl border-r border-gray-800 p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-8 tracking-wide">
          AI Stock Dashboard
        </h2>

        <div className="mb-6">
          <label className="text-sm text-gray-400">Interval</label>
          <select
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
            className="w-full mt-1 p-2 bg-gray-800 text-gray-200 rounded outline-none"
          >
            <option value="15min">15m</option>
            <option value="1h">1h</option>
            <option value="1day">1D</option>
          </select>
        </div>

        <nav className="space-y-2 flex-1">
          {["Overview", "Search Stocks", "Indicators", "History"].map((item) => (
            <button
              key={item}
              className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-800/60 transition-all duration-200"
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="text-xs text-gray-500 mt-10">
          © 2026 Zubiya Solutions
        </div>
      </aside>

      <div className="flex-1 flex flex-col">

        <header className="w-full bg-gray-900/70 backdrop-blur-xl border-b border-gray-800 p-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <div className="text-sm text-gray-400">Welcome, Raees</div>
        </header>

        <main className="flex-1 p-10 overflow-visible relative">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

            <div className="bg-gray-900/70 p-6 rounded-xl border border-gray-800 shadow-lg">
              <h2 className="text-lg font-semibold mb-3">
                Price Chart ({interval})
              </h2>
              <div className="h-64 bg-gray-800/60 rounded">
                <PriceChart data={chartData} />
              </div>
            </div>

            <div className="bg-gray-900/70 p-6 rounded-xl border border-gray-800 shadow-lg">
              <h2 className="text-lg font-semibold mb-3">Search</h2>
              <div className="bg-gray-800/60 rounded p-2">
                <StockSearch onSelect={handleSelect} />
              </div>
            </div>

          </div>

          <SignalViewer signals={signals} />
        </main>
      </div>
    </div>
  );
}

export default App;
