import { useState, useRef } from "react";

interface SearchResult {
  symbol: string;
  name: string;
}

interface StockSearchProps {
  onSelect: (symbol: string) => void;
}

const StockSearch: React.FC<StockSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const debounceRef = useRef<any>(null);

  const handleSearch = (value: string) => {
    setQuery(value);

    clearTimeout(debounceRef.current);

    if (value.length < 1) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/search/${value}`);
        const json = await res.json();
        setResults(json || []);
      } catch {
        setResults([]);
      }
    }, 400); // 400ms debounce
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
          {results.map((item) => (
            <li
              key={item.symbol}
              className="px-4 py-2 hover:bg-gray-700 cursor-pointer"
              onClick={() => {
                onSelect(item.symbol);
                setQuery(item.symbol);
                setResults([]);
              }}
            >
              <div className="font-semibold">{item.symbol}</div>
              <div className="text-xs text-gray-400">{item.name}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StockSearch;
