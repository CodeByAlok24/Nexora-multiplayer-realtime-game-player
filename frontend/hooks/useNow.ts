'use client';

import { useEffect, useState } from 'react';

/** Ticking clock for countdown UI. Updates roughly ten times per second. */
export function useNow(active = true, interval = 100) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), interval);
    return () => window.clearInterval(id);
  }, [active, interval]);

  return now;
}
