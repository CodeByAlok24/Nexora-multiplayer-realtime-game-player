'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/**
 * True only when a full WebGL scene is a good idea: desktop-width viewport,
 * no reduced-motion preference, and enough memory/logical cores.
 */
export function useCanRender3D(minWidth = 1024) {
  const mounted = useMounted();
  const wide = useMediaQuery(`(min-width: ${minWidth}px)`);
  const reduced = useReducedMotion();
  const [capable, setCapable] = useState(true);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
    const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
    setCapable(!lowMemory && !lowCpu);
  }, []);

  return mounted && wide && !reduced && capable;
}
