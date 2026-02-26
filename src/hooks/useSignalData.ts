import { useState } from "react";

export function useSignalData() {
  const [signals, setSignals] = useState<any>(null);

  const loadSignals = async (symbol: string, timeframe: string) => {
 const res = await fetch(
  `http://localhost:3000/api/signal/${symbol}?timeframe=${timeframe}`
);

    const json = await res.json();
    setSignals(json);
  };

  return { signals, loadSignals };
}
