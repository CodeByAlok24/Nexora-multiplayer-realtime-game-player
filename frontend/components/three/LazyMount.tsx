'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Defers mounting expensive children (WebGL canvases) until they are close to
 * the viewport. Once mounted they stay mounted so scrolling does not thrash.
 */
export function LazyMount({
  children,
  className,
  rootMargin = '260px',
  fallback = null,
}: {
  children: ReactNode;
  className?: string;
  rootMargin?: string;
  fallback?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, visible]);

  return (
    <div ref={ref} className={className}>
      {visible ? children : fallback}
    </div>
  );
}
