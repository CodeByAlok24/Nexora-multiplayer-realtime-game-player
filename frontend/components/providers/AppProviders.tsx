'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { ToastHost } from '@/components/ui/ToastHost';
import { RealtimeStatusBanner } from '@/components/providers/RealtimeStatusBanner';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <RealtimeStatusBanner />
      <ToastHost />
    </MotionConfig>
  );
}
