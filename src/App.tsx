import PriceChart from "./components/PriceChart";
import StockSearch from "./components/StockSearch";
import { useStockData } from "./hooks/useStockData";

function App() {
  const { data, loadStock } = useStockData();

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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-visible relative">

            {/* Price Chart */}
            <div className="bg-gray-900/70 backdrop-blur-xl p-6 rounded-xl border border-gray-800 shadow-lg shadow-black/30 overflow-visible relative z-10">
              <h2 className="text-lg font-semibold mb-3">Price Chart</h2>
              <div className="h-64 bg-gray-800/60 rounded overflow-visible">
                <PriceChart data={Array.isArray(data?.candles) ? data.candles : []} />
              </div>
            </div>

            {/* Indicators */}
            <div className="bg-gray-900/70 backdrop-blur-xl p-6 rounded-xl border border-gray-800 shadow-lg shadow-black/30 overflow-visible relative z-10">
              <h2 className="text-lg font-semibold mb-3">Indicators</h2>
              <div className="bg-gray-800/60 rounded p-4 text-gray-300 space-y-2">

                {!data && (
                  <div className="text-gray-500">
                    Select a stock to view indicators
                  </div>
                )}

                {data && (
                  <>
                    <div>
                      EMA20: {data.indicators?.ema20?.length
                        ? data.indicators.ema20.at(-1).toFixed(2)
                        : "N/A"}
                    </div>

                    <div>
                      RSI: {data.indicators?.rsi?.length
                        ? data.indicators.rsi.at(-1).toFixed(2)
                        : "N/A"}
                    </div>

                    <div>
                      MACD: {data.indicators?.macd?.macd?.length
                        ? data.indicators.macd.macd.at(-1).toFixed(2)
                        : "N/A"}
                    </div>

                    <div>
                      Signal: {data.indicators?.macd?.signal?.length
                        ? data.indicators.macd.signal.at(-1).toFixed(2)
                        : "N/A"}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Search */}
            <div className="bg-gray-900/70 backdrop-blur-xl p-6 rounded-xl border border-gray-800 shadow-lg shadow-black/30 overflow-visible relative z-[9999]">
              <h2 className="text-lg font-semibold mb-3">Search</h2>
              <div className="bg-gray-800/60 rounded p-2 overflow-visible relative z-[9999]">
                <StockSearch onSelect={(symbol) => loadStock(symbol)} />
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
