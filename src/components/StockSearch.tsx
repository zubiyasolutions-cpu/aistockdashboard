import { useState } from "react";

interface StockSearchProps {
  onSelect: (symbol: string) => void;
}

const StockSearch: React.FC<StockSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);

  const handleSearch = async (value: string) => {
    setQuery(value);

    if (value.length < 1) {
      setResults([]);
      return;
    }

    const res = await fetch(`http://localhost:3000/api/search/${value}`);
    const json = await res.json();

    setResults(json || []);
  };

  return (
    <div className="relative z-50">
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        className="w-full p-2 rounded bg-gray-900 text-gray-200 outline-none"
        placeholder="Search stocks..."
      />

      {results.length > 0 && (
        <ul className="absolute left-0 right-0 bg-gray-900 border border-gray-700 rounded mt-1 shadow-xl z-50">
          {results.map((symbol) => (
            <li
              key={symbol}
              className="px-4 py-2 hover:bg-gray-700 cursor-pointer"
              onClick={() => {
                onSelect(symbol);
                setQuery(symbol);
                setResults([]);
              }}
            >
              {symbol}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StockSearch;
