import PriceChart from "./components/PriceChart";
import StockSearch from "./components/StockSearch";
import SignalViewer from "./components/SignalViewer";

import { useSignalData } from "./hooks/useSignalData";

function App() {
  const { signals, loadSignals } = useSignalData();

  const handleSelect = (symbol: string) => {
    loadSignals(symbol, "15min");
  };

  // Extract chart data from the 15min timeframe
  const chartData =
  signals?.candles?.map((c: number, i: number) => ({
    time: i,
    value: c,
  })) ?? [];


  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-gray-900/80 backdrop-blur-xl border-r border-gray-800 p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-8 tracking-wide">
          AI Stock Dashboard
        </h2>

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

      {/* Main Content */}
      <div className="flex-1 flex flex-col">

        {/* Top Navbar */}
        <header className="w-full bg-gray-900/70 backdrop-blur-xl border-b border-gray-800 p-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <div className="text-sm text-gray-400">Welcome, Raees</div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-10 overflow-visible relative">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

            {/* Price Chart */}
            <div className="bg-gray-900/70 p-6 rounded-xl border border-gray-800 shadow-lg">
              <h2 className="text-lg font-semibold mb-3">Price Chart (15min)</h2>
              <div className="h-64 bg-gray-800/60 rounded">
                <PriceChart data={chartData} />
              </div>
            </div>

            {/* Search */}
            <div className="bg-gray-900/70 p-6 rounded-xl border border-gray-800 shadow-lg">
              <h2 className="text-lg font-semibold mb-3">Search</h2>
              <div className="bg-gray-800/60 rounded p-2">
                <StockSearch onSelect={handleSelect} />
              </div>
            </div>

          </div>

          {/* Multi‑Timeframe Signals */}
          <SignalViewer signals={signals} />
        </main>
      </div>
    </div>
  );
}

export default App;
