import { useState } from "react";

export function useStockData() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  const loadStock = async (symbol: string) => {
    setLoading(true);

    const res = await fetch(`http://localhost:3000/api/${symbol}`);
    const json = await res.json();

    // Prevent crashes if backend returns error
    if (!json || json.error) {
      setData(null);
    } else {
      setData(json);
    }

    setLoading(false);
  };

  return { data, loading, loadStock };
}
