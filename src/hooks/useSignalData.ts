import { useState } from "react";

export function useSignalData() {
  const [loading, setLoading] = useState(false);
  const [signals, setSignals] = useState<any>(null);

  const loadSignals = async (symbol: string, timeframe: string = "15min") => {
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:3000/api/signal/${symbol}/${timeframe}`);
      const json = await res.json();

      if (!json || json.error) {
        setSignals(null);
      } else {
        setSignals(json);
      }
    } catch (err) {
      console.error("Signal fetch error:", err);
      setSignals(null);
    }

    setLoading(false);
  };

  return { signals, loading, loadSignals };
}
